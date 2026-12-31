const functions = require("firebase-functions/v1");
const admin = require("firebase-admin");
admin.initializeApp();

// [v198 MUMBAI REGION]: Low-latency asia-south1 for all Indian users
const fn = functions.region("asia-south1");
const db = admin.firestore();
const ROOT_COL = "kavya_chaupal_data";

function normEmail(e) {
  return String(e || "").trim().toLowerCase();
}

async function getTokenEntriesForEmails(emails) {
  const clean = Array.from(new Set((emails || []).map(normEmail).filter(Boolean)));
  if (!clean.length) return [];
  const list = [];
  const seen = new Set();
  for (let i = 0; i < clean.length; i += 30) {
    const chunk = clean.slice(i, i + 30);
    const [fSnap, sSnap] = await Promise.all([
      db.collection(ROOT_COL).doc("fcm_tokens").collection("items").where("email", "in", chunk).get().catch(() => null),
      db.collection(ROOT_COL).doc("social_users").collection("items").where("email", "in", chunk).get().catch(() => null)
    ]);
    if (fSnap) {
      fSnap.forEach((doc) => {
        const d = doc.data() || {};
        const em = normEmail(d.email);
        if (d.token && String(d.token).length > 15 && !seen.has(d.token)) {
          seen.add(d.token);
          list.push({ docId: doc.id, socialDocId: "", token: d.token, email: em });
        }
      });
    }
    if (sSnap) {
      sSnap.forEach((doc) => {
        const d = doc.data() || {};
        const tk = d.fcmToken || d.token || "";
        const em = normEmail(d.email);
        if (tk && String(tk).length > 15 && !seen.has(tk)) {
          seen.add(tk);
          list.push({ docId: "", socialDocId: doc.id, token: tk, email: em });
        }
      });
    }
  }
  return list;
}

async function sendMulticastAndPrune(entries, payloadBase) {
  if (!entries || !entries.length) return null;
  const results = [];
  for (let i = 0; i < entries.length; i += 450) {
    const chunk = entries.slice(i, i + 450);
    const tokens = chunk.map((x) => x.token);
    const res = await admin.messaging().sendEachForMulticast(Object.assign({ tokens }, payloadBase));
    results.push(res);
    // Prune dead/uninstalled tokens automatically
    const deletes = [];
    res.responses.forEach((r, idx) => {
      if (!r.success && r.error) {
        const code = r.error.code || "";
        if (code === "messaging/registration-token-not-registered" || code === "messaging/invalid-registration-token") {
          if (chunk[idx].docId) {
            deletes.push(
              db.collection(ROOT_COL).doc("fcm_tokens").collection("items").doc(chunk[idx].docId).delete().catch(() => {})
            );
          }
          if (chunk[idx].socialDocId) {
            deletes.push(
              db.collection(ROOT_COL).doc("social_users").collection("items").doc(chunk[idx].socialDocId).set({ fcmToken: "" }, { merge: true }).catch(() => {})
            );
          }
        }
      }
    });
    if (deletes.length) await Promise.all(deletes);
  }
  return results;
}

function collectRingingTargets(roomData) {
  if (!roomData) return [];
  const caller = normEmail(roomData.callerEmail);
  const out = new Set();
  if (roomData.status === "ringing" && roomData.calleeEmail) {
    const c = normEmail(roomData.calleeEmail);
    if (c && c !== caller) out.add(c);
  }
  if (Array.isArray(roomData.participants)) {
    roomData.participants.forEach((p) => {
      const em = normEmail(p && p.email);
      if (em && em !== caller && (!p.status || p.status === "ringing")) out.add(em);
    });
  }
  if (roomData.peerMap && typeof roomData.peerMap === "object") {
    Object.values(roomData.peerMap).forEach((p) => {
      const em = normEmail(p && p.email);
      if (em && em !== caller && p.status === "ringing") out.add(em);
    });
  }
  return Array.from(out);
}

async function kcDeleteFirebaseStorageUrlSafe(rawUrl) {
  const u = String(rawUrl || "").trim();
  if (!u || !u.includes("firebasestorage.googleapis.com")) return;
  try {
    const m = u.match(/\/v0\/b\/([^/]+)\/o\/([^?]+)/);
    if (!m) return;
    const bucketName = decodeURIComponent(m[1]);
    const objPath = decodeURIComponent(m[2]);
    if (!bucketName || !objPath || objPath.includes("..")) return;
    await admin.storage().bucket(bucketName).file(objPath).delete().catch(() => {});
  } catch (ignored) {}
}

// 1. WhatsApp-Grade Incoming Call Ringing + Instant Hangup Stop (Data-Only High-Priority FCM)
exports.onIncomingCallPush = fn.firestore
  .document(`${ROOT_COL}/live_calls/rooms/{roomId}`)
  .onWrite(async (change, context) => {
    const roomId = context.params.roomId;
    const before = change.before.exists ? (change.before.data() || {}) : null;
    const after = change.after.exists ? (change.after.data() || {}) : null;

    // A) Call deleted, ended, declined, or ringing invitees stopped -> halt ringing immediately (1-to-1 AND group calls)!
    const prevTargetsAll = before ? collectRingingTargets(before) : [];
    const curTargetsAll = (after && after.status !== "ended" && after.status !== "declined") ? collectRingingTargets(after) : [];
    const curSet = new Set(curTargetsAll);
    const stoppedTargets = prevTargetsAll.filter((em) => !curSet.has(em));
    if (stoppedTargets.length) {
      const stopEntries = await getTokenEntriesForEmails(stoppedTargets);
      await sendMulticastAndPrune(stopEntries, {
        android: { priority: "high", ttl: 20000 },
        data: {
          type: "call_ended",
          roomId: String(roomId),
          ts: String(Date.now())
        }
      });
    }
    if (!after || after.status === "ended" || after.status === "declined") {
      return null;
    }

    // B) New call created OR new ringing participant added to conference -> ring phone continuously!
    const callTs = Number(after.updatedAt || after.createdAt || 0);
    if (callTs && (Date.now() - callTs) > 55000) return null;
    const afterTargets = collectRingingTargets(after);
    const beforeSet = new Set(before ? collectRingingTargets(before) : []);
    const newlyRinging = before
      ? afterTargets.filter((em) => !beforeSet.has(em))
      : afterTargets;

    if (!newlyRinging.length) return null;

    const entries = await getTokenEntriesForEmails(newlyRinging);
    if (!entries.length) return null;

    const callerEm = normEmail(after.callerEmail);
    const callerName = String(after.callerName || after.callerEmail || "काव्य चौपाल सदस्य");
    const callType = String(after.callType || after.type || "audio");

    // IMPORTANT: Data-only payload (NO top-level `notification`) ensures Android ALWAYS wakes
    // `KavyaFirebaseMessagingService` even when the app is completely killed & screen is locked!
    return sendMulticastAndPrune(entries, {
      android: {
        priority: "high",
        ttl: 45000
      },
      data: {
        type: "incoming_call",
        roomId: String(roomId),
        callerName,
        callerEmail: callerEm,
        excludeEmail: callerEm,
        callType,
        ts: String(Date.now())
      }
    });
  });

// 2. Chaupal Social 1-to-1 Chat Push Notification
exports.onSocialChatPush = fn.firestore
  .document(`${ROOT_COL}/social_chats/items/{msgId}`)
  .onCreate(async (snap, context) => {
    const d = snap.data() || {};
    const fromEm = normEmail(d.fromEmail || d.senderEmail);
    const sender = String(d.fromName || d.senderName || fromEm || "काव्य चौपाल सदस्य");
    const msgTxt = String(d.text || "नया संदेश प्राप्त हुआ").slice(0, 140);
    if (d.scope === "group" && d.groupId) {
      const gSnap = await db.collection(ROOT_COL).doc("social_groups").collection("items").doc(String(d.groupId)).get().catch(() => null);
      const g = (gSnap && gSnap.exists) ? (gSnap.data() || {}) : null;
      const mems = (g && Array.isArray(g.members)) ? g.members.map(normEmail).filter((e) => e && e !== fromEm) : [];
      if (!mems.length) return null;
      const gEntries = await getTokenEntriesForEmails(mems);
      if (!gEntries.length) return null;
      return sendMulticastAndPrune(gEntries, {
        android: { priority: "high", ttl: 86400000 },
        data: {
          type: "social_group",
          title: `👥 ${String(g.name || "चौपाल ग्रुप")} — ${sender}`,
          body: msgTxt,
          targetId: String(d.groupId),
          msgId: String(context.params.msgId || ""),
          fromEmail: fromEm,
          excludeEmail: fromEm,
          ts: String(Date.now())
        }
      });
    }
    const toEm = normEmail(d.toEmail);
    if (!toEm || toEm === fromEm) return null;

    const entries = await getTokenEntriesForEmails([toEm]);
    if (!entries.length) return null;

    return sendMulticastAndPrune(entries, {
      android: { priority: "high", ttl: 86400000 },
      data: {
        type: "social_chat",
        title: `💬 ${sender}`,
        body: msgTxt,
        targetId: fromEm,
        msgId: String(context.params.msgId || ""),
        fromEmail: fromEm,
        excludeEmail: fromEm,
        ts: String(Date.now())
      }
    });
  });

// 3. Live Swar-Sabha Broadcast Alert Push (0-Read Topic Broadcast via kc_all_users!)
exports.onSwarSabhaLivePush = fn.firestore
  .document(`${ROOT_COL}/swarsabha_rooms/items/{roomId}`)
  .onCreate(async (snap, context) => {
    const d = snap.data() || {};
    if (d.active === false || (d.status && d.status !== "live")) return null;

    const title = `🪔 लाइव स्वर-सभा आरम्भ: ${d.title || "काव्य गोष्ठी"}`;
    const body = `${d.hostName || "काव्य चौपाल"} के साथ सजीव काव्य-मण्डप में जुड़ने के लिए टैप करें।`;
    const excludeEmail = normEmail(d.hostEmail);

    // [v198 ZERO-READ TOPIC BROADCAST]: Uses kc_all_users topic (0 fcm_tokens/social_users collection reads!)
    return admin.messaging().send({
      topic: "kc_all_users",
      android: { priority: "high", ttl: 3600000 },
      data: {
        type: "swar_sabha",
        title,
        body,
        targetId: String(context.params.roomId || ""),
        excludeEmail,
        ts: String(Date.now())
      }
    });
  });

// 4. General App Notifications (New Poems, Comments, Daad, Announcements)
exports.onNewNotificationPush = fn.firestore
  .document(`${ROOT_COL}/notifications/items/{notifId}`)
  .onCreate(async (snap, context) => {
    const d = snap.data() || {};
    const rawTgts = Array.isArray(d.targetEmails) ? d.targetEmails.map(normEmail).filter(Boolean) : [];
    const targetEm = normEmail(d.targetEmail);
    if (targetEm && !rawTgts.includes(targetEm)) rawTgts.unshift(targetEm);
    const nType = String(d.type || "info").trim().toLowerCase();
    const personalOnlyTypes = { comment: 1, comment_reply: 1, daad: 1, like: 1, follow: 1, reply: 1, admin_edit: 1, social_chat: 1, social_group: 1, chat: 1, missed_call: 1, message: 1, ugc_report: 1, swar_sabha_archive: 1 };
    if (personalOnlyTypes[nType] && !rawTgts.length) return null;
    const excludeEmail = (nType === "missed_call") ? "" : normEmail(d.excludeEmail);
    const dataPayload = {
      type: nType || "info",
      title: String(d.title || "काव्य चौपाल 🪔"),
      body: String(d.body || "काव्य चौपाल पर नई सूचना प्राप्त हुई है।").slice(0, 180),
      targetId: String(d.targetId || ""),
      notifId: String(d.id || context.params.notifId || ""),
      excludeEmail,
      ts: String(Date.now())
    };

    if (!rawTgts.length) {
      return admin.messaging().send({
        topic: "kc_all_users",
        android: { priority: "high", ttl: 86400000 },
        data: dataPayload
      });
    }

    const entries = await getTokenEntriesForEmails(rawTgts);
    if (!entries.length) return null;

    return sendMulticastAndPrune(entries, {
      android: { priority: "high", ttl: 86400000 },
      data: dataPayload
    });
  });

// 5. Scheduled 3-Hour Zombie Auto-End + 7-Day Swar-Sabha Audio Recording Warning (24h before) & Auto-Delete
exports.cleanupExpiredSwarSabhaRecordings = fn.pubsub
  .schedule("every 6 hours")
  .onRun(async () => {
    const now = Date.now();
    const SEVEN_D = 7 * 24 * 60 * 60 * 1000;
    const ONE_D = 24 * 60 * 60 * 1000;
    const ZOMBIE_MS = 3 * 60 * 60 * 1000;
    const roomsCol = db.collection(ROOT_COL).doc("swarsabha_rooms").collection("items");

    // [v198 3-HOUR ZOMBIE SWAR-SABHA SWEEP]: Auto-end abandoned live rooms (>3h idle) just like worker.js!
    const liveSnap = await roomsCol.where("active", "==", true).limit(60).get().catch(() => null);
    if (liveSnap && !liveSnap.empty) {
      for (const ldoc of liveSnap.docs) {
        const lr = ldoc.data() || {};
        if (lr.endedAt || lr.status === "ended") continue;
        const lastTouch = Number(lr.updatedAt || lr.createdAt || 0);
        if (lastTouch && (now - lastTouch) > ZOMBIE_MS) {
          await ldoc.ref.set({
            active: false,
            status: "ended",
            endedAt: now,
            updatedAt: now,
            stageSpeakers: {},
            autoEndedZombie: true
          }, { merge: true }).catch(() => {});
        }
      }
    }

    // [v198 ZERO-STARVATION RECORDING SWEEP]: Filter active==false & hasRecording==true (fallback to orderBy endedAt desc limit 200) so cleanup NEVER stalls after 60 old rooms!
    let snap = await roomsCol
      .where("active", "==", false)
      .where("hasRecording", "==", true)
      .limit(200)
      .get()
      .catch(() => null);
    if (!snap) {
      snap = await roomsCol
        .where("active", "==", false)
        .orderBy("endedAt", "desc")
        .limit(200)
        .get()
        .catch(() => null);
    }
    if (!snap || snap.empty) return null;

    for (const doc of snap.docs) {
      const r = doc.data() || {};
      if (r.audioExpiredDeletedAt) continue;
      if (!(r.hasRecording || r.audioUrl || Number(r.audioChunkCount || 0) > 0)) continue;
      const baseTs = Number(r.endedAt || r.createdAt || 0);
      if (!baseTs) continue;
      const expAt = Number(r.audioExpiresAt || (baseTs + SEVEN_D));
      const rem = expAt - now;
      if (rem > 0 && rem <= ONE_D && !r.audioWarningSent) {
        await doc.ref.set({ audioWarningSent: true, audioWarningSentAt: now, audioExpiresAt: expAt }, { merge: true }).catch(() => {});
        const em = normEmail(r.hostEmail || "ashmitdwivedi01@gmail.com");
        const entries = await getTokenEntriesForEmails([em]);
        if (entries.length) {
          await sendMulticastAndPrune(entries, {
            android: { priority: "high", ttl: 86400000 },
            data: {
              type: "swar_sabha_archive",
              title: "⏳ स्वर-सभा रिकॉर्डिंग 24 घंटे में स्वतः हटेगी",
              body: `“${String(r.title || "स्वर-सभा")}” की ऑडियो रिकॉर्डिंग कल स्वतः हट जाएगी — अभी डाउनलोड कर लें।`,
              targetId: String(doc.id),
              ts: String(Date.now())
            }
          });
        }
      } else if (rem <= 0) {
        // [v157 CLIP-CHUNK PARITY]: Clean up both main room chunks AND per-clip chunks (+ Firebase Storage objects) on 7-day expiry!
        await kcDeleteFirebaseStorageUrlSafe(r.audioUrl);
        const chunkTargets = [doc.id];
        if (Array.isArray(r.clips)) {
          for (const cl of r.clips) {
            if (cl && cl.clipId) chunkTargets.push(String(cl.clipId));
            if (cl && cl.audioUrl) await kcDeleteFirebaseStorageUrlSafe(cl.audioUrl);
          }
        }
        for (const cid of chunkTargets) {
          const chSnap = await db.collection(ROOT_COL).doc("swarsabha_audio_chunks").collection(cid).get().catch(() => null);
          if (chSnap && !chSnap.empty) {
            await Promise.all(chSnap.docs.map((c) => c.ref.delete().catch(() => {})));
          }
        }
        await doc.ref.set({ hasRecording: false, audioUrl: "", audioChunkCount: 0, clips: [], audioExpiredDeletedAt: now }, { merge: true }).catch(() => {});
      }
    }
    return null;
  });
