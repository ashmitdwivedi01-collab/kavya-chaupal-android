#!/usr/bin/env python3
"""
Kavya Chaupal — Permanent Anti-Regression & Quality Shield
Runs automatically in GitHub Actions (Step 6C) before EVERY APK / Play Store AAB build.
Blocks ANY commit that re-introduces a previously fixed bug, breaks inline handler scopes,
causes Android keyboard focus-loss, or violates Google Play compliance invariants.
"""

import glob
import os
import py_compile
import re
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def read(rel):
    p = os.path.join(ROOT, rel)
    if not os.path.exists(p):
        return ""
    with open(p, "r", encoding="utf-8") as f:
        return f.read()


def main():
    failures = []
    checks_run = 0

    def check(cond, msg):
        nonlocal checks_run
        checks_run += 1
        if not cond:
            failures.append(msg)

    idx = read("www/index.html")
    j01a = read("www/js/01a-core-cloud-state.js")
    j01b = read("www/js/01b-core-literature-corner.js")
    j01c = read("www/js/01c-core-calling-social.js")
    j01d = read("www/js/01d-core-reader-admin-prosody.js")
    j01 = j01a + "\n" + j01b + "\n" + j01c + "\n" + j01d
    j02 = read("www/js/02-studio-pro.js")
    j04a = read("www/js/04a-chhand-core-catalog.js")
    j04b = read("www/js/04b-chhand-mukt-riddles-jayanti.js")
    j04c = read("www/js/04c-chhand-scientific-engine.js")
    j04 = j04a + "\n" + j04b + "\n" + j04c
    j08 = read("www/js/08-covers-neuroai-reader.js")
    j09a = read("www/js/09a-diary-voice-engagement.js")
    j09b = read("www/js/09b-swarsabha-state-recorder.js")
    j09c = read("www/js/09c-swarsabha-sfu-webrtc.js")
    j09d = read("www/js/09d-swarsabha-rooms-moderation.js")
    j09e = read("www/js/09e-swarsabha-ui-renderer.js")
    j09f = read("www/js/09f-video-comments-engagement.js")
    j09 = j09a + "\n" + j09b + "\n" + j09c + "\n" + j09d + "\n" + j09e + "\n" + j09f
    j11 = read("www/js/11-auth-ota-admin-back.js")
    j12 = read("www/js/12-rtc-calling-screenshare.js")
    wrk = read("cloudflare-worker/worker.js")
    fcf = read("firebase-cloud-function/index.js")
    yml_raw = read(".github/workflows/build-apk.yml")
    check(len(yml_raw.encode("utf-8")) < 32768, f"REGRESSION: build-apk.yml bloated to {len(yml_raw.encode('utf-8'))} bytes (must stay <32 KB — keep Java/Python in native-src/ & scripts/)!")
    nat_parts = [yml_raw]
    for _np in ["scripts/configure-android-project.py", "scripts/prepare-play-aab.py", "scripts/generate-update-manifest.py", "native-src/direct/MainActivity.java", "native-src/play/MainActivity.java", "native-src/play/ota-stub.js"]:
        if os.path.exists(os.path.join(ROOT, _np)):
            nat_parts.append(read(_np))
    _nat_dir = os.path.join(ROOT, "native-src/android/java")
    if os.path.isdir(_nat_dir):
        for _jf in sorted(os.listdir(_nat_dir)):
            if _jf.endswith(".java"):
                nat_parts.append(f"// FILE: {_jf}\n" + read(os.path.join("native-src/android/java", _jf)))
    yml = "\n".join(nat_parts)
    css05 = read("www/css/05-native-app-ui.css")

    js_files = {}
    for fp in sorted(glob.glob(os.path.join(ROOT, "www/js/*.js"))):
        js_files[os.path.basename(fp)] = open(fp, "r", encoding="utf-8").read()

    # 1. [v197 DYNAMIC SINGLE-SOURCE VERSION/EPOCH/SERVICE EXTRACTION]: No more 40-place hardcoded edits per release!
    _m_ver = re.search(r'window\.KC_APP_VERSION\s*=\s*"(\d+\.\d+\.\d+)";', idx)
    _m_vcd = re.search(r'window\.KC_ANDROID_VERSION_CODE\s*=\s*(\d+);', idx)
    _m_ep  = re.search(r'window\.KC_BUILD_EPOCH\s*=\s*(\d+);', idx)
    _m_svc = re.search(r'service:"(kavya-chaupal-v\d+-playstore-v\d+-\d+-\d+)"', wrk)
    CUR_VER   = _m_ver.group(1) if _m_ver else ""
    CUR_VCODE = int(_m_vcd.group(1)) if _m_vcd else 0
    CUR_EPOCH = int(_m_ep.group(1)) if _m_ep else 0
    CUR_SVC   = _m_svc.group(1) if _m_svc else ""
    CUR_EPOCH_TOK = f"KC_BUILD_EPOCH = {CUR_EPOCH}"
    check(bool(CUR_VER) and CUR_VCODE >= 3 and CUR_EPOCH >= 1801400000197 and bool(CUR_SVC),
          f"Metadata invalid: ver={CUR_VER}, vCode={CUR_VCODE}, epoch={CUR_EPOCH}, svc={CUR_SVC}")
    check(f'window.KC_APP_VERSION = "{CUR_VER}";' in idx, "www/index.html missing valid KC_APP_VERSION")
    check(f"window.KC_ANDROID_VERSION_CODE = {CUR_VCODE};" in idx, "www/index.html missing valid KC_ANDROID_VERSION_CODE")
    check("संस्करण v1.0.0" not in idx, "Stale visible v1.0.0 label found in www/index.html")
    check("KC-STUDIO PRO v1.0.0" not in j02, "Stale visible v1.0.0 label found in 02-studio-pro.js")

    # 2. Zero Android Keyboard Focus-Loss Traps (oninput calling full DOM re-render)
    for fn, txt in js_files.items():
        for i, ln in enumerate(txt.splitlines(), 1):
            if "oninput=" in ln and any(r in ln for r in [
                "renderAdminStudio(", "renderSwarSabhaDrawer(", "renderStudioPane(",
                "renderAll(", "renderChaupalSahityaCorner("
            ]):
                failures.append(f"FOCUS-LOSS TRAP in {fn}:{i}: oninput triggers full DOM re-render!")
    checks_run += 1

    # 3. Zero IIFE-Trapped / Undefined Inline Event Handlers in Critical Modules
    all_comb = "\n".join(js_files.values())
    w_exp = set(re.findall(r"window\.([A-Za-z_$][A-Za-z0-9_$]*)\s*=", all_comb))
    t_fn = set(re.findall(r"^(?:async\s+)?function\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*\(", all_comb, re.M))
    g_ok = w_exp | t_fn | {
        "window", "document", "event", "this", "state", "console", "setTimeout", "clearTimeout",
        "alert", "confirm", "dec", "arg", "kcSafeDec", "kcSafeArg", "open", "close",
        "Math", "Date", "Number", "String", "Boolean", "Array", "Object", "JSON",
        "encodeURIComponent", "decodeURIComponent", "parseInt", "parseFloat",
        "history", "location", "navigator", "localStorage", "rgba", "var", "HD", "vEsc"
    }
    for fn in sorted(js_files.keys()):
        for i, ln in enumerate(js_files.get(fn, "").splitlines(), 1):
            # Match JS-escaped \"...\" attributes and raw "..." attributes separately so closing delimiter never overflows!
            _attr_hits = [m.group(1) for m in re.finditer(r'(?:onclick|oninput|onchange|ontouchstart|onkeydown)=\\"((?:(?!\\").)*)\\"', ln)]
            _ln_no_esc = re.sub(r'(?:onclick|oninput|onchange|ontouchstart|onkeydown)=\\"(?:(?!\\").)*\\"', '', ln)
            _attr_hits += [m.group(1) for m in re.finditer(r'(?:onclick|oninput|onchange|ontouchstart|onkeydown)="([^"]*)"', _ln_no_esc)]
            for _raw_h in _attr_hits:
                # Strip JS build-time concatenations like `" + safeArg(x) + "` so only true runtime DOM calls are checked!
                _rt_h = re.sub(r'"\s*\+.*?\+\s*"', 'VAL', _raw_h)
                _rt_h = re.sub(r"'\s*\+.*?\+\s*'", 'VAL', _rt_h)
                h = _rt_h.replace("\\'", "'").replace('\\"', '"')
                for cm in re.finditer(r'(?<![.\w$])([A-Za-z_$][A-Za-z0-9_$]*)\s*\(', h):
                    f = cm.group(1)
                    if f not in g_ok and f not in {"if", "for", "while", "switch", "return", "typeof", "function", "new", "void", "try", "catch"}:
                        failures.append(f"IIFE/MISSING HANDLER in {fn}:{i}: `{f}()` is not globally exported!")
    checks_run += 1

    # 4. Phase 1 & 2 Invariants (Zero-Poem-Loss, Edge Purge, Dictionary Accuracy)
    check('listPlain(p,tk,"kavya_chaupal_data/poems/items",24,300' in wrk, "worker.js poems pagination regressed below 24 pages!")
    check("kcPersistFullCatalogToIdb" in j01 and "suspectTruncP" in j01, "01-core-app.js missing Zero-Poem-Loss IDB & truncation shield!")
    check('section === "core" || section === "extra"' in j01, "01-core-app.js kcPurgeEdgeCatalog lost core/extra direct support!")

    # 5. Phase 3 Studio Zero-Freeze & Clean-Voice Invariants
    rec_start = j02.find("function beginHardwareRecording")
    rec_end = j02.find("function pauseResumeRecording", rec_start)
    rec_blk = j02[rec_start:rec_end] if rec_start != -1 and rec_end != -1 else ""
    check("startOngoingCall" not in rec_blk, "REGRESSION: startOngoingCall returned inside Studio recording (causes Android Camera2 freeze)!")
    check("requestData" not in rec_blk, "REGRESSION: studioRecorder.requestData() returned (causes encoder freeze)!")
    check("stopMicVuMeter();" in rec_blk, "REGRESSION: Single-AudioContext stopMicVuMeter() guard missing in beginHardwareRecording!")
    check("noiseSuppression: true" in j02 and "voiceNoiseGate: true" in j02, "REGRESSION: Studio Clean-Voice DSP / Noise Gate missing!")
    check("kcs18-review-overlay" in j02 and "kcs18-review-prog-wrap" in j02, "REGRESSION: Top-Layer Studio Review Overlay or Save Progress Bar missing!")

    # 6. Phase 4 Calling, Ghost Calls, Camera Flip & Deep-Link Invariants
    check("kcNavigateToNotificationTarget" in j01, "REGRESSION: Unified deep-link notification router missing!")
    check("kcIsCallRoomDismissed" in j01 and "kcIsCallRoomDismissed" in j11, "REGRESSION: Zero-Ghost-Call dismissed room shield missing!")
    check("600000L" not in yml, "REGRESSION: 10-minute ghost-call FCM staleness window returned in build-apk.yml!")
    check("_kcCallFlipBusy" in j01 and "vidSender.replaceTrack(newVidTrack)" in j01, "REGRESSION: Zero-Audio-Drop Conference Camera Flip missing!")
    check("framesDecoded" in j12, "REGRESSION: 2-tier video freeze detector missing in 12-rtc!")

    # 7. Phase 5 Swar-Sabha Audio Recording, Recitation, Music & 7-Day Expiry Invariants
    rec_bus_s = j09.find("function addClonedTrackToRecBus")
    rec_bus_e = j09.find("function removeClonedTrackFromRecBus", rec_bus_s)
    rec_bus_blk = j09[rec_bus_s:rec_bus_e] if rec_bus_s != -1 and rec_bus_e != -1 else ""
    check(".clone()" not in rec_bus_blk, "REGRESSION: Silent Android aTr.clone() returned inside Swar-Sabha recording bus!")
    check("window.renderSwarSabhaDrawer = renderSwarSabhaDrawer;" in j09, "REGRESSION: window.renderSwarSabhaDrawer export missing (breaks music UI)!")
    check("ssToggleRealMusic" in j09 and "ssStopRealMusic" in j09, "REGRESSION: Clean Swar-Sabha music toggle/stop handlers missing!")
    check("kc-reader-top-recit-bar" in j09, "REGRESSION: Top-of-Reader public poem recitation player missing!")
    check("/swarsabha/cleanup-expired" in wrk and "async scheduled(" in wrk, "REGRESSION: 7-day Swar-Sabha expiry cleanup missing in worker.js!")

    # 8. Ideal Flagship UX & Chaupal Sahitya Invariants
    check("getChaupalSahityaPoems" in j04, "REGRESSION: Home renderPoemsGrid stopped reading poet-based Chaupal Sahitya!")
    check("kcOpenSahityaPoetModal" in j08 and "kcSafeRemoveSahityaPoet" in j08, "REGRESSION: Ideal Chaupal Sahitya Modal & safe removal missing!")
    check("kcFilterAdminListInPlace" in j01, "REGRESSION: Universal Admin Studio in-place search missing!")
    check("window.poemCardHTML(p)" in j01, "REGRESSION: Poet Profile stopped using unified window.poemCardHTML!")
    check("#theme-toggle-btn" in css05 and "kc-sahitya-topbar" in css05, "REGRESSION: Clean 4-icon header / Ideal Chaupal Sahitya CSS missing!")

    # 9. Google Play Store Step 9B Policy Invariants
    check('android.permission.RECEIVE_BOOT_COMPLETED" tools:node="remove"' in yml, "REGRESSION: Play Store BOOT_COMPLETED removal missing in build-apk.yml!")
    check('com.google.android.gms.permission.AD_ID" tools:node="remove"' in yml, "REGRESSION: Play Store AD_ID removal missing in build-apk.yml!")
    check("maven-central.storage-download.googleapis.com" in yml, "REGRESSION: Google Maven Central Mirror missing in build-apk.yml!")


    # 10. Strict Admin-Only Visibility, Zero-Splash Launch, Restored Royal Maroon/Gold Theme, No-Photo Emblem & Zero Brand Leaks
    check("body:not(.kc-is-admin) #kc-hdr-admin-btn" in css05, "REGRESSION: Admin crown icon is not hidden from non-admins!")
    check("window.kcIsUserVerifiedAdmin = function()" in j01 and "window.kcSyncAdminVisibility = function()" in j01, "REGRESSION: Centralized Admin visibility guard missing!")
    check("window.kcIsUserVerifiedAdmin() ? \"<button class=\\\"sm-btn kc-admin-only\\\" onclick=\\\"openAdminStudio(); setAdminTab(\\'ebooks\\')\\\">" in j01, "REGRESSION: Ebooks '+ PDF पुस्तक जोड़ें' button exposed to non-admins!")
    check("window.__KC_FIRST_PAINT_DONE__ = true;" in idx and 'id="splash-screen" class="hide"' in idx, "REGRESSION: Blocking splash screen returned!")
    check("--primary: #8C4A08;" in read("www/css/01-core-theme-layout.css") and "--gold: #CC840C;" in read("www/css/01-core-theme-layout.css") and "--bg: #140D0B;" in read("www/css/01-core-theme-layout.css"), "REGRESSION: Restored Royal Maroon & Antique Gold tokens missing!")
    check("80px 'Yatra One'" not in j01 and "✦ सारस्वत वन्दन ✦" in j01 and "✦ सादर श्रद्धांजलि ✦" in j01, "REGRESSION: Ugly 2-letter monogram returned in Birthday/Tribute poster!")
    check("getKoshPoemCnt" in j04, "REGRESSION: Pen-name accurate Poet vs Reader filtering missing in Kavya Kosh!")
    check(not re.search(r"twitter\s*space|ट्विटर\s*स्पेस|ट्वीटर\s*स्पेस", j09, re.I), "REGRESSION: Third-party Twitter Space term found in 09-swarsabha!")

    check("rb_ramal_musamman_abtar_fa" in read("www/js/05-arooz-taqti-and-guru.js"), "REGRESSION: 23-matra Ramal (2122x3+2) Bahar missing in 05-arooz!")
    check("sanskritexam" in read("www/js/06-maha-shabdakosh.js") and "archive\\.org" in wrk, "REGRESSION: Wiktionary URL garbage filter missing in dictionary!")
    check("chandan_kashi: \"pushpa_toran\"" in j01 and "isDeceasedLegend" in j01, "REGRESSION: Duplicate poster theme or deceased-legend wording missing in 01-core!")
    check("kcFilterSocialChatMembersInPlace" in j01 and "kcFilterSocialConfMembersInPlace" in j01, "REGRESSION: Instant search missing in Chaupal Social Chat/Conference Call!")


    # 11. Native Pure-Java RTMP/RTMPS Simulcast Engine & Stream-Key Security Invariants
    check("KavyaRtmpPublisher.java" in yml and "KavyaRtmpLiveActivity.java" in yml and "KavyaGlEncoderBridge.java" in yml and "KavyaRtmpLiveService.java" in yml, "REGRESSION: Native RTMP/RTMPS Simulcast classes missing in build-apk.yml!")
    check("KCAndroidRtmpLive" in yml and "kcStartNativeRtmpLiveNow" in j02 and "kcOnNativeRtmpEvent" in j02, "REGRESSION: KCAndroidRtmpLive bridge or Studio RTMP UI missing!")
    check("streamKey: skey" not in j01, "SECURITY REGRESSION: Private streamKey leaked into public Firestore write!")
    check('android:name=".KavyaRtmpLiveActivity"' in yml and 'android:name=".KavyaRtmpLiveService"' in yml, "REGRESSION: RTMP Activity/Service missing from AndroidManifest template!")
    check("rtmps://live-api-s.facebook.com:443/rtmp/" in j02 and "rtmps://a.rtmps.youtube.com/live2/" in j02, "REGRESSION: Official YouTube/Facebook RTMPS default endpoints missing!")
    check("0x12, 0x08" in yml and "PARAMETER_KEY_REQUEST_SYNC_FRAME" in yml, "REGRESSION: AAC AudioSpecificConfig or IDR sync-frame recovery missing in RTMP engine!")

    check("kcEmergencyInstantLiveNow" in j02 and "kcEmergencyInstantLiveNow" in read("www/js/14-native-app-ui.js"), "REGRESSION: 1-Click Emergency Safe Live shortcut missing!")
    check("kcFbAutoCreateLiveVideo" in j02 and "LIVE_NOW" in j02, "REGRESSION: Facebook Graph API LIVE_NOW 1-click auto-live missing!")
    check("end_live_video" in j02, "REGRESSION: Facebook automatic end_live_video cleanup missing!")
    check("fbPageToken" not in j01 and "cloudSaveDoc(\"live_videos\"" not in j02, "SECURITY REGRESSION: Facebook Page Access Token must stay device-local!")

    check("KavyaBroadcastOverlayRenderer.java" in yml and "KavyaBroadcastAudioMixer.java" in yml, "REGRESSION: TV Broadcast Overlay Renderer or Audio Mixer missing in build-apk.yml!")
    check("AVCProfileHigh" in yml and "BITRATE_MODE_CBR" in yml and ("NOISE_REDUCTION_MODE_HIGH_QUALITY" in yml or "EDGE_MODE_HIGH_QUALITY" in yml), "REGRESSION: TV-grade High Profile CBR / Camera2 HQ tuning missing!")
    check("GL_SRC_ALPHA" in yml and "GLUtils.texImage2D" in yml and "uFilterMode" in yml, "REGRESSION: GPU Overlay alpha-blending or Studio Color Grading shader missing!")
    check("mixIntoMicPcm" in yml and "musicTracks: allRealTracks" in j02, "REGRESSION: Live Background Music Mixing into RTMP AAC stream missing!")


    # 12. All-9 Production Stability Invariants (LongPolling, Admin Worker Fallback, Permanent Covers, Swar-Sabha Multi-Clip/VAD/Hands, 1080p MediaMuxer)
    check("experimentalAutoDetectLongPolling: true" in j01, "REGRESSION: Firestore experimentalAutoDetectLongPolling missing in 01-core!")
    check("/admin/save-doc" in wrk and "kcTryAdminWorkerSaveDoc" in j01 and "kcGetPermanentCoverUrl" in j01, "REGRESSION: Verified-Admin save fallback or permanent cover guard missing!")
    check("kc_ss_ended_rooms_v1" in j09 and "ssWriteRoomEndedReliable" in j09, "REGRESSION: Persistent endedRoomIds or 3x retry end guard missing in 09-swarsabha!")
    check("ssPlayClipById" in j09 and "remoteVadAnalysers" in j09 and "ss-live-speaking-pill" not in j09, "REGRESSION: Swar-Sabha Multi-Clip Recording missing or jumping speaking-pill returned!")
    check("callFullscreenOpen" in read("www/js/00-boot-guards-helpers.js") and "kc-boot-skel" in idx, "REGRESSION: Minimized PiP Chaupal Sahitya guard or zero-white-screen skeleton missing!")
    check("MediaMuxer" in yml and "saveMp4ToPhoneGallery" in yml and "kcStartNativeHdLocalRecordNow" in j02, "REGRESSION: Native 1080p Full HD MediaMuxer local recording missing!")

    check("purgeCatalogPart" not in wrk and "_mc[part]={b:\"\",t:0};" in wrk, "REGRESSION: Undefined purgeCatalogPart returned in worker.js!")
    check("kcFilterSelectOptionsInPlace" in j01 and "active-call-invite-select" in j01 and "soc-grp-invite-sel" in j01, "REGRESSION: Active Call or Group Invite search missing!")
    check("इस सभा के रिकॉर्डेड काव्यपाठ" in j09 and "_amAlreadyOnStage" in j09, "REGRESSION: In-room recorded clips panel or Speaker Raise Hand bypass missing!")
    check("muxGotFirstVideoKey" in yml and "muxLastVideoPtsUs" in yml, "REGRESSION: MediaMuxer IDR keyframe gate or monotonic PTS guard missing!")

    check("el._kcLastActualHtml === el.innerHTML" in read("www/js/00-boot-guards-helpers.js"), "REGRESSION: Stale data-kc-sig guard missing in kcSetHtmlIfChanged!")
    check("ssLeaveRoomNowConfirmed" in j09 and "पूरी सभा सबके लिए समाप्त करें" in j09, "REGRESSION: Clear Leave/End Sabha buttons missing in 09-swarsabha!")
    check("सोशल मीडिया लाइव लिंक जोड़ें" not in j09, "REGRESSION: Misleading Social Media Live Link box returned inside Swar-Sabha!")
    check("ss-ctrl-row-clean.has-7" in read("www/css/02-social-rtc-swarsabha.css") and "ss-cb-lbl" in j09, "REGRESSION: 7-button single-row Swar-Sabha footer CSS missing!")


    # 13. All-8 Deep Forensic Audit Invariants (Creator-Only End, Single-AudioContext Rec, Studio Auto-Cam, Zero-Blank Home, Real-Time Monitor)
    check("openPdfViewer(" not in read("www/js/14-native-app-ui.js"), "REGRESSION: Broken openPdfViewer() returned in 14-native-app-ui.js!")
    check("ssIsExactRoomCreator(room, me)" in j09 and "ssCanEndRoom(roomObj, me)" in j09, "REGRESSION: Creator/Emergency-Admin end permission check missing in Swar-Sabha!")
    check("recMasterComp" in j09 and "recAnchorOsc" in j09 and "recMixDest" in j09, "REGRESSION: Swar-Sabha dual-AudioContext or silent-recording guard regressed!")
    check('!st.isCameraReady && st.subMode === "record"' in j02 and '!st.isCameraReady && st.liveSourceMode === "app"' in j02 and "id=\\\"kcs18-cam-placeholder\\\" onclick=\\\"kcs16Action('startCam')\\\"" in j02, "REGRESSION: Studio Record camera button or tap-preview regressed!")
    check("chaupalSocialState.activeCallSession)) {\n    return;" not in j01 and "kcRunBootPaintSafe" in j11, "REGRESSION: Stale activeCallSession blank-Home guard or boot watchdog missing!")
    check("_kcLiveSabhaPresenceMembers" in read("www/js/10-telemetry-ranking-shelves.js") and "kcRefreshLiveTelemetryFromCloud(true)" in read("www/js/10-telemetry-ranking-shelves.js"), "REGRESSION: Live Monitor real-time social_users & Swar-Sabha presence sync missing!")
    check("kc-boot-skel-wrap" in idx, "REGRESSION: Clean 2-col boot skeleton missing in index.html!")
    check("if (window.chaupalStudioState && (chaupalStudioState.isRecording || chaupalStudioState.isLiveOnApp)) return;" in j01, "REGRESSION: Presence heartbeat blocked during Swar-Sabha!")


    # 14. Mature Architecture & Scalability Invariants (Lifecycle Bus, Free Host-Mixed Star Relay, Privacy Mic Consent, 3h Zombie Auto-End, Quota Cap)
    check("window.KC_LIFECYCLE =" in read("www/js/00-boot-guards-helpers.js") and "KC_LIFECYCLE.emit(\"renderAll:after\"" in read("www/js/01b-core-literature-corner.js"), "REGRESSION: Crash-isolated KC_LIFECYCLE bus missing!")
    check("ssGetActiveStarHostPeer" in j09 and "ssEnsureHostStarMixPopulated" in j09 and "starMixReady: true" in j09, "REGRESSION: Free Host-Mixed Star Relay scalability architecture missing in 09-swarsabha!")
    check("ssStartRecWithChoice" in j09 and "आपकी सहमति के बिना माइक चालू नहीं किया जाता" in j09, "REGRESSION: Privacy-first recording mic consent prompt missing in 09-swarsabha!")
    check("ZOMBIE_MS = 3 * 3600000" in wrk and "autoEndedZombie" in wrk, "REGRESSION: Server-side 3-hour zombie Swar-Sabha auto-end sweep missing in worker.js!")
    check('.orderBy("lastActiveAt", "desc").limit(60)' in read("www/js/10-telemetry-ranking-shelves.js"), "REGRESSION: Live Monitor Firestore free-quota limit(60) shield missing!")
    check("hasNativeHdRec" in j02 and "👑 मैक्स HD रिकॉर्ड" in j02, "REGRESSION: Unified flagship Studio Record shutter bar missing in 02-studio!")
    check("kc-studio-1080p-dup-removed" != "" and "1080p TV-HD नेटिव रिकॉर्ड (ज़ीरो-फ़्रीज़" not in j02, "REGRESSION: Duplicate Studio topbar record button returned!")


    # 15. Cloudflare Realtime Global SFU & Edge Lobby Scale Invariants
    check("rtc.live.cloudflare.com/v1/apps/" in wrk and "handleSfuRoute" in wrk and "CF_CALLS_API_TOKEN" in wrk, "REGRESSION: Cloudflare Realtime SFU proxy missing in worker.js!")
    check('path==="/swarsabha/lobby"' in wrk and 'path==="/swarsabha/lobby-purge"' in wrk, "REGRESSION: Edge-cached Swar-Sabha lobby endpoints missing in worker.js!")
    check("ssInitSfuSession" in j09 and "ssSyncSfuTracks" in j09 and 'bundlePolicy: "max-bundle"' in j09, "REGRESSION: Cloudflare Realtime SFU client engine missing in 09-swarsabha!")
    check("if (mySfuReadyOrBoot && remSfuCap) return false;" in j09, "REGRESSION: SFU peers still opening redundant P2P connections!")
    check("SS_MAX_STAGE_SPEAKERS = 12" in j09 and "existingMine" in j09, "REGRESSION: 12-speaker cap or 1-room-per-creator anti-spam guard missing!")


    # 16. Evidence-Verified 7-Bug + Real Hardware 8K/4K/1080p Cinema Shield
    check("bodyObj !== undefined && bodyObj !== null" in wrk and CUR_SVC in wrk, "REGRESSION: Cloudflare SFU empty-body /sessions/new fix missing in worker.js!")
    check("ovlState.showLiveBug = !localRecordOnly;" in yml and "isHwEncoderSupported" in yml and "uSharpStrength" in yml, "REGRESSION: Hardware 8K/4K/1080p prober / GPU luma unsharp-mask / LIVE-bug hide missing!")
    check("getAvailableStorageMb" in yml and "signalEndOfInputStream" in yml, "REGRESSION: Storage free-space guard or clean EOS flush missing in KavyaRtmpLiveActivity!")
    check("MediaFormat.MIMETYPE_VIDEO_HEVC" in yml and "BITRATE_MODE_VBR" in yml and ("TONEMAP_MODE_FAST" in yml or "TONEMAP_MODE_HIGH_QUALITY" in yml), "REGRESSION: 4K/8K HEVC, VBR, or Camera2 HQ Tonemap missing!")
    check("MediaStore.Downloads.EXTERNAL_CONTENT_URI" in yml, "REGRESSION: Android Downloads MediaStore fallback for .webm audio save missing!")
    check("kcPauseOtherReplayAudios" in j09 and "isShownInJustEnded" in j09, "REGRESSION: Swar-Sabha double replay echo mutex missing!")
    check("ssFilterPinPoemsInPlace" in j09 and "ss-pin-poem-search" in j09, "REGRESSION: मंच काव्य-पट्ट (pin drawer) poem search missing!")
    check("kcSaveOwnLocalProfileByEmail" in j01 and "kcFetchOwnPendingProfileFromCloud" in j01, "REGRESSION: New-user profile local+cloud persistence missing in 01-core!")
    check("diffSec <= 300" in read("www/js/10-telemetry-ranking-shelves.js") and "<= 300000" in read("www/js/10-telemetry-ranking-shelves.js") and "}, 600000);" in j01, "REGRESSION: 210s heartbeat / 5-min online window alignment missing!")
    check("kcStartNativeHdLocalRecordNow(" in j02 and "nativeRecQuality" in j02, "REGRESSION: Studio nativeRecQuality selector or shutter routing missing!")
    check(("if (localRecordOnly) { vEnc.releaseOutputBuffer(idx, false); continue; }" in yml or "if (localRecordOnly) { videoEncoder.releaseOutputBuffer(idx, false); continue; }" in yml), "REGRESSION: Zero-GC local recording skip-RTMP guard missing!")
    check("GL_FRAGMENT_PRECISION_HIGH" in yml, "REGRESSION: Safe GLES fragment precision guard missing!")


    # 17. Real Device 8K/4K/1080p Capability Probe & Dock UI Selector Invariants
    check("probeDeviceVideoCapabilities" in yml and "getVideoCapabilities()" in yml, "REGRESSION: Real device Camera2/MediaCodec capability prober missing!")
    check("setMirrorBroadcastOverride" in yml and "initialFilterMode" in yml, "REGRESSION: filterMode or mirrorFront handoff to native recorder missing!")
    check("kcGetDeviceVideoCaps" in j02 and "🎬 रिकॉर्डिंग गुणवत्ता (नेटिव कैमरा • 8K / 4K / 1080p)" in j02, "REGRESSION: Prominent 8K/4K/1080p recording quality selector card missing in 02-studio dock!")
    check("👁️ प्रीव्यू: 720p" in j02 and "kcMapFilterToGpuMode" in j02, "REGRESSION: Preview vs Native quality labeling or filter handoff missing in 02-studio!")


    # 18. Single-Pass Ideal Master Invariants (Member Worker Bridge, Zero-Freeze Frame Switch, Overlay Lock & Thread, Auto-Light/Skin-Beauty, SFU Zero-Glare)
    check("/member/save-doc" in wrk and "/member/delete-pending" in wrk and "handleMemberSaveDoc" in wrk, "REGRESSION: Verified Member Worker write bridge missing in worker.js!")
    check('stateKey === "pendingPoets"' in j01 and "kcTryDeleteOwnPendingViaWorker" in j01, "REGRESSION: pendingPoets merge shield or delete-pending bridge missing in 01-core!")
    check('if (okCloud) {' in j04 and "kcSaveOwnLocalProfileByEmail" in j04, "REGRESSION: 04-chhand submitPublicPoet silently dropping failed profiles!")
    check("kcs18-top-q-bar" in j02 and "data-kc-nq" in j02, "REGRESSION: Top-bar 1-tap 8K/4K/1080p quality selector missing in 02-studio!")
    check("_kcSyncMetaTimer" in j02 and 'fl.className = "kcs18-frame-layer frame-" + st.frameTheme;' in j02, "REGRESSION: Zero-rebuild in-place frame switch or debounced room meta sync missing in 02-studio!")
    check("synchronized (overlayLock)" in yml and "KavyaOverlayThread" in yml, "REGRESSION: Thread-safe overlayLock or background overlay render thread missing!")
    check("uBeautyLevel" in yml and "uAutoLight" in yml and "ऑटो-लाइट" in yml, "REGRESSION: Adaptive Auto-Light or Skin-Tone Beauty shader missing!")
    check("sfu_pub_" in j09 and ".limit(150).onSnapshot" in j09 and "🔄 जुड़ रहा है…" in j09, "REGRESSION: Cloudflare SFU zero-glare guards or limit(150) missing!")
    check("box-shadow: inset 0 0 36px" not in read("www/css/03-studio-media-shelves.css"), "REGRESSION: Heavy blurred inset box-shadow returned on Studio frame layers!")
    check("kcRefreshCloudCatalogNow(true)" in j01 and "var isAdmNow =" in j01, "REGRESSION: Admin Studio fresh catalog fetch missing!")


    # 19. Modular Workflow Architecture (no giant inline YAML blobs!)
    check(os.path.exists(os.path.join(ROOT, "scripts/configure-android-project.py")) and os.path.exists(os.path.join(ROOT, "scripts/prepare-play-aab.py")), "REGRESSION: Extracted build scripts missing!")
    check(os.path.isdir(os.path.join(ROOT, "native-src/android/java")) and len([f for f in os.listdir(os.path.join(ROOT, "native-src/android/java")) if f.endswith(".java")]) >= 12, "REGRESSION: native-src/android/java/ missing Java modules!")


    # 20. True 4K Portrait Hardware Encoding, Sticky Split-Live Studio, <30ms Instant Boot & Zero-Friction New Poet Flow
    check("encoderPortraitRotate90" in yml and "uOvlMvpMatrix" in yml and "setOrientationHint(90)" in yml, "REGRESSION: True 4K/8K portrait landscape-rotation hardware encoding missing!")
    check("android.media.MediaRecorder.class" in yml, "REGRESSION: Xiaomi/MIUI 4K MediaRecorder Camera2 size probe missing!")
    check("liveFrameSubTab" in j02 and "kcs18-ld-hscroll" in j02 and "kcs18-live-drawer" in j02, "REGRESSION: Full-width studio HUD or in-stage floating look drawer missing!")
    check("var CUR_EPOCH = Number(window.KC_BUILD_EPOCH || 0);" in idx and "var CUR_EPOCH = 1801400000000;" not in idx, "REGRESSION: Hardcoded CUR_EPOCH = 1801400000000 OTA double-load bug returned!")
    check("kc-instant-first-paint-v47" in idx, "REGRESSION: <30ms inline Instant-Cache First-Paint missing in index.html!")
    check("quickInlineProfileFields" in j01 and "if (!qPoet && getKoshPoemCnt(pt) < 1) return false;" in j04, "REGRESSION: Zero-friction new-user poem posting or 0-poem poet search missing!")
    check("kcPromoteSocialUserToPoet" in read("www/js/10-telemetry-ranking-shelves.js"), "REGRESSION: 1-tap Live Monitor Promote-to-Poet button missing!")


    # 21. v48 Flagship Perfection Invariants
    check("uIsUltraRes" in yml and "useFastIsp" in yml, "REGRESSION: Locked-30fps 4K Fast-ISP or 1-tap GPU fast-path missing!")
    check('windowBackground">#3B070E' in yml, "REGRESSION: Native Android zero-white-flash maroon windowBackground missing!")
    check("kc-royal-launch-splash" in idx and "hideRoyalSplash" in idx, "REGRESSION: Branded Royal Launch Splash missing in index.html!")
    check("unlinkedUsers" in j01 and "_fromSocialUser: true" in j04, "REGRESSION: Registered members missing from Admin Poet Directory or Kavya Kosh search!")
    check("KC_SFU_FREE_CAP_MB = 900000" in wrk and 'path === "/sfu/meter"' in wrk and "sfuQuotaGuarded" in wrk, "REGRESSION: 900 GB zero-bill Cloudflare SFU hard circuit breaker missing in worker.js!")
    check("/sfu/meter" in j09 and "err.sfuQuotaGuarded" in j09, "REGRESSION: Client SFU meter or 900 GB quota fallback missing in 09-swarsabha!")
    check("window.ssDeleteClipById" in j09 and "ssDeleteClipById(" in j09, "REGRESSION: Individual Swar-Sabha clip delete missing!")
    check("_kcSfuQuotaStats" in read("www/js/10-telemetry-ranking-shelves.js") and "900 GB" in read("www/js/10-telemetry-ranking-shelves.js"), "REGRESSION: Admin Live Monitor 900 GB SFU meter missing!")


    # 22. v49 X-Spaces Grade Swar-Sabha & Native Secret Teleprompter Invariants
    check("ssPublishSelfToStageSpeakersMap" in j09 and "rd.stageSpeakers" in j09, "REGRESSION: Authoritative room.stageSpeakers sync missing in 09-swarsabha!")
    check("ssSyncSpeakerDuckVolume" in j09 and "enterCallAudioMode(true)" in j09, "REGRESSION: Immediate MODE_IN_COMMUNICATION or anti-feedback ducking missing in 09-swarsabha!")
    check("Math.abs(Date.now() - oAt) > 180000" in j09 and "Math.abs(Date.now() - Number(cd.at)) > 180000" in j09, "REGRESSION: Clock-skew-safe P2P offer/ICE check missing!")
    check("present: true, leftAt: 0" in j09 and "activeJoinNonce" in j09, "REGRESSION: Rejoin race confirmation or leftAt:0 presence self-heal missing!")
    check('.orderBy("createdAt", "desc").limit(40)' in j09 and '.orderBy("createdAt", "desc").limit(15)' in j09, "REGRESSION: Chat/reactions Firestore limit guards missing!")
    check("🎙️ सीधे मंच पर लाएँ" in j09 and "👑 सीधे सह-सूत्रधार (Co-Host) बनाएँ" in j09, "REGRESSION: Direct 1-tap stage/cohost promotion missing!")
    check("rawDurMins <= 240" in j09, "REGRESSION: Archive 6685-minute zombie duration clamp missing!")
    check("showTeleprompterPoemPickerDialog" in yml and "showEditTeleprompterDialog" in yml and "kcBuildCompactPoemsForNativeTp" in j02, "REGRESSION: Native Secret Teleprompter Poem Picker or Edit/Paste missing!")
    check("pendingConfigJson.length() < 120000" in yml, "REGRESSION: MainActivity Intent Binder size guard (<120KB) missing!")


    # 23. v50 Unified X-Spaces Architecture Invariants (Creator-Only End, Server Room End/State/Leave, Zero WebAudio Hijack, pc.getStats VAD, 96k Opus + Compressor, Clean UI)
    check("/sfu/room/state" in wrk and "/sfu/room/end" in wrk and "/sfu/room/leave" in wrk and "creator_or_admin_end_required" in wrk, "REGRESSION: Server-authoritative room state/end/leave missing in worker.js!")
    check("function ssIsExactRoomCreator" in j09 and "var isOwnerOrAdm = ssIsExactRoomCreator(r, me);" in j09, "REGRESSION: Creator-only End Sabha lock weakened in 09-swarsabha!")
    check("ssCallWorkerEndRoomNow" in j09 and "/sfu/room/state?roomId=" in j09, "REGRESSION: Client server-authoritative room end or 8.5s zombie-room check missing!")
    check("createDynamicsCompressor" in j09 and "96000" in j09 and "start(1000)" in j09, "REGRESSION: 96kbps Opus + Broadcast Compressor + 1s steady chunk recording missing!")
    check("item.pc.getStats()" in j09 and "inbound-rtp" in j09 and "vCtx.createMediaStreamSource" not in j09, "REGRESSION: Android WebView remote AudioContext hijack returned or pc.getStats VAD missing!")
    check("ss-aud-dot-" not in j09 or "🟡" not in j09.split("ss-mic-badge")[1][:180], "REGRESSION: Ugly traffic-light 🟢/🟡 dots returned on speaker cards!")
    check("byEmailBest" in j09 and "maxAgeMs = isNonHostSpk ? (pd.onPhoneCall ? 1200000 : 300000) : 10800000;" in j09, "REGRESSION: Balanced 5-min/20-min ghost pruning or email deduplication missing!")
    check("navigator.sendBeacon" in j09 and "/sfu/room/leave" in j09, "REGRESSION: pagehide keepalive leave beacon missing!")


    # 24. v51 Bulletproof X-Spaces Resilience & Working Sync Queue Invariants
    check("comments:1,messages:1" in wrk and "senderEmail" in wrk, "REGRESSION: comments/messages worker sync bridge support missing in worker.js!")
    check("window.kcClearStuckRetryQueue" in j01 and "sendWithTok(true)" in j01, "REGRESSION: Working sync feedback / expired-token refresh / stuck-queue clear missing in 01-core!")
    check("क्लाउड सिंक की प्रतीक्षा में है (सिंक होने तक" not in j01, "REGRESSION: Redundant duplicate second sync banner returned in renderMyCorner!")
    check("function ssServerNow()" in j09 and "ssSyncServerClock(" in j09, "REGRESSION: Atomic Cloudflare server clock sync missing in 09-swarsabha!")
    check("hostOfflineBannerHTML" in j09 and "ss-net-reconn-bar" in j09, "REGRESSION: Host temporary-disconnect continuity banner or live reconnect banner missing!")
    check("hasLiveMic" in j09 and "pPoolH.querySelectorAll" in j09, "REGRESSION: Auto GSM-call mic recovery or OS-paused audio resume missing!")
    check("attachModeratorParticipantListeners" in j09 and "maxAgeMs = isNonHostSpk ? (pd.onPhoneCall ? 1200000 : 300000) : 10800000;" in j09, "REGRESSION: Zero-heartbeat 500+ listener scaling regressed in 09-swarsabha!")
    check("hands.map(function(h, hIdx)" in j09, "REGRESSION: Numbered Kavi-Sammelan speaking queue missing!")


    # 25. v52 Deep-Audit Zero-Resurrection & Atomic-Clock Invariants
    check("rmDoc.stageSpeakers[peerId]" in wrk and CUR_SVC in wrk, "REGRESSION: Worker leave beacon does not clean room.stageSpeakers!")
    check("_explicitLeftIds" in j09 and "_explicitListenerIds" in j09, "REGRESSION: stageSpeakers anti-resurrection guard missing in 09-swarsabha!")
    check("lastSeen: Date.now()" not in j09, "REGRESSION: Non-atomic local Date.now() lastSeen write returned in 09-swarsabha!")
    check("delKickSp[\"stageSpeakers.\" + targetPeerId]" in j09, "REGRESSION: Kicked speaker not deleted from room.stageSpeakers!")
    check("if (!ssState.sfuActive && ssState.sfuFailedUntilMs && now >= ssState.sfuFailedUntilMs" in j09, "REGRESSION: Auto SFU re-entry after transient backoff missing!")
    check("var _endWriteP = Promise.race(" in j09, "REGRESSION: 5s non-blocking timeout shield missing in ssEndSabhaForAll!")


    # 26. v53 Final Micro-Audit Invariants (CORS-Safe Beacon, Zero-Leak Audio Disposal, Step A/B SFU Guards, Stalled-Snapshot Prune)
    check('{ type: "text/plain" }' in j09 and "await req.text()" in wrk, "REGRESSION: CORS-safelisted text/plain leave beacon missing!")
    check("function ssDisposeRemoteAudioEl" in j09 and "aud.srcObject = null;" in j09, "REGRESSION: Zero-leak native AudioTrack disposal helper missing!")
    check("trStop.sender.replaceTrack(null)" in j09 and 'var prepB = (pc.signalingState !== "stable")' in j09, "REGRESSION: SFU Step A replaceTrack(null) or Step B SDP glare rollback guard missing!")
    check("if (_isListenerEng) {" in j09 and "if (ssState._edgeMissCount[exId] >= 4)" in j09, "REGRESSION: Anti-flicker listener-only 4-miss speaker pruning missing in /sfu/room/state poll!")
    check(CUR_SVC in wrk, "REGRESSION: worker.js service tag did not advance to v1-0-26!")


    # 27. v54 Deep-Review Zero-Defect Invariants (SFU Star-Mixer Isolation, Step B Reneg Rollback, setSpeakerphone Fix, recAudioCtx Release, GL overlayLock on release)
    check("if (ssState.sfuActive && p.sfuActive) return false;" in j09, "REGRESSION: SFU listeners triggering Host P2P Star-Mixer AudioContext!")
    check("addedThisPull.forEach(" in j09 and "renegErr" in j09, "REGRESSION: SFU Step B transactional renegotiation rollback missing!")
    check("KCAndroidAudio.setSpeakerphoneOn" not in j09 and "KCAndroidAudio.setSpeakerphone(true)" not in j09, "REGRESSION: Wrong KCAndroidAudio.setSpeakerphoneOn or Lobby MODE_IN_COMMUNICATION lock in 09-swarsabha!")
    check("if (!ssIsHostStarMixerActive()) {" in j09 and "ssState.recAudioCtx.close()" in j09, "REGRESSION: recAudioCtx not closed after stopping Swar-Sabha recording!")
    check("synchronized (overlayLock) {\n            pb = pendingOverlayBmp;" in yml, "REGRESSION: KavyaGlEncoderBridge.release() missing overlayLock synchronization!")


    # 28. v55 Exhaustive Master-Audit Invariants (Clean Opus SDP, Post-200 SFU Quota Metering, Per-Track Backoff, DTLS connectionState + 14s Checking Guard, Atomic Timer/Leave/Invite, Lazy Storage Init)
    check("maxaveragebitrate=" in j09 and "!/useinbandfec=/i.test(out)" in j09 and "opusMatch" in j09, "REGRESSION: Clean zero-duplicate Opus SDP optimizer regressed!")
    check("proxyRes.status === 200" in wrk and "remoteCnt * 0.25" in wrk and "remoteCnt * 6.0" not in wrk, "REGRESSION: Fake upfront 6MB SFU quota burn returned in worker.js!")
    check("backoffArr = [2000, 4000, 6000, 8000]" in j09 and "sfuTrackFailMap" in j09, "REGRESSION: Per-track SFU bounded backoff missing in 09-swarsabha!")
    check("pc.onconnectionstatechange = function()" in j09 and "sfuCheckingSince" in j09, "REGRESSION: DTLS connectionState monitor or 14s stuck-checking guard missing!")
    check("leftAt: ssServerNow()" in j09 and "var endAt = ssServerNow() + 180000;" in j09 and "stageInviteAt: ssServerNow()" in j09, "REGRESSION: Shared leave/timer/invite timestamps regressed from ssServerNow()!")
    check("window.kcEnsureFirebaseStorage();\n" not in j09 and "kcEnsureFirebaseStorage();\n        } catch" not in j09 and "if ((typeof storage === \"undefined\" || !storage) && typeof window.kcEnsureFirebaseStorage === \"function\")" in j09, "REGRESSION: Lazy Firebase Storage initialization order broken in uploadSsRecordingToCloud!")


    # 29. v56 True 1,000-User Scalability Invariants (Dedicated unsubSelf + unsubHands, Zero >150-User Write Storm, Same-Room SFU Close, Live Mic Check)
    check("ssState.unsubSelf = roomRef.collection(\"participants\").doc(me.peerId).onSnapshot" in j09, "REGRESSION: Dedicated 1-doc unsubSelf listener missing (breaks Listener #151+ promotion)!")
    check("ssState.unsubHands = roomRef.collection(\"participants\").where(\"handRaised\", \"==\", true)" in j09, "REGRESSION: Dedicated unsubHands query missing (hides Listener #151+ raised hands)!")
    check("if (ssState.unsubSelf)" in j09 and "if (ssState.unsubHands)" in j09, "REGRESSION: unsubSelf or unsubHands not unsubscribed in cleanupListenersOnly()!")
    check("liveMicTr" in j09 and "!ssState.sfuLocalPublished" in j09, "REGRESSION: Live mic track check or instant SFU publish missing in ssToggleMic()!")
    check("सभी कवि व पंजीकृत सदस्य" in j01, "REGRESSION: Admin Poet Directory unified header count missing!")


    # 30. v57 State-Machine Zero-Defect Invariants (ICE='new' + needsPub Recovery, unsubSelf Stale-Cache Shield, unsubHands Clear, Stage Mute/Hand Sync)
    check('if (sIcs === "new" || sIcs === "connected" || sIcs === "completed")' in j09 and "if (needsPub || needsPull) ssSyncSfuTracks();" in j09, "REGRESSION: healthTimer ICE='new' or missed local publish (needsPub) recovery missing!")
    check("mine.joinNonce !== ssState.activeJoinNonce" in j09, "REGRESSION: unsubSelf stale-cache rejoin demotion shield missing!")
    check("Object.keys(prevHMap).forEach(" in j09 and "ssState.participants[oldHk].handRaised = false" in j09, "REGRESSION: unsubHands lowered/denied hand cleanup missing!")
    check("!!curP.muted !== !!spObj.muted || !!curP.handRaised !== !!spObj.handRaised" in j09, "REGRESSION: unsubRoom stageSpeakers muted/handRaised sync missing!")
    check('mPatch["stageSpeakers." + targetPeerId + ".muted"] = true' in j09, "REGRESSION: ssMuteParticipant does not sync room.stageSpeakers muted state!")


    # 31. v58 True Dual-Engine X-Spaces + Stock-Camera Reels + AI Lexicographer + Eager Covers Invariants
    check('engineMode: "listener"' in j09 and "ssPrepareAndroidAudioForSpeaker" in j09 and "ssPrepareAndroidAudioForListener" in j09, "REGRESSION: Dual-Engine Speaker/Listener audio & mode isolation missing!")
    check("attachSpeakerRoomListener" in j09 and "attachModeratorParticipantListeners" in j09 and "ssState._attachChatListenerNow" in j09, "REGRESSION: Separate Listener Broadcast Engine (zero participants/room/chat fanout) missing!")
    check("🎙️ मंच इंजन (SFU)" in j09 and "🎧 श्रोता इंजन (SFU)" in j09 and "/sfu/room/daad" in j09, "REGRESSION: Dual-Engine status badges or zero-Firestore edge Daad missing!")
    check("handleSfuRoomDaad" in wrk and "kcTrackEdgeListenerPeer" in wrk and "Math.min(6000," in wrk, "REGRESSION: Worker edge Daad, live edge listener counter, or 6000-track Host meter missing!")
    check("estRemoteTracks" in j09 and "hbTickCount % 26 === 0" in j09, "REGRESSION: Host-centralized /sfu/meter or 20-min keepalive missing!")
    check('activeFilter: "natural", beautyLevel: 0' in read("www/js/02-studio-pro.js"), "REGRESSION: Default Studio camera filter regressed from Pure Stock Camera natural(0)!")
    check("if (uFilterMode == 3 && uBeautyLevel <= 0.05 && uAutoLight == 0 && uSharpStrength <= 0.01)" in yml and "float nonSkinMask = 1.0 - (isSkin * 0.88);" in yml, "REGRESSION: Pure Stock Camera passthrough or skin-masked Reels filter missing in GL shader!")
    check("private void adjustExposureEv(int delta)" in yml and "CONTROL_SCENE_MODE_FACE_PRIORITY" not in yml and "camHasOis" in yml, "REGRESSION: Front-selfie HAL3-safe EIS-off, back OIS/EIS fix, or live EV controls missing in KavyaRtmpLiveActivity!")
    check("dict_v1_" in wrk and "sysLex=" in wrk and "काव्य चौपाल साहित्यिक महाकोश (AI सत्यापित)" in wrk, "REGRESSION: Free Workers AI Lexicographer + 1-Yr KV cache missing in worker.js!")
    check("fetchpriority=\\\"high\\\"" in read("www/js/08-covers-neuroai-reader.js") and "waitArr = [900, 2200, 4500]" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION: Eager top-12 covers or 3-try smart retry missing in 08-covers!")
    check(CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION: Worker v1-0-28 or epoch 1801400000058 missing!")


    # 32. v59 Final Forensic Polish Invariants (Decoupled Listener Edge Poll, 0ms Stage Seed, Instant Listener Kick, Pure Stock Defaults Everywhere)
    check("if (roomData && roomData.stageSpeakers && typeof roomData.stageSpeakers === \"object\")" in j09, "REGRESSION: 0ms initial stageSpeakers seed missing in registerAndSubscribe!")
    check("if (mine.kicked === true && !isHost && !ssIsAppAdmin())" in j09 and "kicked: true, present: false" in j09, "REGRESSION: Instant Listener kick enforcement missing in unsubSelf/ssRemoveParticipant!")
    check("private int initialFilterMode = 3;" in yml and "private float initialBeautyLevel = 0.0f;" in yml and "📷 मूल स्टॉक कैमरा" in yml, "REGRESSION: Native camera Pure Stock defaults regressed in KavyaRtmpLiveActivity!")
    check("private volatile int filterMode = 3;" in yml and "private volatile float beautyLevel = 0.0f;" in yml, "REGRESSION: KavyaGlEncoderBridge Pure Stock defaults regressed!")


    # 33. v60 End-to-End Dual-Engine Zero-Leak Invariants
    check("ssState.activeRoom.stageSpeakers = jS.stageSpeakers;" in j09, "REGRESSION: Listener Edge Poll does not refresh activeRoom.stageSpeakers (causes stale SFU track resurrection)!")
    check('kind: "sfx", sfxId: item.id, emoji: item.emoji' in j09 and '"/sfu/room/daad"' in j09, "REGRESSION: SFX reactions not bridged to /sfu/room/daad for Listener Engine!")
    check('ssState.engineMode = "listener";' in j09 and 'ssState._escalateToSpeakerListeners = null;' in j09, "REGRESSION: Dual-Engine state not fully reset in leaveSwarSabhaRoom()!")
    check("const pmL = _ssRoomPeersMem.get(roomId);" in wrk and "if (pmL) pmL.delete(peerId);" in wrk, "REGRESSION: handleSfuRoomLeaveBeacon does not decrement live edge listener count!")
    check(("int curF = gbStg != null ? gbStg.getFilterMode() : initialFilterMode;" in yml or "int curF = glBridge != null ? glBridge.getFilterMode() : initialFilterMode;" in yml), "REGRESSION: Look drawer curF fallback regressed from initialFilterMode!")


    # 34. v61 Locked Release Invariants (onunmute Echo-Ducking, Invite Mic-Denial Rollback, Direct-Promote Stage Publish)
    check("aud.volume = ssComputeSafeRemoteVolume();" in j09 and "localSpeakingNow ? 0.12 : 0.42" not in j09 and "return 1.0;" in j09, "REGRESSION: Steady 1.0 remote voice volume missing or harsh 0.12/0.42 volume drop returned!")
    check("ssState.acquiringMic = false;\n      ssState.engineMode = \"listener\";" in j09, "REGRESSION: ssAcceptStageInvite mic-denial Listener Engine rollback missing!")
    check("setLocalMicMute(true);\n              ssPublishSelfToStageSpeakersMap(false);" in j09, "REGRESSION: unsubSelf direct promotion stageSpeakers publish missing!")


    # 35. v62 Universal Search (NFC Nukta + Panchamakshar + Hinglish) & Dual-Engine Completeness Invariants
    check("\\u095A" in read("www/js/00-boot-guards-helpers.js") and "window.kcDevaToRoman" in read("www/js/00-boot-guards-helpers.js") and "kcFoldPhoneticLatin" in read("www/js/00-boot-guards-helpers.js"), "REGRESSION: NFC precomposed nukta fix or Hinglish phonetic search missing in 00-boot!")
    check("window.kcFilterGridCardsInPlace" in j01 and "manch-videos-grid" in j02 and "manch-ebooks-grid" in j01, "REGRESSION: Live search boxes missing in Videos or Ebooks panes!")
    check("kcSmartHindiMatch((p.title || \"\")" in read("www/js/10-telemetry-ranking-shelves.js"), "REGRESSION: Active Home/Kavya-Kosh poem search regressed from kcSmartHindiMatch!")
    check("matchHi((pt.name || \"\")" in read("www/js/14-native-app-ui.js") and "openMahaShabdakoshModal" in read("www/js/14-native-app-ui.js"), "REGRESSION: Global Search Modal smart Hindi/Hinglish matching or Dictionary jump missing!")
    check("youtubeId: d.youtubeId" in wrk and "clips: Array.isArray(d.clips)" in wrk, "REGRESSION: Worker /sfu/room/state missing youtubeId or clips for Listener Engine!")
    check("cur.sfuSessionId !== sp.sfuSessionId" in j09 and "curP.sfuSessionId !== spObj.sfuSessionId" in j09, "REGRESSION: sfuSessionId change detection missing in Swar-Sabha!")
    check("ssState.sfuTrackFailMap = {};\n    ssState._lastRoomPollAt = 0;\n    ssPollRoomStateFromEdgeNow(true);" in j09, "REGRESSION: ssResyncAllAudioPeers does not clear backoff map or trigger fresh edge poll!")
    check("rep.trackIdentifier" in j09 and "receiver.track.id === rep.trackIdentifier" in j09, "REGRESSION: vadTimer trackIdentifier speaking-ring fallback missing!")


    # 36. v63 Zero-Gap Search Unification & Instant Listener Sync Invariants
    check("id=\\\"manch-ebooks-cnt\\\"" in j01 and "data-kc-search=" in j01, "REGRESSION: Videos/Ebooks search count badge or data-kc-search metadata missing in 01-core!")
    check("data-kc-poet-id" in read("www/js/03-push-pdf-master.js") and "data-kc-poet-name" in read("www/js/03-push-pdf-master.js"), "REGRESSION: Poets directory admin-button DOM exact targeting missing in 03-push-pdf-master.js!")
    check("kcSmartHindiMatch((a.name || \"\") + \" \" + (a.designation || \"\") + \" \" + (a.city || \"\") + \" \" + (a.role || \"\"), q)" in j11, "REGRESSION: Active Mandal/Admin search in 11-auth regressed from kcSmartHindiMatch!")
    check("kcSmartHindiMatch((it.title || \"\") + \" \" + (it.sub || \"\"), q)" in read("www/js/10-telemetry-ranking-shelves.js"), "REGRESSION: Admin Activity search in 10-telemetry regressed from kcSmartHindiMatch!")
    check("function ssPollRoomStateFromEdgeNow(forceImmediate)" in j09 and 'if (ssState.engineMode === "listener" || ssState.myRole === "host" || ssState.myRole === "cohost") ssPollRoomStateFromEdgeNow(true);' in j09, "REGRESSION: Instant 0ms Listener+Host Edge Sync missing in 09-swarsabha!")
    check('if (ssState.engineMode === "listener" && ssState.unsubChat) { try { ssState.unsubChat(); }' in j09, "REGRESSION: Minimize lazy Listener chat cleanup missing in 09-swarsabha!")
    check(CUR_EPOCH_TOK in idx, "REGRESSION: index.html epoch did not advance to 1801400000063!")


    # 37. v64 Real-Device Screenshot Fixes (Zero False Auto-End, /sfu/room/create Worker Bridge, Hide Duplicate Create Form, Studio Mic Release, Unclipped Drawer & Pure Stock Preview)
    check("if (rDoc.status === 404)" in wrk and "transient: true" in wrk, "REGRESSION: handleSfuRoomState still treats 429/5xx as ended!")
    check("async function handleSfuRoomCreate" in wrk and '"/sfu/room/create"' in wrk, "REGRESSION: Server-side /sfu/room/create Worker bridge missing in worker.js!")
    check("var _confirmedEnded = (jS.exists === true" in j09 and "_pollAgeMs > 25000" in j09, "REGRESSION: ssPollRoomStateFromEdgeNow false auto-end guard missing!")
    check("आपकी एक स्वर-सभा पहले से सजीव है" in j09 and "var myLiveRoom =" in j09, "REGRESSION: Duplicate 'नई स्वर-सभा आरम्भ करें' form returned when creator already has live room!")
    check("fetch(ssGetWorkerBaseUrl() + \"/sfu/room/create\"" in j09 and "ssState.creatingRoomAt" in j09, "REGRESSION: Bulletproof Worker-fallback createAndStartSwarSabha or lock auto-unlock missing!")
    check('label: "📷 मूल स्टॉक कैमरा",        css: "none", beauty: 0.0' in read("www/js/02-studio-pro.js"), "REGRESSION: Web Studio Pure Stock Camera (css:none, beauty:0) filter missing!")
    check("max-height: 152px !important;" in read("www/css/03-studio-media-shelves.css") and "white-space: nowrap; flex-shrink: 0;" in read("www/css/03-studio-media-shelves.css"), "REGRESSION: Studio live-drawer height or pill nowrap fix missing in 03-css!")


    # 38. v65 Pro Reels Studio UX & Swar-Sabha Cache-Shield Invariants
    check("position: sticky !important;" in read("www/css/03-studio-media-shelves.css") and "top: calc(60px + env(safe-area-inset-top, 0px)) !important;" in read("www/css/03-studio-media-shelves.css") and ".kcs18-ld-hscroll" in read("www/css/03-studio-media-shelves.css"), "REGRESSION: Sticky Normal-Mode camera or horizontal swipe strip CSS missing!")
    check("id=\\\"kcs18-dock-select\\\"" in read("www/js/02-studio-pro.js") and 'liveFrameSubTab: "filter"' in read("www/js/02-studio-pro.js"), "REGRESSION: Normal-Mode dropdown selector or 3-tab slim live drawer missing in 02-studio!")
    check('if (tab === "beauty") {' in read("www/js/02-studio-pro.js") and 'dockTab: "beauty"' in read("www/js/02-studio-pro.js"), "REGRESSION: Top-priority Beauty/Filter/Frame tab missing in 02-studio!")
    check("stageDrawerSubTab" in yml and "#B81B0509" in yml, "REGRESSION: Compact translucent 3-tab native camera drawer missing in KavyaRtmpLiveActivity!")
    check("doc.metadata && doc.metadata.fromCache" in j09 and "ssState._justCreatedRoom" in j09, "REGRESSION: Swar-Sabha cached !doc.exists Worker verification or _justCreatedRoom shield missing!")
    check("initSpk[roomDoc.hostPeerId]" in wrk and CUR_SVC in wrk, "REGRESSION: Worker handleSfuRoomCreate Host stageSpeakers seed or v1-0-32 missing!")
    check(CUR_EPOCH_TOK in idx, "REGRESSION: index.html epoch did not advance to 1801400000065!")


    # 39. v66 CSS Cascade Lock, Native Tab Scroll & Worker Speaker Bridge Invariants
    check("overflow-x: clip;" in read("www/css/01-core-theme-layout.css"), "REGRESSION: html,body overflow-x:clip missing (breaks position:sticky on Android WebView!)")
    check("max-height: 46% !important;" not in read("www/css/03-studio-media-shelves.css") and "aspect-ratio: 9 / 15 !important;" not in read("www/css/03-studio-media-shelves.css"), "REGRESSION: Conflicting bottom !important CSS rule returned in 03-studio-media-shelves.css!")
    check("golden_diya" not in read("www/js/02-studio-pro.js") and "kcs18-ld-b-val" in read("www/js/02-studio-pro.js"), "REGRESSION: Nonexistent golden_diya filter or beauty label sync missing in 02-studio!")
    check("HorizontalScrollView tabHsv = new HorizontalScrollView(this);" in yml, "REGRESSION: Native camera 3-tab HorizontalScrollView missing in KavyaRtmpLiveActivity!")
    check("async function handleSfuRoomSpeakerUpdate" in wrk and '"/sfu/room/speaker"' in j09, "REGRESSION: Server-side /sfu/room/speaker Worker bridge missing!")


    # 40. v67 Locked Play Store Release Candidate Invariants (All Studio Toggle Syncs + Atomic Per-Speaker Firestore Path)
    check('st.dockTab === "look" || st.dockTab === "beauty"' in j02, "REGRESSION: toggleBurnFrame/toggleRingLight missing 'beauty' dock tab refresh!")
    check('st.dockTab === "tp" || st.dockTab === "beauty"' in j02 and "toggleLowerThird" in j02, "REGRESSION: toggleLowerThird missing 'beauty' dock tab & live drawer sync!")
    check("input[type='range'][oninput*='kcSetBeautyLevelV2605']" in j02, "REGRESSION: Beauty slider thumb sync missing in kcSetBeautyLevelV2605!")
    check("currentDocument.exists=true&updateMask.fieldPaths=stageSpeakers." in wrk, "REGRESSION: Atomic per-speaker dotted fieldPath update missing in handleSfuRoomSpeakerUpdate!")
    check(CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION: Play Store RC v1-0-34 or epoch 1801400000067 missing!")


    # 41. v68 100%-Functional-Effect Invariants (Visible Web Beauty, Native 1080p+4K Beauty & Stock AutoLight/Sharp, Handled 'orientation' & 'toggleFullscreen')
    check('if (act === "ori" || act === "orientation")' in j02, "REGRESSION: kcs16Action('orientation') dropdown handler missing in 02-studio!")
    check('if (ctx.act === "toggleFs" || ctx.act === "toggleFullscreen")' in j02, "REGRESSION: toggleFullscreen ring-light sync missing in 02-studio!")
    check("var br = (1 + bf * 0.14).toFixed(3);" in j02 and "var ct = (1 - bf * 0.08).toFixed(3);" in j02, "REGRESSION: Real visible cosmetic Soft-Beauty curve regressed in 02-studio!")
    check("vec3(0.055, 0.042, 0.030) * isSkin * uBeautyLevel" in yml and "(uIsUltraRes == 1 ? 3.8 : 2.0)" in yml, "REGRESSION: Native 1080p+4K wide-radius Beauty smoothing & complexion radiance missing in GL shader!")
    check(CUR_EPOCH_TOK in idx, "REGRESSION: index.html epoch did not advance to 1801400000068!")


    # 42. v69 Zero-Race Swar-Sabha Create & Studio Consistency Invariants
    check("set(roomDoc, { merge: true })" in j09 and "var firstCreateOkP = new Promise(" in j09, "REGRESSION: Swar-Sabha parallel create stageSpeakers wipe race or 5s Promise.all wait returned!")
    check("stageSpeakers: initStageSpk," in j09 and "ssState.activeRoom.stageSpeakers[ssState.myPeerId] = rec;" in j09, "REGRESSION: Initial Host stageSpeakers seed or 0ms local sync missing in 09-swarsabha!")
    check("kcSetBeautyLevelV2605(70)" not in j02 and "st.beautyLevel : 70" not in j02, "REGRESSION: Stale 70% beauty fallback returned in 02-studio-pro.js!")
    check(CUR_EPOCH_TOK in idx, "REGRESSION: index.html epoch did not advance to 1801400000069!")


    # 43. v70 Real-Device Screenshot Fixes (KV-Primary Swar-Sabha, MIUI Direct-Mic Rec Fallback, Compact Chyron, Clean-Screen Toggle, Real vMix/OBS Panel, Unclipped Status Pill)
    check("const SS_KV_INDEX_KEY = \"ss_live_rooms_idx_v1\";" in wrk and "kcKvUpsertLiveRoom" in wrk, "REGRESSION: KV-primary Swar-Sabha room persistence missing in worker.js!")
    check("ssState.recUsedDirectFallback = true;" in j09 and "माइक बंद" in j09, "REGRESSION: MIUI direct-mic recording fallback or muted-REC warning pill missing in 09-swarsabha!")
    check("max-width: none !important;\n  width: auto !important;" in read("www/css/03-studio-media-shelves.css") and "width: fit-content !important;\n  max-width: 60% !important;" in read("www/css/03-studio-media-shelves.css"), "REGRESSION: Unclipped status-pill or compact bottom-left lower-third CSS missing!")
    check("clean-hud-mode" in read("www/css/03-studio-media-shelves.css") and 'if (act === "toggleCleanHud")' in j02, "REGRESSION: 1-tap Clean Screen (hide badge/frame/lower-third) toggle missing!")
    check("vMix / OBS लैपटॉप कनेक्ट गाइड" in j02 and "kcs18-vmix-url-inp" in j02, "REGRESSION: Dedicated working vMix/OBS panel missing in 02-studio-pro.js!")
    check("w * (isLand ? 0.44f : 0.72f)" in yml and CUR_EPOCH_TOK in idx, "REGRESSION: Native compact horizontal lower-third or epoch 1801400000070 missing!")


    # 44. v71 Permanent Zero-Quota-Burn Invariants (Global 4h KV-First Catalog, Active-Only :runQuery Lobby, Targeted Email Login Lookup)
    check('return mk(kvFull,"HIT-KV-GLOBAL");' in wrk and 'catalog_meta_${part}' in wrk, "REGRESSION: Global 4h KV-First Catalog cache missing in worker.js (causes 50K daily read exhaustion)!")
    check('kavya_chaupal_data/swarsabha_rooms:runQuery' in wrk and 'op: "EQUAL", value: { booleanValue: true }' in wrk, "REGRESSION: Active-only :runQuery missing in handleSwarSabhaLobbyEdge (scans 240 dead rooms!)")
    check("fsQuotaHit" in wrk and "kvBacked" in wrk, "REGRESSION: Transparent kvBacked / fsQuotaHit telemetry missing in /swarsabha/lobby!")
    check('rootRef.doc("poets").collection("items").where("ownerEmail", "==", em).limit(3).get()' in j11 and 'rootRef.doc("social_users").collection("items").where("email", "==", em).limit(3).get()' in j11, "REGRESSION: Full-collection login scan returned in 11-auth-ota-admin-back.js!")
    check(CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION: Worker v1-0-36 or epoch 1801400000071 missing!")


    # 45. v72 Complete Quota-Lock & KV Consistency Invariants
    check('kcOneShotCollection("poems", "poems", "createdAt", 0)' not in j01 and 'if (!forceNow && (nowMs - _kcAdminCornerLoadedAt) < 120000)' in j01, "REGRESSION: 1,500-read per-tap Mera Corner leak returned in kcLoadAdminAndCornerData!")
    check("if (!edgeLoadedOk && !hasAnyPoemsNow)" in j01 and "}, 7500);" in j01, "REGRESSION: 1.8s boot Firestore full-collection race leak returned in 01-core-app.js!")
    check("const kvRoomL = await kcKvReadJson(env, SS_KV_ROOM_PREFIX + roomId);" in wrk and "delete kvRoomL.stageSpeakers[peerId];" in wrk, "REGRESSION: handleSfuRoomLeaveBeacon missing KV stageSpeakers ghost cleanup!")
    check("async function handleSfuRoomMetaUpdate" in wrk and '"/sfu/room/meta"' in wrk and "function ssSyncRoomMetaToEdge(patchObj)" in j09, "REGRESSION: KV room metadata sync (/sfu/room/meta) missing for pins/timer/clips!")
    check(CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION: Worker v1-0-37 or epoch 1801400000072 missing!")


    # 46. v73 Echo-Free & Zero-Silent-Speaker Audio Engine Invariants
    check("public boolean isHeadsetConnected()" in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/play/MainActivity.java")) and "public boolean isHeadsetConnected()" in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/direct/MainActivity.java")), "REGRESSION: KCAndroidAudio.isHeadsetConnected() missing in Play or Direct MainActivity!")
    check("function ssRebuildRemoteAudioPoolInCurrentMode()" in j09 and "function ssComputeSafeRemoteVolume()" in j09, "REGRESSION: Hardware-AEC AudioTrack rebuild or Smart Anti-Feedback Echo Gate missing in 09-swarsabha!")
    check("if (ssState.sfuActive && ssState.sfuRemoteSubs && ssState.sfuRemoteSubs[remotePeerId]) {\n      return;" in j09, "REGRESSION: closePeerConnection still destroys active SFU audio streams!")
    check("if (ssState.peers && ssState.peers[matchObj.peerId]) closePeerConnection(matchObj.peerId);" in j09, "REGRESSION: SFU Step B does not close overlapping P2P connection (causes double voice!)")
    check("fEntry.count >= 4" not in j09 and "feH.count >= 4" not in j09, "REGRESSION: Permanent 4-retry speaker blacklist returned in 09-swarsabha!")
    check("forceMutedAt: ssServerNow()" in j09 and "(!unmAt || fmAt > unmAt)" in j09, "REGRESSION: forceMutedAt stale-snapshot unmute shield missing in 09-swarsabha!")
    check("const SS_LOBBY_TTL_MS = 15000;" in wrk and "const needFsLobbyQuery = force || !(env && env.KC_BHAV_KV);" in wrk and 'var lobUrl = ssGetWorkerBaseUrl() + "/swarsabha/lobby" + (forceFresh === true ? "?fresh=1" : "");' in j09, "REGRESSION: Sealed 15s KV-first Edge lobby TTL or cache-friendly lobby fetch missing!")
    check(CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION: Worker v1-0-38 or epoch 1801400000073 missing!")


    # 47. v74 Multi-Speaker Zero-Echo & Track-Isolation Invariants
    check("var strm = new MediaStream([ev.track]);" in j09 and "var stM = new MediaStream([rTr]);" in j09, "REGRESSION: Cloudflare SFU shared ev.streams[0] double-voice / silent-speaker bug returned!")
    check("sfuCapable: true" in j09 and "var remSfuCap = !!(remotePeer.sfuActive || remotePeer.sfuCapable);" in j09, "REGRESSION: SFU-booting P2P+SFU double-voice overlap guard (sfuCapable) missing!")
    check("ssRebuildRemoteAudioPoolInCurrentMode();\n        ssSyncSpeakerDuckVolume();\n      }, 140);" in j09, "REGRESSION: Post-getUserMedia Android Hardware AEC3 audio pool rebuild missing!")
    check("window.ssToggleAudioOutputRoute = function()" in j09 and "ssState.useEarpiece" in j09, "REGRESSION: 1-tap Earpiece/Loudspeaker route toggle missing in 09-swarsabha!")
    check("sfuCapable: true, sfuActive: false" in wrk, "REGRESSION: Worker handleSfuRoomCreate missing sfuCapable: true!")
    check(CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION: Worker v1-0-39 or epoch 1801400000074 missing!")


    # 48. v75 Native Hardware Anti-Echo Guard + Room-Wide Synchronized Music & Recording Mix Invariants
    check("setBareLoudspeakerGuard(final int level)" in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/play/MainActivity.java")) and "setBareLoudspeakerGuard(final int level)" in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/direct/MainActivity.java")), "REGRESSION: Native Hardware STREAM_VOICE_CALL anti-echo guard missing in Play or Direct MainActivity!")
    check("routedVia31 = am.setCommunicationDevice(d);" in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/play/MainActivity.java")) and "if (!routedVia31) am.setSpeakerphoneOn(wantSpeaker);" in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/play/MainActivity.java")), "REGRESSION: Android 12+ setCommunicationDevice/setSpeakerphoneOn conflict fix missing!")
    check('out += ";usedtx=0"' in j09 and "usedtx=1" not in j09 and "window.KCAndroidAudio.setBareLoudspeakerGuard(hwLvl)" in j09, "REGRESSION: Continuous Opus (usedtx=0) or headset guard missing in 09-swarsabha!")
    check('"roomMusic"' in wrk and "roomMusic: (d.roomMusic && typeof d.roomMusic === \"object\") ? d.roomMusic : null" in wrk, "REGRESSION: Worker roomMusic broadcast missing in worker.js!")
    check("window.kcPlaySyncedMusicByMeta = function(meta)" in j02, "REGRESSION: Synced room music player kcPlaySyncedMusicByMeta missing in 02-studio-pro.js!")
    check("function ssBroadcastRoomMusic(roomMusicObj)" in j09 and "function ssApplySyncedRoomMusic(rm)" in j09 and "window.ssToggleLocalMusicMute = function()" in j09, "REGRESSION: Room-wide synchronized music engine missing in 09-swarsabha!")
    check("window.ssSetRoomMusicVolume = function(val)" in j09 and "slice(0, 38)" in j09, "REGRESSION: Shared room music volume sync or full track name display missing!")
    check(CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION: Worker v1-0-40 or epoch 1801400000075 missing!")


    # 49. v76 Strict Host-Only Co-Host Governance, Host Tile #1 Sort & Music Gain Safety Invariants
    check("return ssIsUserHostOfRoom(room, me) || ssIsUserCohostOfRoom(room, me);" in j09 and "var amHostOrAdm = ssIsUserHostOfRoom(ssState.activeRoom, me);" in j09, "REGRESSION: Unauthorized auto-moderator/cohost permission returned in 09-swarsabha!")
    check("STRICT ANTI-HIJACK: Old v1.0.0 admin clients self-wrote role:\"cohost\"" in j09 and "ssSyncRoomMetaToEdge({ cohostPeerIds: coList });" in j09, "REGRESSION: Unauthorized old-APK self-cohost demotion or KV cohostPeerIds sync missing!")
    check("var roleRank = { host: 1, cohost: 2, speaker: 3, listener: 4 };" in j09, "REGRESSION: Host falsy-0 sort rank bug returned in renderSwarSabhaRoom!")
    check("createMediaElementSource(audioEl)" not in j09 and "audioEl.addEventListener(\"playing\", onPlayRetry)" in j09, "REGRESSION: Dangerous createMediaElementSource permanent-silence trap returned in kcTapBgMusicIntoSwarSabhaRec!")
    check("am.setStreamVolume(" not in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/play/MainActivity.java")) and "am.setStreamVolume(" not in read("scripts/configure-android-project.py"), "REGRESSION: Hardware STREAM_VOICE_CALL volume auto-drop returned in MainActivity!")
    check(CUR_EPOCH_TOK in idx, "REGRESSION: index.html epoch did not advance to 1801400000076!")


    # 50. v77 Legacy v1.0.0 Tester Stage Visibility + Admin Profile Link & Duplicate Merge Invariants
    check("const pPath = `${docPath}/participants/${encodeURIComponent(cleanDoc.hostPeerId)}`;" in wrk, "REGRESSION: Worker handleSfuRoomCreate missing participants/{hostPeerId} seed for v1.0.0 testers!")
    check("var amStgHb = (ssState.myRole === \"host\" || ssState.myRole === \"cohost\" || ssState.myRole === \"speaker\");" in j09 and "}, 45000);" in j09, "REGRESSION: 45s Stage-Speaker-Only participants.lastSeen keepalive missing (causes v1.0.0 0 मंच पर bug)!")
    check("window.kcOpenAdminLinkUserToPoetModal = function(" in j01 and "window.kcAdminLinkEmailToMainPoet = function(" in j01, "REGRESSION: Admin 'Link Registered User to Existing Main Poet Profile' tool missing in 01-core!")
    check("window.kcOpenAdminMergePoetModal = function(" in j01 and "window.kcAdminExecuteMergePoet = function(" in j01, "REGRESSION: Admin 'Merge Duplicate Poet into Main Poet Profile' tool missing in 01-core!")
    check("🔗 पुरानी प्रोफ़ाइल से जोड़ें" in j01 and "🔗 मुख्य प्रोफ़ाइल चुनें व मर्ज करें" in j01, "REGRESSION: Admin Poet Directory Link/Merge UI buttons missing in 01-core!")
    check(CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION: Worker v1-0-41 or epoch 1801400000077 missing!")


    # 51. v78 Complete Swar-Sabha State-Machine Lock Invariants (Zero Co-Host Promotion Race, Full KV Demote/Kick/StepDown Sync, Strict Recording Governance, Clean Lobby Export)
    check("cohostApprovedByHostPeerId" in j09 and "mine.cohostApprovedByHostPeerId === _hostPidAuth" in j09, "REGRESSION: Co-Host promotion 6s Listener race fix (cohostApprovedByHostPeerId) missing!")
    check("function ssRemoveTargetFromEdgeSpeakers(targetPeerId)" in j09 and "ssRemoveTargetFromEdgeSpeakers(targetPeerId);" in j09, "REGRESSION: KV stageSpeakers removal on demote/kick missing in 09-swarsabha!")
    check("ssPublishSelfToStageSpeakersMap(true);\n    if (ssState.sfuActive) ssSyncSfuTracks();" in j09, "REGRESSION: ssStepDownToListener missing immediate SFU local transceiver close!")
    check("if (!ssCanModerateRoom(ssState.activeRoom, ssGetMyIdentity())) {\n      ssToast(\"केवल सूत्रधार या सह-सूत्रधार रिकॉर्डिंग" in j09, "REGRESSION: Unappointed app admin recording override returned in ssToggleRecordingManual!")
    check("Legacy v22 openSwarSabhaLobby wrapper retired cleanly in v78" in j09, "REGRESSION: Dead duplicate openSwarSabhaLobby wrapper returned at bottom of 09-swarsabha!")
    check(CUR_EPOCH_TOK in idx, "REGRESSION: index.html epoch did not advance to 1801400000078!")


    # 52. v79 Instant New-Poem Cover Sync & KV CDN Persistence Invariants
    check('await env.KC_BHAV_KV.delete("catalog_meta_core");' in wrk and 'await env.KC_BHAV_KV.put("catalog_backup_core", JSON.stringify(bkObj));' in wrk, "REGRESSION: kcPatchPoemAiBhavUrl missing KV catalog_meta_core invalidation & backup cover patch!")
    check('if (typeof window.kcPurgeEdgeCatalog === "function") window.kcPurgeEdgeCatalog("poems", "", p);' in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION: lockPermanentHttpCover missing Edge/KV catalog purge in 08-covers!")
    check("function kcPersistUploadedCoverToWorkerKv(poemId, dataUrl, poemObj)" in j01, "REGRESSION: kcPersistUploadedCoverToWorkerKv CDN persistence helper missing in 01-core!")
    check("if (_lockedCov && _lockedIsData) { setTimeout(function() { kcPersistUploadedCoverToWorkerKv(newId, _lockedCov, pub); }, 250); }" in j01, "REGRESSION: approvePendingPoem missing KV CDN persistence for user-uploaded custom covers!")
    check(CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION: Worker v1-0-42 or epoch 1801400000079 missing!")


    # 53. v80 Sieve-Audit Hardening Invariants (Zero Permanent Music Silence, Admin Delete Worker Bridge, KV Kick/YouTube/MuteAll Sync, Music Autoplay Unlock & Action-Sheet Back)
    check("async function handleAdminDeleteDoc" in wrk and '"/admin/delete-doc"' in wrk, "REGRESSION: Verified /admin/delete-doc Worker bridge missing in worker.js!")
    check("function kcTryAdminWorkerDeleteDoc(section, id)" in j01 and '"/admin/delete-doc"' in j01, "REGRESSION: cloudDeleteDoc Worker fallback missing in 01-core-app.js!")
    check('"kickedPeers", "muteAllAt"' in wrk and "kickedPeers: (d.kickedPeers && typeof d.kickedPeers === \"object\") ? d.kickedPeers : {}," in wrk, "REGRESSION: KV kickedPeers or muteAllAt broadcast missing in worker.js!")
    check("jS.kickedPeers && ssState.myPeerId && jS.kickedPeers[ssState.myPeerId]" in j09 and "ssSyncRoomMetaToEdge({ youtubeId: ytId });" in j09, "REGRESSION: Edge kicked-listener ejection or YouTube KV sync missing in 09-swarsabha!")
    check("window.__kcRoomMusicNeedsUnlock = true;" in j02 and "!window.__kcRoomMusicNeedsUnlock" in j09, "REGRESSION: Shared room music autoplay-block click unlock missing!")
    check('"ss-action-sheet-ov"' in j11 and 'dId === "ss-action-sheet-ov" && typeof window.ssCloseActionSheet === "function"' in j11, "REGRESSION: Hardware Back button Swar-Sabha action-sheet close missing in 11-auth!")
    check(CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION: Worker v1-0-43 or epoch 1801400000080 missing!")


    # 54. v81 Final Play Store Polish Invariants (Clean-Screen Logo Hide, vMix 16:9 Orientation, Edge muteAllAt & Zero-Resurrection KV Delete)
    check('ovlState.showLogo = o.optBoolean("showLogo", false);' in yml and "showLogo: Boolean(st.showBrandLogo && !st.cleanScreenHud)," in j02, "REGRESSION: Optional/Clean-Screen native logo watermark control missing!")
    check('orientation: (st.liveSourceMode === "vmix" ? "horizontal" : st.orientation)' in j02, "REGRESSION: vMix/OBS 16:9 horizontal orientation lock missing in 02-studio!")
    check("jS.muteAllAt && Number(jS.muteAllAt) > (ssState.lastMuteAllAt || 0)" in j09 and "bgLocalPlayGain" not in j09, "REGRESSION: Edge muteAllAt check missing or dead bgLocalPlayGain returned in 09-swarsabha!")
    check("bkJ[arrK] = bkJ[arrK].filter(x => x && x.id !== deletedId);" in wrk and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION: KV backup delete pruning or v1-0-44 / epoch 1801400000081 missing!")


    # 55. v82 Adversarial Audit Bulletproof Invariants (KV-First Zero-Throw Worker, Deep-Link KV Join, Mic-Denial Recovery, linkedEmails Cold-Login & Sahitya Merge Preservation)
    check("const kvEndOk = await kcKvUpsertLiveRoom(env, Object.assign({}, d, { id: roomId, active: false" in wrk and "catch (eFsEnd) {}" in wrk, "REGRESSION: handleSfuRoomEnd Firestore timeout still skips KV end!")
    check("1. Update KV ONLY on real state change (protects Cloudflare 1,000 KV writes/day free cap!); ALWAYS update Edge RAM!" in wrk and "catch (eFsSp) {}" in wrk, "REGRESSION: handleSfuRoomSpeakerUpdate KV/Edge update guard missing!")
    check("KV-FIRST DEEP-LINK / WHATSAPP / NOTIFICATION JOIN" in j09, "REGRESSION: joinSwarSabhaRoom deep-link missing KV-first /sfu/room/state lookup!")
    check("ssState.engineMode = \"listener\";\n              ssState.muted = true;\n              ssPrepareAndroidAudioForListener();" in j09, "REGRESSION: unsubSelf mic-denial stuck-speaker recovery missing!")
    check('where("linkedEmails", "array-contains", em)' in j11 and 'where("linkedEmails", "array-contains", em)' in j01, "REGRESSION: linkedEmails cold-login array-contains query missing in 11-auth or 01-core!")
    check("Preserve Chaupal Sahitya featured badge if duplicate poet was featured" in j01 and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION: Sahitya merge preservation or v1-0-45 / epoch 1801400000082 missing!")


    # 56. v83 Cloudflare 1,000-KV-Write/Day Free-Tier Shield, KV-First Leave, KV Hydration & Debounced Purge Invariants
    check("async function kcKvUpsertLiveRoom(env, roomObj, touchIndex)" in wrk and "if (touchIndex === false) return ok1;" in wrk, "REGRESSION: kcKvUpsertLiveRoom touchIndex KV write shield missing!")
    check("_sfuQuotaMem.dirtyMb >= 25 || (now - _sfuQuotaMem.savedAt) > 300000" in wrk and "[v158 GLOBAL KV LISTENER SYNC]" in wrk, "REGRESSION: 5-min /sfu/meter KV batching or v158 shared-KV listener sync missing!")
    check("1. Remove departed peer from KV + Edge Memory FIRST" in wrk and "catch (eFsLv) {}" in wrk, "REGRESSION: handleSfuRoomLeaveBeacon KV-first isolation missing!")
    check("activeRemoteTracks: estRemoteTracks, minutes: 0.75" in j09 and "ssSyncRoomMetaToEdge({ keepalive: true });" in j09, "REGRESSION: Accurate 0.75-min SFU meter or hourly marathon KV keepalive missing in 09-swarsabha!")
    check("var _kcPurgeEdgeTimers = {};" in j01 and "}, 1200);" in j01, "REGRESSION: 1.2s debounced kcPurgeEdgeCatalog missing in 01-core-app.js!")
    check(CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION: Worker v1-0-46 or epoch 1801400000083 missing!")


    # 57. v84 Deep Forensic Audit Final Invariants (Anti-Zombie Lobby KV Check, MIUI >5s Rec Fallback, Single Atomic Leave KV Write, Mixer Redirects & Merge pendingPoems)
    check("ANTI-ZOMBIE SHIELD: If room is NOT in live KV index" in wrk and "const kvChk = await kcKvReadJson(env, SS_KV_ROOM_PREFIX + d.id);" in wrk, "REGRESSION: Anti-zombie KV ended check missing in handleSwarSabhaLobbyEdge!")
    check("ssState._recSilentTicks === 7" in j09 and "otherStgCnt === 0" in j09 and "ssState.recChunks = [];" in j09, "REGRESSION: MIUI solo direct-mic recording fallback or multi-speaker guard missing in 09-swarsabha!")
    check("Single atomic KV cleanup happens in POST /sfu/room/leave below" in j09, "REGRESSION: Back-to-back KV double-write on leave returned in 09-swarsabha!")
    check("conn.setInstanceFollowRedirects(true);" in read("native-src/android/java/KavyaBroadcastAudioMixer.java"), "REGRESSION: HTTP redirect follow missing in KavyaBroadcastAudioMixer.java!")
    check("Also re-assign any pending poems under duplicate name/email" in j01 and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION: Merge pendingPoems migration or v1-0-47 / epoch 1801400000084 missing!")


    # 58. v85 Complete 15-Bug Zero-Side-Effect Audit Invariants (15 checks -> 368 total!)
    check("const dataLinkedOk=Array.isArray(data.linkedEmails)&&data.linkedEmails.some(e=>ne(e)===verifiedEm);" in wrk and "safeCopy.ownerEmail=preservedOwner||verifiedEm;" in wrk, "REGRESSION [v85 #1]: handleMemberSaveDoc linkedEmails support or primary ownerEmail preservation missing!")
    check("const kcCatalogPartForSection=s=>KC_CORE_CAT_SECS[s]?\"core\":(KC_EXTRA_CAT_SECS[s]?\"extra\":\"\");" in wrk and "if(part){" in wrk, "REGRESSION [v85 #2]: Non-catalog KV/Edge purge skip missing in worker.js!")
    check("swarsabha_rooms:1,studio_music:1" in wrk, "REGRESSION [v85 #3]: swarsabha_rooms/studio_music missing from KC_ADMIN_SAVE_ALLOWED_SECS!")
    check('if (dlType === "swarsabha") {\n      const kvRm = await kcKvReadJson(env, SS_KV_ROOM_PREFIX + dlId);' in wrk, "REGRESSION [v85 #4]: KV-first /s/:roomId WhatsApp preview missing in worker.js!")
    check("if (ssState.activeRoomId === roomId) ssSyncRoomMetaToEdge({ clips: nextClips });" in j09, "REGRESSION [v85 #5]: ssDeleteClipById KV sync missing in 09-swarsabha!")
    check("window.cloudDeleteDoc(SS_COL, roomId)" in j09, "REGRESSION [v85 #6]: ssDeleteArchivedSabha cloudDeleteDoc fallback missing in 09-swarsabha!")
    check("KV-FIRST DEEP LINK CHECK (30ms, works even if Firestore is slow or 429!)" in j11, "REGRESSION [v85 #7]: kcRouteDeepLink swarsabha KV-first lookup missing in 11-auth!")
    check("function kcSync1to1BareSpeakerGuard()" in j01 and "echoCancellation: { ideal: true }," in j01, "REGRESSION [v85 #8]: 1-to-1/Group Calling W3C AEC3 or hardware bare-loudspeaker guard missing!")
    check("kcSync1to1BareSpeakerGuard();\n  setTimeout(function() {" in j01 and "if (localMediaStream) localMediaStream.getAudioTracks().forEach(function(t) { t.enabled = !isAudioMuted; });\n  kcSync1to1BareSpeakerGuard();" in j01, "REGRESSION [v85 #9]: toggleCallSpeakerphone/toggleCallAudioMute hardware guard or audio rebind missing!")
    check("function kcEnterStudioGuestCallAudio()" in j02 and "function kcExitStudioGuestCallAudio()" in j02 and "if (window.__KC_SS_ACTIVE_ROOM_ID__) return;" in j02, "REGRESSION [v85 #10]: Multi-Guest Studio side-effect-safe Android Hardware AEC missing in 02-studio!")
    check('window.cloudDeleteDoc("studio_music", cleanId)' in j02, "REGRESSION [v85 #11]: kcs16DeleteCloudMusicTrack cloudDeleteDoc fallback missing in 02-studio!")
    check("var linkedOwnOk = !!(myEm && ((safeData && Array.isArray(safeData.linkedEmails)" in j01, "REGRESSION [v85 #12]: Client-side linkedEmails Worker save check missing in 01-core!")
    check("var primEmP = String((profObj && profObj.ownerEmail) || \"\").toLowerCase().trim();" in j01, "REGRESSION [v85 #13]: kcFetchMyPoemsDirectlyFromFirestore primary-email recovery missing in 01-core!")
    check('rd.ref.collection("participants").limit(60).get()' in read("www/js/10-telemetry-ranking-shelves.js"), "REGRESSION [v85 #14]: Admin Live Monitor participants .limit(60) quota shield missing in 10-telemetry!")
    check("var isPlaySafe = !!(window.KC_PLAY_STORE_BUILD || st.playStoreBuild);" in j11 and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v85 #15]: Play Store allGood badge fix or v1-0-48 / epoch 1801400000085 missing!")


    # 59. v86 Microscopic Zero-Flaw Audit Invariants (7 checks -> 375 total!)
    check("if (ssState.activeRoomId === rid) ssSyncRoomMetaToEdge({ clips: latestClips });" in j09, "REGRESSION [v86 #1]: Post-upload clip audioUrl KV sync missing in ssToggleRecordingManual!")
    check("db.collection(ROOT_COL).doc(SS_AUDIO_CHUNKS_COL).collection(clipId).get()" in j09 and "var chunkColIds = [roomId];" in j09, "REGRESSION [v86 #2A/B]: Orphaned swarsabha_audio_chunks/{clipId} cleanup missing in 09-swarsabha!")
    check("const chunkTargets = [String(r.id)];" in wrk and "clips: { arrayValue: { values: [] } }" in wrk, "REGRESSION [v86 #2C]: Expired clip chunk deletion missing in runSwarSabhaRetentionSweep!")
    check("var amSpkVis = (ssState.myRole === \"host\" || ssState.myRole === \"cohost\" || ssState.myRole === \"speaker\");" in j09 and "Unified visibilitychange handled cleanly above" in j09, "REGRESSION [v86 #3]: Duplicate visibilitychange listener or Listener write leak returned in 09-swarsabha!")
    check('db.collection("mail").doc(' not in j01, "REGRESSION [v86 #4]: Dead mail/ Firestore collection bloat returned in 01-core-app.js!")
    check("const verifyPoetLinkedOwner=async(targetPrimaryEm)=>" in wrk and "var profPrimEmW = String((myProfW && myProfW.ownerEmail) || \"\").toLowerCase().trim();" in j01, "REGRESSION [v86 #5]: Linked-email poem Worker save verification missing!")
    check("if (!st.isGuestRoomOpen && !st.joinedAsGuestRoom) kcExitStudioGuestCallAudio();" in j02 and "fl.targetPoetName = tgt.name;" in j01 and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v86 #6/#7]: Studio camera audio exit, follows merge migration, or v1-0-49 / epoch 1801400000086 missing!")


    # 60. v87 Self-Audit Regression & Interaction Lock Invariants (6 checks -> 381 total!)
    check("fl.targetPoetId = tgt.id;" in j01 and "fl.targetPoetName = tgt.name;" in j01 and "follows:1" in wrk, "REGRESSION [v87 #1]: Real follows merge schema (targetPoetId/targetPoetName/targetKey) or Worker follows permission missing!")
    check("var nextClSig = JSON.stringify(jS.clips);" in j09 and "if (nextClSig !== prevClSig)" in j09, "REGRESSION [v87 #2]: ssPollRoomStateFromEdgeNow clips content-diff check missing!")
    check("var _isMultiLiveNow = !!(st.isGuestRoomOpen || st.joinedAsGuestRoom" in j02 and "CRITICAL HARDWARE AEC ORDER: Enter Android MODE_IN_COMMUNICATION BEFORE" in j02, "REGRESSION [v87 #3]: Multi-Guest Studio pre-mic Call Audio Mode & echoCancellation:true fix missing!")
    check("if (kcInCallAudioMode && curHs != kcLastHeadsetState)" in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/play/MainActivity.java")) and "if (kcInCallAudioMode && curHs != kcLastHeadsetState)" in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/direct/MainActivity.java")), "REGRESSION [v87 #4]: Android 12+ mid-call Bluetooth/wired headset hot-plug auto-routing missing!")
    check("Cold-boot WhatsApp deep-link recovery: fetch single archived room directly" in j09, "REGRESSION [v87 #5]: ssPlayArchiveById cold-boot deep-link direct fetch missing!")
    check(CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v87 #6]: Worker v1-0-50 or epoch 1801400000087 missing!")


    # 61. v88 Master Forensic 8-Fix Invariants (8 checks -> 389 total!)
    check("KCAndroidAudio.setSpeakerphone(true)" not in j09, "REGRESSION [v88 #1]: MODE_IN_COMMUNICATION lock bug (setSpeakerphone(true)) returned in 09-swarsabha!")
    check("am.registerAudioDeviceCallback(kcAudioDevCb, kcMainHandler);" in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/play/MainActivity.java")) and "am.registerAudioDeviceCallback(kcAudioDevCb, kcMainHandler);" in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/direct/MainActivity.java")) and "if (!hsRouted31) am.clearCommunicationDevice();" in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/play/MainActivity.java")), "REGRESSION [v88 #2]: Native AudioDeviceCallback or 3.5mm headphone clearCommunicationDevice fix missing!")
    check('st.joinedAsGuestRoom = "";\n      kcExitStudioGuestCallAudio();' in j02, "REGRESSION [v88 #3]: joinGuestRoomFromForm .catch joinedAsGuestRoom cleanup missing!")
    check("social_chats:1,custom_chhands:1" in wrk and 'custom_chhands: "customChhands"' in wrk, "REGRESSION [v88 #4]: social_chats or custom_chhands missing from Worker admin delete list!")
    check('window.cloudDeleteDoc("studio_music", cleanId).then(function(okD) { if (okD === false)' in j02 and 'window.cloudDeleteDoc(SS_COL, roomId).then(function(okD) { if (okD === false)' in j09, "REGRESSION [v88 #5]: cloudDeleteDoc false-positive success check missing!")
    check("if (ssState._musVolSyncTmr) { clearTimeout(ssState._musVolSyncTmr); ssState._musVolSyncTmr = null; }" in j09 and "ssState.speakerAudioMuted = false;" in j09 and "ssState.chatMsgs = [];" in j09, "REGRESSION [v88 #6]: leaveSwarSabhaRoom per-room transient state reset missing!")
    check("ssState._kvLobbyRooms = { list: j.rooms.slice(), ts: Date.now() };" in j09 and "// [v122 MASTER ARCH — ZERO-FIRESTORE-READ EDGE LOBBY]" in j09, "REGRESSION [v88 #7 -> v122]: Zero-Firestore-Read Edge lobby missing!")
    check("var sendDel = function(forceRef)" in j01 and "var sendDelP = function(forceRef)" in j01 and "var sendEnd = function(forceRef)" in j09 and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v88 #8]: 401/403 forced token refresh on Worker delete/end or v1-0-51 / epoch 1801400000088 missing!")


    # 62. v89 Production Gold Final Invariants (7 checks -> 396 total!)
    check("const KC_MERGE_PATCH_SECS={settings:1,competition:1,poets:1,admins:1,social_users:1,poems:1,videos:1,events:1,ebooks:1};" in wrk and "const maskQAdm=kcBuildMergeMaskQ(section,fields);" in wrk and "const maskQMem=kcBuildMergeMaskQ(section,fields);" in wrk, "REGRESSION [v89 #1]: Firestore REST updateMask merge-wipe shield missing in worker.js!")
    check("window._kcSsEdgeLobbyTimer = setInterval(" in j09 and "ssState.endedRoomIds[d.id]" in j09, "REGRESSION [v89 #2 -> v122]: Edge lobby timer or endedRoomIds prune missing!")
    check("private final Object kcAudioLock = new Object();" in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/play/MainActivity.java")) and "synchronized (kcAudioLock)" in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/play/MainActivity.java")) and "private final Object kcAudioLock = new Object();" in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/direct/MainActivity.java")), "REGRESSION [v89 #3]: MainActivity kcAudioLock thread-safety missing!")
    check("if (!cs) return;\n    kcSync1to1BareSpeakerGuard();" in j01, "REGRESSION [v89 #4]: 1-to-1 call VAD mid-call headset unplug guard sync missing!")
    check("window.ssToggleMic = function() {\n    if (ssState.acquiringMic) return;" in j09, "REGRESSION [v89 #5]: ssToggleMic acquiringMic double-tap guard missing!")
    check('"kc-play-safety-modal"' in j11 and "[v203 CLEAN UNIFIED BACK-MODAL CLOSE]" in j11, "REGRESSION [v89 #6]: Hardware Back #kc-play-safety-modal close missing in 11-auth!")
    check("?v=1.0.0" not in idx and idx.count(f"?v={CUR_VER}") >= 29 and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v89 #7]: ?v=1.0.1 cache-bust, Worker v1-0-52 or epoch 1801400000089 missing!")


    # 63. v90 Certified Final Invariants (4 checks -> 400 total!)
    check("kcPurgeHeavyAutoCoversFromCloud" not in read("www/js/00-boot-guards-helpers.js") and "try { window.kcReclaimFirestoreBloat(); } finally" in read("www/js/00-boot-guards-helpers.js"), "REGRESSION [v90 #1]: Broken kcPurgeHeavyAutoCoversFromCloud callback returned in 00-boot-guards-helpers.js!")
    check("if (ssState.sfuRebuildStreak >= 3)" in j09 and "ssState.sfuRebuildStreak = 0;" in j09, "REGRESSION [v90 #2]: SFU 3-strike rebuild circuit-breaker missing in 09-swarsabha!")
    check('if (typeof window.ssLeaveRoomNowConfirmed === "function") window.ssLeaveRoomNowConfirmed();' in j01, "REGRESSION [v90 #3]: Host logout clean Swar-Sabha exit missing in signOutAccount!")
    check("const kcSafeDecUri = s =>" in wrk and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v90 #4]: URIError-safe kcSafeDecUri, Worker v1-0-53 or epoch 1801400000090 missing!")


    # 64. v91 Deep-Research Quota, Auth, Gallery & Native-Modal Invariants (8 checks -> 408 total!)
    check("if (window.__KC_SS_ACTIVE_ROOM_ID__) return; // Swar-Sabha already tracks live presence" in j01 and "}, 600000);" in j01, "REGRESSION [v91 #1A]: 90s presence heartbeat quota/KV purge bomb returned in 01-core-app.js!")
    check("window.kcGetTelemetryDeviceLabel = getDeviceLabel;" in read("www/js/10-telemetry-ranking-shelves.js") and 'cloudSaveDoc("social_users"' not in read("www/js/10-telemetry-ranking-shelves.js"), "REGRESSION [v91 #1B]: Duplicate social_users heartbeat write returned in 10-telemetry!")
    check("const _lastPurgeKvAt={core:0,extra:0};" in wrk and "(nowP-(_lastPurgeKvAt[p]||0))>15000" in wrk, "REGRESSION [v91 #2]: 15s KV-delete cooldown missing in worker.js handlePurge!")
    check("Array.isArray(a.linkedEmails) && a.linkedEmails.some(le => ne(le) === em)" in wrk, "REGRESSION [v91 #3]: Admin linkedEmails verification missing in worker.js kcVerifyAdminEmail!")
    check("videos:1,follows:1" in wrk and 'section === "videos" || section === "follows"' in j01, "REGRESSION [v91 #4]: Member videos/follows Worker save fallback missing!")
    check("(state.currentUser && state.currentUser.displayName) || myEm;" in j01 and "targetId: myEm," in j01, "REGRESSION [v91 #5]: Group chat null guard or DM push targetId fix missing in 01-core!")
    check("if (copyOk) return \"Movies/KavyaChaupal/\" + fname;" in read("native-src/android/java/KavyaRtmpLiveActivity.java") and "getExternalFilesDir(Environment.DIRECTORY_MOVIES)" in read("native-src/android/java/KavyaRtmpLiveActivity.java"), "REGRESSION [v91 #6]: saveMp4ToPhoneGallery IS_PENDING cleanup or API<29 scoped storage fix missing!")
    check("kc-shabdakosh-add-modal" in read("www/js/06-maha-shabdakosh.js") and "prompt(" not in read("www/js/06-maha-shabdakosh.js") and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v91 #7]: In-app Shabdakosh modal, Worker v1-0-54 or epoch 1801400000091 missing!")


    # 65. v92 Master Classical Tukant/Qafiya Rules & Swar-Sabha Listener Preservation Invariants (10 checks -> 418 total!)
    j05_c = read("www/js/05-arooz-taqti-and-guru.js")
    check("function compareQafiyaPro(w1, w2, opts)" in j05_c and 'dosh: "qaid_dosh"' in j05_c and 'dosh: "vyanjan_tuk_dosh"' in j05_c and 'dosh: "eeta_suffix_error"' in j05_c, "REGRESSION [v92 #1]: Master strict compareQafiyaPro rules (qaid/vyanjan/eeta_suffix/opts) missing in 05-arooz!")
    check("var matlaLockedCons = false;" in j05_c and "requireSharedCons: matlaLockedCons" in j05_c, "REGRESSION [v92 #2]: Matla-locked Qafiya consonant enforcement missing in 05-arooz!")
    check('else if (mCmp.dosh === "eeta")' in j05_c and 'else if (kc.dosh === "eeta")' in j05_c, "REGRESSION [v92 #3]: Masnavi/Marsiya Eeta duplicate check missing in 05-arooz!")
    check('if (v === "इ" || v === "ई") return "ई";' not in j04 and "function compareQafiyaStrict135(q1, q2, opts)" in j04, "REGRESSION [v92 #4]: Loose normVowel135 इ/ई merge returned or compareQafiyaStrict135 missing in 04-chhand!")
    check("Attempted 4-line AABA Muktak where line 4 broke the Qafiya" in j04 and "issues: gp1.issues.concat(gp2.issues)" in j04, "REGRESSION [v92 #5]: Auto 4-line AABA Muktak broken-4th-line detection or AABB issue propagation missing in 04-chhand!")
    check("var isAuto4LineMuktakShape = (" in j04 and "var _pV44 = window.KC_AROOZ_API.compareQafiya" in j04 and "var _pV46 = window.KC_AROOZ_API.compareQafiya" in j04, "REGRESSION [v92 #6]: Sam-Matrik Muktak guard or V44/V46 strict delegation missing in 04-chhand!")
    check("window.KC_AROOZ_API.compareQafiya(sa, sb, { isUrdu: false })" in read("www/js/07-sahitya-vidha-guide.js"), "REGRESSION [v92 #7]: Geet/Navgeet strict Hindi mode missing in 07-sahitya-vidha-guide.js!")
    check("var cHi = window.KC_AROOZ_API.compareQafiya(target, w, { isUrdu: false });" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v92 #8]: AI Rhyme Finder strict Hindi/Urdu split missing in 08-covers-neuroai-reader.js!")
    check("var cmpLeg = window.KC_AROOZ_API.compareQafiya(r1.word, r2.word, { isUrdu: false });" in j01, "REGRESSION [v92 #9]: Legacy rhyme loop strict delegation missing in 01-core-app.js!")
    check("[v158 EXACT LISTENER SYNC]" in j09 and "kickedPeers: {}, muteAllAt: 0," in wrk and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v92/v158 #10]: Swar-Sabha exact listener sync, Worker kickedPeers init, version or epoch missing!")

    check("Strict Multi-Word Radeef-Aware Pair Matcher" in j05_c and "while (ia > 0 && ib > 0 && rStrip < 4" in j05_c, "REGRESSION [v92 #11]: pairEndMatch blind-true Radeef bug returned in 05-arooz!")
    check('ssState.myRole = targetRole;\n      ssState._stagePromotedAtMs = Date.now();\n      if (targetRole === "cohost")' in j09, "REGRESSION [v92 #12]: ssAcceptStageInvite post-mic cohostPeerIds + bounce guard missing in 09-swarsabha!")


    # 66. v93 Perfected Deep-Audit Invariants (6 checks -> 426 total!)
    check('s.replace(/ङ्([कखगघ])/g, "ं$1")' in j05_c and 's.replace(/ङ्([कखगघ])/g, "ं$1")' in j04 and '.replace(/यी$/, "ई")' in j05_c, "REGRESSION [v93 #1]: Panchamakshar <-> Anusvara or यी/ई normalization missing in 04/05!")
    check("var ic1 = u1.length - 2, ic2 = u2.length - 2;" in j05_c and "var ic1 = u1.length - 2, ic2 = u2.length - 2;" in j04 and "while (kc < u1.length" not in j05_c and "while (ko < u1.length" not in j05_c, "REGRESSION [v93 #2]: Greedy syllable over-comparison loop returned in compareQafiyaPro / compareQafiyaStrict135!")
    check("Same silent-schwa coda consonant before suffix" in j05_c and "var pv1 = (sp1.halant && st1.length >= 3)" in j04, "REGRESSION [v93 #3]: Silent-schwa stem vowel check (चुनते/बनते, लिखना/रखना) missing!")
    check('String myCallEm = getSharedPreferences("kc_push_prefs", MODE_PRIVATE).getString("user_email", "");' in read("native-src/android/java/KavyaFirebaseMessagingService.java"), "REGRESSION [v93 #4]: Multi-device self-call ring guard missing in KavyaFirebaseMessagingService.java!")
    check("if (ssState._endingRoomId === roomId) return;" in j09 and 'ssState._endingRoomId = "";' in j09, "REGRESSION [v93 #5]: ssEndSabhaForAll double-tap guard missing in 09-swarsabha!")
    check("if (_callAudioCtx) { try { _callAudioCtx.close(); } catch (eAc) {} _callAudioCtx = null; }" in j01 and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v93 #6]: _callAudioCtx teardown, Worker v1-0-56 or epoch 1801400000093 missing!")


    # 67. v94 Real-Device Swar-Sabha Volume, Stage Anti-Flicker & Clean Green-Ring Invariants (4 checks -> 430 total!)
    check("am.setStreamVolume(" not in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/play/MainActivity.java")) and "am.setStreamVolume(" not in read("scripts/configure-android-project.py") and "playVol = Math.min(playVol, 0.08);" not in j09, "REGRESSION [v94 #1]: Hardware volume hijack or 0.08 music crush returned!")
    check("if (_isListenerEng) {" in j09 and "ssState._edgeMissCount[exId] >= 4" in j09 and "ssState._edgeMissCount = {};" in j09, "REGRESSION [v94 #2A]: Host/Speaker Edge KV anti-flicker shield missing in 09-swarsabha!")
    check("const spFromMem = (memNowM && memNowM.obj && memNowM.obj.stageSpeakers" in wrk and "mergedKv.stageSpeakers = mergedSp;" in wrk, "REGRESSION [v94 #2B]: Worker KV stageSpeakers merge shield missing in handleSfuRoomMetaUpdate!")
    check("ss-live-speaking-pill" not in j09 and "border-color: #22C55E; box-shadow: 0 0 0 4px rgba(34, 197, 94, 0.55);" in read("www/css/02-social-rtc-swarsabha.css") and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v94 #3]: Clean green-ring speaking indicator, Worker v1-0-57 or epoch 1801400000094 missing!")


    # 68. v95 Complete Gold Invariants — Swar-Sabha WebM/DOM/Role/Ghost + Dates + Poem Language + Bilingual/Panchamakshar (10 checks -> 440 total!)
    j15 = read("www/js/15-i18n-dates-orthography.js")
    check('out += ";usedtx=0"' in j09 and 'latencyHint: "playback"' in j09 and "ssState.mediaRecorder.start(1000);" in j09, "REGRESSION [v95 #1A]: Continuous Opus usedtx=0, playback AudioContext or 1s MediaRecorder missing!")
    check("function kcFinalizeWebmBlob(blob, fallbackDurMs)" in j09 and "kcFinalizeWebmBlob(b0," in j09 and "kcFinalizeWebmBlob(localRec.blob," in j09, "REGRESSION [v95 #1B]: Complete WebM EBML Finalizer (Duration + Cluster Sizes + SeekHead + Cues) missing in 09-swarsabha!")
    check('id="ss-slot-pinned"' in j09 and 'slotPinned.getAttribute("data-pin-sig") !== _pinSig' in j09 and "_hasPlayingClipAud" in j09 and "_lobbyPlayingAud" in j09, "REGRESSION [v95 #2]: Persistent 4-slot pinned-poem/audio-replay DOM protection missing in 09-swarsabha!")
    check('var resolvedRole = isHost ? "host" : "listener";' in j09 and "_rejoinStageRole" not in j09 and "ssState._stagePromotedAtMs = Date.now();" in j09 and "pd.cohostApprovedByHostPeerId === _hPidU" in j09, "REGRESSION [v95 #3 -> v134]: Strict Listener-first rejoin law, bounce guard or host-approved cohost check missing!")
    check("var _coOkR =" in j09 and "var _coOkSrv =" in j09 and "var missingInFsStage = (!ssState.unsubParts" in j09 and 'delSelfSp["stageSpeakers." + myPid]' in j09, "REGRESSION [v95 #4-5A]: Co-Host stability, unsubRoom ghost-speaker pruning or direct leave cleanup missing!")
    check("const _ssRemovedSpeakersMem = new Map();" in wrk and "kcIsSpeakerTombstoned(" in wrk and "removeSpeakerPeerId" in wrk and "createdAt: Number(d.createdAt || 0)," in wrk and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v95 #5B]: Worker tombstone shield, createdAt, v1-0-58 or epoch 1801400000095 missing!")
    check("window.kcToggleAppLanguage = function()" in j15 and "window.kcApplyPanchamaksharHi = function(str)" in j15 and "syncAncestorSigCache" in j15 and "(?<!" not in j15 and 'id="kc-hdr-lang-btn"' in idx and '15-i18n-dates-orthography.js' in idx, "REGRESSION [v95 #6]: ES5 Bilingual HI/EN switcher, ancestor cache sync or Panchamakshar engine missing!")
    check('id=\\"sub-poem-lang\\"' in j01 and 'id=\\"f-poem-lang\\"' in j01 and 'id="kosh-lang-select"' in idx and '(p.language || "हिन्दी") !== selL' in j04 and "sub-poem-lang" in j04, "REGRESSION [v95 #7]: Poem Language selector or Kavya Kosh language filter missing!")
    check("kcResolvePoetJoinTs" in j01 and "kcResolvePoemPubTs" in j01 and "काव्य चौपाल से जुड़े:" in j01 and "प्रकाशित:" in j01 and "kcResolvePoemPubTs" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v95 #8A]: Poet join date or Poem publication date display missing!")
    check("🕒 आरम्भ:" in j09 and "window.kcFormatDateOnly(_aSt" in j09 and "kc-menu-lang-lbl" in read("www/js/14-native-app-ui.js"), "REGRESSION [v95 #8B]: Swar-Sabha live/archive date-time display or Menu Sheet language toggle missing!")


    # 69. v96 Deep-Audit Zero-Corruption I18N, Lobby Audio Transition, Co-Host Demotion & Pending Metadata Invariants (5 checks -> 445 total!)
    check("function replaceDevaWholePhrase(str, hi, en)" in j15 and "var EN_EXACT_ONLY = {" in j15 and "out.split(hi).join(" not in j15, "REGRESSION [v96 #1]: Devanagari word-boundary guard or EN_EXACT_ONLY missing in 15-i18n!")
    check('".person-name"' in j15 and '".reader-poet-btn"' in j15 and '".ss-listener-chip"' in j15 and '"#kosh-poet-select"' in j15, "REGRESSION [v96 #2]: User-content protection selectors (poet names, titles, listeners) missing in 15-i18n!")
    check('var _inRoomDom = !!body.querySelector("#ss-slot-top");' in j09 and 'bAud.querySelectorAll("audio.ss-replay-audio")' in j09, "REGRESSION [v96 #3]: Room->Lobby replay audio teardown guard missing in 09-swarsabha!")
    check('else if (prevRole === "cohost" && nextRole === "speaker")' in j09, "REGRESSION [v96 #4]: Clean Co-Host -> Speaker demotion handler missing in 09-swarsabha!")
    check('language: p.language || (exPub && exPub.language) || "हिन्दी",' in j01 and "joinedAt: Number(ex.joinedAt || ex.createdAt || Date.now())," in j01 and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v96 #5]: Pending poem language, poet joinedAt, Worker v1-0-59 or epoch 1801400000096 missing!")


    # 70. v97 Ultimate Gold Invariants — Monosyllable Hindi Rhyme, Chunk WebM Finalization, Solo-Fallback Guard, Complete EN/Panchamakshar & Timestamp Resilience (5 checks -> 450 total!)
    check("var isBothMono = (u1.length === 1 && u2.length === 1);" in read("www/js/05-arooz-taqti-and-guru.js") and "var isBothMono = (u1.length === 1 && u2.length === 1);" in j04, "REGRESSION [v97 #1]: Classical Ekakshari monosyllabic rhyme exemption missing in 04/05!")
    check("return kcFinalizeWebmBlob(blob, _durHintMs).then(function(fbChunk)" in j09 and "otherStgCnt === 0 && !ssState.recHasSignal" in j09, "REGRESSION [v97 #2]: Firestore chunk WebM finalization or multi-speaker solo-fallback guard missing in 09-swarsabha!")
    check("function toEpochMs(v)" in j15 and 'typeof v.toMillis === "function"' in j15, "REGRESSION [v97 #3]: Firestore Timestamp-safe toEpochMs() missing in 15-i18n!")
    check('["बंद", "बन्द"]' in j15 and '["श्रद्धांजलि", "श्रद्धाञ्जलि"]' in j15 and '["निमंत्रण", "निमन्त्रण"]' in j15 and '["अंताक्षरी", "अन्त्याक्षरी"]' in j15, "REGRESSION [v97 #4]: Extended classical Panchamakshar vocabulary missing in 15-i18n!")
    check('"संवाद": "Chat"' in j15 and '["✦ सारस्वत काव्य मंच ✦", "✦ Literary Poetry Stage ✦"]' in j15 and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v97 #5]: Complete EN UI coverage, Worker v1-0-60 or epoch 1801400000097 missing!")


    # 71. v98 Surgical Header-Pill Fit & Pinned-Poem Title Protection Invariants (2 checks -> 452 total!)
    check('hdrBtn.textContent = curLang === "en" ? "हिं" : "EN";' in j15 and "#kc-hdr-lang-btn {" in read("www/css/05-native-app-ui.css") and 'id="kc-hdr-lang-btn" data-kc-no-i18n="1"' in idx, "REGRESSION [v98 #1]: Compact header lang pill CSS or data-kc-no-i18n missing!")
    check('data-kc-no-i18n="1" style="color:#7B1620; font-size:13.5px;">📜' in j09 and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v98 #2]: Pinned poem title i18n protection, Worker v1-0-61 or epoch 1801400000098 missing!")


    # 72. v99 Permanent Anti-Bug Structural Integrity Gates (8 dynamic cross-codebase checks -> 460 total!)
    import glob as _kc_glob
    from collections import Counter as _kc_Counter
    _all_js_paths = sorted(_kc_glob.glob(os.path.join(ROOT, "www/js/*.js")))
    _all_css_paths = sorted(_kc_glob.glob(os.path.join(ROOT, "www/css/*.css")))
    _all_web_srcs = [("www/index.html", idx)] + [(os.path.relpath(p, ROOT), open(p, "r", encoding="utf-8").read()) for p in _all_js_paths]

    # Gate A: ZERO ES2018 lookbehind regexes anywhere in www/js/*.js
    _lb_bad = [rel for rel, src in _all_web_srcs if rel.startswith("www/js/") and ("(?<=" in src or "(?<!" in src)]
    check(len(_lb_bad) == 0, f"STRUCTURAL GATE [v99 #A]: ES2018 lookbehind regex found in {_lb_bad} (breaks older Android WebView!)")

    # Gate B: ZERO duplicate HTML id="" in www/index.html
    _idx_clean = re.sub(r"<script[\s\S]*?</script>", "", idx)
    _dup_ids = [k for k, v in _kc_Counter(re.findall(r'\bid="([^"]+)"', _idx_clean)).items() if v > 1]
    check(len(_dup_ids) == 0, f"STRUCTURAL GATE [v99 #B]: Duplicate HTML id(s) in index.html: {_dup_ids}")

    # Gate C: ZERO <option> tags without explicit value= attribute (prevents EN UI translation breaking select logic!)
    _no_val_opt = []
    for rel, src in _all_web_srcs:
        if re.search(r'<option(?![^>]*\bvalue=)[^>]*>[^<]+</option>', src):
            _no_val_opt.append(rel)
    check(len(_no_val_opt) == 0, f"STRUCTURAL GATE [v99 #C]: <option> without explicit value= found in {_no_val_opt}")

    # Gate D: ZERO missing inline onclick/onchange/oninput/onplay handlers across entire web app
    # [v205 STRICT GATE D]: Only top-level `^function ` (in non-IIFE files) and explicit `window.foo =` exports count as global DOM handlers!
    _def_syms = set()
    for _rel_d, src in _all_web_srcs:
        _def_syms |= set(re.findall(r'window\.([A-Za-z_$][\w$]*)\s*=', src))
        _first_nc = "\n".join(l for l in src.splitlines()[:18] if not l.strip().startswith("/*") and not l.strip().startswith("//")).strip()
        if not (_rel_d.endswith(".js") and _first_nc.startswith("(function")):
            _def_syms |= set(re.findall(r'^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(', src, re.M))
            _def_syms |= set(re.findall(r'^(?:var|let|const)\s+([A-Za-z_$][\w$]*)\s*=', src, re.M))
    _builtins_g = {"alert","confirm","prompt","setTimeout","setInterval","clearTimeout","clearInterval","decodeURIComponent","encodeURIComponent","parseInt","parseFloat","Number","String","Boolean","Array","Object","Date","Math","JSON","console","window","document","navigator","location","history","event","this","return","if","else","try","catch","var","let","const","typeof","void","new","true","false","null","undefined","function","dec","arg","kcSafeDec","kcSafeArg","esc","ssEsc","vEsc","open","close","focus","blur","scrollTo","scrollBy","stopPropagation","preventDefault","remove","click","submit","play","pause","trim","replace","slice","split","join","toLowerCase","toUpperCase"}
    _miss_h = []
    for rel, src in _all_web_srcs:
        for m in re.finditer(r'\bon(?:click|change|input|submit|keydown|keyup|play)=\\?["\']([^"\'<>]{2,400})\\?["\']', src):
            code_h = m.group(1)
            for cm in re.finditer(r'(?<![.\w$])([A-Za-z_$][\w$]*)\s*\(', code_h):
                fn_h = cm.group(1)
                if fn_h in _builtins_g or fn_h in _def_syms or f"typeof {fn_h}" in code_h or f"typeof window.{fn_h}" in code_h or f"window.{fn_h}&&" in code_h or f"window.{fn_h} &&" in code_h:
                    continue
                _miss_h.append((rel, fn_h))
    check(len(_miss_h) == 0, f"STRUCTURAL GATE [v99 #D]: Broken inline event handler(s): {_miss_h[:5]}")

    # Gate E: ZERO missing Cloudflare Worker API routes called from www/js/*.js
    _wrk_ex = set(re.findall(r'path\s*===\s*"(/[^"]+)"', wrk))
    _wrk_pf = set(re.findall(r'path\.startsWith\("(/[^"]+)"\)', wrk))
    _miss_rt = []
    for rel, src in _all_web_srcs:
        if not rel.startswith("www/js/"): continue
        for m in re.finditer(r'(?:ssGetWorkerBaseUrl\(\)|kcGetEdgeBaseUrl\(\)|getWorkerBaseUrl\(\)|kcGetWorkerBaseForBhavArt\(\)|wBase\w*|base|edgeBase)\s*\+\s*"(/[^"?\'`]+)', src):
            rt_u = m.group(1)
            if rt_u == "/catalog/": continue
            if not (rt_u in _wrk_ex or any(rt_u.startswith(pf) for pf in _wrk_pf)):
                _miss_rt.append((rel, rt_u))
    check(len(_miss_rt) == 0, f"STRUCTURAL GATE [v99 #E]: Missing Cloudflare Worker route(s): {_miss_rt[:5]}")

    # Gate F: ALL CSS files have balanced braces
    _bad_css = []
    for cp in _all_css_paths:
        cl_c = re.sub(r'/\*[\s\S]*?\*/', '', open(cp, "r", encoding="utf-8").read())
        cl_c = re.sub(r'"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\'', '""', cl_c)
        if cl_c.count("{") != cl_c.count("}"): _bad_css.append(os.path.basename(cp))
    check(len(_bad_css) == 0, f"STRUCTURAL GATE [v99 #F]: Unbalanced CSS braces in {_bad_css}")

    # Gate G & H: Behavioral Verifier script + CI wiring + Chhand example/syllable i18n protection
    check(os.path.exists(os.path.join(ROOT, "scripts/kc-behavioral-verifier.mjs")) and "node scripts/kc-behavioral-verifier.mjs" in read(".github/workflows/build-apk.yml"), "REGRESSION [v99 #G]: Permanent behavioral verifier script or GitHub Actions CI wiring missing!")
    check('".chhand-example-box", ".syllable-wrap"' in j15 and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v99 #H]: Chhand example/syllable i18n protection, Worker v1-0-62 or epoch 1801400000099 missing!")


    # 73. v100 Native 1080p/4K Studio Master A/V Sync Clock Lock & Behavioral Verifier 8-byte VINT Invariants (2 checks -> 462 total!)
    rtmp_java = read("native-src/android/java/KavyaRtmpLiveActivity.java")
    check("private volatile long muxBasePtsUs = -1L;" in rtmp_java and "long wallPtsUs = Math.max(0L, ((readDoneNs - streamStartNs) / 1000L) - bufDurUs);" in rtmp_java and "long relPtsA = bi.presentationTimeUs - muxBasePtsUs;" in rtmp_java, "REGRESSION [v100 #1]: Native Studio Master A/V Clock Lock (streamStartNs audio anchor + shared muxBasePtsUs) missing in KavyaRtmpLiveActivity.java!")
    check("BigInt(i === 0 ? 0 : out[segPos + 4 + i])" in read("scripts/kc-behavioral-verifier.mjs") and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v100 #2]: Behavioral verifier 8-byte VINT fix, Worker v1-0-63 or epoch 1801400000100 missing!")


    # 74. v101 Beauty+ Native GPU Shader, 4-Level Beauty+ Drawer & Mobile Canvas Filter Parity (3 checks -> 465 total!)
    gl_java = read("native-src/android/java/KavyaGlEncoderBridge.java")
    check("smoothstep(0.005, 0.052, c.r - c.g)" in gl_java and "clamp(isSkin * uBeautyLevel * 0.94, 0.0, 0.92)" in gl_java, "REGRESSION [v101 #1]: Calibrated Indoor+Daylight Indian Skin-Tone Beauty+ GPU shader missing in KavyaGlEncoderBridge.java!")
    check('new float[]{0.0f, 0.45f, 0.75f, 1.0f}' in rtmp_java and '"💎 ब्यूटी+"' in rtmp_java, "REGRESSION [v101 #2]: 4-level Beauty+ drawer chips (0%/45%/75%/100%) missing in KavyaRtmpLiveActivity.java!")
    check('beauty_glow: "rgba(255,232,218,0.09)"' in j02 and 'soft_glam: "rgba(255,226,204,0.11)"' in j02 and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v101 #3]: Web Studio mobile filter parity, Worker v1-0-64 or epoch 1801400000101 missing!")


    # 75. v102 Royal Reader Date/Language + Recording Full-Screen Beauty/Flash/Zoom/AF & Clean Top Telemetry Invariants (3 checks -> 468 total!)
    j08_v102 = read("www/js/08-covers-neuroai-reader.js")
    check("kc-reader-pub-date" in j08_v102 and "kcGetPoemLanguageLabel" in j08_v102 and "📅 प्रकाशित:" in j08_v102, "REGRESSION [v102 #1]: Publication Date/Time or Language Badge missing inside Royal Book-Page Reader (08-covers)!")
    check('makeDockBtn("✨ ब्यूटी"' in rtmp_java and "private void triggerTapAutofocusSilent()" in rtmp_java and "private void toggleBackTorch()" in rtmp_java and "private void cycleCameraZoom()" in rtmp_java and 'String.format("%s (%d×%d)"' in rtmp_java, "REGRESSION [v102 #2]: Recording 1-tap Beauty dock button, Back-Cam AF/Torch/Zoom or non-overlapping top telemetry pill missing in KavyaRtmpLiveActivity.java!")
    check('["केंद्रित", "केन्द्रित"]' in j15 and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v102 #3]: केन्द्रित Panchamakshar entry, Worker v1-0-65 or epoch 1801400000102 missing!")


    # 76. v103 Permanent Poem Cover Immutability & Zero-Auto-Regen Invariants (4 checks -> 472 total!)
    check("// [v103 PERMANENT COVER LAW]" in j08 and 'v.indexOf("blob:") !== 0' in j08 and "alreadyHasPermHttp" in j08, "REGRESSION [v103 #1]: Permanent https:// cover priority or IndexedDB protection missing in 08-covers!")
    check("var bestSavedCov = (typeof window.kcGetCachedAiBhavForPoem === \"function\")" in j01 and "p.bhavImage = generateAutoBhavImage(p);\n  }\n});" not in j01, "REGRESSION [v103 #2]: Spotlight permanent cover resolver or boot text-poster removal regressed in 01-core!")
    check("window.kcGenerateTrueAiBhavCover(p.id, { silent: true, cacheOnly: true });" in j11 and 'pm.customCover && /^https?:\\/\\//i.test(String(pm.customCover).trim())' in read("www/js/10-telemetry-ranking-shelves.js"), "REGRESSION [v103 #3]: Reader cacheOnly:true zero-regen law or Spotlight legacy-data upgrade missing in 10/11!")
    check('pm.customCover.indexOf("data:image/")===0)pm.customCover=curU;' in wrk and "runSuite4_PermanentCoverLaw" in read("scripts/kc-behavioral-verifier.mjs") and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v103 #4]: Worker catalog permanent cover promotion, Suite 4 verifier, v1-0-66 or epoch 1801400000103 missing!")


    # 77. v104 Anti-Flicker Low-ISO Camera2 ISP + Studio Visual Button Feedback + Swar-Sabha Voice-Priority Sidechain Ducking (4 checks -> 476 total!)
    ovl_java = read("native-src/android/java/KavyaBroadcastOverlayRenderer.java")
    check("if (localRecordOnly && bestAdaptive != null) return bestAdaptive;" in rtmp_java and "HOT_PIXEL_MODE_HIGH_QUALITY" in rtmp_java and ("NOISE_REDUCTION_MODE_FAST" in rtmp_java or "NOISE_REDUCTION_MODE_HIGH_QUALITY" in rtmp_java), "REGRESSION [v104 #1]: Anti-flicker adaptive 50Hz FPS range or HIGH_QUALITY Hot-Pixel/NR missing in KavyaRtmpLiveActivity.java!")
    check("private void attachPressFeedback(final Button b)" in rtmp_java and "private void updateDockActiveStyles()" in rtmp_java and "final Button[] spBtns = new Button[speeds.length];" in rtmp_java and "float ry = (w > h) ? (122f * u) : (148f * u);" in ovl_java, "REGRESSION [v104 #2]: Studio button press/active highlights, distinct teleprompter speeds or visible upper-right Daad badge missing!")
    check('if (key === "__bgmusic__") {' in j09 and "ssState.recLocalVoiceAnalyser = lvAn;" in j09 and "ssState.recSidechainInt = setInterval(" in j09, "REGRESSION [v104 #3]: Swar-Sabha isolated music bypass + 60ms voice-priority sidechain ducking missing in 09-swarsabha!")
    check(CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v104 #4]: Worker v1-0-67 or epoch 1801400000104 missing!")


    # 78. v105 Deep-Audit Zero-Double-Attenuation, 4K Zero-Stall ISP & Live Drawer Sync Invariants (2 checks -> 478 total!)
    check("var targetRms = (voiceActive ? 0.011 : 0.036) * volScale;" in j09 and "if (ssState.recSidechainInt) { clearInterval(ssState.recSidechainInt); ssState.recSidechainInt = null; }\n    ssState.recLocalVoiceAnalyser = null;" in j09, "REGRESSION [v105 #1]: Swar-Sabha post-captureStream trim calibration or leaveSwarSabhaRoom sidechain cleanup missing!")
    check(("int camResTier = calcCameraResTier(camW, camH);" in rtmp_java or "boolean isUltra4kCam = ((long) camW * camH > 2500000L);" in rtmp_java) and "updateDockActiveStyles();\n        }));" in rtmp_java and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v105 #2]: 4K zero-stall ISP guard, audioMixer dock sync, Worker v1-0-68 or epoch 1801400000105 missing!")


    # 79. v106 Swar-Sabha 150s Ghost-Speaker Auto-Sweep + Conference Audio/Video Call Recorder Invariants (4 checks -> 482 total!)
    check("var maxAgeMs = isNonHostSpk ? (pd.onPhoneCall ? 1200000 : 300000) : 10800000;" in j09 and "var spMaxAgeR = (spObj.role === \"host\") ? 10800000 : (spObj.onPhoneCall ? 1200000 : 300000);" in j09, "REGRESSION [v106/v183 #1]: Balanced 5m/20m dead-speaker TTL missing in 09-swarsabha!")
    check("if (_sweptGhost) renderSwarSabhaRoom();" in j09, "REGRESSION [v106 #2]: Periodic dead-speaker auto-sweep missing in 09-swarsabha!")
    check('id=\\"kc-btn-callrec\\"' in j01 and "window.kcToggleConferenceCallRecording = function()" in j12 and "if (callRecState.active) kcStopConferenceCallRecording(true);" in j12, "REGRESSION [v106 #3]: Conference Audio/Video Call Recorder button or auto-save hook missing!")
    check(CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v106 #4]: Worker v1-0-69 or epoch 1801400000106 missing!")


    # 80. v107 Ideal GSM Phone-Call Resilience + Verified Conference Call Recorder Invariants (6 checks -> 488 total!)
    play_ma = read("native-src/android/java/BaseMainActivity.java") + "\n" + (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/play/MainActivity.java"))
    cfg_py = read("scripts/configure-android-project.py") + "\n" + (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/direct/MainActivity.java"))
    check("#kc-call-video-grid video" in j12 and "#kc-call-stage-grid" not in j12 and "window.localMediaStream" in j12 and "cs.callType" in j12, "REGRESSION [v107 #1]: Conference Call Recorder DOM ID (#kc-call-video-grid), localMediaStream or callType fix missing in 12-rtc!")
    check("KCAndroidMedia.beginVideoSave" in j12 and "window.kcFinalizeWebmBlob(rawBlob, durMs)" in j12 and "window.kcFinalizeWebmBlob = kcFinalizeWebmBlob;" in j09, "REGRESSION [v107 #2]: Conference Call chunked video save or WebM audio finalizer missing!")
    check("kcAudioFocusListener" in play_ma and "kcNotifyWebGsmCallState" in play_ma and "setOnAudioFocusChangeListener(kcAudioFocusListener)" in play_ma, "REGRESSION [v107 #3]: Native Play MainActivity GSM AudioFocus listener missing!")
    check("kcAudioFocusListener" in cfg_py and "kcNotifyWebGsmCallState" in cfg_py, "REGRESSION [v107 #4]: Native Direct APK AudioFocus listener missing in configure-android-project.py!")
    check("window.kcOnNativePhoneCallState = function(onPhoneCall)" in j09 and "📞 कॉल पर" in j09 and "gp.onPhoneCall ? 1200000 : 300000" in j09, "REGRESSION [v107/v183 #5]: Swar-Sabha GSM call auto-mute, '📞 कॉल पर' badge or 20-min call grace window missing!")
    check(CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v107 #6]: Worker v1-0-70 or epoch 1801400000107 missing!")


    # 81. v108 Certified Audit Fixes: beginVideoSave OK:-strip, live mute-gain sync, #local-rtc-video echo guard & onPhoneCall diff (2 checks -> 490 total!)
    check('var h = hRaw.slice(3);' in j12 and 'callRecState.sources[key].gain.gain.value = gainVal;' in j12, "REGRESSION [v108 #1]: beginVideoSave OK:-strip or live mute gain sync missing in 12-rtc!")
    check("audio[id^='remote-rtc-audio-']" in j09 and '!!curP.onPhoneCall !== !!spObj.onPhoneCall' in j09 and '!!cur.onPhoneCall !== !!sp.onPhoneCall' in j09 and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v108 #2]: #local-rtc-video echo guard, onPhoneCall diff sync, Worker v1-0-71 or epoch 1801400000108 missing!")


    # 82. v109 Bulletproof Comma-Immune Base64, 256KB Binary-Slice Conference Video Saver & 2-Track WebM Finalizer (4 checks -> 494 total!)
    check("function kcExtractCleanBase64(dUrl)" in j12 and 'var chunkBytes = 256 * 1024;' in j12 and 'var cIdx = dUrl.indexOf(",");' not in j12 and "var drawVidCover = function(" in j12, "REGRESSION [v109 #1]: Comma-immune base64 extractor, 256KB binary-slice saver or drawVidCover missing in 12-rtc!")
    check('var isWebmRec = (String(mime || "").toLowerCase().indexOf("webm") !== -1);' in j12 and "var cueTrackNo = 1;" in j09, "REGRESSION [v109 #2]: Conference video WebM finalization or 2-track CueTrack detection missing!")
    check('raw.indexOf(";base64,")' in play_ma and 'raw.indexOf(";base64,")' in cfg_py and 'dataUrl.indexOf(";base64,")' in j09 and 'r.indexOf(";base64,")' in j02 and 'sD.indexOf(";base64,")' in j01, "REGRESSION [v109 #3]: Codebase-wide ;base64, comma-safe extraction missing in Java or JS!")
    check("data:video/webm;codecs=vp8,opus;base64," in read("scripts/kc-behavioral-verifier.mjs") and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v109 #4]: Behavioral verifier codecs-comma test, Worker v1-0-72 or epoch 1801400000109 missing!")


    # 83. v110 Conference MP4-First Priority, 1Hz Silent Audio Anchor, GPU Track Cleanup & Video-Safe WebM Finalizer (2 checks -> 496 total!)
    check('"video/mp4;codecs=avc1.42E01E,mp4a.40.2"' in j12 and "callRecState.anchorOsc = aOsc;" in j12 and "callRecState.vTrack.stop()" in j12 and "mr.onerror = function()" in j12, "REGRESSION [v110 #1]: Conference MP4-first priority, 1Hz silent anchor, vTrack cleanup or mr.onerror guard missing in 12-rtc!")
    check("u8[_ecHit + 4 + _ecV.len] === 0xbb" in j09 and "(u8[bp] === 0xa3 || u8[bp] === 0xa0)" in j09 and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v110 #2]: Video-safe existingCues CuePoint verification, BlockGroup duration scan, Worker v1-0-73 or epoch 1801400000110 missing!")


    # 84. v111 Gold Final Forensic Polish: Post-GSM Mic Re-Wire, Strict Active-GSM Audio Silence, Back-Cam/ScreenShare Non-Mirror & Clean Handler Teardown (4 checks -> 500 total!)
    check('addClonedTrackToRecBus("__local__", raw);' in j09 and "if (!ssState.speakerAudioMuted && !ssState.onPhoneCall)" in j09 and "if (amSpkH && !ssState.onPhoneCall && !ssState.acquiringMic" in j09 and "if (!ssState.onPhoneCall) window.ssUnlockAllRemoteAudio();" in j09, "REGRESSION [v111 #1]: Post-GSM mic recBus re-wire or active-GSM audio/mic silence guards missing in 09-swarsabha!")
    check("document.querySelectorAll(\"audio[id^='remote-rtc-audio-']\")" in j09, "REGRESSION [v111 #2]: Conference GSM handler must target remote-rtc-audio-* elements strictly!")
    check('vEl.classList.contains("mirror-cam")' in j12, "REGRESSION [v111 #3]: Conference video recorder mirror-cam guard (prevents backwards Back-Cam/ScreenShare) missing in 12-rtc!")
    check("uiHandler.removeCallbacksAndMessages(null);" in rtmp_java and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v111 #4]: uiHandler full teardown, Worker v1-0-74 or epoch 1801400000111 missing!")


    # 85. v112 Conference Lip-Sync Lock (Interactive AudioContext + captureStream(0)/requestFrame) + Swar-Sabha Vocal Clarity & Anti-AEC RMS Auto-Leveler (4 checks -> 504 total!)
    check('new AC({ latencyHint: "interactive" })' in j12 and "cv.captureStream(0)" in j12 and "pushTrackRef.requestFrame()" in j12 and "desynchronized: true" in j12, "REGRESSION [v112 #1]: Conference Call low-latency interactive AudioContext or captureStream(0)/requestFrame lip-sync lock missing in 12-rtc!")
    check("ssState.recBgMusicAnalyser = bgAn;" in j09 and "bgPocket.gain.value = -6.5;" in j09 and "vPres.gain.value = 2.5;" in j09, "REGRESSION [v112 #2]: Swar-Sabha Vocal Clarity EQ, Vocal-Pocket EQ or recBgMusicAnalyser missing in 09-swarsabha!")
    check("var bareUnmutedSpk = !!(amSpkSc && !ssState.muted && !ssIsHeadsetActiveNow() && !ssState.useEarpiece);" in j09 and "voiceActive ? 0.012" in j09 and "var tgtG = voiceActive ? 0.68 : 0.65;" not in j09, "REGRESSION [v112 #3]: Anti-AEC bare loudspeaker whisper cap or RMS auto-leveler missing (or broken 0.68 gain returned) in 09-swarsabha!")
    check(CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v112 #4]: Worker v1-0-75 or epoch 1801400000112 missing!")


    # 86. v113 Final Master Stability: Sidechain Ownership Guard, Async Recorder Teardown & Web Studio WebM Finalizer (4 checks -> 508 total!)
    check("if (ssState.recSidechainInt) return;" in j09 and "if (ssState.recGains && ssState.recGains.__bgmusic__ && !ssState.recSidechainInt)" in j09, "REGRESSION [v113 #1]: Sidechain volume-ownership guard missing in ssApplyDynamicRoomMusicVolume!")
    check("}).catch(function() {\n        if (callRecState.epoch !== myRecEpoch) return;\n        callRecState.active = false;" in j12, "REGRESSION [v113 #2]: Async MediaRecorder start error teardown missing in 12-rtc!")
    check("window.kcFinalizeWebmBlob(blob, Math.max(1000, durSec * 1000))" in j02, "REGRESSION [v113 #3]: Web Studio fallback WebM finalizer missing in 02-studio-pro.js!")
    check(CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v113 #4]: Worker v1-0-76 or epoch 1801400000113 missing!")


    # 87. v114 Multi-Party Conference Gold Fixes: True-GSM AudioFocus Guard, Fixed expectVideo Recovery, Camera-First Join Order, All-Tile Avatar+Video Recording & Stage Poem Search (6 checks -> 514 total!)
    check("isRealCellularCall = (mNow == AudioManager.MODE_IN_CALL || mNow == AudioManager.MODE_RINGTONE);" in play_ma and "if (isRealCellularCall && !kcGsmCallInterrupted)" in play_ma, "REGRESSION [v114 #1]: Play MainActivity AudioFocus true-GSM-call guard missing (would falsely mute mic on notifications/AudioContext)!")
    check("isRealCellularCall = (mNow == AudioManager.MODE_IN_CALL || mNow == AudioManager.MODE_RINGTONE);" in cfg_py, "REGRESSION [v114 #2]: Direct APK AudioFocus true-GSM-call guard missing in configure-android-project.py!")
    check("var activeCallKind = String((cs.activeCallSession && cs.activeCallSession.type) || cs.callType || \"\").toLowerCase();" in j12 and "cs.type === \"video\"" not in j12, "REGRESSION [v114 #3]: Dead cs.type video recovery bug returned in 12-rtc-calling-screenshare.js!")
    check("var drawTileSlot = function(tileEl, dx, dy, dw, dh, denseGrid)" in j12 and 'document.querySelectorAll("#kc-call-video-grid .kc-video-tile")' in j12, "REGRESSION [v114 #4]: All-participant (video + audio-avatar) conference recording renderer missing in 12-rtc!")
    check("// [v114 STRICT CAMERA-FIRST JOIN ORDER]" in j01 and "window.kcFilterCallStagePoemsInPlace = function(qStr)" in j01 and 't.readyState === "live" && !t.muted' in j01, "REGRESSION [v114 #5]: Camera-first join order, conference stage poem search or unmuted remote audio live check missing in 01-core!")
    check("max-width: 39%;" in read("www/css/02-social-rtc-swarsabha.css") and CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v114 #6]: Tile badge CSS spacing, Worker v1-0-77 or epoch 1801400000114 missing!")


    # 88. v115 10-Member Conference Perfection: sigQueue Deadlock Fix, Zero-Taint CORS Avatar Cache, 1-12 Tile Dynamic Recording Grid, Multi-Speaker Compressor & Instant Unmute (6 checks -> 520 total!)
    check("await kcSendPairOffer(roomId, peerEm, true, false);" not in j01 and "// [v115 CRITICAL DEADLOCK FIX]" in j01, "REGRESSION [v115 #1]: Fatal Promise self-deadlock on mObj.sigQueue returned in 01-core-app.js!")
    check("window.kcRequestOrSendPairOffer(chaupalSocialState.activeCallSession.roomId, peerEm, false, false);" in j01 and "window.kcSyncCallRecMuteNow()" in j01 and "hasLiveAudM" in j01 and "hasLiveVidM" in j01, "REGRESSION [v115 #2]: Zero-drop in-place renegotiation, instant rec mute sync or dead mic/cam recovery missing in 01-core-app.js!")
    check("var kcGetSafeCorsAvatar = function(rawUrl)" in j12 and "px.getImageData(0, 0, 1, 1);" in j12, "REGRESSION [v115 #3]: Zero-taint CORS-safe avatar cache missing in 12-rtc (would taint captureStream canvas)!")
    check('.slice(0, 12);' in j12 and "var cols = (cnt <= 6) ? 2 : 3;" in j12, "REGRESSION [v115 #4]: 1-to-12 participant dynamic conference recording grid missing in 12-rtc!")
    check("else if (peerCount >= 7)" in j12 and "scaleResolutionDownBy = scaleDown" in j12 and "recComp = ctx.createDynamicsCompressor();" in j12, "REGRESSION [v115 #5]: 7-10+ member mesh bitrate/resolution scaler or multi-speaker recording compressor missing in 12-rtc!")
    check(CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v115 #6]: Worker v1-0-78 or epoch 1801400000115 missing!")


    # 89. v116 Verified Final Hardening: Solo BG-Music Preservation, Safe setParameters Fallback, Departed-Peer Audio Prune, Recorder Epoch Guard, Duplicate-Offer Guard & 250ms GSM Mode Re-Check (6 checks -> 526 total!)
    check("var hasBgRecBus = !!(ssState.recSources && ssState.recSources.__bgmusic__);" in j09 and "!hasBgRecBus)" in j09, "REGRESSION [v116 #1]: Solo Swar-Sabha BG-music direct-fallback guard missing in 09-swarsabha!")
    check("var pSafe = sender.getParameters();" in j12 and "sender.setParameters(pSafe).catch(function() {});" in j12, "REGRESSION [v116 #2]: Safe setParameters() bitrate/fps retry fallback missing in 12-rtc!")
    check('if (sk.indexOf("rem_") === 0 && !activeRemKeys[sk])' in j12 and "callRecState.epoch !== myRecEpoch" in j12, "REGRESSION [v116 #3]: Departed-peer audio node pruning or recorder epoch race guard missing in 12-rtc!")
    check("!_mRef.offerInFlight && (_mRef.appliedOfferId || _mRef.appliedAnswerForId)" in j01 and "var isNarrowMob = (typeof window.innerWidth === \"number\" && window.innerWidth < 600);" in j01, "REGRESSION [v116 #4]: Duplicate-offer offerInFlight guard or 2-col mobile 10-member grid missing in 01-core!")
    check("}, 250L);" in play_ma and "}, 250L);" in cfg_py, "REGRESSION [v116 #5]: 250ms true-GSM-call AudioFocus mode re-check missing in Play or Direct MainActivity!")
    check(CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v116 #6]: Worker v1-0-79 or epoch 1801400000116 missing!")


    # 90. v117 Swar-Sabha Single-Source-of-Truth, Non-Vanishing Stage Heartbeat, SFU Audio Self-Healer & Atomic Demote (6 checks -> 532 total!)
    check('if (_isListenerEng && jS.stageSpeakers && typeof jS.stageSpeakers === "object")' in j09 and "if (spId === ssState.myPeerId) return;" in j09 and "var effMutedSp = (sp.peerId === ssState.myPeerId) ? !!ssState.muted : !!sp.muted;" in j09, "REGRESSION [v117 #1]: Speaker-Engine Edge-KV isolation or self-muted truth guard missing in 09-swarsabha!")
    check('stgHbPatch["stageSpeakers." + ssState.myPeerId + ".lastSeen"] = hbNow;' in j09 and "if (hasSubSw || hasStmSw) return;" in j09, "REGRESSION [v117 #2]: stageSpeakers 45s lastSeen heartbeat or active-SFU-sub ghost-sweep protection missing in 09-swarsabha!")
    check("// 2C. [v117 SFU AUDIO SELF-HEALER]" in j09 and "if (unass.length === 1) rpid = unass[0];" in j09, "REGRESSION [v117 #3]: Live SFU audio track self-healer or strict pc.ontrack fallback missing in 09-swarsabha!")
    check("// [v117 INSTANT ATOMIC ROLE TRANSITION]" in j09 and "ssState._explicitListenerIds[targetPeerId] = true;" in j09 and "String(a.peerId || \"\").localeCompare(String(b.peerId || \"\"))" in j09, "REGRESSION [v117 #4]: Atomic instant demote/promote or deterministic speaker tile sort missing in 09-swarsabha!")
    check("ignoredStaleTombstone: true" in wrk and "kcIsSpeakerTombstoned(roomId, peerId, Number((rec && rec.lastSeen) || 0))" in wrk, "REGRESSION [v117 #5]: Worker stale demoted-speaker tombstone guard missing in worker.js!")
    check(CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v117 #6]: Worker v1-0-80 or epoch 1801400000117 missing!")


    # 91. v118 X-Spaces Swar-Sabha Architectural Perfection: Clock-Skew-Immune Liveness, Fault-Isolated 12-Speaker SFU Pull, Zero-Bounce Strict Role Ownership, Zero-Churn Touch-Safe Buttons & Full Post-GSM Audio Pool Rebuild (6 checks -> 538 total!)
    check("function ssIsPeerTrulyStale(pid, remoteLastSeen, maxAgeMs)" in j09 and 'fetch(ssGetWorkerBaseUrl() + "/sfu/status"' in j09, "REGRESSION [v118 #1]: Clock-skew-immune peer liveness tracker or Host server-clock sync missing in 09-swarsabha!")
    check("var pullListSafely = function(listItems, allowSplit)" in j09 and "if (allowSplit && listItems.length > 1)" in j09, "REGRESSION [v118 #2]: Fault-isolated 12-speaker SFU batch-with-1-by-1-fallback pulling missing in 09-swarsabha!")
    check("// [v118 STRICT ROLE OWNERSHIP]" in j09 and "// [v118 INSTANT STAGE SYNC ACROSS ALL PHONES]" in j09, "REGRESSION [v118 #3]: Strict role ownership (no heartbeat role overwrite) or instant stageSpeakers promotion sync missing in 09-swarsabha!")
    check('el.getAttribute("data-kc-sem-sig") === sigH' in j09 and "ssState._touchActiveUntil" in j09 and 'document.querySelectorAll("#ss-action-sheet-ov")' in j09, "REGRESSION [v118 #4]: Semantic-hash zero-churn DOM diff, touch-active render deferral or multi-overlay sheet cleanup missing in 09-swarsabha!")
    check("var recoverRemoteAudioAfterGsm = function()" in j09 and "setTimeout(recoverRemoteAudioAfterGsm, 260);" in j09 and "}, 450L);" in play_ma and "checkResumeGsmEnd" in play_ma and "checkResumeGsmEnd" in cfg_py, "REGRESSION [v118 #5]: Full post-GSM remote <audio> pool rebuild (+260ms/+950ms) or native +450ms/+650ms/+1500ms Telecom HAL handoff retry missing!")
    check(CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v118 #6]: Worker v1-0-81 or epoch 1801400000118 missing!")


    # 92. v119 X-Spaces Pro: Admin+Host Global Mute All, Zero-Accidental Auto-Mute Floor, 12-Speaker Simultaneous Zero-Clipping Headroom & 1,000-Listener Join Write Optimization (6 checks -> 544 total!)
    check("function ssCanMuteRoom(room, me)" in j09 and "muteAllByAdmin: isAdmAll" in j09 and "🔇 सबको मौन (एडमिन)" in j09, "REGRESSION [v119 #1]: Admin global Mute-All / Mute-Speaker authority missing in 09-swarsabha!")
    check("ssState.joinedAtServerMs = ssServerNow();" in j09 and "_rMaFresh" in j09 and "_eMaFresh" in j09 and "fmAfterJoin" in j09, "REGRESSION [v119 #2]: Zero-accidental auto-mute joinedAtServerMs guard missing in 09-swarsabha!")
    check("var rawTgt = (actRem >= 9) ? 0.62" in j09 and "ssState._activeRemoteSpeakingCount = remSpkCntV;" in j09, "REGRESSION [v119 #3]: 12-speaker simultaneous zero-clipping headroom missing in 09-swarsabha!")
    check("var _needRejoinConfirm = isInitialSpeaker" in j09, "REGRESSION [v119 #4]: 1,000-listener join write optimization missing in 09-swarsabha!")
    check('"muteAllBy", "muteAllByAdmin"' in wrk and "muteAllByAdmin: Boolean(d.muteAllByAdmin)" in wrk, "REGRESSION [v119 #5]: Worker muteAllBy/muteAllByAdmin Edge sync missing!")
    check(CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v119 #6]: Worker v1-0-82 or epoch 1801400000119 missing!")


    # 93. v120 Play Store Frozen Final: Clock-Invariant Mute Floor, Smooth 12-Speaker Headroom Glide & Instant Invite SFU Publish (4 checks -> 548 total!)
    check("// [v120 CLOCK-INVARIANT FLOOR]" in j09 and "if (ssState.joinedAtServerMs) ssState.joinedAtServerMs += deltaOff;" in j09, "REGRESSION [v120 #1]: Clock-offset delta adjustment for joinedAtServerMs/lastMuteAllAt missing in 09-swarsabha!")
    check("ssState._smoothedRemoteVol = Math.max(0.55, Math.min(1.0, nextSm));" in j09 and "ssState._lastLocalUnmuteAt = 0;" in j09, "REGRESSION [v120 #2]: Smooth 12-speaker headroom glide or clean join state reset missing in 09-swarsabha!")
    check('syncWebRTCPeers();\n      if (ssState.sfuActive) ssSyncSfuTracks();\n      renderSwarSabhaRoom();\n      ssToast("🎙️ आप मंच पर जुड़ गए हैं' in j09, "REGRESSION [v120 #3]: Instant SFU publish on ssAcceptStageInvite missing in 09-swarsabha!")
    check(CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v120 #4]: Worker v1-0-83 or epoch 1801400000120 missing!")


    # 94. v122 Master Zero-Cost Scalable Architecture (12 checks -> 560 total!)
    check("async function handleFcmRegisterKv" in wrk and "7 * 86400000" in wrk and 'path==="/fcm/register"' in wrk, "REGRESSION [v122 #1]: 7-day deduped Cloudflare KV FCM token cache missing in worker.js!")
    check("async function handleSfuRoomListenerPing" in wrk and "kcGetEdgeListenersPreview" in wrk and 'path==="/sfu/room/listener"' in wrk, "REGRESSION [v122 #2]: Named Edge listener RAM registry missing in worker.js!")
    check("if (!isHeartbeatOnly) {" in wrk and "if (!isHeartbeatOnly) try {" in wrk, "REGRESSION [v122 #3]: Worker speaker heartbeat ZERO-KV + ZERO-Firestore skip shield missing!")
    check("// [v122 MASTER ARCH — ZERO-FIRESTORE-READ EDGE LOBBY]" in j09 and "heartbeatOnly: true" in j09 and "SS_SPEAKER_STALE_MS = 300000" in j09 and "SS_PHONE_CALL_STALE_MS = 1200000" in j09 and "240000" not in j09, "REGRESSION [v122/v183]: Swar-Sabha Edge lobby, 90s Edge RAM ping, or balanced 5m/20m stale thresholds missing!")
    check('roomsCol.where("status", "==", "ringing")' in j01 and 'roomsCol.where("memberEmails", "array-contains", me)' in j01 and "var mergedMap = Object.assign({}, _ringDocsMap, _mineDocsMap);" in j01, "REGRESSION [v122 #5]: Dual-scoped backward-compatible listenForIncomingCalls missing in 01-core!")
    check("if (!cs || !cs.roomId || !cs.isCaller) return;" in j01 and "}, 300000);" in j01, "REGRESSION [v122 #6]: 300s caller-only conference heartbeat missing in 01-core!")
    check("setTimeout(flushNow, (m.outCandSeq || 0) === 0 ? 180 : 450);" in j01, "REGRESSION [v122 #7]: Conference ICE candidate batching missing in 01-core!")
    check('kcOneShotCollection("social_permissions", "socialPermissions", "updatedAt", 60);' in j01 and '[v201 SCOPED DM & GROUP SYNC]' in j01, "REGRESSION [v122 #8]: Social tab quota shield with preserved social_permissions missing!")
    check("Number(meta._vidKickCount || 0) < 3" in j12 and "> 25000)" in j12, "REGRESSION [v122 #9]: Video-freeze ICE restart anti-storm cap (25s / max 3) missing in 12-rtc!")
    check("(now - lastHitTs) < 1800000" in read("www/js/10-telemetry-ranking-shelves.js") and "window.__KC_SYSTEM_HEALTH__" in read("www/js/00-boot-guards-helpers.js") and "kcReportCloudHealth" in read("www/js/00-boot-guards-helpers.js"), "REGRESSION [v122 #10]: 30-min visit throttle or Live System Health tracker missing!")
    check('kc_kv_fcm_sig_v1' in read("www/js/11-auth-ota-admin-back.js") and '"/fcm/register"' in read("www/js/11-auth-ota-admin-back.js"), "REGRESSION [v122 #11]: Change-only Cloudflare KV FCM token registration missing in 11-auth!")
    check(CUR_SVC in wrk and CUR_EPOCH_TOK in idx and 'KavyaChaupal-v${{ steps.meta.outputs.app_ver }}-PlayStore-AAB' in read(".github/workflows/build-apk.yml"), "REGRESSION [v122 #12]: Worker, epoch or dynamic versioned PlayStore-AAB artifact missing!")


    # 95. v123 Ideal Master — Poet Full Sovereignty + Strict Admin Isolation + Swar-Sabha/Call Perfection (8 checks -> 568 total!)
    check("async function handleMemberDeleteOwnPoem" in wrk and "async function kcPruneDeletedIdFromKvBackup" in wrk and 'path==="/member/delete-own-poem"' in wrk, "REGRESSION [v123 #1]: Poet own-poem delete Worker endpoint or KV backup pruning missing!")
    check("if (b.listenerOnly === true)" in wrk and "kcVerifyPoetDocOwnership" in wrk, "REGRESSION [v123 #2]: Zero-write listenerOnly leave beacon or linkedEmail ownership verifier missing in worker.js!")
    check("window.kcIsPoemOwnedByCurrentUser = function(pm)" in j01 and "function deleteMyOwnPoem(poemId)" in j01 and "function deleteMyPendingPoem(pendId)" in j01 and '"/member/delete-own-poem"' in j01, "REGRESSION [v123 #3]: Poet own published/pending delete controls missing in 01-core!")
    check(j01.count('if (!window.kcIsUserVerifiedAdmin()) { showToast("यह अधिकार केवल एडमिन मण्डल को है 🔒"); return; }') >= 12, "REGRESSION [v123 #4]: Internal Admin guards missing on one or more Admin functions in 01-core!")
    check("if (_kcOutgoingRingTimeout) { clearTimeout(_kcOutgoingRingTimeout); _kcOutgoingRingTimeout = null; }" in j01 and "payload.memberEmails = firebase.firestore.FieldValue.arrayUnion(me);" in j01, "REGRESSION [v123 #5]: Call connect timeout clear or rejoin memberEmails arrayUnion missing in 01-core!")
    check("window.kcIsPoemOwnedByCurrentUser(existingPubPoem)" in j04 and "kcPersistUploadedCoverToWorkerKv(id, pickedPubCov, item)" in j04, "REGRESSION [v123 #6]: Active submitPublicPoem ownership guard or KV cover fallback missing in 04-chhand!")
    check("✒️ आपकी रचना (कवि अधिकार):" in read("www/js/08-covers-neuroai-reader.js") and "deleteMyOwnPoem(dec(" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v123 #7]: Poet own-poem Edit/Delete strip missing in 08-covers Reader!")
    check("var _keepStageMuted =" in j09 and "var _meRh = ssGetMyIdentity();" in j09 and "listenerOnly: !_wasStageLeaving" in j09, "REGRESSION [v123 #8]: Swar-Sabha Co-Host<->Speaker mute preservation, 1000-listener hand identity, or 0-write listener leave missing in 09-swarsabha!")


    # 96. v124 Adversarial Audit Polish (2 checks -> 570 total!)
    check("if (_canShowStrip) kcRefreshReaderAdminStrip(p.id);" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v124 #1]: Reader Poet-own-poem Edit/Delete strip invocation missing in 08-covers!")
    check("if (typeof window.kcIsPoemOwnedByCurrentUser === \"function\" && window.kcIsPoemOwnedByCurrentUser(p)) return true;" in j01 and "if (!window.kcIsPoemOwnedByCurrentUser(pm) && !window.kcIsUserVerifiedAdmin())" in j01, "REGRESSION [v124 #2]: Unified linkedEmails ownership check missing in renderMyCorner/editMyPendingPoem!")


    # 97. v125 Clean Modular v2.0 Architecture + Executable Runtime State-Machine Simulator (10 checks -> 580 total!)
    check(not os.path.exists(os.path.join(ROOT, "www/js/01-core-app.js")) and not os.path.exists(os.path.join(ROOT, "www/js/09-swarsabha-and-engagement.js")), "REGRESSION [v125 #1]: Legacy monolithic 01-core-app.js or 09-swarsabha-and-engagement.js still present!")
    check(len(j01a) > 80000 and len(j01b) > 150000 and len(j01c) > 150000 and len(j01d) > 200000, "REGRESSION [v125 #2]: One or more split 01a..01d core domain modules missing or truncated!")
    check(len(j09a) > 15000 and len(j09b) > 50000 and len(j09c) > 50000 and len(j09d) > 120000 and len(j09e) > 20000 and len(j09f) > 12000, "REGRESSION [v125 #3]: One or more split 09a..09f Swar-Sabha/engagement modules missing or truncated!")
    check("function initFirebaseSync" in j01a and "function renderMyCorner" in j01b and "function listenForIncomingCalls" in j01c and "function deleteMyOwnPoem" in j01d, "REGRESSION [v125 #4]: Domain responsibility boundary check failed in 01a..01d!")
    check("function kcFinalizeWebmBlob" in j09b and "function ssInitSfuSession" in j09c and "window.ssSetParticipantRole" in j09d and "window.renderSwarSabhaRoom = renderSwarSabhaRoom;" in j09e and "window.renderSwarSabhaLobby = renderSwarSabhaLobby;" in j09e, "REGRESSION [v125 #5]: Domain boundary or live i18n export missing in 09b..09e!")
    check("if (window.__KC_SWARSABHA_PRO_V2400__) return;" not in j09b, "REGRESSION [v125 #6]: Illegal top-level return left inside 09b-swarsabha-state-recorder.js!")
    check('www/js/01b-core-literature-corner.js' in read("scripts/prepare-play-aab.py") and 'www/js/01b-core-literature-corner.js' in read(".github/workflows/build-apk.yml"), "REGRESSION [v125 #7]: Play sanitizer or build-apk.yml restore path not updated to 01b-core-literature-corner.js!")
    check('node scripts/kc-runtime-simulator.mjs' in read(".github/workflows/build-apk.yml") and "runSuiteA_SwarSabha" in read("scripts/kc-runtime-simulator.mjs") and "runSuiteD_Worker" in read("scripts/kc-runtime-simulator.mjs"), "REGRESSION [v125 #8]: Executable Runtime State-Machine Simulator missing or not wired into CI Step 6C!")
    check('id=\\"f-set-pin\\" type=\\"password\\"' in j01d and "[v165 SERVER-SIDE PIN VERIFY]" in j01d, "REGRESSION [v125/v165 #9]: Masked Admin PIN input or server-side PIN verification missing in 01d!")
    check(CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v125 #10]: Worker v1-0-88 or epoch 1801400000125 missing!")


    check("class MockRTCPeerConnection" in read("scripts/kc-runtime-simulator.mjs") and "cancelAnimationFrame" in read("scripts/kc-runtime-simulator.mjs"), "REGRESSION [v126 #1]: RTCPeerConnection/rAF mocks missing in kc-runtime-simulator.mjs!")


    # 98. v127 Zero-Boot-Leak Final Audit (5 checks -> 586 total!)
    check("// [v127 ZERO-BOOT-READ SHIELD]" in read("www/js/10-telemetry-ranking-shelves.js") and "if (_isAdmTel && typeof window.kcLoadAdminTelemetryLogsNow" in read("www/js/10-telemetry-ranking-shelves.js"), "REGRESSION [v127 #1]: 186-read boot telemetry bomb returned in 10-telemetry!")
    check("kc_fs_fcm_saved_v1" in read("www/js/11-auth-ota-admin-back.js") and "if (_skipFsFcmWrite) return;" in read("www/js/11-auth-ota-admin-back.js"), "REGRESSION [v127 #2]: 7-day persistent FCM Firestore write dedupe missing in 11-auth!")
    check("// [v127 ZERO-REBUILD-STORM]" in j01a and "if ((!edgeLoadedOk || !hasAnyPoemsNow) && state.currentUser" in j01a, "REGRESSION [v127 #3]: Boot personal-poem query guard or extraCols KV-wipe guard missing in 01a!")
    check("// [v127 ZERO-SCROLL-BURN]" in j01b and "_dayImpW >= 2" in j01b and "480000" in j01b, "REGRESSION [v127 #4]: 2/day passive scroll cap or 8-min presence cooldown missing in 01b!")
    check("// [v158 UNIFIED LISTENER BROADCAST]" in j09d and "const realServerTs = realNow - 300000;" in read("scripts/kc-runtime-simulator.mjs"), "REGRESSION [v127/v158 #5]: Host unified KV+Firestore listener broadcast or Suite A3 simulator missing!")


    # 99. v128 Complete Sealed Zero-Leak Lock (7 global invariant checks -> 593 total!)
    check("const needFsLobbyQuery = force || !(env && env.KC_BHAV_KV);" in wrk and "1800000) return _aiCfgCache.cfg;" in wrk, "REGRESSION [v128 #1]: KV-first zero-Firestore-read lobby or 30-min AI cfg cache missing in worker.js!")
    check('var lobUrl = ssGetWorkerBaseUrl() + "/swarsabha/lobby" + (forceFresh === true ? "?fresh=1" : "");' in j09d and "listenerOnly: !_isStgPh" in j09d, "REGRESSION [v128 #2]: Cache-friendly ssRefreshLiveRoomsNow or listenerOnly pagehide beacon missing in 09d!")
    check("if (window.incomingCallsUnsub) return;" in read("www/js/11-auth-ota-admin-back.js") and '.where("status", "in", ["ringing", "connected"])' not in read("www/js/11-auth-ota-admin-back.js"), "REGRESSION [v128 #3]: checkRingingCallsNow redundant poll or connected-call scan returned in 11-auth!")
    check("setTimeout(syncCloudOfficialMusic, 1200);" not in read("www/js/02-studio-pro.js"), "REGRESSION [v128 #4]: Unconditional boot studio_music Firestore scan returned in 02-studio-pro.js!")
    check("// [v128 ZERO-NONADMIN-BACKFILL]" in j01b and "window.kcIsUserVerifiedAdmin()" in j01b, "REGRESSION [v128 #5]: Non-admin 45-write historical view backfill guard missing in 01b!")
    check("if (incomingCallsUnsub && _kcIncomingCallsBoundEmail === me) return;" in j01c, "REGRESSION [v128 #6]: listenForIncomingCalls 3x boot re-subscription dedupe missing in 01c!")
    check(not any('.where("status", "in", ["ringing", "connected"])' in read("www/js/" + os.path.basename(p)) for p in glob.glob(os.path.join(ROOT, "www/js/*.js"))), "REGRESSION [v128 #7]: Banned global connected-call Firestore query detected in www/js/!")


    # 100. v129 Absolute Zero-Leak Final Lock (4 checks -> 597 total!)
    check("// [v129 ZERO-LISTENER-SFU-WRITE]" in j09c and "if (_amSpkSfu && db)" in j09c and "if (clearFirestoreFields && _amSpkCl && db" in j09c, "REGRESSION [v129 #1]: Listener SFU Firestore write guard missing in 09c!")
    check("var _amSpkOn = (ssState.myRole === \"host\" || ssState.myRole === \"cohost\" || ssState.myRole === \"speaker\");" in j09d and "if (_amSpkOn && db && mPidOn)" in j09d, "REGRESSION [v129 #2]: Listener online-reconnect Firestore write guard missing in 09d!")
    check("// [v129 ZERO-VAULT-READ-BURN]" in read("www/js/08-covers-neuroai-reader.js") and "var pFs = kcFetchVaultFromFirestoreDirect" not in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v129 #3]: Worker-first zero-read Art Vault missing in 08-covers!")
    check("kc_web_fcm_saved_v1" in read("www/js/03-push-pdf-master.js") and "if (db && !_skipWebFcm)" in read("www/js/03-push-pdf-master.js"), "REGRESSION [v129 #4]: 7-day Web FCM dedupe missing in 03-push!")


    # 101. v130 Complete Passive-Browse Zero-Leak Lock (3 checks -> 600 total!)
    check("// [v130 ZERO-PASSIVE-FIRESTORE-READ]" in wrk and "if (!force && cacheOnly)" in wrk and "const kvDirectHit = await kcHasStoredArt(artKey, true);" in wrk, "REGRESSION [v130 #1]: Passive cacheOnly /bhav-art Firestore bypass missing in worker.js!")
    check('window._kcAiEnqueued[pid] = "miss";' in read("www/js/10-telemetry-ranking-shelves.js") and "delete window._kcAiEnqueued[pid]" not in read("www/js/10-telemetry-ranking-shelves.js"), "REGRESSION [v130 #2]: 12s /bhav-art cacheMiss retry loop returned in 10-telemetry!")
    check(CUR_SVC in wrk and CUR_EPOCH_TOK in idx, "REGRESSION [v130 #3]: Worker v1-0-93 or epoch 1801400000130 missing!")


    # 102. v131 Final Locked Audit Polish (4 checks -> 604 total!)
    check('localStorage.removeItem("kc_fs_fcm_saved_v1");' in j01d and 'localStorage.removeItem("kc_kv_fcm_sig_v1");' in j01d, "REGRESSION [v131 #1]: Logout FCM dedupe reset missing in 01d signOutAccount()!")
    check('HIT-FRESH-COOLDOWN' in wrk and 'if(_inf[part]){const sb=await _inf[part];' in wrk, "REGRESSION [v131 #2]: 30s ?fresh=1 cooldown or request coalescing missing in worker.js handleCatalog!")
    check('if (openRoomsUnsub) { try { openRoomsUnsub(); } catch (eOr) {} openRoomsUnsub = null; }' in read("www/js/02-studio-pro.js"), "REGRESSION [v131 #3]: Studio exit openRoomsUnsub cleanup missing in 02-studio-pro.js!")
    check('window.ssRefreshLiveRoomsNow(true);' in j09d, "REGRESSION [v131 #4]: Explicit Lobby Refresh forceFresh=true missing in 09d!")


    # 103. v132 Anti-Vanishing Stage Lock + 15s SFU Grace + All-OEM Mic Fallback (5 checks -> 609 total!)
    check("var SS_SPEAKER_STALE_MS = 300000;" in j09b and "var SS_PHONE_CALL_STALE_MS = 1200000;" in j09b and "function ssMarkPeerAliveNow(pid)" in j09b, "REGRESSION [v132/v183 #1]: Balanced 5m/20m stale thresholds or ssMarkPeerAliveNow() missing in 09b!")
    check("return navigator.mediaDevices.getUserMedia({ audio: true, video: false });" in j09b, "REGRESSION [v132 #2]: Universal 3rd-tier All-OEM mic fallback missing in 09b!")
    check("subscribedAt: Date.now()" in j09c and "if (subAgeMs < 15000) return;" in j09c, "REGRESSION [v132 #3]: 15s SFU subscription grace anti-thrash guard missing in 09c!")
    check("if (rd.peerId && typeof ssMarkPeerAliveNow === \"function\") ssMarkPeerAliveNow(rd.peerId);" in j09d and "ssMarkPeerAliveNow(md.peerId)" in j09d, "REGRESSION [v132 #4]: Daad/Chat peer liveness refresh missing in 09d!")
    check("Suite A7:" in read("scripts/kc-runtime-simulator.mjs") and "ssMarkPeerAliveNow(\"u_snehlata_test\")" in read("scripts/kc-runtime-simulator.mjs"), "REGRESSION [v132 #5]: Executable Suite A7 Anti-Vanishing test missing in kc-runtime-simulator.mjs!")


    # 104. v133 Natural Leave, App-Close & Instant Rejoin Lifecycle Lock (3 checks -> 612 total!)
    check("// [v133 NATURAL-LEAVE FIX]" in j09c and "if (hasLiveTrackE) { ssState._edgeMissCount[exId] = 0; return; }" not in j09c, "REGRESSION [v133 #1]: Listener-side ghost speaker deadlock (hasLiveTrackE) returned in 09c!")
    check("// [v133 NATURAL-REJOIN]: 12s tombstone" in wrk and "if ((Date.now() - remAt) > 12000)" in wrk, "REGRESSION [v133 #2]: 12s natural-rejoin tombstone missing in worker.js!")
    check('window.addEventListener("beforeunload", _kcSendSwarSabhaUnloadBeacon);' in j09d and "Suite A8:" in read("scripts/kc-runtime-simulator.mjs"), "REGRESSION [v133 #3]: beforeunload leave beacon or Suite A8 missing!")


    # 105. v134 Strict Natural Role Law — Zero Auto-Speaker Jump, Zero Auto-Demotion (3 checks -> 615 total!)
    check('var resolvedRole = isHost ? "host" : "listener";' in j09d and "// [v134 ZERO-STALE-AUTO-ESCALATION SHIELD]" in j09d and 'if (pd.role === "listener") pd.role = "cohost";' not in j09d, "REGRESSION [v134 #1]: Strict Listener-first rejoin law or Zero-Stale-Auto-Escalation Shield missing in 09d!")
    check("roleChangedAt: ssServerNow()" in j09d and "// [v134 CLEAN COHOST EXIT]" in j09d and "Suite A9:" in read("scripts/kc-runtime-simulator.mjs"), "REGRESSION [v134 #2]: roleChangedAt stamp, Co-Host leave cleanup, or Suite A9 missing!")
    check("hasCoRm" in wrk and 'cohostApprovedByHostPeerId: { stringValue: "" }' in wrk, "REGRESSION [v134 #3]: Worker leave beacon cohostPeerIds cleanup missing!")


    # 106. v135 X-Spaces True Minimize, Background Audio & Recents-Only Leave Lifecycle (5 checks -> 620 total!)
    check("public void onTaskRemoved(Intent rootIntent)" in read("native-src/android/java/KavyaOngoingCallService.java") and "dispatchSwarSabhaLeaveAsync()" in read("native-src/android/java/KavyaOngoingCallService.java"), "REGRESSION [v135 #1]: Native Android onTaskRemoved() Recents-only leave missing in KavyaOngoingCallService.java!")
    check("kcApplyAutoPipFlag(isVideo);" in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/play/MainActivity.java")) and "public void onStop()" in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/play/MainActivity.java")) and "public void moveAppToBackground()" in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/play/MainActivity.java")), "REGRESSION [v135 #2]: Video-only PiP, onStop() WebView keep-alive or moveAppToBackground missing in Play MainActivity.java!")
    check('kcApplyAutoPipFlag(isVideo);' in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/direct/MainActivity.java")) and 'public void onStop()' in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/direct/MainActivity.java")) and 'public void setSwarSabhaSession(' in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/direct/MainActivity.java")), "REGRESSION [v135 #3]: Direct APK MainActivity missing v135 onStop / Video-only PiP / setSwarSabhaSession!")
    check("// [v135 ZERO-DISCONNECT RE-EXPAND]" in j09d and "// [v135 X-SPACES TRUE-MINIMIZE SHIELD]" in j09d and "ssSyncNativeSessionMeta();" in j09d, "REGRESSION [v135 #4]: Same-room re-expand guard or native minimize pagehide shield missing in 09d!")
    check("// [v135 ZERO-ACCIDENTAL-KILL BACK SHIELD]" in read("www/js/11-auth-ota-admin-back.js") and "Suite A10:" in read("scripts/kc-runtime-simulator.mjs"), "REGRESSION [v135 #5]: Back-button live-session protection or Suite A10 missing!")


    # 107. v136 Zero-Poem-Loss Instant KV Upsert + Serialized Auto-AI-Cover + Pure MP3/M4A + Velvet Music Coordination (8 checks -> 628 total!)
    check("async function kcUpsertDocInKvBackup(" in wrk and "if(isAdm&&!kvPatchedCleanly&&(nowP-(_lastPurgeKvAt[p]||0))>15000)" in wrk, "REGRESSION [v136/v137 #1]: Zero-rebuild instant KV backup upsert missing in worker.js!")
    check("let _cfRatePauseUntil = 0;" in wrk and "if (/rate.?limit|429|too many requests/i.test(txt)) { _cfRatePauseUntil = Date.now() + 8000; return false; }" in wrk, "REGRESSION [v136 #2]: Transient AI rate-limit separation missing in worker.js kcCheckCfQuota!")
    check("window.kcHydrateRecentLocalSaves = function()" in j01a and "kc_recent_local_saves_v1" in j01a and 'window.kcPurgeEdgeCatalog(section, "", safeData);' in j01a, "REGRESSION [v136 #3]: 24-hr persistent recent local saves or upsertDoc purge missing in 01a!")
    check("// [v136 OWN-PROFILE COMPLETENESS]" in j01b and "// [v136 POET-EMAIL AUTO-LINK]" in j01d, "REGRESSION [v136 #4]: Own-profile completeness check or Admin poem ownerEmail auto-link missing!")
    check("window.kcQueueAutoBhavCoverForNewPoem = function(poemId)" in read("www/js/08-covers-neuroai-reader.js") and "window.kcQueueAutoBhavCoverForNewPoem(id)" in j04 and "window.kcQueueAutoBhavCoverForNewPoem(id)" in j01d, "REGRESSION [v136 #5]: Serialized auto AI Bhav-Chitra queue missing in 08/04/01d!")
    check('var cands = ["audio/mp4;codecs=mp4a.40.2", "audio/mp4"' in j09b and "function kcEncodeAudioBlobToMp3(blob)" in j09b and 'www/vendor/lame.min.js' in read(".github/workflows/build-apk.yml") and './vendor/lame.min.js' in idx, "REGRESSION [v136 #6]: Pure audio M4A priority or offline 128kbps MP3 encoder missing!")
    check("// [v136 EQUAL STUDIO CLARITY FOR EVERY POET]" in j09b and "if (ssState.anySpeakingNow) ssState._voiceSidechainHoldUntil" in j09b and "// [v136 VELVET LIVE MUSIC-POETRY COORDINATION]" in j09d, "REGRESSION [v136 #7]: Remote-speaker studio EQ or 750ms velvet music coordination missing!")
    check("Suite D5:" in read("scripts/kc-runtime-simulator.mjs") and "Suite D6:" in read("scripts/kc-runtime-simulator.mjs") and "Suite A11:" in read("scripts/kc-runtime-simulator.mjs"), "REGRESSION [v136 #8]: Executable Suites A11/D5/D6 missing in kc-runtime-simulator.mjs!")


    # 108. v137 Zero-Rebuild Audit Lock + Non-Blocking Async MP3 + Suite D6 Node-22 VM Fix (3 checks -> 631 total!)
    check("// [v137 ZERO-REBUILD-QUOTA-BURN]" in wrk and "// [v137 ZERO-REBUILD COVER SYNC]" in wrk and 'window.kcPurgeEdgeCatalog("poems", "", p);' in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v137 #1]: Zero-rebuild KV upsert/cover patch missing!")
    check("// [v137 ZERO-FREEZE ASYNC CHUNKED MP3]" in j09b and "setTimeout(stepEnc, 0);" in j09b, "REGRESSION [v137 #2]: Non-blocking async chunked MP3 encoder missing in 09b!")
    check("__exp.kcCheckCfQuota = kcCheckCfQuota;" in read("scripts/kc-runtime-simulator.mjs"), "REGRESSION [v137 #3]: Node-22 VM lexical export fix missing in Suite D6!")


    # 109. v138 Listener GSM/VoIP AudioFocus + In-App Call <-> Swar-Sabha Auto-Minimize & Resume (4 checks -> 635 total!)
    check("private void kcRequestListenerMediaFocus()" in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/play/MainActivity.java")) and "if (!kcInCallAudioMode && !isVideo) kcRequestListenerMediaFocus();" in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/play/MainActivity.java")), "REGRESSION [v138 #1]: Listener USAGE_MEDIA AudioFocus missing in Play MainActivity.java!")
    check("private void kcRequestListenerMediaFocus()" in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/direct/MainActivity.java")) and "kcAbandonListenerMediaFocus();" in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/direct/MainActivity.java")), "REGRESSION [v138 #2]: Listener USAGE_MEDIA AudioFocus missing in Direct APK configure-android-project.py!")
    check("window.kcPauseSwarSabhaForInAppCall = function(isPaused)" in j09d and "ssState._autoMinimizedForCall = true;" in j09d, "REGRESSION [v138 #3]: Swar-Sabha auto-minimize or kcPauseSwarSabhaForInAppCall missing in 09d!")
    check("window.kcPauseSwarSabhaForInAppCall(true);" in j01c and "window.kcPauseSwarSabhaForInAppCall(false);" in j01c and "Suite A12:" in read("scripts/kc-runtime-simulator.mjs"), "REGRESSION [v138 #4]: In-app call <-> Swar-Sabha handoff in 01c or Suite A12 missing!")


    # 110. v139 Zero-False-Call + Zero-Music-Bleed + Zero-Stuck-Call + Play/Direct 100% Parity (4 checks -> 639 total!)
    check("mNow == AudioManager.MODE_IN_COMMUNICATION" not in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/play/MainActivity.java")) and "public boolean isCellularCallActiveNow()" in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/play/MainActivity.java")) and "if (kcOngoingCallActive && !kcOngoingCallIsVideo) kcRequestListenerMediaFocus();" in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/play/MainActivity.java")), "REGRESSION [v139 #1]: Strict cellular-only GSM check, isCellularCallActiveNow() or step-down focus missing in Play MainActivity.java!")
    check("mNow == AudioManager.MODE_IN_COMMUNICATION" not in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/direct/MainActivity.java")) and "public boolean isCellularCallActiveNow()" in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/direct/MainActivity.java")) and 'else if (kcOngoingCallActive) kcRequestListenerMediaFocus();' in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/direct/MainActivity.java")), "REGRESSION [v139 #2]: Direct APK MainActivity parity missing v139 GSM/focus guards!")
    check("if (ssState.onPhoneCall || ssState.localMusicMuted || ssState.speakerAudioMuted)" in j09d and "if (bgElSc && !bgElSc.paused && ssState.onPhoneCall) { bgElSc.volume = 0; }" in j09b, "REGRESSION [v139 #3]: Phone-call background music mute shield missing in 09b/09d!")
    check("// 0. [v139 ZERO-STUCK-CALL SELF-HEAL]" in j09c and "Suite A13:" in read("scripts/kc-runtime-simulator.mjs"), "REGRESSION [v139 #4]: Zero-stuck-call self-heal in 09c or Suite A13 missing!")


    # 111. v140 Instant Global Live Poem Feed (<20s Across All Cities at 0 Extra Firestore Reads) (3 checks -> 642 total!)
    check("MEM_TTL=15e3,EDGE_TTL=20" in wrk and "stale-while-revalidate=3600" not in wrk and "(now-metaTs)<14400000" in wrk, "REGRESSION [v140 #1]: 15s/20s global KV propagation or 4-hr Firestore shield missing in worker.js!")
    check('cache: forceFresh ? "no-store" : "no-cache"' in j01a and 'if (needLiveCorePull) _kcScheduleZeroReadEdgePull("core", 2200);' in j01a and "__kcCoreVisSyncBound" in j01a, "REGRESSION [v140 #2]: Live notification/resume 0-read Edge catalog sync missing in 01a!")
    check("Suite D7:" in read("scripts/kc-runtime-simulator.mjs"), "REGRESSION [v140 #3]: Suite D7 missing in kc-runtime-simulator.mjs!")


    # 112. v141 Zero-Bandwidth 304 ETag + Zero-Duplicate Cover Write + Zero-Rebuild Delete/Fallback (4 checks -> 646 total!)
    check("If-None-Match" in wrk and "status:304" in wrk and "Access-Control-Expose-Headers" in wrk, "REGRESSION [v141 #1]: ETag / 304 Not Modified missing in worker.js handleCatalog!")
    check('reqHdrs["If-None-Match"] = window._kcCatalogEtags[part]' in j01a and "if (r.status === 304) return" in j01a and "if (window.__KC_SS_ACTIVE_ROOM_ID__" in j01a and "// [v141 ZERO-REBUILD]" in j01a, "REGRESSION [v141 #2]: Client 304 ETag, minimized Swar-Sabha guard or Worker fallback zero-rebuild missing in 01a!")
    check("// [v141 ZERO-DUPLICATE-WRITE]" in read("www/js/08-covers-neuroai-reader.js") and "var _workerAlreadyLocked = !!(res.permanent && res.url && !res.cached);" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v141 #3]: Zero-duplicate AI cover Firestore/KV write guard missing in 08-covers!")
    check("const prOk=await kcPruneDeletedIdFromKvBackup(env,part,section,id);" in wrk and "const prOwnOk=await kcPruneDeletedIdFromKvBackup(env,\"core\",\"poems\",id);" in wrk and "Suite D8:" in read("scripts/kc-runtime-simulator.mjs"), "REGRESSION [v141 #4]: Zero-rebuild delete KV prune or Suite D8 missing!")


    # 113. v142 Scholarly Traditional Hindi Poetry Orthography (Panchamakshar + Chandrabindu + Zero-Quota) (4 checks -> 650 total!)
    check("window.kcNormalizePoetryOrthographyHi = function(text, lang, forceRun)" in j15 and '["सांप","साँप"]' in j15 and '["दांव","दाँव"]' in j15 and '["सांप्रदायिक","साम्प्रदायिक"]' in j15, "REGRESSION [v142 #1]: Scholarly Poetry Orthography Engine or Chandrabindu/Tatsam safeguards missing in 15-i18n!")
    check('id=\\"kc-form-spell-panel-adm\\"' in j01d and 'id=\\"kc-form-spell-panel-sub\\"' in j01d and "kcPreviewAndApplyFormOrthography" in j01d and "kcTogglePoetryOrthoDisplay()" in j01d, "REGRESSION [v142/v143 #2]: Form spelling proofreader dropdowns or reader orthography toggle missing in 01d!")
    check("window.kcNormalizePoetryOrthographyHi(content, _pubLang, false)" in j04 and "window.kcFormatPoemDisplayText(p.title, p.language)" in read("www/js/08-covers-neuroai-reader.js") and "window.kcFormatPoemDisplayText(rawTeaser, p.language)" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v142 #3]: submitPublicPoem auto-orthography or canonical poemCardHTML non-destructive display missing!")
    check("PoetryOrtho [" in read("scripts/kc-behavioral-verifier.mjs") and "साँप और दाँव का खेल" in read("scripts/kc-behavioral-verifier.mjs"), "REGRESSION [v142 #4]: Executable Poetry Orthography verifier suite 1C missing!")


    # 114. v143 Complete Auto-Panchamakshar Display + Author/Admin-Only Interactive Spelling Proofreader (5 checks -> 655 total!)
    check("window.kcAnalyzePoemSpelling = function(title, content, lang, scopeId)" in j15 and "window.kcApplySingleSpellingFix = function(" in j15 and "window.kcIgnoreSingleSpellingWord = function(" in j15, "REGRESSION [v143 #1]: Interactive Spelling Proofreader engine or Fix/Ignore handlers missing in 15-i18n!")
    check("function kcCanUserProofreadPoem(p)" in j15 and "if (!p || !kcCanUserProofreadPoem(p))" in j15 and "kc-reader-spell-panel" in j15, "REGRESSION [v143 #2]: Author/Admin-only Reader spelling dropdown access guard missing in 15-i18n!")
    check("var raw = (typeof window.kcFormatPoemDisplayText === \"function\") ? window.kcFormatPoemDisplayText(_raw0, poem && poem.language) : _raw0;" in read("www/js/08-covers-neuroai-reader.js") and "window.kcFormatPoemDisplayText(feat.title, feat.language)" in j01b, "REGRESSION [v143 #3]: Royal Reader or Spotlight auto-Panchamakshar display wiring missing!")
    check("hasExactWord: function(w)" in read("www/js/06-maha-shabdakosh.js") and "kcFindAdjacentSwapCorrection" in j15, "REGRESSION [v143 #4]: Maha-Shabdakosh O(1) hasExactWord() or transposition detector missing!")
    check("SpellProof FAIL: शरस -> सरस" in read("scripts/kc-behavioral-verifier.mjs") and "SpellProof FALSE-POSITIVE" in read("scripts/kc-behavioral-verifier.mjs"), "REGRESSION [v143 #5]: Executable Spelling Proofreader verifier suite 1D missing!")


    # 115. v144 Cross-System Isolation (Calling/Studio <-> Swar-Sabha), Pure MP3 Call Recording & EN-Mode Title Guard (4 checks -> 659 total!)
    check("// [v144 CROSS-SYSTEM SHIELD]" in j01c and "if (!window.__KC_SS_ACTIVE_ROOM_ID__ && window.KCAndroidAudio" in j01c, "REGRESSION [v144 #1]: Calling UI teardown Swar-Sabha foreground-service shield missing in 01c!")
    check("// [v144 PURE MP3 AUDIO CALL RECORDING]" in j12 and '["audio/mp4;codecs=mp4a.40.2", "audio/mp4"' in j12, "REGRESSION [v144 #2]: Pure MP3/M4A Audio Call recording upgrade missing in 12-rtc!")
    check("// [v144 STUDIO <-> SWAR-SABHA MIC ISOLATION]" in read("www/js/02-studio-pro.js") and "window._kcStudioPausedSwarSabha = false;" in read("www/js/02-studio-pro.js"), "REGRESSION [v144 #3]: Studio Pro <-> Swar-Sabha mic isolation missing in 02-studio-pro.js!")
    check('".kc-paper-title", ".kc-flash-poster-box"' in j15 and "Suite A14:" in read("scripts/kc-runtime-simulator.mjs"), "REGRESSION [v144 #4]: Royal Reader/Spotlight EN-mode title protection or Suite A14 missing!")


    # 116. v145 Full-Payload FNV-1a ETag, Nested Call-Over-Call Shield, Studio App-Live Isolation & Instant Card Refresh (5 checks -> 664 total!)
    check("// [v145 FULL-PAYLOAD FNV-1a ETAG]" in wrk and "for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);" in wrk, "REGRESSION [v145 #1]: Full-payload FNV-1a ETag missing in worker.js!")
    check("// [v145 NESTED CALL-OVER-CALL SHIELD]" in j09d and "if (ssState.activeRoomId && (activeCall || !ssState._pausedForInAppCall))" in j09d and "ssState._pausedForInAppCall = false;" in j09d, "REGRESSION [v145 #2]: Nested GSM-over-InAppCall guard or leaveSwarSabhaRoom flag reset missing in 09d!")
    check("if (needCam && window.__KC_SS_ACTIVE_ROOM_ID__ && typeof window.kcPauseSwarSabhaForInAppCall === \"function\")" in read("www/js/02-studio-pro.js"), "REGRESSION [v145 #3]: Studio Pro App-Live <-> Swar-Sabha pause/resume isolation missing in 02-studio-pro.js!")
    check('if (typeof window.renderAll === "function") window.renderAll();' in j15 and "var _normAp = function(s)" in j01d and "window.kcFormatPoemDisplayText(p.glossary.trim(), p.language)" in j04, "REGRESSION [v145 #4]: Reader spelling renderAll(), approvePendingPoem orthography or glossary formatting missing!")
    check("Suite A15:" in read("scripts/kc-runtime-simulator.mjs"), "REGRESSION [v145 #5]: Executable Suite A15 missing in kc-runtime-simulator.mjs!")


    # 117. v146 Zero-Freeze Local-Regex Proofreader + Zero-Stuck Studio Cancel/Error Recovery (2 checks -> 666 total!)
    check("// [v146 ZERO-FREEZE LOCAL REGEX]" in j15 and "while ((m = scanRe.exec(ln)) !== null)" in j15 and "DEVA_WORD_RE.exec(" not in j15, "REGRESSION [v146 #1]: Local regex fix in kcAnalyzePoemSpelling missing (infinite-loop hazard)!")
    check('assertOk(foundMap["प्रसंसा"] === "प्रशंसा"' in read("scripts/kc-behavioral-verifier.mjs") and "Pause live Swar-Sabha ONLY once camera/mic stream is verified" in read("www/js/02-studio-pro.js"), "REGRESSION [v146 #2]: Suite 1D anusvara-loop test or safe post-stream Studio Swar-Sabha pause missing!")


    # 118. v147 Silent X-Style Background Sync (Zero Boot/Reconnect Sync-Toast Spam & Zero Clutter Banners) (3 checks -> 669 total!)
    check("// [v147 SILENT X-STYLE BACKGROUND SYNC]" in j01a and "window.kcFlushPendingCloudWritesNow(false)" in j01a and "window.kcFlushPendingCloudWritesNow(true)" not in j01a, "REGRESSION [v147 #1]: Online-reconnect silent sync guard missing in 01a!")
    check("// [v147 ZERO-BOOT-SYNC-TOAST]" in j01b and "setTimeout(function() { window.kcFlushPendingCloudWritesNow(false); }, 1000);" in j01b and "क्लाउड पर सुरक्षित हैं" not in j01b, "REGRESSION [v147 #2]: Boot sync-toast spam returned in 01b!")
    check("[v147 CLEAN X-STYLE PROFILE ACTION]" in read("www/js/08-covers-neuroai-reader.js") and "आपका कवि चित्र सभी जगह सिंक है" not in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v147 #3]: Noisy photo-sync banner returned in 08-covers!")


    # 119. v148 Trilingual Maha-Shabdakosh (Sanskrit/Hindi/Urdu) + Workers AI Neuro-AI (/ai/chat) + 3 Video UI Polishes (5 checks -> 674 total!)
    check("async function handleAiChat(req, env, ctx)" in wrk and 'path==="/ai/chat"' in wrk and "sanskritSyns" in wrk, "REGRESSION [v148 #1]: Worker /ai/chat endpoint or trilingual sanskritSyns in lookupDict missing!")
    check("var KC_TRILINGUAL_MASTER_LEXICON_V148 = [" in read("www/js/06-maha-shabdakosh.js") and "// [v148 TRILINGUAL POPOVER]" in read("www/js/06-maha-shabdakosh.js") and "संस्कृत में" in read("www/js/06-maha-shabdakosh.js"), "REGRESSION [v148 #2]: Trilingual Master Lexicon or trilingual popover missing in 06-maha-shabdakosh.js!")
    check("function kcAskWorkerNeuroAi(queryText)" in read("www/js/08-covers-neuroai-reader.js") and "// [v149 ZERO-QUOTA SECTION-TARGETED WIKIPEDIA ENGINE]" in read("www/js/08-covers-neuroai-reader.js") and "kc-reader-quick-font-bar" not in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v148 #3]: Workers AI Neuro-AI, Wikipedia mismatch guard or duplicate font-bar removal missing in 08-covers!")
    check('कुल " + members.length + " सदस्य' in j01c and "object-position: center 18%;" in read("www/css/05-native-app-ui.css"), "REGRESSION [v148 #4]: Conference member count label or head-safe avatar framing missing!")
    check("// 1E. [v148]" in read("scripts/kc-behavioral-verifier.mjs") and 'lookupLocal("विद्वान")' in read("scripts/kc-behavioral-verifier.mjs"), "REGRESSION [v148 #5]: Executable Trilingual Dictionary Suite 1E missing in verifier!")


    # 120. v149 Zero-Quota Permanent Architecture (R2 Dict + Wikidata + R2 Shards + Neuron-Safe AI + V148 Order Fix) (5 checks -> 679 total!)
    check("async function getWikidataTrilingual(q)" not in wrk and "async function handleDictShard(req,env,ctx,rawKey)" in wrk and 'path.startsWith("/dict/shard/")' in wrk and "dict/v4/" in wrk, "REGRESSION [v149/v158 #1]: Zero-quota R2 dict v4 or /dict/shard/ route missing in worker.js!")
    check("if(!meaning&&env&&env.AI&&!kcCfExhausted()){" in wrk and '"Cache-Control": "public, max-age=2592000"' in wrk, "REGRESSION [v149 #2]: Neuron-safe last-resort AI guard or 30-day /ai/chat Edge cache missing in worker.js!")
    check("// [v149 HIGHEST-PRIORITY HYDRATION]" in read("www/js/06-maha-shabdakosh.js") and "function kcTryLoadShardWord(q)" in read("www/js/06-maha-shabdakosh.js") and "function kcFetchWikidataCors(q)" not in read("www/js/06-maha-shabdakosh.js"), "REGRESSION [v149 #3]: V148 hydration order fix or R2 shard loader missing in 06-maha-shabdakosh.js!")
    check("// [v149 ZERO-QUOTA SECTION-TARGETED WIKIPEDIA ENGINE]" in read("www/js/08-covers-neuroai-reader.js") and "// 5. [v158 ACCURATE AI-FIRST CHAIN]" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v149/v158 #4]: Section-targeted Wikipedia or AI-First Neuro-AI chain missing in 08-covers!")
    check("def parse_kaikki_jsonl(" in read("scripts/build-dict-shards.py") and "Dict [v149] FAIL:" in read("scripts/kc-behavioral-verifier.mjs"), "REGRESSION [v149 #5]: scripts/build-dict-shards.py or v149 Suite 1E checks missing!")


    # 121. v150 Devanagari Whole-Token Cleaners + Zero-404 Shard Guard + Anti-Entity Wikidata Filter + Perso-Arabic ur.wiktionary Guard (4 checks -> 683 total!)
    check("// [v150 EXACT-TOKEN CLEANER]" in read("www/js/08-covers-neuroai-reader.js") and "_rhStops" in read("www/js/08-covers-neuroai-reader.js") and "_prStops" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v150 #1]: Whole-token Hindi query cleaners missing in 08-covers!")
    check("// [v150 ZERO-404-STORM]" in read("www/js/06-maha-shabdakosh.js") and "kc_dict_shards_enabled" in read("www/js/06-maha-shabdakosh.js"), "REGRESSION [v150 #2]: Default zero-404 shard opt-in guard missing in 06-maha-shabdakosh.js!")
    check('entry.l === "सं" ? "📿 संस्कृत तत्सम"' in read("www/js/06-maha-shabdakosh.js") and "function kcFetchWikidataCors(q)" not in read("www/js/06-maha-shabdakosh.js"), "REGRESSION [v150 #3]: संस्कृत तत्सम badge missing in 06-maha-shabdakosh.js!")
    check("async function getWikidataTrilingual" not in wrk and "MISS-404-CACHED" in wrk and 'isAr?getWt("ur.wiktionary.org",q,true).catch(()=>""):Promise.resolve(""),' in wrk, "REGRESSION [v150 #4]: Worker 404 Edge cache or ur.wiktionary script guard missing!")


    # 122. v151 Step-6C Suite 1E Parity Fix (`हुस्न` present in KC_TRILINGUAL_MASTER_LEXICON_V148) (1 check -> 684 total!)
    check('["हुस्न", "रूप, भाव या कला का मनोहारी सौन्दर्य' in read("www/js/06-maha-shabdakosh.js"), "REGRESSION [v151 #1]: 'हुस्न' missing from KC_TRILINGUAL_MASTER_LEXICON_V148 (breaks Suite 1E in Step 6C)!")


    # 123. v152 Final Edge-Case Cleanup (Precision भारत Naming Regex + Popover/Glossary/Type HIGH_PRECISION Lookup + Dead Ternary Removal) (3 checks -> 687 total!)
    check("भारत.*नाम|नाम.*भारत" not in read("www/js/08-covers-neuroai-reader.js") and "के\\s*नाम\\s*की\\s*(?:उत्पत्ति|व्युत्पत्ति|कहानी)" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v152 #1]: Overbroad भारत.*नाम regex returned in 08-covers KC_SAHITYA_KB!")
    check("var localHit = (window.KC_MAHA_DICT_API && typeof window.KC_MAHA_DICT_API.lookupLocal === \"function\") ? window.KC_MAHA_DICT_API.lookupLocal(cleanW) : lookupOfflineLocal(cleanW);" in read("www/js/06-maha-shabdakosh.js") and "var _quickHit = qTrim ?" in read("www/js/06-maha-shabdakosh.js"), "REGRESSION [v152 #2]: Popover/instant-search HIGH_PRECISION lookupLocal routing missing in 06-maha-shabdakosh.js!")
    check('return{desc:isNoise?"":hiDesc,' not in wrk and "getWikidataTrilingual(qNorm)" not in wrk, "REGRESSION [v152 #3]: Unreachable isNoise ternary returned in worker.js getWikidataTrilingual()!")


    # 124. v153 Complete Audit Fixes (Zero-Ghost-Delete + MP3 Upload Ext + v2_ Dict Cache + Studio Catch Recovery + Worker Auth/Cover/RateLimit + Low-RAM 8MB Audio Bridge) (8 checks -> 695 total!)
    check("window.kcClearRecentLocalSave = function(section, id)" in j01a and 'window.kcClearRecentLocalSave(section, id);' in j01a and 'window.kcClearRecentLocalSave("poems", poemId);' in j01d and 'window.kcClearRecentLocalSave("pending_poems", pendId);' in j01d, "REGRESSION [v153 #1]: kcClearRecentLocalSave() or delete/pending cleanup missing!")
    check("var kcSendPurgeAuthed = function(payload)" in j01a and "[v153 AUTH-HARDENED /catalog/purge]" in wrk, "REGRESSION [v153 #2]: Authenticated /catalog/purge hardening missing!")
    check("[v153 AUTH-HARDENED /admin/cleanup-guests]" in wrk and "cleanupGuests(req,env)" in wrk and "auth.currentUser.getIdToken(false)" in read("www/js/11-auth-ota-admin-back.js"), "REGRESSION [v153 #3]: Admin auth check on /admin/cleanup-guests missing!")
    check("[v153 COVER-SAFE UPSERT]" in wrk and "for (const ck of covKeys)" in wrk, "REGRESSION [v153 #4]: HTTPS cover preservation in kcUpsertDocInKvBackup() missing!")
    check("[v153 NEURON-ABUSE RATE LIMIT]" in wrk and 'const _aiChatRateMap = new Map();' in wrk and '"Cache-Control": "public, max-age=2592000", "X-KC-AI-Cache": "HIT-EDGE"' in wrk, "REGRESSION [v153 #5]: /ai/chat per-IP rate limit or 30-day HIT-EDGE TTL missing!")
    check('var ext = (_mtSt.indexOf("mpeg") !== -1 || _mtSt.indexOf("mp3") !== -1) ? "mp3"' in read("www/js/09b-swarsabha-state-recorder.js") and 'var extA = (_mtFv.indexOf("mpeg") !== -1 || _mtFv.indexOf("mp3") !== -1) ? "mp3"' in read("www/js/09b-swarsabha-state-recorder.js") and "triggerShareOrAnchorFallback()" in read("www/js/09b-swarsabha-state-recorder.js"), "REGRESSION [v153 #6]: Swar-Sabha MP3 upload extension or 8MB Share/Download fallback missing in 09b!")
    check('var cachedHit = idbMemCache["v3_" + _ck1] || idbMemCache["v3_" + _ck2]' in read("www/js/06-maha-shabdakosh.js") and "blob.size <= 8 * 1024 * 1024" in read("www/js/12-rtc-calling-screenshare.js"), "REGRESSION [v153/v158 #7]: 06 v3_ offline cache lookup or 12-rtc 8MB JNI cap missing!")
    check(read("www/js/02-studio-pro.js").count("window._kcStudioPausedSwarSabha = false;") >= 5 and "/\\.mp3(?:$|\\?)/i.test((clip && clip.audioUrl)" in j09d, "REGRESSION [v153 #8]: Studio startBroadcast catch Swar-Sabha resume or 09d clip MIME inference missing!")


    # 125. v154 Apostrophe-Safe Copy Button (ग़ज़ल शे'रों), Existing-Doc Ownership Check in /catalog/purge & Archive Download MIME Inference (3 checks -> 698 total!)
    check('encodeURIComponent(entry.word + " — " + entry.m).replace(/\'/g, "%27")' in read("www/js/06-maha-shabdakosh.js") and 'encodeURIComponent(sw).replace(/\'/g, "%27")' in read("www/js/06-maha-shabdakosh.js"), "REGRESSION [v154 #1]: Unescaped apostrophe in 06-maha-shabdakosh.js onclick handlers (breaks ग़ज़ल copy button)!")
    check("[v154 EXISTING-DOC OWNERSHIP CHECK]" in wrk and "const ptCheck=kcCatalogPartForSection(delSec)" in wrk and "if(secPart&&(upDoc||delId)&&secPart!==p)continue;" in wrk, "REGRESSION [v154 #2]: /catalog/purge existing-doc ownership check or part scoping missing in worker.js!")
    check("var _arMime = ar.audioMime ||" in j09d and "triggerShareOrAnchorFallback();" in read("www/js/09b-swarsabha-state-recorder.js"), "REGRESSION [v154 #3]: Archive download MIME inference or clean single fallback missing in 09b/09d!")


    # 126. v155 Global Apostrophe-Safe onclick encodeURIComponent (04, 05, 07) + Delete Favorites Cleanup (2 checks -> 700 total!)
    _v155_enc_hits = []
    for _p155 in sorted(glob.glob(os.path.join(ROOT, "www/js/*.js"))):
        _tx155 = open(_p155, "r", encoding="utf-8").read()
        for _ln155 in _tx155.splitlines():
            if re.search(r'on(?:click|change|input|submit|keydown|toggle)=\\?["\']', _ln155) and "encodeURIComponent(" in _ln155:
                for _m155 in re.finditer(r'encodeURIComponent\(([^)]+)\)(.{0,22})', _ln155):
                    _tail155 = _m155.group(2)
                    if ".replace(/'/g" not in _tail155 and ".replace(/\\'/g" not in _tail155 and '.split("\'")' not in _tail155:
                        _bef155 = _ln155[:_m155.start()]
                        if "'" in _bef155[_bef155.rfind("on"):]:
                            _v155_enc_hits.append(os.path.basename(_p155) + ":" + _m155.group(0)[:50])
    check(len(_v155_enc_hits) == 0, f"REGRESSION [v155 #1]: Unescaped encodeURIComponent in single-quoted onclick found: {_v155_enc_hits[:5]}")
    check('state.favorites = state.favorites.filter(function(x) { return x !== id; });' in j01d and 'state.favorites = state.favorites.filter(function(x) { return x !== poemId; });' in j01d, "REGRESSION [v155 #2]: Deleted poem ID not pruned from state.favorites in 01d!")


    # 127. v156 Live-Broadcast Fixes (Ghost-Expiry + End-Ghost Controls + Viewer 14s Timeout + ICE Queues + Live-Relay Sync + Deferred Alert) (5 checks -> 705 total!)
    check("[v156 LIVE-RELAY SYNC FIX]" in j01a and "Date.now() - Number(rd.updatedAt || 0) < 35000" in j01a and "window.__KC_VIEWER_LIVE_BID__" in j01a, "REGRESSION [v156 #1]: live_relay 35s window or broadcastId guard missing in 01a!")
    check("[v156 GHOST-LIVE AUTO-EXPIRY]" in j01b and "now - Number(v.heartbeatAt)) < 4 * 60 * 1000" in j01b and "window.kcIsUserVerifiedAdmin()) ||" in j01b, "REGRESSION [v156 #2]: Ghost-live heartbeat expiry or owner/admin End-button guard missing in 01b!")
    check("[v156 ICE CANDIDATE QUEUE]" in j02 and "viewerLiveIceQueue.push(cand)" in j02 and "liveHeartbeatInt = setInterval" in j02, "REGRESSION [v156 #3]: Live broadcast ICE queues or 60s heartbeat missing in 02-studio-pro.js!")
    check("[v156 NO-INFINITE-BLACK-SCREEN]" in j02 and "window.kcEnsureLiveRelaySync(true)" in j02 and "window.kcEndGhostLiveBroadcast = function(videoId)" in j02, "REGRESSION [v156 #4]: Viewer 14s timeout, Home live_relay enable or kcEndGhostLiveBroadcast missing in 02-studio-pro.js!")
    check("[v156 NO-FALSE-ALERT LIVE]" in j02 and "startStudioLiveBroadcast(true)" in j02 and "if (!window.state || !state.currentUser || !state.currentUser.email)" in j02, "REGRESSION [v156 #5]: Login guard or deferred alert missing in kcEmergencyInstantLiveNow()!")


    # 128. v157 Full-Forensic Live, Guest-ICE, Unified Banner, PDF Base64, FCF Clip-Cleanup & Worker Timeout Fixes (7 checks -> 712 total!)
    check("[v157 IN-APP LIVE URL FIX]" in j01b and 'liveSourceMode === "app") ? ""' in j01b, "REGRESSION [v157 #1]: Pure in-app live falsely linking to YouTube channel in 01b!")
    check("[v157 UNIFIED LIVE BANNER]" in j01b and 'var html = _buildLiveBannerHtml("kc-global-live-banner");' in j01b, "REGRESSION [v157 #2]: Manch/Events live banner missing shared host/admin End Live button!")
    check("function openPdfReader(" not in j01b and 'rawRecord.split(",")[1]' not in j01b and "function dataUrlToUint8Array(" in read("www/js/03-push-pdf-master.js"), "REGRESSION [v157/v217 #3]: Dead 01b openPdfReader returned or 03 dataUrlToUint8Array missing!")
    check("[v157 CAM-INFLIGHT FIX]" in j02 and "if (_camStartInFlight && _camStartPromise) return _camStartPromise;" in j02, "REGRESSION [v157 #4]: startStudioCamera() in-flight null race returned in 02-studio-pro.js!")
    check("var guestClientIceQueue = [];" in j02 and "guestClientIceQueue.push(cand);" in j02 and 'if (chg.type === "removed") {' in j02, "REGRESSION [v157 #5]: Guest co-speaker ICE queue or hostLivePeers disconnect cleanup missing in 02-studio-pro.js!")
    check("[v157 CLIP-CHUNK PARITY]" in read("firebase-cloud-function/index.js") and "clips: []" in read("firebase-cloud-function/index.js"), "REGRESSION [v157 #6]: Per-clip chunk cleanup missing in firebase-cloud-function/index.js!")
    check("const _saCtrl = (typeof AbortController" in wrk and "const j = await r.json().catch(() => null);" in wrk, "REGRESSION [v157 #7]: handleStageAudio timeout or deep-link r.json() catch missing in worker.js!")


    # 129. v158 Real-Device 4-Root-Cause Fixes (Unified KV+FS Listeners + 4-Layer SpellProof + AI-First QA + Zero-Wikidata-Garbage Dict) (6 checks -> 718 total!)
    check("[v158 AUTHORITATIVE KV LISTENER MERGE]" in wrk and "[v158 GLOBAL KV LISTENER SYNC]" in wrk and "const pmSp = _ssRoomPeersMem.get(roomId); if (pmSp) pmSp.delete(peerId);" in wrk, "REGRESSION [v158 #1]: Worker shared-KV listener sync or promoted-speaker cleanup missing!")
    check("[v158 SYNCED LISTENER PRUNE]" in read("www/js/09c-swarsabha-sfu-webrtc.js") and "[v158 UNIFIED LISTENER BROADCAST]" in j09d and "[v158 EXACT LISTENER RENDER]" in read("www/js/09e-swarsabha-ui-renderer.js") and "[v158 ZERO-ACCIDENTAL-COPY-POPUP]" in read("www/css/02-social-rtc-swarsabha.css"), "REGRESSION [v158 #2]: Unified Swar-Sabha listener sync/prune/render or CSS user-select guard missing!")
    check('["स्वेत","श्वेत"' in j15 and "function kcFindCompoundSpellFix(w)" in j15 and "function kcFindUniqueSibilantCorrection(w)" in j15 and "POETRY_PROTECTED_MAP[w]" in j15 and "window.kcRunAiDeepSpellingCheck = function" in j15, "REGRESSION [v158 #3]: 4-layer Hindi spelling proofreader or AI deep check missing in 15-i18n!")
    check("// 5. [v158 ACCURATE AI-FIRST CHAIN]" in read("www/js/08-covers-neuroai-reader.js") and "[v158 ANTI-MISMATCH & ANTI-VANDALISM WIKIPEDIA GUARD]" in read("www/js/08-covers-neuroai-reader.js") and "ai_chat/v2/" in wrk and "@cf/meta/llama-3.2-3b-instruct" in wrk, "REGRESSION [v158/v159 #4]: AI-First QA, Wikipedia anti-vandalism guard or R2 /ai/chat v2 cache missing!")
    check("[v158 ZERO-WIKIDATA-POLLUTION DICTIONARY PRIORITY]" in wrk and "(wd&&wd.desc)" not in wrk and "[v158 NO-WIKIDATA-DESC]" in read("www/js/06-maha-shabdakosh.js") and '["अख़बार",' in read("www/js/06-maha-shabdakosh.js") and 'idbKey = "v3_"' in read("www/js/06-maha-shabdakosh.js"), "REGRESSION [v158 #5]: Wikidata dict pollution guard, अखबार offline entry or v3_ cache bust missing!")
    check('realMap["सुचितामय"] === "शुचितामय"' in read("scripts/kc-behavioral-verifier.mjs") and '!realMap["श्रोता"]' in read("scripts/kc-behavioral-verifier.mjs") and 'lookupLocal("अखबार")' in read("scripts/kc-behavioral-verifier.mjs"), "REGRESSION [v158 #6]: Real-poem spelling, श्रोता zero-FP or अखबार dictionary verifier tests missing!")


    # 130. v159 Zero-Collision AI Full-Hash + Zero-Waste Dict (no unused Wikidata fetch) + Full-Sabha Clock-Safe Listener Sync (3 checks -> 721 total!)
    check("[v159 FULL-TEXT DUAL-FNV CACHE KEY]" in wrk and "function kcAiFullHash(str)" in wrk and 'mode: "proofread"' in j15, "REGRESSION [v159 #1]: Full-text AI hash cache key or proofread mode missing!")
    check("[v159 ZERO-WASTE DICTIONARY LAYER]" in wrk and "getWikidataTrilingual(qNorm)" not in wrk and read("www/js/06-maha-shabdakosh.js").count("kcFetchWikidataCors(q)") <= 1, "REGRESSION [v159 #2]: Wasted Wikidata fetch returned in lookupDict or 06 failover!")
    check("[v159 FULL-SABHA AUTHORITATIVE HOST SYNC]" in wrk and "var syncTsL = ssServerNow();" in j09d and '["कौसल्या",' not in j15, "REGRESSION [v159 #3]: Full-Sabha hostFresh fix, ssServerNow listener sync or कौसल्या FP removal missing!")


    # 131. v160 Zero-Data-Leak (Secret Keys + fcmToken Stripping) & Zero-Quota-Drain (Global ?fresh=1 Cooldown + /catalog/stats + 6h Retention + Bulk AI Admin Auth + Rate Limits) (7 checks -> 728 total!)
    check("[v160/v161 ZERO-SECRET-LEAK]" in wrk and "[v165 ZERO-PII-PIN-LEAK]" in wrk and "[v160 ZERO-FCM-TOKEN-LEAK]" in wrk and "delete cleanDoc.fcmToken;" in wrk and '"sfuApiKey","adminPin"])delete safeSettings[sk]' in wrk, "REGRESSION [v160/v161/v165 #1]: Public /catalog secret key/adminPin/mobile or fcmToken stripping missing in worker.js!")
    check("[v160 SECRET-PRESERVE]" in j01d and 'if(section==="settings"&&_secSetKeys[k]&&String(v||"").trim()==="")continue;' in wrk, "REGRESSION [v160 #2]: Blank secret key preservation missing in 01d or worker.js!")
    check('/catalog/core?fresh=1' not in wrk and "[v160 GLOBAL FRESH-REFRESH SHIELD]" in wrk, "REGRESSION [v160 #3]: /catalog/stats ?fresh=1 drain or 5-min global KV fresh cooldown missing in worker.js!")
    check("[v160 ZERO-REBUILD-STORM]" in j01a and "[v160 ZERO-REBUILD-STORM]" in read("www/js/11-auth-ota-admin-back.js"), "REGRESSION [v160 #4]: Pull-to-refresh or Admin Corner ?fresh=1 storm guard missing!")
    check("[v160 6-HOUR RETENTION COOLDOWN]" in wrk and "ss_retention_last_run_v1" in wrk, "REGRESSION [v160 #5]: 6-hour retention sweep cooldown missing in worker.js!")
    check("[v160 ADMIN-GATED BULK AI]" in wrk and 'kcCheckRateLimit("bhav_ai", req, 12, 600000)' in wrk and 'kcCheckRateLimit("fcm_bcast",req,6,600000)' in wrk and 'kcCheckRateLimit("r2_up",req,25,600000)' in wrk, "REGRESSION [v160 #6]: Admin gate on bulk AI or IP rate limits on bhav_ai/fcm_bcast/r2_up missing!")
    check("[v160 QUOTA-SMART LIVE RELAY]" in j02 and "pushLiveRelayFrame(false); }, 10000);" in j02, "REGRESSION [v160 #7]: Quota-smart live_relay throttling missing in 02-studio-pro.js!")


    # 132. v161 Cross-Impact Protection: Never strip client WebRTC customTurnCredential from /catalog/core (1 check -> 729 total!)
    check('"customTurnCredential"])delete' not in wrk and 'customTurnCredential:1' not in wrk and '"sfuApiKey", "customTurnCredential"' not in j01d, "REGRESSION [v161 #1]: customTurnCredential was accidentally stripped from WebRTC clients!")


    # 133. v162 Instant Viewport-First Cover Engine (Zero 72-Image Double-Download Storm) + Admin Edit Vault-Pin Fix (3 checks -> 732 total!)
    check("[v162 ZERO-STORM NATIVE-CACHE COVER ENGINE]" in read("www/js/08-covers-neuroai-reader.js") and "[v162 POLITE VIEWPORT-FIRST PRELOAD]" in read("www/js/08-covers-neuroai-reader.js") and "toLoad.length < 72" not in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v162 #1]: 72-image parallel CORS fetch storm returned in 08-covers!")
    check("function kcOptCardCoverUrl(u)" in read("www/js/08-covers-neuroai-reader.js") and "allPoems.slice(0, 8)" in j04 and "arr.slice(0, 8)" in j01a, "REGRESSION [v162 #2]: Cloudinary card thumbnail optimization or 8-card preload cap missing!")
    check("[v162 VAULT-PIN EDIT FIX]" in read("www/js/08-covers-neuroai-reader.js") and "state.editingPoemId" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v162 #3]: Admin Edit existing cover Vault-Pin fallback missing in 08-covers!")


    # 134. v163 Cross-Module Cover URL Alignment (08 + 10-telemetry both use kcOptCardCoverUrl -> ZERO w_400->w_720 double-download!) (1 check -> 733 total!)
    check("[v171 SINGLE-OWNER COVER RULE]" in read("www/js/10-telemetry-ranking-shelves.js") and "var cardImgUrl = kcOptCardCoverUrl(imgUrl);" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v163/v171 #1]: Single-Owner cover rule missing in 10-telemetry or 08-covers!")


    # 135. v164 True Viewport-Only IntersectionObserver Cover Engine (Zero Off-Screen Shelf/Hidden-Tab Flood) (3 checks -> 736 total!)
    check("[v261 INSTANT NATIVE-LAZY COVER ENGINE" in read("www/js/08-covers-neuroai-reader.js") and "window.kcObserveLazyCovers = function" in read("www/js/08-covers-neuroai-reader.js") and 'loading=\\"lazy\\"' in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v164->v261 #1]: Instant native-lazy cover engine missing in 08-covers!")
    check("baseImg.src =" not in read("www/js/10-telemetry-ranking-shelves.js") and "var maxPerShelf = 10;" in read("www/js/10-telemetry-ranking-shelves.js"), "REGRESSION [v164/v171 #2]: Competing baseImg.src mutation returned or 10-card Home shelf cap missing in 10-telemetry!")
    check("w_360,c_limit/" in read("www/js/08-covers-neuroai-reader.js") and "var spotOptUrl =" in j01b and "fetchpriority=\\\"high\\\"" in j01b, "REGRESSION [v164 #3]: Universal Cloudinary w_360 card transform or high-priority Spotlight missing!")


    # 136. v165 Zero-Trust Final Hardening (Zero Mobile PII Leak + Server-Side Admin PIN + Authed Vault & Persist + Full KV/Route Rate-Limits) (6 checks -> 742 total!)
    check("[v165 ZERO-PII-PIN-LEAK]" in wrk and "const stripPrivMob=" in wrk and "delete cleanDoc.mobile;" in wrk, "REGRESSION [v165 #1]: Private poet/admin mobile stripping missing in worker.js!")
    check("[v165 PRIVATE-MOBILE LAZY HYDRATE]" in j01b and "[v165 ADMIN 1-READ MOBILE HYDRATE]" in j01d and "if (!item.mobile) delete item.mobile;" in j01d and "if (!item.mobile) delete item.mobile;" in j04, "REGRESSION [v165 #2]: Private mobile lazy hydrate or blank-mobile overwrite guard missing!")
    check("[v165 SERVER-SIDE ADMIN PIN VERIFICATION]" in wrk and 'path==="/admin/verify-pin"' in wrk and "[v165 SERVER-SIDE PIN VERIFY]" in j01d and 'adminPin: ""' in j01a, "REGRESSION [v165 #3]: Server-side /admin/verify-pin or masked PIN setting missing!")
    check("[v165 AUTH-HARDENED VAULT]" in wrk and "[v165 AUTHED WORKER HELPER]" in read("www/js/08-covers-neuroai-reader.js") and 'kcPostAuthedWorkerJson("/bhav-gallery/vault"' in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v165 #4]: Verified Firebase Admin token auth missing on /bhav-gallery/vault!")
    check("[v165 AUTH-HARDENED COVER PERSIST]" in wrk and "[v165 AUTHED COVER PERSIST]" in j01d and 'kcPostAuthedWorkerJson("/bhav-art/persist"' in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v165 #5]: Verified Firebase auth/ownership/size/rate-limit missing on /bhav-art/persist!")
    check('kcCheckRateLimit("fcm_reg", req, 12, 600000)' in wrk and 'kcCheckRateLimit("sfu_create", req, 10, 600000)' in wrk and 'kcCheckRateLimit("sfu_daad", req, 45, 60000)' in wrk and 'kcCheckRateLimit("sfu_lping", req, 40, 60000)' in wrk and 'kcCheckRateLimit("res_fb",req,25,600000)' in wrk, "REGRESSION [v165 #6]: Per-IP rate limits missing on fcm_reg/sfu_create/sfu_daad/sfu_lping/res_fb!")


    # 137. v166 Permanent On-Device CacheStorage Covers + Zero-Wipe kcSyncHtmlCacheForNode + Nested-Rail Scroll Failsafe (3 checks -> 745 total!)
    check("[v166 ZERO-BLACK-FLASH SYNC]" in read("www/js/00-boot-guards-helpers.js") and "window.kcSyncHtmlCacheForNode = function(node)" in read("www/js/00-boot-guards-helpers.js"), "REGRESSION [v166 #1]: kcSyncHtmlCacheForNode missing in 00-boot-guards-helpers.js (causes renderAll() black-card wipe)!")
    check("[v166 PERMANENT ON-DEVICE DISK COVER CACHE]" in read("www/js/08-covers-neuroai-reader.js") and "kc-covers-thumb-v3" in read("www/js/08-covers-neuroai-reader.js") and "data-kc-hd-fb" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v166/v261 #2]: Persistent thumbnail CacheStorage v3 or HD fallback missing in 08-covers!")
    check("window.kcSyncHtmlCacheForNode" in read("www/js/08-covers-neuroai-reader.js") and "window.kcGetInstantBlobCoverIfReady" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v166/v171 #3]: Ancestor HTML cache sync or instant blob helper missing in 08-covers!")


    # 138. v167 Unified Zero-Duplicate Poet/Admin Profile Sync + Auto-Dedupe Link + Instant 0KB Disk-Cover Boot Hydration (4 checks -> 749 total!)
    check("[v167 UNIFIED ZERO-DUPLICATE PROFILE MERGER]" in j01a and "window.kcMergePoetProfileData = function" in j01a and "window.kcMergePoetProfileData(pt, _linkedAdmForPt)" in j01b, "REGRESSION [v167 #1]: Unified zero-duplicate poet merger or renderPoetDetail linked-admin merge missing!")
    check("[v167 AUTO-DEDUPE ON LINK]" in j01d and "[v167 COMPLETE 18-FIELD MERGE]" in j01d and "[v167 FULL BIDIRECTIONAL PROFILE SYNC]" in read("www/js/11-auth-ota-admin-back.js"), "REGRESSION [v167 #2]: Auto-dedupe on link, 18-field merge, or bidirectional Admin<->Poet sync missing!")
    check("[v167 INSTANT 0KB BOOT HYDRATION]" in read("www/js/08-covers-neuroai-reader.js") and "function kcIsCorsCacheableCoverUrl(u)" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v167 #3]: Instant 0KB disk-cover boot hydration or CORS-safe cover guard missing!")
    check(".profile-hero .kc-badge-kalam" in read("www/css/03-studio-media-shelves.css"), "REGRESSION [v167 #4]: Dark-on-dark .profile-hero .kc-badge-kalam contrast fix missing!")


    # 139. v168 Deep User-Perspective Audit Fixes (Richest getPoetByEmail + adminQuickEditPoet + switchTab Cover Wakeup + Blob Recovery + Shared-Device Logout Wipe + Root Push Rate-Limit) (5 checks -> 754 total!)
    check("[v168 RICHEST MERGED PROFILE]" in read("www/js/11-auth-ota-admin-back.js") and "editPoet(pt.id);" in j04, "REGRESSION [v168 #1]: Richest merged getPoetByEmail or adminQuickEditPoet -> editPoet delegation missing!")
    check("window.kcObserveLazyCovers(target || document)" in j01b, "REGRESSION [v168 #2]: Immediate tab-switch lazy cover wakeup missing in switchTab()!")
    check("[v168 BLOB-EVICTION RECOVERY]" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v168 #3]: Blob eviction HTTPS fallback recovery missing in kcFallbackBrokenPoemImg()!")
    check("[v168 SHARED-DEVICE LOGOUT WIPE]" in j01d and "window._kcPrivMobFetched = {};" in j01d, "REGRESSION [v168 #4]: Private messages/pending/mobile wipe on logout missing in signOutAccount()!")
    check('kcCheckRateLimit("fcm_tgt",req,40,600000)' in wrk, "REGRESSION [v168 #5]: Per-IP rate limit on root targeted POST / FCM push missing in worker.js!")


    # 140. v169 Live-State Poet Avatar Sync (fixes detached getPoetByEmail clone mutation) + Complete Logout Local Profile Wipe (2 checks -> 756 total!)
    check("[v169 LIVE-STATE SYNC]" in read("www/js/08-covers-neuroai-reader.js") and "[v169 LIVE-STATE AVATAR SYNC]" in read("www/js/11-auth-ota-admin-back.js"), "REGRESSION [v169 #1]: Live state.poets avatar sync missing in 08-covers or 11-auth!")
    check('localStorage.removeItem("kc_own_profile_by_email_v1");' in j01d and '"photo", "designation", "role"' not in j01a, "REGRESSION [v169 #2]: Logout own-profile localStorage wipe or clean poet merge textFields missing!")


    # 141. v170 Progressive Native Cover Streaming + 0-Extra-Byte 18KB Canvas Thumbnail Cache + Zero 08<->10 Double-Download Race (3 checks -> 759 total!)
    check("[v170 ZERO-DOUBLE-DOWNLOAD PROGRESSIVE 18KB THUMBNAIL ENGINE]" in read("www/js/08-covers-neuroai-reader.js") and "function kcSaveDecodedImgAsCompactThumb(imgEl, origUrl)" in read("www/js/08-covers-neuroai-reader.js") and "fetch(httpsUrl, { mode: \"cors\" })" not in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v170 #1]: Blocking fetch().blob() returned or 18KB canvas thumbnail engine missing in 08-covers!")
    check("[v171 SINGLE-OWNER COVER RULE]" in read("www/js/10-telemetry-ranking-shelves.js") and "[v170 ZERO-CORS-BLOCK FALLBACK]" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v170/v171 #2]: Single-Owner cover rule or 0ms crossOrigin-strip failsafe missing!")
    check("window.kcObserveLazyCovers(container);" in j01b and "linear-gradient(155deg, #43121E" in read("www/css/01-core-theme-layout.css"), "REGRESSION [v170 #3]: Immediate renderPoetDetail cover wakeup or warm royal poster frame backdrop missing!")


    # 142. v171 Clean Single-Owner Architecture Guards (NEVER allow stacked monkey-patch chains to return!) (6 checks -> 765 total!)
    _all_js_v171 = "".join(read("www/js/" + os.path.basename(p)) for p in sorted(glob.glob(os.path.join(ROOT, "www/js/*.js"))))
    check("[v171 ARCHITECTURAL CORE]" in read("www/js/00-boot-guards-helpers.js") and "register: function(evt, id, fn, priority)" in read("www/js/00-boot-guards-helpers.js"), "REGRESSION [v171 #1]: Priority-ordered KC_LIFECYCLE.register missing in 00-boot-guards-helpers.js!")
    check(len(re.findall(r'(?:function\s+poemCardHTML\s*\(|window\.poemCardHTML\s*=\s*function)', _all_js_v171)) == 1, "REGRESSION [v171 #2]: Duplicate poemCardHTML definition returned (must be EXACTLY 1 in 08-covers)!")
    check(len(re.findall(r'(?:function\s+openReader\s*\(|window\.openReader\s*=\s*function)', _all_js_v171)) == 1, "REGRESSION [v171 #3]: openReader monkey-patch wrapper returned (must be EXACTLY 1 canonical function + KC_LIFECYCLE hooks)!")
    check(len(re.findall(r'(?:function\s+renderAll\s*\(|window\.renderAll\s*=\s*function)', _all_js_v171)) <= 2, "REGRESSION [v171 #4]: renderAll monkey-patch chain returned (must be <=2: core in 01b + rAF scheduler in 11-auth)!")
    check(len(re.findall(r'(?:function\s+reconcileAllPoetAdminLinks\s*\(|window\.reconcileAllPoetAdminLinks\s*=\s*function)', _all_js_v171)) == 1 and len(re.findall(r'(?:function\s+getPoetByEmail\s*\(|window\.getPoetByEmail\s*=\s*function)', _all_js_v171)) == 1, "REGRESSION [v171 #5]: Duplicate reconcileAllPoetAdminLinks or getPoetByEmail returned!")
    check("baseImg.src =" not in read("www/js/10-telemetry-ranking-shelves.js") and "imEl.src =" not in read("www/js/10-telemetry-ranking-shelves.js") and "renderSpotlight\", \"renderKavyaKoshTab" not in read("www/js/10-telemetry-ranking-shelves.js"), "REGRESSION [v171 #6]: 10-telemetry competing img.src mutation or 7-function monkey-patch loop returned!")


    # 143. v172 Race-Safe Swar-Sabha Promote/Demote + Zero-Silence Host Demote + Universal Login/Tab Cover Wakeup + Safe Boot Reconcile (4 checks -> 769 total!)
    check("[v172 RACE-SAFE PROMOTE]" in read("www/js/09d-swarsabha-rooms-moderation.js") and "[v172 ZERO-SILENCE DEMOTE]" in read("www/js/09d-swarsabha-rooms-moderation.js"), "REGRESSION [v172 #1]: Race-safe promote or zero-silence Host-demote P2P reconnect missing in 09d!")
    check('stepRes === "__STAGE_ABORTED__"' in read("www/js/09d-swarsabha-rooms-moderation.js"), "REGRESSION [v172 #2]: Async leave/demote abort guard missing in ssAcceptStageInvite()!")
    check('if (typeof window.reconcileAllPoetAdminLinks === "function") window.reconcileAllPoetAdminLinks();' in j01b and 'window.kcObserveLazyCovers(box)' in j01b and 'window.kcObserveLazyCovers(grid)' in j01b, "REGRESSION [v172 #3]: Safe boot reconcile guard or MyCorner/Favorites cover wakeup missing in 01b!")
    check("[v172 UNIVERSAL COVER WAKEUP]" in read("www/js/08-covers-neuroai-reader.js") and '"universal_cover_wakeup"' in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v172 #4]: Universal renderAll:after cover wakeup hook missing in 08-covers!")


    # 144. v173 Strict Zero-Wrapper Core Invariants (0 window.openReader= & 0 window.switchTab= monkey-patches anywhere in www/js/) (2 checks -> 771 total!)
    check(len(re.findall(r'window\.openReader\s*=(?!=)', _all_js_v171)) == 0 and len(re.findall(r'window\.switchTab\s*=(?!=)', _all_js_v171)) == 0 and len(re.findall(r'window\.openPoetProfile\s*=(?!=)', _all_js_v171)) == 0, "REGRESSION [v173 #1]: Residual window.openReader=, window.switchTab=, or window.openPoetProfile= monkey-patch detected!")
    check('KC_LIFECYCLE.register("openReader:after", "reader_spelling_dropdown"' in j15 and 'KC_LIFECYCLE.register("switchTab:after", "arooz_stop_beat"' in read("www/js/05-arooz-taqti-and-guru.js") and 'im.dataset.kcOrigSrc = cardImgUrl;' in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v173 #2]: KC_LIFECYCLE spelling/arooz hooks or live cover kcOrigSrc sync missing!")


    # 145. v174 Viewport-Prioritized Concurrency-2 Cover Queue + 1-Click 35KB Server Cover Optimizer (3 checks -> 774 total!)
    check("[v261 INSTANT NATIVE-LAZY COVER ENGINE" in read("www/js/08-covers-neuroai-reader.js") and "kcCancelOffscreenInFlightCovers" not in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v174->v261 #1]: Fragile offscreen-blanking cover cancel queue returned in 08-covers!")
    check("[v174 1-CLICK HEAVY-COVER OPTIMIZER]" in read("www/js/08-covers-neuroai-reader.js") and "kcAdminOptimizeHeavyCovers(250)" in j01d, "REGRESSION [v174 #2]: 1-click Admin heavy-cover optimizer missing in 08-covers or 01d!")
    check("[v174 ADMIN OPTIMIZER TIER]" in wrk and 'bhav_persist_adm' in wrk and 'b.tag === "opt360"' in wrk, "REGRESSION [v174 #3]: Admin optimizer rate-limit tier or opt360 key tag missing in worker.js!")


    # 146. v175 Dual-Tier Cover Architecture (Original HD Untouched for Reader & Download + ~30KB thumbCover for Fast Cards) (2 checks -> 776 total!)
    check("[v175 DUAL-TIER COVER]" in read("www/js/08-covers-neuroai-reader.js") and "[v175 ZERO-HD-LOSS]" in read("www/js/08-covers-neuroai-reader.js") and "pm.thumbCover = res.url;" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v175 #1]: Dual-Tier thumbCover helper or zero-HD-loss optimizer guard missing in 08-covers!")
    check('"bhavImage", "customCover", "aiBhavImage", "thumbCover"' in wrk and "feat.thumbCover" in j01b, "REGRESSION [v175 #2]: thumbCover KV preservation in worker.js or Spotlight thumbCover support in 01b missing!")


    # 147. v176 Automatic Dual-Tier thumbCover on Every New AI/Uploaded Cover + 3x Parallel One-Time Optimizer (2 checks -> 778 total!)
    check("[v176 AUTO-THUMB FOR EVERY NEW POEM]" in read("www/js/08-covers-neuroai-reader.js") and "window.kcAutoGenerateAndSaveThumbForPoem(poemObj, j.url)" in j01d, "REGRESSION [v176 #1]: Auto thumbCover generation for new AI or uploaded covers missing!")
    check("[v176 3X PARALLEL OPTIMIZER]" in read("www/js/08-covers-neuroai-reader.js") and "maxWorkers = Math.min(3, candidates.length)" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v176 #2]: 3x parallel optimizer missing in 08-covers!")


    # 148. v177 Airtight Dual-Tier Server/Client Lifecycle (True Server thumbOnly Patch + Zero Stale-Thumb Resurrection + Edge HEAD + Zero Redundant Writes) (4 checks -> 782 total!)
    check("[v177 TRUE SERVER DUAL-TIER PATCH]" in wrk and 'tagP === "opt360"' in wrk and "await kcPatchPoemAiBhavUrl(env, origPid, savedUrl, !!thumbOnly, !!skipKvBackup);" in wrk, "REGRESSION [v177/v181 #1]: Server-side thumbOnly or skipKvBackup isolation missing in worker.js!")
    check("[v177 STALE-THUMB GUARD]" in wrk and 'if (!hdChanged && (patched.thumbCover === ""' in wrk and 'req.method === "HEAD" ? new Response(null' in wrk, "REGRESSION [v177 #2]: Stale thumbCover resurrection guard or Edge HEAD optimization missing in worker.js!")
    check("[v177 ZERO-REDUNDANT-WRITE]" in read("www/js/08-covers-neuroai-reader.js") and "if (!p.customCover || opts.force)" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v177 #3]: Zero-redundant-write optimizer or force-AI customCover update missing in 08-covers!")
    check("String(x.thumbCover || \"\").slice(-18)" in read("www/js/00-boot-guards-helpers.js") and 'thumbCover: (clearedAdmCov || (pickedAdmCov && pickedAdmCov !== _exPermCov)) ? ""' in j01d and 'thumbCover: (clearedPubCov || (pickedPubCov && pickedPubCov !== _exPermPub)) ? ""' in j04, "REGRESSION [v177 #4]: Fingerprint thumbCover sync or stale thumbCover clearing on Admin/Poet edit missing!")


    # 149. v178 Live Submit-Success AI Cover Swap + HD Reader Protection from _opt360_ Thumb + Client Fallback Stale-Thumb Clear (2 checks -> 784 total!)
    check('data-kc-poem-id=\\"" + esc(lastPoem.id) + "\\"' in j01d, "REGRESSION [v178 #1]: Live data-kc-poem-id missing on Submit Success preview image in 01d!")
    check('if (isOptThumbUrl && imEl.classList && imEl.classList.contains("reader-bhav-img")) return;' in read("www/js/08-covers-neuroai-reader.js") and 'thumbCover: "",\n                coverLocked: true,' in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v178 #2]: HD .reader-bhav-img protection or fallback thumbCover clear missing in 08-covers!")


    # 150. v179 Zero-Waste Reader Accordion + 15s Resilient HD Download/Share + 1-Row Admin Card Bar + Strict Network Timeouts (4 checks -> 788 total!)
    check("[v179 ZERO-WASTE READER ACCORDION]" in read("www/js/08-covers-neuroai-reader.js") and "[v179 ZERO-WASTE READER]" in read("www/js/11-auth-ota-admin-back.js") and "data-kc-hd-src" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v179 #1]: Expand-on-demand Reader HD accordion missing in 08-covers or 11-auth!")
    check("kcLoadCorsImageForCover(photoUrl, 15000)" in read("www/js/00-boot-guards-helpers.js") and "HD कवर तैयार करने में त्रुटि" in read("www/js/00-boot-guards-helpers.js"), "REGRESSION [v179 #2]: 15s HD export timeout or Download/Share error recovery missing in 00-boot-guards-helpers.js!")
    check(".kc-cine-card .kc-master-quick-bar" in read("www/css/01-core-theme-layout.css") and len(re.findall(r'window\.buildPoemMasterActionsHTML\s*=\s*function', _all_js_v171)) == 1, "REGRESSION [v179 #3]: 1-row Admin poem card action bar CSS or single-owner buildPoemMasterActionsHTML missing!")
    check("var acPin =" in j01d and "var acSp =" in j15 and "var acP =" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v179 #4]: AbortController network timeouts missing in unlockAdmin, kcRunAiDeepSpellingCheck, or kcPostAuthedWorkerJson!")


    # 151. v180 Reader Accordion Final Edge-Case Seal (data-kc-hd-src export fallback + deferred background update + Force-AI mini-thumb refresh) (2 checks -> 790 total!)
    check('domPhoto.getAttribute("data-kc-hd-src")' in read("www/js/00-boot-guards-helpers.js") and 'domCandidate.indexOf("data:image/gif") !== 0' in read("www/js/00-boot-guards-helpers.js"), "REGRESSION [v180 #1]: data-kc-hd-src fallback or transparent GIF guard missing in kcCompositeRealPhotoCoverToDataUrl()!")
    check('var parAcc = imEl.closest ? imEl.closest("details.kc-reader-cover-accordion") : null;' in read("www/js/08-covers-neuroai-reader.js") and 'if (th.getAttribute("src") !== fastMiniFinal) {' in read("www/js/11-auth-ota-admin-back.js"), "REGRESSION [v180 #2]: Collapsed accordion guard in 08-covers or Force-AI mini-thumb refresh in 11-auth missing!")


    # 152. v181 Zero-KV-Clobber Auto-Thumb-Recovery + Off-Screen Download Cancel + CORS Content-Length Expose + Kosh kSig Thumb Sync (3 checks -> 793 total!)
    check("[v181 AUTO-THUMB-RECOVER]" in wrk and "[v181 ZERO-KV-CLOBBER]" in wrk and '"Access-Control-Expose-Headers": "Content-Length"' in wrk, "REGRESSION [v181 #1]: Auto-thumb catalog_meta v181 tag, batchMode skipKvBackup, or CORS Content-Length expose missing in worker.js!")
    check("batchMode: true" in read("www/js/08-covers-neuroai-reader.js") and "data-kc-hd-fb" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v181->v261 #2]: batchMode atomic purge or HD cover fallback missing in 08-covers!")
    check("_kThumbCnt" in j04, "REGRESSION [v181 #3]: thumbCover count missing in Kavya Kosh kSig!")


    # 153. v182 Listener-Safe Off-Screen Cover Cancel + Queue Dedupe + kcDedupeListById thumbCover Preservation (2 checks -> 795 total!)
    check('curS.indexOf("data:image/gif") === 0' in read("www/js/08-covers-neuroai-reader.js") and "[v261 HD-COVER FALLBACK]" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v182->v261 #1]: Stuck transparent GIF self-healer or HD fallback missing in 08-covers!")
    check("if (!_hdChgDd && !base.thumbCover) base.thumbCover" in j01a, "REGRESSION [v182 #2]: thumbCover preservation missing in kcDedupeListById()!")


    # 154. v183 Swar-Sabha 8-Pillar Surgical Maturity Guards (8 checks -> 803 total!)
    _j09c_v183 = read("www/js/09c-swarsabha-sfu-webrtc.js")
    _j09d_v183 = read("www/js/09d-swarsabha-rooms-moderation.js")
    _j09e_v183 = read("www/js/09e-swarsabha-ui-renderer.js")
    check("[v183 CREATOR-2ND-PHONE + EMERGENCY ADMIN END]" in j09b and "function ssCanEndRoom(room, me)" in j09b and "!endAuth.isHost && !endAuth.isAdmin" in wrk and "⏹️ समाप्त (एडमिन)" in _j09e_v183, "REGRESSION [v183 #1]: 2nd-phone creator end or emergency Admin end missing in 09b/09e/worker.js!")
    check("[v183 SFU BITRATE + ROOM SYNC]" in _j09d_v183 and "if (ssState.sfuActive && ssState.sfuPc) applySenderBitrate(ssState.sfuPc);" in _j09d_v183 and '"netMode"' in wrk, "REGRESSION [v183 #2]: SFU bitrate sync or netMode Edge/Firestore sync missing!")
    check("[v183 EDGE-SYNCED READ-PAD PIN]" in _j09d_v183 and "ssSyncRoomMetaToEdge({ pinnedTitle: pinT, pinnedPoet: pinPt, pinnedText: pinBody });" in _j09d_v183, "REGRESSION [v183 #3]: ssPinReadPadToStage() Edge + activeRoom sync missing in 09d!")
    check("[v183 HYBRID-STATE GUARD]" in _j09d_v183 and "[v183 HYBRID-STATE RECOVERY]" in _j09d_v183 and "ssState._escalateToSpeakerListeners(" in _j09d_v183, "REGRESSION [v183 #4]: Promotion mic-denial hybrid-state recovery missing in 09d!")
    check("[v183 ZERO-KV CHAT COUNTER]" in wrk and "const _ssRoomChatMetaMem = new Map();" in wrk and "[v183 LISTENER UNREAD CHAT BADGE]" in _j09c_v183 and "incChat: true" in _j09d_v183, "REGRESSION [v183 #5]: Zero-KV Listener unread chat badge missing in worker.js/09c/09d!")
    check("[v183 MULTI-SPEAKER RECOVERY FROM DIRECT FALLBACK]" in j09b and "[v183 60s CRASH CHECKPOINT]" in j09b and "function ssMergeAudioBlobsToMp3(" in j09b and "ssDownloadRecordingCheckpoint()" in _j09d_v183, "REGRESSION [v183 #6]: Multi-speaker direct-fallback recovery or 60s IndexedDB crash checkpoint missing in 09b/09d!")
    check("[v183 BALANCED GHOST TIMEOUT]" in j09b and "sp.onPhoneCall ? 1200000 : 300000" in _j09c_v183 and "pd.onPhoneCall ? 1200000 : 300000" in _j09d_v183, "REGRESSION [v183 #7]: Balanced 5-min normal / 20-min phone-call ghost timeout missing!")
    check("[v183 HOLD-TO-PAUSE + EXPANDABLE READ PAD]" in _j09d_v183 and "window.ssToggleReadExpand()" in _j09e_v183 and "max-height: 86dvh !important;" in read("www/css/02-social-rtc-swarsabha.css") and "[v183 CLEAN DEDUPED CONTROLS]" in _j09e_v183, "REGRESSION [v183 #8]: Expandable 70dvh read pad, hold-to-pause auto-scroll, or deduped controls missing!")


    # 155. v184 Chhand Ganak & Arooz Taqti 8-Pillar Surgical Maturity Guards (8 checks -> 811 total!)
    _j04_v184 = j04
    _j05_v184 = read("www/js/05-arooz-taqti-and-guru.js")
    check('"आकर": ["22"]' in _j05_v184 and '"जाकर": ["22"]' in _j05_v184 and '"हँसना": ["2d"]' in _j05_v184 and '"फँसना": ["2d"]' in _j05_v184 and '"समझिए": ["21d"]' in _j05_v184, "REGRESSION [v184 #1]: AROOZ_LEX weight fixes missing in 05-arooz!")
    check("बुलाती है मगर जाने का नईं\\nये दुनिया है इधर जाने का नईं" in _j05_v184 and "185 बह्र कोष" not in _j05_v184 and "185 मानक उर्दू" not in _j05_v184, "REGRESSION [v184 #2]: rb_hazaj_musaddas_majboob sher or dynamic BAHARS.length missing in 05-arooz!")
    check("[v184 EXACT-SPAN TOKENIZER]" in _j05_v184 and "[v184 SPAN-SAFE AUTO-FIXER]" in _j05_v184 and "ln.replace(orig, repl)" not in _j05_v184, "REGRESSION [v184 #3]: Exact character-span Auto-Fixer missing or unsafe ln.replace(orig, repl) returned in 05-arooz!")
    check("[v184 ENGLISH-SAFE BAHAR KOSH DETECT]" in _j05_v184 and 'data-chhand-tab=\\"urdu\\"' in _j04_v184 and 'data-urdu-sub=\\"bahar\\"' in _j04_v184 and "prompt(" not in _j05_v184 and "[v184 THEME-NATIVE AROOZ WEIGHT MODAL]" in _j05_v184, "REGRESSION [v184 #4]: English-safe Bahar Kosh detection or prompt-free theme modal missing!")
    check("[v184 SHORT-FORM POETRY SHIELD]" in _j04_v184 and "isShortFormPoetry" in _j04_v184, "REGRESSION [v184 #5]: Haiku / Tanka / short-Geet pre-parser shield missing in 04-chhand!")
    check("[v184 CLASSICAL DOHA 21 LAW]" in _j04_v184 and 'la.lastTwoW !== "21" && la.lastTwoW !== "12"' not in _j04_v184 and "धूर के’ बाठी" not in _j04_v184 and "धूर के बाठी" in _j04_v184, "REGRESSION [v184 #6]: Classical Doha '21' rule or clean Kundaliya text missing in 04-chhand!")
    check("[v184 SINGLE-OWNER BAHAR OPTGROUP]" in _j04_v184 and "[v184 QUICK TARGET FILTER]" in _j04_v184 and "kc-target-filter-input" in _j04_v184 and "[v184 SINGLE-OWNER DEDUPED TARGET SELECT]" in _j05_v184, "REGRESSION [v184 #7]: Deduplicated target dropdown or quick target filter missing in 04/05!")
    check("schedLiveBar" in _j05_v184 and "kcReplaceWordByExactSpan" in read("scripts/kc-behavioral-verifier.mjs"), "REGRESSION [v184 #8]: Throttled typing bar or v184 verifier tests missing!")


    # 156. v185 Chaupal Social & Calling 7-Pillar Surgical Maturity Guards (7 checks -> 818 total!)
    _j01c_v185 = read("www/js/01c-core-calling-social.js")
    _j12_v185 = read("www/js/12-rtc-calling-screenshare.js")
    check("[v185 UNIFIED DM SCHEMA]" in _j01c_v185 and 'scope: "dm",' in _j01c_v185 and "m.senderEmail || m.fromEmail" in _j01c_v185 and "m.receiverEmail || m.toEmail" in _j01c_v185, "REGRESSION [v185 #1]: Unified 1-on-1 Direct Chat schema missing in 01c!")
    check("[v185 UNIFIED GROUP CHAT SCHEMA]" in _j01c_v185 and 'scope: "group",' in _j01c_v185 and 'cloudSaveDoc("social_chats", msgId, grpDocObj)' in _j01c_v185 and "Array.isArray(curGroup.messages)" in _j01c_v185, "REGRESSION [v185 #2]: Unified social_chats Group Chat schema or legacy g.messages dedupe missing in 01c!")
    check("[v185 UNIFIED PERMISSION SCHEMA]" in _j01c_v185 and "r.targetEmail || r.toEmail" in _j01c_v185 and "Array.isArray(g.invitedEmails)" in _j01c_v185 and "g.invites" in _j01c_v185, "REGRESSION [v185 #3]: Unified Group Invite or Permission Request schema missing in 01c!")
    check("[v185 REAL PRIVACY CHECK]" in _j01c_v185 and "var approvedPeer = activePeerEm ? isPeerApprovedByTarget(activePeerEm, me.email) : true;" in _j01c_v185 and "getMySocialPermissionConfig(me.email)" in _j01c_v185 and "var approvedPeer = true;" not in _j01c_v185, "REGRESSION [v185 #4]: Real Privacy Settings check or getMySocialPermissionConfig(me.email) missing in 01c!")
    check("[v185 ZERO-GHOST-RING]" in _j01c_v185 and 'stopChaupalCallSession(false, "media_failed")' in _j01c_v185 and 'endedReason: isMediaFailEnd ? "media_failed"' in _j01c_v185, "REGRESSION [v185 #5]: Ghost-ring media_failed room cleanup missing in 01c!")
    check("[v185 VAD LOCAL TILE & REAL AUDIO-LEVEL]" in _j01c_v185 and 'document.getElementById("kc-tile-local_" + myKey)' in _j01c_v185 and "st.audioLevel > 0.02" in _j01c_v185 and "chaupalSocialState.peerSpeaking[pe] || hasLiveAudio" not in _j01c_v185 and 'source: "rtc12"' in _j12_v185, "REGRESSION [v185 #6]: Real inbound-rtp audioLevel VAD, kc-tile-local_ fix, or 12-rtc stats coordination missing!")
    check("attachMediaToDom" not in _j01c_v185 and "[v185 CALL-STAGE PERMANENT COVER]" in _j01c_v185 and "window.kcGetPermanentCoverUrl(pm)" in _j01c_v185 and 'roomsCol.where("status", "==", "ringing")' in _j01c_v185, "REGRESSION [v185 #7]: attachMediaToDom fix, permanent call-stage poem cover, or backward-compatible ringing listener missing in 01c!")


    # 157. v186 Studio Pro 7-Pillar Surgical Maturity Guards (7 checks -> 825 total!)
    _j02_v186 = read("www/js/02-studio-pro.js")
    _j01b_v186 = read("www/js/01b-core-literature-corner.js")
    check("[v186 MULTI-GUEST SAFE RECORDING]" in _j02_v186 and "function kcIsStudioMultiGuestActive(" in _j02_v186 and "var isMultiGuestNow = kcIsStudioMultiGuestActive(st);" in _j02_v186, "REGRESSION [v186 #1]: Multi-guest recording routing away from solo native recorder missing in 02-studio-pro.js!")
    check("[v186 PRESERVE EXTERNAL/VMIX LIVE IN GALLERY]" in _j02_v186 and 'category: "सजीव प्रसारण संग्रह"' in _j02_v186 and "isLive: false," in _j02_v186, "REGRESSION [v186 #2]: vMix/External live save-to-gallery preservation missing in finalizeStudioLive()!")
    check("[v186 FB 15s ABORT TIMEOUT]" in _j02_v186 and "15000" in _j02_v186 and ".finally(function() { window._kcRtmpStartingNow = false; })" in _j02_v186, "REGRESSION [v186 #3]: Facebook 15s AbortController timeout or _kcRtmpStartingNow .finally() reset missing in 02-studio-pro.js!")
    check("[v186 P2P VIEWER CAP & STALE CLEANUP]" in _j02_v186 and "var MAX_LIVE_RTC_PEERS = 6;" in _j02_v186 and "relayOnly: true" in _j02_v186 and "if (d.relayOnly)" in _j02_v186, "REGRESSION [v186 #4]: MAX_LIVE_RTC_PEERS=6 cap, 8s stale cleanup, or viewer relayOnly switch missing in 02-studio-pro.js!")
    check("[v186 REAL MULTI-GUEST ICE RESTART]" in _j02_v186 and "function kcTriggerStudioIceRestart(" in _j02_v186 and "createOffer({ iceRestart: true" in _j02_v186 and "hostRestartOffer" in _j02_v186, "REGRESSION [v186 #5]: Real ICE restart createOffer({iceRestart:true}) renegotiation missing in 02-studio-pro.js!")
    check("[v186 STORAGE LAZY-INIT ORDER]" in _j02_v186 and "[v186 REAL BALANCED FIT MODE]" in _j02_v186 and 'isBalanced ? "center 22%" : "center center"' in _j02_v186, "REGRESSION [v186 #6]: Firebase Storage lazy-init order fix or real fitMode:'balanced' missing in 02-studio-pro.js!")
    check("[v186 SINGLE-OWNER VIDEO PLAYER & GALLERY]" in _j01b_v186 and "function openVideoPlayer(" not in _j01b_v186 and "function closeVideoModal(" not in _j01b_v186 and "function renderVideosPane(" not in _j01b_v186 and "window.kcOpenStudioLiveVideoPlayer = openVideoPlayer;" in _j02_v186, "REGRESSION [v186 #7]: Duplicate legacy video player/gallery functions returned in 01b-core-literature-corner.js!")


    # 158. v187 Core Security, Admin, Messages, PDF Cleanup, Native Guard, Forms, Corner & Reader UX Guards (8 checks -> 833 total!)
    _j01a_v187 = read("www/js/01a-core-cloud-state.js")
    _j01b_v187 = read("www/js/01b-core-literature-corner.js")
    _j01d_v187 = read("www/js/01d-core-reader-admin-prosody.js")
    _j03_v187  = read("www/js/03-push-pdf-master.js")
    check('data-kc-poet-id=\\"' in _j01b_v187 and 'data-kc-poet-name=\\"' in _j01b_v187 and "[v187 EXACT-DOM POET TARGETING]" in _j03_v187 and "var card = cards[i];" not in _j03_v187, "REGRESSION [v187 #1]: Exact DOM poet targeting missing or unsafe index cards[i] returned in 01b/03!")
    check("[v187 SINGLE-OWNER ADMIN PROMOTE/DEMOTE]" in _j01d_v187 and "var _origRenderAdminStudio" not in _j03_v187 and "window.isPoetAlreadyAdmin(pt)" in _j01d_v187, "REGRESSION [v187 #2]: Single-owner Admin Studio promote/demote button missing or _origRenderAdminStudio wrapper returned!")
    check("[v187 UNIFIED MEMBER-ADMIN MESSAGE]" in _j01b_v187 and "m.body || m.message || m.text" in _j01d_v187 and "m.body || m.message || m.text" in _j01b_v187 and "[v187 MEMBER OWN MESSAGES SYNC]" in _j01a_v187 and "totalAdmPending" in _j01b_v187, "REGRESSION [v187 #3]: End-to-end member-to-admin messages schema, member sync, or admin pending badge missing!")
    check("[v187 PDF CHUNK + IDB CLEANUP]" in _j01d_v187 and 'doc("ebooks").collection("items").doc(id).collection("pdf_chunks")' in _j01d_v187 and "function deletePdfFromIndexedDb(id)" in _j01d_v187, "REGRESSION [v187 #4]: Real PDF subcollection chunk cleanup or IndexedDB delete missing in deleteEbook()!")
    check("[v187 NATIVE ANDROID GUARD]" in _j03_v187 and "[v187 ZERO-NOOP CALL STACK]" in _j03_v187 and "_origStartCallSession" not in _j03_v187 and "_origInviteMember" not in _j03_v187 and "_origPushNotif" not in _j03_v187, "REGRESSION [v187 #5]: Native Android push/40Hz guard or removal of dead dispatchCloudPushPayload wrappers missing in 03!")
    check("function submitPublicPoem(" not in _j01d_v187 and "glossary: _normAp(p.glossary || (exPub && exPub.glossary) || \"\")" in _j01d_v187 and "_photoExplicitlyCleared" in _j01d_v187 and "_photoExplicitlyCleared" in read("www/js/04b-chhand-mukt-riddles-jayanti.js") and "pt._photoExplicitlyCleared ? \"\"" in _j01d_v187, "REGRESSION [v187 #6]: Inline profile, glossary preservation in approvePendingPoem, or photo-clear guard missing in 01d/04b!")
    check("function renderChaupalSahityaCorner(" not in _j01b_v187 and "function generateAutoBhavImage(" not in _j01a_v187 and 'note: "कृष्णभक्त महाकवि"' in _j01b_v187 and 'm: 10, d: 11, name: "अल्लामा इक़बाल"' not in _j01b_v187, "REGRESSION [v187 #7]: Chaupal Sahitya corner curated poets, Bhav-card word-wrap, or Jayanti data fix missing!")
    check("[v187 READER SCROLL & VIEW PRESERVATION]" in _j01d_v187 and "skipViewCount: true, preserveScroll: true" in _j01d_v187 and 'id=\\"reader-fav-btn\\"' in _j01d_v187 and "buildProfileChatCallButtonsHTML(pt)" in _j01b_v187, "REGRESSION [v187 #8]: Reader scroll/view preservation, in-place favorite button, or Poet Detail chat/call buttons missing!")


    # 159. v188 Deep Full-App Audit Seal (Account-Del Wipe + 0-Rebuild Recitation Sync + Bounded Call/FCM Reads + 8s Dict Timeouts + myMessages Trim) (6 checks -> 839 total!)
    check("[v188 FULL ACCOUNT-DEL WIPE]" in read("www/js/14-native-app-ui.js") and "window.signOutAccount()" in read("www/js/14-native-app-ui.js") and "window.signOutUser" not in read("www/js/14-native-app-ui.js"), "REGRESSION [v188 #1]: Account deletion must invoke canonical signOutAccount() (not undefined signOutUser) in 14-native-app-ui.js!")
    check("[v188 ZERO-REBUILD RECITATION SYNC]" in read("www/js/09a-diary-voice-engagement.js") and 'window.kcPurgeEdgeCatalog("poems", "", pObj || null)' in read("www/js/09a-diary-voice-engagement.js") and 'window.kcPurgeEdgeCatalog("poems", "", pObj)' in read("www/js/09a-diary-voice-engagement.js"), "REGRESSION [v188 #2]: In-place KV upsert for voice recitation save/delete missing in 09a!")
    check("[v188 BOUNDED CALL LISTENERS]" in read("www/js/01c-core-calling-social.js") and 'roomRef.collection("chat").orderBy("createdAt", "desc").limit(50)' in read("www/js/01c-core-calling-social.js") and 'roomRef.collection("reactions").orderBy("createdAt", "desc").limit(20)' in read("www/js/01c-core-calling-social.js"), "REGRESSION [v188 #3]: Bounded .limit(50)/.limit(20) on call chat & reactions listeners missing in 01c!")
    check("[v188 DICT FETCH TIMEOUT]" in read("www/js/06-maha-shabdakosh.js") and "function kcFetchDictTimeout(" in read("www/js/06-maha-shabdakosh.js") and "kcFetchDictTimeout(getWorkerBaseUrl()" in read("www/js/06-maha-shabdakosh.js"), "REGRESSION [v188 #4]: 8s AbortController timeout helper missing on dictionary fetches in 06-maha-shabdakosh.js!")
    check("[v188 BOUNDED ADMIN PUSH DIAG]" in read("www/js/11-auth-ota-admin-back.js") and 'doc("fcm_tokens").collection("items").limit(100).get()' in read("www/js/11-auth-ota-admin-back.js"), "REGRESSION [v188 #5]: .limit(100) missing on fcm_tokens diagnostic query in 11-auth!")
    check('String(m.senderEmail || "").toLowerCase().trim() === emClean' in read("www/js/01b-core-literature-corner.js"), "REGRESSION [v188 #6]: Trimmed emClean match missing in 01b myMessages filter!")


    # 160. v189 Security, Play Store Policy, Admin DOM, Unified Back, Voice Recitation & Atomic Like Guards (8 checks -> 847 total!)
    _j11_v189  = read("www/js/11-auth-ota-admin-back.js")
    _j14_v189  = read("www/js/14-native-app-ui.js")
    _j09a_v189 = read("www/js/09a-diary-voice-engagement.js")
    _j02_v189  = read("www/js/02-studio-pro.js")
    _j01d_v189 = read("www/js/01d-core-reader-admin-prosody.js")
    check("[v189 BALANCED ADMIN CARD DOM]" in _j11_v189 and '<div class=\\"kc-admin-poet-box\\">' in _j11_v189, "REGRESSION [v189 #1]: Missing opening <div class='kc-admin-poet-box'> in kcBuildAdminMemberCardHTML()!")
    check("[v189 ADMIN-ONLY FCM DIAG GUARD]" in _j11_v189 and "function kcIsVerifiedAdminActor11()" in _j11_v189 and "(kcIsMasterAdminNow() || isVerifiedAdminEmail(boundEm))" in _j11_v189, "REGRESSION [v189 #2]: Admin-only FCM device list / test-ring security guard missing in 11-auth!")
    check("[v189 COMPLETE PLAY STORE ACCOUNT DELETION]" in _j14_v189 and 'var suserDocId = "suser_" + em.replace(/[^a-zA-Z0-9_@.-]/g, "_");' in _j14_v189 and "window.__KC_EXPLICIT_LOGOUT__ = true;" in _j14_v189 and '"kc_instant_auth_session_v1"' in _j14_v189, "REGRESSION [v189 #3]: Complete Play Store Account Deletion (suser_*, poets anonymization, explicit logout) missing in 14!")
    check("[v189 PLAY STORE BOOT OTA GUARD]" in _j11_v189 and "!window.KC_PLAY_STORE_BUILD && savedEpochFlag > window.KC_BUILD_EPOCH" in _j11_v189 and "kcOpenInAppPolicyModal(\\'privacy\\')" in _j14_v189 and "kcOpenInAppPolicyModal(\\'child_safety\\')" in _j14_v189 and "[v189 UGC ADMIN ALERT]" in _j14_v189 and "[v189 ADMIN-ONLY UGC RESOLVE]" in _j14_v189, "REGRESSION [v189 #4]: Play Store boot OTA guard, in-app policy modal buttons, or UGC admin alert/guard missing!")
    check("[v189 CORRECT CALL RESTORE FN]" in _j11_v189 and "toggleCallOverlayMinimize" not in _j11_v189 and "[v189 DEDUPLICATED BACKBUTTON LISTENER]" in _j11_v189 and "[v189 AUTO-EXIT VIDEO FULLSCREEN]" in _j02_v189 and "window.kcCloseGlobalSearchModal = function()" in _j14_v189, "REGRESSION [v189 #5]: Unified back call-restore, deduplicated backbutton, closeVideoModal fullscreen exit, or global search syncModalOpenClass missing!")
    check("[v189 VOICE RECITATION AUTH GUARD]" in _j09a_v189 and "[v189 READER-CLOSE MIC CLEANUP]" in _j09a_v189 and "[v189 SINGLE AUDIO PLAYER]" in _j09a_v189 and "window.kcStopActiveVoiceRecitationNow()" in _j01d_v189, "REGRESSION [v189 #6]: Voice recitation auth guard, reader-close mic stop, or single-audio-player fix missing!")
    check("[v189 ZERO-1MB-CRASH & ZERO-PUBLIC-OVERWRITE]" in _j09a_v189 and "eng_public_shared" not in _j09a_v189 and "function kcStripHeavyRecitations(" in _j09a_v189, "REGRESSION [v189 #7]: saveEngState() Base64 stripping or eng_public_shared elimination missing in 09a!")
    check("[v189 ATOMIC VIDEO LIKE]" in _j11_v189 and "firebase.firestore.FieldValue.increment(delta)" in _j11_v189, "REGRESSION [v189 #8]: Atomic FieldValue.increment video like update missing in 11-auth!")


    # 161. v190 Orthography, i18n, Precision Shabdakosh, Vidha-Guide, Anushtup/Upajati & Impressions Guards (7 checks -> 854 total!)
    _j15_v190 = read("www/js/15-i18n-dates-orthography.js")
    _j08_v190 = read("www/js/08-covers-neuroai-reader.js")
    _j06_v190 = read("www/js/06-maha-shabdakosh.js")
    _j07_v190 = read("www/js/07-sahitya-vidha-guide.js")
    _j13_v190 = read("www/js/13-impressions-wizard-prosody-plus.js")
    _j04_v190 = j04
    check("[v190 FUTURE-TENSE & UU-CHANDRABINDU RULE]" in _j15_v190 and '["बांधवों","बान्धवों"]' in _j15_v190 and '["बांधव्य","बान्धव्य"]' in _j15_v190 and '["अंताक्षरी", "अन्त्याक्षरी"]' in _j15_v190 and "window.openReader(p.id, { skipViewCount: true, preserveScroll: true })" in _j15_v190, "REGRESSION [v190 #1]: Future-tense chandrabindu, बांधवों/बान्धवों, अन्त्याक्षरी unity, or reader scroll preservation missing in 15!")
    check("[v190 VERSION-AGNOSTIC EN_PAIRS]" in _j15_v190 and "संस्करण v1.0.1" not in _j15_v190 and "[v190 ZERO-TIMER-MUTATION-STORM]" in _j15_v190 and "kcTogglePoetryOrthoDisplay()" in _j08_v190, "REGRESSION [v190 #2]: Version-agnostic EN_PAIRS, Devanagari characterData filter, or Reader Studio ortho toggle missing!")
    check("[v190 ACTIVE V2605 PRECISION PIPELINE]" in _j06_v190 and "window.runDictSearchNow = runDictSearchNow;" in _j06_v190 and "[v190 ADMIN-ONLY DICT ADD]" in _j06_v190 and "adminVerified: true" in _j06_v190 and "function kcAutoContributeWordToCloud(" not in _j06_v190, "REGRESSION [v190 #3]: Active v2605 Shabdakosh pipeline, adminVerified guard, or removal of dead kcAutoContributeWordToCloud missing in 06!")
    check("[v190 ZERO-RACE GURU MERGE]" in _j07_v190 and "[v190 ZERO-DOUBLE-ANALYSIS CACHE]" in _j07_v190 and "}, 90);" not in _j07_v190, "REGRESSION [v190 #4]: KC_GURU_HOOKS post-batch merge or buildPoemAnalysisHTML cache missing in 07!")
    check("[v190 ENGLISH-SAFE VIDHA/URDU TAB DETECT]" in _j07_v190 and 'subTxt.indexOf("विधा")' not in _j07_v190 and 'subTxt.indexOf("उर्दू")' not in _j07_v190 and "[v190 ENGLISH-SAFE VIDHA COMPENDIUM DETECT]" in _j13_v190 and 'subTxt.indexOf("विधा")' not in _j13_v190, "REGRESSION [v190 #5]: English-safe Vidha/Urdu tab detection missing in 07 or 13!")
    check("सुख दीप जलेगा।\\n" in _j13_v190 and "नव फूल खिलेगा॥" in _j13_v190 and "जले गा" not in _j13_v190 and "[v190 SAFE ANUSHTUP_8 & UPAJATI_11 DIAGNOSTICS]" in _j04_v190, "REGRESSION [v190 #6]: v_sundari_savaiya typo fix or ANUSHTUP_8/UPAJATI_11 safe diagnostics missing!")
    check('"tab-sahitya", "tab-favorites"' in _j13_v190, "REGRESSION [v190 #7]: tab-sahitya & tab-favorites missing from 13 Impression MutationObserver!")


    # 162. v191 RTC Packet-Loss, Screen-Share, Vault Guard/Cache, Neuro-AI Scroll, HOF 30KB Thumb, ID-Badges & 24h Probe/Quota Guards (7 checks -> 861 total!)
    _j12_v191 = read("www/js/12-rtc-calling-screenshare.js")
    _j08_v191 = read("www/js/08-covers-neuroai-reader.js")
    _j10_v191 = read("www/js/10-telemetry-ranking-shelves.js")
    check("[v191 SEPARATE AUDIO/VIDEO PACKET-LOSS TRACKING]" in _j12_v191 and "_hPrevLostAudio" in _j12_v191 and "_hPrevRecvVideo" in _j12_v191 and "meta._hPrevLost =" not in _j12_v191, "REGRESSION [v191 #1]: Separate Audio/Video inbound-rtp packet-loss trackers missing in 12-rtc!")
    check("[v191 AUDIO-CALL SCREEN-SHARE CLEAN STOP]" in _j12_v191 and "vidSender.replaceTrack(null)" in _j12_v191 and "[v191 CALL-REC VIDEO MODE FIX]" in _j12_v191 and "_lastRecoverTsByPeer = {};" in _j12_v191, "REGRESSION [v191 #2]: Audio-call screen-share replaceTrack(null), activeCallSession.type fix, or _lastRecoverTsByPeer reset missing in 12-rtc!")
    check("[v191 VAULT CACHE FULL INVALIDATION]" in _j08_v191 and "_kcFsVaultCache = { ts: 0, all: null };" in _j08_v191 and "[v191 VAULT __ALL__ GUARD]" in _j08_v191 and 'catId === "__ALL__"' in _j08_v191 and 'try { input.value = ""; } catch (eClrUp) {}' in _j08_v191, "REGRESSION [v191 #3]: Vault __ALL__ guard, _kcFsVaultCache invalidation, or phone cover input.value reset missing in 08!")
    check("[v191 NEURO-AI AUTO-SCROLL]" in _j08_v191 and 'id=\\"kc-ai-chat-scroll\\"' in _j08_v191 and "window.kcClearAiStudioChat = function()" in _j08_v191 and "[v191 READER FONT BUTTON SYNC]" in _j08_v191 and 'b.getAttribute("data-rs-font") === effFont' in _j08_v191, "REGRESSION [v191 #4]: Neuro-AI chat auto-scroll/clear or Reader effFont button sync missing in 08!")
    check("[v191 HOF 30KB THUMB PRIORITY]" in _j10_v191 and "window.kcGetCardCoverUrlForPoem(fullP)" in _j10_v191, "REGRESSION [v191 #5]: Hall of Fame 30KB thumbCover priority missing in 10!")
    check("[v191 ID-BASED TOP POEM BADGES]" in _j10_v191 and "[v191 ID-FIRST POET MATCHING]" in _j10_v191 and 'card.getAttribute("data-kc-imp-id")' in _j10_v191 and 'card.getAttribute("data-kc-poet-id")' in _j10_v191, "REGRESSION [v191 #6]: data-kc-imp-id poem badges or data-kc-poet-id poet matching missing in 10!")
    check("[v191 24H WORKER AI PROBE CACHE]" in _j10_v191 and "86400000" in _j10_v191 and "[v191 QUOTA & PRIVACY SAFE ACTIVITY LOG]" in _j10_v191 and 'kcLogActivity("comment"' not in _j10_v191 and 'kcLogActivity("call"' not in _j10_v191, "REGRESSION [v191 #7]: 24h Worker AI probe cache or quota/privacy-safe kcLogActivity missing in 10!")


    # 163. v192 Android Native 10-File Hardening Guards (7 checks -> 868 total!)
    _j_rtmp = read("native-src/android/java/KavyaRtmpLiveActivity.java")
    _j_mix  = read("native-src/android/java/KavyaBroadcastAudioMixer.java")
    _j_gl   = read("native-src/android/java/KavyaGlEncoderBridge.java")
    _j_ong  = read("native-src/android/java/KavyaOngoingCallService.java")
    _j_ica  = read("native-src/android/java/IncomingCallActivity.java")
    _j_ics  = read("native-src/android/java/KavyaIncomingCallService.java")
    _j_fcm  = read("native-src/android/java/KavyaFirebaseMessagingService.java")
    _j_car  = read("native-src/android/java/KavyaCallActionReceiver.java")
    _j_nh   = read("native-src/android/java/KavyaNotificationHelper.java")
    _j_ovl  = read("native-src/android/java/KavyaBroadcastOverlayRenderer.java")
    check("[v192 ZERO-COPY DIRECT MEDIASTORE MUXER]" in _j_rtmp and "[v192 CLEAN EOS DRAIN]" in _j_rtmp and "[v192 ANR-FREE BACKGROUND GALLERY COPY]" in _j_rtmp and "if (activityClosing.get()) { try { device.close();" in _j_rtmp and "attachDrawerScrollMemory(" in _j_rtmp, "REGRESSION [v192 #1]: Direct MediaStore muxer, clean EOS drain, BG gallery copy, camera leak guard, or drawer scrollX missing in KavyaRtmpLiveActivity!")
    check("private boolean decodeFileIntoRing(" in _j_mix and "[v192 THREAD-SAFE RING & ZERO-GC MONBUF]" in _j_mix and "reusableMonBuf" in _j_mix and "at.pause(); at.flush();" in _j_mix, "REGRESSION [v192 #2]: Finite decodeFileIntoRing, ringLock, monitorTrack pause/flush, or reusableMonBuf missing in KavyaBroadcastAudioMixer!")
    check("[v192 SHADER PASSTHROUGH FALLBACK]" in _j_gl and "CAM_FRAG_SHADER_PASSTHROUGH" in _j_gl and "GLES20.glGetShaderiv(vs, GLES20.GL_COMPILE_STATUS" in _j_gl and "GLES20.glDeleteShader(vs);" in _j_gl, "REGRESSION [v192 #3]: GL shader compile/link status checks, glDeleteShader, or passthrough fallback missing in KavyaGlEncoderBridge!")
    check("[v192 LISTENER MEDIA_PLAYBACK FGS]" in _j_ong and "ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK" in _j_ong and "dispatchSwarSabhaLeaveInternal(1200L)" in _j_ong and "new JSONObject()" in _j_ong and 'android:foregroundServiceType="microphone|camera|mediaPlayback"' in read("scripts/configure-android-project.py"), "REGRESSION [v192 #4]: Listener mediaPlayback FGS or JSONObject+join(1200) leave missing in KavyaOngoingCallService!")
    check("[v192 LOCKSCREEN ZERO-PIN-PROMPT]" in _j_ica and "[v192 STALE RING RACE GUARD]" in _j_ica and "public static volatile String activeRingRoomId" in _j_ics, "REGRESSION [v192 #5]: Lockscreen PIN fix or activeRingRoomId race guard missing in IncomingCallActivity/KavyaIncomingCallService!")
    check("[v192 ROOM-MATCHED CALL-END GUARD]" in _j_fcm and "[v192 API33+ RINGTONE VIBRATION ATTRIBUTES]" in _j_ics and "[v192 LOCKED-ONLY FULLSCREEN ACTIVITY]" in _j_ics and "[v192 INSTANT CALLER DECLINE SIGNAL]" in _j_car and "goAsync()" in _j_car, "REGRESSION [v192 #6]: Room-matched call_ended, API33+ USAGE_RINGTONE vibration, locked-only fullscreen launch, or goAsync decline missing!")
    check("[v192 ATOMIC NOTIF SEQ & MONOCHROME ICON]" in _j_nh and "STD_NOTIF_SEQ.incrementAndGet()" in _j_nh and "FLAG_ACTIVITY_REORDER_TO_FRONT" in _j_nh and "ic_stat_kavya.xml" in read("scripts/configure-android-project.py") and "[v192 CLEAN LOWER-THIRD SEPARATOR]" in _j_ovl and "android.text.TextUtils.ellipsize" in _j_ovl and "public void release()" in _j_ovl, "REGRESSION [v192 #7]: AtomicInteger notif ID, ic_stat_kavya, clean lower-third, TextUtils.ellipsize, or overlay release() missing!")


    # 164. v193 RTMP Publisher & LiveService 7-Pillar Networking, Security & FGS Guards (7 checks -> 875 total!)
    _j_pub = read("native-src/android/java/KavyaRtmpPublisher.java")
    _j_svc = read("native-src/android/java/KavyaRtmpLiveService.java")
    check("[v193 ZERO-0MS-RECONNECT-LOOP GUARD]" in _j_pub and 'if (running.get() && !isLiveNow.get()) {' in _j_pub and 'throw new IOException("सर्वर ने कनेक्शन बंद किया");' in _j_pub, "REGRESSION [v193 #1]: 0ms infinite reconnect loop guard missing in KavyaRtmpPublisher!")
    check("[v193 DEADLOCK-FREE WRITELOCK & STALLED-WRITE WATCHDOG]" in _j_pub and "writeLock.tryLock(400L, TimeUnit.MILLISECONDS)" in _j_pub and "raw.setKeepAlive(true);" in _j_pub and "[v193 12s STALLED-WRITE WATCHDOG]" in _j_pub, "REGRESSION [v193 #2]: ReentrantLock 400ms stop() guard, TCP keepalive, or 12s write watchdog missing in KavyaRtmpPublisher!")
    check("[v193 SMART LATEST-GOP CONGESTION DROP]" in _j_pub and "int lastKeyIdx = -1;" in _j_pub and "if (lastKeyIdx > 0)" in _j_pub and "listener.onNeedKeyframe(id);" in _j_pub, "REGRESSION [v193 #3]: Smart latest-GOP congestion drop missing in KavyaRtmpPublisher.enqueueMedia()!")
    check("[v193 RTMPS TLS HOSTNAME VERIFICATION & ZERO-LEAK HANDSHAKE]" in _j_pub and 'params.setEndpointIdentificationAlgorithm("HTTPS");' in _j_pub and "HttpsURLConnection.getDefaultHostnameVerifier().verify(p.host, ssl.getSession())" in _j_pub and "SSLPeerUnverifiedException" in _j_pub, "REGRESSION [v193 #4]: RTMPS TLS hostname verification or handshake raw.close() guard missing in KavyaRtmpPublisher!")
    check("[v193 QUERY-SAFE & DEDUPED RTMP URL PARSER]" in _j_pub and "[v193 PER-CONNECTION TIMESTAMP REBASE]" in _j_pub and "[v193 RTMP TYPE-3 NEW MESSAGE DELTA]" in _j_pub and '"onFCPublish".equals(cmd)' in _j_pub, "REGRESSION [v193 #5]: URL query/dedupe parser, reconnect timestamp rebase, Type-3 delta, or onFCPublish check missing in KavyaRtmpPublisher!")
    check("[v193 API 30-35 CAMERA+MIC FGS]" in _j_svc and "[v193 ZERO-WAKELOCK-LEAK ON RECENTS SWIPE]" in _j_svc and "public void onTaskRemoved(Intent rootIntent)" in _j_svc and "KavyaRtmpLiveActivity.ACTION_FORCE_STOP" in _j_svc, "REGRESSION [v193 #6]: API 30-33 camera+mic FGS or onTaskRemoved() cleanup missing in KavyaRtmpLiveService!")
    check("[v193 LOCAL RECORDING VS LIVE NOTIFICATION]" in _j_svc and "⏺️ HD वीडियो रिकॉर्डिंग चालू है" in _j_svc and "चौपाल स्टूडियो रिकॉर्डर खोलने के लिए टैप करें" in _j_svc and "ic_stat_kavya" in _j_svc and "KavyaRtmpLiveService.startLive(this, liveTitle, localRecordOnly);" in read("native-src/android/java/KavyaRtmpLiveActivity.java"), "REGRESSION [v193 #7]: Local recording vs live notification wording or ic_stat_kavya missing in KavyaRtmpLiveService!")


    # 165. v194 Worker & Client 8-Pillar Security, Auth & Quota Hardening Guards (8 checks -> 883 total!)
    _w_v194 = read("cloudflare-worker/worker.js")
    _j11_v194 = read("www/js/11-auth-ota-admin-back.js")
    _j09c_v194 = read("www/js/09c-swarsabha-sfu-webrtc.js")
    _j09d_v194 = read("www/js/09d-swarsabha-rooms-moderation.js")
    _j00_v194 = read("www/js/00-boot-guards-helpers.js")
    _j08_v194 = read("www/js/08-covers-neuroai-reader.js")
    check("[v194 PUSH AUTH & SPAM SHIELD]" in _w_v194 and "admin_broadcast_required" in _w_v194 and "sender_email_mismatch" in _w_v194 and "[v194 AUTHED PUSH DISPATCH]" in _j11_v194, "REGRESSION [v194 #1]: Push auth/admin broadcast guard or Bearer header in kcSendFreePush missing!")
    check("[v194 R2 AUTH & ANTI-XSS MIME GATE]" in _w_v194 and "unsupported_media_type" in _w_v194 and "[v194 R2 NOSNIFF & STORED-XSS NEUTRALIZER]" in _w_v194 and '"X-Content-Type-Options":"nosniff"' in _w_v194 and 'xhr.setRequestHeader("Authorization", "Bearer " + idTokR2)' in _j00_v194, "REGRESSION [v194 #2]: R2 upload auth/415 MIME gate, serveR2 nosniff/attachment, or client Bearer header missing!")
    check("[v194 FCM TOKEN HIJACK PROTECTION]" in _w_v194 and "email_mismatch" in _w_v194 and "[v194 AUTHED FCM REGISTER]" in _j11_v194, "REGRESSION [v194 #3]: /fcm/register verified token+email match or client Bearer header missing!")
    check("[v194 AUTHENTICATED ROOM CREATE & PRIVATE HOST SECRET]" in _w_v194 and "[v194 ANTI-SPOOF ROOM END]" in _w_v194 and "[v194 META MODERATION AUTH]" in _w_v194 and "[v194 SPEAKER REMOVE AUTH]" in _w_v194 and "[v200 LEAVE-BEACON PEER TOKEN AUTH]" in _w_v194 and "[v194 AUTHED SWAR-SABHA WORKER HELPER]" in _j09c_v194 and "ssState.hostSecret = String(j.hostSecret)" in _j09d_v194, "REGRESSION [v194 #4]: Swar-Sabha hostSecret / anti-spoof end/meta/speaker/leave auth missing!")
    check("[v194 SFU METER 900GB DOS SHIELD]" in _w_v194 and "Math.min(25, nTracks * minutes * 0.35)" in _w_v194 and "auth_or_session_required" in _w_v194 and "sessionId: ssState.sfuSessionId" in _j09d_v194, "REGRESSION [v194 #5]: /sfu/meter 25MB cap, auth/session check, or 09d sessionId/Bearer wiring missing!")
    check("[v194 + v204 BHAV-ART INTEGRITY SEAL]" in _w_v194 and "cover_owner_or_admin_required" in _w_v194 and 'bhHdr["Authorization"] = "Bearer " + idTokB' in _j08_v194, "REGRESSION [v194 #6]: POST /bhav-art owner/admin protection or 08 Bearer header missing!")
    check("[v194 ADMIN-ONLY FULL PURGE & UPDOC CAP]" in _w_v194 and "[v194 PRIVATE FIELD STRIP]" in _w_v194 and "[v194 FRESH-CATALOG RATE LIMIT]" in _w_v194 and "upsert_doc_too_large" in _w_v194, "REGRESSION [v194 #7]: /catalog/purge admin-only full wipe, private field strip, or ?fresh=1 rate-limit missing!")
    check("getFairTokens(p, tk, [targetEm], [], [], env)" in _w_v194 and 'new Response("Invalid Audio Path",{status:400' in _w_v194 and "(now - _vaultMem.t) < 60000" in _w_v194, "REGRESSION [v194 #8]: Retention sweep env param, safe /stage-audio/ 400 decode, or 60s _vaultMem TTL missing!")


    # 166. v195 MainActivity, Index First-Paint & PWA Manifest 7-Pillar Guards (7 checks -> 890 total!)
    _ma_v195 = (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/play/MainActivity.java"))
    _idx_v195 = read("www/index.html")
    _man_v195 = read("www/manifest.json")
    check("[v195 ZERO-DROP NATIVE ACTION]" in _ma_v195 and '"\\"OK\\"".equals(res)' in _ma_v195 and "return 'MISS';" in _ma_v195, "REGRESSION [v195 #1]: ValueCallback OK/MISS guard missing in MainActivity.kcCaptureLaunchIntent()!")
    check("[v195 THREAD-SAFE AUDIO & SINGLE HANDLER]" in _ma_v195 and "private volatile boolean kcInCallAudioMode" in _ma_v195 and "private volatile boolean kcLastWantSpeaker" in _ma_v195 and "private volatile boolean kcLastHeadsetState" in _ma_v195 and "am.startBluetoothSco();" in _ma_v195 and "am.stopBluetoothSco();" in _ma_v195 and "AudioDeviceInfo.TYPE_HEARING_AID" in _ma_v195 and "kcMainHandler.removeCallbacksAndMessages(null);" in _ma_v195 and "!isFinishing() && !isDestroyed()" in _ma_v195, "REGRESSION [v195 #2]: Volatile flags, kcMainHandler cleanup, API<31 BT SCO, TYPE_HEARING_AID, or onPause/onStop finishing guard missing in MainActivity!")
    check('[v195 API<29 FILEPROVIDER SHARE]' in _ma_v195 and 'if (dataUrl == null || dataUrl.isEmpty()) return "ERR:empty";' in _ma_v195 and 'FileProvider.getUriForFile(BaseMainActivity.this, getPackageName() + ".fileprovider", new File(uriStr))' in _ma_v195 and 'cv.put(MediaStore.MediaColumns.IS_PENDING, 0);' in _ma_v195, "REGRESSION [v195 #3]: Empty guard, FileProvider API<29 shareImageBase64, or MediaColumns.IS_PENDING missing in MainActivity!")
    check("[v195 ZERO-PREMATURE-PERM-POPUP]" in _ma_v195 and "        kcAutoRequestNotifPermissionIfNeeded();" not in _ma_v195, "REGRESSION [v195 #4]: Premature kcAutoRequestNotifPermissionIfNeeded() still called inside MainActivity.onCreate()!")
    check("[v195 ZERO-9MB-BOOT & BLOCKED-AUTHOR FILTER]" in _idx_v195 and "optThumb(p.thumbCover)" in _idx_v195 and "kc_blocked_authors_v1" in _idx_v195 and "w_360" in _idx_v195 and "encodeURIComponent(String(p.id" in _idx_v195, "REGRESSION [v195 #5]: 30KB thumbCover, w_360, blocked-author filter, or encodeURIComponent missing in #kc-instant-first-paint-v47!")
    check('id="kc-hdr-admin-btn" style="display:none;"' in _idx_v195 and 'id="kc-instant-theme-shield"' in _idx_v195 and 'kavya_chaupal_theme_v1' in _idx_v195 and 'kc_theme' in _idx_v195, "REGRESSION [v195 #6]: Initial hidden #kc-hdr-admin-btn or 0ms dark/night theme shield missing in index.html!")
    check('"any maskable"' not in _man_v195 and '"purpose": "any"' in _man_v195 and '"purpose": "maskable"' in _man_v195, "REGRESSION [v195 #7]: PWA manifest.json icon purposes not split into separate 'any' and 'maskable' entries!")


    # 167. v196 CSS 5-Module PiP, Zero-Blur 60fps, Smart Grid, Safe Ring-Light, Notch Appbar & Night-Mode Guards (4 checks -> 894 total!)
    _c01_v196 = read("www/css/01-core-theme-layout.css")
    _c02_v196 = read("www/css/02-social-rtc-swarsabha.css")
    _c03_v196 = read("www/css/03-studio-media-shelves.css")
    _c04_v196 = read("www/css/04-prosody-shabdakosh.css")
    _c05_v196 = read("www/css/05-native-app-ui.css")
    check("@media (max-width: 300px) and (max-height: 400px)" in _c02_v196 and "@media (max-width: 290px), (max-height: 360px)" not in _c02_v196 and ".ss-ctrl-btn, .ss-react-btn" in _c02_v196 and "calc(var(--nav-height, 70px) + env(safe-area-inset-bottom, 0px) + 10px)" in _c02_v196 and '[data-theme="night"] .kc-ss-hub-card' in _c02_v196, "REGRESSION [v196 #1]: PiP media query, user-select buttons, safe-area minimized bottom, or night screenshare hub missing in 02-css!")
    check("z-index: 100010;" in _c03_v196 and "backdrop-filter: blur(" not in (_c01_v196 + _c02_v196 + _c03_v196 + _c04_v196 + _c05_v196) and "#poems-grid:has(.kc-vidha-shelf)" in _c03_v196 and "grid-column: 1 / -1;" in _c03_v196 and "top: calc(60px + env(safe-area-inset-top, 0px)) !important;" in _c03_v196 and "body.kc-studio-fs-active #kc-manch-detail-bar" in _c03_v196, "REGRESSION [v196 #2]: Mic-check z-index 100010, zero backdrop-filter blur, smart #poems-grid, safe-area stage top, or #kc-manch-detail-bar fullscreen hide missing in 03-css!")
    check("#kcs18-stage.ring-light-on {" not in _c05_v196 and "height: calc(60px + env(safe-area-inset-top, 0px)) !important;" in _c05_v196 and ".bottom-nav .nav-item.active::after" not in _c05_v196 and "#hdr-logo-wrap, #kc-hdr-logo-img" not in _c05_v196, "REGRESSION [v196 #3]: Safe ring-light, notch appbar height, or dead selector cleanup missing in 05-css!")
    check("body.kc-modal-open { overflow: hidden; }" in _c01_v196 and "overflow-x: auto;" in _c01_v196 and _c01_v196.count(":root {") == 1 and '[data-theme="night"] .kc-lrb-pill.over { color: #FCA5A5; }' in _c04_v196 and '[data-theme="night"] .kc-arooz-line-card.is-broken { background: rgba(220, 38, 38, 0.14); }' in _c04_v196, "REGRESSION [v196 #4]: kc-modal-open, typeset overflow-x, single :root, or 04 night contrast rules missing!")


    # 168. v197 Build, Deploy & Verification 9-Script Hardening + Duplicate-Java & JS-Syntax Gates (7 checks -> 901 total!)
    _cfg_v197 = read("scripts/configure-android-project.py")
    _pp_v197  = read("scripts/prepare-play-aab.py")
    _bsh_v197 = read("scripts/bundle-single-html.py")
    _gum_v197 = read("scripts/generate-update-manifest.py")
    _dcw_v197 = read("scripts/deploy-cloudflare-worker.py")
    _bds_v197 = read("scripts/build-dict-shards.py")
    _ver_v197 = read("scripts/kc-behavioral-verifier.mjs")
    _sim_v197 = read("scripts/kc-runtime-simulator.mjs")
    _dma_v197 = (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/direct/MainActivity.java")); check('"vendor/lame.min.js"' in _dma_v197 and "[v197 UPDATE REDIRECT HOST ALLOWLIST]" in _dma_v197 and "smallestScreenWidthDp >= 600" in _dma_v197 and "[v197 STEP D3 DUPLICATE-CLASS GUARD]" in _cfg_v197, "REGRESSION [v197 #1]: OTA lame.min.js, redirect host allowlist, tablet guard, or Step D3 duplicate-class guard missing!")
    check("KC_DIRECT_ONLY_START" in read("native-src/android/java/KavyaIncomingCallService.java") and "[v197 MARKER-FIRST SANITIZATION]" in _pp_v197 and "[v197 ALL-JAVA PLAY SCAN]" in _pp_v197, "REGRESSION [v197 #2]: KC_DIRECT_ONLY markers or all-Java Play Store scan missing in prepare-play-aab.py!")
    check("re.sub(r'</(script)'" in _bsh_v197 and "re.sub(r'</(style)'" in _bsh_v197 and "[v197 ZERO-JS-BLOAT ICON INLINE]" in _bsh_v197 and "sys.executable" in _gum_v197 and "[v197 OTA BUNDLE INTEGRITY GATE]" in _gum_v197, "REGRESSION [v197 #3]: Script/style closing-tag escape, HTML-only icon inline, or OTA integrity gate missing in bundler/manifest scripts!")
    check("[v197 PRE-DEPLOY NODE SYNTAX CHECK]" in _dcw_v197 and "send_auth=False" in _dcw_v197 and '"cfRealtimeSfuBound"' in _dcw_v197 and "for _try in range(3):" in _dcw_v197, "REGRESSION [v197 #4]: Pre-deploy node --check, send_auth=False, 3x retry, or cfRealtimeSfuBound check missing in deploy-cloudflare-worker.py!")
    check("def norm_nuq(s):" in _bds_v197 and "SHARD_LETTER_RE" in _bds_v197 and "JUNK_GLOSS_RE" in _bds_v197, "REGRESSION [v197 #5]: norm_nuq, valid Devanagari shard filter, or junk gloss filter missing in build-dict-shards.py!")
    # Duplicate *_2.java / duplicate public class check across native-src/android/java + optional node --check syntax gate across all JS!
    _nat_j_files = sorted(glob.glob(os.path.join(ROOT, "native-src/android/java/*.java")))
    _dup_java_errs = []
    _seen_cls = {}
    for _jfp in _nat_j_files:
        _jbn = os.path.basename(_jfp)
        if _jbn.endswith("_2.java"):
            _dup_java_errs.append(f"Duplicate file {_jbn}")
        for _cm in re.finditer(r"\bpublic\s+class\s+([A-Za-z_][A-Za-z0-9_]*)", open(_jfp, "r", encoding="utf-8").read()):
            _cn = _cm.group(1)
            if _cn in _seen_cls:
                _dup_java_errs.append(f"Duplicate public class {_cn} in {_jbn} & {_seen_cls[_cn]}")
            _seen_cls[_cn] = _jbn
    _node_syn_errs = []
    if shutil.which("node"):
        for _js_chk in sorted(glob.glob(os.path.join(ROOT, "www/js/*.js"))):
            _nr = subprocess.run(["node", "--check", _js_chk], capture_output=True, text=True)
            if _nr.returncode != 0:
                _node_syn_errs.append(os.path.basename(_js_chk))
        _wrk_p_chk = os.path.join(ROOT, "cloudflare-worker/worker.js")
        if os.path.exists(_wrk_p_chk):
            _nr_w = subprocess.run(["node", "--input-type=module", "--check"], input=open(_wrk_p_chk, "r", encoding="utf-8").read(), capture_output=True, text=True)
            if _nr_w.returncode != 0:
                _node_syn_errs.append("worker.js")
    check(not _dup_java_errs and not _node_syn_errs, f"REGRESSION [v197 #6]: Duplicate Java ({_dup_java_errs}) or JS syntax errors ({_node_syn_errs})!")
    check("runSuite5_PrecisionShabdakosh" in _ver_v197 and "मैं करूँगा, जाऊँगा, कहूँगा" in _ver_v197 and "runSuiteE_SecurityAndRtcPacketLoss" in _sim_v197 and "rR2Html.status === 415" in _sim_v197, "REGRESSION [v197 #7]: Suite 5 (Precision Shabdakosh + future-tense ortho) or Suite E (Worker 403/415 + 12-rtc packet loss) missing in verifier/simulator!")


    # 169. v198 Firebase Cloud Function Backup Hardening Guards (5 checks -> 907 total!)
    _fcf_pkg = read("firebase-cloud-function/package.json")
    _fcf_js  = read("firebase-cloud-function/index.js")
    _fcf_doc = read("firebase-cloud-function/DEPLOY_HINDI.txt")
    check('"node": "22"' in _fcf_pkg, "REGRESSION [v198 #1]: firebase-cloud-function/package.json must target Node 22!")
    check('functions.region("asia-south1")' in _fcf_js and "String(after.callType || after.type || \"audio\")" in _fcf_js and "excludeEmail: callerEm" in _fcf_js and "targetId: fromEm" in _fcf_js and "msgId: String(context.params.msgId" in _fcf_js, "REGRESSION [v198 #2]: Mumbai asia-south1 region, callType fallback, excludeEmail, or chat targetId=fromEm missing in firebase-cloud-function/index.js!")
    check('topic: "kc_all_users"' in _fcf_js and "function getAllTokenEntries" not in _fcf_js and "[v198 ZERO-READ TOPIC BROADCAST]" in _fcf_js, "REGRESSION [v198 #3]: 0-read topic broadcast (kc_all_users) missing or full collection scan getAllTokenEntries returned in firebase-cloud-function/index.js!")
    check("[v198 3-HOUR ZOMBIE SWAR-SABHA SWEEP]" in _fcf_js and "[v198 ZERO-STARVATION RECORDING SWEEP]" in _fcf_js and '.where("hasRecording", "==", true)' in _fcf_js and "kcDeleteFirebaseStorageUrlSafe" in _fcf_js and "autoEndedZombie: true" in _fcf_js, "REGRESSION [v198 #4]: 60-doc starvation fix, 3h zombie sweep, or Firebase Storage audio cleanup missing in firebase-cloud-function/index.js!")
    check("दोहरी घण्टी" in _fcf_doc and "v1.0.2" in _fcf_doc and "4 अलग-अलग Android नोटिफ़िकेशन चैनल" in _fcf_doc and "asia-south1" in _fcf_doc, "REGRESSION [v198 #5]: v1.0.2 update, 4 channels, or dual-push warning missing in firebase-cloud-function/DEPLOY_HINDI.txt!")


    # 170. v199 GitHub Actions 3-Workflow Security, Concurrency, Timeout & Restore Guards (5 checks -> 912 total!)
    _wf_wrk = read(".github/workflows/deploy-worker.yml")
    _wf_apk = read(".github/workflows/build-apk.yml")
    _wf_web = read(".github/workflows/deploy-web-preview.yml")
    check("contents: read" in _wf_wrk and "timeout-minutes: 10" in _wf_wrk and "python3 -m py_compile scripts/deploy-cloudflare-worker.py" in _wf_wrk and "python3 scripts/kc-regression-shield.py" in _wf_wrk and "node scripts/kc-runtime-simulator.mjs" in _wf_wrk, "REGRESSION [v199/v209 #1]: deploy-worker.yml missing read-only permissions, 10m timeout, py_compile, or Shield+Simulator pre-deploy gates!")
    check("group: kc-android-apk-aab-build" in _wf_apk and "cancel-in-progress: false" in _wf_apk and "timeout-minutes: 40" in _wf_apk and "publish-release:" in _wf_apk and _wf_apk.count("contents: read") >= 2 and "contents: write" in _wf_apk, "REGRESSION [v199/v209 #2]: build-apk.yml missing concurrency lock, 40m timeout, or least-privilege split jobs!")
    check("trap cleanup_play EXIT" in _wf_apk and "rm -f android/app/play-release.keystore" in _wf_apk and "android/app/src/main/java/com/kavyachaupal/app/KavyaOngoingCallService.java" in _wf_apk, "REGRESSION [v199/v209 #3]: build-apk.yml Step 9B missing unified cleanup_play EXIT trap or KavyaOngoingCallService.java restore!")
    check(("python3-pil" in _wf_apk or "--break-system-packages" in _wf_apk) and "# KC_BUILD_2026_12_V1_0_2_CLEAN_MODULAR_WORKFLOW" in _wf_apk and "name: KavyaChaupal-v${{ steps.meta.outputs.app_ver }}-PlayStore-AAB" in _wf_apk and "retention-days: 30" in _wf_apk, "REGRESSION [v199/v209 #4]: build-apk.yml missing PEP 668-safe Pillow install, clean v1.0.2 header comment, dynamic PlayStore-AAB name, or 30d retention!")
    check("timeout-minutes: 12" in _wf_web and "4. Run Strict Syntax, Regression Shield, Behavioral Verifier & Simulator" in _wf_web and "733-Check" not in _wf_web and "bash scripts/fetch-vendor-sdk.sh" in _wf_web, "REGRESSION [v199/v209 #5]: deploy-web-preview.yml missing 12m timeout, Step 4 label, or shared fetch-vendor-sdk.sh!")


    # 171. v200 Golden Master Final Security, Swipe-Beacon, Theme, MainActivity & CI Seal Guards (6 checks -> 918 total!)
    _w_v200   = read("cloudflare-worker/worker.js")
    _ong_v200 = read("native-src/android/java/KavyaOngoingCallService.java")
    _ma_v200  = (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/play/MainActivity.java"))
    _cfg_v200 = read("scripts/configure-android-project.py")
    _idx_v200 = read("www/index.html")
    _sim_v200 = read("scripts/kc-runtime-simulator.mjs")
    check("[v200 SPEAKER WRITE PRIVILEGE-ESCALATION SEAL]" in _w_v200 and "X-KC-Host-Secret, If-None-Match" in _w_v200 and "_ssRoomSecretsMem.delete(roomId);" in _w_v200 and "[v200 PRESERVE ROOM SECRETS ON META MERGE]" in _w_v200, "REGRESSION [v200 #1]: Speaker privilege-escalation seal, CORS X-KC-Host-Secret, secret eviction, or meta secret preservation missing in worker.js!")
    check("[v200 LEAVE-BEACON PEER TOKEN AUTH]" in _w_v200 and "[v200 AUTHED TASK-REMOVED LEAVE]" in _ong_v200 and "setSwarSabhaSessionWithToken" in _ma_v200 and "setSwarSabhaSessionWithToken" in read("www/js/09d-swarsabha-rooms-moderation.js") and "peerLeaveToken" in read("www/js/09b-swarsabha-state-recorder.js"), "REGRESSION [v200 #2]: End-to-end peerLeaveToken swipe-leave beacon wiring missing across worker/09b/09d/MainActivity/KavyaOngoingCallService!")
    check('document.documentElement.style.background="#140D0B"' not in _idx_v200 and 'document.documentElement.setAttribute("data-theme","night")' in _idx_v200, "REGRESSION [v200 #3]: Inline documentElement.style.background still sticks Day Mode in index.html!")
    check("[v200 ZERO-DOUBLE-DISPATCH]" in _ma_v200 and "[v200 API<29 FILEPROVIDER MEDIA SHARE]" in _ma_v200 and "ignoredScoOff" in _ma_v200 and "ignoredScoOff" in (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/direct/MainActivity.java")), "REGRESSION [v200 #4]: Zero-double-dispatch launch intent, !hasHeadset API<31 SCO stop, or shareMediaUri FileProvider missing in MainActivity!")
    check("ss_room_v1_r_sec_1" in _sim_v200 and "rSpkSpoof.status === 403" in _sim_v200 and "rLeaveSpoof.status === 403" in _sim_v200 and "rLeaveOk.status === 200" in _sim_v200, "REGRESSION [v200 #6A]: Suite E ss_room_v1_ key fix or speaker/leave runtime tests missing in kc-runtime-simulator.mjs!")
    check('<external-files-path name="my_ext_files" path="." />' in _cfg_v200, "REGRESSION [v200 #6B]: external-files-path missing from Step D1b file_paths.xml in configure-android-project.py!")


    # 172. v201 18-Fix Modular Web Production Hardening Guards (12 checks -> 930 total!)
    _j00_v201 = read("www/js/00-boot-guards-helpers.js")
    _j01a_v201 = read("www/js/01a-core-cloud-state.js")
    _j01b_v201 = read("www/js/01b-core-literature-corner.js")
    _j01c_v201 = read("www/js/01c-core-calling-social.js")
    _j01d_v201 = read("www/js/01d-core-reader-admin-prosody.js")
    _j02_v201 = read("www/js/02-studio-pro.js")
    _j03_v201 = read("www/js/03-push-pdf-master.js")
    _j04_v201 = j04
    _j05_v201 = read("www/js/05-arooz-taqti-and-guru.js")
    _j06_v201 = read("www/js/06-maha-shabdakosh.js")
    check("[v201 DM PRIVACY FIX]" in _j01c_v201 and "if (!isPeerApprovedByTarget(tEm, myEm))" in _j01c_v201 and "&& !isPeerApprovedByTarget(myEm, tEm)" not in _j01c_v201 and "[v201 SCOPED DM & GROUP SYNC]" in _j01a_v201, "REGRESSION [v201 #1]: DM privacy bypass or global unscoped social_chats listener returned!")
    check("[v201 EXTERNAL/VMIX LIVE SURVIVAL]" in _j01b_v201 and "heartbeatAt: needCam ? startNow : 0" in _j02_v201, "REGRESSION [v201 #2]: External/vMix live broadcast 4-min expiry fix missing!")
    check("[v201 COUNTER-SAFE MERGE SAVE]" in _j01a_v201 and "delete fsPayload.views;" in _j01a_v201 and "delete fsPayload.daad;" in _j01a_v201, "REGRESSION [v201 #3]: Counter-safe { merge: true } in cloudSaveDoc() missing!")
    check("[v212 CLEAN ARCH]: Retired shadowed renderAdminsInAboutTab" in _j03_v201 and 'id=\\"admin-search\\"' not in _j03_v201 and 'id=\\"admin-detail-view\\"' not in _j03_v201 and 'id=\\"admins-list-view\\"' not in _j03_v201 and 'id=\\"admins-dir-grid\\"' not in _j03_v201 and "function _kcAdmScopePfx(" in _j01c_v201, "REGRESSION [v201 #4]: Duplicate About-tab admin DOM IDs returned in 03/01c!")
    check("[v201 ZERO-CORRUPT PDF REPLACEMENT]" in _j03_v201 and "staleDelP.push(od.ref.delete()" in _j03_v201 and "for (var ci = 0; ci < finalCnt; ci++)" in _j03_v201, "REGRESSION [v201 #5]: Orphaned PDF chunk deletion or strict 0..chunkCount-1 read missing in 03!")
    check("[v201 EXPLICIT APP TIMER REGISTRY]" in _j00_v201 and "[v201 SAFE APP-OWNED TEARDOWN]" in _j00_v201 and "for (var i = 1; i <= maxId; i++)" not in _j00_v201 and "clearTimeout(i)" not in _j00_v201, "REGRESSION [v201 #6]: Brute-force clearTimeout(i) loop returned in 00-boot-guards-helpers.js!")
    check("[v201 CALL PRIVACY ENFORCEMENT]" in _j01b_v201 and "[v201 CALL PRIVACY ENFORCEMENT]" in _j01c_v201, "REGRESSION [v201 #7]: Call privacy enforcement missing in startDirectCallWithPerson/startChaupalCallSession!")
    check("[v201 EXACT ORIG-LINE AUTO-FIX]" in _j05_v201 and "origLineIndices: origLineIndices" in _j04_v201 and "origLineIndex:" in _j05_v201, "REGRESSION [v201 #8]: Exact origLineIndex Arooz auto-fix mapping missing in 04/05!")
    check("if (!body || kcIsNativeAndroidApp03()) return;" in _j03_v201 and "[v201 + v213 UNIFIED ADMIN SUBMISSION PREVIEW HOOK]" in _j04_v201 and "openAdminSubmissionPreview('poem'" in _j01d_v201, "REGRESSION [v201 #9/#10]: Native notif modal guard or Admin submission preview hook missing!")
    check("[v201 DETERMINISTIC HYDRATION]" in _j06_v201 and "kcSanitizeDictDocId" in _j06_v201 and "if (!forceOnline && HIGH_PRECISION_ENTRIES[canonical])" in _j06_v201 and "function kcFetchWikidataCors(" not in _j06_v201, "REGRESSION [v201 #13/#18]: Shabdakosh hydration gate, doc-ID sanitizer, forceOnline, or dead kcFetchWikidataCors cleanup missing!")
    check("[v201 IN-PLACE CHAT APPEND]" in _j01c_v201 and "[v201 ZERO-GLARE ICE RESTART]" in _j02_v201 and "window.toggleFallbackLive = toggleFallbackLive;" in _j02_v201, "REGRESSION [v201 #16/#17]: In-place chat append, zero-glare ICE restart, or toggleFallbackLive fallback missing!")
    check("W - 96)" in _j00_v201 and 'window.kcConfirmAction("🗑️ टिप्पणी हटाएँ"' in _j01d_v201 and 'window.kcConfirmAction("🗑️ संदेश हटाएँ"' in _j01d_v201 and "_metaKeyM" in _j05_v201, "REGRESSION [v201 #15/#19]: Cover maxWidth, delete confirmations, or Arooz metaHints memoKey missing!")


    # 173. v202 Modules 06-09f + 11 Production Hardening Guards (10 checks -> 940 total!)
    _j06_v202 = read("www/js/06-maha-shabdakosh.js")
    _j07_v202 = read("www/js/07-sahitya-vidha-guide.js")
    _j08_v202 = read("www/js/08-covers-neuroai-reader.js")
    _j09a_v202 = read("www/js/09a-diary-voice-engagement.js")
    _j09b_v202 = read("www/js/09b-swarsabha-state-recorder.js")
    _j09c_v202 = read("www/js/09c-swarsabha-sfu-webrtc.js")
    _j09d_v202 = read("www/js/09d-swarsabha-rooms-moderation.js")
    _j09f_v202 = read("www/js/09f-video-comments-engagement.js")
    _j11_v202 = read("www/js/11-auth-ota-admin-back.js")
    check("[v202 ADMIN EDIT OVERRIDE]" in _j06_v202 and "[v202 PRECISION + ONLINE BUTTON & PARTIAL BAR]" in _j06_v202 and "item.adminVerified !== true" in _j06_v202, "REGRESSION [v202 #1]: Dict adminVerified override or precision partialBar/online button missing in 06!")
    check("[v202 META-AWARE VIDHA CACHE]" in _j07_v202 and "_normMetaSig07(metaHints)" in _j07_v202 and "_mhB" in _j07_v202, "REGRESSION [v202 #2]: metaHints serialization missing in 07 _sig2544/_sigB!")
    check("[v202 STRICT VAULT ADMIN GUARD]" in _j08_v202 and "[v202 AUTHED FORM AI COVER]" in _j08_v202 and "[v202 STUDIO COVER OWNERSHIP GUARD]" in _j08_v202 and "[v202 WIKI 8s ABORT TIMEOUT]" in _j08_v202 and "[v202 AI CHAT-CLEAR RACE GUARD]" in _j08_v202 and "[v202 240-ENTRY CACHE CAP]" in _j08_v202 and "window.kcIsNativeAndroidApp03()" in _j08_v202, "REGRESSION [v202 #3]: Vault/cover ownership guards, 8s wiki abort, AI chat-clear race guard, 240 cap, or native top-bar guard missing in 08!")
    check("[v212 CLEAN ARCH]: Retired shadowed Section 5 Admin Directory" in _j08_v202 and "[v202 ZERO-FOCUS-HIJACK ADMIN SEARCH]" in _j11_v202 and 'id=\\"kc-about-admin-list\\"' in _j11_v202 and 'pushAppView("sahitya-poet-modal")' in _j08_v202, "REGRESSION [v202 #3B/#3G]: Admin search focus-hijack fix or Sahitya poet modal Back-button hook missing!")
    check("[v202 BOOT TIMER RESET & CLOUD DIARY SYNC]" in _j09a_v202 and "[v202 HONEST >740KB RECITATION RESULT]" in _j09a_v202 and "[v202 POEM-SWITCH RECORDER GUARD]" in _j09a_v202 and "[v202 PRESERVE DIARY INPUT FOCUS]" in _j09a_v202, "REGRESSION [v202 #4]: Boot timer reset, cloud diary sync, honest >740KB warning, poem-switch recorder stop, or diary input preservation missing in 09a!")
    check("[v202 ZERO-RECORDING-CUTOFF GUARD]" in _j09c_v202 and "[v202 ZERO-RECORDING-CUTOFF GUARD]" in _j09d_v202 and 'if (ssState._endingRoomId === roomId) ssState._endingRoomId = "";' in _j09d_v202, "REGRESSION [v202 #5A]: Host recording cutoff _endingRoomId guard missing in 09c/09d!")
    check("[v202 ZERO-ANR ASYNC MULTI-SEGMENT MP3]" in _j09b_v202 and "for (var off = 0; off < pcm.length; off += 1152)" not in _j09b_v202, "REGRESSION [v202 #5B]: Synchronous unbounded lamejs loop returned in 09b ssMergeAudioBlobsToMp3()!")
    check("[v202 PRESERVE CHECKPOINT BANNER]" in _j09d_v202 and "justEndedHtml +=" in _j09d_v202 and "[v202 VAD GETSTATS OVERLAP GUARD]" in _j09c_v202 and "[v202 GSM MIC RECOVERY DELAY]" in _j09d_v202, "REGRESSION [v202 #5C-#5F]: Crash-recovery banner preserve, VAD overlap guard, or 400ms GSM mic recovery delay missing in 09c/09d!")
    check("[v202 ATOMIC VIDEO LIKE]" in _j09f_v202 and "[v202 ATOMIC COMMENT LIKE]" in _j09f_v202 and 'cloudSaveDoc("videos", videoId, v)' not in _j09f_v202 and "[v202 COMMENT DELETE AUTH & CONFIRM]" in _j09f_v202, "REGRESSION [v202 #6A/#6B]: Atomic video/comment likes or comment delete auth/confirm missing in 09f!")
    check("state.videos[idx]" not in _j09f_v202 and "kc-read-time-pill" not in _j09f_v202 and "function initSwarSabhaArchiveSync" not in _j09f_v202, "REGRESSION [v202 #6C/#6D]: Video index mismatch fallback, duplicate read-time pill, or retired v22 archive code returned in 09f!")


    # 174. v203 Final Modules 10-15 Production Hardening Guards (10 checks -> 950 total!)
    _j10_v203 = read("www/js/10-telemetry-ranking-shelves.js")
    _j11_v203 = read("www/js/11-auth-ota-admin-back.js")
    _j12_v203 = read("www/js/12-rtc-calling-screenshare.js")
    _j13_v203 = read("www/js/13-impressions-wizard-prosody-plus.js")
    _j14_v203 = read("www/js/14-native-app-ui.js")
    _j15_v203 = read("www/js/15-i18n-dates-orthography.js")
    check("[v203 SAFE CREATEDAT WRAPPER]" in _j10_v203 and "(Date.now() - lastH) > 1800000" in _j10_v203 and "kc-vt-motion-btn" not in _j10_v203 and "kcSafeDec('" in _j10_v203, "REGRESSION [v203 #1]: Safe createdAt wrapper, 30-min visit sync, or safe HoF escaping missing in 10!")
    check("[v203 AUTHED TEST PUSH]" in _j11_v203 and 'rb.dataset.aiReqFor !== String(p.id || "")' in _j11_v203 and "[v203 ADMIN-ONLY PARTIAL FB META MERGE]" in _j11_v203, "REGRESSION [v203 #2B-#2D]: Authed kcTestFreePushServer, syncExactCoverInReader aiReqFor fix, or admin-only FB meta merge missing in 11!")
    check("[v203 CLEAN UNIFIED BACK-MODAL CLOSE]" in _j11_v203 and "kc-sahitya-poet-modal" in _j11_v203 and "kcStopActiveVoiceRecitationNow" in _j11_v203 and "function resolveFreshIndexUrl" not in _j11_v203 and 'emit("afterRenderAll"' not in _j11_v203, "REGRESSION [v203 #2E-#2G]: Unified Back cleanup, voice recorder stop, or dead resolveFreshIndexUrl cleanup missing in 11!")
    check("kcEsc(remoteVer)" in _j11_v203 and "kcEsc(verStr" in _j11_v203 and "kcSafeDec('" in _j11_v203 and "img.onerror = function()" in _j11_v203, "REGRESSION [v203 #2F]: OTA HTML escaping, push device safe escaping, or portrait error handler missing in 11!")
    check("[v203 GUARANTEED RECORDING FINALIZE & 25MB OOM GUARD]" in _j12_v203 and "setTimeout(finalize, 1800)" in _j12_v203 and "rawBlob.size <= 25 * 1024 * 1024" in _j12_v203 and "(!targetTrack || !!window.isVideoMuted)" in _j12_v203, "REGRESSION [v203 #3A-#3B]: Recording 1800ms safety finalize, 25MB OOM guard, or audio-call share stop videoMuted fix missing in 12!")
    check("[v203 PER-PEER STATS OVERLAP GUARD]" in _j12_v203 and "[v203 OFFSCREEN IMAGE DOWNSCALE]" in _j12_v203 and "document.hidden === true" in _j12_v203 and "w - 96)" in _j12_v203, "REGRESSION [v203 #3C]: Stats overlap guard, offscreen share image downscale, hidden pause, or maxWidth missing in 12!")
    check("[v203 FOCUS+VISIBILITY WIZARD REFRESH]" in _j13_v203 and 'window.addEventListener("focus", kcRefreshOpenNotifWizardNow)' in _j13_v203 and "!el.isConnected" in _j13_v203, "REGRESSION [v203 #4]: Wizard focus listener or isConnected impression guard missing in 13!")
    check("[v203 MANDATORY DELETE CONFIRM]" in _j14_v203 and 'doc("engagement").collection("items").doc(engDocId).delete()' in _j14_v203 and 'where("parentId", "==", targetId)' in _j14_v203 and "_gsDebTmr" in _j14_v203 and "bd._kcBackdropBound" in _j14_v203, "REGRESSION [v203 #5]: Account deletion confirm/engagement/reply cleanup, 120ms search debounce, or daily-sheet backdrop close missing in 14!")
    check('".kc-dict-word-title"' in _j15_v203 and '"#kc-reader-spell-panel"' in _j15_v203 and "[v203 PARTIAL SPELLING PATCH]" in _j15_v203 and 'window.openReader(state.currentReaderPoemId, { skipViewCount: true, preserveScroll: true })' in _j15_v203, "REGRESSION [v203 #6A/#6B/#6D]: Expanded SKIP_SELECTOR, partial spelling save, or skipViewCount on language toggle missing in 15!")
    check('["संकर","शङ्कर"' not in _j15_v203 and '["कैलास","कैलाश"' not in _j15_v203 and '["कोसल","कोशल"' not in _j15_v203 and '["सन्मुख","सम्मुख"' not in _j15_v203 and '["सन्यास","सन्न्यास","द्वित्व न अशुद्धि"]' in _j15_v203 and "[v203 O(1) OBSERVER QUEUE]" in _j15_v203, "REGRESSION [v203 #6C/#6D]: Philological SPELL_CORPUS cleanup or O(1) Set observer queue missing in 15!")


    # 175. v204 Worker, Index Shell, Manifest & 5-CSS Hardening Guards (10 checks -> 960 total!)
    _w_v204 = read("cloudflare-worker/worker.js")
    _i_v204 = read("www/index.html")
    _m_v204 = read("www/manifest.json")
    _c01_v204 = read("www/css/01-core-theme-layout.css")
    _c02_v204 = read("www/css/02-social-rtc-swarsabha.css")
    _c03_v204 = read("www/css/03-studio-media-shelves.css")
    _c05_v204 = read("www/css/05-native-app-ui.css")
    check("[v204 COMMENT/MESSAGE OWNER SEAL]" in _w_v204 and "[v204 ANTI-FORGED-COUNTER & PRIVILEGE STRIP]" in _w_v204 and "poems:1,videos:1,events:1,ebooks:1" in _w_v204, "REGRESSION [v204 #1B]: Merge-patch sections, comment/message exOwner seal, or forged-counter strip missing in worker.js!")
    check("const _ssRoomHostEmailMem = new Map();" in _w_v204 and '"listenersSyncedAt"' in _w_v204 and 'kcCheckRateLimit("sfu_sess_new", req, 30, 600000)' in _w_v204 and 'kcCheckRateLimit("sfu_tracks_ops", req, 150, 600000)' in _w_v204 and 'kcCheckRateLimit("sfu_spk_upd", req, 90, 600000)' in _w_v204, "REGRESSION [v204 #1C]: Private _ssRoomHostEmailMem, privileged listener meta, or SFU per-IP rate limits missing in worker.js!")
    check("[v194 + v204 BHAV-ART INTEGRITY SEAL]" in _w_v204 and "if (isRealPublishedPid && !cacheOnly)" in _w_v204 and '"X-Content-Type-Options": "nosniff"' in _w_v204, "REGRESSION [v204 #1D/#1F]: Bhav-Art auth + Firestore title/content check or image nosniff header missing in worker.js!")
    check("[v204 FCM KV ACCOUNT-DELETE SUPPORT]" in _w_v204 and 'req.method==="POST"&&path==="/swarsabha/cleanup-expired"' in _w_v204 and "[v204 EXTENDED KV BACKUP UPSERT]" in _w_v204 and 'kcCheckRateLimitKey("fcm_bcast_em",verifiedPushEm,2,600000)' in _w_v204, "REGRESSION [v204 #1E]: FCM KV delete, POST-only authed retention sweep, extended KV upsert, or per-email broadcast rate-limit missing in worker.js!")
    check('html[data-theme="night"] .kc-boot-skel' in _i_v204 and '.poem-thumb img{width:100%;height:100%;aspect-ratio:3/4;object-fit:cover;' in _i_v204, "REGRESSION [v204 #2A]: Night-mode boot skeleton or zero-CLS first-paint card CSS missing in www/index.html!")
    check('id="video-modal" onclick="if(event.target===this) closeVideoModal()"' in _i_v204 and 'id="kc-notif-wizard-modal" style="z-index:510;" onclick="if(event.target===this) kcDismissNotifWizard(false)"' in _i_v204 and 'req.onupgradeneeded = function(ev)' in _i_v204, "REGRESSION [v204 #2B]: Safe video/wizard backdrop close or IDB onupgradeneeded guard missing in www/index.html!")
    check('q.indexOf("type=") !== -1' in _i_v204 and "onAdminAccordionSearch(this.value,'admin-search')" in _i_v204 and '"id": "./index.html"' in _m_v204, "REGRESSION [v204 #2C/#2D]: Deep-link type= splash skip, unified #admin-search oninput, or manifest id missing!")
    check("[v204 CROSS-THEME READER CONTRAST]" in _c01_v204 and "padding-bottom: calc(18px + env(safe-area-inset-bottom, 0px));" in _c01_v204 and "#kc-inapp-confirm-modal { z-index: 100050 !important; }" in _c01_v204, "REGRESSION [v204 #3A-#3C]: Cross-theme reader custom properties, modal-body safe-area, or canonical z-index missing in 01-css!")
    check("#kc-persistent-call-overlay:not(.minimized) .kc-call-header" in _c02_v204 and "#kc-persistent-call-overlay .kc-call-controls" in _c02_v204 and "#kc-swarsabha-overlay {" not in _c02_v204 and "#global-incoming-call-overlay { z-index: 100010 !important; }" in _c02_v204, "REGRESSION [v204 #3B-#3D]: Call safe-areas, incoming call z-index 100010, or retired #kc-swarsabha-overlay cleanup missing in 02-css!")
    check("[v204 ZERO-BADGE-CLIP APPBAR]" in _c05_v204 and "overflow-x: clip !important;" in _c05_v204 and "overflow-y: visible !important;" in _c05_v204 and "top: calc(66px + env(safe-area-inset-top, 0px)) !important;" in _c05_v204 and "[v204 DEDUPE]" in _c03_v204, "REGRESSION [v204 #3B-#3D]: Zero-badge-clip appbar, safe-area #toast, or 03/05 CSS deduplication missing!")


    # 176. v205 Build, Deploy & Verification 9-Script Hardening + Global py_compile Gate (9 checks -> 969 total!)
    _dcw_v205 = read("scripts/deploy-cloudflare-worker.py")
    _cfg_v205 = read("scripts/configure-android-project.py")
    _pp_v205  = read("scripts/prepare-play-aab.py")
    _bsh_v205 = read("scripts/bundle-single-html.py")
    _gum_v205 = read("scripts/generate-update-manifest.py")
    _bds_v205 = read("scripts/build-dict-shards.py")
    _sim_v205 = read("scripts/kc-runtime-simulator.mjs")
    _ver_v205 = read("scripts/kc-behavioral-verifier.mjs")
    check("--input-type=module" in _dcw_v205 and "service\\s*:\\s*" in _dcw_v205 and "?t={int(time.time())}" in _dcw_v205, "REGRESSION [v205 #1]: ES-module node --check, relaxed service regex, or cache-busting health check missing in deploy-cloudflare-worker.py!")
    _dma_v205 = (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/direct/MainActivity.java"))
    check("10000" in _cfg_v205 and "dId.replaceAll(" in _dma_v205 and "15 * 1024 * 1024" in _dma_v205 and "if (!onPhoneCall)" in _dma_v205 and "SCREEN_ORIENTATION_USER_PORTRAIT" in _dma_v205 and "android:statusBarColor" not in _cfg_v205 and "android:navigationBarColor" not in _cfg_v205, "REGRESSION [v205 #2A]: versionCode fallback, dId slash strip, 15MB OTA cap, !onPhoneCall guard, USER_PORTRAIT, or edge-to-edge styles.xml fix missing in configure-android-project.py!")
    check('shutil.rmtree("/tmp/kc_direct_bak", ignore_errors=True)' in _pp_v205 and "[v205 FAIL-FAST SANITIZATION]" in _pp_v205 and "KC_DIRECT_ONLY_START" in _pp_v205 and "cdnjs.cloudflare.com" not in read("www/js/01b-core-literature-corner.js") and "KC_DIRECT_ONLY_START" in read("www/js/03-push-pdf-master.js") and "Partial Play Store signing secrets configured" in _pp_v205, "REGRESSION [v205 #2B]: Fresh backup wipe, fail-fast markers, KC_DIRECT_ONLY 01b/03 markers, or partial keystore gate missing in prepare-play-aab.py!")
    check("Missing referenced asset:" in _bsh_v205 and "[v205 STRICT ASSET INLINE]" in _bsh_v205 and "[v205 STRICT METADATA & BUNDLER GATE]" in _gum_v205 and 'src="./js/' in _gum_v205, "REGRESSION [v205 #3A]: Strict bundler asset fail-fast or generate-update-manifest.py integrity gate missing!")
    check("def strip_nuqta(s):" in _bds_v205 and "--allow-english-gloss" in _bds_v205 and "[v205 NUQTA-STRIPPED SHARD ALIAS]" in _bds_v205, "REGRESSION [v205 #3B]: Nuqta-stripped shard alias or --allow-english-gloss flag missing in build-dict-shards.py!")
    check("Suite E11b:" in _sim_v205 and "Suite B4.3b:" in _sim_v205 and "Suite A16:" in _sim_v205 and "runSuite6_HardeningInvariants" in _ver_v205 and "Suite 6D:" in _ver_v205, "REGRESSION [v205 #4A/#4B]: Expanded runtime simulator or behavioral verifier Suite 6 missing!")
    check("X-KC-Host-Secret" in wrk.splitlines()[4] and "poems:1,videos:1,events:1,ebooks:1" in wrk and "clearTimeout(i)" not in read("www/js/00-boot-guards-helpers.js"), "REGRESSION [v205 #4C-1]: Worker CORS X-KC-Host-Secret, KC_MERGE_PATCH_SECS, or 00 zero-clearTimeout(i) invariant failed!")
    check('document.getElementById("kc-about-admin-list")' in read("www/js/11-auth-ota-admin-back.js") and "window.renderAdminsInAboutTab =" not in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v205 #4C-2]: onAdminAccordionSearch in-place list update guard missing!")
    _pyc_errs = []
    for _py_s in sorted(glob.glob(os.path.join(ROOT, "scripts/*.py"))):
        try:
            py_compile.compile(_py_s, doraise=True)
        except Exception as _pe:
            _pyc_errs.append(f"{os.path.basename(_py_s)}: {_pe}")
    check(not _pyc_errs, f"REGRESSION [v205 #4C-3]: py_compile failed on scripts/*.py: {_pyc_errs}")


    # 177. v206 Native Android Java, Play Stub & Lockscreen Decline HMAC Hardening (10 checks -> 979 total!)
    _w_v206   = read("cloudflare-worker/worker.js")
    _fcm_v206 = read("native-src/android/java/KavyaFirebaseMessagingService.java")
    _ics_v206 = read("native-src/android/java/KavyaIncomingCallService.java")
    _nh_v206  = read("native-src/android/java/KavyaNotificationHelper.java")
    _ica_v206 = read("native-src/android/java/IncomingCallActivity.java")
    _car_v206 = read("native-src/android/java/KavyaCallActionReceiver.java")
    _pma_v206 = (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/play/MainActivity.java"))
    _ota_v206 = read("native-src/play/ota-stub.js")
    _gl_v206  = read("native-src/android/java/KavyaGlEncoderBridge.java")
    _mix_v206 = read("native-src/android/java/KavyaBroadcastAudioMixer.java")
    _ovl_v206 = read("native-src/android/java/KavyaBroadcastOverlayRenderer.java")
    check("[v206 LOCKSCREEN CALL-DECLINE HMAC]" in _w_v206 and "async function kcSignDeclineHmac(" in _w_v206 and "declineSigAuthorized=true" in _w_v206 and "data.declineSig=outSig" in _w_v206, "REGRESSION [v206 #1A]: HMAC declineSig signing/verification missing in worker.js!")
    check('"call_declined".equals(type)' in _fcm_v206 and '"last_ring_decline_sig"' in _fcm_v206 and '"last_ring_call_ts"' in _fcm_v206, "REGRESSION [v206 #1B]: call_declined silent handling or declineSig prefs missing in KavyaFirebaseMessagingService.java!")
    check("[v206 FULL-OVERLOAD CALLER+SIG]" in _ics_v206 and "[v206 SINGLE VIBRATION OWNER]" in _ics_v206 and "KC_DIRECT_ONLY_START" in _ics_v206 and "KC_DIRECT_ONLY_END" in _ics_v206, "REGRESSION [v206 #1C-1]: Full caller+sig overload, single vibration owner, or KC_DIRECT_ONLY markers missing in KavyaIncomingCallService.java!")
    check("[v206 CACHED LARGE LOGO]" in _nh_v206 and "[v206 ZERO-BROADCAST-KILL]" in _nh_v206 and "FLAG_ACTIVITY_REORDER_TO_FRONT" in _nh_v206 and "String declineSig" in _nh_v206, "REGRESSION [v206 #1C-2]: Cached logo, REORDER_TO_FRONT notification intent, or declineSig overload missing in KavyaNotificationHelper.java!")
    check("[v206 LOCKSCREEN UNLOCK HANDOFF]" in _ica_v206 and "KeyguardDismissCallback" in _ica_v206 and 'dec.putExtra("declineSig", declineSig)' in _ica_v206 and 'payload.put("declineSig", declineSig)' in _car_v206, "REGRESSION [v206 #1C-3]: KeyguardDismissCallback or declineSig forwarding missing in IncomingCallActivity/KavyaCallActionReceiver!")
    check("onRequestPermissionsResult(int requestCode" in _pma_v206 and "kcOnNativeNotifPermResult" in _pma_v206 and "kcAutoRequestNotifPermissionIfNeeded" not in _pma_v206 and "kcSavedCallVol" not in _pma_v206 and "window.location.href = u" in _ota_v206, "REGRESSION [v206 #2]: Play MainActivity permission callback, dead-field cleanup, or ota-stub location.href fallback missing!")
    check("detachEncoderSurfaceSync(long timeoutMs)" in _gl_v206 and "if (camProgram == 0 || aPosLoc < 0 || aTexLoc < 0) return;" in _gl_v206 and "ovlProgram != 0 && oPosLoc >= 0 && oTexLoc >= 0" in _gl_v206 and "detachEncoderSurfaceSync(500L)" in read("native-src/android/java/KavyaRtmpLiveActivity.java"), "REGRESSION [v206 #3A]: Sync encoder surface detach, EGL unbind, or shader location guards missing in KavyaGlEncoderBridge!")
    check("[v206 BATCHED 256-SAMPLE RING WRITE]" in _mix_v206 and "eosEmptyLoops >= 150" in _mix_v206 and "MAX_AUDIO_BYTES = 25L * 1024L * 1024L" in _mix_v206 and "private final Object monitorLock = new Object();" in _mix_v206, "REGRESSION [v206 #3B]: Batched ring writes, EOS loop cap, 25MB/HTML guard, or monitorLock missing in KavyaBroadcastAudioMixer!")
    check("private final Object logoLock = new Object();" in _ovl_v206 and "[v206 SAFE DAAD ELLIPSIZE & CLAMP]" in _ovl_v206 and "Math.max(24f * u," in _ovl_v206, "REGRESSION [v206 #3C]: logoLock or Daad badge ellipsize/clamp missing in KavyaBroadcastOverlayRenderer!")
    check("Suite E12a:" in read("scripts/kc-runtime-simulator.mjs") and "Suite E12b:" in read("scripts/kc-runtime-simulator.mjs") and "window.kcOnNativeNotifPermResult =" in read("www/js/13-impressions-wizard-prosody-plus.js"), "REGRESSION [v206 #4]: Simulator Suite E12a/E12b or 13 wizard kcOnNativeNotifPermResult hook missing!")


    # 178. v207 Remaining Native Android Java Files Hardening (9 checks -> 988 total!)
    _ong_v207  = read("native-src/android/java/KavyaOngoingCallService.java")
    _rsvc_v207 = read("native-src/android/java/KavyaRtmpLiveService.java")
    _rtmp_v207 = read("native-src/android/java/KavyaRtmpLiveActivity.java")
    _pub_v207  = read("native-src/android/java/KavyaRtmpPublisher.java")
    _nh_v207   = read("native-src/android/java/KavyaNotificationHelper.java")
    check("[v207 FULL-AUTH RECENTS LEAVE]" in _ong_v207 and 'conn.setRequestProperty("X-KC-Host-Secret", hostSec)' in _ong_v207 and 'conn.setRequestProperty("Authorization", "Bearer " + authTok)' in _ong_v207 and "setSwarSabhaSessionAuthed" in read("www/js/09d-swarsabha-rooms-moderation.js"), "REGRESSION [v207 #1A]: 6-arg authed setSwarSabhaSession or X-KC-Host-Secret/Bearer headers missing in KavyaOngoingCallService / 09d!")
    check("private static volatile int activeFgsFlags = 0;" in _ong_v207 and "[v207 FGS PROMOTION & 1-TO-1 VIDEO GUARD]" in _ong_v207 and "reqFlags == activeFgsFlags" in _ong_v207, "REGRESSION [v207 #1B]: FGS flag upgrade check or 1-to-1 video mediaPlayback guard missing in KavyaOngoingCallService!")
    check("[v207 LATE ACTION_START GUARD]" in _rsvc_v207 and "if (!KavyaRtmpLiveActivity.isBroadcastingNow)" in _rsvc_v207 and "[v207 CACHED LIVE LOGO]" in _rsvc_v207, "REGRESSION [v207 #2]: Late ACTION_START guard or cached WeakReference logo missing in KavyaRtmpLiveService!")
    check("[v207 POST-ENCODER FGS START]" in _rtmp_v207 and "[v192 + v207 SAFE GL/EOS/CODEC/OVERLAY SHUTDOWN ORDER]" in _rtmp_v207 and "glBridge.detachEncoderSurfaceSync(500L)" in _rtmp_v207 and "overlayThread.join(400L)" in _rtmp_v207, "REGRESSION [v207 #3A/#3B]: Post-encoder FGS start or safe GL/EOS/OverlayThread shutdown order missing in KavyaRtmpLiveActivity!")
    check("wasMuxStarted && muxStopOk && muxGotFirstVideoKey && directBytes > 4096L" in _rtmp_v207 and "camDisconnectedByOs" in _rtmp_v207 and "protected void onResume()" in _rtmp_v207 and "!Arrays.equals(curSps, lastSeqSps)" in _rtmp_v207, "REGRESSION [v207 #3C]: Corrupt MP4 muxStopOk guard, camera disconnect auto-resume, or dynamic SPS/PPS rebuild missing in KavyaRtmpLiveActivity!")
    check("smallestScreenWidthDp < 600" in _rtmp_v207 and "if (activityClosing.get()) return;" in _rtmp_v207 and "return dst.getName();" in _rtmp_v207 and "Thread.sleep(10L)" in _rtmp_v207, "REGRESSION [v207 #3C/#3D]: Large-screen orientation guard, onStatus activityClosing guard, API<29 dst.getName(), or audioRecThread backoff missing!")
    check("[v207 INSTANT KEYFRAME UNBLOCK]" in _pub_v207 and "queue.clear();" in _pub_v207 and "[v207 AUTH VS TRANSIENT RTMP ERROR]" in _pub_v207 and 'code.contains("BadName")' in _pub_v207, "REGRESSION [v207 #4A/#4B]: Instant keyframe unblock, reconnect queue clear, or auth-vs-transient RTMP error handling missing in KavyaRtmpPublisher!")
    check("s.toLowerCase(Locale.ROOT)" in _pub_v207 and "stoppedEmitted.compareAndSet(false, true)" in _pub_v207 and "(newestAudioTs - p.tsMs) <= 1500L" in _pub_v207 and 'if (!running.get()) { closeSocketLocalOnly(); throw new IOException("stopped"); }' in _pub_v207, "REGRESSION [v207 #4B/#4C]: Mid-connect abort, case-insensitive RTMP scheme, single stopped emit, or 1.5s stale audio drop missing in KavyaRtmpPublisher!")
    check("String declineSig" in _nh_v207 and "[v206 CACHED LARGE LOGO]" in _nh_v207 and "FLAG_ACTIVITY_REORDER_TO_FRONT" in _nh_v207 and "setDeleteIntent(declinePI)" in _nh_v207, "REGRESSION [v207 #5]: KavyaNotificationHelper declineSig, cached logo, or REORDER_TO_FRONT regressed!")


    # 179. v208 GitHub Actions CI/CD Hardening Guards (5 checks -> 993 total!)
    _wfa_v208 = read(".github/workflows/build-apk.yml")
    _wfw_v208 = read(".github/workflows/deploy-worker.yml")
    _wfp_v208 = read(".github/workflows/deploy-web-preview.yml")
    check('open(p,"w",encoding="utf-8").write(open(p,"r"' not in _wfa_v208 and _wfa_v208.count("python3 scripts/patch-proguard.py") == 2 and "Upgraded proguard ref in" in read("scripts/patch-proguard.py"), "REGRESSION [v208/v209 #1A]: 0-byte build.gradle truncation bug returned or patch-proguard.py missing!")
    check("node --input-type=module --check < cloudflare-worker/worker.js" in _wfa_v208 and "node --check cloudflare-worker/worker.js" not in _wfa_v208, "REGRESSION [v208 #1B]: build-apk.yml missing ES-module --input-type=module check for worker.js!")
    check("node --input-type=module --check < cloudflare-worker/worker.js" in _wfw_v208 and "node --check cloudflare-worker/worker.js" not in _wfw_v208, "REGRESSION [v208 #2]: deploy-worker.yml missing ES-module --input-type=module check for worker.js!")
    check("node --input-type=module --check < cloudflare-worker/worker.js" in _wfp_v208 and "cancel-in-progress: false" in _wfp_v208, "REGRESSION [v208 #3]: deploy-web-preview.yml missing ES-module worker check or safe concurrency!")
    check("jarsigner -verify app/build/outputs/bundle/release/app-release.aab || true" not in _wfa_v208 and "jarsigner -verify app/build/outputs/bundle/release/app-release.aab" in _wfa_v208, "REGRESSION [v208 #1C]: build-apk.yml Step 9B must enforce strict jarsigner -verify on signed AAB!")


    # 180. v209 Node 24 Actions, Vendor SHA-256 Fetcher, Reproducible CI, Strict SHA-1 & FCF Lint (8 checks -> 1001 total!)
    _wf_all_v209 = {os.path.basename(p): open(p, "r", encoding="utf-8").read() for p in sorted(glob.glob(os.path.join(ROOT, ".github/workflows/*.yml")))}
    _node20_bad = []
    _n20_re = re.compile(r"actions/(?:checkout|setup-node|setup-java|cache|upload-artifact|download-artifact|deploy-pages|upload-pages-artifact)@v[1-4]\b|actions/configure-pages@v[1-5]\b")
    for _wbn, _wtxt in _wf_all_v209.items():
        if _n20_re.search(_wtxt):
            _node20_bad.append(_wbn)
    check(not _node20_bad, f"REGRESSION [v209 #1]: Legacy Node 20 action refs found in {_node20_bad}!")
    _fvs_v209 = read("scripts/fetch-vendor-sdk.sh")
    check("--connect-timeout 10 --max-time 60" in _fvs_v209 and "compute_sha256" in _fvs_v209 and os.path.exists(os.path.join(ROOT, "scripts/vendor-sdk.sha256")), "REGRESSION [v209 #2]: Shared fetch-vendor-sdk.sh timeouts or SHA-256 verifier missing!")
    check("bash scripts/fetch-vendor-sdk.sh" in _wf_all_v209["build-apk.yml"] and "bash scripts/fetch-vendor-sdk.sh" in _wf_all_v209["deploy-web-preview.yml"], "REGRESSION [v209 #3]: Shared fetch-vendor-sdk.sh not wired into both build-apk.yml and deploy-web-preview.yml!")
    check("npm ci" in _wf_all_v209["build-apk.yml"] and "kc-gradle-v2-" in _wf_all_v209["build-apk.yml"] and "scripts/configure-android-project.py" in _wf_all_v209["build-apk.yml"], "REGRESSION [v209 #4]: npm ci or v2 Gradle cache key missing in build-apk.yml!")
    check("EXPECTED_SHA1=" in _wf_all_v209["build-apk.yml"] and "f4:af:4e:de:b8:2a:6f:ff:f2:0e:5f:76:25:e7:4e:d9:17:25:7d:44" in _wf_all_v209["build-apk.yml"] and "ACTUAL_SHA1" in _wf_all_v209["build-apk.yml"], "REGRESSION [v209 #5]: Strict APK SHA-1 equality check missing in build-apk.yml Step 8!")
    check("ANDROID_HOME or sdkmanager not found" in _wf_all_v209["build-apk.yml"] and "DIRECT_RELEASE_KEYSTORE_BASE64" in _wf_all_v209["build-apk.yml"] and "PlayStore-AAB-UNSIGNED" in _wf_all_v209["build-apk.yml"], "REGRESSION [v209 #6]: Fail-fast sdkmanager check, optional direct release keystore path, or unsigned AAB label missing in build-apk.yml!")
    check('ROLLBACK_TAG="v${APP_VER}"' in _wf_all_v209["build-apk.yml"] and "sleep 5" in _wf_all_v209["build-apk.yml"] and "check_edge_200" in _wf_all_v209["build-apk.yml"], "REGRESSION [v209 #7]: Versioned rollback tag or post-upload HTTP 200 edge check missing in build-apk.yml Step 10!")
    check("validate-fcf.yml" in _wf_all_v209 and "node --check firebase-cloud-function/index.js" in _wf_all_v209["validate-fcf.yml"], "REGRESSION [v209 #8]: validate-fcf.yml Cloud Function syntax CI workflow missing!")


    # 181. v210 Studio Broadcast Clean-Voice & Anti-Bleed Music DSP Engine (5 checks -> 1006 total!)
    _rtmp_v210 = read("native-src/android/java/KavyaRtmpLiveActivity.java")
    _mix_v210  = read("native-src/android/java/KavyaBroadcastAudioMixer.java")
    _j02_v210  = read("www/js/02-studio-pro.js")
    check("[v210 STUDIO BROADCAST CLEAN-VOICE CAPTURE]" in _rtmp_v210 and "MediaRecorder.AudioSource.VOICE_RECOGNITION" in _rtmp_v210 and "AcousticEchoCanceler.create(" not in _rtmp_v210 and "AutomaticGainControl.create(" not in _rtmp_v210, "REGRESSION [v210 #1]: Hardware AEC/AGC or telecom VOICE_COMMUNICATION returned in KavyaRtmpLiveActivity!")
    check("[v210 STUDIO BROADCAST 44.1kHz REAL-TIME DSP ENGINE" in _mix_v210 and "HPF_B0" in _mix_v210 and "LPF_B0" in _mix_v210 and "VPK_B0" in _mix_v210 and "MPK_B0" in _mix_v210, "REGRESSION [v210 #2]: 4-filter biquad DSP chain missing in KavyaBroadcastAudioMixer!")
    check("probeHeadsetConnected(" in _mix_v210 and "boolean sendLocalMonitor = hasMusic && probeHeadsetConnected(nowMs);" in _mix_v210 and "Math.tanh(" in _mix_v210, "REGRESSION [v210 #3]: Earbuds-only anti-bleed monitor shield or tanh brickwall limiter missing in KavyaBroadcastAudioMixer!")
    check("adaptiveNoiseFloor" in _mix_v210 and "gateGainSmooth" in _mix_v210 and "compThresh = 0.158f" in _mix_v210 and "targetDuck = (autoDuck && speechDuckNow) ?" in _mix_v210, "REGRESSION [v210 #4]: Adaptive noise gate, post-gate 3:1 compressor, or speech-triggered auto-ducking missing in KavyaBroadcastAudioMixer!")
    check("[v210 WEB STUDIO MASTER LIMITER & HYSTERESIS NOISE GATE]" in _j02_v210 and "[v210 FAN-PROOF ADAPTIVE NOISE FLOOR & -24dB HYSTERESIS GATE]" in _j02_v210 and "[v210 WEB ANTI-BLEED SPEAKER SHIELD]" in _j02_v210, "REGRESSION [v210 #5]: Web Studio Master Limiter, fan-proof -24dB noise gate, or anti-bleed speaker shield missing in 02-studio-pro.js!")


    # 182. v211 Deep Forensic Zero-Regression Fixes (6 checks -> 1012 total!)
    _w_v211   = read("cloudflare-worker/worker.js")
    _wfa_v211 = read(".github/workflows/build-apk.yml")
    _j02_v211 = read("www/js/02-studio-pro.js")
    _mix_v211 = read("native-src/android/java/KavyaBroadcastAudioMixer.java")
    _j09d_v211 = read("www/js/09d-swarsabha-rooms-moderation.js")
    _j01d_v211 = read("www/js/01d-core-reader-admin-prosody.js")
    check("[v211 AUTH-BEFORE-SA GUARD]" in _w_v211 and "custom_riddles:1,custom_sahityakars:1,arooz_lexicon:1,shabdakosh:1" in _w_v211, "REGRESSION [v211 #1/#6A]: Auth-before-SA guard or extended KC_ADMIN_SAVE_ALLOWED_SECS missing in worker.js!")
    check(_wfa_v211.count('cd "$REPO_ROOT" || true') == 2, "REGRESSION [v211 #2]: REPO_ROOT CWD guard missing from cleanup_direct/cleanup_play EXIT traps in build-apk.yml!")
    check("hasEarbudsWeb" in _j02_v211 and "gGain.connect(mgAudioDest._kcMasterLim || mgAudioDest);" in _j02_v211 and "_stRVol" in _j02_v211, "REGRESSION [v211 #3]: Web Studio volume restore, earbuds awareness, or guest Master Limiter missing in 02-studio-pro.js!")
    check("TYPE_BLE_SPEAKER" not in _mix_v211 and "[v211 INSTANT UNPLUG FLUSH]" in _mix_v211 and "mpkZ1 = 0f; mpkZ2 = 0f;" in _mix_v211, "REGRESSION [v211 #4]: BLE speaker echo exclusion, instant unplug flush, or music EQ reset missing in KavyaBroadcastAudioMixer.java!")
    check("window.ssGetFreshIdTokenP(false).then(function(freshTok)" in _j09d_v211, "REGRESSION [v211 #5]: Async ID token refresh for setSwarSabhaSessionAuthed missing in 09d!")
    check("[v211 PARTIAL COVER MERGE]" in _j01d_v211, "REGRESSION [v211 #6B]: Partial cover-field merge missing in 01d-core-reader-admin-prosody.js!")


    # 183. v212 Clean Architecture Phase 1 — Zero-Duplicate Structural Gates (8 checks -> 1020 total!)
    _all_js_comb_v212 = "\n".join(js_files.values())
    _dma_v212 = (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/direct/MainActivity.java"))
    _pma_v212 = (read("native-src/android/java/BaseMainActivity.java") + "\n" + read("native-src/play/MainActivity.java"))
    _cfg_v212 = read("scripts/configure-android-project.py")
    check(len(_cfg_v212.splitlines()) < 600 and "public class MainActivity extends BaseMainActivity" in _dma_v212 and 'native-src/direct/MainActivity.java' in _cfg_v212, "REGRESSION [v212 #1]: configure-android-project.py bloated back >600 lines or standalone native-src/direct/MainActivity.java missing!")
    _p_jsi = set(re.findall(r"@JavascriptInterface\s+public\s+\S+\s+([A-Za-z0-9_]+)\s*\(", _pma_v212))
    _d_jsi = set(re.findall(r"@JavascriptInterface\s+public\s+\S+\s+([A-Za-z0-9_]+)\s*\(", _dma_v212))
    check(_p_jsi.issubset(_d_jsi) and len(_p_jsi) >= 40, f"REGRESSION [v212 #2]: Play/Direct MainActivity @JavascriptInterface parity drift: missing in Direct = {_p_jsi - _d_jsi}!")
    check(len(re.findall(r"window\.renderMatraPane\s*=\s*function", _all_js_comb_v212)) == 1 and 'KC_LIFECYCLE.emit("renderMatraPane:after"' in j04, "REGRESSION [v212 #3]: renderMatraPane monkey-patching returned (must have EXACTLY 1 canonical definition + KC_LIFECYCLE hooks)!")
    check(len(re.findall(r'KC_LIFECYCLE\.register\("renderMatraPane:after"', _all_js_comb_v212)) == 8, "REGRESSION [v212 #4]: Expected all 8 ordered renderMatraPane:after KC_LIFECYCLE hooks across 04/05/06/07/13!")
    check(len(re.findall(r"window\.renderAdminsInAboutTab\s*=\s*function", _all_js_comb_v212)) == 1 and len(re.findall(r"window\.renderAdminsDirectory\s*=\s*function", _all_js_comb_v212)) == 1 and len(re.findall(r"window\.onAdminAccordionSearch\s*=\s*function", _all_js_comb_v212)) == 1, "REGRESSION [v212 #5]: Duplicate shadowed Admin Directory definitions returned outside canonical owner 11!")
    check(len(re.findall(r"window\.enableDevicePushNotifications\s*=\s*function", _all_js_comb_v212)) == 1, "REGRESSION [v212 #6]: Duplicate shadowed enableDevicePushNotifications returned outside canonical owner 11!")
    check(len(re.findall(r"window\.analyzeFullPoemOrText\s*=\s*function", j04)) == 1 and len(re.findall(r"window\.buildPoemAnalysisHTML\s*=\s*function", j04)) == 1, "REGRESSION [v212 #7]: Dead v12.44/v12.46/v13.0 prosody overrides returned in 04-chhand-matra-engine.js!")
    check("KC_DIRECT_ONLY_START" not in _pma_v212 and "KCAppUpdater" not in _pma_v212 and "KCAppUpdater" in _dma_v212, "REGRESSION [v212 #8]: Play/Direct MainActivity isolation boundary violated!")


    # 184. v213 Clean Architecture Phase 2 — ZERO Multi-Defined Global window.<fn> Overwrites Across Entire App (5 checks -> 1025 total!)
    check("pipe: function(evt, initialVal, ctx)" in read("www/js/00-boot-guards-helpers.js"), "REGRESSION [v213 #1]: KC_LIFECYCLE.pipe() transform bus missing in 00-boot-guards-helpers.js!")
    _multi_win_v213 = {}
    for _fn_213, _src_213 in sorted(js_files.items()):
        for _ln_213 in _src_213.splitlines():
            for _m_213 in re.finditer(r'(?<![\w.])window\.([A-Za-z_$][A-Za-z0-9_$]*)\s*=(?!=)', _ln_213):
                _sym_213 = _m_213.group(1)
                if _sym_213.startswith(("_", "KC_")):
                    continue
                _aft_213 = _ln_213[_m_213.end():].strip()
                if (re.match(r'^(?:async\s+)?function\b', _aft_213) or re.match(r'^(?:async\s+)?\([^)]*\)\s*=>', _aft_213) or re.match(r'^(?:window\.)?[A-Za-z_$][A-Za-z0-9_$]*\s*;', _aft_213)) and not re.match(r'^(?:true|false|null|undefined|NaN|Infinity)\s*;', _aft_213):
                    _multi_win_v213.setdefault(_sym_213, []).append(_fn_213)
    _bad_multi_213 = {k: v for k, v in _multi_win_v213.items() if len(v) > 1}
    check(len(_bad_multi_213) == 0, f"REGRESSION [v213 #2]: Global window.<fn> monkey-patching returned! Multi-defined: {_bad_multi_213}")
    check('KC_LIFECYCLE.pipe("analyzeFullPoemOrText:pipe"' in j04 and 'KC_LIFECYCLE.pipe("buildPoemAnalysisHTML:pipe"' in j04, "REGRESSION [v213 #3]: Prosody KC_LIFECYCLE.pipe hooks missing in 04-chhand-matra-engine.js!")
    check('KC_LIFECYCLE.emit("cloudSaveDoc:before"' in read("www/js/01a-core-cloud-state.js") and 'KC_LIFECYCLE.emit("renderAdminStudio:after"' in read("www/js/01d-core-reader-admin-prosody.js") and 'KC_LIFECYCLE.emit("openVideoPlayer:after"' in read("www/js/11-auth-ota-admin-back.js"), "REGRESSION [v213 #4]: Canonical lifecycle emitters missing in 01a/01d/11!")
    check("window.KC_MAHA_DICT_API._precisionHook =" in read("www/js/06-maha-shabdakosh.js") and "window.kcOpenStudioLiveVideoPlayer = openVideoPlayer;" in read("www/js/02-studio-pro.js"), "REGRESSION [v213 #5]: Standalone precision hook in 06 or kcOpenStudioLiveVideoPlayer in 02 missing!")


    # 185. v214 Clean Architecture Phase 3 — Zero-Duplicate CSS, Semantic Tokens & !important Budget Gate (5 checks -> 1030 total!)
    _c01_214 = read("www/css/01-core-theme-layout.css")
    _all_css_214 = [read(os.path.join("www/css", os.path.basename(_cp))) for _cp in _all_css_paths]
    check("[v214 CLEAN ARCH SEMANTIC TOKENS]" in _c01_214 and "--kc-z-confirm: 100050;" in _c01_214 and "--kc-safe-top:" in _c01_214, "REGRESSION [v214 #1]: Semantic layout/safe-area/z-index tokens missing in 01-core-theme-layout.css!")
    _tot_imp_214 = sum(_ct.count("!important") for _ct in _all_css_214)
    check(_tot_imp_214 <= 630, f"REGRESSION [v214 #2]: CSS !important bloat returned ({_tot_imp_214} > 630 budget; down from 973)!")
    check("backdrop-filter: blur(" not in "".join(_all_css_214), "REGRESSION [v214 #3]: GPU-killing backdrop-filter: blur() returned in CSS!")
    # Verify ZERO duplicate top-level selectors across all 5 CSS files!
    def _scan_css_top_dups(css_list):
        _seen_s = {}
        for _fi, _ct in enumerate(css_list):
            _cl = re.sub(r'/\*[\s\S]*?\*/', '', _ct)
            _d = 0; _st = 0; _q = None
            for _ci, _ch in enumerate(_cl):
                if _q:
                    if _ch == _q and (_ci == 0 or _cl[_ci-1] != "\\"): _q = None
                else:
                    if _ch in ("'", '"'): _q = _ch
                    elif _ch == "{":
                        if _d == 0:
                            _hdr = re.sub(r'\s+', ' ', _cl[_st:_ci]).strip()
                            if _hdr and not _hdr.startswith("@"):
                                _seen_s[_hdr] = _seen_s.get(_hdr, 0) + 1
                        _d += 1
                    elif _ch == "}":
                        _d = max(0, _d - 1)
                        if _d == 0: _st = _ci + 1
                    elif _ch == ";" and _d == 0:
                        _st = _ci + 1
        return {k: v for k, v in _seen_s.items() if v > 1}
    _dup_css_214 = _scan_css_top_dups(_all_css_214)
    check(len(_dup_css_214) == 0, f"REGRESSION [v214 #4]: Duplicate top-level CSS selectors returned: {list(_dup_css_214.items())[:8]}")
    check(sum(len(_ct.encode("utf-8")) for _ct in _all_css_214) < 275000, "REGRESSION [v214 #5]: Consolidated 5-file CSS size exceeded 275 KB bloat ceiling!")


    # 186. v215 Clean Architecture Phase 4 — Module Manifest, TypeScript Contracts & esbuild Toolchain (6 checks -> 1036 total!)
    _pkg_215 = read("package.json")
    _man_215 = read("scripts/module-manifest.json")
    _vma_215 = read("scripts/verify-module-architecture.py")
    _bwb_215 = read("scripts/build-web-bundle.mjs")
    _dts_215 = read("types/kavya-chaupal.d.ts")
    check(f'"version": "{CUR_VER}"' in _pkg_215 and '"esbuild"' in _pkg_215 and '"typescript"' in _pkg_215 and '"verify:all"' in _pkg_215, "REGRESSION [v215 #1]: package.json missing CUR_VER sync, esbuild/typescript devDeps, or verify:all script!")
    check('"maxGlobalWindowOverwrites": 0' in _man_215 and '"maxDuplicateTopCssSelectors": 0' in _man_215 and '"KCAppUpdater"' in _man_215, "REGRESSION [v215 #2]: scripts/module-manifest.json missing zero-overwrite/zero-CSS-dupe budgets or bridge declarations!")
    check("KAVYA CHAUPAL ARCHITECTURE VERIFIER PASSED" in _vma_215 and "orphan_regs" in _vma_215 and "bad_native_calls" in _vma_215, "REGRESSION [v215 #3]: scripts/verify-module-architecture.py missing lifecycle bijection or native bridge verification!")
    check("esbuild.transform" in _bwb_215 and '["es2020", "chrome88"]' in _bwb_215 and "kc-app.min.js" in _bwb_215, "REGRESSION [v215 #4]: scripts/build-web-bundle.mjs missing ES2020/Chrome88 esbuild check or minified bundle builder!")
    check("export type KCLifecycleChannel =" in _dts_215 and "export interface KCAndroidAudioBridge" in _dts_215 and os.path.exists(os.path.join(ROOT, "tsconfig.json")), "REGRESSION [v215 #5]: types/kavya-chaupal.d.ts or tsconfig.json missing!")
    check("python3 scripts/verify-module-architecture.py" in read(".github/workflows/build-apk.yml") and "npx tsc --noEmit" in read(".github/workflows/build-apk.yml") and "node scripts/build-web-bundle.mjs --check" in read(".github/workflows/build-apk.yml") and "python3 scripts/verify-module-architecture.py" in read(".github/workflows/deploy-web-preview.yml"), "REGRESSION [v215 #6]: Phase 4 architecture/type/esbuild gates missing from CI workflows!")


    # 187. v216 Clean Architecture Phase 5 Master — BaseMainActivity Inheritance, Split 04a/04b/04c & Single window.kcEsc (6 checks -> 1042 total!)
    _bma_216 = read("native-src/android/java/BaseMainActivity.java")
    _pma_sub_216 = read("native-src/play/MainActivity.java")
    _dma_sub_216 = read("native-src/direct/MainActivity.java")
    check("public abstract class BaseMainActivity extends BridgeActivity" in _bma_216 and "KCAppUpdater" not in _bma_216 and "REQUEST_INSTALL_PACKAGES" not in _bma_216, "REGRESSION [v216 #1]: Play-clean BaseMainActivity.java missing or polluted with banned tokens!")
    check("public class MainActivity extends BaseMainActivity" in _pma_sub_216 and len(_pma_sub_216.splitlines()) <= 30, f"REGRESSION [v216 #2]: Play MainActivity.java must remain a thin <=30-line BaseMainActivity subclass (got {len(_pma_sub_216.splitlines())} lines)!")
    check("public class MainActivity extends BaseMainActivity" in _dma_sub_216 and len(_dma_sub_216.splitlines()) <= 600 and "KCAppUpdater" in _dma_sub_216, f"REGRESSION [v216 #3]: Direct MainActivity.java must remain a clean <=600-line BaseMainActivity subclass (got {len(_dma_sub_216.splitlines())} lines)!")
    check(not os.path.exists(os.path.join(ROOT, "www/js/04-chhand-matra-engine.js")) and os.path.exists(os.path.join(ROOT, "www/js/04a-chhand-core-catalog.js")) and os.path.exists(os.path.join(ROOT, "www/js/04b-chhand-mukt-riddles-jayanti.js")) and os.path.exists(os.path.join(ROOT, "www/js/04c-chhand-scientific-engine.js")), "REGRESSION [v216 #4]: 04a/04b/04c clean prosody split missing or legacy 04-chhand-matra-engine.js returned!")
    check("window.kcEsc = function(s)" in read("www/js/00-boot-guards-helpers.js") and "function esc(str) { return window.kcEsc(str); }" in read("www/js/01a-core-cloud-state.js") and len(re.findall(r"function\s+(?:escH|kcEsc)\s*\(", "\n".join(js_files.values()))) == 0, "REGRESSION [v216 #5]: Single canonical window.kcEsc regressed or duplicate local escH/kcEsc helpers returned!")
    check(max(len(s.splitlines()) for s in js_files.values()) <= 7500, "REGRESSION [v216 #6]: A JS module exceeded the 7,500-line ceiling!")


    # 188. v217 True Zero-Overwrite & Zero-Monkey-Patch Architectural Seal (5 checks -> 1047 total!)
    _top_fns_217 = {}
    _win_fns_217 = {}
    _dyn_mp_217 = []
    for _fn_217, _src_217 in sorted(js_files.items()):
        for _li_217, _ln_217 in enumerate(_src_217.splitlines(), 1):
            _mtf_217 = re.match(r'^(?:async\s+)?function\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*\(', _ln_217)
            if _mtf_217:
                _top_fns_217.setdefault(_mtf_217.group(1), []).append(_fn_217)
            if re.search(r'window\[\s*fnName\s*\]\s*=|_v2605Wrapped|__kcV2605Hooked|_kcI18nWrapped', _ln_217):
                _dyn_mp_217.append(f"{_fn_217}:L{_li_217}")
            for _mw_217 in re.finditer(r'(?<![\w.])window\.([A-Za-z_$][A-Za-z0-9_$]*)\s*=(?!=)', _ln_217):
                _sym_217 = _mw_217.group(1)
                if _sym_217.startswith(("_", "KC_")):
                    continue
                _aft_217 = _ln_217[_mw_217.end():].strip()
                if (re.match(r'^(?:async\s+)?function\b', _aft_217) or re.match(r'^(?:async\s+)?\([^)]*\)\s*=>', _aft_217) or re.match(r'^(?:window\.)?[A-Za-z_$][A-Za-z0-9_$]*\s*;', _aft_217)) and not re.match(r'^(?:true|false|null|undefined|NaN|Infinity)\s*;', _aft_217):
                    _win_fns_217.setdefault(_sym_217, []).append(_fn_217)
    _shadow_217 = {}
    for _s217 in set(_top_fns_217) | set(_win_fns_217):
        _tl = _top_fns_217.get(_s217, [])
        _wl = _win_fns_217.get(_s217, [])
        if len(_tl) > 1 or (_tl and _wl and not (len(_tl) == 1 and len(_wl) == 1 and _tl[0] == _wl[0] and re.search(rf'window\.{_s217}\s*=\s*{_s217}\s*;', js_files[_tl[0]]))):
            _shadow_217[_s217] = (_tl, _wl)
    check(len(_shadow_217) == 0, f"REGRESSION [v217 #1]: Top-level function shadowed by window.<fn>: {_shadow_217}")
    check(len(_dyn_mp_217) == 0, f"REGRESSION [v217 #2]: Dynamic window[fnName]= or legacy monkey-patch flags returned: {_dyn_mp_217}")
    check("window.kcNavTxn = function(" in read("www/js/00-boot-guards-helpers.js") and "window._kcNavTxnHandler = function(" in read("www/js/11-auth-ota-admin-back.js"), "REGRESSION [v217 #3]: Declarative kcNavTxn transaction bus missing in 00/11!")
    check("window.KC_MAHA_DICT_API._lookupPrecisionHook =" in read("www/js/06-maha-shabdakosh.js") and 'KC_LIFECYCLE.pipe("showToast:text"' in read("www/js/01a-core-cloud-state.js") and 'KC_LIFECYCLE.pipe("formatTimeHi:pipe"' in read("www/js/01a-core-cloud-state.js"), "REGRESSION [v217 #4]: Precision lookup hook or showToast/formatTimeHi KC_LIFECYCLE pipes missing!")
    check("04-chhand-matra-engine.js" not in read("ARCHITECTURE_HINDI.txt"), "REGRESSION [v217 #5]: Stale 04-chhand-matra-engine.js reference in ARCHITECTURE_HINDI.txt!")


    # 189. v218 Final Forensic Seal — Native Capacitor switchTab Guard, Single saveWordOverrides & Zero Async/Alias Shadows (3 checks -> 1050 total!)
    check("if (!fromPop && !_isCapNativeTab && _prevTabName !== tabName) pushAppView" in read("www/js/01b-core-literature-corner.js"), "REGRESSION [v218 #1]: Native Capacitor switchTab double-history push guard missing in 01b!")
    check("var _origSaveOvr =" not in read("www/js/05-arooz-taqti-and-guru.js") and "kc_arooz_word_ovr_perm_v2542" in read("www/js/05-arooz-taqti-and-guru.js"), "REGRESSION [v218 #2]: Internal saveWordOverrides self-patch returned in 05!")
    check("function saveEbookForm(" not in read("www/js/01d-core-reader-admin-prosody.js") and "function openOrToggleScreenShare(" not in read("www/js/01c-core-calling-social.js") and "window.openVideoModal =" not in read("www/js/02-studio-pro.js"), "REGRESSION [v218 #3]: Shadowed saveEbookForm, openOrToggleScreenShare or openVideoModal returned!")


    # 190. v219 Final Zero-Duplicate Cleanup — Zero Duplicate @keyframes, Single kcSwapLiveOtaHtml & Zero Dead _rawNav (2 checks -> 1052 total!)
    check("@keyframes livePulse" not in read("www/css/02-social-rtc-swarsabha.css") and "@keyframes livePulse" in read("www/css/01-core-theme-layout.css"), "REGRESSION [v219 #1]: Duplicate @keyframes livePulse returned in 02-social-rtc-swarsabha.css!")
    check("function kcSwapLiveOtaHtml(" in read("www/js/11-auth-ota-admin-back.js") and "_rawNav" not in read("www/js/11-auth-ota-admin-back.js"), "REGRESSION [v219 #2]: Unified kcSwapLiveOtaHtml() missing or dead _rawNav returned in 11-auth-ota-admin-back.js!")


    # 191. v220 Deep UX & Wiring Audit Seal (3 checks -> 1055 total!)
    check("window.setKavyaKoshSubMode(snap.koshSub)" in read("www/js/11-auth-ota-admin-back.js") and "setKoshSubTab" not in read("www/js/11-auth-ota-admin-back.js"), "REGRESSION [v220 #1]: Kavya Kosh Back-button sub-tab restore (setKavyaKoshSubMode) regressed in 11!")
    check("window.KC_MAHA_DICT_API._lookupPrecisionHook" in read("www/js/06-maha-shabdakosh.js") and "this._lookupPrecisionHook" not in read("www/js/06-maha-shabdakosh.js"), "REGRESSION [v220 #2]: Unbound-this hazard returned in 06 KC_MAHA_DICT_API.lookupLocal!")
    check("[v220 EAGER INTEREST HOOKS]" in read("www/js/10-telemetry-ranking-shelves.js") and "[v220 ZERO-WASTED-HOME-PAINT]" in read("www/js/01b-core-literature-corner.js"), "REGRESSION [v220 #3]: Eager interest hooks in 10 or zero-wasted hidden Home paint guard in 01b missing!")


    # 192. v221 Swar-Sabha 1-Hour Multi-Speaker Audio Stability & Global SFX Seal (8 checks -> 1063 total!)
    check("window.ssAuthedWorkerPost = function(" in read("www/js/09c-swarsabha-sfu-webrtc.js") and "[v221 PROACTIVE 45-MIN TOKEN REFRESH]" in read("www/js/09d-swarsabha-rooms-moderation.js") and 'window.ssAuthedWorkerPost("/sfu/room/speaker"' in read("www/js/09b-swarsabha-state-recorder.js"), "REGRESSION [v221 #1]: 1-hour Firebase ID token auto-retry (ssAuthedWorkerPost) or 45m refresh missing!")
    check("[v221 1-HOUR STALE SFU SESSION SELF-HEAL]" in read("www/js/09c-swarsabha-sfu-webrtc.js") and "_trCntBe >= 24" in read("www/js/09c-swarsabha-sfu-webrtc.js") and "ssState.sfuSessionCreatedAt = Date.now();" in read("www/js/09c-swarsabha-sfu-webrtc.js"), "REGRESSION [v221 #2]: 1-hour stale SFU session & transceiver bloat auto-rebuild missing in 09c!")
    check("[v221 ZERO-1HR-GHOST-STARVATION]" in wrk and "[v221 ZERO-1HR-SLOT-STARVATION]" in read("www/js/09c-swarsabha-sfu-webrtc.js"), "REGRESSION [v221 #3]: 1-hour ghost speaker pruning in worker.js or freshest-first slot sort in 09c missing!")
    check('[v221 ZERO-1HR-PARTICIPANT-CUTOFF]' in read("www/js/09d-swarsabha-rooms-moderation.js") and '.where("present", "==", true).limit(150)' in read("www/js/09d-swarsabha-rooms-moderation.js"), "REGRESSION [v221 #4]: 1-hour participants.limit(150) where(present==true) fix missing in 09d!")
    check("SS_KV_DAAD_PREFIX" in wrk and "kcGetMergedRoomDaads" in wrk and "[v221 CROSS-POP GLOBAL SFX SYNC]" in wrk, "REGRESSION [v221 #5]: Cross-PoP KV sync for Swar-Sabha Clapping/Wah-Wah SFX missing in worker.js!")
    check("[v221 ZERO-STALE-SFX-ON-JOIN]" in read("www/js/09c-swarsabha-sfu-webrtc.js") and "edgeReactInitDone" in read("www/js/09b-swarsabha-state-recorder.js"), "REGRESSION [v221 #6]: Zero-stale-SFX-on-join Listener guard missing in 09b/09c!")
    check("[v221 GLOBAL CUSTOM SFX CLOUD SHARE]" in read("www/js/09d-swarsabha-rooms-moderation.js") and "window.ssStopActiveSfxNow =" in read("www/js/09d-swarsabha-rooms-moderation.js") and "sfxUrl: sharedSfxUrl" in read("www/js/09d-swarsabha-rooms-moderation.js"), "REGRESSION [v221 #7]: Global R2 custom SFX sharing or ssStopActiveSfxNow missing in 09d!")
    check("window.kcTapSfxIntoSwarSabhaRec =" in read("www/js/09b-swarsabha-state-recorder.js") and "ssState.onPhoneCall) return;" in read("www/js/09d-swarsabha-rooms-moderation.js"), "REGRESSION [v221 #8]: SFX recording bus tap in 09b or GSM phone-call SFX guard in 09d missing!")


    # 193. v222 Clean Video Recording (Optional Logo + Zero Theme-Tag) & Video Call Mid-Call Renegotiation Seal (5 checks -> 1068 total!)
    _kbor_222 = read("native-src/android/java/KavyaBroadcastOverlayRenderer.java")
    _j02_222 = read("www/js/02-studio-pro.js")
    check("public boolean showLogo = false;" in _kbor_222 and "drawTopCenterBadge(c, w, u, badge" not in _kbor_222 and "[v222 ZERO-THEME-TAG]" in _kbor_222, "REGRESSION [v222 #1]: Native KavyaBroadcastOverlayRenderer burned theme-name badge returned or showLogo not optional!")
    check('if (act === "toggleLogo")' in _j02_222 and "kc_studio_show_logo_v1" in _j02_222 and "[v222 OPTIONAL KAVYA CHAUPAL LOGO ONLY" in _j02_222, "REGRESSION [v222 #2]: Optional Kavya Chaupal logo toggle missing in 02-studio-pro.js!")
    check("oc.fillText(frObj.badge" not in _j02_222 and "kcs18-frame-badge" not in _j02_222 and "kcs18-brand-logo-pill" in _j02_222, "REGRESSION [v222 #3]: Permanent theme-name badge returned in 02-studio-pro.js preview or canvas!")
    check(".kcs18-brand-logo-pill" in read("www/css/03-studio-media-shelves.css"), "REGRESSION [v222 #4]: Optional .kcs18-brand-logo-pill CSS missing in 03-studio-media-shelves.css!")
    check("[v222 VIDEO CALL MID-CALL RENEGOTIATION]" in read("www/js/01c-core-calling-social.js") and "if (!hadVidSender && cs && cs.roomId) kcRequestOrSendPairOffer" in read("www/js/01c-core-calling-social.js"), "REGRESSION [v222 #5]: Mid-call Audio->Video SDP renegotiation missing in 01c-core-calling-social.js!")


    # 194. v223 Native & Web Pre-Start Ready Preview + 3-2-1 Countdown Timer & Exact Resolution Fidelity Seal (5 checks -> 1073 total!)
    _rtmp_223 = read("native-src/android/java/KavyaRtmpLiveActivity.java")
    _j02_223 = read("www/js/02-studio-pro.js")
    check("[v223 READY-PREVIEW-FIRST]" in _rtmp_223 and "[v223 NATIVE 3-2-1 COUNTDOWN OVERLAY]" in _rtmp_223 and "onMainRecordOrLiveBtnTapped()" in _rtmp_223, "REGRESSION [v223 #1]: Native Ready Preview or 3-2-1 countdown overlay missing in KavyaRtmpLiveActivity.java!")
    check("[v223 TRUE-1080P PORTRAIT FALLBACK]" in _rtmp_223 and 'sumM.put("width", effW);' in _rtmp_223 and 'countdownSec = Math.max(0, Math.min(10, o.optInt("countdownSec", 3)));' in _rtmp_223, "REGRESSION [v223 #2]: True 1080p portrait fallback, width/height telemetry, or countdownSec parsing missing in KavyaRtmpLiveActivity.java!")
    check(_j02_223.count('countdownSec: Number(st.countdownSec != null ? st.countdownSec : 3),') == 2, "REGRESSION [v223 #3]: countdownSec must be forwarded into BOTH Native RTMP Live & Native Local Record configs in 02-studio-pro.js!")
    check("[v223 EXACT SELECTED RESOLUTION]" in _j02_223 and 'if (needCam && Number(st.countdownSec || 0) > 0)' in _j02_223, "REGRESSION [v223 #4]: Exact Web Studio resolution enforcement or Web Live countdown missing in 02-studio-pro.js!")
    check('if (s.burnFrameInVideo !== false || (s.showBrandLogo && !s.cleanScreenHud)) {\n          var ovSolo = ensureCachedBroadcastOverlay(W, H, s);' in _j02_223, "REGRESSION [v223 #5]: Solo-fast optional logo canvas blit missing in 02-studio-pro.js!")


    # 195. v224 Marathon Swar-Sabha Listener Stability & Studio Preview/Countdown Seal (5 checks -> 1078 total!)
    check("[v224 PREVIEW-MUSIC-HONOR]" in read("native-src/android/java/KavyaRtmpLiveActivity.java") and "userTouchedMusicInPreview = true;" in read("native-src/android/java/KavyaRtmpLiveActivity.java"), "REGRESSION [v224 #1]: Ready-Preview music choice preservation missing in KavyaRtmpLiveActivity.java!")
    check("var countdownCancelCb = null;" in read("www/js/02-studio-pro.js") and "[v224 LISTENER MUSIC AUTOPLAY PROMPT]" in read("www/js/02-studio-pro.js"), "REGRESSION [v224 #2]: Web Live countdown cancel resolution or Swar-Sabha music autoplay unlock bar missing in 02-studio-pro.js!")
    check("[v224 MARATHON ZERO-BYTE SILENT-STALL WATCHDOG]" in read("www/js/09c-swarsabha-sfu-webrtc.js") and "ssState._sfuZeroByteStrikes >= 8" in read("www/js/09c-swarsabha-sfu-webrtc.js"), "REGRESSION [v224 #3]: Marathon Zero-Byte Silent-Audio Stall Watchdog missing in 09c-swarsabha-sfu-webrtc.js!")
    check("if (_rkList.length > 250)" in read("www/js/09c-swarsabha-sfu-webrtc.js") and "window.__kcRoomMusicNeedsUnlock && !ssState.localMusicMuted" in read("www/js/09c-swarsabha-sfu-webrtc.js"), "REGRESSION [v224 #4]: Bounded seenReactIds or room-music unlock bar sync missing in 09c-swarsabha-sfu-webrtc.js!")
    check("[v224 MARATHON CO-HOST KEEPALIVE FAILOVER]" in read("www/js/09d-swarsabha-rooms-moderation.js") and "for BOTH Speakers & Listeners!" in read("www/js/09d-swarsabha-rooms-moderation.js"), "REGRESSION [v224 #5]: Universal 45m Listener token refresh or Co-Host marathon keepalive failover missing in 09d!")


    # 196. v225 Universal All-Hear-All Swar-Sabha Audio Parity Seal (6 checks -> 1084 total!)
    check("[v225 CROSS-POP UNIVERSAL AUDIO SHIELD]" in wrk and "_ssSpeakerKvFreshMem" in wrk and "const staleLimSp = v.onPhoneCall ? 1200000 : 600000;" in wrk, "REGRESSION [v225 #1]: Cross-PoP 4-min KV liveness refresh or 10-min ghost limit missing in worker.js!")
    check("[v225 ZERO HYBRID SPLIT-BRAIN]" in read("www/js/09c-swarsabha-sfu-webrtc.js") and "[v225 FALLBACK BROADCAST]" in read("www/js/09c-swarsabha-sfu-webrtc.js"), "REGRESSION [v225 #2]: Hybrid SFU/P2P split-brain fix missing in 09c!")
    check("[v225 FRESHEST-SFU-MERGE]" in read("www/js/09c-swarsabha-sfu-webrtc.js") and "var parts = ssMergeAuthoritativeSpeakers();" in read("www/js/09c-swarsabha-sfu-webrtc.js") and "var mergedSpk = ssMergeAuthoritativeSpeakers();" in read("www/js/09c-swarsabha-sfu-webrtc.js"), "REGRESSION [v225 #3]: Authoritative freshest-track merger missing in 09c!")
    check("[v225 PER-SPEAKER & OUTBOUND AUDIO PARITY WATCHDOG]" in read("www/js/09c-swarsabha-sfu-webrtc.js") and "ssState._sfuPeerZeroStrikes" in read("www/js/09c-swarsabha-sfu-webrtc.js") and "ssState._sfuOutZeroStrikes" in read("www/js/09c-swarsabha-sfu-webrtc.js"), "REGRESSION [v225 #4]: Per-speaker inbound or outbound zero-byte auto-healer missing in 09c!")
    check("[v225 TRANSIENT PUBLISH RETRY]" in read("www/js/09b-swarsabha-state-recorder.js"), "REGRESSION [v225 #5]: 2.5s transient /sfu/room/speaker publish retry missing in 09b!")
    check('elH.getAttribute("data-tid") !== liveTrH.id' in read("www/js/09c-swarsabha-sfu-webrtc.js"), "REGRESSION [v225 #6]: Clean MediaStream reuse & data-tid check missing in 09c!")


    # 197. v226 Full-Stack Cross-Layer Contract Seal (2 checks -> 1086 total!)
    check("window.kcUploadMediaToR2" not in read("www/js/09d-swarsabha-rooms-moderation.js") and 'window.kcUploadToFreeMediaVault(f, "kavya_chaupal/sfx"' in read("www/js/09d-swarsabha-rooms-moderation.js"), "REGRESSION [v226 #1]: Custom SFX cloud upload must call canonical window.kcUploadToFreeMediaVault in 09d!")
    check("JS->Java bridge mismatch" in read("scripts/verify-module-architecture.py") and "JS/Java->Worker unmatched route" in read("scripts/verify-module-architecture.py"), "REGRESSION [v226 #2]: Cross-layer bridge/route contract gates missing in verify-module-architecture.py!")


    # 198. v227 Play-Safe Live Remote Config + Official Google Play In-App Updates Seal (6 checks -> 1092 total!)
    _j01a_227 = read("www/js/01a-core-cloud-state.js")
    _j01d_227 = read("www/js/01d-core-reader-admin-prosody.js")
    _ph_227 = read("native-src/play/KavyaPlayUpdateHelper.java")
    _pstub_227 = read("native-src/play/ota-stub.js")
    _ppa_227 = read("scripts/prepare-play-aab.py")
    check("window.kcGetRemoteConfig = function(" in _j01a_227 and "window.kcApplyRemoteConfigNow = function(" in _j01a_227 and "window.kcIsRemoteFeatureEnabled = function(" in _j01a_227, "REGRESSION [v227 #1]: Play-safe Live Remote Config engine missing in 01a!")
    check('id="kc-remote-notice-banner"' in read("www/index.html") and ".kc-rc-banner" in read("www/css/05-native-app-ui.css"), "REGRESSION [v227 #2]: Remote Config banner DOM slot or CSS missing!")
    check('id=\\"f-rc-notice-active\\"' in _j01d_227 and "state.settings.remoteConfig = {" in _j01d_227, "REGRESSION [v227 #3]: Admin Studio Live Remote Config UI or saveSettingsForm persistence missing in 01d!")
    check("AppUpdateManagerFactory.create" in _ph_227 and "AppUpdateType.IMMEDIATE" in _ph_227 and "AppUpdateType.FLEXIBLE" in _ph_227 and "completeFlexibleUpdate()" in _ph_227, "REGRESSION [v227 #4]: Official Google Play In-App Update helper missing in KavyaPlayUpdateHelper.java!")
    check("com.google.android.play:app-update:2.1.0" in _ppa_227 and "KavyaPlayUpdateHelper.java" in _ppa_227 and "KavyaPlayUpdateHelper.java" in read(".github/workflows/build-apk.yml"), "REGRESSION [v227 #5]: Play In-App Update Gradle dependency or cleanup_play wiring missing!")
    check("window.KCPlayUpdate" in _pstub_227 and "window.kcOnPlayUpdateState = function(" in _pstub_227 and "window.kcSyncPlayInAppUpdateFromRemoteConfig = function(" in _pstub_227, "REGRESSION [v227 #6]: Official Play In-App Update JS controller missing in native-src/play/ota-stub.js!")


    # 199. v228 Zero-Defect Line-Audit Seal (3 checks -> 1095 total!)
    _j01a_228 = read("www/js/01a-core-cloud-state.js")
    check("onclick=\"kcRunRemoteNoticeCta(\\'' + window.kcEsc(rc.noticeCtaAction) + '\\')\"" in _j01a_228 and "kcRunRemoteNoticeCta('' +" not in _j01a_228, "REGRESSION [v228 #1]: Unescaped single-quote syntax error in 01a Remote Config CTA button!")
    check("rc: nextSettings.remoteConfig || null" in _j01a_228 and "state.settings = nextSettings;\n    if (typeof window.kcApplyRemoteConfigNow === \"function\") window.kcApplyRemoteConfigNow();" in _j01a_228, "REGRESSION [v228 #2]: Remote Config fingerprint or instant apply missing in 01a kcApplySettingsDoc!")
    check("_kcPlayMandatoryCheckedMinVc" in read("native-src/play/ota-stub.js"), "REGRESSION [v228 #3]: Late-arriving mandatory minPlayVersionCode guard missing in play/ota-stub.js!")


    # 200. v229 Final Cross-Regression Audit Seal (2 checks -> 1097 total!)
    check("ssState._sfuPeerLastBytes = {};" in read("www/js/09c-swarsabha-sfu-webrtc.js") and "ssState._sfuByteCheckInFlight = false;\n    ssState.sfuOpQueue = Promise.resolve();" in read("www/js/09c-swarsabha-sfu-webrtc.js"), "REGRESSION [v229 #1]: SFU byte-watchdog state reset missing in 09c ssCloseSfuSession()!")
    check("if (resCode == null || resCode != Activity.RESULT_OK)" in read("native-src/play/KavyaPlayUpdateHelper.java"), "REGRESSION [v229 #2]: Null-safe resCode check missing in KavyaPlayUpdateHelper.java!")


    # 201. v230 Same-Poet Reader Prev/Next Navigation & Reader vs Creator Profile Separation Seal (5 checks -> 1102 total!)
    _j08_230 = read("www/js/08-covers-neuroai-reader.js")
    _j01a_230 = read("www/js/01a-core-cloud-state.js")
    _j01b_230 = read("www/js/01b-core-literature-corner.js")
    _j01d_230 = read("www/js/01d-core-reader-admin-prosody.js")
    _j04b_230 = read("www/js/04b-chhand-mukt-riddles-jayanti.js")
    check("[v230 SAME-POET READER NAVIGATION]" in _j08_230 and "var poetPoemsR = (typeof window.kcGetPoemsForAuthor === \"function\")" in _j08_230, "REGRESSION [v230 #1]: Same-poet prev/next navigation missing in 08-covers-neuroai-reader.js!")
    check("window.kcIsReaderProfile = function(" in _j01a_230 and "var READER_ROLE_OPTIONS =" in _j01a_230 and "window.kcGetProfileTypeLabel = function(" in _j01a_230, "REGRESSION [v230 #2]: Canonical kcIsReaderProfile / READER_ROLE_OPTIONS missing in 01a!")
    check("window.kcSetProfileFormType = function(" in _j01d_230 and 'id=\\"sub-poet-profile-type\\"' in _j01d_230 and 'id=\\"f-poet-type\\"' in _j01d_230, "REGRESSION [v230 #3]: Reader vs Creator profile selector missing in Submit Modal or Admin Studio (01d)!")
    check("profileType: finalProfileType" in _j04b_230 and "[v230 SEAMLESS READER->CREATOR UPGRADE]" in _j04b_230, "REGRESSION [v230 #4]: profileType persistence or seamless Reader->Creator auto-upgrade missing in 04b!")
    check("var isReaderDetail = (typeof window.kcIsReaderProfile === \"function\")" in _j01b_230 and "var isReaderMe = !!(prof && typeof window.kcIsReaderProfile === \"function\"" in _j01b_230 and "kcIsReaderProfile(pt, getKoshPoemCnt(pt))" in read("www/js/04a-chhand-core-catalog.js"), "REGRESSION [v230 #5]: Reader/Creator clean separation missing in 01b Directory/Detail/MyCorner or 04a Kavya Kosh!")


    # 202. v231 Complete Reader/Creator UI Isolation & Reader Dual Scroll-to-Top Seal (4 checks -> 1106 total!)
    check('var allP = getAllPoetObjects().filter(function(pt) { return !(typeof window.kcIsReaderProfile === "function" && window.kcIsReaderProfile(pt)); });' in read("www/js/04a-chhand-core-catalog.js"), "REGRESSION [v231 #1]: Kavya Kosh poet dropdown must exclude Reader profiles in 04a!")
    check('if (typeof window.kcIsReaderProfile === "function" && window.kcIsReaderProfile(pt)) return false;\n      var r = getFollowRelationState(pt.name, pt.id);' in read("www/js/01b-core-literature-corner.js"), "REGRESSION [v231 #2]: My Corner discoverPoets must exclude Reader profiles in 01b!")
    check('var isRdGs = (typeof window.kcIsReaderProfile === "function") && window.kcIsReaderProfile(pt);' in read("www/js/14-native-app-ui.js"), "REGRESSION [v231 #3]: Global Search Reader/Creator badge distinction missing in 14!")
    check('var curLocDr = (typeof readLocationCascadeValue === "function") ? readLocationCascadeValue("sub-curr")' in read("www/js/01d-core-reader-admin-prosody.js") and 'if (rModal) rModal.scrollTop = 0;\n    if (rBodyNow) rBodyNow.scrollTop = 0;' in read("www/js/01d-core-reader-admin-prosody.js"), "REGRESSION [v231 #4]: Location draft preservation or dual reader scroll-to-top missing in 01d!")


    # 203. v232 Verified Ideal Final Seal — Clean Prev/Next Audio+Popover, Pending Reader Preserve, HoF Top-Poets & Menu Badge (4 checks -> 1110 total!)
    _j01d_232 = read("www/js/01d-core-reader-admin-prosody.js")
    check("[v232 CLEAN POEM-SWITCH]" in _j01d_232 and "window.kcStopActiveVoiceRecitationNow()" in _j01d_232 and "window.kcCloseWordMeaningPopover()" in _j01d_232, "REGRESSION [v232 #1]: Prev/Next poem switch popover or voice-recitation cleanup missing in 01d openReader()!")
    check('profileType: (pt.profileType === "reader" || pt.profileType === "poet")' in _j01d_232, "REGRESSION [v232 #2]: profileType preservation missing in 01d approvePendingPoet()!")
    check("var creatorPeople = allPeople.filter(function(x) { return x.poemCount > 0 && !x.isReader; });" in read("www/js/10-telemetry-ranking-shelves.js"), "REGRESSION [v232 #3]: Hall of Fame Top Poets Reader exclusion missing in 10!")
    check("var isReaderMenu = !!(logged && prof && typeof window.kcIsReaderProfile" in read("www/js/14-native-app-ui.js"), "REGRESSION [v232 #4]: Reader/Creator badge missing in 14 Native Menu Sheet!")


    # 204. v233 Mathematical Reader/Creator Consistency Seal (2 checks -> 1112 total!)
    check("[v233 PUBLISHED-POET INVARIANT]" in read("www/js/01a-core-cloud-state.js") and "if (effCnt > 0) return false;" in read("www/js/01a-core-cloud-state.js"), "REGRESSION [v233 #1]: Published-poet invariant missing in 01a kcIsReaderProfile()!")
    check("[v233 ADMIN-PUBLISH READER->POET SYNC]" in read("www/js/01d-core-reader-admin-prosody.js") and "_appPtMatch.profileType = \"poet\";" in read("www/js/01d-core-reader-admin-prosody.js"), "REGRESSION [v233 #2]: Admin poem publish/approve Reader->Poet auto-promotion missing in 01d!")


    # 205. v234 End-to-End Comment/Reply Notifications & Scholarly Ghazal Maqta Seal (6 checks -> 1118 total!)
    _j01a_234 = read("www/js/01a-core-cloud-state.js")
    _j01d_234 = read("www/js/01d-core-reader-admin-prosody.js")
    _j08_234 = read("www/js/08-covers-neuroai-reader.js")
    _j09f_234 = read("www/js/09f-video-comments-engagement.js")
    check("[v234 END-TO-END COMMENT & REPLY NOTIFICATIONS]" in _j09f_234 and "kcDispatchCommentNotification(false," in _j09f_234 and "kcDispatchCommentNotification(true," in _j09f_234, "REGRESSION [v234 #1]: Live Reader rich comment & reply notification dispatch missing in 09f!")
    check("[v234 ZERO-SPAM PERSONAL GUARD]" in _j01a_234 and "window.kcResolvePoemOwnerEmails = kcResolvePoemOwnerEmails;" in _j01a_234 and 'nt === "comment" || nt === "comment_reply"' in _j01a_234, "REGRESSION [v234 #2]: Multi-email poem owner resolver, zero-spam personal guard or live comment sync missing in 01a!")
    check("[v234 LIVE COMMENT SYNC & SCROLL]" in _j01d_234 and 'document.getElementById("kc-rich-poem-comments-holder")' in _j01d_234 and 'comment_reply: "↩️"' in _j01d_234, "REGRESSION [v234 #3]: Comment notification tap live sync or visible #kc-rich-poem-comments-holder scroll missing in 01d!")
    check("var excl = String(n.excludeEmail || \"\").toLowerCase().trim();" in read("www/js/01b-core-literature-corner.js") and "targeted_personal_notif_required" in wrk, "REGRESSION [v234 #4]: Self-exclude unread count in 01b or targeted notification Worker fallback missing!")
    check("[v234 SCHOLARLY GHAZAL MAQTA DETECTOR]" in _j08_234 and "window.kcIsGhazalMaqtaSher = function(" in _j08_234 and "window.kcIsGhazalMaqtaSher(st, poem)" in _j08_234, "REGRESSION [v234 #5]: Scholarly Ghazal Maqta detector missing in 08-covers-neuroai-reader.js!")
    check("✦ मक़ता ✦" not in _j08_234 and "✦ मक़्ता ✦" in _j08_234, "REGRESSION [v234 #6]: Blind or misspelled ✦ मक़ता ✦ label still present in 08-covers-neuroai-reader.js!")


    # 206. v235 Green Node CI Verifier + Scholarly Searchable Chhand/Arooz Picker Seal (6 checks -> 1124 total!)
    _j04a_235 = read("www/js/04a-chhand-core-catalog.js")
    _bv_235 = read("scripts/kc-behavioral-verifier.mjs")
    _rs_235 = read("scripts/kc-runtime-simulator.mjs")
    check("esc: _escS5" in _bv_235 and "esc: _escS6" in _bv_235 and "API: _mockAroozApi" in _bv_235, "REGRESSION [v235 #1]: Suite 5/6C esc or Suite 6D API.tokenizeLine missing in kc-behavioral-verifier.mjs!")
    check("TextEncoder, TextDecoder, AbortController" in _rs_235 and "kcIsRemoteFeatureEnabled" in _rs_235, "REGRESSION [v235 #2]: Suite A/E VM sandbox globals missing in kc-runtime-simulator.mjs!")
    check("var _apiR = (typeof API !== \"undefined\"" in read("www/js/05-arooz-taqti-and-guru.js"), "REGRESSION [v235 #3]: Standalone API fallback missing in 05 kcReplaceWordByExactSpan!")
    check("window.kcOpenChhandPickerModal = function(" in _j04a_235 and "window.kcFilterPathshalaList = function(" in _j04a_235 and "kcCollectAllPickerCatalog" in _j04a_235, "REGRESSION [v235 #4]: Scholarly categorized Chhand/Bahar picker or Pathshala live search missing in 04a!")
    check("if (_hasShriG && x.id === \"m_harigitika\") return false;" in _j04a_235, "REGRESSION [v235 #5]: Duplicate HariGitika deduplication missing in 04a renderMatrikTabHTML!")
    check("op.hidden = !match;" not in _j04a_235, "REGRESSION [v235 #6]: Android-broken option.hidden filter returned in 04a!")


    # 207. v236 Scholarly Zero-Clutter Chhand & Arooz Hub Seal (4 checks -> 1128 total!)
    _j04a_236 = read("www/js/04a-chhand-core-catalog.js")
    _j05_236 = read("www/js/05-arooz-taqti-and-guru.js")
    _j13_236 = read("www/js/13-impressions-wizard-prosody-plus.js")
    check('id=\\"kc-target-picker-trigger\\"' in _j04a_236 and "window.kcSyncChhandPickerUI = function(" in _j04a_236 and "window.kcOpenPathshalaPickerModal = function(" in _j04a_236, "REGRESSION [v236 #1]: Sleek 1-tap Scholarly Picker Trigger or Pathshala Picker Modal missing in 04a!")
    check("window.KC_AROOZ_API.BAHARS" in _j04a_236 and '"m_roopmala"' in _j04a_236, "REGRESSION [v236 #2]: Full 185-Bahar Picker integration or m_roopmala mukt classification missing in 04a!")
    check("kc-arooz-sample-drawer-236" in _j05_236 and "kc-sample-drawer" in read("www/css/04-prosody-shabdakosh.css"), "REGRESSION [v236 #3]: Collapsible practice samples drawer missing in 05 or 04-prosody-shabdakosh.css!")
    check('optgroup[label*="अन्य वाचिक"]' in _j13_236 and "window.kcSyncChhandPickerUI()" in _j13_236, "REGRESSION [v236 #4]: 13_extra_varnik_vachik optgroup fix or Pillar->Picker sync missing in 13!")


    # 208. v237 Verified Scholarly Chhand Hub Final Seal (2 checks -> 1130 total!)
    _j04a_237 = read("www/js/04a-chhand-core-catalog.js")
    check('box.querySelectorAll(".kc-acc-item")' in _j04a_237 and ".kc-acc-card" not in _j04a_237 and 'sel.querySelector(\'optgroup[data-kc-custom-grp="1"]\')' in _j04a_237, "REGRESSION [v237 #1]: Pathshala live search must query real .kc-acc-item cards and include live custom chhands in 04a!")
    check('if (sel) sel.value = b.id;\n      if (typeof window.kcSyncChhandPickerUI === "function") window.kcSyncChhandPickerUI();' in read("www/js/05-arooz-taqti-and-guru.js"), "REGRESSION [v237 #2]: kcTestAroozBaharInGanak must sync Scholarly Picker Trigger UI in 05!")


    # 209. v238 Total-Codebase Forensic Audit Seal (3 checks -> 1133 total!)
    check('window.kcSyncChhandPickerUI()' in read("www/js/07-sahitya-vidha-guide.js"), "REGRESSION [v238 #1]: kcLoadAvneeshNavgeetSample must sync Scholarly Picker Trigger UI in 07!")
    check("window._kcPathshalaCatalog_urdu =" in read("www/js/04a-chhand-core-catalog.js") and 'id=\\"kc-pathshala-cnt-urdu\\"' in read("www/js/04a-chhand-core-catalog.js"), "REGRESSION [v238 #2]: Uniform Scholarly Search + Picker Modal missing in 04a renderUrduTabHTML fallback!")
    check('getElementById("kc-home-daily-folder")' in read("www/js/14-native-app-ui.js") and 'getElementById("kc-daily-special-folder")' not in read("www/js/14-native-app-ui.js"), "REGRESSION [v238 #3]: Broken #kc-daily-special-folder ID returned in 14-native-app-ui.js!")


    # 210. v239 Flagship Zero-Clutter Home, Spotlight, Reader & Kavya Kosh Seal (4 checks -> 1137 total!)
    check("[v239 EDITORIAL ZERO-DUPLICATION SPOTLIGHT]" in read("www/js/01b-core-literature-corner.js"), "REGRESSION [v239 #1]: Zero-duplication editorial Spotlight refactor missing in 01b!")
    check("[v239 COLLAPSIBLE READING STUDIO DRAWER]" in read("www/js/08-covers-neuroai-reader.js") and "<details class=\\\"kc-reader-studio-bar\\\"" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v239 #2]: Collapsible Reading Studio drawer missing in 08!")
    check('id="kosh-filter-drawer"' in read("www/index.html") and 'pt.profileType !== "reader"' in read("www/index.html"), "REGRESSION [v239 #3]: Collapsible Kavya Kosh filter drawer or reader-aware first-paint count missing in www/index.html!")
    check("#tab-poems .kc-gateway-card { display: none; }" in read("www/css/05-native-app-ui.css"), "REGRESSION [v239 #4]: Redundant Home .kc-gateway-card declutter rule missing in 05-native-app-ui.css!")


    # 211. v240 Final Release Polish Seal (2 checks -> 1139 total!)
    check(".kc-reader-studio-bar > summary::-webkit-details-marker { display: none; }" in read("www/css/01-core-theme-layout.css"), "REGRESSION [v240 #1]: Reading Studio summary webkit-details-marker hide missing in 01-core-theme-layout.css!")
    check('mId === "kc-chhand-picker-modal" || mId === "kc-pathshala-picker-modal"' in read("www/js/11-auth-ota-admin-back.js"), "REGRESSION [v240 #2]: Hardware back removal for Chhand & Pathshala picker modals missing in 11!")


    # 212. v241 Swar-Sabha Zero-Quota-Leak & Zero-Loophole Ideal Seal (7 checks -> 1146 total!)
    _w241 = read("cloudflare-worker/worker.js")
    _j09d_241 = read("www/js/09d-swarsabha-rooms-moderation.js")
    _j09e_241 = read("www/js/09e-swarsabha-ui-renderer.js")
    check("const SS_DAAD_KV_DAILY_CAP = 250;" in _w241 and "const minGapMs = (entry.kind === \"sfx\") ? 4000 : 12000;" in _w241 and "if (kc && (now - kc.t) < 4000)" in _w241, "REGRESSION [v241 #1]: Daad/SFX KV write quota shield (4s/12s + 250/day cap) missing in worker.js!")
    check("const _needsKvFresh = (now - _lastSpkKvAt) >= 420000;" in _w241 and "const isRealStateChange = removeFlag || !_spkFieldsUnchanged;" in _w241 and "if (!isHeartbeatOnly) try { if (isRealStateChange) {" in _w241, "REGRESSION [v241 #2]: Quiet speaker heartbeat zero-Firestore-fanout guard missing in worker.js!")
    check("const isStageSpeaker =" in _w241 and "touchesOnlyRoomMusic && mAuth.isStageSpeaker" in _w241, "REGRESSION [v241 #3]: Active Stage Speaker roomMusic permission missing in worker.js!")
    check("var waitLsMs = (!ssState._lastLsSyncAt || (Date.now() - ssState._lastLsSyncAt) > 25000) ? 2000 : 25000;" in _j09d_241 and "ssBroadcastRoomMusic(updRm); }, 1200);" in _j09d_241, "REGRESSION [v241 #4]: Listener 2s/25s or music volume 1200ms debounce missing in 09d!")
    check("पुराना ऐप वर्ज़न" not in _j09d_241 and "🎧 श्रोता-कक्ष" in _j09d_241, "REGRESSION [v241 #5]: False legacy-app badge on Listeners returned in 09d!")
    check("ssState._wroteParticipantDoc = true;" in _j09d_241 and "&& !ssState._wroteParticipantDoc)" in _j09d_241, "REGRESSION [v241 #6]: 100+ listener ghost-doc _wroteParticipantDoc cleanup guard missing in 09d!")
    check("ऊपर ‘📲 शेयर’ से लिंक साझा करें।" in _j09e_241 and "निमंत्रण" not in _j09e_241, "REGRESSION [v241 #7]: Mismatched 'निमंत्रण' button hint returned in 09e!")


    # 213. v242 Chaupal Studio Pro Zero-Leak, Zero-Duplication & Zero-Bug Ideal Seal (8 checks -> 1154 total!)
    _j02_242 = read("www/js/02-studio-pro.js")
    _j01b_242 = read("www/js/01b-core-literature-corner.js")
    _rtmp_242 = read("native-src/android/java/KavyaRtmpLiveActivity.java")
    check("[v242 ZERO-IDLE-RELAY-WRITE]" in _j02_242 and "if (!forceFirst && !st.viewerCount) return;" in _j02_242 and 'kcEnsureLiveRelaySync(tabName === "manch"' not in _j01b_242, "REGRESSION [v242 #1]: Zero-idle live_relay listener or zero-viewer write guard missing in 01b/02!")
    check("var hostLiveIceUnsubs = {};" in _j02_242 and "hostLiveIceUnsubs[pid] = uVc;" in _j02_242 and "if (hostLiveIceUnsubs[vPid])" in _j02_242, "REGRESSION [v242 #2]: Per-viewer viewerCandidates listener cleanup (hostLiveIceUnsubs) missing in 02!")
    check("var viewerClientPeerRef = null;" in _j02_242 and "viewerClientPeerRef.delete()" in _j02_242, "REGRESSION [v242 #3]: Viewer peer doc delete cleanup missing in 02!")
    check('if (st.subMode !== "guest" && openRoomsUnsub)' in _j02_242, "REGRESSION [v242 #4]: Immediate openRoomsUnsub detach when leaving guest subMode missing in 02!")
    check("[v242 ZERO-GHOST-RTMP-BANNER]" in _j02_242, "REGRESSION [v242 #5]: Ready Preview back-exit RTMP announcement / FB Live cleanup missing in 02!")
    check("function cancelStudioCountdown()" in _j02_242 and "if (st.isRecording || countdownTimer) return;" in _j02_242, "REGRESSION [v242 #6]: 3-2-1 countdown double-tap & navigation race guard missing in 02!")
    check("if (mediaMuxer == null) {" in _rtmp_242 and 'activeQualityBadge != null && !activeQualityBadge.isEmpty()' in _rtmp_242, "REGRESSION [v242 #7]: MediaMuxer null fail-fast or dynamic quality exit title missing in KavyaRtmpLiveActivity.java!")
    check("KC-STUDIO PRO v1.0.1" not in _j02_242 and "st.lastRecordedBlob = null;" in _j02_242 and 'doc("videos").collection("items").doc(String(vidId)).set({ likes: firebase.firestore.FieldValue.increment(deltaL) }' in _j02_242, "REGRESSION [v242 #8]: Stale Studio v1.0.1 tag, retake Blob free, or atomic cloud video likes sync missing in 02!")


    # 214. v243 Atomic Video Like & 24h Ended live_calls Retention Seal (2 checks -> 1156 total!)
    check("var baseCount = Math.max(Number(cur.count || 0), Number((vObjL && vObjL.likes) || 0));" in read("www/js/02-studio-pro.js") and "firebase.firestore.FieldValue.increment(deltaL)" in read("www/js/02-studio-pro.js"), "REGRESSION [v243 #1]: Cloud-seeded atomic FieldValue.increment missing in kcToggleVideoLikeV2605 (02)!")
    check("[v243 ZERO-HISTORICAL-CALL-READ-LEAK]" in read("cloudflare-worker/worker.js") and '"kavya_chaupal_data/live_calls/rooms"' in read("cloudflare-worker/worker.js"), "REGRESSION [v243 #2]: 24h ended live_calls/rooms retention cleanup missing in worker.js!")


    # 215. v244 Conference Audio/Video Calling Ideal Seal (9 checks -> 1165 total!)
    _j01c_244 = read("www/js/01c-core-calling-social.js")
    _j11_244  = read("www/js/11-auth-ota-admin-back.js")
    _j12_244  = read("www/js/12-rtc-calling-screenshare.js")
    _fcm_244  = read("native-src/android/java/KavyaFirebaseMessagingService.java")
    check('d.status === "ended" || d.status === "declined"' in _j01c_244 and 'remotePartsC.every(function(p) { return p.status === "declined"; })' in _j01c_244, "REGRESSION [v244 #1]: Instant decline stop missing in subscribeConfRoomSignals (01c)!")
    check("[v244 MID-CALL VIDEO/SCREEN-SHARE]" in _j01c_244 and 'chaupalSocialState.callType === "audio"' not in _j01c_244[_j01c_244.find("function kcShouldStreamRemoteVideo"):_j01c_244.find("function kcShouldStreamRemoteVideo")+320], "REGRESSION [v244 #2]: Mid-call video/screen-share blocked in audio calls (01c)!")
    check("[v244 IN-PLACE CALL CHAT]" in _j01c_244 and 'scExisting.innerHTML = listHtml;' in _j01c_244, "REGRESSION [v244 #3]: In-place call chat update missing in renderCallChatDrawerContent (01c)!")
    check('typeof window.kcSyncDrawerStates === "function") window.kcSyncDrawerStates();' in _j11_244, "REGRESSION [v244 #4]: Hardware back call drawer close via kcSyncDrawerStates missing in 11!")
    check('id=\\"kc-btn-leavecall\\"' in _j01c_244 and "var _isGroupRoomEnd = (parts.length > 2);" in _j01c_244, "REGRESSION [v244 #5]: Smart 1-to-1 vs Conference exit button or non-host room-end guard missing in 01c!")
    check("carryRetryCount" in _j01c_244 and "var savedRetries = mObj.iceRetryCount;" in _j01c_244 and "[v244 SINGLE-OWNER STATS]" in _j01c_244, "REGRESSION [v244 #6]: Preserved iceRetryCount or single-owner stats missing in 01c!")
    check("[v244 SINGLE CALL_ANSWERED PUSH]" in _j01c_244 and "[v244 PRIVACY & MESH CAP ON MID-CALL INVITE]" in _j01c_244 and "if (freshInviteTs && Number(freshInviteTs) > (ts + 1500)) return false;" in _j01c_244, "REGRESSION [v244 #7]: Single call_answered push, mid-call privacy/cap, or fresh re-invite unblock missing in 01c!")
    check("kc-ss-poem-search" in _j12_244 and "buildSsPoemOpts" in _j12_244 and "chaupalSocialState.processedReactions = {};" in _j01c_244, "REGRESSION [v244 #8]: Full-catalog poem search in Screen Share Hub (12) or processedReactions reset (01c) missing!")
    check("[v244 CALL-WAITING SHIELD]" in _fcm_244 and "if (KavyaOngoingCallService.isActive)" in _fcm_244, "REGRESSION [v244 #9]: Native Android Call-Waiting Shield missing in KavyaFirebaseMessagingService.java!")


    # 216. v245 Complete App Full-Audit Ideal Seal (Social + Events + Shabdakosh + Admin + UGC — 9 checks -> 1174 total!)
    _j01a_245 = read("www/js/01a-core-cloud-state.js")
    _j01b_245 = read("www/js/01b-core-literature-corner.js")
    _j01c_245 = read("www/js/01c-core-calling-social.js")
    _j01d_245 = read("www/js/01d-core-reader-admin-prosody.js")
    _j11_245  = read("www/js/11-auth-ota-admin-back.js")
    _j14_245  = read("www/js/14-native-app-ui.js")
    check("[v245 LIVE SOCIAL CHAT WHILE TYPING]" in _j01a_245 and "window.kcRefreshActiveSocialThreadInPlace = function()" in _j01c_245, "REGRESSION [v245 #1]: In-place live social chat update while typing missing in 01a/01c!")
    check("(activePeerEm && (approvedPeer || isMasterAdminEmail(me.email))" in _j01c_245, "REGRESSION [v245 #2]: Master Admin empty-peer DM/Call panel bug returned in 01c!")
    check('if (!targets.length) {\n    showToast("👥 ग्रुप कॉल के लिए पहले कम से कम एक अन्य सदस्य को ग्रुप में जोड़ें");' in _j01c_245, "REGRESSION [v245 #3]: Empty 0-target group call guard missing in 01c!")
    check("इस ग्रुप में संदेश भेजने हेतु पहले ग्रुप सदस्य बनें" in _j01c_245, "REGRESSION [v245 #4]: Group membership check missing in sendSocialGroupMessage (01c)!")
    check('function editVideo(id) {\n  if (!(typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin()))' in _j01d_245 and 'function replyToMemberMessage(id) {\n  if (!(typeof window.kcIsUserVerifiedAdmin === "function" && window.kcIsUserVerifiedAdmin()))' in _j01d_245, "REGRESSION [v245 #5]: Verified Admin guard missing on editVideo/replyToMemberMessage (01d)!")
    check("var _ptEmAp = String(pt.ownerEmail || pt.email || \"\").toLowerCase().trim();" in _j01d_245 and 'bio: pt.bio || (existing && existing.bio) || "",' in _j01d_245, "REGRESSION [v245 #6]: Email-aware dedup or bio preservation missing in approvePendingPoet (01d)!")
    check("[v245 ZERO-UGC-STARVATION]" in _j14_245 and '.where("status", "==", "open").limit(40).get()' in _j14_245, "REGRESSION [v245 #7]: Open-status UGC report query missing in kcLoadAdminUgcReports (14)!")
    check('"kc-shabdakosh-add-modal",' in _j11_245, "REGRESSION [v245 #8]: kc-shabdakosh-add-modal missing from hardware Back topDynamicIds (11)!")
    check("अभी कोई आगामी कार्यक्रम निर्धारित नहीं है" in _j01b_245, "REGRESSION [v245 #9]: Friendly empty-state missing in renderEventsPane (01b)!")


    # 217. v246 CI Runtime Simulator B4 Context & Manifest Parity Lock (1 check -> 1175 total!)
    check("kcAppendSocialBubbleInPlace: () => false" in read("scripts/kc-runtime-simulator.mjs") and "kcRefreshActiveSocialThreadInPlace" in read("types/kavya-chaupal.d.ts") and '"exportCount": 12' in read("scripts/module-manifest.json"), "REGRESSION [v246 #1]: Suite B4 kcAppendSocialBubbleInPlace stub or module-manifest parity missing!")


    # 218. v247 Complete Prosody Bridge, Marathon Swar-Sabha & Real-FX Studio Seal (8 checks -> 1183 total!)
    _j04a_247 = read("www/js/04a-chhand-core-catalog.js")
    _j04c_247 = read("www/js/04c-chhand-scientific-engine.js")
    _j05_247  = read("www/js/05-arooz-taqti-and-guru.js")
    _j02_247  = read("www/js/02-studio-pro.js")
    _j09d_247 = read("www/js/09d-swarsabha-rooms-moderation.js")
    _wrk_247  = read("cloudflare-worker/worker.js")
    _ocs_247  = read("native-src/android/java/KavyaOngoingCallService.java")
    check("window.kcLookupChhandBaharPair = function" in _j04a_247 and "v_vidyunmala" in _j04a_247 and "v_durmil_savaiya" in _j04a_247 and "m_vachik_totak" in _j04a_247, "REGRESSION [v247 #1]: Bidirectional Chhand-Bahar bridge or new classical Varnik/Maapni chhands missing in 04a!")
    check("isMahiya" in _j04c_247 and "m_upagiti" in _j04c_247 and "isSedoka" in _j04c_247, "REGRESSION [v247 #2]: Mahiya, Upagiti/Geeti/Udgiti, or Sedoka detection missing in 04c!")
    check('🪔 समतुल्य हिन्दी छन्द: ' in _j04c_247 and '🕌 समतुल्य उर्दू बह्र: ' in _j04c_247 and 'kcLookupChhandBaharPair(vc.pattern12)' in _j04c_247, "REGRESSION [v247 #3]: Dual Hindi-Urdu label rendering or Varnik->Bahar lookup missing in 04c!")
    check("[v247 BIDIRECTIONAL HINDI CHHAND <-> URDU BAHAR]" in _j05_247 and '"rb_hazaj_musamman_salim":"विधाता छंद' in _j05_247 and '"rb_mutadarik_musamman_makhboon":"तोटक / वाचिक तोटक छंद' in _j05_247, "REGRESSION [v247 #4]: Bidirectional Hindi Chhand display or expanded HINDI_BRIDGE missing in 05!")
    check("[v247 MARATHON 6H AUTO-RENEW WAKELOCK]" in _ocs_247 and "6 * 60 * 60 * 1000L" in _ocs_247 and "wakeRenewHandler.removeCallbacks(wakeRenewTask);" in _ocs_247, "REGRESSION [v247 #5]: Marathon 6h self-renewing WakeLock missing in KavyaOngoingCallService.java!")
    check("[v247 INSTANT RE-PROMOTE]" in _wrk_247 and "Boolean(b && b.heartbeatOnly) && kcIsSpeakerTombstoned" in _wrk_247 and "if (_pmPr) _pmPr.delete(peerId);" in _wrk_247, "REGRESSION [v247 #6]: Instant re-promote tombstone fix or listener-list cleanup on promote missing in worker.js!")
    check("if (ssState._explicitLeftIds) delete ssState._explicitLeftIds[targetPeerId];" in _j09d_247 and "var isGhostLs247 =" in _j09d_247, "REGRESSION [v247 #7]: Re-promote left-flag clear or 30m ghost listener prune missing in 09d!")
    check("[v247 REAL VISUAL FX IN RECORDED VIDEO]" in _j02_247 and "if (gIds.length === 0 && !wantBurnFrame && !wantVisualFx)" in _j02_247 and "var ovSoloFx = ensureCachedBroadcastOverlay(W, H, s);" in _j02_247, "REGRESSION [v247 #8]: Real Beauty/Filter/Ring-Light/Zoom recording compositor guard missing in 02!")


    # 219. v248 Pathshala-Ganak-Picker 100% Parity & Strict Hindi Chhand Shield (2 checks -> 1185 total!)
    _j04a_248 = read("www/js/04a-chhand-core-catalog.js")
    _j05_248  = read("www/js/05-arooz-taqti-and-guru.js")
    check('id: "m_arya"' in _j04a_248 and 'id: "m_ahir"' in _j04a_248 and "191 उर्दू बह्र" in _j04a_248, "REGRESSION [v248 #1]: m_arya/m_ahir Pathshala sync or 191 Bahar count label missing in 04a!")
    check("आर्या|उपगीति|गीति|उद्गीति|माहिया|घनाक्षरी|कवित्त|सवैया|हाइकु|तांका|सेदोका" in _j05_248, "REGRESSION [v248 #2]: Strict Hindi classic chhand protection for Arya/Mahiya/Sedoka missing in 05!")


    # 220. v249 Zero-Placeholder Scannable Verses Lock (1 check -> 1186 total!)
    _j04a_249 = read("www/js/04a-chhand-core-catalog.js")
    check("कानन पावन जीवन मोहन सावन कोमल नूतन सुन्दरहि" in _j04a_249 and "आर्या-वर्ग का शास्त्रीय 12, 15, 12, 15 मात्रा छंद।" not in _j04a_249 and "जग में सदा हो यह मधुर उजास।" in _j04a_249, "REGRESSION [v249 #1]: Placeholder verse text returned in v_arbind_savaiya/m_upagiti/m_geeti/m_udgiti (04a)!")


    # 221. v250 Prosody, Qafiya/Tukant & Human-Formatting Perfection Locks (4 checks -> 1190 total!)
    _j04c_250 = read("www/js/04c-chhand-scientific-engine.js")
    _j05_250  = read("www/js/05-arooz-taqti-and-guru.js")
    _bv_250   = read("scripts/kc-behavioral-verifier.mjs")
    check("[v250 HUMAN-INPUT CLEANER]" in _j04c_250 and "[।॥०-९" in _j04c_250 and "[।॥०-९" in _j05_250, "REGRESSION [v250 #1]: Human verse-number cleaner or Devanagari digit strip missing in 04c/05!")
    check("[v250 ZERO-FALSE-POET-STRIP]" in _j04c_250 and "matchesAltMeter" in _j04c_250, "REGRESSION [v250 #2]: Barvai/Doha/Muktak last-line poet-strip shield missing in preprocessV135 (04c)!")
    check("[v250 STRICT HUSN-E-MATLA]" in _j05_250 and "[v250 MODAL-ANCHOR FALLBACK]" in _j05_250 and "if (qi !== anchorIdx && !isFardTwoLine)" in _j05_250, "REGRESSION [v250 #3]: Post-Radeef Husn-e-Matla or Modal-Anchor fallback missing in 05!")
    check("[v250 CLASSICAL URDU OPEN-RAVI]" in _j05_250 and 'a === "श" && b === "ष"' in _j05_250 and 'a === "श" && b === "ष"' in _j04c_250 and "ghazalUlaHai" in _bv_250, "REGRESSION [v250 #4]: Classical Urdu Open-Ravi, Hindi श↔ष equivalence, or Suite 2 runtime tests missing!")


    # 222. v251 Google Play Store v1.0.3 (versionCode 4 / NativeRev 101) Release Lock (2 checks -> 1192 total!)
    _m_nrev = re.search(r"window\.KC_REQUIRED_NATIVE_REV\s*=\s*(\d+);", idx)
    check(tuple(int(x) for x in CUR_VER.split(".")) >= (1, 0, 3) and CUR_VCODE >= 4 and bool(_m_nrev) and int(_m_nrev.group(1)) >= 101, "REGRESSION [v251 #1]: Play Store v1.0.3 / versionCode>=4 / NativeRev>=101 bump missing in www/index.html!")
    check(f'"version": "{CUR_VER}"' in read("package.json") and f"v{CUR_VER}" in read("GOOGLE_PLAY_CONSOLE_GUIDE_HINDI.txt") and "v1.0.2" not in idx, "REGRESSION [v251 #2]: package.json, Play guide, or index.html still has stale version string!")


    # 223. v252 CI-Green Suite A6 Reset & Resilient npm Install Lock (1 check -> 1193 total!)
    check("ctx.ssState._wroteParticipantDoc = false;" in read("scripts/kc-runtime-simulator.mjs"), "REGRESSION [v252 #1]: Suite A6 _wroteParticipantDoc reset missing in scripts/kc-runtime-simulator.mjs!")


    # 224. v254 Live Comments Global Visibility & Zero-Wipe Sync Lock (2 checks -> 1195 total!)
    _j01a_254 = read("www/js/01a-core-cloud-state.js")
    _j09f_254 = read("www/js/09f-video-comments-engagement.js")
    check("isInPlaceCommentMut" in _j01a_254 and "__KC_DELETED_COMMENT_IDS__" in _j01a_254 and 'kcFetchCatalogPart("extra", false)' in _j01a_254, "REGRESSION [v254 #1]: In-place KV comment upsert, delete-guard, or resume extra sync missing in 01a!")
    check("function kcSyncLiveCommentsForTarget(" in _j09f_254 and "kcIsTypingInsideEl(" in _j09f_254, "REGRESSION [v254 #2]: Live per-poem/video Firestore comment sync or focus-safe refresh missing in 09f!")


    # 225. v255 Chhand Picker DOM Fix, Compact Home Spotlight & Movable Minimized Bars Lock (3 checks -> 1198 total!)
    check('og.querySelectorAll("option")' in read("www/js/04a-chhand-core-catalog.js") and "og.options.length" not in read("www/js/04a-chhand-core-catalog.js"), "REGRESSION [v255 #1]: <optgroup>.options DOM crash returned in 04a kcCollectAllPickerCatalog!")
    check("[v255 COMPACT SIDE-BY-SIDE HOME HERO]" in read("www/js/01b-core-literature-corner.js"), "REGRESSION [v255 #2]: Compact Home Spotlight layout missing in 01b!")
    check("kcAttachMinimizedOverlayDrag" in read("www/js/14-native-app-ui.js") and "#kc-persistent-call-overlay.minimized.kc-dragged" in read("www/css/02-social-rtc-swarsabha.css") and "#kc-ss24-overlay.minimized.kc-dragged" in read("www/css/02-social-rtc-swarsabha.css"), "REGRESSION [v255 #3]: Movable/draggable minimized Call & Swar-Sabha floating bars missing in 14/02-css!")


    # 226. v256 Auto-Landscape Fullscreen Video Controller Lock (1 check -> 1199 total!)
    check("__KC_FS_ORIENT_V256__" in read("www/js/14-native-app-ui.js") and 'kcApplyNativeOrient256("landscape")' in read("www/js/14-native-app-ui.js"), "REGRESSION [v256 #1]: Auto-landscape fullscreen video orientation controller missing in 14-native-app-ui.js!")


    # 227. v257 Scholarly 4-Tier Overlong Sakin, List-Comma Yati, AABBCC Rhyme & Weighted Mood Lock (4 checks -> 1203 total!)
    check("[v257 WEIGHTED BOUNDARY-SAFE MOOD DETECTOR]" in read("www/js/01a-core-cloud-state.js") and "भारत\\s*(?:माँ|मां|माता)" in read("www/js/01a-core-cloud-state.js"), "REGRESSION [v257 #1]: Weighted boundary-safe detectPoemMood missing in 01a!")
    check("window.kcGetOverlongSakinInfo = function(" in read("www/js/04a-chhand-core-catalog.js") and "OVERLONG_TATSAM_EXCLUDE_46" in read("www/js/04a-chhand-core-catalog.js") and "overlongAltTokens" in read("www/js/04a-chhand-core-catalog.js"), "REGRESSION [v257 #2]: Single-owner 4-tier kcGetOverlongSakinInfo or dual-valid overlong metadata missing in 04a!")
    check("hasSingleMidComma135" in read("www/js/04c-chhand-scientific-engine.js") and "scholarlyCardHtml" in read("www/js/04c-chhand-scientific-engine.js") and "युग्म समतुकांत (AABBCC…" in read("www/js/04c-chhand-scientific-engine.js"), "REGRESSION [v257 #3]: List-comma safe yati, scholarly notes card, or AABBCC… multi-couplet rhyme recognition missing in 04c!")
    check('"रास्ता": ["21d", "2d"]' in read("www/js/05-arooz-taqti-and-guru.js") and '"काश्मीर": ["2121", "221"]' in read("www/js/05-arooz-taqti-and-guru.js") and "function buildAroozSylsFromMerged(" in read("www/js/05-arooz-taqti-and-guru.js"), "REGRESSION [v257 #4]: Urdu CVVC AROOZ_LEX fixes or rule-based overlong sakin helper missing in 05!")


    # 228. v258 Forensic Ideal Seal — Exact Partial-Delta Overlong, 85% Lavani/Kukubh Guard & 3-Consonant Cluster Exclusion (3 checks -> 1206 total!)
    check("if (!cur.hal || !prev.openLong || nxt.hal) continue;" in read("www/js/04a-chhand-core-catalog.js") and "prevTok46.openLongBeforeHalant = false;" in read("www/js/04a-chhand-core-catalog.js"), "REGRESSION [v258 #1]: 3-consonant cluster overlong guard missing in 04a!")
    check("function resolveOverlongExact135(" in read("www/js/04c-chhand-scientific-engine.js") and "c22k >= Math.ceil(en * 0.85)" in read("www/js/04c-chhand-scientific-engine.js") and "var effSeqE = (ovItemE && ovItemE.rawSeq)" in read("www/js/04c-chhand-scientific-engine.js"), "REGRESSION [v258 #2]: Exact partial-delta overlong resolver, 85% Kukubh/Lavani threshold, or effSeqE charanant check missing in 04c!")
    check("ovIdxSet05[uIdx]" in read("www/js/05-arooz-taqti-and-guru.js") and '"आस्माँ": ["21d", "2d"]' in read("www/js/05-arooz-taqti-and-guru.js") and "Suite 2C [v258]" in read("scripts/kc-behavioral-verifier.mjs"), "REGRESSION [v258 #3]: Exact index overlong match in 05 or Suite 2C verifier tests missing!")


    # 229. v259 Zero-Defect Immutable Overlong Seal — Eligible-Host Tatsam Guard, Winning-Only overlongMap, Maapni-Yukt Overlong & Consensus domM (3 checks -> 1209 total!)
    check("t.isOverlongEligibleHost = true;" in read("www/js/04a-chhand-core-catalog.js") and 'STANDALONE_SWAR_46.has(ch) || ch === "ऋ"' in read("www/js/04a-chhand-core-catalog.js"), "REGRESSION [v259 #1]: Eligible-host Tatsam guard or syls/units index parity missing in 04a!")
    check("t.isOverlongEligibleHost && t.halantSakinTxt" in read("www/js/04c-chhand-scientific-engine.js") and "if (out.overlongMap)" in read("www/js/04c-chhand-scientific-engine.js") and "[v259 OVERLONG-CONSENSUS MODE]" in read("www/js/04c-chhand-scientific-engine.js"), "REGRESSION [v259 #2]: Tatsam-safe partial overlong, winning-only overlongMap, or consensus domM missing in 04c!")
    check("usedOverlong: usedOv" in read("www/js/04c-chhand-scientific-engine.js") and "overlongMap: overlongMapM" in read("www/js/04c-chhand-scientific-engine.js") and "overlongMap: overlongMapA" in read("www/js/04c-chhand-scientific-engine.js"), "REGRESSION [v259 #3]: Maapni-Yukt or Arddhasam immutable overlongMap missing in 04c!")


    # 230. v260 Call-Graph Complete Seal — Effective mMadFull, Resolved primaryMetricText, Half-Line Alt Yati, Partial Maapni Overlong & Stale Note Clear (3 checks -> 1212 total!)
    check("var effMsForDom = la.map(" in read("www/js/04c-chhand-scientific-engine.js") and "madAround135(effMsForDom, domM)" in read("www/js/04c-chhand-scientific-engine.js") and "(x._usedOverlongAlt && x._resolvedMatra) ? x._resolvedMatra : x.orthoMatra" in read("www/js/04c-chhand-scientific-engine.js"), "REGRESSION [v260 #1]: Effective mMadFull or resolved primaryMetricText missing in 04c!")
    check("wordEndTokenIdxsAlt" in read("www/js/04c-chhand-scientific-engine.js") and "for (var ovD = 1; ovD <= lineItems[k].overlongDelta; ovD++)" in read("www/js/04c-chhand-scientific-engine.js"), "REGRESSION [v260 #2]: Half-line alt yati or partial-delta Maapni overlong missing in 04c!")
    check("baseRes.scholarlyNotes = [];" in read("www/js/05-arooz-taqti-and-guru.js") and "res.scholarlyNotes = [];" in read("www/js/07-sahitya-vidha-guide.js"), "REGRESSION [v260 #3]: Stale scholarlyNotes clear on Urdu/Geet override missing in 05/07!")


    # 231. v261 Strict Poet/Admin Identity, Photo-Safe Sync, Latest-Details Priority & Instant Native-Lazy Covers (5 checks -> 1217 total!)
    check("[v261 STRICT IDENTITY NORMALIZER]" in read("www/js/11-auth-ota-admin-back.js") and "function kcEmailsConflict(objA, objB)" in read("www/js/11-auth-ota-admin-back.js") and "if (hits >= 2) return true;" not in read("www/js/11-auth-ota-admin-back.js"), "REGRESSION [v261 #1]: Strict exact identity normalizer or kcEmailsConflict guard missing in 11-auth!")
    check("[v261 ZERO-CROSS-AUTHOR-BLEED]" in read("www/js/01a-core-cloud-state.js") and "[v261 EMAIL-ISOLATION]" in read("www/js/01a-core-cloud-state.js") and "[v261 LATEST-SAVED WINS]" in read("www/js/01a-core-cloud-state.js") and "[v261 PHOTO-SAFE LOCAL SAVE MERGE]" in read("www/js/01a-core-cloud-state.js"), "REGRESSION [v261 #2]: Zero-cross-author poem guard, email-isolated getAllPoetObjects, or photo-safe local save merge missing in 01a!")
    check('k==="photo"&&String(v||"").trim()===""&&!data._photoExplicitlyCleared' in read("cloudflare-worker/worker.js") and 'k==="photo"&&String(v||"").trim()===""&&!safeCopy._photoExplicitlyCleared' in read("cloudflare-worker/worker.js") and "!patched._photoExplicitlyCleared" in read("cloudflare-worker/worker.js"), "REGRESSION [v261 #3]: Server-side photo-safe save/KV upsert guard missing in worker.js!")
    check("[v261 PRESERVE CUSTOM OCCUPATION]" in read("www/js/01d-core-reader-admin-prosody.js") and "birthLoc.formatted || ex.birthPlace" in read("www/js/01d-core-reader-admin-prosody.js") and "birthLoc.formatted || (existingPub && existingPub.birthPlace)" in read("www/js/04b-chhand-mukt-riddles-jayanti.js"), "REGRESSION [v261 #4]: Custom occupation or birthPlace preservation missing in 01d/04b!")
    check("[v261 UNIFIED EXACT POET RANKINGS]" in read("www/js/10-telemetry-ranking-shelves.js") and "window.kcInvalidateRankingCache = function()" in read("www/js/10-telemetry-ranking-shelves.js") and "[v261 INSTANT NATIVE-LAZY COVER ENGINE" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v261 #5]: Unified rankings photo refresh or instant native-lazy cover engine missing in 10/08!")


    # 232. v262 Complete Zero-Cross-Bleed Seal (Exact Sahitya, Active-Dot, Email-Routing & Manifest Parity) (2 checks -> 1219 total!)
    check("[v262 STRICT EXACT EMAIL RESOLVER]" in read("www/js/01b-core-literature-corner.js") and "[v262 EXACT SAHITYA POET MATCH]" in read("www/js/01b-core-literature-corner.js") and 'if (nm.indexOf("राहुल") !== -1) return MASTER_UNRESTRICTED_ADMIN_EMAIL;' not in read("www/js/01b-core-literature-corner.js"), "REGRESSION [v262 #1]: Partial-substring email routing or Sahitya prefix bleed returned in 01b!")
    check('if (pn !== pfKey) return false;' in read("www/js/08-covers-neuroai-reader.js") and 'pn.indexOf(pfKey + " ") === 0' not in read("www/js/08-covers-neuroai-reader.js") and '"exportCount": 23' in read("scripts/module-manifest.json"), "REGRESSION [v262 #2]: Sahitya filter prefix bleed returned in 08-covers or 10-telemetry exportCount drifted in module-manifest.json!")


    # 233. v263 All-Index Reconcile, Zero-Write-On-View Admin Detail & Immediate Ranking Sync Seal (2 checks -> 1221 total!)
    check("[v263 ALL-INDEX RECONCILE SIG]" in read("www/js/11-auth-ota-admin-back.js") and "[v263 ZERO-WRITE-ON-VIEW]" in read("www/js/01c-core-calling-social.js") and "if (linkedPt) syncPoetToLinkedAdmin(linkedPt);" not in read("www/js/01c-core-calling-social.js"), "REGRESSION [v263 #1]: Index-0 reconcile bug or write-on-view in renderAdminDetail returned!")
    check("syncAdminToLinkedPoet(item, true);" in read("www/js/01d-core-reader-admin-prosody.js") and "_photoExplicitlyCleared: !!state.tempAdminPhotoCleared" in read("www/js/01d-core-reader-admin-prosody.js") and "window.kcResolveBestMemberPhoto(ptObjSp, null," in read("www/js/01b-core-literature-corner.js"), "REGRESSION [v263 #2]: Deduped admin save, _photoExplicitlyCleared, or Spotlight portrait resolver missing!")


    # 234. v264 Complete End-to-End Notifications, Calling Decline/Linked-Email & Universal Live Broadcast Seal (5 checks -> 1226 total!)
    check('[v264 COMPLETE PERSONAL GUARD]' in read("www/js/01a-core-cloud-state.js") and 'nt === "poet_profile"' in read("www/js/01a-core-cloud-state.js") and 'pushExclEm = (nType === "missed_call") ? "" : senderEm' in read("www/js/01a-core-cloud-state.js"), "REGRESSION [v264 #1]: missed_call self-exclude fix or poet_profile live sync missing in 01a!")
    check('"follow",\n        me.name || me.poetId || "",' in read("www/js/01b-core-literature-corner.js") and 'kcResolvePoemOwnerEmails(lp)' in read("www/js/01b-core-literature-corner.js") and 'kcResolvePoemOwnerEmails({ email: rawEm' in read("www/js/01c-core-calling-social.js") and '"social_group", g.id, invGrpTgts' in read("www/js/01c-core-calling-social.js"), "REGRESSION [v264 #2]: Follow type, linkedEmails call/like expansion, or social_group routing missing in 01b/01c!")
    check('nt === "like") && tid.indexOf("vid:") === 0' in read("www/js/01d-core-reader-admin-prosody.js") and 'nt === "message" || nt === "ugc_report"' in read("www/js/01d-core-reader-admin-prosody.js") and 'आपकी एडमिन प्रोफ़ाइल अद्यतन हुई' in read("www/js/01d-core-reader-admin-prosody.js") and 'आपकी कवि प्रोफ़ाइल लिंक हुई' in read("www/js/01d-core-reader-admin-prosody.js"), "REGRESSION [v264 #3]: Complete notification routing or Admin profile/link/merge/event/video alerts missing in 01d!")
    check('[v264 UNIVERSAL LIVE BROADCAST NOTIFICATION]' in read("www/js/02-studio-pro.js") and 'p.announceInApp !== false' in read("www/js/02-studio-pro.js") and 'आपकी टिप्पणी को पसंद किया गया' in read("www/js/09f-video-comments-engagement.js") and 'आपके वीडियो को पसंद किया गया' in read("www/js/09f-video-comments-engagement.js"), "REGRESSION [v264 #4]: Universal Studio/RTMP live broadcast alert or comment/video like alerts missing in 02/09f!")
    check('[v264 ZERO-DROP MISSED-CALL & LOCKSCREEN DECLINE SYNC]' in read("cloudflare-worker/worker.js") and 'social_group:1,reply:1,missed_call:1,message:1,ugc_report:1' in read("cloudflare-worker/worker.js") and 'data.type === "call_declined"' in read("www/js/11-auth-ota-admin-back.js"), "REGRESSION [v264 #5]: Worker lockscreen call_declined Firestore sync, zero-drop missed_call, or foreground call_declined stop missing!")

    # 235. v265 Four-Layer Complete Perfection Seal (Web JS + Worker + Android Java + FCF — 5 checks -> 1231 total!)
    check("[v265 ZERO-DUPLICATE NOTIF ID]" in read("www/js/01a-core-cloud-state.js") and "_notifBcastMemberOk" in read("www/js/01a-core-cloud-state.js"), "REGRESSION [v265 #1]: Deterministic customId dedupe or member broadcast worker fallback missing in 01a!")
    check('type: "social_group"' in read("www/js/01c-core-calling-social.js") and 'type: "call_declined"' in read("www/js/01c-core-calling-social.js") and "missDetIdR" in read("www/js/01c-core-calling-social.js") and "missDetIdC" in read("www/js/01c-core-calling-social.js"), "REGRESSION [v265 #2]: Group chat social_group push, in-app call_declined push, or deterministic missed_call ID missing in 01c!")
    check("(!ex || (isLive && !(ex && ex.isLive)))" in read("www/js/01d-core-reader-admin-prosody.js") and '"poet_profile",\n          name,' in read("www/js/04b-chhand-mukt-riddles-jayanti.js") and "vidOwnerEms = (vidObj && typeof window.kcResolvePoemOwnerEmails" in read("www/js/09f-video-comments-engagement.js"), "REGRESSION [v265 #3]: Live edit re-broadcast guard, poet_profile broadcast type, or video comment linkedEmails expansion missing!")
    check("swar_sabha_archive:1" in read("cloudflare-worker/worker.js") and "allowedMemberBcastNotifs" in read("cloudflare-worker/worker.js") and "poet_profile:1,swar_sabha:1" in read("cloudflare-worker/worker.js"), "REGRESSION [v265 #4]: Worker swar_sabha_archive/memberBcast fallback or poet_profile broadcast allowlist missing!")
    check('"social_group".equals(type)' in read("native-src/android/java/KavyaFirebaseMessagingService.java") and 'data.type === "social_group"' in read("www/js/11-auth-ota-admin-back.js") and 'd.scope === "group" && d.groupId' in read("firebase-cloud-function/index.js") and "personalOnlyTypes[nType] && !rawTgts.length" in read("firebase-cloud-function/index.js"), "REGRESSION [v265 #5]: Android Java/11 social_group CH_CHATS channel or FCF group-chat/targetEmails/personal-guard missing!")

    # 236. v266 Native Android WebChromeClient Custom-View & Immersive Landscape Video Fullscreen Seal (3 checks -> 1234 total!)
    _bma_266 = read("native-src/android/java/BaseMainActivity.java")
    check("[v266 NATIVE VIDEO FULLSCREEN & LANDSCAPE ENGINE]" in _bma_266 and "public void onShowCustomView(" in _bma_266 and "public void onHideCustomView()" in _bma_266 and "public void setVideoFullscreen(" in _bma_266 and "public void setFullscreenVideoVertical(" in _bma_266, "REGRESSION [v266 #1]: Native BridgeWebChromeClient onShowCustomView/onHideCustomView or immersive setVideoFullscreen bridge missing in BaseMainActivity.java!")
    check("kcSyncNativeVideoVerticalHint266" in read("www/js/14-native-app-ui.js") and "window.__KC_NATIVE_CUSTOM_FS_ACTIVE__" in read("www/js/02-studio-pro.js") and "setVideoFullscreen(mode)" in read("www/js/11-auth-ota-admin-back.js"), "REGRESSION [v266 #2]: JS video orientation hint, studio portrait-reset guard, or setVideoFullscreen integration missing!")
    _m_nr266 = re.search(r"window\.KC_REQUIRED_NATIVE_REV\s*=\s*(\d+);", idx)
    check("setFullscreenVideoVertical(isVert: boolean): void;" in read("types/kavya-chaupal.d.ts") and "setVideoFullscreen(mode: string): void;" in read("types/kavya-chaupal.d.ts") and bool(_m_nr266) and int(_m_nr266.group(1)) >= 102, "REGRESSION [v266 #3]: TypeScript KCAndroidOrientationBridge parity or NativeRev>=102 bump missing!")

    # 237. v267 Zero-Deadlock Fullscreen State Machine, MIUI Focus Re-Hide, Cutout Short-Edges & Manifest Parity (2 checks -> 1236 total!)
    check("[v267 ZERO-DEADLOCK FULLSCREEN STATE MACHINE]" in _bma_266 and "public void onWindowFocusChanged(boolean hasFocus)" in _bma_266 and "LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES" in _bma_266, "REGRESSION [v267 #1]: Zero-deadlock customView/modal state separation, onWindowFocusChanged MIUI immersive lock, or cutout short-edges missing in BaseMainActivity.java!")
    check('"KCAndroidOrientation": 3' in read("scripts/module-manifest.json") and "if (!window.__KC_NATIVE_CUSTOM_FS_ACTIVE__) kcApplyNativeOrient256" in read("www/js/14-native-app-ui.js"), "REGRESSION [v267 #2]: module-manifest.json KCAndroidOrientation count (3) or 14-native-app-ui native-FS guard missing!")

    # 238. v268 Shabdakosh Free-Text Language, Verified Today-Only Jayanti, Universal Auto-Panchamakshar & Guaranteed Recording Audio Seal (4 checks -> 1240 total!)
    check('id="kc-da-origin" list="kc-da-origin-list"' in read("www/js/06-maha-shabdakosh.js") and 'value="अरबी"' in read("www/js/06-maha-shabdakosh.js") and 'value="पंजाबी"' in read("www/js/06-maha-shabdakosh.js") and '"🌐 " + _rawLangLbl' in read("www/js/06-maha-shabdakosh.js"), "REGRESSION [v268 #1]: Shabdakosh free-text language input or custom language badge missing in 06!")
    check("[v268 HISTORICALLY VERIFIED GREGORIAN DATES ONLY]" in read("www/js/04b-chhand-mukt-riddles-jayanti.js") and "[v268 STRICT ZERO-FALSE-BIRTHDAY DATE MATCHER]" in read("www/js/04b-chhand-mukt-riddles-jayanti.js") and "[v268 STRICT TODAY-ONLY JAYANTI]" in read("www/js/04b-chhand-mukt-riddles-jayanti.js") and "मीर तक़ी" not in read("www/js/04b-chhand-mukt-riddles-jayanti.js"), "REGRESSION [v268 #2]: Strict today-only Jayanti, ISO early-return date matcher, or verified dates seal missing in 04b!")
    check("[v268 COLD-BOOT PANCHAMAKSHAR RE-PAINT]" in read("www/js/15-i18n-dates-orthography.js") and '["ओंकार","ओङ्कार"]' in read("www/js/15-i18n-dates-orthography.js") and "var _bhavSrcTxt =" in read("www/js/01d-core-reader-admin-prosody.js") and "var _stPText =" in read("www/js/02-studio-pro.js"), "REGRESSION [v268 #3]: Cold-boot Panchamakshar repaint or Bhav-Card/Studio/Preview orthography wiring missing!")
    check("[v268 GUARANTEED DIRECT-MIC AUDIO]" in read("www/js/02-studio-pro.js") and "_kcKeepAliveSink" in read("www/js/02-studio-pro.js") and "[v268 FULL-GAIN CAMCORDER-FIRST CAPTURE]" in read("native-src/android/java/KavyaRtmpLiveActivity.java") and "[v268 VOICE-SAFE SOFT EXPANDER]" in read("native-src/android/java/KavyaBroadcastAudioMixer.java") and (lambda _m: bool(_m) and int(_m.group(1)) >= 103)(re.search(r"window\.KC_REQUIRED_NATIVE_REV\s*=\s*(\d+);", idx)), "REGRESSION [v268 #4]: Direct-mic solo audio, keep-alive sink, CAMCORDER-first capture, voice-safe expander, or NativeRev 103 missing!")

    # 239. v269 Audio Clock-Epoch Rescue, Zero VU-Mic Contention, Strict Month Boundary & Bhav-Card Title Panchamakshar (2 checks -> 1242 total!)
    check("[v269 ZERO-MIC-CONTENTION]" in read("www/js/02-studio-pro.js") and "[v269 CLOCK-EPOCH MISMATCH AUDIO RESCUE]" in read("native-src/android/java/KavyaRtmpLiveActivity.java") and "muxAudioBasePtsUs" in read("native-src/android/java/KavyaRtmpLiveActivity.java"), "REGRESSION [v269 #1]: Zero-mic-contention MediaRecorder fix or native audio clock-epoch rescue missing!")
    check('(?:^|[^a-z])" + al + "(?:[^a-z]|$)' in read("www/js/04b-chhand-mukt-riddles-jayanti.js") and "kcFormatPoemDisplayText(p.title ||" in read("www/js/01d-core-reader-admin-prosody.js"), "REGRESSION [v269 #2]: Strict English month boundary check or Bhav-Card title Panchamakshar missing!")

    # 240. v270 7-Layer Scholarly Traditional Hindi Orthography Engine, Legacy Self-Healing & Complete हंस Disambiguation (2 checks -> 1244 total!)
    _j15_270 = read("www/js/15-i18n-dates-orthography.js")
    check("[v270 7-LAYER PHILOLOGICAL ORTHOGRAPHY ENGINE]" in _j15_270 and "LEGACY_CORRUPTION_HEAL_MAP" in _j15_270 and "function kcSanitizeDevaOrthographyInput(" in _j15_270 and "[v270 COMPLETE CONTEXT-AWARE हंस->हँस DISAMBIGUATION]" in _j15_270, "REGRESSION [v270 #1]: 7-layer philological engine, legacy corruption self-healing, Unicode sanitizer, or complete हंस->हँस disambiguation missing in 15-i18n!")
    check('["मैने","मैंने","अनुस्वार अशुद्धि"]' in _j15_270 and 'skipViewCount: true, preserveScroll: true' in _j15_270 and 'दर्द को हँस के ज़माने से छुपाया' in read("scripts/kc-behavioral-verifier.mjs"), "REGRESSION [v270 #2]: मैने->मैंने proofreader entry, view-safe orthography toggle, or v270 verifier test suite missing!")

    # 241. v271 9,900-Word Corpus Audit Seal (बांग्ला/स्वाङ्ग/जाँबाज़ + Gesture-Sync BG-Music AudioContext Unlock — 1 check -> 1245 total!)
    check('"बांग्ला"' in _j15_270 and '["जांबाज़","जाँबाज़"]' in _j15_270 and '["स्वाङ्ग","स्वाँग"]' not in _j15_270 and "[v271 GESTURE-SYNCHRONOUS AUDIO UNLOCK]" in read("www/js/02-studio-pro.js"), "REGRESSION [v271 #1]: बांग्ला/स्वाङ्ग/जाँबाज़ corpus seal or gesture-synchronous BG-music AudioContext unlock missing!")

    # 242. v272/v279 Swar-Sabha Real SFX 8MB Custom Clip Limit, Permanent Cloud Sync & Recording Bus Tap (1 check -> 1246 total!)
    check("8 * 1024 * 1024" in read("www/js/09d-swarsabha-rooms-moderation.js") and "ssState.recAudioCtx.resume" in read("www/js/09b-swarsabha-state-recorder.js") and "playFallbackSfxSynth" not in read("www/js/09d-swarsabha-rooms-moderation.js"), "REGRESSION [v272/v279 #1]: 8MB SFX limit, recorder tap resume, or zero-artificial-synth invariant violated!")

    # 243. v273 2-Mode Scientific Teleprompter (Stanza + Unified Line-Height Scroll + Hardware Volume Keys + Optional Caption Bar — 3 checks -> 1249 total!)
    check("[v273 SCIENTIFIC LINE-HEIGHT-NORMALIZED READER TELEPROMPTER]" in read("www/js/01d-core-reader-admin-prosody.js") and "[v273 LINE-HEIGHT-NORMALIZED SWAR-SABHA READ PAD]" in read("www/js/09d-swarsabha-rooms-moderation.js") and "lhPxR * 0.55" in read("www/js/01d-core-reader-admin-prosody.js"), "REGRESSION [v273 #1]: Unified line-height-normalized teleprompter missing in Reader (01d) or Swar-Sabha (09d)!")
    check("[v273 SCIENTIFIC 2-MODE TELEPROMPTER ENGINE]" in read("www/js/02-studio-pro.js") and "[v273 OPTIONAL ZERO-QUOTA ACTIVE-STANZA CAPTION BAR (OFF BY DEFAULT)]" in read("www/js/02-studio-pro.js") and "showCaptionBar: false," in read("www/js/02-studio-pro.js") and ".kcs18-caption-bar" in read("www/css/03-studio-media-shelves.css"), "REGRESSION [v273 #2]: Web Studio 2-mode teleprompter or OFF-by-default Active-Stanza Caption Bar missing in 02/03-css!")
    check("[v273 2-MODE SCIENTIFIC TELEPROMPTER & VOLUME-KEY STANZA NAV]" in read("native-src/android/java/KavyaRtmpLiveActivity.java") and "KeyEvent.KEYCODE_VOLUME_DOWN" in read("native-src/android/java/KavyaRtmpLiveActivity.java") and "getRepeatCount() == 0" in read("native-src/android/java/KavyaRtmpLiveActivity.java") and "private void drawCaptionBar(" in read("native-src/android/java/KavyaBroadcastOverlayRenderer.java") and "public boolean showCaptionBar = false;" in read("native-src/android/java/KavyaBroadcastOverlayRenderer.java") and (lambda _m: bool(_m) and int(_m.group(1)) >= 104)(re.search(r"window\.KC_REQUIRED_NATIVE_REV\s*=\s*(\d+);", idx)), "REGRESSION [v273 #3]: Native Android 2-mode teleprompter, repeat-safe Volume-key stanza nav, OFF-by-default drawCaptionBar, or NativeRev 104 missing!")

    # 244. v274 Forensic Audit Seal (Exact Portrait/Landscape Caption Clearance + Drawer-Closed Volume-Key Sync + Non-Empty Guard — 1 check -> 1250 total!)
    check("[v274 EXACT ZERO-OVERLAP CLEARANCE]" in read("native-src/android/java/KavyaBroadcastOverlayRenderer.java") and "[v274 DRAWER-CLOSED CAPTION SYNC]" in read("native-src/android/java/KavyaRtmpLiveActivity.java") and "!tpStanzas.isEmpty()" in read("native-src/android/java/KavyaRtmpLiveActivity.java") and 'ev.pointerType === "touch"' in read("www/js/02-studio-pro.js"), "REGRESSION [v274 #1]: Exact zero-overlap caption clearance, drawer-closed Volume-key sync, or pointerType guard missing!")

    # 245. v275/v279 Cross-Layer Perfection Seal (Native Picker Panchamakshar + Volume onKeyUp — 1 check -> 1251 total!)
    check("public boolean onKeyUp(int keyCode, KeyEvent event)" in read("native-src/android/java/KavyaRtmpLiveActivity.java") and "var _pLng = (pm && pm.language)" in read("www/js/02-studio-pro.js"), "REGRESSION [v275 #1]: Native picker orthography or Volume onKeyUp missing!")

    # 246. v276/v279 CORS-Safe Real SFX Recording Capture & Sequential .m4a->.mp3 Chain (1 check -> 1252 total!)
    check("[v276 CORS-SAFE RECORDING CAPTURE & SEQUENTIAL REAL-AUDIO CHAIN]" in read("www/js/09d-swarsabha-rooms-moderation.js") and "var playHttpsWithCorsFallback = function(" in read("www/js/09d-swarsabha-rooms-moderation.js") and "var tryMp3OrNotify = function(" in read("www/js/09d-swarsabha-rooms-moderation.js"), "REGRESSION [v276/v279 #1]: CORS-safe real SFX recording capture or sequential .m4a->.mp3 chain missing in 09d!")

    # 247. v277 Rapid-Tap SFX Sequence Token & AbortError Race Guard (1 check -> 1253 total!)
    check("[v277 RAPID-TAP RACE & ABORTERROR GUARD]" in read("www/js/09d-swarsabha-rooms-moderation.js") and "var mySeq = ++_ssSfxPlaySeq;" in read("www/js/09d-swarsabha-rooms-moderation.js") and 'err.name === "AbortError"' in read("www/js/09d-swarsabha-rooms-moderation.js"), "REGRESSION [v277 #1]: Rapid-tap SFX sequence guard or AbortError filter missing in 09d!")

    # 248. v278 Full-Codebase Final Audit Seal (Popover XSS Escape + Punyatithi Ribbon + Safe onDestroy + Safe-Area Caption — 2 checks -> 1255 total!)
    check('"<span class=\\"kc-dict-origin-pill\\">" + esc(tag) + "</span>"' in read("www/js/06-maha-shabdakosh.js") and 'var _ribbonKind = isDeath ? "पुण्यतिथि स्मरण"' in read("www/js/01b-core-literature-corner.js") and "calc(134px + env(safe-area-inset-bottom,0px))" in read("www/css/03-studio-media-shelves.css"), "REGRESSION [v278 #1]: Popover esc(tag), Punyatithi card ribbon, or safe-area caption-bar clearance missing!")
    check("if (kcCustomFsView == null && kcCustomFsContainer == null && kcCustomFsCallback == null) return;" in read("native-src/android/java/BaseMainActivity.java") and "if (isFinishing() || isDestroyed()) return;" in read("native-src/android/java/BaseMainActivity.java"), "REGRESSION [v278 #2]: BaseMainActivity safe onDestroy fullscreen guard missing!")

    # 249. v279 Permanent Cloud Real SFX (Zero Artificial Synth) + Zero-ANR Async Stop + Zero-Lag Observers & Polls (2 checks -> 1257 total!)
    check("[v279 PERMANENT CLOUD REAL SFX — ZERO ARTIFICIAL SYNTH]" in read("www/js/09d-swarsabha-rooms-moderation.js") and "window.kcApplyCloudSwarSabhaSfx = function(list)" in read("www/js/09d-swarsabha-rooms-moderation.js") and "window.kcApplyCloudSwarSabhaSfx(sfxDocs)" in read("www/js/02-studio-pro.js") and "playFallbackSfxSynth" not in read("www/js/09d-swarsabha-rooms-moderation.js") and "URL.createObjectURL(f)" in read("www/js/09d-swarsabha-rooms-moderation.js"), "REGRESSION [v279 #1]: Permanent cloud real SFX sync, zero-artificial-synth rule, or zero-Base64 ObjectURL missing!")
    check("[v279 ZERO-ANR ASYNC TEARDOWN]" in read("native-src/android/java/KavyaRtmpLiveActivity.java") and '"kc-stop-cleanup"' in read("native-src/android/java/KavyaRtmpLiveActivity.java") and "[v279 ZERO-LAG COVER OBSERVER]" in read("www/js/08-covers-neuroai-reader.js") and "[v279 SELF-STOPPING DRAG POLL]" in read("www/js/14-native-app-ui.js") and (lambda _m: bool(_m) and int(_m.group(1)) >= 105)(re.search(r"window\.KC_REQUIRED_NATIVE_REV\s*=\s*(\d+);", idx)), "REGRESSION [v279 #2]: Zero-ANR async stopAndFinish, throttled cover observer, self-stopping drag poll, or NativeRev 105 missing!")

    # 250. v280 Universal YouTube Error-153 ReferrerPolicy Seal Across All Embeds + Clean SFX Stop on Swar-Sabha Leave (1 check -> 1258 total!)
    check('referrerpolicy=\\"strict-origin-when-cross-origin\\"' in read("www/js/02-studio-pro.js") and 'referrerpolicy="strict-origin-when-cross-origin"' in read("www/js/09e-swarsabha-ui-renderer.js") and 'if (typeof window.ssStopActiveSfxNow === "function") window.ssStopActiveSfxNow();' in read("www/js/09d-swarsabha-rooms-moderation.js"), "REGRESSION [v280 #1]: Universal YouTube Error-153 referrerpolicy or clean SFX stop on Swar-Sabha leave missing!")

    # 251. v281 FGS-Protected Async MP4 Finalize, Zero AlertDialog WindowLeaked & Zero-Race Cloud SFX Buffer (1 check -> 1259 total!)
    check("[v281 FGS-PROTECTED MP4 FINALIZE & ZERO-WINDOW-LEAK]" in read("native-src/android/java/KavyaRtmpLiveActivity.java") and "private volatile AlertDialog activeSavingDlg;" in read("native-src/android/java/KavyaRtmpLiveActivity.java") and "KavyaRtmpLiveService.stopLive(getApplicationContext())" in read("native-src/android/java/KavyaRtmpLiveActivity.java") and "window.__KC_PENDING_CLOUD_SFX__" in read("www/js/09d-swarsabha-rooms-moderation.js"), "REGRESSION [v281 #1]: FGS-protected MP4 finalize, activeSavingDlg onDestroy cleanup, or pending cloud SFX buffer missing!")

    # 252. v282 Edge Cache Zero-Resurrection KV Prune + Zero-Rebuild Music/SFX Upsert + SyncedOnce Guard + AppContext Gallery Save (2 checks -> 1261 total!)
    check("[v282 COMPLETE KV PRUNE MAP]" in wrk and "kvPatchedCleanly=await kcPruneDeletedIdFromKvBackup(env,p,delSec,delId).catch(()=>false);" in wrk and "[v282 ZERO-REBUILD EDGE UPSERT]" in read("www/js/09d-swarsabha-rooms-moderation.js"), "REGRESSION [v282 #1]: Complete Worker KV prune map, boolean prune check, or zero-rebuild SFX edge upsert missing!")
    check("var _kcStudioMusicSyncedOnce = false;" in read("www/js/02-studio-pro.js") and 'window.kcPurgeEdgeCatalog("studio_music", "", newRec)' in read("www/js/02-studio-pro.js") and "appCtx.getContentResolver().update(directGalleryUri" in read("native-src/android/java/KavyaRtmpLiveActivity.java"), "REGRESSION [v282 #2]: Studio music synced-once guard, in-place music edge upsert, or appCtx gallery save missing!")

    # 253. v283 Zero-Race Multi-Thread Native Teardown (volatile glBridge/glHandler/audioMixer post-join release) + Honest KV Put Status (1 check -> 1262 total!)
    check("[v283 THREAD-SAFE GL HANDLER]" in read("native-src/android/java/KavyaGlEncoderBridge.java") and "private volatile Handler glHandler;" in read("native-src/android/java/KavyaGlEncoderBridge.java") and "[v283 ZERO-RACE VOLATILE TEARDOWN]" in read("native-src/android/java/KavyaRtmpLiveActivity.java") and "KavyaBroadcastAudioMixer amClose = audioMixer;" in read("native-src/android/java/KavyaRtmpLiveActivity.java") and "let putOkP = true;" in wrk, "REGRESSION [v283 #1]: Thread-safe volatile glHandler/glBridge/audioMixer post-join teardown or honest KV put propagation missing!")

    # 254. v1.0.4 (v284) Consolidated Cinema Portrait Bokeh + Sunlight Anti-Glare + Studio Audio/Video/Top-TP + Organized Profile (5 checks -> 1267 total!)
    _j02_284 = read("www/js/02-studio-pro.js")
    _mix_284 = read("native-src/android/java/KavyaBroadcastAudioMixer.java")
    _rtmp_284 = read("native-src/android/java/KavyaRtmpLiveActivity.java")
    _gl_284 = read("native-src/android/java/KavyaGlEncoderBridge.java")
    check("[v284 MUSIC-HANDOFF-BEFORE-STOP]" in _j02_284 and "[v284 FULL UNTRUNCATED NATIVE POEM LIST + MY-POEMS PRIORITY]" in _j02_284 and "_pCnt.slice(0, 16000)" in _j02_284 and "[v284 WEB CINEMA BOKEH]" in _j02_284, "REGRESSION [v284 #1]: Music-before-stop handoff, 16000-char untruncated poems, or Web Cinema Bokeh missing in 02-studio-pro.js!")
    check("[v284 STUDIO REBALANCED AUDIO MIXER]" in _mix_284 and "[v284 BALANCED VELVET AUTO-DUCKING]" in _mix_284 and "HPFW_B0 = 0.9845057f" in _mix_284 and "precacheTracksInBackground(" in _mix_284 and "startPreviewMonitorLoop(" in _mix_284, "REGRESSION [v284 #2]: Rebalanced studio audio mixer, 155Hz outdoor wind-cut HPF, precache, or preview monitor missing in KavyaBroadcastAudioMixer!")
    check("[v284 SUNLIGHT ANTI-GLARE & BACKLIT VEIL DE-HAZE]" in _gl_284 and "[v284 TRUE CINEMA PORTRAIT BOKEH]" in _gl_284 and "[v284 SYNC CAMERA BUFFER SIZE]" in _gl_284 and "updateFaceBoxSmooth(" in _gl_284, "REGRESSION [v284 #3]: Sunlight anti-glare shader, 12-tap Vogel cinema portrait bokeh, sync buffer size, or face tracking missing in KavyaGlEncoderBridge!")
    check("[v284 TOP LENS-LINE TELEPROMPTER]" in _rtmp_284 and "[v284 NATIVE MY-POEMS FILTER]" in _rtmp_284 and "[v284 HARDWARE FACE-TRACKING BOKEH & BACKLIT FACE-PRIORITY AE]" in _rtmp_284 and "[v284 SURFACETEXTURE-STRICT CAMERA2 SIZE]" in _rtmp_284 and (lambda _m: bool(_m) and int(_m.group(1)) >= 106)(re.search(r"window\.KC_REQUIRED_NATIVE_REV\s*=\s*(\d+);", idx)) and 'window.KC_APP_VERSION = "1.0.4";' in idx and "window.KC_ANDROID_VERSION_CODE = 5;" in idx, "REGRESSION [v284 #4]: Top lens-line teleprompter, Native My-Poems toggle, hardware Face-Tracking/Face-AE, SurfaceTexture-strict size, or v1.0.4/vc5/NativeRev106 missing!")
    check("[v284 ORGANIZED ROYAL PROFILE HERO]" in read("www/js/01b-core-literature-corner.js") and "[v284 LIVE CONFERENCE CINEMA PORTRAIT BOKEH + ANTI-GLARE]" in read("www/js/12-rtc-calling-screenshare.js") and "kcToggleCallPortraitBokeh()" in read("www/js/01c-core-calling-social.js") and "#kc-prof-admin-row" in read("www/js/04b-chhand-mukt-riddles-jayanti.js"), "REGRESSION [v284 #5]: Organized 5-section Profile Hero or Live Conference Portrait Bokeh missing!")

    # 255. v1.0.4 (v285) Deep-Audit Zero-Race Seal (Per-Track Download Lock + Paced Preview Audio + Upright Bokeh Matrix + capReqLock + Conference localBokehStream — 1 check -> 1268 total!)
    check("[v285 ZERO-RACE PER-TRACK DOWNLOAD LOCK]" in _mix_284 and "[v285 ZERO-STUTTER PACED PREVIEW LOOP]" in _mix_284 and "[v285 EXACT PORTRAIT/LANDSCAPE/4K BOKEH COORD MATRIX]" in _gl_284 and "[v285 THREAD-SAFE CAMERA2 REQUEST LOCK]" in _rtmp_284 and "window.localBokehStream" in read("www/js/01c-core-calling-social.js") and "window.localBokehStream = outSt;" in read("www/js/12-rtc-calling-screenshare.js"), "REGRESSION [v285 #1]: Per-track download lock, paced preview audio, upright bokeh matrix, Camera2 capReqLock, or conference localBokehStream missing!")

    # 256. v1.0.4 (v286) Final Forensic Perfection Seal (Inverse Front/Back Tap Mapping + Pure-Rotation 20:9 Bokeh + Zero-Overlap Music Handoff + DOM-Attached Zero-Black Conference Bokeh — 1 check -> 1269 total!)
    check("[v286 EXACT INVERSE TAP->SENSOR MAPPING]" in _rtmp_284 and "private volatile CaptureRequest.Builder activeCapReq;" in _rtmp_284 and "[v284/v286 ZERO-OVERLAP HANDOFF]" in _rtmp_284 and "[v286 PURE-ROTATION 20:9 LOCK]" in _gl_284 and "private volatile int noiseCalibFrames = 0;" in _mix_284 and "[v286 ZERO-BLACK-FRAME DOM-ATTACHED BOKEH SOURCE]" in read("www/js/12-rtc-calling-screenshare.js") and "var _studioBokehBuf = null, _studioSharpBuf = null;" in _j02_284, "REGRESSION [v286 #1]: Exact inverse tap mapping, volatile activeCapReq, zero-overlap music handoff, pure-rotation 20:9 bokeh, volatile noiseCalibFrames, or DOM-attached conference bokeh missing!")

    # 257. v1.0.4 (v287) Adversarial-Audit Seal (Exact Aspect Conference Bokeh + Atomic MonitorLock Preview Write + Priority Precache + Clean-Tap Focus + Landscape TP Height + Web Bokeh Preview Cue — 1 check -> 1270 total!)
    check("[v287 EXACT NATIVE ASPECT CONFERENCE BOKEH]" in read("www/js/12-rtc-calling-screenshare.js") and "[v287 ATOMIC MONITORLOCK WRITE]" in _mix_284 and "[v287 PRIORITY PRECACHE]" in _mix_284 and "[v287 CLEAN-TAP-ONLY METER/FOCUS]" in _rtmp_284 and "[v287 LANDSCAPE-SAFE TOP TELEPROMPTER HEIGHT]" in _rtmp_284 and "[v287 WEB STUDIO LIVE BOKEH PREVIEW CUE]" in _j02_284, "REGRESSION [v287 #1]: Aspect-safe conference bokeh, atomic monitorLock preview write, priority precache, clean-tap focus, landscape TP height, or Web bokeh preview cue missing!")

    # 258. v1.0.4 (v288) Deep-Shader & Call-Edge Seal (Immutable rawLc Anti-Halo + Audio-Only Bokeh Stop + Muted-Track/Zero-Orphan Bokeh Guard + Immutable Mixer Epoch — 1 check -> 1271 total!)
    check("[v288 IMMUTABLE RAW LUMA]" in _gl_284 and "float detail = rawLc - dot(avg4, lumaW);" in _gl_284 and "abs(sLum - rawLc)" in _gl_284 and "[v288 IMMUTABLE EPOCH SNAPSHOT]" in _mix_284 and "[v288 ZERO-ORPHAN-DOM]" in read("www/js/12-rtc-calling-screenshare.js") and "t.enabled !== false" in read("www/js/12-rtc-calling-screenshare.js") and "eBkA" in read("www/js/01c-core-calling-social.js"), "REGRESSION [v288 #1]: Immutable rawLc sharpening/bokeh fix, audio_only bokeh stop, muted-track/zero-orphan bokeh guard, or immutable mixer epoch snapshot missing!")

    # 259. v1.0.4 (v289) Complete Shader Order & Lifecycle Perfection Seal (Beauty-Before-Dehaze + Tone-Matched Bokeh + onPause Preview Silence + Single-Row 4-Col Profile Grid + setupLocalMedia Bokeh Reset — 1 check -> 1272 total!)
    check("[v289 BEAUTY-BEFORE-DEHAZE PIPELINE]" in _gl_284 and "[v289 TONE-MATCHED BOKEH]" in _gl_284 and "[v289 ZERO-BACKGROUND-SPEAKER-LEAK]" in _mix_284 and "[v289 LIFECYCLE PREVIEW SILENCE]" in _rtmp_284 and "1.35fr 1fr 1fr 1.1fr" in read("www/js/01b-core-literature-corner.js") and "eBkSm" in read("www/js/01c-core-calling-social.js"), "REGRESSION [v289 #1]: Beauty-before-Dehaze shader order, tone-matched bokeh, onPause preview silence, single-row 4-col profile grid, or setupLocalMedia bokeh reset missing!")

    # 260. v1.0.4 (v290) Zero-Flaw Parity Seal (Canonical kcIsPoemOwnedByMe + Zero Stale v1.0.3 in index.html + Narrow-Screen NR HScroll + Dynamic Profile Grid — 1 check -> 1273 total!)
    check("[v290 CANONICAL kcIsPoemOwnedByMe PARITY]" in _j02_284 and "[v290 NARROW-SCREEN HSCROLL]" in _rtmp_284 and "v1.0.3" not in idx and "_chatCallProfHtml" in read("www/js/01b-core-literature-corner.js"), "REGRESSION [v290 #1]: Canonical kcIsPoemOwnedByMe parity, narrow-screen NR HorizontalScrollView, zero stale v1.0.3 in index.html, or dynamic profile grid missing!")

    # 261. v1.0.4 (v291) Complete Ideal Polish Seal (Edge-Face Metering Clamp + 4K 30fps Adaptive Bokeh Taps + Instant Track-Switch Flush + EN i18n Parity — 1 check -> 1274 total!)
    check("[v291 EDGE-FACE CLAMP]" in _rtmp_284 and "[v291 4K-30FPS ADAPTIVE BOKEH TAPS]" in _gl_284 and "[v291 INSTANT TRACK-SWITCH FLUSH]" in _mix_284 and '["चमक-रोधी", "Anti-Glare"]' in j15 and '["बोकेह", "Bokeh"]' in j15, "REGRESSION [v291 #1]: Edge-face MeteringRectangle clamp, 4K adaptive bokeh taps, instant track-switch flush, or EN i18n translations missing!")

    # 262. v1.0.4 (v292) Android 14-16 Zero-BG-FGS-Crash + Zero Touch Fall-Through + Zero-Blip Preview CAS Seal (1 check -> 1275 total!)
    check("[v292 ANDROID 14-16 ZERO-BG-FGS-CRASH]" in _rtmp_284 and "if (countdownRunning) cancelPreStartCountdown();" in _rtmp_284 and "[v292 ZERO TOUCH FALL-THROUGH]" in _rtmp_284 and "[v292 ZERO-BLIP CAS]" in _mix_284, "REGRESSION [v292 #1]: Android 14-16 background countdown cancel, drawer/dock setClickable(true), or preview CAS guard missing!")

    # 263. v1.0.4 (v293) Zero-Defect Final Polish Seal (Call Bokeh active-accent + Web Bokeh z-index:1/isCameraReady + UI Snapshot Safety + Zero GLSL Dead Store — 1 check -> 1276 total!)
    check('b.classList.toggle("active-accent", !!_callBokeh.active)' in read("www/js/12-rtc-calling-screenshare.js") and 'var bkBtn = document.getElementById("kc-btn-bokeh");' in read("www/js/01c-core-calling-social.js") and "if (bkLvl > 0 && st.isCameraReady)" in _j02_284 and "[v293 ZERO-DOUBLE-READ SNAPSHOTS]" in _rtmp_284 and "float lc = rawLc;" not in _gl_284, "REGRESSION [v293 #1]: Call bokeh active-accent highlight, Web bokeh z-index/isCameraReady guard, UI snapshot safety, or GLSL dead-store cleanup missing!")

    # 264. v1.0.4 (v294) Zero-Sparkle Low-Light 30fps Video + Permanent Zero-Demo-Poem-Resurrection Seal (2 checks -> 1278 total!)
    check("[v294 LOW-ISO ZERO-GRAIN 50Hz SHUTTER]" in _rtmp_284 and ("[v299 4-TIER PER-RESOLUTION ISP PROFILE]" in _rtmp_284 or "[v294 STOCK-BEATING ZERO-SPARKLE 30FPS ISP]" in _rtmp_284) and "[v294 GPU SHADOW-ADAPTIVE EDGE-PRESERVING DENOISER]" in _gl_284 and ("[v299 EV-AWARE DARK-CHANNEL VEIL & RICH-BLACK RESTORATION]" in _gl_284 or "[v294 SUNLIGHT-ONLY DEHAZE GATE]" in _gl_284) and "[v294 NOISE-PROOF SHARPENING]" in _gl_284 and "private volatile int sharpnessLevel =" in _gl_284, "REGRESSION [v294 #1]: Low-ISO 50Hz shutter, HQ Noise Reduction + 30fps ISP, GPU shadow denoiser, sunlight-only dehaze gate, or zero-grain sharpness default missing!")
    check("[v294 ZERO-DEMO-RESURRECTION]" in j01a and "var DEFAULT_POEMS = [];" in j01a and "kc_deleted_poem_ids_v1" in j01a and "[v294 KV-FIRST ZERO-RESURRECTION BACKUP]" in wrk and "_backup" in wrk and "?stale=1" not in wrk and "if (okDel === false)" in j01d, "REGRESSION [v294 #2]: Empty DEFAULT_POEMS, persistent deleted-poem tombstone, Worker KV-first & staleCk purge, or honest deletePoem failure check missing!")

    # 265. v1.0.4 (v295) Zero-Hang 30fps Dual-Surface GPU + Async Start + Lock-Safe Stop + Cold-Boot Tombstone Seal (1 check -> 1279 total!)
    check("[v295 ZERO-STUTTER 30FPS DUAL-SURFACE BUDGET]" in _gl_284 and "[v295 EARLY-BRANCH BOKEH MASK]" in _gl_284 and "[v295 ZERO-REOPEN-RACE SYNC EGL TEARDOWN]" in _gl_284 and "[v295 ZERO-ANR ASYNC RECORDING START]" in _rtmp_284 and "[v295 ZERO-HANG INSTANT STOP]" in _rtmp_284 and "videoCodecLock" in _rtmp_284 and "_bootDelPm" in j01a, "REGRESSION [v295 #1]: Dual-surface 30fps GPU budget, early-branch bokeh skip, sync EGL teardown, async recording start, lock-safe stop, or cold-boot poem tombstone missing!")

    # 266. v1.0.4 (v296) Absolute Zero-Race Seal (Exact _backup Edge Purge + Start-Before-Stop Join + Post-Init Stop Enable + Smooth Denoise Feather — 1 check -> 1280 total!)
    check("[v296 EXACT STALE_BACKUP PURGE & ISOLATE MEM CLEAR]" in wrk and "[v296 ZERO-LEAK ABORT]" in _rtmp_284 and "[v296 START-BEFORE-STOP JOIN]" in _rtmp_284 and "[v296 POST-INIT STOP ENABLE]" in _rtmp_284 and "CopyOnWriteArrayList" in _rtmp_284 and "[v296 SMOOTH-SKIN-FEATHER]" in _gl_284, "REGRESSION [v296 #1]: Exact _backup stale cache purge, start-before-stop join, zero-leak abort, CopyOnWriteArrayList publishers, or smooth skin denoise feather missing!")

    # 267. v1.0.4 (v297) Zero-Deadlock Non-Blocking Drain + Fallback Codec Release + Async Start Catch Seal (1 check -> 1281 total!)
    check("[v297 ZERO-DEADLOCK NON-BLOCKING DRAIN]" in _rtmp_284 and "if (needKfA) onNeedKeyframe(\"mux\");" in _rtmp_284 and "if (needKfV) onNeedKeyframe(\"mux\");" in _rtmp_284 and "catch (Throwable exStart)" in _rtmp_284 and "if (enc != null && enc != videoEncoder)" in _rtmp_284, "REGRESSION [v297 #1]: Zero-deadlock outside-lock onNeedKeyframe, non-blocking drain, fallback encoder cleanup, or async start catch missing!")

    # 268. v1.0.4 (v298) Linearizable Worker KV/Edge Prune + Own-Poem Tombstone + Zero-Byte EOS + Serialized signalEndOfInputStream Seal (1 check -> 1282 total!)
    check("[v298 LINEARIZABLE KV+EDGE SYNC]" in wrk and "[v298 ZERO-BYTE EOS FAST EXIT]" in _rtmp_284 and "MediaCodec vEos = videoEncoder;" in _rtmp_284 and "if (id) kcMarkPoemDeletedLocally(id);" in j01a, "REGRESSION [v298 #1]: Linearizable Worker KV/Edge sync, zero-byte EOS fast exit, serialized signalEndOfInputStream, or own-poem tombstone missing!")

    # 269. v1.0.4 (v299) Per-Resolution 480p-8K Front+Back Camera + EV-Aware Optical Anti-Haze + Clean-Silence Audio + Quota-Safe Play-Store-Live Deferred Deep Linking (3 checks -> 1285 total!)
    check("[v299 PER-RESOLUTION TIER PROFILES]" in _rtmp_284 and "[v299 4-TIER PER-RESOLUTION ISP PROFILE]" in _rtmp_284 and "[v299 HONEST PREVIEW RES BADGE]" in _rtmp_284 and "[v299 PHYSICAL SCENE-BRIGHTNESS SENSOR]" in _rtmp_284 and "enc2kAvc" in _rtmp_284 and "[v299 20:9 FULL-HD FIX & 4-TIER SHADER]" in _gl_284 and "5500000L" in _gl_284 and "uSceneBright" in _gl_284 and "window.KC_REQUIRED_NATIVE_REV = 107;" in idx, "REGRESSION [v299 #1]: Per-resolution 2K/4K/8K front+back camera engine, 4-tier ISP/shader, physical EV sensor, 20:9 fix, Dark-Channel anti-haze, honest res badge, or NativeRev 107 missing!")
    check("[v299 CLEAN-SILENCE PRESETS]" in _mix_284 and "(audioPreset == 1) ? 0.08f : ((audioPreset == 2) ? 0.18f : 0.13f)" in _mix_284, "REGRESSION [v299 #2]: Clean-silence indoor/outdoor/mehfil audio noise-floor preset refinement missing in KavyaBroadcastAudioMixer.java!")
    check("[v299 ZERO-LEGACY-GOOGLE-SHARE]" in read("www/js/00-boot-guards-helpers.js") and "drive|docs|sites" in read("www/js/00-boot-guards-helpers.js") and "[v299 ZERO-QUOTA-LEAK DEEP-LINK META]" in wrk and "[v299 PLAY-STORE-LIVE-BY-DEFAULT + DEFERRED INSTALL REFERRER]" in wrk and 'String((env && env.PLAY_STORE_LIVE) || "1").trim() !== "0"' in wrk and "[v299 GOOGLE PLAY DEFERRED DEEP LINKING]" in read("native-src/play/KavyaPlayUpdateHelper.java") and "com.android.installreferrer:installreferrer:2.2" in read("scripts/prepare-play-aab.py") and "[v299 SHARED DEEP-LINK DISPATCHER]" in read("native-src/android/java/BaseMainActivity.java"), "REGRESSION [v299 #3]: Legacy Google share blocker, zero-quota-leak Worker deep-link meta cache, Play-Store-Live default router, InstallReferrer deferred deep linking, or shared BaseMainActivity dispatcher missing!")

    # 270. v1.0.4 (v300) Zero-Defect Audit Seal (2K validNQ/_nQShort/top-bar + Explicit-Intent-Wins Referrer + 2K Fallback Toast + Exact Bokeh S-curve/Vibrance — 1 check -> 1286 total!)
    check('auto_max: 1, "8k": 1, "4k": 1, "2k": 1, "1440p": 1' in _j02_284 and '"2k": "2K QHD"' in _j02_284 and '["2k","2K"]' in _j02_284 and "[v300 EXPLICIT-INTENT-WINS]" in read("native-src/play/KavyaPlayUpdateHelper.java") and "kcHasExplicitLaunchAction()" in read("native-src/android/java/BaseMainActivity.java") and "if (localRecordOnly && want2k)" in _rtmp_284 and "float bHazeAct =" in _gl_284 and "kavya-chaupal.firebaseapp.com" in read("www/js/00-boot-guards-helpers.js"), "REGRESSION [v300 #1]: 2K validNQ/_nQShort/top-bar, explicit-intent-wins Play referrer, 2K fallback toast, bokeh S-curve/vibrance parity, or firebaseapp legacy blocker missing!")

    if failures:
        print(f"❌ KAVYA CHAUPAL REGRESSION SHIELD FAILED ({len(failures)} violation(s) out of {checks_run} checks):")
        for f in failures:
            print(f"  - {f}")
        return 1

    print(f"✅ KAVYA CHAUPAL REGRESSION SHIELD PASSED ALL {checks_run} INVARIANT & QUALITY CHECKS!")
    return 0


if __name__ == "__main__":
    sys.exit(main())
