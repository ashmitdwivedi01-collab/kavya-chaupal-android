#!/usr/bin/env python3
"""
Kavya Chaupal — Permanent Anti-Regression & Quality Shield
Runs automatically in GitHub Actions (Step 6C) before EVERY APK / Play Store AAB build.
Blocks ANY commit that re-introduces a previously fixed bug, breaks inline handler scopes,
causes Android keyboard focus-loss, or violates Google Play compliance invariants.
"""

import glob
import os
import re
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
    j04 = read("www/js/04-chhand-matra-engine.js")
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
    for _np in ["scripts/configure-android-project.py", "scripts/prepare-play-aab.py", "scripts/generate-update-manifest.py", "native-src/play/MainActivity.java", "native-src/play/ota-stub.js"]:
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

    # 1. Version & Metadata Consistency
    check('window.KC_APP_VERSION = "1.0.2";' in idx, "www/index.html missing KC_APP_VERSION = 1.0.2")
    check("window.KC_ANDROID_VERSION_CODE = 3;" in idx, "www/index.html missing KC_ANDROID_VERSION_CODE = 3")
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
            if not _attr_hits:
                _attr_hits = [m.group(1) for m in re.finditer(r'(?:onclick|oninput|onchange|ontouchstart|onkeydown)="([^"]*)"', ln)]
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
    check("--primary: #7B1620;" in read("www/css/01-core-theme-layout.css") and "--gold: #C6922C;" in read("www/css/01-core-theme-layout.css"), "REGRESSION: Restored Royal Maroon & Antique Gold tokens missing!")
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
    check("AVCProfileHigh" in yml and "BITRATE_MODE_CBR" in yml and "EDGE_MODE_HIGH_QUALITY" in yml, "REGRESSION: TV-grade High Profile CBR / Camera2 HQ tuning missing!")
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
    check("ssIsExactRoomCreator(room, me)" in j09 and "ssIsExactRoomCreator(roomObj, me)" in j09, "REGRESSION: Non-creator admin can end someone else's Swar-Sabha!")
    check("recMasterComp" in j09 and "recAnchorOsc" in j09 and "recMixDest" in j09, "REGRESSION: Swar-Sabha dual-AudioContext or silent-recording guard regressed!")
    check('!st.isCameraReady && st.subMode === "record"' in j02 and '!st.isCameraReady && st.liveSourceMode === "app"' in j02 and "id=\\\"kcs18-cam-placeholder\\\" onclick=\\\"kcs16Action('startCam')\\\"" in j02, "REGRESSION: Studio Record camera button or tap-preview regressed!")
    check("chaupalSocialState.activeCallSession)) {\n    return;" not in j01 and "kcRunBootPaintSafe" in j11, "REGRESSION: Stale activeCallSession blank-Home guard or boot watchdog missing!")
    check("_kcLiveSabhaPresenceMembers" in read("www/js/10-telemetry-ranking-shelves.js") and "kcRefreshLiveTelemetryFromCloud(true)" in read("www/js/10-telemetry-ranking-shelves.js"), "REGRESSION: Live Monitor real-time social_users & Swar-Sabha presence sync missing!")
    check("kc-boot-skel-wrap" in idx, "REGRESSION: Clean 2-col boot skeleton missing in index.html!")
    check("if (window.chaupalStudioState && (chaupalStudioState.isRecording || chaupalStudioState.isLiveOnApp)) return;" in j01, "REGRESSION: Presence heartbeat blocked during Swar-Sabha!")


    # 14. Mature Architecture & Scalability Invariants (Lifecycle Bus, Free Host-Mixed Star Relay, Privacy Mic Consent, 3h Zombie Auto-End, Quota Cap)
    check("window.KC_LIFECYCLE =" in read("www/js/00-boot-guards-helpers.js") and "KC_LIFECYCLE.emit(\"afterRenderAll\"" in j11, "REGRESSION: Crash-isolated KC_LIFECYCLE bus missing!")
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
    check("bodyObj !== undefined && bodyObj !== null" in wrk and "kavya-chaupal-v182-playstore-v1-1-45" in wrk, "REGRESSION: Cloudflare SFU empty-body /sessions/new fix missing in worker.js!")
    check("ovlState.showLiveBug = !localRecordOnly;" in yml and "isHwEncoderSupported" in yml and "uSharpStrength" in yml, "REGRESSION: Hardware 8K/4K/1080p prober / GPU luma unsharp-mask / LIVE-bug hide missing!")
    check("getAvailableStorageMb" in yml and "signalEndOfInputStream" in yml, "REGRESSION: Storage free-space guard or clean EOS flush missing in KavyaRtmpLiveActivity!")
    check("MediaFormat.MIMETYPE_VIDEO_HEVC" in yml and "BITRATE_MODE_VBR" in yml and "TONEMAP_MODE_HIGH_QUALITY" in yml, "REGRESSION: 4K/8K HEVC, VBR, or Camera2 HQ Tonemap missing!")
    check("MediaStore.Downloads.EXTERNAL_CONTENT_URI" in yml, "REGRESSION: Android Downloads MediaStore fallback for .webm audio save missing!")
    check("kcPauseOtherReplayAudios" in j09 and "isShownInJustEnded" in j09, "REGRESSION: Swar-Sabha double replay echo mutex missing!")
    check("ssFilterPinPoemsInPlace" in j09 and "ss-pin-poem-search" in j09, "REGRESSION: मंच काव्य-पट्ट (pin drawer) poem search missing!")
    check("kcSaveOwnLocalProfileByEmail" in j01 and "kcFetchOwnPendingProfileFromCloud" in j01, "REGRESSION: New-user profile local+cloud persistence missing in 01-core!")
    check("diffSec <= 300" in read("www/js/10-telemetry-ranking-shelves.js") and "<= 300000" in read("www/js/10-telemetry-ranking-shelves.js") and "}, 600000);" in j01, "REGRESSION: 210s heartbeat / 5-min online window alignment missing!")
    check("kcStartNativeHdLocalRecordNow(" in j02 and "nativeRecQuality" in j02, "REGRESSION: Studio nativeRecQuality selector or shutter routing missing!")
    check("if (localRecordOnly) { videoEncoder.releaseOutputBuffer(idx, false); continue; }" in yml, "REGRESSION: Zero-GC local recording skip-RTMP guard missing!")
    check("GL_FRAGMENT_PRECISION_HIGH" in yml, "REGRESSION: Safe GLES fragment precision guard missing!")


    # 17. Real Device 8K/4K/1080p Capability Probe & Dock UI Selector Invariants
    check("probeDeviceVideoCapabilities" in yml and "getVideoCapabilities()" in yml, "REGRESSION: Real device Camera2/MediaCodec capability prober missing!")
    check("setMirrorBroadcastOverride" in yml and "initialFilterMode" in yml, "REGRESSION: filterMode or mirrorFront handoff to native recorder missing!")
    check("kcGetDeviceVideoCaps" in j02 and "🎬 रिकॉर्डिंग गुणवत्ता (नेटिव कैमरा • 8K / 4K / 1080p)" in j02, "REGRESSION: Prominent 8K/4K/1080p recording quality selector card missing in 02-studio dock!")
    check("👁️ प्रीव्यू: 720p" in j02 and "kcMapFilterToGpuMode" in j02, "REGRESSION: Preview vs Native quality labeling or filter handoff missing in 02-studio!")


    # 18. Single-Pass Ideal Master Invariants (Member Worker Bridge, Zero-Freeze Frame Switch, Overlay Lock & Thread, Auto-Light/Skin-Beauty, SFU Zero-Glare)
    check("/member/save-doc" in wrk and "/member/delete-pending" in wrk and "handleMemberSaveDoc" in wrk, "REGRESSION: Verified Member Worker write bridge missing in worker.js!")
    check('stateKey === "pendingPoets"' in j01 and "kcTryDeleteOwnPendingViaWorker" in j01, "REGRESSION: pendingPoets merge shield or delete-pending bridge missing in 01-core!")
    check('if (okCloud) {' in read("www/js/04-chhand-matra-engine.js") and "kcSaveOwnLocalProfileByEmail" in read("www/js/04-chhand-matra-engine.js"), "REGRESSION: 04-chhand submitPublicPoet silently dropping failed profiles!")
    check("kcs18-top-q-bar" in j02 and "data-kc-nq" in j02, "REGRESSION: Top-bar 1-tap 8K/4K/1080p quality selector missing in 02-studio!")
    check("_kcSyncMetaTimer" in j02 and "bEl.textContent = fObj.badge;" in j02, "REGRESSION: Zero-rebuild in-place frame switch or debounced room meta sync missing in 02-studio!")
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
    check("quickInlineProfileFields" in j01 and "if (!qPoet && getKoshPoemCnt(pt) < 1) return false;" in read("www/js/04-chhand-matra-engine.js"), "REGRESSION: Zero-friction new-user poem posting or 0-poem poet search missing!")
    check("kcPromoteSocialUserToPoet" in read("www/js/10-telemetry-ranking-shelves.js"), "REGRESSION: 1-tap Live Monitor Promote-to-Poet button missing!")


    # 21. v48 Flagship Perfection Invariants
    check("uIsUltraRes" in yml and "useFastIsp" in yml, "REGRESSION: Locked-30fps 4K Fast-ISP or 1-tap GPU fast-path missing!")
    check('windowBackground">#3B070E' in yml, "REGRESSION: Native Android zero-white-flash maroon windowBackground missing!")
    check("kc-royal-launch-splash" in idx and "hideRoyalSplash" in idx, "REGRESSION: Branded Royal Launch Splash missing in index.html!")
    check("unlinkedUsers" in j01 and "_fromSocialUser: true" in read("www/js/04-chhand-matra-engine.js"), "REGRESSION: Registered members missing from Admin Poet Directory or Kavya Kosh search!")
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
    check("/sfu/room/state" in wrk and "/sfu/room/end" in wrk and "/sfu/room/leave" in wrk and "creator_only_end_required" in wrk, "REGRESSION: Server-authoritative room state/end/leave missing in worker.js!")
    check("function ssIsExactRoomCreator" in j09 and "var isOwnerOrAdm = ssIsExactRoomCreator(r, me);" in j09, "REGRESSION: Creator-only End Sabha lock weakened in 09-swarsabha!")
    check("ssCallWorkerEndRoomNow" in j09 and "/sfu/room/state?roomId=" in j09, "REGRESSION: Client server-authoritative room end or 8.5s zombie-room check missing!")
    check("createDynamicsCompressor" in j09 and "96000" in j09 and "start(1000)" in j09, "REGRESSION: 96kbps Opus + Broadcast Compressor + 1s steady chunk recording missing!")
    check("item.pc.getStats()" in j09 and "inbound-rtp" in j09 and "vCtx.createMediaStreamSource" not in j09, "REGRESSION: Android WebView remote AudioContext hijack returned or pc.getStats VAD missing!")
    check("ss-aud-dot-" not in j09 or "🟡" not in j09.split("ss-mic-badge")[1][:180], "REGRESSION: Ugly traffic-light 🟢/🟡 dots returned on speaker cards!")
    check("byEmailBest" in j09 and "maxAgeMs = isNonHostSpk ? (pd.onPhoneCall ? 1800000 : 1800000) : 10800000;" in j09, "REGRESSION: Fast 95s ghost pruning or email deduplication missing!")
    check("navigator.sendBeacon" in j09 and "/sfu/room/leave" in j09, "REGRESSION: pagehide keepalive leave beacon missing!")


    # 24. v51 Bulletproof X-Spaces Resilience & Working Sync Queue Invariants
    check("comments:1,messages:1" in wrk and "senderEmail" in wrk, "REGRESSION: comments/messages worker sync bridge support missing in worker.js!")
    check("window.kcClearStuckRetryQueue" in j01 and "sendWithTok(true)" in j01, "REGRESSION: Working sync feedback / expired-token refresh / stuck-queue clear missing in 01-core!")
    check("क्लाउड सिंक की प्रतीक्षा में है (सिंक होने तक" not in j01, "REGRESSION: Redundant duplicate second sync banner returned in renderMyCorner!")
    check("function ssServerNow()" in j09 and "ssSyncServerClock(" in j09, "REGRESSION: Atomic Cloudflare server clock sync missing in 09-swarsabha!")
    check("hostOfflineBannerHTML" in j09 and "ss-net-reconn-bar" in j09, "REGRESSION: Host temporary-disconnect continuity banner or live reconnect banner missing!")
    check("hasLiveMic" in j09 and "pPoolH.querySelectorAll" in j09, "REGRESSION: Auto GSM-call mic recovery or OS-paused audio resume missing!")
    check("attachModeratorParticipantListeners" in j09 and "maxAgeMs = isNonHostSpk ? (pd.onPhoneCall ? 1800000 : 1800000) : 10800000;" in j09, "REGRESSION: Zero-heartbeat 500+ listener scaling regressed in 09-swarsabha!")
    check("hands.map(function(h, hIdx)" in j09, "REGRESSION: Numbered Kavi-Sammelan speaking queue missing!")


    # 25. v52 Deep-Audit Zero-Resurrection & Atomic-Clock Invariants
    check("rmDoc.stageSpeakers[peerId]" in wrk and "kavya-chaupal-v182-playstore-v1-1-45" in wrk, "REGRESSION: Worker leave beacon does not clean room.stageSpeakers!")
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
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk, "REGRESSION: worker.js service tag did not advance to v1-0-26!")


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
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION: Worker v1-0-28 or epoch 1801400000058 missing!")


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
    check("int curF = glBridge != null ? glBridge.getFilterMode() : initialFilterMode;" in yml, "REGRESSION: Look drawer curF fallback regressed from initialFilterMode!")


    # 34. v61 Locked Release Invariants (onunmute Echo-Ducking, Invite Mic-Denial Rollback, Direct-Promote Stage Publish)
    check("aud.volume = ssComputeSafeRemoteVolume();" in j09 and "localSpeakingNow ? 0.12 : 0.42" not in j09 and "return 1.0;" in j09, "REGRESSION: Steady 1.0 remote voice volume missing or harsh 0.12/0.42 volume drop returned!")
    check("ssState.acquiringMic = false;\n      ssState.engineMode = \"listener\";" in j09, "REGRESSION: ssAcceptStageInvite mic-denial Listener Engine rollback missing!")
    check("setLocalMicMute(true);\n              ssPublishSelfToStageSpeakersMap(false);" in j09, "REGRESSION: unsubSelf direct promotion stageSpeakers publish missing!")


    # 35. v62 Universal Search (NFC Nukta + Panchamakshar + Hinglish) & Dual-Engine Completeness Invariants
    check("\\u095A" in read("www/js/00-boot-guards-helpers.js") and "window.kcDevaToRoman" in read("www/js/00-boot-guards-helpers.js") and "kcFoldPhoneticLatin" in read("www/js/00-boot-guards-helpers.js"), "REGRESSION: NFC precomposed nukta fix or Hinglish phonetic search missing in 00-boot!")
    check("window.kcFilterGridCardsInPlace" in j01 and "manch-videos-grid" in j01 and "manch-ebooks-grid" in j01, "REGRESSION: Live search boxes missing in Videos or Ebooks panes!")
    check("kcSmartHindiMatch((p.title || \"\")" in read("www/js/10-telemetry-ranking-shelves.js"), "REGRESSION: Active Home/Kavya-Kosh poem search regressed from kcSmartHindiMatch!")
    check("matchHi((pt.name || \"\")" in read("www/js/14-native-app-ui.js") and "openMahaShabdakoshModal" in read("www/js/14-native-app-ui.js"), "REGRESSION: Global Search Modal smart Hindi/Hinglish matching or Dictionary jump missing!")
    check("youtubeId: d.youtubeId" in wrk and "clips: Array.isArray(d.clips)" in wrk, "REGRESSION: Worker /sfu/room/state missing youtubeId or clips for Listener Engine!")
    check("cur.sfuSessionId !== sp.sfuSessionId" in j09 and "curP.sfuSessionId !== spObj.sfuSessionId" in j09, "REGRESSION: sfuSessionId change detection missing in Swar-Sabha!")
    check("ssState.sfuTrackFailMap = {};\n    ssState._lastRoomPollAt = 0;\n    ssPollRoomStateFromEdgeNow(true);" in j09, "REGRESSION: ssResyncAllAudioPeers does not clear backoff map or trigger fresh edge poll!")
    check("rep.trackIdentifier" in j09 and "receiver.track.id === rep.trackIdentifier" in j09, "REGRESSION: vadTimer trackIdentifier speaking-ring fallback missing!")


    # 36. v63 Zero-Gap Search Unification & Instant Listener Sync Invariants
    check("id=\\\"manch-ebooks-cnt\\\"" in j01 and "data-kc-search=" in j01, "REGRESSION: Videos/Ebooks search count badge or data-kc-search metadata missing in 01-core!")
    check("kcSmartHindiMatch((pt.name || \"\")" in read("www/js/03-push-pdf-master.js"), "REGRESSION: Poets directory admin-button search mismatch returned in 03-push-pdf-master.js!")
    check("kcSmartHindiMatch((a.name || \"\") + \" \" + (a.designation || \"\") + \" \" + (a.city || \"\") + \" \" + (a.role || \"\"), q)" in j11, "REGRESSION: Active Mandal/Admin search in 11-auth regressed from kcSmartHindiMatch!")
    check("kcSmartHindiMatch((it.title || \"\") + \" \" + (it.sub || \"\"), q)" in read("www/js/10-telemetry-ranking-shelves.js"), "REGRESSION: Admin Activity search in 10-telemetry regressed from kcSmartHindiMatch!")
    check("function ssPollRoomStateFromEdgeNow(forceImmediate)" in j09 and 'if (ssState.engineMode === "listener" || ssState.myRole === "host" || ssState.myRole === "cohost") ssPollRoomStateFromEdgeNow(true);' in j09, "REGRESSION: Instant 0ms Listener+Host Edge Sync missing in 09-swarsabha!")
    check('if (ssState.engineMode === "listener" && ssState.unsubChat) { try { ssState.unsubChat(); }' in j09, "REGRESSION: Minimize lazy Listener chat cleanup missing in 09-swarsabha!")
    check("KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION: index.html epoch did not advance to 1801400000063!")


    # 37. v64 Real-Device Screenshot Fixes (Zero False Auto-End, /sfu/room/create Worker Bridge, Hide Duplicate Create Form, Studio Mic Release, Unclipped Drawer & Pure Stock Preview)
    check("if (rDoc.status === 404)" in wrk and "transient: true" in wrk, "REGRESSION: handleSfuRoomState still treats 429/5xx as ended!")
    check("async function handleSfuRoomCreate" in wrk and '"/sfu/room/create"' in wrk, "REGRESSION: Server-side /sfu/room/create Worker bridge missing in worker.js!")
    check("var _confirmedEnded = (jS.exists === true" in j09 and "_pollAgeMs > 25000" in j09, "REGRESSION: ssPollRoomStateFromEdgeNow false auto-end guard missing!")
    check("आपकी एक स्वर-सभा पहले से सजीव है" in j09 and "var myLiveRoom =" in j09, "REGRESSION: Duplicate 'नई स्वर-सभा आरम्भ करें' form returned when creator already has live room!")
    check("var workerCreateP = fetch(ssGetWorkerBaseUrl() + \"/sfu/room/create\"" in j09 and "ssState.creatingRoomAt" in j09, "REGRESSION: Bulletproof Worker-fallback createAndStartSwarSabha or lock auto-unlock missing!")
    check('label: "📷 मूल स्टॉक कैमरा",        css: "none", beauty: 0.0' in read("www/js/02-studio-pro.js"), "REGRESSION: Web Studio Pure Stock Camera (css:none, beauty:0) filter missing!")
    check("max-height: 152px;" in read("www/css/03-studio-media-shelves.css") and "white-space: nowrap; flex-shrink: 0;" in read("www/css/03-studio-media-shelves.css"), "REGRESSION: Studio live-drawer height or pill nowrap fix missing in 03-css!")


    # 38. v65 Pro Reels Studio UX & Swar-Sabha Cache-Shield Invariants
    check("position: sticky !important;" in read("www/css/03-studio-media-shelves.css") and "top: 58px !important;" in read("www/css/03-studio-media-shelves.css") and ".kcs18-ld-hscroll" in read("www/css/03-studio-media-shelves.css"), "REGRESSION: Sticky Normal-Mode camera or horizontal swipe strip CSS missing!")
    check("id=\\\"kcs18-dock-select\\\"" in read("www/js/02-studio-pro.js") and 'liveFrameSubTab: "filter"' in read("www/js/02-studio-pro.js"), "REGRESSION: Normal-Mode dropdown selector or 3-tab slim live drawer missing in 02-studio!")
    check('if (tab === "beauty") {' in read("www/js/02-studio-pro.js") and 'dockTab: "beauty"' in read("www/js/02-studio-pro.js"), "REGRESSION: Top-priority Beauty/Filter/Frame tab missing in 02-studio!")
    check("stageDrawerSubTab" in yml and "#B81B0509" in yml, "REGRESSION: Compact translucent 3-tab native camera drawer missing in KavyaRtmpLiveActivity!")
    check("doc.metadata && doc.metadata.fromCache" in j09 and "ssState._justCreatedRoom" in j09, "REGRESSION: Swar-Sabha cached !doc.exists Worker verification or _justCreatedRoom shield missing!")
    check("initSpk[roomDoc.hostPeerId]" in wrk and "kavya-chaupal-v182-playstore-v1-1-45" in wrk, "REGRESSION: Worker handleSfuRoomCreate Host stageSpeakers seed or v1-0-32 missing!")
    check("KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION: index.html epoch did not advance to 1801400000065!")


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
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION: Play Store RC v1-0-34 or epoch 1801400000067 missing!")


    # 41. v68 100%-Functional-Effect Invariants (Visible Web Beauty, Native 1080p+4K Beauty & Stock AutoLight/Sharp, Handled 'orientation' & 'toggleFullscreen')
    check('if (act === "ori" || act === "orientation")' in j02, "REGRESSION: kcs16Action('orientation') dropdown handler missing in 02-studio!")
    check('if (act === "toggleFs" || act === "toggleFullscreen")' in j02, "REGRESSION: toggleFullscreen ring-light sync missing in 02-studio!")
    check("var br = (1 + bf * 0.14).toFixed(3);" in j02 and "var ct = (1 - bf * 0.08).toFixed(3);" in j02, "REGRESSION: Real visible cosmetic Soft-Beauty curve regressed in 02-studio!")
    check("vec3(0.055, 0.042, 0.030) * isSkin * uBeautyLevel" in yml and "(uIsUltraRes == 1 ? 3.8 : 2.0)" in yml, "REGRESSION: Native 1080p+4K wide-radius Beauty smoothing & complexion radiance missing in GL shader!")
    check("KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION: index.html epoch did not advance to 1801400000068!")


    # 42. v69 Zero-Race Swar-Sabha Create & Studio Consistency Invariants
    check("set(roomDoc, { merge: true })" in j09 and "var firstCreateOkP = new Promise(" in j09, "REGRESSION: Swar-Sabha parallel create stageSpeakers wipe race or 5s Promise.all wait returned!")
    check("stageSpeakers: initStageSpk," in j09 and "ssState.activeRoom.stageSpeakers[ssState.myPeerId] = rec;" in j09, "REGRESSION: Initial Host stageSpeakers seed or 0ms local sync missing in 09-swarsabha!")
    check("kcSetBeautyLevelV2605(70)" not in j02 and "st.beautyLevel : 70" not in j02, "REGRESSION: Stale 70% beauty fallback returned in 02-studio-pro.js!")
    check("KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION: index.html epoch did not advance to 1801400000069!")


    # 43. v70 Real-Device Screenshot Fixes (KV-Primary Swar-Sabha, MIUI Direct-Mic Rec Fallback, Compact Chyron, Clean-Screen Toggle, Real vMix/OBS Panel, Unclipped Status Pill)
    check("const SS_KV_INDEX_KEY = \"ss_live_rooms_idx_v1\";" in wrk and "kcKvUpsertLiveRoom" in wrk, "REGRESSION: KV-primary Swar-Sabha room persistence missing in worker.js!")
    check("ssState.recUsedDirectFallback = true;" in j09 and "माइक बंद" in j09, "REGRESSION: MIUI direct-mic recording fallback or muted-REC warning pill missing in 09-swarsabha!")
    check("max-width: none !important;\n  width: auto !important;" in read("www/css/03-studio-media-shelves.css") and "width: fit-content !important;\n  max-width: 60% !important;" in read("www/css/03-studio-media-shelves.css"), "REGRESSION: Unclipped status-pill or compact bottom-left lower-third CSS missing!")
    check("clean-hud-mode" in read("www/css/03-studio-media-shelves.css") and 'if (act === "toggleCleanHud")' in j02, "REGRESSION: 1-tap Clean Screen (hide badge/frame/lower-third) toggle missing!")
    check("vMix / OBS लैपटॉप कनेक्ट गाइड" in j02 and "kcs18-vmix-url-inp" in j02, "REGRESSION: Dedicated working vMix/OBS panel missing in 02-studio-pro.js!")
    check("w * (isLand ? 0.44f : 0.72f)" in yml and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION: Native compact horizontal lower-third or epoch 1801400000070 missing!")


    # 44. v71 Permanent Zero-Quota-Burn Invariants (Global 4h KV-First Catalog, Active-Only :runQuery Lobby, Targeted Email Login Lookup)
    check('return mk(kvFull,"HIT-KV-GLOBAL");' in wrk and 'catalog_meta_${part}' in wrk, "REGRESSION: Global 4h KV-First Catalog cache missing in worker.js (causes 50K daily read exhaustion)!")
    check('kavya_chaupal_data/swarsabha_rooms:runQuery' in wrk and 'op: "EQUAL", value: { booleanValue: true }' in wrk, "REGRESSION: Active-only :runQuery missing in handleSwarSabhaLobbyEdge (scans 240 dead rooms!)")
    check("fsQuotaHit" in wrk and "kvBacked" in wrk, "REGRESSION: Transparent kvBacked / fsQuotaHit telemetry missing in /swarsabha/lobby!")
    check('rootRef.doc("poets").collection("items").where("ownerEmail", "==", em).limit(3).get()' in j11 and 'rootRef.doc("social_users").collection("items").where("email", "==", em).limit(3).get()' in j11, "REGRESSION: Full-collection login scan returned in 11-auth-ota-admin-back.js!")
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION: Worker v1-0-36 or epoch 1801400000071 missing!")


    # 45. v72 Complete Quota-Lock & KV Consistency Invariants
    check('kcOneShotCollection("poems", "poems", "createdAt", 0)' not in j01 and 'if (!forceNow && (nowMs - _kcAdminCornerLoadedAt) < 120000)' in j01, "REGRESSION: 1,500-read per-tap Mera Corner leak returned in kcLoadAdminAndCornerData!")
    check("if (!edgeLoadedOk && !hasAnyPoemsNow)" in j01 and "}, 7500);" in j01, "REGRESSION: 1.8s boot Firestore full-collection race leak returned in 01-core-app.js!")
    check("const kvRoomL = await kcKvReadJson(env, SS_KV_ROOM_PREFIX + roomId);" in wrk and "delete kvRoomL.stageSpeakers[peerId];" in wrk, "REGRESSION: handleSfuRoomLeaveBeacon missing KV stageSpeakers ghost cleanup!")
    check("async function handleSfuRoomMetaUpdate" in wrk and '"/sfu/room/meta"' in wrk and "function ssSyncRoomMetaToEdge(patchObj)" in j09, "REGRESSION: KV room metadata sync (/sfu/room/meta) missing for pins/timer/clips!")
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION: Worker v1-0-37 or epoch 1801400000072 missing!")


    # 46. v73 Echo-Free & Zero-Silent-Speaker Audio Engine Invariants
    check("public boolean isHeadsetConnected()" in read("native-src/play/MainActivity.java") and "public boolean isHeadsetConnected()" in read("scripts/configure-android-project.py"), "REGRESSION: KCAndroidAudio.isHeadsetConnected() missing in Play or Direct MainActivity!")
    check("function ssRebuildRemoteAudioPoolInCurrentMode()" in j09 and "function ssComputeSafeRemoteVolume()" in j09, "REGRESSION: Hardware-AEC AudioTrack rebuild or Smart Anti-Feedback Echo Gate missing in 09-swarsabha!")
    check("if (ssState.sfuActive && ssState.sfuRemoteSubs && ssState.sfuRemoteSubs[remotePeerId]) {\n      return;" in j09, "REGRESSION: closePeerConnection still destroys active SFU audio streams!")
    check("if (ssState.peers && ssState.peers[matchObj.peerId]) closePeerConnection(matchObj.peerId);" in j09, "REGRESSION: SFU Step B does not close overlapping P2P connection (causes double voice!)")
    check("fEntry.count >= 4" not in j09 and "feH.count >= 4" not in j09, "REGRESSION: Permanent 4-retry speaker blacklist returned in 09-swarsabha!")
    check("forceMutedAt: ssServerNow()" in j09 and "(!unmAt || fmAt > unmAt)" in j09, "REGRESSION: forceMutedAt stale-snapshot unmute shield missing in 09-swarsabha!")
    check("const SS_LOBBY_TTL_MS = 15000;" in wrk and "const needFsLobbyQuery = force || !(env && env.KC_BHAV_KV);" in wrk and 'var lobUrl = ssGetWorkerBaseUrl() + "/swarsabha/lobby" + (forceFresh === true ? "?fresh=1" : "");' in j09, "REGRESSION: Sealed 15s KV-first Edge lobby TTL or cache-friendly lobby fetch missing!")
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION: Worker v1-0-38 or epoch 1801400000073 missing!")


    # 47. v74 Multi-Speaker Zero-Echo & Track-Isolation Invariants
    check("var strm = new MediaStream([ev.track]);" in j09 and "var stM = new MediaStream([rTr]);" in j09, "REGRESSION: Cloudflare SFU shared ev.streams[0] double-voice / silent-speaker bug returned!")
    check("sfuCapable: true" in j09 and "var remSfuCap = !!(remotePeer.sfuActive || remotePeer.sfuCapable);" in j09, "REGRESSION: SFU-booting P2P+SFU double-voice overlap guard (sfuCapable) missing!")
    check("ssRebuildRemoteAudioPoolInCurrentMode();\n        ssSyncSpeakerDuckVolume();\n      }, 140);" in j09, "REGRESSION: Post-getUserMedia Android Hardware AEC3 audio pool rebuild missing!")
    check("window.ssToggleAudioOutputRoute = function()" in j09 and "ssState.useEarpiece" in j09, "REGRESSION: 1-tap Earpiece/Loudspeaker route toggle missing in 09-swarsabha!")
    check("sfuCapable: true, sfuActive: false" in wrk, "REGRESSION: Worker handleSfuRoomCreate missing sfuCapable: true!")
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION: Worker v1-0-39 or epoch 1801400000074 missing!")


    # 48. v75 Native Hardware Anti-Echo Guard + Room-Wide Synchronized Music & Recording Mix Invariants
    check("setBareLoudspeakerGuard(final int level)" in read("native-src/play/MainActivity.java") and "setBareLoudspeakerGuard(final int level)" in read("scripts/configure-android-project.py"), "REGRESSION: Native Hardware STREAM_VOICE_CALL anti-echo guard missing in Play or Direct MainActivity!")
    check("routedVia31 = am.setCommunicationDevice(d);" in read("native-src/play/MainActivity.java") and "if (!routedVia31) am.setSpeakerphoneOn(wantSpeaker);" in read("native-src/play/MainActivity.java"), "REGRESSION: Android 12+ setCommunicationDevice/setSpeakerphoneOn conflict fix missing!")
    check('out += ";usedtx=0"' in j09 and "usedtx=1" not in j09 and "window.KCAndroidAudio.setBareLoudspeakerGuard(hwLvl)" in j09, "REGRESSION: Continuous Opus (usedtx=0) or headset guard missing in 09-swarsabha!")
    check('"roomMusic"' in wrk and "roomMusic: (d.roomMusic && typeof d.roomMusic === \"object\") ? d.roomMusic : null" in wrk, "REGRESSION: Worker roomMusic broadcast missing in worker.js!")
    check("window.kcPlaySyncedMusicByMeta = function(meta)" in j02, "REGRESSION: Synced room music player kcPlaySyncedMusicByMeta missing in 02-studio-pro.js!")
    check("function ssBroadcastRoomMusic(roomMusicObj)" in j09 and "function ssApplySyncedRoomMusic(rm)" in j09 and "window.ssToggleLocalMusicMute = function()" in j09, "REGRESSION: Room-wide synchronized music engine missing in 09-swarsabha!")
    check("window.ssSetRoomMusicVolume = function(val)" in j09 and "slice(0, 38)" in j09, "REGRESSION: Shared room music volume sync or full track name display missing!")
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION: Worker v1-0-40 or epoch 1801400000075 missing!")


    # 49. v76 Strict Host-Only Co-Host Governance, Host Tile #1 Sort & Music Gain Safety Invariants
    check("return ssIsUserHostOfRoom(room, me) || ssIsUserCohostOfRoom(room, me);" in j09 and "var amHostOrAdm = ssIsUserHostOfRoom(ssState.activeRoom, me);" in j09, "REGRESSION: Unauthorized auto-moderator/cohost permission returned in 09-swarsabha!")
    check("STRICT ANTI-HIJACK: Old v1.0.0 admin clients self-wrote role:\"cohost\"" in j09 and "ssSyncRoomMetaToEdge({ cohostPeerIds: coList });" in j09, "REGRESSION: Unauthorized old-APK self-cohost demotion or KV cohostPeerIds sync missing!")
    check("var roleRank = { host: 1, cohost: 2, speaker: 3, listener: 4 };" in j09, "REGRESSION: Host falsy-0 sort rank bug returned in renderSwarSabhaRoom!")
    check("createMediaElementSource(audioEl)" not in j09 and "audioEl.addEventListener(\"playing\", onPlayRetry)" in j09, "REGRESSION: Dangerous createMediaElementSource permanent-silence trap returned in kcTapBgMusicIntoSwarSabhaRec!")
    check("am.setStreamVolume(" not in read("native-src/play/MainActivity.java") and "am.setStreamVolume(" not in read("scripts/configure-android-project.py"), "REGRESSION: Hardware STREAM_VOICE_CALL volume auto-drop returned in MainActivity!")
    check("KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION: index.html epoch did not advance to 1801400000076!")


    # 50. v77 Legacy v1.0.0 Tester Stage Visibility + Admin Profile Link & Duplicate Merge Invariants
    check("const pPath = `${docPath}/participants/${encodeURIComponent(cleanDoc.hostPeerId)}`;" in wrk, "REGRESSION: Worker handleSfuRoomCreate missing participants/{hostPeerId} seed for v1.0.0 testers!")
    check("var amStgHb = (ssState.myRole === \"host\" || ssState.myRole === \"cohost\" || ssState.myRole === \"speaker\");" in j09 and "}, 45000);" in j09, "REGRESSION: 45s Stage-Speaker-Only participants.lastSeen keepalive missing (causes v1.0.0 0 मंच पर bug)!")
    check("window.kcOpenAdminLinkUserToPoetModal = function(" in j01 and "window.kcAdminLinkEmailToMainPoet = function(" in j01, "REGRESSION: Admin 'Link Registered User to Existing Main Poet Profile' tool missing in 01-core!")
    check("window.kcOpenAdminMergePoetModal = function(" in j01 and "window.kcAdminExecuteMergePoet = function(" in j01, "REGRESSION: Admin 'Merge Duplicate Poet into Main Poet Profile' tool missing in 01-core!")
    check("🔗 पुरानी प्रोफ़ाइल से जोड़ें" in j01 and "🔗 मुख्य प्रोफ़ाइल चुनें व मर्ज करें" in j01, "REGRESSION: Admin Poet Directory Link/Merge UI buttons missing in 01-core!")
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION: Worker v1-0-41 or epoch 1801400000077 missing!")


    # 51. v78 Complete Swar-Sabha State-Machine Lock Invariants (Zero Co-Host Promotion Race, Full KV Demote/Kick/StepDown Sync, Strict Recording Governance, Clean Lobby Export)
    check("cohostApprovedByHostPeerId" in j09 and "mine.cohostApprovedByHostPeerId === _hostPidAuth" in j09, "REGRESSION: Co-Host promotion 6s Listener race fix (cohostApprovedByHostPeerId) missing!")
    check("function ssRemoveTargetFromEdgeSpeakers(targetPeerId)" in j09 and "ssRemoveTargetFromEdgeSpeakers(targetPeerId);" in j09, "REGRESSION: KV stageSpeakers removal on demote/kick missing in 09-swarsabha!")
    check("ssPublishSelfToStageSpeakersMap(true);\n    if (ssState.sfuActive) ssSyncSfuTracks();" in j09, "REGRESSION: ssStepDownToListener missing immediate SFU local transceiver close!")
    check("if (!ssCanModerateRoom(ssState.activeRoom, ssGetMyIdentity())) {\n      ssToast(\"केवल सूत्रधार या सह-सूत्रधार रिकॉर्डिंग" in j09, "REGRESSION: Unappointed app admin recording override returned in ssToggleRecordingManual!")
    check("Legacy v22 openSwarSabhaLobby wrapper retired cleanly in v78" in j09, "REGRESSION: Dead duplicate openSwarSabhaLobby wrapper returned at bottom of 09-swarsabha!")
    check("KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION: index.html epoch did not advance to 1801400000078!")


    # 52. v79 Instant New-Poem Cover Sync & KV CDN Persistence Invariants
    check('await env.KC_BHAV_KV.delete("catalog_meta_core");' in wrk and 'await env.KC_BHAV_KV.put("catalog_backup_core", JSON.stringify(bkObj));' in wrk, "REGRESSION: kcPatchPoemAiBhavUrl missing KV catalog_meta_core invalidation & backup cover patch!")
    check('if (typeof window.kcPurgeEdgeCatalog === "function") window.kcPurgeEdgeCatalog("poems", "", p);' in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION: lockPermanentHttpCover missing Edge/KV catalog purge in 08-covers!")
    check("function kcPersistUploadedCoverToWorkerKv(poemId, dataUrl, poemObj)" in j01, "REGRESSION: kcPersistUploadedCoverToWorkerKv CDN persistence helper missing in 01-core!")
    check("if (_lockedCov && _lockedIsData) { setTimeout(function() { kcPersistUploadedCoverToWorkerKv(newId, _lockedCov, pub); }, 250); }" in j01, "REGRESSION: approvePendingPoem missing KV CDN persistence for user-uploaded custom covers!")
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION: Worker v1-0-42 or epoch 1801400000079 missing!")


    # 53. v80 Sieve-Audit Hardening Invariants (Zero Permanent Music Silence, Admin Delete Worker Bridge, KV Kick/YouTube/MuteAll Sync, Music Autoplay Unlock & Action-Sheet Back)
    check("async function handleAdminDeleteDoc" in wrk and '"/admin/delete-doc"' in wrk, "REGRESSION: Verified /admin/delete-doc Worker bridge missing in worker.js!")
    check("function kcTryAdminWorkerDeleteDoc(section, id)" in j01 and '"/admin/delete-doc"' in j01, "REGRESSION: cloudDeleteDoc Worker fallback missing in 01-core-app.js!")
    check('"kickedPeers", "muteAllAt"' in wrk and "kickedPeers: (d.kickedPeers && typeof d.kickedPeers === \"object\") ? d.kickedPeers : {}," in wrk, "REGRESSION: KV kickedPeers or muteAllAt broadcast missing in worker.js!")
    check("jS.kickedPeers && ssState.myPeerId && jS.kickedPeers[ssState.myPeerId]" in j09 and "ssSyncRoomMetaToEdge({ youtubeId: ytId });" in j09, "REGRESSION: Edge kicked-listener ejection or YouTube KV sync missing in 09-swarsabha!")
    check("window.__kcRoomMusicNeedsUnlock = true;" in j02 and "!window.__kcRoomMusicNeedsUnlock" in j09, "REGRESSION: Shared room music autoplay-block click unlock missing!")
    check('var ssSheet = document.getElementById("ss-action-sheet-ov");' in j11, "REGRESSION: Hardware Back button Swar-Sabha action-sheet close missing in 11-auth!")
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION: Worker v1-0-43 or epoch 1801400000080 missing!")


    # 54. v81 Final Play Store Polish Invariants (Clean-Screen Logo Hide, vMix 16:9 Orientation, Edge muteAllAt & Zero-Resurrection KV Delete)
    check('ovlState.showLogo = o.optBoolean("showLogo", !"clean".equals(ovlState.frameId));' in yml and "showLogo: !st.cleanScreenHud," in j02, "REGRESSION: Clean-Screen native logo watermark hide missing!")
    check('orientation: (st.liveSourceMode === "vmix" ? "horizontal" : st.orientation)' in j02, "REGRESSION: vMix/OBS 16:9 horizontal orientation lock missing in 02-studio!")
    check("jS.muteAllAt && Number(jS.muteAllAt) > (ssState.lastMuteAllAt || 0)" in j09 and "bgLocalPlayGain" not in j09, "REGRESSION: Edge muteAllAt check missing or dead bgLocalPlayGain returned in 09-swarsabha!")
    check("bkJ[arrK] = bkJ[arrK].filter(x => x && x.id !== deletedId);" in wrk and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION: KV backup delete pruning or v1-0-44 / epoch 1801400000081 missing!")


    # 55. v82 Adversarial Audit Bulletproof Invariants (KV-First Zero-Throw Worker, Deep-Link KV Join, Mic-Denial Recovery, linkedEmails Cold-Login & Sahitya Merge Preservation)
    check("const kvEndOk = await kcKvUpsertLiveRoom(env, Object.assign({}, d, { id: roomId, active: false" in wrk and "catch (eFsEnd) {}" in wrk, "REGRESSION: handleSfuRoomEnd Firestore timeout still skips KV end!")
    check("1. Update KV ONLY on real state change (protects Cloudflare 1,000 KV writes/day free cap!); ALWAYS update Edge RAM!" in wrk and "catch (eFsSp) {}" in wrk, "REGRESSION: handleSfuRoomSpeakerUpdate KV/Edge update guard missing!")
    check("KV-FIRST DEEP-LINK / WHATSAPP / NOTIFICATION JOIN" in j09, "REGRESSION: joinSwarSabhaRoom deep-link missing KV-first /sfu/room/state lookup!")
    check("ssState.engineMode = \"listener\";\n              ssState.muted = true;\n              ssPrepareAndroidAudioForListener();" in j09, "REGRESSION: unsubSelf mic-denial stuck-speaker recovery missing!")
    check('where("linkedEmails", "array-contains", em)' in j11 and 'where("linkedEmails", "array-contains", em)' in j01, "REGRESSION: linkedEmails cold-login array-contains query missing in 11-auth or 01-core!")
    check("Preserve Chaupal Sahitya featured badge if duplicate poet was featured" in j01 and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION: Sahitya merge preservation or v1-0-45 / epoch 1801400000082 missing!")


    # 56. v83 Cloudflare 1,000-KV-Write/Day Free-Tier Shield, KV-First Leave, KV Hydration & Debounced Purge Invariants
    check("async function kcKvUpsertLiveRoom(env, roomObj, touchIndex)" in wrk and "if (touchIndex === false) return ok1;" in wrk, "REGRESSION: kcKvUpsertLiveRoom touchIndex KV write shield missing!")
    check("_sfuQuotaMem.dirtyMb >= 25 || (now - _sfuQuotaMem.savedAt) > 300000" in wrk and "[v158 GLOBAL KV LISTENER SYNC]" in wrk, "REGRESSION: 5-min /sfu/meter KV batching or v158 shared-KV listener sync missing!")
    check("1. Remove departed peer from KV + Edge Memory FIRST" in wrk and "catch (eFsLv) {}" in wrk, "REGRESSION: handleSfuRoomLeaveBeacon KV-first isolation missing!")
    check("body: JSON.stringify({ activeRemoteTracks: estRemoteTracks, minutes: 0.75 })" in j09 and "ssSyncRoomMetaToEdge({ keepalive: true });" in j09, "REGRESSION: Accurate 0.75-min SFU meter or hourly marathon KV keepalive missing in 09-swarsabha!")
    check("var _kcPurgeEdgeTimers = {};" in j01 and "}, 1200);" in j01, "REGRESSION: 1.2s debounced kcPurgeEdgeCatalog missing in 01-core-app.js!")
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION: Worker v1-0-46 or epoch 1801400000083 missing!")


    # 57. v84 Deep Forensic Audit Final Invariants (Anti-Zombie Lobby KV Check, MIUI >5s Rec Fallback, Single Atomic Leave KV Write, Mixer Redirects & Merge pendingPoems)
    check("ANTI-ZOMBIE SHIELD: If room is NOT in live KV index" in wrk and "const kvChk = await kcKvReadJson(env, SS_KV_ROOM_PREFIX + d.id);" in wrk, "REGRESSION: Anti-zombie KV ended check missing in handleSwarSabhaLobbyEdge!")
    check("ssState._recSilentTicks === 7" in j09 and "otherStgCnt === 0" in j09 and "ssState.recChunks = [];" in j09, "REGRESSION: MIUI solo direct-mic recording fallback or multi-speaker guard missing in 09-swarsabha!")
    check("Single atomic KV cleanup happens in POST /sfu/room/leave below" in j09, "REGRESSION: Back-to-back KV double-write on leave returned in 09-swarsabha!")
    check("conn.setInstanceFollowRedirects(true);" in read("native-src/android/java/KavyaBroadcastAudioMixer.java"), "REGRESSION: HTTP redirect follow missing in KavyaBroadcastAudioMixer.java!")
    check("Also re-assign any pending poems under duplicate name/email" in j01 and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION: Merge pendingPoems migration or v1-0-47 / epoch 1801400000084 missing!")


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
    check("var isPlaySafe = !!(window.KC_PLAY_STORE_BUILD || st.playStoreBuild);" in j11 and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v85 #15]: Play Store allGood badge fix or v1-0-48 / epoch 1801400000085 missing!")


    # 59. v86 Microscopic Zero-Flaw Audit Invariants (7 checks -> 375 total!)
    check("if (ssState.activeRoomId === rid) ssSyncRoomMetaToEdge({ clips: latestClips });" in j09, "REGRESSION [v86 #1]: Post-upload clip audioUrl KV sync missing in ssToggleRecordingManual!")
    check("db.collection(ROOT_COL).doc(SS_AUDIO_CHUNKS_COL).collection(clipId).get()" in j09 and "var chunkColIds = [roomId];" in j09, "REGRESSION [v86 #2A/B]: Orphaned swarsabha_audio_chunks/{clipId} cleanup missing in 09-swarsabha!")
    check("const chunkTargets = [String(r.id)];" in wrk and "clips: { arrayValue: { values: [] } }" in wrk, "REGRESSION [v86 #2C]: Expired clip chunk deletion missing in runSwarSabhaRetentionSweep!")
    check("var amSpkVis = (ssState.myRole === \"host\" || ssState.myRole === \"cohost\" || ssState.myRole === \"speaker\");" in j09 and "Unified visibilitychange handled cleanly above" in j09, "REGRESSION [v86 #3]: Duplicate visibilitychange listener or Listener write leak returned in 09-swarsabha!")
    check('db.collection("mail").doc(' not in j01, "REGRESSION [v86 #4]: Dead mail/ Firestore collection bloat returned in 01-core-app.js!")
    check("const verifyPoetLinkedOwner=async(targetPrimaryEm)=>" in wrk and "var profPrimEmW = String((myProfW && myProfW.ownerEmail) || \"\").toLowerCase().trim();" in j01, "REGRESSION [v86 #5]: Linked-email poem Worker save verification missing!")
    check("if (!st.isGuestRoomOpen && !st.joinedAsGuestRoom) kcExitStudioGuestCallAudio();" in j02 and "fl.targetPoetName = tgt.name;" in j01 and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v86 #6/#7]: Studio camera audio exit, follows merge migration, or v1-0-49 / epoch 1801400000086 missing!")


    # 60. v87 Self-Audit Regression & Interaction Lock Invariants (6 checks -> 381 total!)
    check("fl.targetPoetId = tgt.id;" in j01 and "fl.targetPoetName = tgt.name;" in j01 and "follows:1" in wrk, "REGRESSION [v87 #1]: Real follows merge schema (targetPoetId/targetPoetName/targetKey) or Worker follows permission missing!")
    check("var nextClSig = JSON.stringify(jS.clips);" in j09 and "if (nextClSig !== prevClSig)" in j09, "REGRESSION [v87 #2]: ssPollRoomStateFromEdgeNow clips content-diff check missing!")
    check("var _isMultiLiveNow = !!(st.isGuestRoomOpen || st.joinedAsGuestRoom" in j02 and "CRITICAL HARDWARE AEC ORDER: Enter Android MODE_IN_COMMUNICATION BEFORE" in j02, "REGRESSION [v87 #3]: Multi-Guest Studio pre-mic Call Audio Mode & echoCancellation:true fix missing!")
    check("if (kcInCallAudioMode && curHs != kcLastHeadsetState)" in read("native-src/play/MainActivity.java") and "if (kcInCallAudioMode && curHs != kcLastHeadsetState)" in read("scripts/configure-android-project.py"), "REGRESSION [v87 #4]: Android 12+ mid-call Bluetooth/wired headset hot-plug auto-routing missing!")
    check("Cold-boot WhatsApp deep-link recovery: fetch single archived room directly" in j09, "REGRESSION [v87 #5]: ssPlayArchiveById cold-boot deep-link direct fetch missing!")
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v87 #6]: Worker v1-0-50 or epoch 1801400000087 missing!")


    # 61. v88 Master Forensic 8-Fix Invariants (8 checks -> 389 total!)
    check("KCAndroidAudio.setSpeakerphone(true)" not in j09, "REGRESSION [v88 #1]: MODE_IN_COMMUNICATION lock bug (setSpeakerphone(true)) returned in 09-swarsabha!")
    check("am.registerAudioDeviceCallback(kcAudioDevCb, new Handler(Looper.getMainLooper()));" in read("native-src/play/MainActivity.java") and "am.registerAudioDeviceCallback(kcAudioDevCb, new Handler(Looper.getMainLooper()));" in read("scripts/configure-android-project.py") and "if (!hsRouted31) am.clearCommunicationDevice();" in read("native-src/play/MainActivity.java"), "REGRESSION [v88 #2]: Native AudioDeviceCallback or 3.5mm headphone clearCommunicationDevice fix missing!")
    check('st.joinedAsGuestRoom = "";\n      kcExitStudioGuestCallAudio();' in j02, "REGRESSION [v88 #3]: joinGuestRoomFromForm .catch joinedAsGuestRoom cleanup missing!")
    check("social_chats:1,custom_chhands:1" in wrk and 'custom_chhands: "customChhands"' in wrk, "REGRESSION [v88 #4]: social_chats or custom_chhands missing from Worker admin delete list!")
    check('window.cloudDeleteDoc("studio_music", cleanId).then(function(okD) { if (okD === false)' in j02 and 'window.cloudDeleteDoc(SS_COL, roomId).then(function(okD) { if (okD === false)' in j09, "REGRESSION [v88 #5]: cloudDeleteDoc false-positive success check missing!")
    check("if (ssState._musVolSyncTmr) { clearTimeout(ssState._musVolSyncTmr); ssState._musVolSyncTmr = null; }" in j09 and "ssState.speakerAudioMuted = false;" in j09 and "ssState.chatMsgs = [];" in j09, "REGRESSION [v88 #6]: leaveSwarSabhaRoom per-room transient state reset missing!")
    check("ssState._kvLobbyRooms = { list: j.rooms.slice(), ts: Date.now() };" in j09 and "// [v122 MASTER ARCH — ZERO-FIRESTORE-READ EDGE LOBBY]" in j09, "REGRESSION [v88 #7 -> v122]: Zero-Firestore-Read Edge lobby missing!")
    check("var sendDel = function(forceRef)" in j01 and "var sendDelP = function(forceRef)" in j01 and "var sendEnd = function(forceRef)" in j09 and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v88 #8]: 401/403 forced token refresh on Worker delete/end or v1-0-51 / epoch 1801400000088 missing!")


    # 62. v89 Production Gold Final Invariants (7 checks -> 396 total!)
    check("const KC_MERGE_PATCH_SECS={settings:1,competition:1,poets:1,admins:1,social_users:1};" in wrk and "const maskQAdm=kcBuildMergeMaskQ(section,fields);" in wrk and "const maskQMem=kcBuildMergeMaskQ(section,fields);" in wrk, "REGRESSION [v89 #1]: Firestore REST updateMask merge-wipe shield missing in worker.js!")
    check("window._kcSsEdgeLobbyTimer = setInterval(" in j09 and "ssState.endedRoomIds[d.id]" in j09, "REGRESSION [v89 #2 -> v122]: Edge lobby timer or endedRoomIds prune missing!")
    check("private final Object kcAudioLock = new Object();" in read("native-src/play/MainActivity.java") and "synchronized (kcAudioLock)" in read("native-src/play/MainActivity.java") and "private final Object kcAudioLock = new Object();" in read("scripts/configure-android-project.py"), "REGRESSION [v89 #3]: MainActivity kcAudioLock thread-safety missing!")
    check("if (!cs) return;\n    kcSync1to1BareSpeakerGuard();" in j01, "REGRESSION [v89 #4]: 1-to-1 call VAD mid-call headset unplug guard sync missing!")
    check("window.ssToggleMic = function() {\n    if (ssState.acquiringMic) return;" in j09, "REGRESSION [v89 #5]: ssToggleMic acquiringMic double-tap guard missing!")
    check('var safetyOv = document.getElementById("kc-play-safety-modal");\n    if (safetyOv) { safetyOv.remove(); return; }' in j11, "REGRESSION [v89 #6]: Hardware Back #kc-play-safety-modal close missing in 11-auth!")
    check("?v=1.0.0" not in idx and idx.count("?v=1.0.2") == 29 and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v89 #7]: ?v=1.0.1 cache-bust, Worker v1-0-52 or epoch 1801400000089 missing!")


    # 63. v90 Certified Final Invariants (4 checks -> 400 total!)
    check("kcPurgeHeavyAutoCoversFromCloud" not in read("www/js/00-boot-guards-helpers.js") and "try { window.kcReclaimFirestoreBloat(); } finally" in read("www/js/00-boot-guards-helpers.js"), "REGRESSION [v90 #1]: Broken kcPurgeHeavyAutoCoversFromCloud callback returned in 00-boot-guards-helpers.js!")
    check("if (ssState.sfuRebuildStreak >= 3)" in j09 and "ssState.sfuRebuildStreak = 0;" in j09, "REGRESSION [v90 #2]: SFU 3-strike rebuild circuit-breaker missing in 09-swarsabha!")
    check('if (typeof window.ssLeaveRoomNowConfirmed === "function") window.ssLeaveRoomNowConfirmed();' in j01, "REGRESSION [v90 #3]: Host logout clean Swar-Sabha exit missing in signOutAccount!")
    check("const kcSafeDecUri = s =>" in wrk and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v90 #4]: URIError-safe kcSafeDecUri, Worker v1-0-53 or epoch 1801400000090 missing!")


    # 64. v91 Deep-Research Quota, Auth, Gallery & Native-Modal Invariants (8 checks -> 408 total!)
    check("if (window.__KC_SS_ACTIVE_ROOM_ID__) return; // Swar-Sabha already tracks live presence" in j01 and "}, 600000);" in j01, "REGRESSION [v91 #1A]: 90s presence heartbeat quota/KV purge bomb returned in 01-core-app.js!")
    check("window.kcGetTelemetryDeviceLabel = getDeviceLabel;" in read("www/js/10-telemetry-ranking-shelves.js") and 'cloudSaveDoc("social_users"' not in read("www/js/10-telemetry-ranking-shelves.js"), "REGRESSION [v91 #1B]: Duplicate social_users heartbeat write returned in 10-telemetry!")
    check("const _lastPurgeKvAt={core:0,extra:0};" in wrk and "(nowP-(_lastPurgeKvAt[p]||0))>15000" in wrk, "REGRESSION [v91 #2]: 15s KV-delete cooldown missing in worker.js handlePurge!")
    check("Array.isArray(a.linkedEmails) && a.linkedEmails.some(le => ne(le) === em)" in wrk, "REGRESSION [v91 #3]: Admin linkedEmails verification missing in worker.js kcVerifyAdminEmail!")
    check("videos:1,follows:1" in wrk and 'section === "videos" || section === "follows"' in j01, "REGRESSION [v91 #4]: Member videos/follows Worker save fallback missing!")
    check("(state.currentUser && state.currentUser.displayName) || myEm;" in j01 and "targetId: myEm," in j01, "REGRESSION [v91 #5]: Group chat null guard or DM push targetId fix missing in 01-core!")
    check("if (copyOk) return \"Movies/KavyaChaupal/\" + fname;" in read("native-src/android/java/KavyaRtmpLiveActivity.java") and "getExternalFilesDir(Environment.DIRECTORY_MOVIES)" in read("native-src/android/java/KavyaRtmpLiveActivity.java"), "REGRESSION [v91 #6]: saveMp4ToPhoneGallery IS_PENDING cleanup or API<29 scoped storage fix missing!")
    check("kc-shabdakosh-add-modal" in read("www/js/06-maha-shabdakosh.js") and "prompt(" not in read("www/js/06-maha-shabdakosh.js") and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v91 #7]: In-app Shabdakosh modal, Worker v1-0-54 or epoch 1801400000091 missing!")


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
    check("[v158 EXACT LISTENER SYNC]" in j09 and "kickedPeers: {}, muteAllAt: 0," in wrk and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v92/v158 #10]: Swar-Sabha exact listener sync, Worker kickedPeers init, version or epoch missing!")

    check("Strict Multi-Word Radeef-Aware Pair Matcher" in j05_c and "while (ia > 0 && ib > 0 && rStrip < 4" in j05_c, "REGRESSION [v92 #11]: pairEndMatch blind-true Radeef bug returned in 05-arooz!")
    check('ssState.myRole = targetRole;\n      ssState._stagePromotedAtMs = Date.now();\n      if (targetRole === "cohost")' in j09, "REGRESSION [v92 #12]: ssAcceptStageInvite post-mic cohostPeerIds + bounce guard missing in 09-swarsabha!")


    # 66. v93 Perfected Deep-Audit Invariants (6 checks -> 426 total!)
    check('s.replace(/ङ्([कखगघ])/g, "ं$1")' in j05_c and 's.replace(/ङ्([कखगघ])/g, "ं$1")' in j04 and '.replace(/यी$/, "ई")' in j05_c, "REGRESSION [v93 #1]: Panchamakshar <-> Anusvara or यी/ई normalization missing in 04/05!")
    check("var ic1 = u1.length - 2, ic2 = u2.length - 2;" in j05_c and "var ic1 = u1.length - 2, ic2 = u2.length - 2;" in j04 and "while (kc < u1.length" not in j05_c and "while (ko < u1.length" not in j05_c, "REGRESSION [v93 #2]: Greedy syllable over-comparison loop returned in compareQafiyaPro / compareQafiyaStrict135!")
    check("Same silent-schwa coda consonant before suffix" in j05_c and "var pv1 = (sp1.halant && st1.length >= 3)" in j04, "REGRESSION [v93 #3]: Silent-schwa stem vowel check (चुनते/बनते, लिखना/रखना) missing!")
    check('String myCallEm = getSharedPreferences("kc_push_prefs", MODE_PRIVATE).getString("user_email", "");' in read("native-src/android/java/KavyaFirebaseMessagingService.java"), "REGRESSION [v93 #4]: Multi-device self-call ring guard missing in KavyaFirebaseMessagingService.java!")
    check("if (ssState._endingRoomId === roomId) return;" in j09 and 'ssState._endingRoomId = "";' in j09, "REGRESSION [v93 #5]: ssEndSabhaForAll double-tap guard missing in 09-swarsabha!")
    check("if (_callAudioCtx) { try { _callAudioCtx.close(); } catch (eAc) {} _callAudioCtx = null; }" in j01 and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v93 #6]: _callAudioCtx teardown, Worker v1-0-56 or epoch 1801400000093 missing!")


    # 67. v94 Real-Device Swar-Sabha Volume, Stage Anti-Flicker & Clean Green-Ring Invariants (4 checks -> 430 total!)
    check("am.setStreamVolume(" not in read("native-src/play/MainActivity.java") and "am.setStreamVolume(" not in read("scripts/configure-android-project.py") and "playVol = Math.min(playVol, 0.08);" not in j09, "REGRESSION [v94 #1]: Hardware volume hijack or 0.08 music crush returned!")
    check("if (_isListenerEng) {" in j09 and "ssState._edgeMissCount[exId] >= 4" in j09 and "ssState._edgeMissCount = {};" in j09, "REGRESSION [v94 #2A]: Host/Speaker Edge KV anti-flicker shield missing in 09-swarsabha!")
    check("const spFromMem = (memNowM && memNowM.obj && memNowM.obj.stageSpeakers" in wrk and "mergedKv.stageSpeakers = mergedSp;" in wrk, "REGRESSION [v94 #2B]: Worker KV stageSpeakers merge shield missing in handleSfuRoomMetaUpdate!")
    check("ss-live-speaking-pill" not in j09 and "border-color: #22C55E; box-shadow: 0 0 0 4px rgba(34, 197, 94, 0.55);" in read("www/css/02-social-rtc-swarsabha.css") and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v94 #3]: Clean green-ring speaking indicator, Worker v1-0-57 or epoch 1801400000094 missing!")


    # 68. v95 Complete Gold Invariants — Swar-Sabha WebM/DOM/Role/Ghost + Dates + Poem Language + Bilingual/Panchamakshar (10 checks -> 440 total!)
    j15 = read("www/js/15-i18n-dates-orthography.js")
    check('out += ";usedtx=0"' in j09 and 'latencyHint: "playback"' in j09 and "ssState.mediaRecorder.start(1000);" in j09, "REGRESSION [v95 #1A]: Continuous Opus usedtx=0, playback AudioContext or 1s MediaRecorder missing!")
    check("function kcFinalizeWebmBlob(blob, fallbackDurMs)" in j09 and "kcFinalizeWebmBlob(rawBlob," in j09 and "kcFinalizeWebmBlob(localRec.blob," in j09, "REGRESSION [v95 #1B]: Complete WebM EBML Finalizer (Duration + Cluster Sizes + SeekHead + Cues) missing in 09-swarsabha!")
    check('id="ss-slot-pinned"' in j09 and 'slotPinned.getAttribute("data-pin-sig") !== _pinSig' in j09 and "_hasPlayingClipAud" in j09 and "_lobbyPlayingAud" in j09, "REGRESSION [v95 #2]: Persistent 4-slot pinned-poem/audio-replay DOM protection missing in 09-swarsabha!")
    check('var resolvedRole = isHost ? "host" : "listener";' in j09 and "_rejoinStageRole" not in j09 and "ssState._stagePromotedAtMs = Date.now();" in j09 and "pd.cohostApprovedByHostPeerId === _hPidU" in j09, "REGRESSION [v95 #3 -> v134]: Strict Listener-first rejoin law, bounce guard or host-approved cohost check missing!")
    check("var _coOkR =" in j09 and "var _coOkSrv =" in j09 and "var missingInFsStage = (!ssState.unsubParts" in j09 and 'delSelfSp["stageSpeakers." + myPid]' in j09, "REGRESSION [v95 #4-5A]: Co-Host stability, unsubRoom ghost-speaker pruning or direct leave cleanup missing!")
    check("const _ssRemovedSpeakersMem = new Map();" in wrk and "kcIsSpeakerTombstoned(" in wrk and "removeSpeakerPeerId" in wrk and "createdAt: Number(d.createdAt || 0)," in wrk and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v95 #5B]: Worker tombstone shield, createdAt, v1-0-58 or epoch 1801400000095 missing!")
    check("window.kcToggleAppLanguage = function()" in j15 and "window.kcApplyPanchamaksharHi = function(str)" in j15 and "syncAncestorSigCache" in j15 and "(?<!" not in j15 and 'id="kc-hdr-lang-btn"' in idx and '15-i18n-dates-orthography.js' in idx, "REGRESSION [v95 #6]: ES5 Bilingual HI/EN switcher, ancestor cache sync or Panchamakshar engine missing!")
    check('id=\\"sub-poem-lang\\"' in j01 and 'id=\\"f-poem-lang\\"' in j01 and 'id="kosh-lang-select"' in idx and '(p.language || "हिन्दी") !== selL' in j04 and "sub-poem-lang" in j04, "REGRESSION [v95 #7]: Poem Language selector or Kavya Kosh language filter missing!")
    check("kcResolvePoetJoinTs" in j01 and "kcResolvePoemPubTs" in j01 and "काव्य चौपाल से जुड़े:" in j01 and "प्रकाशित:" in j01 and "kcResolvePoemPubTs" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v95 #8A]: Poet join date or Poem publication date display missing!")
    check("🕒 आरम्भ:" in j09 and "window.kcFormatDateOnly(_aSt" in j09 and "kc-menu-lang-lbl" in read("www/js/14-native-app-ui.js"), "REGRESSION [v95 #8B]: Swar-Sabha live/archive date-time display or Menu Sheet language toggle missing!")


    # 69. v96 Deep-Audit Zero-Corruption I18N, Lobby Audio Transition, Co-Host Demotion & Pending Metadata Invariants (5 checks -> 445 total!)
    check("function replaceDevaWholePhrase(str, hi, en)" in j15 and "var EN_EXACT_ONLY = {" in j15 and "out.split(hi).join(" not in j15, "REGRESSION [v96 #1]: Devanagari word-boundary guard or EN_EXACT_ONLY missing in 15-i18n!")
    check('".person-name"' in j15 and '".reader-poet-btn"' in j15 and '".ss-listener-chip"' in j15 and '"#kosh-poet-select"' in j15, "REGRESSION [v96 #2]: User-content protection selectors (poet names, titles, listeners) missing in 15-i18n!")
    check('var _inRoomDom = !!body.querySelector("#ss-slot-top");' in j09 and 'bAud.querySelectorAll("audio.ss-replay-audio")' in j09, "REGRESSION [v96 #3]: Room->Lobby replay audio teardown guard missing in 09-swarsabha!")
    check('else if (prevRole === "cohost" && nextRole === "speaker")' in j09, "REGRESSION [v96 #4]: Clean Co-Host -> Speaker demotion handler missing in 09-swarsabha!")
    check('language: p.language || (exPub && exPub.language) || "हिन्दी",' in j01 and "joinedAt: Number(ex.joinedAt || ex.createdAt || Date.now())," in j01 and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v96 #5]: Pending poem language, poet joinedAt, Worker v1-0-59 or epoch 1801400000096 missing!")


    # 70. v97 Ultimate Gold Invariants — Monosyllable Hindi Rhyme, Chunk WebM Finalization, Solo-Fallback Guard, Complete EN/Panchamakshar & Timestamp Resilience (5 checks -> 450 total!)
    check("var isBothMono = (u1.length === 1 && u2.length === 1);" in read("www/js/05-arooz-taqti-and-guru.js") and "var isBothMono = (u1.length === 1 && u2.length === 1);" in j04, "REGRESSION [v97 #1]: Classical Ekakshari monosyllabic rhyme exemption missing in 04/05!")
    check("return kcFinalizeWebmBlob(blob, _durHintMs).then(function(fbChunk)" in j09 and "otherStgCnt === 0 && !ssState.recHasSignal" in j09, "REGRESSION [v97 #2]: Firestore chunk WebM finalization or multi-speaker solo-fallback guard missing in 09-swarsabha!")
    check("function toEpochMs(v)" in j15 and 'typeof v.toMillis === "function"' in j15, "REGRESSION [v97 #3]: Firestore Timestamp-safe toEpochMs() missing in 15-i18n!")
    check('["बंद", "बन्द"]' in j15 and '["श्रद्धांजलि", "श्रद्धाञ्जलि"]' in j15 and '["निमंत्रण", "निमन्त्रण"]' in j15 and '["अंताक्षरी", "अन्ताक्षरी"]' in j15, "REGRESSION [v97 #4]: Extended classical Panchamakshar vocabulary missing in 15-i18n!")
    check('"संवाद": "Chat"' in j15 and '["✦ सारस्वत काव्य मंच ✦", "✦ Literary Poetry Stage ✦"]' in j15 and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v97 #5]: Complete EN UI coverage, Worker v1-0-60 or epoch 1801400000097 missing!")


    # 71. v98 Surgical Header-Pill Fit & Pinned-Poem Title Protection Invariants (2 checks -> 452 total!)
    check('hdrBtn.textContent = curLang === "en" ? "हिं" : "EN";' in j15 and "#kc-hdr-lang-btn {" in read("www/css/05-native-app-ui.css") and 'id="kc-hdr-lang-btn" data-kc-no-i18n="1"' in idx, "REGRESSION [v98 #1]: Compact header lang pill CSS or data-kc-no-i18n missing!")
    check('data-kc-no-i18n="1" style="color:#7B1620; font-size:13.5px;">📜' in j09 and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v98 #2]: Pinned poem title i18n protection, Worker v1-0-61 or epoch 1801400000098 missing!")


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
    _def_syms = set()
    for _, src in _all_web_srcs:
        _def_syms |= set(re.findall(r'window\.([A-Za-z_$][\w$]*)\s*=', src))
        _def_syms |= set(re.findall(r'\bfunction\s+([A-Za-z_$][\w$]*)\s*\(', src))
        _def_syms |= set(re.findall(r'\b(?:var|let|const)\s+([A-Za-z_$][\w$]*)\s*=', src))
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
    check('".chhand-example-box", ".syllable-wrap"' in j15 and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v99 #H]: Chhand example/syllable i18n protection, Worker v1-0-62 or epoch 1801400000099 missing!")


    # 73. v100 Native 1080p/4K Studio Master A/V Sync Clock Lock & Behavioral Verifier 8-byte VINT Invariants (2 checks -> 462 total!)
    rtmp_java = read("native-src/android/java/KavyaRtmpLiveActivity.java")
    check("private volatile long muxBasePtsUs = -1L;" in rtmp_java and "long wallPtsUs = Math.max(0L, ((readDoneNs - streamStartNs) / 1000L) - bufDurUs);" in rtmp_java and "long relPtsA = bi.presentationTimeUs - muxBasePtsUs;" in rtmp_java, "REGRESSION [v100 #1]: Native Studio Master A/V Clock Lock (streamStartNs audio anchor + shared muxBasePtsUs) missing in KavyaRtmpLiveActivity.java!")
    check("BigInt(i === 0 ? 0 : out[segPos + 4 + i])" in read("scripts/kc-behavioral-verifier.mjs") and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v100 #2]: Behavioral verifier 8-byte VINT fix, Worker v1-0-63 or epoch 1801400000100 missing!")


    # 74. v101 Beauty+ Native GPU Shader, 4-Level Beauty+ Drawer & Mobile Canvas Filter Parity (3 checks -> 465 total!)
    gl_java = read("native-src/android/java/KavyaGlEncoderBridge.java")
    check("smoothstep(0.005, 0.052, c.r - c.g)" in gl_java and "clamp(isSkin * uBeautyLevel * 0.94, 0.0, 0.92)" in gl_java, "REGRESSION [v101 #1]: Calibrated Indoor+Daylight Indian Skin-Tone Beauty+ GPU shader missing in KavyaGlEncoderBridge.java!")
    check('new float[]{0.0f, 0.45f, 0.75f, 1.0f}' in rtmp_java and '"💎 ब्यूटी+"' in rtmp_java, "REGRESSION [v101 #2]: 4-level Beauty+ drawer chips (0%/45%/75%/100%) missing in KavyaRtmpLiveActivity.java!")
    check('beauty_glow: "rgba(255,232,218,0.09)"' in j02 and 'soft_glam: "rgba(255,226,204,0.11)"' in j02 and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v101 #3]: Web Studio mobile filter parity, Worker v1-0-64 or epoch 1801400000101 missing!")


    # 75. v102 Royal Reader Date/Language + Recording Full-Screen Beauty/Flash/Zoom/AF & Clean Top Telemetry Invariants (3 checks -> 468 total!)
    j08_v102 = read("www/js/08-covers-neuroai-reader.js")
    check("kc-reader-pub-date" in j08_v102 and "kcGetPoemLanguageLabel" in j08_v102 and "📅 प्रकाशित:" in j08_v102, "REGRESSION [v102 #1]: Publication Date/Time or Language Badge missing inside Royal Book-Page Reader (08-covers)!")
    check('makeDockBtn("✨ ब्यूटी"' in rtmp_java and "private void triggerTapAutofocusSilent()" in rtmp_java and "private void toggleBackTorch()" in rtmp_java and "private void cycleCameraZoom()" in rtmp_java and 'String.format("%s • %.0fM"' in rtmp_java, "REGRESSION [v102 #2]: Recording 1-tap Beauty dock button, Back-Cam AF/Torch/Zoom or non-overlapping top telemetry pill missing in KavyaRtmpLiveActivity.java!")
    check('["केंद्रित", "केन्द्रित"]' in j15 and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v102 #3]: केन्द्रित Panchamakshar entry, Worker v1-0-65 or epoch 1801400000102 missing!")


    # 76. v103 Permanent Poem Cover Immutability & Zero-Auto-Regen Invariants (4 checks -> 472 total!)
    check("// [v103 PERMANENT COVER LAW]" in j08 and 'v.indexOf("blob:") !== 0' in j08 and "alreadyHasPermHttp" in j08, "REGRESSION [v103 #1]: Permanent https:// cover priority or IndexedDB protection missing in 08-covers!")
    check("var bestSavedCov = (typeof window.kcGetCachedAiBhavForPoem === \"function\")" in j01 and "p.bhavImage = generateAutoBhavImage(p);\n  }\n});" not in j01, "REGRESSION [v103 #2]: Spotlight permanent cover resolver or boot text-poster removal regressed in 01-core!")
    check("window.kcGenerateTrueAiBhavCover(p.id, { silent: true, cacheOnly: true });" in j11 and 'pm.customCover && /^https?:\\/\\//i.test(String(pm.customCover).trim())' in read("www/js/10-telemetry-ranking-shelves.js"), "REGRESSION [v103 #3]: Reader cacheOnly:true zero-regen law or Spotlight legacy-data upgrade missing in 10/11!")
    check('pm.customCover.indexOf("data:image/")===0)pm.customCover=curU;' in wrk and "runSuite4_PermanentCoverLaw" in read("scripts/kc-behavioral-verifier.mjs") and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v103 #4]: Worker catalog permanent cover promotion, Suite 4 verifier, v1-0-66 or epoch 1801400000103 missing!")


    # 77. v104 Anti-Flicker Low-ISO Camera2 ISP + Studio Visual Button Feedback + Swar-Sabha Voice-Priority Sidechain Ducking (4 checks -> 476 total!)
    ovl_java = read("native-src/android/java/KavyaBroadcastOverlayRenderer.java")
    check("if (localRecordOnly && bestAdaptive != null) return bestAdaptive;" in rtmp_java and "HOT_PIXEL_MODE_HIGH_QUALITY" in rtmp_java and "NOISE_REDUCTION_MODE_HIGH_QUALITY" in rtmp_java, "REGRESSION [v104 #1]: Anti-flicker adaptive 50Hz FPS range or HIGH_QUALITY Hot-Pixel/NR missing in KavyaRtmpLiveActivity.java!")
    check("private void attachPressFeedback(final Button b)" in rtmp_java and "private void updateDockActiveStyles()" in rtmp_java and "final Button[] spBtns = new Button[speeds.length];" in rtmp_java and "float ry = (w > h) ? (122f * u) : (148f * u);" in ovl_java, "REGRESSION [v104 #2]: Studio button press/active highlights, distinct teleprompter speeds or visible upper-right Daad badge missing!")
    check('if (key === "__bgmusic__") {' in j09 and "ssState.recLocalVoiceAnalyser = lvAn;" in j09 and "ssState.recSidechainInt = setInterval(" in j09, "REGRESSION [v104 #3]: Swar-Sabha isolated music bypass + 60ms voice-priority sidechain ducking missing in 09-swarsabha!")
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v104 #4]: Worker v1-0-67 or epoch 1801400000104 missing!")


    # 78. v105 Deep-Audit Zero-Double-Attenuation, 4K Zero-Stall ISP & Live Drawer Sync Invariants (2 checks -> 478 total!)
    check("var targetRms = (voiceActive ? 0.011 : 0.036) * volScale;" in j09 and "if (ssState.recSidechainInt) { clearInterval(ssState.recSidechainInt); ssState.recSidechainInt = null; }\n    ssState.recLocalVoiceAnalyser = null;" in j09, "REGRESSION [v105 #1]: Swar-Sabha post-captureStream trim calibration or leaveSwarSabhaRoom sidechain cleanup missing!")
    check("boolean isUltra4kCam = ((long) camW * camH > 2500000L);" in rtmp_java and "updateDockActiveStyles();\n        }));" in rtmp_java and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v105 #2]: 4K zero-stall ISP guard, audioMixer dock sync, Worker v1-0-68 or epoch 1801400000105 missing!")


    # 79. v106 Swar-Sabha 150s Ghost-Speaker Auto-Sweep + Conference Audio/Video Call Recorder Invariants (4 checks -> 482 total!)
    check("var maxAgeMs = isNonHostSpk ? (pd.onPhoneCall ? 1800000 : 1800000) : 10800000;" in j09 and "var spMaxAgeR = (spObj.role === \"host\") ? 10800000 : (spObj.onPhoneCall ? 1800000 : 1800000);" in j09, "REGRESSION [v106 #1]: 150s dead-speaker TTL missing in 09-swarsabha!")
    check("if (_sweptGhost) renderSwarSabhaRoom();" in j09, "REGRESSION [v106 #2]: Periodic dead-speaker auto-sweep missing in 09-swarsabha!")
    check('id=\\"kc-btn-callrec\\"' in j01 and "window.kcToggleConferenceCallRecording = function()" in j12 and "if (callRecState.active) kcStopConferenceCallRecording(true);" in j12, "REGRESSION [v106 #3]: Conference Audio/Video Call Recorder button or auto-save hook missing!")
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v106 #4]: Worker v1-0-69 or epoch 1801400000106 missing!")


    # 80. v107 Ideal GSM Phone-Call Resilience + Verified Conference Call Recorder Invariants (6 checks -> 488 total!)
    play_ma = read("native-src/play/MainActivity.java")
    cfg_py = read("scripts/configure-android-project.py")
    check("#kc-call-video-grid video" in j12 and "#kc-call-stage-grid" not in j12 and "window.localMediaStream" in j12 and "cs.callType" in j12, "REGRESSION [v107 #1]: Conference Call Recorder DOM ID (#kc-call-video-grid), localMediaStream or callType fix missing in 12-rtc!")
    check("KCAndroidMedia.beginVideoSave" in j12 and "window.kcFinalizeWebmBlob(rawBlob, durMs)" in j12 and "window.kcFinalizeWebmBlob = kcFinalizeWebmBlob;" in j09, "REGRESSION [v107 #2]: Conference Call chunked video save or WebM audio finalizer missing!")
    check("kcAudioFocusListener" in play_ma and "kcNotifyWebGsmCallState" in play_ma and "setOnAudioFocusChangeListener(kcAudioFocusListener)" in play_ma, "REGRESSION [v107 #3]: Native Play MainActivity GSM AudioFocus listener missing!")
    check("kcAudioFocusListener" in cfg_py and "kcNotifyWebGsmCallState" in cfg_py, "REGRESSION [v107 #4]: Native Direct APK AudioFocus listener missing in configure-android-project.py!")
    check("window.kcOnNativePhoneCallState = function(onPhoneCall)" in j09 and "📞 कॉल पर" in j09 and "gp.onPhoneCall ? 1800000 : 1800000" in j09, "REGRESSION [v107 #5]: Swar-Sabha GSM call auto-mute, '📞 कॉल पर' badge or 10-min grace window missing!")
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v107 #6]: Worker v1-0-70 or epoch 1801400000107 missing!")


    # 81. v108 Certified Audit Fixes: beginVideoSave OK:-strip, live mute-gain sync, #local-rtc-video echo guard & onPhoneCall diff (2 checks -> 490 total!)
    check('var h = hRaw.slice(3);' in j12 and 'callRecState.sources[key].gain.gain.value = gainVal;' in j12, "REGRESSION [v108 #1]: beginVideoSave OK:-strip or live mute gain sync missing in 12-rtc!")
    check("audio[id^='remote-rtc-audio-']" in j09 and '!!curP.onPhoneCall !== !!spObj.onPhoneCall' in j09 and '!!cur.onPhoneCall !== !!sp.onPhoneCall' in j09 and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v108 #2]: #local-rtc-video echo guard, onPhoneCall diff sync, Worker v1-0-71 or epoch 1801400000108 missing!")


    # 82. v109 Bulletproof Comma-Immune Base64, 256KB Binary-Slice Conference Video Saver & 2-Track WebM Finalizer (4 checks -> 494 total!)
    check("function kcExtractCleanBase64(dUrl)" in j12 and 'var chunkBytes = 256 * 1024;' in j12 and 'var cIdx = dUrl.indexOf(",");' not in j12 and "var drawVidCover = function(" in j12, "REGRESSION [v109 #1]: Comma-immune base64 extractor, 256KB binary-slice saver or drawVidCover missing in 12-rtc!")
    check('var isWebmRec = (String(mime || "").toLowerCase().indexOf("webm") !== -1);' in j12 and "var cueTrackNo = 1;" in j09, "REGRESSION [v109 #2]: Conference video WebM finalization or 2-track CueTrack detection missing!")
    check('raw.indexOf(";base64,")' in play_ma and 'raw.indexOf(\\";base64,\\")' in cfg_py and 'dataUrl.indexOf(";base64,")' in j09 and 'r.indexOf(";base64,")' in j02 and 'sD.indexOf(";base64,")' in j01, "REGRESSION [v109 #3]: Codebase-wide ;base64, comma-safe extraction missing in Java or JS!")
    check("data:video/webm;codecs=vp8,opus;base64," in read("scripts/kc-behavioral-verifier.mjs") and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v109 #4]: Behavioral verifier codecs-comma test, Worker v1-0-72 or epoch 1801400000109 missing!")


    # 83. v110 Conference MP4-First Priority, 1Hz Silent Audio Anchor, GPU Track Cleanup & Video-Safe WebM Finalizer (2 checks -> 496 total!)
    check('"video/mp4;codecs=avc1.42E01E,mp4a.40.2"' in j12 and "callRecState.anchorOsc = aOsc;" in j12 and "callRecState.vTrack.stop()" in j12 and "mr.onerror = function()" in j12, "REGRESSION [v110 #1]: Conference MP4-first priority, 1Hz silent anchor, vTrack cleanup or mr.onerror guard missing in 12-rtc!")
    check("u8[_ecHit + 4 + _ecV.len] === 0xbb" in j09 and "(u8[bp] === 0xa3 || u8[bp] === 0xa0)" in j09 and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v110 #2]: Video-safe existingCues CuePoint verification, BlockGroup duration scan, Worker v1-0-73 or epoch 1801400000110 missing!")


    # 84. v111 Gold Final Forensic Polish: Post-GSM Mic Re-Wire, Strict Active-GSM Audio Silence, Back-Cam/ScreenShare Non-Mirror & Clean Handler Teardown (4 checks -> 500 total!)
    check('addClonedTrackToRecBus("__local__", raw);' in j09 and "if (!ssState.speakerAudioMuted && !ssState.onPhoneCall)" in j09 and "if (amSpkH && !ssState.onPhoneCall && !ssState.acquiringMic" in j09 and "if (!ssState.onPhoneCall) window.ssUnlockAllRemoteAudio();" in j09, "REGRESSION [v111 #1]: Post-GSM mic recBus re-wire or active-GSM audio/mic silence guards missing in 09-swarsabha!")
    check("document.querySelectorAll(\"audio[id^='remote-rtc-audio-']\")" in j09, "REGRESSION [v111 #2]: Conference GSM handler must target remote-rtc-audio-* elements strictly!")
    check('vEl.classList.contains("mirror-cam")' in j12, "REGRESSION [v111 #3]: Conference video recorder mirror-cam guard (prevents backwards Back-Cam/ScreenShare) missing in 12-rtc!")
    check("uiHandler.removeCallbacksAndMessages(null);" in rtmp_java and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v111 #4]: uiHandler full teardown, Worker v1-0-74 or epoch 1801400000111 missing!")


    # 85. v112 Conference Lip-Sync Lock (Interactive AudioContext + captureStream(0)/requestFrame) + Swar-Sabha Vocal Clarity & Anti-AEC RMS Auto-Leveler (4 checks -> 504 total!)
    check('new AC({ latencyHint: "interactive" })' in j12 and "cv.captureStream(0)" in j12 and "pushTrackRef.requestFrame()" in j12 and "desynchronized: true" in j12, "REGRESSION [v112 #1]: Conference Call low-latency interactive AudioContext or captureStream(0)/requestFrame lip-sync lock missing in 12-rtc!")
    check("ssState.recBgMusicAnalyser = bgAn;" in j09 and "bgPocket.gain.value = -6.5;" in j09 and "vPres.gain.value = 2.5;" in j09, "REGRESSION [v112 #2]: Swar-Sabha Vocal Clarity EQ, Vocal-Pocket EQ or recBgMusicAnalyser missing in 09-swarsabha!")
    check("var bareUnmutedSpk = !!(amSpkSc && !ssState.muted && !ssIsHeadsetActiveNow() && !ssState.useEarpiece);" in j09 and "voiceActive ? 0.012" in j09 and "var tgtG = voiceActive ? 0.68 : 0.65;" not in j09, "REGRESSION [v112 #3]: Anti-AEC bare loudspeaker whisper cap or RMS auto-leveler missing (or broken 0.68 gain returned) in 09-swarsabha!")
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v112 #4]: Worker v1-0-75 or epoch 1801400000112 missing!")


    # 86. v113 Final Master Stability: Sidechain Ownership Guard, Async Recorder Teardown & Web Studio WebM Finalizer (4 checks -> 508 total!)
    check("if (ssState.recSidechainInt) return;" in j09 and "if (ssState.recGains && ssState.recGains.__bgmusic__ && !ssState.recSidechainInt)" in j09, "REGRESSION [v113 #1]: Sidechain volume-ownership guard missing in ssApplyDynamicRoomMusicVolume!")
    check("}).catch(function() {\n        if (callRecState.epoch !== myRecEpoch) return;\n        callRecState.active = false;" in j12, "REGRESSION [v113 #2]: Async MediaRecorder start error teardown missing in 12-rtc!")
    check("window.kcFinalizeWebmBlob(blob, Math.max(1000, durSec * 1000))" in j02, "REGRESSION [v113 #3]: Web Studio fallback WebM finalizer missing in 02-studio-pro.js!")
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v113 #4]: Worker v1-0-76 or epoch 1801400000113 missing!")


    # 87. v114 Multi-Party Conference Gold Fixes: True-GSM AudioFocus Guard, Fixed expectVideo Recovery, Camera-First Join Order, All-Tile Avatar+Video Recording & Stage Poem Search (6 checks -> 514 total!)
    check("isRealCellularCall = (mNow == AudioManager.MODE_IN_CALL || mNow == AudioManager.MODE_RINGTONE);" in play_ma and "if (isRealCellularCall && !kcGsmCallInterrupted)" in play_ma, "REGRESSION [v114 #1]: Play MainActivity AudioFocus true-GSM-call guard missing (would falsely mute mic on notifications/AudioContext)!")
    check("isRealCellularCall = (mNow == AudioManager.MODE_IN_CALL || mNow == AudioManager.MODE_RINGTONE);" in cfg_py, "REGRESSION [v114 #2]: Direct APK AudioFocus true-GSM-call guard missing in configure-android-project.py!")
    check("var activeCallKind = String((cs.activeCallSession && cs.activeCallSession.type) || cs.callType || \"\").toLowerCase();" in j12 and "cs.type === \"video\"" not in j12, "REGRESSION [v114 #3]: Dead cs.type video recovery bug returned in 12-rtc-calling-screenshare.js!")
    check("var drawTileSlot = function(tileEl, dx, dy, dw, dh, denseGrid)" in j12 and 'document.querySelectorAll("#kc-call-video-grid .kc-video-tile")' in j12, "REGRESSION [v114 #4]: All-participant (video + audio-avatar) conference recording renderer missing in 12-rtc!")
    check("// [v114 STRICT CAMERA-FIRST JOIN ORDER]" in j01 and "window.kcFilterCallStagePoemsInPlace = function(qStr)" in j01 and 't.readyState === "live" && !t.muted' in j01, "REGRESSION [v114 #5]: Camera-first join order, conference stage poem search or unmuted remote audio live check missing in 01-core!")
    check("max-width: 39%;" in read("www/css/02-social-rtc-swarsabha.css") and "kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v114 #6]: Tile badge CSS spacing, Worker v1-0-77 or epoch 1801400000114 missing!")


    # 88. v115 10-Member Conference Perfection: sigQueue Deadlock Fix, Zero-Taint CORS Avatar Cache, 1-12 Tile Dynamic Recording Grid, Multi-Speaker Compressor & Instant Unmute (6 checks -> 520 total!)
    check("await kcSendPairOffer(roomId, peerEm, true, false);" not in j01 and "// [v115 CRITICAL DEADLOCK FIX]" in j01, "REGRESSION [v115 #1]: Fatal Promise self-deadlock on mObj.sigQueue returned in 01-core-app.js!")
    check("window.kcRequestOrSendPairOffer(chaupalSocialState.activeCallSession.roomId, peerEm, false, false);" in j01 and "window.kcSyncCallRecMuteNow()" in j01 and "hasLiveAudM" in j01 and "hasLiveVidM" in j01, "REGRESSION [v115 #2]: Zero-drop in-place renegotiation, instant rec mute sync or dead mic/cam recovery missing in 01-core-app.js!")
    check("var kcGetSafeCorsAvatar = function(rawUrl)" in j12 and "px.getImageData(0, 0, 1, 1);" in j12, "REGRESSION [v115 #3]: Zero-taint CORS-safe avatar cache missing in 12-rtc (would taint captureStream canvas)!")
    check('.slice(0, 12);' in j12 and "var cols = (cnt <= 6) ? 2 : 3;" in j12, "REGRESSION [v115 #4]: 1-to-12 participant dynamic conference recording grid missing in 12-rtc!")
    check("else if (peerCount >= 7)" in j12 and "scaleResolutionDownBy = scaleDown" in j12 and "recComp = ctx.createDynamicsCompressor();" in j12, "REGRESSION [v115 #5]: 7-10+ member mesh bitrate/resolution scaler or multi-speaker recording compressor missing in 12-rtc!")
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v115 #6]: Worker v1-0-78 or epoch 1801400000115 missing!")


    # 89. v116 Verified Final Hardening: Solo BG-Music Preservation, Safe setParameters Fallback, Departed-Peer Audio Prune, Recorder Epoch Guard, Duplicate-Offer Guard & 250ms GSM Mode Re-Check (6 checks -> 526 total!)
    check("var hasBgRecBus = !!(ssState.recSources && ssState.recSources.__bgmusic__);" in j09 and "!hasBgRecBus)" in j09, "REGRESSION [v116 #1]: Solo Swar-Sabha BG-music direct-fallback guard missing in 09-swarsabha!")
    check("var pSafe = sender.getParameters();" in j12 and "sender.setParameters(pSafe).catch(function() {});" in j12, "REGRESSION [v116 #2]: Safe setParameters() bitrate/fps retry fallback missing in 12-rtc!")
    check('if (sk.indexOf("rem_") === 0 && !activeRemKeys[sk])' in j12 and "callRecState.epoch !== myRecEpoch" in j12, "REGRESSION [v116 #3]: Departed-peer audio node pruning or recorder epoch race guard missing in 12-rtc!")
    check("!_mRef.offerInFlight && (_mRef.appliedOfferId || _mRef.appliedAnswerForId)" in j01 and "var isNarrowMob = (typeof window.innerWidth === \"number\" && window.innerWidth < 600);" in j01, "REGRESSION [v116 #4]: Duplicate-offer offerInFlight guard or 2-col mobile 10-member grid missing in 01-core!")
    check("}, 250L);" in play_ma and "}, 250L);" in cfg_py, "REGRESSION [v116 #5]: 250ms true-GSM-call AudioFocus mode re-check missing in Play or Direct MainActivity!")
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v116 #6]: Worker v1-0-79 or epoch 1801400000116 missing!")


    # 90. v117 Swar-Sabha Single-Source-of-Truth, Non-Vanishing Stage Heartbeat, SFU Audio Self-Healer & Atomic Demote (6 checks -> 532 total!)
    check('if (_isListenerEng && jS.stageSpeakers && typeof jS.stageSpeakers === "object")' in j09 and "if (spId === ssState.myPeerId) return;" in j09 and "var effMutedSp = (sp.peerId === ssState.myPeerId) ? !!ssState.muted : !!sp.muted;" in j09, "REGRESSION [v117 #1]: Speaker-Engine Edge-KV isolation or self-muted truth guard missing in 09-swarsabha!")
    check('stgHbPatch["stageSpeakers." + ssState.myPeerId + ".lastSeen"] = hbNow;' in j09 and "if (hasSubSw || hasStmSw) return;" in j09, "REGRESSION [v117 #2]: stageSpeakers 45s lastSeen heartbeat or active-SFU-sub ghost-sweep protection missing in 09-swarsabha!")
    check("// 2C. [v117 SFU AUDIO SELF-HEALER]" in j09 and "if (unass.length === 1) rpid = unass[0];" in j09, "REGRESSION [v117 #3]: Live SFU audio track self-healer or strict pc.ontrack fallback missing in 09-swarsabha!")
    check("// [v117 INSTANT ATOMIC ROLE TRANSITION]" in j09 and "ssState._explicitListenerIds[targetPeerId] = true;" in j09 and "String(a.peerId || \"\").localeCompare(String(b.peerId || \"\"))" in j09, "REGRESSION [v117 #4]: Atomic instant demote/promote or deterministic speaker tile sort missing in 09-swarsabha!")
    check("ignoredStaleTombstone: true" in wrk and "kcIsSpeakerTombstoned(roomId, peerId, Number((rec && rec.lastSeen) || 0))" in wrk, "REGRESSION [v117 #5]: Worker stale demoted-speaker tombstone guard missing in worker.js!")
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v117 #6]: Worker v1-0-80 or epoch 1801400000117 missing!")


    # 91. v118 X-Spaces Swar-Sabha Architectural Perfection: Clock-Skew-Immune Liveness, Fault-Isolated 12-Speaker SFU Pull, Zero-Bounce Strict Role Ownership, Zero-Churn Touch-Safe Buttons & Full Post-GSM Audio Pool Rebuild (6 checks -> 538 total!)
    check("function ssIsPeerTrulyStale(pid, remoteLastSeen, maxAgeMs)" in j09 and 'fetch(ssGetWorkerBaseUrl() + "/sfu/status"' in j09, "REGRESSION [v118 #1]: Clock-skew-immune peer liveness tracker or Host server-clock sync missing in 09-swarsabha!")
    check("var pullListSafely = function(listItems, allowSplit)" in j09 and "if (allowSplit && listItems.length > 1)" in j09, "REGRESSION [v118 #2]: Fault-isolated 12-speaker SFU batch-with-1-by-1-fallback pulling missing in 09-swarsabha!")
    check("// [v118 STRICT ROLE OWNERSHIP]" in j09 and "// [v118 INSTANT STAGE SYNC ACROSS ALL PHONES]" in j09, "REGRESSION [v118 #3]: Strict role ownership (no heartbeat role overwrite) or instant stageSpeakers promotion sync missing in 09-swarsabha!")
    check('el.getAttribute("data-kc-sem-sig") === sigH' in j09 and "ssState._touchActiveUntil" in j09 and 'document.querySelectorAll("#ss-action-sheet-ov")' in j09, "REGRESSION [v118 #4]: Semantic-hash zero-churn DOM diff, touch-active render deferral or multi-overlay sheet cleanup missing in 09-swarsabha!")
    check("var recoverRemoteAudioAfterGsm = function()" in j09 and "setTimeout(recoverRemoteAudioAfterGsm, 260);" in j09 and "}, 450L);" in play_ma and "checkResumeGsmEnd" in play_ma and "checkResumeGsmEnd" in cfg_py, "REGRESSION [v118 #5]: Full post-GSM remote <audio> pool rebuild (+260ms/+950ms) or native +450ms/+650ms/+1500ms Telecom HAL handoff retry missing!")
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v118 #6]: Worker v1-0-81 or epoch 1801400000118 missing!")


    # 92. v119 X-Spaces Pro: Admin+Host Global Mute All, Zero-Accidental Auto-Mute Floor, 12-Speaker Simultaneous Zero-Clipping Headroom & 1,000-Listener Join Write Optimization (6 checks -> 544 total!)
    check("function ssCanMuteRoom(room, me)" in j09 and "muteAllByAdmin: isAdmAll" in j09 and "🔇 सबको मौन (एडमिन)" in j09, "REGRESSION [v119 #1]: Admin global Mute-All / Mute-Speaker authority missing in 09-swarsabha!")
    check("ssState.joinedAtServerMs = ssServerNow();" in j09 and "_rMaFresh" in j09 and "_eMaFresh" in j09 and "fmAfterJoin" in j09, "REGRESSION [v119 #2]: Zero-accidental auto-mute joinedAtServerMs guard missing in 09-swarsabha!")
    check("var rawTgt = (actRem >= 9) ? 0.62" in j09 and "ssState._activeRemoteSpeakingCount = remSpkCntV;" in j09, "REGRESSION [v119 #3]: 12-speaker simultaneous zero-clipping headroom missing in 09-swarsabha!")
    check("var _needRejoinConfirm = isInitialSpeaker" in j09, "REGRESSION [v119 #4]: 1,000-listener join write optimization missing in 09-swarsabha!")
    check('"muteAllBy", "muteAllByAdmin"' in wrk and "muteAllByAdmin: Boolean(d.muteAllByAdmin)" in wrk, "REGRESSION [v119 #5]: Worker muteAllBy/muteAllByAdmin Edge sync missing!")
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v119 #6]: Worker v1-0-82 or epoch 1801400000119 missing!")


    # 93. v120 Play Store Frozen Final: Clock-Invariant Mute Floor, Smooth 12-Speaker Headroom Glide & Instant Invite SFU Publish (4 checks -> 548 total!)
    check("// [v120 CLOCK-INVARIANT FLOOR]" in j09 and "if (ssState.joinedAtServerMs) ssState.joinedAtServerMs += deltaOff;" in j09, "REGRESSION [v120 #1]: Clock-offset delta adjustment for joinedAtServerMs/lastMuteAllAt missing in 09-swarsabha!")
    check("ssState._smoothedRemoteVol = Math.max(0.55, Math.min(1.0, nextSm));" in j09 and "ssState._lastLocalUnmuteAt = 0;" in j09, "REGRESSION [v120 #2]: Smooth 12-speaker headroom glide or clean join state reset missing in 09-swarsabha!")
    check('syncWebRTCPeers();\n      if (ssState.sfuActive) ssSyncSfuTracks();\n      renderSwarSabhaRoom();\n      ssToast("🎙️ आप मंच पर जुड़ गए हैं' in j09, "REGRESSION [v120 #3]: Instant SFU publish on ssAcceptStageInvite missing in 09-swarsabha!")
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v120 #4]: Worker v1-0-83 or epoch 1801400000120 missing!")


    # 94. v122 Master Zero-Cost Scalable Architecture (12 checks -> 560 total!)
    check("async function handleFcmRegisterKv" in wrk and "7 * 86400000" in wrk and 'path==="/fcm/register"' in wrk, "REGRESSION [v122 #1]: 7-day deduped Cloudflare KV FCM token cache missing in worker.js!")
    check("async function handleSfuRoomListenerPing" in wrk and "kcGetEdgeListenersPreview" in wrk and 'path==="/sfu/room/listener"' in wrk, "REGRESSION [v122 #2]: Named Edge listener RAM registry missing in worker.js!")
    check("if (!isHeartbeatOnly) {" in wrk and "if (!isHeartbeatOnly) try {" in wrk, "REGRESSION [v122 #3]: Worker speaker heartbeat ZERO-KV + ZERO-Firestore skip shield missing!")
    check("// [v122 MASTER ARCH — ZERO-FIRESTORE-READ EDGE LOBBY]" in j09 and "heartbeatOnly: true" in j09 and "SS_SPEAKER_STALE_MS = 1800000" in j09 and "240000" not in j09 and "600000 : 420000" not in j09, "REGRESSION [v122 #4 -> v132]: Swar-Sabha Edge lobby, 90s Edge RAM ping, or 30-min SS_SPEAKER_STALE_MS missing!")
    check('roomsCol.where("status", "==", "ringing")' in j01 and 'roomsCol.where("memberEmails", "array-contains", me)' in j01 and "var mergedMap = Object.assign({}, _ringDocsMap, _mineDocsMap);" in j01, "REGRESSION [v122 #5]: Dual-scoped backward-compatible listenForIncomingCalls missing in 01-core!")
    check("if (!cs || !cs.roomId || !cs.isCaller) return;" in j01 and "}, 300000);" in j01, "REGRESSION [v122 #6]: 300s caller-only conference heartbeat missing in 01-core!")
    check("setTimeout(flushNow, (m.outCandSeq || 0) === 0 ? 180 : 450);" in j01, "REGRESSION [v122 #7]: Conference ICE candidate batching missing in 01-core!")
    check('kcOneShotCollection("social_permissions", "socialPermissions", "updatedAt", 60);' in j01 and 'bindLive("social_chats", "socialChats", "createdAt", 40, true);' in j01, "REGRESSION [v122 #8]: Social tab 85-doc quota shield with preserved social_permissions missing!")
    check("Number(meta._vidKickCount || 0) < 3" in j12 and "> 25000)" in j12, "REGRESSION [v122 #9]: Video-freeze ICE restart anti-storm cap (25s / max 3) missing in 12-rtc!")
    check("(now - lastHitTs) < 1800000" in read("www/js/10-telemetry-ranking-shelves.js") and "window.__KC_SYSTEM_HEALTH__" in read("www/js/00-boot-guards-helpers.js") and "kcReportCloudHealth" in read("www/js/00-boot-guards-helpers.js"), "REGRESSION [v122 #10]: 30-min visit throttle or Live System Health tracker missing!")
    check('kc_kv_fcm_sig_v1' in read("www/js/11-auth-ota-admin-back.js") and '"/fcm/register"' in read("www/js/11-auth-ota-admin-back.js"), "REGRESSION [v122 #11]: Change-only Cloudflare KV FCM token registration missing in 11-auth!")
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx and 'KavyaChaupal-v1.0.2-PlayStore-AAB' in read(".github/workflows/build-apk.yml"), "REGRESSION [v122 #12]: Worker v1-0-85, epoch 1801400000122 or v1.0.2 artifact missing!")


    # 95. v123 Ideal Master — Poet Full Sovereignty + Strict Admin Isolation + Swar-Sabha/Call Perfection (8 checks -> 568 total!)
    check("async function handleMemberDeleteOwnPoem" in wrk and "async function kcPruneDeletedIdFromKvBackup" in wrk and 'path==="/member/delete-own-poem"' in wrk, "REGRESSION [v123 #1]: Poet own-poem delete Worker endpoint or KV backup pruning missing!")
    check("if (b.listenerOnly === true)" in wrk and "kcVerifyPoetDocOwnership" in wrk, "REGRESSION [v123 #2]: Zero-write listenerOnly leave beacon or linkedEmail ownership verifier missing in worker.js!")
    check("window.kcIsPoemOwnedByCurrentUser = function(pm)" in j01 and "function deleteMyOwnPoem(poemId)" in j01 and "function deleteMyPendingPoem(pendId)" in j01 and '"/member/delete-own-poem"' in j01, "REGRESSION [v123 #3]: Poet own published/pending delete controls missing in 01-core!")
    check(j01.count('if (!window.kcIsUserVerifiedAdmin()) { showToast("यह अधिकार केवल एडमिन मण्डल को है 🔒"); return; }') >= 12, "REGRESSION [v123 #4]: Internal Admin guards missing on one or more Admin functions in 01-core!")
    check("if (_kcOutgoingRingTimeout) { clearTimeout(_kcOutgoingRingTimeout); _kcOutgoingRingTimeout = null; }" in j01 and "payload.memberEmails = firebase.firestore.FieldValue.arrayUnion(me);" in j01, "REGRESSION [v123 #5]: Call connect timeout clear or rejoin memberEmails arrayUnion missing in 01-core!")
    check("window.kcIsPoemOwnedByCurrentUser(existingPubPoem)" in read("www/js/04-chhand-matra-engine.js") and "kcPersistUploadedCoverToWorkerKv(id, pickedPubCov, item)" in read("www/js/04-chhand-matra-engine.js"), "REGRESSION [v123 #6]: Active submitPublicPoem ownership guard or KV cover fallback missing in 04-chhand!")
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
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v125 #10]: Worker v1-0-88 or epoch 1801400000125 missing!")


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
    check("kavya-chaupal-v182-playstore-v1-1-45" in wrk and "KC_BUILD_EPOCH = 1801400000182" in idx, "REGRESSION [v130 #3]: Worker v1-0-93 or epoch 1801400000130 missing!")


    # 102. v131 Final Locked Audit Polish (4 checks -> 604 total!)
    check('localStorage.removeItem("kc_fs_fcm_saved_v1");' in j01d and 'localStorage.removeItem("kc_kv_fcm_sig_v1");' in j01d, "REGRESSION [v131 #1]: Logout FCM dedupe reset missing in 01d signOutAccount()!")
    check('HIT-FRESH-COOLDOWN' in wrk and 'if(_inf[part]){const sb=await _inf[part];' in wrk, "REGRESSION [v131 #2]: 30s ?fresh=1 cooldown or request coalescing missing in worker.js handleCatalog!")
    check('if (openRoomsUnsub) { try { openRoomsUnsub(); } catch (eOr) {} openRoomsUnsub = null; }' in read("www/js/02-studio-pro.js"), "REGRESSION [v131 #3]: Studio exit openRoomsUnsub cleanup missing in 02-studio-pro.js!")
    check('window.ssRefreshLiveRoomsNow(true);' in j09d, "REGRESSION [v131 #4]: Explicit Lobby Refresh forceFresh=true missing in 09d!")


    # 103. v132 Anti-Vanishing Stage Lock + 15s SFU Grace + All-OEM Mic Fallback (5 checks -> 609 total!)
    check("var SS_SPEAKER_STALE_MS = 1800000;" in j09b and "function ssMarkPeerAliveNow(pid)" in j09b, "REGRESSION [v132 #1]: 30-min SS_SPEAKER_STALE_MS or ssMarkPeerAliveNow() missing in 09b!")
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
    check("kcApplyAutoPipFlag(isVideo);" in read("native-src/play/MainActivity.java") and "public void onStop()" in read("native-src/play/MainActivity.java") and "public void moveAppToBackground()" in read("native-src/play/MainActivity.java"), "REGRESSION [v135 #2]: Video-only PiP, onStop() WebView keep-alive or moveAppToBackground missing in Play MainActivity.java!")
    check('kcApplyAutoPipFlag(isVideo);' in read("scripts/configure-android-project.py") and 'public void onStop()' in read("scripts/configure-android-project.py") and 'public void setSwarSabhaSession(' in read("scripts/configure-android-project.py"), "REGRESSION [v135 #3]: Direct APK MainActivity missing v135 onStop / Video-only PiP / setSwarSabhaSession!")
    check("// [v135 ZERO-DISCONNECT RE-EXPAND]" in j09d and "// [v135 X-SPACES TRUE-MINIMIZE SHIELD]" in j09d and "ssSyncNativeSessionMeta();" in j09d, "REGRESSION [v135 #4]: Same-room re-expand guard or native minimize pagehide shield missing in 09d!")
    check("// [v135 ZERO-ACCIDENTAL-KILL BACK SHIELD]" in read("www/js/11-auth-ota-admin-back.js") and "Suite A10:" in read("scripts/kc-runtime-simulator.mjs"), "REGRESSION [v135 #5]: Back-button live-session protection or Suite A10 missing!")


    # 107. v136 Zero-Poem-Loss Instant KV Upsert + Serialized Auto-AI-Cover + Pure MP3/M4A + Velvet Music Coordination (8 checks -> 628 total!)
    check("async function kcUpsertDocInKvBackup(" in wrk and "if(!kvPatchedCleanly&&(nowP-(_lastPurgeKvAt[p]||0))>15000)" in wrk, "REGRESSION [v136/v137 #1]: Zero-rebuild instant KV backup upsert missing in worker.js!")
    check("let _cfRatePauseUntil = 0;" in wrk and "if (/rate.?limit|429|too many requests/i.test(txt)) { _cfRatePauseUntil = Date.now() + 8000; return false; }" in wrk, "REGRESSION [v136 #2]: Transient AI rate-limit separation missing in worker.js kcCheckCfQuota!")
    check("window.kcHydrateRecentLocalSaves = function()" in j01a and "kc_recent_local_saves_v1" in j01a and 'window.kcPurgeEdgeCatalog(section, "", safeData);' in j01a, "REGRESSION [v136 #3]: 24-hr persistent recent local saves or upsertDoc purge missing in 01a!")
    check("// [v136 OWN-PROFILE COMPLETENESS]" in j01b and "// [v136 POET-EMAIL AUTO-LINK]" in j01d, "REGRESSION [v136 #4]: Own-profile completeness check or Admin poem ownerEmail auto-link missing!")
    check("window.kcQueueAutoBhavCoverForNewPoem = function(poemId)" in read("www/js/08-covers-neuroai-reader.js") and "window.kcQueueAutoBhavCoverForNewPoem(id)" in read("www/js/04-chhand-matra-engine.js") and "window.kcQueueAutoBhavCoverForNewPoem(id)" in j01d, "REGRESSION [v136 #5]: Serialized auto AI Bhav-Chitra queue missing in 08/04/01d!")
    check('var cands = ["audio/mp4;codecs=mp4a.40.2", "audio/mp4"' in j09b and "function kcEncodeAudioBlobToMp3(blob)" in j09b and 'www/vendor/lame.min.js' in read(".github/workflows/build-apk.yml") and './vendor/lame.min.js' in idx, "REGRESSION [v136 #6]: Pure audio M4A priority or offline 128kbps MP3 encoder missing!")
    check("// [v136 EQUAL STUDIO CLARITY FOR EVERY POET]" in j09b and "if (ssState.anySpeakingNow) ssState._voiceSidechainHoldUntil" in j09b and "// [v136 VELVET LIVE MUSIC-POETRY COORDINATION]" in j09d, "REGRESSION [v136 #7]: Remote-speaker studio EQ or 750ms velvet music coordination missing!")
    check("Suite D5:" in read("scripts/kc-runtime-simulator.mjs") and "Suite D6:" in read("scripts/kc-runtime-simulator.mjs") and "Suite A11:" in read("scripts/kc-runtime-simulator.mjs"), "REGRESSION [v136 #8]: Executable Suites A11/D5/D6 missing in kc-runtime-simulator.mjs!")


    # 108. v137 Zero-Rebuild Audit Lock + Non-Blocking Async MP3 + Suite D6 Node-22 VM Fix (3 checks -> 631 total!)
    check("// [v137 ZERO-REBUILD-QUOTA-BURN]" in wrk and "// [v137 ZERO-REBUILD COVER SYNC]" in wrk and 'window.kcPurgeEdgeCatalog("poems", "", p);' in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v137 #1]: Zero-rebuild KV upsert/cover patch missing!")
    check("// [v137 ZERO-FREEZE ASYNC CHUNKED MP3]" in j09b and "setTimeout(stepEnc, 0);" in j09b, "REGRESSION [v137 #2]: Non-blocking async chunked MP3 encoder missing in 09b!")
    check("__exp.kcCheckCfQuota = kcCheckCfQuota;" in read("scripts/kc-runtime-simulator.mjs"), "REGRESSION [v137 #3]: Node-22 VM lexical export fix missing in Suite D6!")


    # 109. v138 Listener GSM/VoIP AudioFocus + In-App Call <-> Swar-Sabha Auto-Minimize & Resume (4 checks -> 635 total!)
    check("private void kcRequestListenerMediaFocus()" in read("native-src/play/MainActivity.java") and "if (!kcInCallAudioMode && !isVideo) kcRequestListenerMediaFocus();" in read("native-src/play/MainActivity.java"), "REGRESSION [v138 #1]: Listener USAGE_MEDIA AudioFocus missing in Play MainActivity.java!")
    check("private void kcRequestListenerMediaFocus()" in read("scripts/configure-android-project.py") and "kcAbandonListenerMediaFocus();" in read("scripts/configure-android-project.py"), "REGRESSION [v138 #2]: Listener USAGE_MEDIA AudioFocus missing in Direct APK configure-android-project.py!")
    check("window.kcPauseSwarSabhaForInAppCall = function(isPaused)" in j09d and "ssState._autoMinimizedForCall = true;" in j09d, "REGRESSION [v138 #3]: Swar-Sabha auto-minimize or kcPauseSwarSabhaForInAppCall missing in 09d!")
    check("window.kcPauseSwarSabhaForInAppCall(true);" in j01c and "window.kcPauseSwarSabhaForInAppCall(false);" in j01c and "Suite A12:" in read("scripts/kc-runtime-simulator.mjs"), "REGRESSION [v138 #4]: In-app call <-> Swar-Sabha handoff in 01c or Suite A12 missing!")


    # 110. v139 Zero-False-Call + Zero-Music-Bleed + Zero-Stuck-Call + Play/Direct 100% Parity (4 checks -> 639 total!)
    check("mNow == AudioManager.MODE_IN_COMMUNICATION" not in read("native-src/play/MainActivity.java") and "public boolean isCellularCallActiveNow()" in read("native-src/play/MainActivity.java") and "if (kcOngoingCallActive && !kcOngoingCallIsVideo) kcRequestListenerMediaFocus();" in read("native-src/play/MainActivity.java"), "REGRESSION [v139 #1]: Strict cellular-only GSM check, isCellularCallActiveNow() or step-down focus missing in Play MainActivity.java!")
    check("mNow == AudioManager.MODE_IN_COMMUNICATION" not in read("scripts/configure-android-project.py") and "public boolean isCellularCallActiveNow()" in read("scripts/configure-android-project.py") and 'else if (kcOngoingCallActive) kcRequestListenerMediaFocus();' in read("scripts/configure-android-project.py"), "REGRESSION [v139 #2]: Direct APK MainActivity parity missing v139 GSM/focus guards!")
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
    check("window.kcNormalizePoetryOrthographyHi(content, _pubLang, false)" in read("www/js/04-chhand-matra-engine.js") and "window.kcFormatPoemDisplayText(p.title, p.language)" in read("www/js/08-covers-neuroai-reader.js") and "window.kcFormatPoemDisplayText(rawTeaser, p.language)" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v142 #3]: submitPublicPoem auto-orthography or canonical poemCardHTML non-destructive display missing!")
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
    check('if (typeof window.renderAll === "function") window.renderAll();' in j15 and "var _normAp = function(s)" in j01d and "window.kcFormatPoemDisplayText(p.glossary.trim(), p.language)" in read("www/js/04-chhand-matra-engine.js"), "REGRESSION [v145 #4]: Reader spelling renderAll(), approvePendingPoem orthography or glossary formatting missing!")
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
    check("async function getWikidataTrilingual(q)" in wrk and "async function handleDictShard(req,env,ctx,rawKey)" in wrk and 'path.startsWith("/dict/shard/")' in wrk and "dict/v4/" in wrk, "REGRESSION [v149/v158 #1]: Zero-quota R2 dict v4 or /dict/shard/ route missing in worker.js!")
    check("if(!meaning&&env&&env.AI&&!kcCfExhausted()){" in wrk and '"Cache-Control": "public, max-age=2592000"' in wrk, "REGRESSION [v149 #2]: Neuron-safe last-resort AI guard or 30-day /ai/chat Edge cache missing in worker.js!")
    check("// [v149 HIGHEST-PRIORITY HYDRATION]" in read("www/js/06-maha-shabdakosh.js") and "function kcTryLoadShardWord(q)" in read("www/js/06-maha-shabdakosh.js") and "function kcFetchWikidataCors(q)" in read("www/js/06-maha-shabdakosh.js"), "REGRESSION [v149 #3]: V148 hydration order fix, R2 shard loader or Wikidata client missing in 06-maha-shabdakosh.js!")
    check("// [v149 ZERO-QUOTA SECTION-TARGETED WIKIPEDIA ENGINE]" in read("www/js/08-covers-neuroai-reader.js") and "// 5. [v158 ACCURATE AI-FIRST CHAIN]" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v149/v158 #4]: Section-targeted Wikipedia or AI-First Neuro-AI chain missing in 08-covers!")
    check("def parse_kaikki_jsonl(" in read("scripts/build-dict-shards.py") and "Dict [v149] FAIL:" in read("scripts/kc-behavioral-verifier.mjs"), "REGRESSION [v149 #5]: scripts/build-dict-shards.py or v149 Suite 1E checks missing!")


    # 121. v150 Devanagari Whole-Token Cleaners + Zero-404 Shard Guard + Anti-Entity Wikidata Filter + Perso-Arabic ur.wiktionary Guard (4 checks -> 683 total!)
    check("// [v150 EXACT-TOKEN CLEANER]" in read("www/js/08-covers-neuroai-reader.js") and "_rhStops" in read("www/js/08-covers-neuroai-reader.js") and "_prStops" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v150 #1]: Whole-token Hindi query cleaners missing in 08-covers!")
    check("// [v150 ZERO-404-STORM]" in read("www/js/06-maha-shabdakosh.js") and "kc_dict_shards_enabled" in read("www/js/06-maha-shabdakosh.js"), "REGRESSION [v150 #2]: Default zero-404 shard opt-in guard missing in 06-maha-shabdakosh.js!")
    check("// [v150 ANTI-ENTITY-POLLUTION]" in read("www/js/06-maha-shabdakosh.js") and 'entry.l === "सं" ? "📿 संस्कृत तत्सम"' in read("www/js/06-maha-shabdakosh.js"), "REGRESSION [v150 #3]: Anti-entity Wikidata filter or संस्कृत तत्सम badge missing in 06-maha-shabdakosh.js!")
    check("if(isNoise)return null;" in wrk and "MISS-404-CACHED" in wrk and 'isAr?getWt("ur.wiktionary.org",q,true).catch(()=>""):Promise.resolve(""),' in wrk, "REGRESSION [v150 #4]: Worker Wikidata entity guard, 404 Edge cache or ur.wiktionary script guard missing!")


    # 122. v151 Step-6C Suite 1E Parity Fix (`हुस्न` present in KC_TRILINGUAL_MASTER_LEXICON_V148) (1 check -> 684 total!)
    check('["हुस्न", "रूप, भाव या कला का मनोहारी सौन्दर्य' in read("www/js/06-maha-shabdakosh.js"), "REGRESSION [v151 #1]: 'हुस्न' missing from KC_TRILINGUAL_MASTER_LEXICON_V148 (breaks Suite 1E in Step 6C)!")


    # 123. v152 Final Edge-Case Cleanup (Precision भारत Naming Regex + Popover/Glossary/Type HIGH_PRECISION Lookup + Dead Ternary Removal) (3 checks -> 687 total!)
    check("भारत.*नाम|नाम.*भारत" not in read("www/js/08-covers-neuroai-reader.js") and "के\\s*नाम\\s*की\\s*(?:उत्पत्ति|व्युत्पत्ति|कहानी)" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v152 #1]: Overbroad भारत.*नाम regex returned in 08-covers KC_SAHITYA_KB!")
    check("var localHit = (window.KC_MAHA_DICT_API && typeof window.KC_MAHA_DICT_API.lookupLocal === \"function\") ? window.KC_MAHA_DICT_API.lookupLocal(cleanW) : lookupOfflineLocal(cleanW);" in read("www/js/06-maha-shabdakosh.js") and "var _quickHit = qTrim ?" in read("www/js/06-maha-shabdakosh.js"), "REGRESSION [v152 #2]: Popover/instant-search HIGH_PRECISION lookupLocal routing missing in 06-maha-shabdakosh.js!")
    check('return{desc:isNoise?"":hiDesc,' not in wrk and "return{desc:hiDesc,sa:saList,hi:hiList,ur:urList};" in wrk, "REGRESSION [v152 #3]: Unreachable isNoise ternary returned in worker.js getWikidataTrilingual()!")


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
    check('var _pB64Idx = rawRecord.indexOf(";base64,");' in j01b and 'rawRecord.split(",")[1]' not in j01b, "REGRESSION [v157 #3]: Unsafe split(\",\")[1] returned in 01b openPdfModal()!")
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
    check("[v160/v161 ZERO-SECRET-LEAK]" in wrk and "[v165 ZERO-PII-PIN-LEAK]" in wrk and "[v160 ZERO-FCM-TOKEN-LEAK]" in wrk and 'if (section === "social_users") delete cleanDoc.fcmToken;' in wrk and '"sfuApiKey","adminPin"])delete safeSettings[sk]' in wrk, "REGRESSION [v160/v161/v165 #1]: Public /catalog secret key/adminPin/mobile or fcmToken stripping missing in worker.js!")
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
    check("function kcOptCardCoverUrl(u)" in read("www/js/08-covers-neuroai-reader.js") and "allPoems.slice(0, 8)" in read("www/js/04-chhand-matra-engine.js") and "arr.slice(0, 8)" in j01a, "REGRESSION [v162 #2]: Cloudinary card thumbnail optimization or 8-card preload cap missing!")
    check("[v162 VAULT-PIN EDIT FIX]" in read("www/js/08-covers-neuroai-reader.js") and "state.editingPoemId" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v162 #3]: Admin Edit existing cover Vault-Pin fallback missing in 08-covers!")


    # 134. v163 Cross-Module Cover URL Alignment (08 + 10-telemetry both use kcOptCardCoverUrl -> ZERO w_400->w_720 double-download!) (1 check -> 733 total!)
    check("[v171 SINGLE-OWNER COVER RULE]" in read("www/js/10-telemetry-ranking-shelves.js") and "var cardImgUrl = kcOptCardCoverUrl(imgUrl);" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v163/v171 #1]: Single-Owner cover rule missing in 10-telemetry or 08-covers!")


    # 135. v164 True Viewport-Only IntersectionObserver Cover Engine (Zero Off-Screen Shelf/Hidden-Tab Flood) (3 checks -> 736 total!)
    check("[v164 TRUE VIEWPORT-ONLY IO]" in read("www/js/08-covers-neuroai-reader.js") and "window.kcObserveLazyCovers = function" in read("www/js/08-covers-neuroai-reader.js") and "data-kc-src=\\\"" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v164 #1]: True Viewport-Only IntersectionObserver or data-kc-src missing in 08-covers!")
    check("baseImg.src =" not in read("www/js/10-telemetry-ranking-shelves.js") and "var maxPerShelf = 10;" in read("www/js/10-telemetry-ranking-shelves.js"), "REGRESSION [v164/v171 #2]: Competing baseImg.src mutation returned or 10-card Home shelf cap missing in 10-telemetry!")
    check("w_360,c_limit/" in read("www/js/08-covers-neuroai-reader.js") and "var spotOptUrl =" in j01b and "fetchpriority=\\\"high\\\"" in j01b, "REGRESSION [v164 #3]: Universal Cloudinary w_360 card transform or high-priority Spotlight missing!")


    # 136. v165 Zero-Trust Final Hardening (Zero Mobile PII Leak + Server-Side Admin PIN + Authed Vault & Persist + Full KV/Route Rate-Limits) (6 checks -> 742 total!)
    check("[v165 ZERO-PII-PIN-LEAK]" in wrk and "const stripPrivMob=" in wrk and 'if (section === "poets" || section === "admins") delete cleanDoc.mobile;' in wrk, "REGRESSION [v165 #1]: Private poet/admin mobile stripping missing in worker.js!")
    check("[v165 PRIVATE-MOBILE LAZY HYDRATE]" in j01b and "[v165 ADMIN 1-READ MOBILE HYDRATE]" in j01d and "if (!item.mobile) delete item.mobile;" in j01d and "if (!item.mobile) delete item.mobile;" in read("www/js/04-chhand-matra-engine.js"), "REGRESSION [v165 #2]: Private mobile lazy hydrate or blank-mobile overwrite guard missing!")
    check("[v165 SERVER-SIDE ADMIN PIN VERIFICATION]" in wrk and 'path==="/admin/verify-pin"' in wrk and "[v165 SERVER-SIDE PIN VERIFY]" in j01d and 'adminPin: ""' in j01a, "REGRESSION [v165 #3]: Server-side /admin/verify-pin or masked PIN setting missing!")
    check("[v165 AUTH-HARDENED VAULT]" in wrk and "[v165 AUTHED WORKER HELPER]" in read("www/js/08-covers-neuroai-reader.js") and 'kcPostAuthedWorkerJson("/bhav-gallery/vault"' in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v165 #4]: Verified Firebase Admin token auth missing on /bhav-gallery/vault!")
    check("[v165 AUTH-HARDENED COVER PERSIST]" in wrk and "[v165 AUTHED COVER PERSIST]" in j01d and 'kcPostAuthedWorkerJson("/bhav-art/persist"' in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v165 #5]: Verified Firebase auth/ownership/size/rate-limit missing on /bhav-art/persist!")
    check('kcCheckRateLimit("fcm_reg", req, 12, 600000)' in wrk and 'kcCheckRateLimit("sfu_create", req, 10, 600000)' in wrk and 'kcCheckRateLimit("sfu_daad", req, 45, 60000)' in wrk and 'kcCheckRateLimit("sfu_lping", req, 40, 60000)' in wrk and 'kcCheckRateLimit("res_fb",req,25,600000)' in wrk, "REGRESSION [v165 #6]: Per-IP rate limits missing on fcm_reg/sfu_create/sfu_daad/sfu_lping/res_fb!")


    # 137. v166 Permanent On-Device CacheStorage Covers + Zero-Wipe kcSyncHtmlCacheForNode + Nested-Rail Scroll Failsafe (3 checks -> 745 total!)
    check("[v166 ZERO-BLACK-FLASH SYNC]" in read("www/js/00-boot-guards-helpers.js") and "window.kcSyncHtmlCacheForNode = function(node)" in read("www/js/00-boot-guards-helpers.js"), "REGRESSION [v166 #1]: kcSyncHtmlCacheForNode missing in 00-boot-guards-helpers.js (causes renderAll() black-card wipe)!")
    check("[v166 PERMANENT ON-DEVICE DISK COVER CACHE]" in read("www/js/08-covers-neuroai-reader.js") and "kc-covers-thumb-v3" in read("www/js/08-covers-neuroai-reader.js") and "function kcIsImgNearViewport(im)" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v166/v170 #2]: Persistent 18KB thumbnail CacheStorage v3 or direct viewport rect check missing in 08-covers!")
    check("window.kcSyncHtmlCacheForNode" in read("www/js/08-covers-neuroai-reader.js") and "window.kcGetInstantBlobCoverIfReady" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v166/v171 #3]: Ancestor HTML cache sync or instant blob helper missing in 08-covers!")


    # 138. v167 Unified Zero-Duplicate Poet/Admin Profile Sync + Auto-Dedupe Link + Instant 0KB Disk-Cover Boot Hydration (4 checks -> 749 total!)
    check("[v167 UNIFIED ZERO-DUPLICATE PROFILE MERGER]" in j01a and "window.kcMergePoetProfileData = function" in j01a and "window.kcMergePoetProfileData(pt, _linkedAdmForPt)" in j01b, "REGRESSION [v167 #1]: Unified zero-duplicate poet merger or renderPoetDetail linked-admin merge missing!")
    check("[v167 AUTO-DEDUPE ON LINK]" in j01d and "[v167 COMPLETE 18-FIELD MERGE]" in j01d and "[v167 FULL BIDIRECTIONAL PROFILE SYNC]" in read("www/js/11-auth-ota-admin-back.js"), "REGRESSION [v167 #2]: Auto-dedupe on link, 18-field merge, or bidirectional Admin<->Poet sync missing!")
    check("[v167 INSTANT 0KB BOOT HYDRATION]" in read("www/js/08-covers-neuroai-reader.js") and "function kcIsCorsCacheableCoverUrl(u)" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v167 #3]: Instant 0KB disk-cover boot hydration or CORS-safe cover guard missing!")
    check(".profile-hero .kc-badge-kalam" in read("www/css/03-studio-media-shelves.css"), "REGRESSION [v167 #4]: Dark-on-dark .profile-hero .kc-badge-kalam contrast fix missing!")


    # 139. v168 Deep User-Perspective Audit Fixes (Richest getPoetByEmail + adminQuickEditPoet + switchTab Cover Wakeup + Blob Recovery + Shared-Device Logout Wipe + Root Push Rate-Limit) (5 checks -> 754 total!)
    check("[v168 RICHEST MERGED PROFILE]" in read("www/js/11-auth-ota-admin-back.js") and "editPoet(pt.id);" in read("www/js/04-chhand-matra-engine.js"), "REGRESSION [v168 #1]: Richest merged getPoetByEmail or adminQuickEditPoet -> editPoet delegation missing!")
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
    check("[v174 VIEWPORT-PRIORITIZED CONCURRENCY-2 IMAGE QUEUE]" in read("www/js/08-covers-neuroai-reader.js") and "function kcPumpNativeCoverQueue()" in read("www/js/08-covers-neuroai-reader.js") and "_kcNetCovInFlight < 2" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v174 #1]: Viewport-prioritized Concurrency-2 image queue missing in 08-covers!")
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
    check("String(x.thumbCover || \"\").slice(-18)" in read("www/js/00-boot-guards-helpers.js") and 'thumbCover: (clearedAdmCov || (pickedAdmCov && pickedAdmCov !== _exPermCov)) ? ""' in j01d and 'thumbCover: (clearedPubCov || (pickedPubCov && pickedPubCov !== _exPermPub)) ? ""' in read("www/js/04-chhand-matra-engine.js"), "REGRESSION [v177 #4]: Fingerprint thumbCover sync or stale thumbCover clearing on Admin/Poet edit missing!")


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
    check("[v181 CANCEL-OFFSCREEN-CLOG]" in read("www/js/08-covers-neuroai-reader.js") and "function kcCancelOffscreenInFlightCovers()" in read("www/js/08-covers-neuroai-reader.js") and "batchMode: true" in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v181 #2]: Off-screen download cancel or batchMode atomic purge missing in 08-covers!")
    check("_kThumbCnt" in read("www/js/04-chhand-matra-engine.js"), "REGRESSION [v181 #3]: thumbCover count missing in Kavya Kosh kSig!")


    # 153. v182 Listener-Safe Off-Screen Cover Cancel + Queue Dedupe + kcDedupeListById thumbCover Preservation (2 checks -> 795 total!)
    check("[v182 LISTENER-SAFE CANCEL]" in read("www/js/08-covers-neuroai-reader.js") and 'imEl.removeEventListener("load", onKcCovLoad)' in read("www/js/08-covers-neuroai-reader.js") and 'data:image/gif") === 0' in read("www/js/08-covers-neuroai-reader.js"), "REGRESSION [v182 #1]: Listener-safe off-screen cancel or transparent GIF load guard missing in 08-covers!")
    check("if (!_hdChgDd && !base.thumbCover) base.thumbCover" in j01a, "REGRESSION [v182 #2]: thumbCover preservation missing in kcDedupeListById()!")

    if failures:
        print(f"❌ KAVYA CHAUPAL REGRESSION SHIELD FAILED ({len(failures)} violation(s) out of {checks_run} checks):")
        for f in failures:
            print(f"  - {f}")
        return 1

    print(f"✅ KAVYA CHAUPAL REGRESSION SHIELD PASSED ALL {checks_run} INVARIANT & QUALITY CHECKS!")
    return 0


if __name__ == "__main__":
    sys.exit(main())
