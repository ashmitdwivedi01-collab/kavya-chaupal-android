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
    j01 = read("www/js/01-core-app.js")
    j02 = read("www/js/02-studio-pro.js")
    j04 = read("www/js/04-chhand-matra-engine.js")
    j08 = read("www/js/08-covers-neuroai-reader.js")
    j09 = read("www/js/09-swarsabha-and-engagement.js")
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
    check('window.KC_APP_VERSION = "1.0.1";' in idx, "www/index.html missing KC_APP_VERSION = 1.0.1")
    check("window.KC_ANDROID_VERSION_CODE = 2;" in idx, "www/index.html missing KC_ANDROID_VERSION_CODE = 2")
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
    check("ssPlayClipById" in j09 and "remoteVadAnalysers" in j09 and "ss-live-speaking-pill" in j09, "REGRESSION: Swar-Sabha Multi-Clip Recording or Remote Speaker VAD missing!")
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
    check("if (!ssState.activeRoomId || !ssIsUserHostOfRoom(ssState.activeRoom, me))" in j09 and "var amHostOrAdm = ssIsUserHostOfRoom(room, me);" in j09, "REGRESSION: Non-creator admin can end someone else's Swar-Sabha!")
    check("var vCtx = ensureRecAudioCtx();" in j09 and "anyOtherSpeaking" in j09 and "hadRealSignal" in j09, "REGRESSION: Swar-Sabha dual-AudioContext or silent-recording guard regressed!")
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
    check("sfuBootingUntilMs" in j09 and "&& remotePeer.sfuActive) return false;" in j09, "REGRESSION: SFU peers still opening redundant P2P connections!")
    check("SS_MAX_STAGE_SPEAKERS = 12" in j09 and "existingMine" in j09, "REGRESSION: 12-speaker cap or 1-room-per-creator anti-spam guard missing!")


    # 16. Evidence-Verified 7-Bug + Real Hardware 8K/4K/1080p Cinema Shield
    check("bodyObj !== undefined && bodyObj !== null" in wrk and "kavya-chaupal-flagship-v1-0-22" in wrk, "REGRESSION: Cloudflare SFU empty-body /sessions/new fix missing in worker.js!")
    check("ovlState.showLiveBug = !localRecordOnly;" in yml and "isHwEncoderSupported" in yml and "uSharpStrength" in yml, "REGRESSION: Hardware 8K/4K/1080p prober / GPU luma unsharp-mask / LIVE-bug hide missing!")
    check("getAvailableStorageMb" in yml and "signalEndOfInputStream" in yml, "REGRESSION: Storage free-space guard or clean EOS flush missing in KavyaRtmpLiveActivity!")
    check("MediaFormat.MIMETYPE_VIDEO_HEVC" in yml and "BITRATE_MODE_VBR" in yml and "TONEMAP_MODE_HIGH_QUALITY" in yml, "REGRESSION: 4K/8K HEVC, VBR, or Camera2 HQ Tonemap missing!")
    check("MediaStore.Downloads.EXTERNAL_CONTENT_URI" in yml, "REGRESSION: Android Downloads MediaStore fallback for .webm audio save missing!")
    check("kcPauseOtherReplayAudios" in j09 and "isShownInJustEnded" in j09, "REGRESSION: Swar-Sabha double replay echo mutex missing!")
    check("ssFilterPinPoemsInPlace" in j09 and "ss-pin-poem-search" in j09, "REGRESSION: मंच काव्य-पट्ट (pin drawer) poem search missing!")
    check("kcSaveOwnLocalProfileByEmail" in j01 and "kcFetchOwnPendingProfileFromCloud" in j01, "REGRESSION: New-user profile local+cloud persistence missing in 01-core!")
    check("diffSec <= 300" in read("www/js/10-telemetry-ranking-shelves.js") and "<= 300000" in read("www/js/10-telemetry-ranking-shelves.js") and "}, 90000);" in j01, "REGRESSION: 90s heartbeat / 5-min online window alignment missing!")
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
    check("sfu_pub_" in j09 and ".limit(150).onSnapshot" in j09 and "🟡 SFU तैयार" in j09, "REGRESSION: Cloudflare SFU zero-glare guards or limit(150) missing!")
    check("box-shadow: inset 0 0 36px" not in read("www/css/03-studio-media-shelves.css"), "REGRESSION: Heavy blurred inset box-shadow returned on Studio frame layers!")
    check("kcOneShotCollection(\"poets\", \"poets\", \"name\", 0);" in j01, "REGRESSION: Admin Studio fresh Firestore poets fetch missing!")


    # 19. Modular Workflow Architecture (no giant inline YAML blobs!)
    check(os.path.exists(os.path.join(ROOT, "scripts/configure-android-project.py")) and os.path.exists(os.path.join(ROOT, "scripts/prepare-play-aab.py")), "REGRESSION: Extracted build scripts missing!")
    check(os.path.isdir(os.path.join(ROOT, "native-src/android/java")) and len([f for f in os.listdir(os.path.join(ROOT, "native-src/android/java")) if f.endswith(".java")]) >= 12, "REGRESSION: native-src/android/java/ missing Java modules!")


    # 20. True 4K Portrait Hardware Encoding, Sticky Split-Live Studio, <30ms Instant Boot & Zero-Friction New Poet Flow
    check("encoderPortraitRotate90" in yml and "uOvlMvpMatrix" in yml and "setOrientationHint(90)" in yml, "REGRESSION: True 4K/8K portrait landscape-rotation hardware encoding missing!")
    check("android.media.MediaRecorder.class" in yml, "REGRESSION: Xiaomi/MIUI 4K MediaRecorder Camera2 size probe missing!")
    check("🎨 लाइव लुक" in j02 and "kcs18-ld-b-val" in j02 and "kc-studio-split-pin" not in j02, "REGRESSION: Full-width studio HUD or in-stage floating look drawer missing!")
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
    check('.orderBy("createdAt", "desc").limit(45)' in j09 and '.orderBy("createdAt", "desc").limit(20)' in j09, "REGRESSION: Chat/reactions Firestore limit guards missing!")
    check("🎙️ सीधे मंच पर लाएँ" in j09 and "👑 सीधे सह-सूत्रधार (Co-Host) बनाएँ" in j09, "REGRESSION: Direct 1-tap stage/cohost promotion missing!")
    check("rawDurMins <= 240" in j09, "REGRESSION: Archive 6685-minute zombie duration clamp missing!")
    check("showTeleprompterPoemPickerDialog" in yml and "showEditTeleprompterDialog" in yml and "kcBuildCompactPoemsForNativeTp" in j02, "REGRESSION: Native Secret Teleprompter Poem Picker or Edit/Paste missing!")
    check("pendingConfigJson.length() < 120000" in yml, "REGRESSION: MainActivity Intent Binder size guard (<120KB) missing!")

    if failures:
        print(f"❌ KAVYA CHAUPAL REGRESSION SHIELD FAILED ({len(failures)} violation(s) out of {checks_run} checks):")
        for f in failures:
            print(f"  - {f}")
        return 1

    print(f"✅ KAVYA CHAUPAL REGRESSION SHIELD PASSED ALL {checks_run} INVARIANT & QUALITY CHECKS!")
    return 0


if __name__ == "__main__":
    sys.exit(main())
