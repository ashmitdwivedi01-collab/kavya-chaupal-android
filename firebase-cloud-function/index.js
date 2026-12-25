const functions = require("firebase-functions/v1");
const admin = require("firebase-admin");
admin.initializeApp();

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
          list.push({ docId: doc.id, token: d.token, email: em });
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

async function getAllTokenEntries(excludeEmail) {
  const ex = normEmail(excludeEmail);
  const [fSnap, sSnap] = await Promise.all([
    db.collection(ROOT_COL).doc("fcm_tokens").collection("items").get().catch(() => null),
    db.collection(ROOT_COL).doc("social_users").collection("items").get().catch(() => null)
  ]);
  const list = [];
  const seen = new Set();
  if (fSnap) {
    fSnap.forEach((doc) => {
      const d = doc.data() || {};
      const em = normEmail(d.email);
      if (d.token && String(d.token).length > 15 && (!ex || em !== ex) && !seen.has(d.token)) {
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
      if (tk && String(tk).length > 15 && (!ex || em !== ex) && !seen.has(tk)) {
        seen.add(tk);
        list.push({ docId: "", socialDocId: doc.id, token: tk, email: em });
      }
    });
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

// 1. WhatsApp-Grade Incoming Call Ringing + Instant Hangup Stop (Data-Only High-Priority FCM)
exports.onIncomingCallPush = functions.firestore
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

    const callerName = String(after.callerName || after.callerEmail || "काव्य चौपाल सदस्य");
    const callType = String(after.callType || "audio");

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
        callerEmail: normEmail(after.callerEmail),
        callType,
        ts: String(Date.now())
      }
    });
  });

// 2. Chaupal Social 1-to-1 Chat Push Notification
exports.onSocialChatPush = functions.firestore
  .document(`${ROOT_COL}/social_chats/items/{msgId}`)
  .onCreate(async (snap, context) => {
    const d = snap.data() || {};
    const toEm = normEmail(d.toEmail);
    const fromEm = normEmail(d.fromEmail);
    if (!toEm || toEm === fromEm) return null;

    const entries = await getTokenEntriesForEmails([toEm]);
    if (!entries.length) return null;

    const sender = String(d.fromName || fromEm || "काव्य चौपाल सदस्य");
    const msgTxt = String(d.text || "नया संदेश प्राप्त हुआ").slice(0, 140);

    return sendMulticastAndPrune(entries, {
      android: { priority: "high", ttl: 86400000 },
      data: {
        type: "social_chat",
        title: `💬 ${sender}`,
        body: msgTxt,
        targetId: String(context.params.msgId || ""),
        fromEmail: fromEm
      }
    });
  });

// 3. Live Swar-Sabha Broadcast Alert Push
exports.onSwarSabhaLivePush = functions.firestore
  .document(`${ROOT_COL}/swarsabha_rooms/items/{roomId}`)
  .onCreate(async (snap, context) => {
    const d = snap.data() || {};
    if (d.active === false || (d.status && d.status !== "live")) return null;

    const entries = await getAllTokenEntries(d.hostEmail || "");
    if (!entries.length) return null;

    const title = `🪔 लाइव स्वर-सभा आरम्भ: ${d.title || "काव्य गोष्ठी"}`;
    const body = `${d.hostName || "काव्य चौपाल"} के साथ सजीव काव्य-मण्डप में जुड़ने के लिए टैप करें।`;

    return sendMulticastAndPrune(entries, {
      android: { priority: "high", ttl: 3600000 },
      data: {
        type: "swar_sabha",
        title,
        body,
        targetId: String(context.params.roomId || "")
      }
    });
  });

// 4. General App Notifications (New Poems, Comments, Daad, Announcements)
exports.onNewNotificationPush = functions.firestore
  .document(`${ROOT_COL}/notifications/items/{notifId}`)
  .onCreate(async (snap, context) => {
    const d = snap.data() || {};
    const entries = d.targetEmail
      ? await getTokenEntriesForEmails([d.targetEmail])
      : await getAllTokenEntries(d.excludeEmail || "");

    if (!entries.length) return null;

    return sendMulticastAndPrune(entries, {
      android: { priority: "high", ttl: 86400000 },
      data: {
        type: String(d.type || "info"),
        title: String(d.title || "काव्य चौपाल 🪔"),
        body: String(d.body || "काव्य चौपाल पर नई सूचना प्राप्त हुई है।").slice(0, 180),
        targetId: String(d.targetId || ""),
        notifId: String(d.id || context.params.notifId || "")
      }
    });
  });

// 5. Scheduled 7-Day Swar-Sabha Audio Recording Warning (24h before) & Auto-Delete
exports.cleanupExpiredSwarSabhaRecordings = functions.pubsub
  .schedule("every 6 hours")
  .onRun(async () => {
    const now = Date.now();
    const SEVEN_D = 7 * 24 * 60 * 60 * 1000;
    const ONE_D = 24 * 60 * 60 * 1000;
    const snap = await db.collection(ROOT_COL).doc("swarsabha_rooms").collection("items")
      .where("active", "==", false).limit(60).get().catch(() => null);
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
              targetId: String(doc.id)
            }
          });
        }
      } else if (rem <= 0) {
        // [v157 CLIP-CHUNK PARITY]: Clean up both main room chunks AND per-clip chunks on 7-day expiry!
        const chunkTargets = [doc.id];
        if (Array.isArray(r.clips)) {
          for (const cl of r.clips) {
            if (cl && cl.clipId) chunkTargets.push(String(cl.clipId));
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
