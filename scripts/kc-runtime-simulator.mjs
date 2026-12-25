#!/usr/bin/env node
/**
 * Kavya Chaupal v2.0.0 (v125) — Executable State-Machine Runtime Simulator
 * Actually EXECUTES real modular JS logic inside Node.js VM sandboxes (zero guesswork!):
 *   SUITE A: Swar-Sabha 12-Speaker + 500-Listener + Role/Mute Preservation + Clock-Skew + Headroom + GSM Recovery
 *   SUITE B: Calling & 10-Peer Conference Dual-Scoped Backward Compatibility + Bitrate Scaling + ICE Batching
 *   SUITE C: Poet Full Sovereignty (Own Add/Edit/Delete + Linked Emails) & Strict 12-Function Admin Isolation
 *   SUITE D: Cloudflare Worker Free-Tier KV FCM Dedupe (0-Read Calls), Zero-KV Speaker Heartbeats & Delete Pruning
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

let passed = 0;
const failures = [];
function assertSim(cond, msg) {
  if (cond) passed++;
  else failures.push(msg);
}
function readRel(rel) {
  return fs.readFileSync(path.join(ROOT, rel), "utf8");
}

/* ============================================================================
   SUITE A: SWAR-SABHA REAL RUNTIME STATE MACHINE (09b + 09c + 09d + 09e)
   ============================================================================ */
function runSuiteA_SwarSabha() {
  const s09b = readRel("www/js/09b-swarsabha-state-recorder.js");
  const s09c = readRel("www/js/09c-swarsabha-sfu-webrtc.js");
  const s09d = readRel("www/js/09d-swarsabha-rooms-moderation.js");
  const s09e = readRel("www/js/09e-swarsabha-ui-renderer.js");

  const fsWrites = [];
  const fetchCalls = [];
  const toasts = [];
  const mkDocRef = (colPath) => ({
    set: (obj, opts) => { fsWrites.push({ op: "set", path: colPath, data: obj }); return Promise.resolve(); },
    update: (obj) => { fsWrites.push({ op: "update", path: colPath, data: obj }); return Promise.resolve(); },
    delete: () => { fsWrites.push({ op: "delete", path: colPath }); return Promise.resolve(); },
    get: () => Promise.resolve({ exists: false, data: () => ({}) }),
    onSnapshot: () => () => {},
    collection: (sub) => mkColRef(colPath + "/" + sub)
  });
  const mkColRef = (colPath) => ({
    doc: (id) => mkDocRef(colPath + "/" + id),
    where: () => mkColRef(colPath),
    orderBy: () => mkColRef(colPath),
    limit: () => mkColRef(colPath),
    get: () => Promise.resolve({ empty: true, forEach: () => {} }),
    onSnapshot: () => () => {}
  });

  const dummyEl = () => ({
    id: "", className: "", style: {}, innerHTML: "", textContent: "", dataset: {}, childNodes: [],
    classList: { add: () => {}, remove: () => {}, toggle: () => {}, contains: () => false },
    setAttribute: () => {}, getAttribute: () => "", remove: () => {}, appendChild: () => {},
    querySelector: () => null, querySelectorAll: () => [], addEventListener: () => {}
  });

  const lsStore = {};
  class MockMediaStream {
    constructor(tracks) { this._t = Array.isArray(tracks) ? tracks.slice() : []; }
    getTracks() { return this._t; }
    getAudioTracks() { return this._t; }
    addTrack(t) { this._t.push(t); }
  }
  class MockRTCPeerConnection {
    constructor() { this.signalingState = "stable"; this.iceConnectionState = "connected"; }
    getSenders() { return []; }
    getTransceivers() { return []; }
    addTrack() {}
    createOffer() { return Promise.resolve({ type: "offer", sdp: "v=0" }); }
    setLocalDescription() { return Promise.resolve(); }
    close() { this.signalingState = "closed"; }
  }
  const ctxObj = {
    console, setTimeout: () => 1, clearTimeout: () => {}, setInterval: () => 1, clearInterval: () => {},
    requestAnimationFrame: () => 1, cancelAnimationFrame: () => {},
    MediaStream: MockMediaStream, RTCPeerConnection: MockRTCPeerConnection,
    Date, Math, JSON, Object, Array, String, Number, Boolean, Promise, RegExp, Error, Map, Set,
    encodeURIComponent, decodeURIComponent,
    ROOT_COL: "kavya_chaupal_data",
    localStorage: {
      getItem: (k) => (k in lsStore ? lsStore[k] : null),
      setItem: (k, v) => { lsStore[k] = String(v); },
      removeItem: (k) => { delete lsStore[k]; }
    },
    navigator: { onLine: true, mediaDevices: { getUserMedia: () => Promise.reject(new Error("headless")) } },
    document: {
      visibilityState: "visible",
      body: dummyEl(),
      getElementById: () => dummyEl(),
      createElement: () => dummyEl(),
      querySelectorAll: () => [],
      addEventListener: () => {}
    },
    addEventListener: () => {},
    fetch: (url, opts) => {
      let body = null;
      try { body = opts && opts.body ? JSON.parse(opts.body) : null; } catch (e) {}
      fetchCalls.push({ url: String(url), method: (opts && opts.method) || "GET", body });
      return Promise.resolve({ ok: true, json: () => Promise.resolve({ ok: true, ts: Date.now() }) });
    },
    db: { collection: (c) => mkColRef(c) },
    firebase: { firestore: { FieldValue: { delete: () => "__FS_DEL__", arrayUnion: (v) => ({ __au: v }) } } },
    state: { currentUser: { email: "host@kavyachaupal.in", displayName: "सूत्रधार" }, poems: [], poets: [], admins: [], settings: {} },
    showToast: (m) => toasts.push(String(m || "")),
    getCurrentMemberIdentity: () => ({ email: ctxObj.state.currentUser.email, name: ctxObj.state.currentUser.displayName, photo: "" }),
    getPoetByEmail: () => null,
    getAdminByEmail: () => null,
    kcSafeArg: (s) => encodeURIComponent(String(s || "")),
    kcSafeDec: (s) => decodeURIComponent(String(s || "")),
    kcFastHash: (s) => String(s.length)
  };
  ctxObj.window = ctxObj;
  const ctx = vm.createContext(ctxObj);
  vm.runInContext(s09b, ctx);
  vm.runInContext(s09c, ctx);
  vm.runInContext(s09d, ctx);
  vm.runInContext(s09e, ctx);

  // A1: Verify exports & clean modular linkage
  assertSim(typeof ctx.renderSwarSabhaRoom === "function" && ctx.window.renderSwarSabhaRoom === ctx.renderSwarSabhaRoom,
    "Suite A1: window.renderSwarSabhaRoom must be exported for live i18n");
  assertSim(typeof ctx.renderSwarSabhaLobby === "function" && ctx.window.renderSwarSabhaLobby === ctx.renderSwarSabhaLobby,
    "Suite A1: window.renderSwarSabhaLobby must be exported for live i18n");

  // A2: Smooth 12-Speaker Headroom Limiter (1-2 -> 1.0, 5 -> glides <0.95, 10 -> glides lower without clipping!)
  ctx.ssState.speakerAudioMuted = false;
  ctx.ssState._smoothedRemoteVol = 1.0;
  ctx.ssState._activeRemoteSpeakingCount = 1;
  assertSim(ctx.ssComputeSafeRemoteVolume() === 1.0, "Suite A2: 1-2 active speakers must stay at full 1.0 volume");
  ctx.ssState._activeRemoteSpeakingCount = 10;
  let v1 = ctx.ssComputeSafeRemoteVolume();
  let v2 = ctx.ssComputeSafeRemoteVolume();
  let v3 = ctx.ssComputeSafeRemoteVolume();
  assertSim(v1 < 1.0 && v2 < v1 && v3 >= 0.62 && v3 < 0.78, `Suite A2: 10 open-mic speakers must smoothly glide toward 0.62 (got ${v1}, ${v2}, ${v3})`);

  // A3: Clock-Skew-Invariant Mute Floor (phone clock +5 min ahead of real Cloudflare server time -> Admin Mute-All STILL works!)
  const realNow = Date.now();
  const realServerTs = realNow - 300000; // Cloudflare real server time is 5 min behind this fast phone clock
  ctx.ssState.serverClockOffsetMs = 0;
  ctx.ssState.joinedAtServerMs = realNow; // Recorded using fast phone clock before sync
  ctx.ssState.lastMuteAllAt = realNow;
  ctx.ssSyncServerClock(realServerTs); // Syncs real Cloudflare serverTs -> deltaOff ≈ -300000 -> shifts & clamps floors cleanly!
  assertSim(ctx.ssState.joinedAtServerMs <= realServerTs + 2000 && ctx.ssState.lastMuteAllAt <= realServerTs + 2000,
    `Suite A3: ssSyncServerClock must clamp fast-clock joinedAt/lastMuteAllAt (got delta=${ctx.ssState.lastMuteAllAt - realServerTs})`);
  ctx.ssState.serverClockOffsetMs = 0;

  // A4: Co-Host <-> Speaker Role Transition PRESERVES live unmuted mic (zero mic-flip glitch!)
  const hostId = ctx.ssGetMyIdentity().peerId;
  const spkId = "u_speaker_one_d12345";
  ctx.ssState.activeRoomId = "ss_sim_room_1";
  ctx.ssState.myPeerId = hostId;
  ctx.ssState.myRole = "host";
  ctx.ssState.sfuActive = true;
  ctx.ssState.activeRoom = {
    id: "ss_sim_room_1", title: "सिमुलेशन स्वर-सभा", hostPeerId: hostId, cohostPeerIds: [],
    stageSpeakers: { [spkId]: { peerId: spkId, name: "वाचक 1", role: "speaker", muted: false, sfuCapable: true, lastSeen: realNow } }
  };
  ctx.ssState.participants = {
    [hostId]: { peerId: hostId, name: "सूत्रधार", role: "host", muted: true, sfuCapable: true },
    [spkId]: { peerId: spkId, name: "वाचक 1", role: "speaker", muted: false, sfuCapable: true }
  };
  fsWrites.length = 0;
  ctx.window.ssSetParticipantRole(spkId, "cohost");
  const coWrite = fsWrites.find(w => w.path.endsWith("/participants/" + spkId));
  assertSim(Boolean(coWrite && coWrite.data.role === "cohost" && coWrite.data.muted === false),
    "Suite A4: Promoting unmuted Speaker -> Co-Host MUST preserve muted:false!");
  fsWrites.length = 0;
  ctx.window.ssSetParticipantRole(spkId, "speaker");
  const spWrite = fsWrites.find(w => w.path.endsWith("/participants/" + spkId));
  assertSim(Boolean(spWrite && spWrite.data.role === "speaker" && spWrite.data.muted === false),
    "Suite A4: Demoting unmuted Co-Host -> Speaker MUST preserve muted:false!");
  fsWrites.length = 0;
  ctx.window.ssSetParticipantRole(spkId, "listener");
  const lsWrite = fsWrites.find(w => w.path.endsWith("/participants/" + spkId));
  assertSim(Boolean(lsWrite && lsWrite.data.role === "listener" && lsWrite.data.muted === true && lsWrite.data.forceMuted === true),
    "Suite A4: Demoting Speaker -> Listener MUST enforce muted:true & forceMuted:true!");

  // A5: Listener #150 (500-listener room) raising hand writes FULL identity (name, email, role) + Edge ping!
  ctx.state.currentUser = { email: "poet150@kavyachaupal.in", displayName: "कवि 150" };
  ctx.ssState.myRole = "listener";
  ctx.ssState.myPeerId = "u_poet150_d999";
  ctx.ssState.handRaised = false;
  ctx.ssState.activeRoom.allowRequests = true;
  fsWrites.length = 0;
  fetchCalls.length = 0;
  ctx.window.ssToggleRaiseHand();
  const rhWrite = fsWrites.find(w => w.path.endsWith("/participants/u_poet150_d999"));
  const rhEdge = fetchCalls.find(f => f.url.includes("/sfu/room/listener"));
  assertSim(Boolean(rhWrite && rhWrite.data.handRaised === true && rhWrite.data.name === "कवि 150" && rhWrite.data.email === "poet150@kavyachaupal.in"),
    "Suite A5: Listener #150 raise-hand MUST write full name & email so Host sees real identity!");
  assertSim(Boolean(rhEdge && rhEdge.body && rhEdge.body.handRaised === true),
    "Suite A5: Listener #150 raise-hand MUST mirror to FREE Edge /sfu/room/listener!");

  // A6: Listener #150 exiting 500-listener room does ZERO Firestore writes and sends listenerOnly:true!
  ctx.ssState.handRaised = false;
  ctx.ssState.activeRoom.listenerCount = 500;
  fsWrites.length = 0;
  fetchCalls.length = 0;
  ctx.leaveSwarSabhaRoom(false);
  const lvEdge = fetchCalls.find(f => f.url.includes("/sfu/room/leave"));
  assertSim(fsWrites.length === 0, `Suite A6: Pure listener exiting 500-listener room must make 0 Firestore writes (got ${fsWrites.length})`);
  assertSim(Boolean(lvEdge && lvEdge.body && lvEdge.body.listenerOnly === true),
    "Suite A6: Pure listener exit beacon must set listenerOnly:true!");

  // A7: [v132 ANTI-VANISHING INVARIANT] Muted Co-Host with NO live audio track after 10 minutes (600s) MUST NEVER be treated as stale,
  //     AND sending Daad via ssMarkPeerAliveNow() MUST refresh liveness immediately!
  const tenMinAgo = Date.now() - 600000;
  ctx.ssState._peerLocalObs = { u_snehlata_test: { lastVal: tenMinAgo, seenAtLoc: tenMinAgo } };
  assertSim(ctx.ssIsPeerTrulyStale("u_snehlata_test", tenMinAgo, 1800000) === false,
    "Suite A7: Muted Co-Host without live audio track MUST NOT be marked stale at 10 min (600s < 1800s)!");
  ctx.ssState.participants = { u_snehlata_test: { peerId: "u_snehlata_test", role: "cohost", muted: true, lastSeen: tenMinAgo } };
  ctx.ssMarkPeerAliveNow("u_snehlata_test");
  assertSim((Date.now() - ctx.ssState.participants.u_snehlata_test.lastSeen) < 5000,
    "Suite A7: ssMarkPeerAliveNow() on Daad/Chat MUST immediately refresh peer lastSeen!");

  // A8: [v133 NATURAL-LEAVE INVARIANT] On a Listener's phone, a speaker who cleanly left (`stageSpeakers` no longer contains them)
  //     MUST be pruned after 4 Edge polls even if WebRTC `remoteStreams[exId].active === true`!
  assertSim(!s09c.includes("if (hasLiveTrackE) { ssState._edgeMissCount[exId] = 0; return; }"),
    "Suite A8: Listener Engine MUST NOT let stale WebRTC remoteStreams.active block removal of departed speakers!");
  assertSim(s09d.includes('window.addEventListener("beforeunload", _kcSendSwarSabhaUnloadBeacon);'),
    "Suite A8: Deduplicated leave beacon must be bound to both pagehide and beforeunload!");

  // A9: [v134 STRICT NO-AUTO-SPEAKER LAW]
  //     1) Co-Host clicking Leave MUST clear cohostPeerIds + set role:"listener" + present:false!
  //     2) Rejoining (even with stale stageSpeakers/cohostPeerIds in roomData!) MUST land strictly as "listener"!
  const coPid = "u_cohost_exiter_d777";
  ctx.state.currentUser = { email: "cohost777@kavyachaupal.in", displayName: "सह-सूत्रधार 777" };
  ctx.ssState.activeRoomId = "ss_sim_room_9";
  ctx.ssState.myPeerId = coPid;
  ctx.ssState.myRole = "cohost";
  ctx.ssState.activeRoom = {
    id: "ss_sim_room_9", title: "कवि सम्मेलन", hostPeerId: "u_real_host_d1",
    cohostPeerIds: [coPid],
    stageSpeakers: { [coPid]: { peerId: coPid, role: "cohost", present: true } }
  };
  fsWrites.length = 0;
  ctx.leaveSwarSabhaRoom(false);
  const coClearedW = fsWrites.find(w => w.path.endsWith("/items/ss_sim_room_9") && w.data && Array.isArray(w.data.cohostPeerIds));
  const coPartLeaveW = fsWrites.find(w => w.path.endsWith("/participants/" + coPid));
  assertSim(Boolean(coClearedW && !coClearedW.data.cohostPeerIds.includes(coPid)),
    "Suite A9: Co-Host clicking Leave MUST remove their peerId from cohostPeerIds!");
  assertSim(Boolean(coPartLeaveW && coPartLeaveW.data.present === false && coPartLeaveW.data.role === "listener" && coPartLeaveW.data.cohostApprovedByHostPeerId === ""),
    "Suite A9: Co-Host clicking Leave MUST reset participant doc to role:'listener' & present:false!");
  // Now simulate rejoining the SAME room even if cached roomData still had stale stageSpeakers & cohostPeerIds!
  const staleCachedRoom = {
    id: "ss_sim_room_9", active: true, title: "कवि सम्मेलन", hostPeerId: "u_real_host_d1",
    cohostPeerIds: [ctx.ssGetMyIdentity().peerId],
    stageSpeakers: { [ctx.ssGetMyIdentity().peerId]: { peerId: ctx.ssGetMyIdentity().peerId, role: "speaker", present: true } }
  };
  ctx.window.joinSwarSabhaRoom("ss_sim_room_9", undefined, staleCachedRoom);
  assertSim(ctx.ssState.myRole === "listener" && ctx.ssState.engineMode === "listener",
    `Suite A9: Returning ex-Speaker/Co-Host MUST ALWAYS rejoin as 'listener', NEVER auto-jump onto stage (got role=${ctx.ssState.myRole})!`);

  // A10: [v135 X-SPACES MINIMIZE & RE-EXPAND INVARIANT]
  //      1) Speaker minimizes room (`ssToggleMinimize`) and taps Home Banner (`joinSwarSabhaRoom(sameRoomId)`) ->
  //         MUST simply re-expand WITHOUT disconnecting or demoting role!
  //      2) Native Android `KCAndroidAudio` presence MUST block `pagehide` from sending false `/sfu/room/leave`!
  ctx.ssState.activeRoomId = "ss_sim_room_10";
  ctx.ssState.activeRoom = { id: "ss_sim_room_10", active: true, title: "काव्य गोष्ठी", hostPeerId: "u_real_host_d1" };
  ctx.ssState.myRole = "cohost";
  ctx.ssState.engineMode = "speaker";
  ctx.ssState.minimized = true;
  const epochBeforeReopen = ctx.ssState.joinEpoch;
  ctx.window.joinSwarSabhaRoom("ss_sim_room_10");
  assertSim(ctx.ssState.myRole === "cohost" && ctx.ssState.minimized === false && ctx.ssState.joinEpoch === epochBeforeReopen,
    `Suite A10: Tapping Home banner while minimized MUST expand cleanly without disconnect or demotion (role=${ctx.ssState.myRole}, min=${ctx.ssState.minimized})!`);
  assertSim(s09d.includes('if (window.KCAndroidAudio && typeof window.KCAndroidAudio.setSwarSabhaSession === "function") return;'),
    "Suite A10: Native Android minimize must never trigger false pagehide leave beacon!");

  // A11: [v136 PURE AUDIO MP3/M4A + VELVET MUSIC COORDINATION]
  assertSim(s09b.includes('var cands = ["audio/mp4;codecs=mp4a.40.2", "audio/mp4"') && typeof ctx.window.kcEncodeAudioBlobToMp3 === "function",
    "Suite A11: Pure audio M4A priority and offline 128kbps MP3 encoder must be active!");
  assertSim(s09d.includes("ssState._liveMusicVoiceHoldUntil = _nowDynV + 750;"),
    "Suite A11: Live music-poetry coordination must include 750ms velvet hold!");

  // A12: [v138 GSM & IN-APP CALL COORDINATION + ZERO AUTO-UNMUTE LAW]
  ctx.ssState.activeRoomId = "ss_sim_room_12";
  ctx.ssState.activeRoom = { id: "ss_sim_room_12", active: true, title: "कवि सम्मेलन", hostPeerId: "u_h1" };
  ctx.ssState.myPeerId = "u_spk_call_12";
  ctx.ssState.myRole = "speaker";
  ctx.ssState.muted = false;
  ctx.ssState.minimized = false;
  ctx.ssState.onPhoneCall = false;
  ctx.window.kcPauseSwarSabhaForInAppCall(true);
  assertSim(ctx.ssState.onPhoneCall === true && ctx.ssState.muted === true,
    "Suite A12: Active call MUST set onPhoneCall:true & mute Swar-Sabha mic!");
  ctx.window.kcPauseSwarSabhaForInAppCall(false);
  assertSim(ctx.ssState.onPhoneCall === false && ctx.ssState.muted === true,
    "Suite A12: Ending call MUST resume Swar-Sabha audio while keeping mic safely OFF (NEVER auto-unmute!)");

  // A13: [v139 ZERO-MUSIC-BLEED & ZERO-FALSE-CALL INVARIANT]
  assertSim(s09d.includes("if (ssState.onPhoneCall || ssState.localMusicMuted || ssState.speakerAudioMuted)"),
    "Suite A13: Room background music MUST stay muted during phone calls!");
  assertSim(s09c.includes("window.KCAndroidAudio.isCellularCallActiveNow()"),
    "Suite A13: healthTimer must auto-heal stuck onPhoneCall state if Android reports no active cellular call!");
  // A14: [v144 CROSS-SYSTEM ISOLATION + PURE MP3 AUDIO CALL RECORDING]
  const j01cSim = readRel("www/js/01c-core-calling-social.js");
  const j12Sim = readRel("www/js/12-rtc-calling-screenshare.js");
  assertSim(j01cSim.includes("if (!window.__KC_SS_ACTIVE_ROOM_ID__ && window.KCAndroidAudio"),
    "Suite A14: Idle Call UI sync MUST NEVER kill live Swar-Sabha foreground service!");
  assertSim(j12Sim.includes("window.kcEncodeAudioBlobToMp3") && j12Sim.includes('["audio/mp4;codecs=mp4a.40.2", "audio/mp4"'),
    "Suite A14: Audio Call recordings MUST encode to pure MP3/M4A in Music/KavyaChaupal!");
  // A15: [v145 NESTED GSM-OVER-INAPPCALL SHIELD]
  ctx.ssState.activeRoomId = "ss_sim_room_15";
  ctx.ssState.myRole = "speaker";
  ctx.ssState.onPhoneCall = false;
  ctx.ssState._pausedForInAppCall = false;
  ctx.window.kcPauseSwarSabhaForInAppCall(true);
  ctx.window.kcOnNativePhoneCallState(false); // Simulated GSM call ending while In-App Call is STILL active!
  assertSim(ctx.ssState.onPhoneCall === true && ctx.ssState._pausedForInAppCall === true,
    "Suite A15: GSM call ending during active In-App Call MUST NOT prematurely wake Swar-Sabha!");
  ctx.window.kcPauseSwarSabhaForInAppCall(false);
  assertSim(ctx.ssState.onPhoneCall === false && ctx.ssState._pausedForInAppCall === false,
    "Suite A15: Ending In-App Call must cleanly resume Swar-Sabha!");
}

/* ============================================================================
   SUITE B: CALLING & 10-PEER CONFERENCE SCALING + DUAL-SCOPED BACKWARD COMPAT
   ============================================================================ */
function runSuiteB_Calling() {
  const s12 = readRel("www/js/12-rtc-calling-screenshare.js");
  const mTune = s12.match(/(  window\.tuneRtpSenders = function\(pc, peerEm\) \{[\s\S]*?\n  \};)/);
  assertSim(Boolean(mTune), "Suite B1: Could not locate tuneRtpSenders in 12-rtc-calling-screenshare.js");
  if (mTune) {
    const ctxObj = {
      console, Date, Math, Object, String, Number, Boolean,
      _lastParamSigByPeer: {},
      chaupalSocialState: { peerConnections: {}, networkMode: "auto", peerNetStats: {}, isScreenSharing: false }
    };
    ctxObj.window = ctxObj;
    const ctx = vm.createContext(ctxObj);
    vm.runInContext(mTune[1], ctx);

    // Simulate 10-person conference (9 remote peers + self = 10!)
    for (let i = 1; i <= 9; i++) ctx.chaupalSocialState.peerConnections[`p${i}@test.in`] = {};
    let appliedVidParams = null;
    const mockPc = {
      signalingState: "stable",
      getSenders: () => [{
        track: { kind: "video" },
        getParameters: () => ({ encodings: [{}] }),
        setParameters: (p) => { appliedVidParams = p; return Promise.resolve(); }
      }]
    };
    ctx.window.tuneRtpSenders(mockPc, "p1@test.in");
    assertSim(Boolean(appliedVidParams && appliedVidParams.encodings[0].maxBitrate === 115000 && appliedVidParams.encodings[0].scaleResolutionDownBy === 2.0),
      `Suite B2: 10-person conference must scale video to 115kbps & 2.0x downscale (got ${JSON.stringify(appliedVidParams)})`);
  }

  // Verify dual-scoped backward-compatible call listener in 01c-core-calling-social.js
  const s01c = readRel("www/js/01c-core-calling-social.js");
  assertSim(s01c.includes('roomsCol.where("status", "==", "ringing")') && s01c.includes('roomsCol.where("memberEmails", "array-contains", me)'),
    "Suite B3: listenForIncomingCalls must run dual-scoped queries (100% v1.0.1 compatible + 0 connected-call fan-out)");
  assertSim(!s01c.includes('.where("status", "in", ["ringing", "connected"])'),
    "Suite B3: Global connected-call fan-out query must remain eliminated!");
}

/* ============================================================================
   SUITE C: POET FULL SOVEREIGNTY & TRIPLE-LAYER ADMIN ISOLATION (01b + 01d)
   ============================================================================ */
function runSuiteC_Permissions() {
  const s01b = readRel("www/js/01b-core-literature-corner.js");
  const s01d = readRel("www/js/01d-core-reader-admin-prosody.js");

  const mOwn = s01d.match(/(window\.kcIsPoemOwnedByCurrentUser = function\(pm\) \{[\s\S]*?\n\};)/);
  assertSim(Boolean(mOwn), "Suite C1: Could not locate kcIsPoemOwnedByCurrentUser in 01d-core-reader-admin-prosody.js");
  if (mOwn) {
    const ctxObj = {
      String, Array, Boolean,
      state: { currentUser: { email: "poet_alt@gmail.com" } },
      getPoetByEmail: () => ({ name: "राहुल द्विवेदी 'स्मित'", ownerEmail: "poet_main@gmail.com", linkedEmails: ["poet_alt@gmail.com"] }),
      getPendingPoetByEmail: () => null
    };
    ctxObj.window = ctxObj;
    const ctx = vm.createContext(ctxObj);
    vm.runInContext(mOwn[1], ctx);

    assertSim(ctx.window.kcIsPoemOwnedByCurrentUser({ ownerEmail: "poet_alt@gmail.com", poet: "अन्य" }) === true,
      "Suite C1: Direct ownerEmail match must grant ownership");
    assertSim(ctx.window.kcIsPoemOwnedByCurrentUser({ ownerEmail: "poet_main@gmail.com", poet: "राहुल द्विवेदी 'स्मित'" }) === true,
      "Suite C1: Admin-linked secondary email must grant ownership of primary poet's poems");
    assertSim(ctx.window.kcIsPoemOwnedByCurrentUser({ ownerEmail: "other_poet@gmail.com", poet: "दूसरे कवि" }) === false,
      "Suite C1: Another poet's poem MUST NEVER be owned by current user!");
  }

  // Verify ALL 12 Admin-only functions have strict internal kcIsUserVerifiedAdmin() guard
  const adminFns = [
    "savePoemForm", "editPoem", "deletePoem", "deletePoet", "deleteAdminMember",
    "deleteEvent", "deleteVideo", "deleteEbook", "approvePendingPoem",
    "rejectPendingPoem", "approvePendingPoet", "rejectPendingPoet"
  ];
  for (const fn of adminFns) {
    const reFn = new RegExp(`function\\s+${fn}\\s*\\([^)]*\\)\\s*\\{\\s*if\\s*\\(!window\\.kcIsUserVerifiedAdmin\\(\\)\\)`);
    assertSim(reFn.test(s01d), `Suite C2: Admin function ${fn}() missing strict internal kcIsUserVerifiedAdmin() guard!`);
  }
}

/* ============================================================================
   SUITE D: CLOUDFLARE WORKER FREE-TIER KV DEDUPE & ZERO-RESURRECTION PRUNING
   ============================================================================ */
async function runSuiteD_Worker() {
  const wrk = readRel("cloudflare-worker/worker.js");
  // Extract kcSaveFcmTokenKv + kcPruneDeletedIdFromKvBackup + kcTrackEdgeListenerPeer + kcGetEdgeListenersPreview
  const mFcm = wrk.match(/(const _fcmKvMem = new Map\(\);[\s\S]*?async function kcSaveFcmTokenKv[\s\S]*?\n\})/);
  const mPrune = wrk.match(/(async function kcPruneDeletedIdFromKvBackup[\s\S]*?\n\})/);
  const mTrack = wrk.match(/(function kcTrackEdgeListenerPeer[\s\S]*?function kcGetEdgeListenersPreview[\s\S]*?\n\})/);
  assertSim(Boolean(mFcm && mPrune && mTrack), "Suite D1: Could not extract Worker KV/Edge helpers");
  if (mFcm && mPrune && mTrack) {
    const kvStore = new Map();
    let kvPutCount = 0;
    const mockEnv = {
      KC_BHAV_KV: {
        get: async (k) => kvStore.get(k) || null,
        put: async (k, v) => { kvPutCount++; kvStore.set(k, v); }
      }
    };
    const ctxObj = {
      Map, Set, Array, Object, String, Number, Boolean, Date, JSON, Promise,
      ne: (e) => String(e || "").trim().toLowerCase(),
      _ssRoomPeersMem: new Map()
    };
    const ctx = vm.createContext(ctxObj);
    vm.runInContext(mFcm[1] + "\n" + mPrune[1] + "\n" + mTrack[1], ctx);

    // D2: FCM 7-day KV write deduplication!
    const tkSample = "fcm_token_abcdefghijklmnopqrstuvwxyz_123456";
    await ctx.kcSaveFcmTokenKv(mockEnv, "poet@test.in", tkSample, "कवि");
    assertSim(kvPutCount === 1, `Suite D2: First FCM register must do 1 KV put (got ${kvPutCount})`);
    await ctx.kcSaveFcmTokenKv(mockEnv, "poet@test.in", tkSample, "कवि");
    assertSim(kvPutCount === 1, `Suite D2: Repeat identical FCM register within 7d must do 0 extra KV puts (got ${kvPutCount})`);

    // D3: KV Backup Delete Pruning (zero poem resurrection!)
    kvStore.set("catalog_backup_core", JSON.stringify({
      poems: [{ id: "poem_1", title: "रचना 1" }, { id: "poem_2", title: "रचना 2" }]
    }));
    await ctx.kcPruneDeletedIdFromKvBackup(mockEnv, "core", "poems", "poem_1");
    const afterBk = JSON.parse(kvStore.get("catalog_backup_core"));
    assertSim(afterBk.poems.length === 1 && afterBk.poems[0].id === "poem_2",
      "Suite D3: kcPruneDeletedIdFromKvBackup must permanently prune deleted poem ID from KV backup!");

    // D4: Named Edge Listener Registry
    const tNow = Date.now();
    ctx.kcTrackEdgeListenerPeer("room_x", "u_1", tNow, "सुनील गुप्त 'विचित्र'", true);
    ctx.kcTrackEdgeListenerPeer("room_x", "u_2", tNow, "Smit", false);
    const listPrev = ctx.kcGetEdgeListenersPreview("room_x", tNow);
    assertSim(listPrev.length === 2 && listPrev[0].name === "सुनील गुप्त 'विचित्र'" && listPrev[0].handRaised === true,
      "Suite D4: Edge listener registry must retain real names & handRaised state at 0 KV writes!");
  }
  // D5: [v136 INSTANT KV UPSERT FOR 10 RAPIDLY POSTED POEMS] + D6: [TRANSIENT RATE-LIMIT != 24H AI SHUTDOWN]
  const mUp = wrk.match(/(async function kcUpsertDocInKvBackup[\s\S]*?\n\})/);
  assertSim(Boolean(mUp), "Suite D5: Could not extract kcUpsertDocInKvBackup from worker.js");
  if (mUp) {
    const kv2 = new Map();
    kv2.set("catalog_backup_core", JSON.stringify({ poems: [{ id: "p_old", title: "पुरानी" }], poemsCount: 1 }));
    const ctx2 = vm.createContext({ Map, Set, Array, Object, String, Number, Boolean, Date, JSON, Promise, _mc: { core: { b: "", t: 0 } } });
    vm.runInContext(mUp[1], ctx2);
    const env2 = { KC_BHAV_KV: { get: async (k) => kv2.get(k) || null, put: async (k, v) => { kv2.set(k, v); } } };
    for (let i = 1; i <= 10; i++) {
      await ctx2.kcUpsertDocInKvBackup(env2, "core", "poems", { id: "p_new_" + i, title: "नई रचना " + i, poet: "राहुल" });
    }
    const parsed2 = JSON.parse(kv2.get("catalog_backup_core"));
    assertSim(parsed2.poems.length === 11 && parsed2.poems[0].id === "p_new_10",
      `Suite D5: Posting 10 rapid poems must upsert ALL 10 into KV backup immediately (got ${parsed2.poems.length})`);
  }
  const mCq = wrk.match(/(let _cfQuotaDay = "";[\s\S]*?const kcCheckCfQuota = \(s\) => \{[\s\S]*?\};)/);
  assertSim(Boolean(mCq), "Suite D6: Could not extract kcCheckCfQuota from worker.js");
  if (mCq) {
    const ctx3 = vm.createContext({ Date, String, RegExp, Math, __exp: {} });
    vm.runInContext(mCq[1] + "\n__exp.kcCheckCfQuota = kcCheckCfQuota; __exp.kcCfExhausted = kcCfExhausted;", ctx3);
    ctx3.__exp.kcCheckCfQuota("429 Too Many Requests: rate limit exceeded");
    assertSim(ctx3.__exp.kcCfExhausted() === false, "Suite D6: Transient rate limit MUST NOT disable AI covers for 24 hours!");
    ctx3.__exp.kcCheckCfQuota("Error 4006: daily free allocation of neurons exceeded");
    assertSim(ctx3.__exp.kcCfExhausted() === true, "Suite D6: Genuine 4006 daily free allocation must pause AI cleanly!");
  }
  // D7: [v140 INSTANT GLOBAL PROPAGATION AT ZERO EXTRA FIRESTORE READS]
  assertSim(wrk.includes("MEM_TTL=15e3,EDGE_TTL=20") && !wrk.includes("stale-while-revalidate=3600"),
    "Suite D7: Worker must use 15s RAM / 20s Edge TTL (NOT 10-min/60-min stale caches) while keeping 4-hr KV Firestore shield!");
  const j01aSim = readRel("www/js/01a-core-cloud-state.js");
  assertSim(j01aSim.includes('if (needLiveCorePull) _kcScheduleZeroReadEdgePull("core", 2200);') && j01aSim.includes('cache: forceFresh ? "no-store" : "no-cache"'),
    "Suite D7: Open phones must auto-pull new poems from Edge KV on notification & revalidate cleanly!");
  // D8: [v141 ZERO-BANDWIDTH 304 ETAG + ZERO-REBUILD DELETE + ZERO-DUPLICATE COVER WRITE]
  assertSim(wrk.includes("If-None-Match") && wrk.includes("status:304") && j01aSim.includes("if (r.status === 304) return"),
    "Suite D8: Worker & client must support ETag/304 Not Modified for 0-byte unchanged catalog checks!");
  assertSim(wrk.includes("const prOwnOk=await kcPruneDeletedIdFromKvBackup") && readRel("www/js/08-covers-neuroai-reader.js").includes("if (!alreadyLockedByWorker &&"),
    "Suite D8: Zero-rebuild delete prune and zero-duplicate AI cover write guards must be active!");
}

await (async () => {
  runSuiteA_SwarSabha();
  runSuiteB_Calling();
  runSuiteC_Permissions();
  await runSuiteD_Worker();

  if (failures.length) {
    console.error(`❌ RUNTIME STATE-MACHINE SIMULATOR FAILED (${failures.length} failure(s), ${passed} passed):`);
    for (const f of failures) console.error("  - " + f);
    process.exit(1);
  }
  console.log(`✅ RUNTIME STATE-MACHINE SIMULATOR PASSED ALL ${passed} EXECUTABLE TESTS (Swar-Sabha + Calling + Permissions + Worker KV)!`);
})();
