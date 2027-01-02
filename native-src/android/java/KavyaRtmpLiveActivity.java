package com.kavyachaupal.app;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.BroadcastReceiver;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.hardware.camera2.CameraAccessException;
import android.hardware.camera2.CameraCaptureSession;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraDevice;
import android.hardware.camera2.CameraManager;
import android.hardware.camera2.CameraMetadata;
import android.hardware.camera2.CaptureRequest;
import android.hardware.camera2.params.StreamConfigurationMap;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaCodec;
import android.media.MediaCodecInfo;
import android.media.MediaCodecList;
import android.os.StatFs;
import android.media.MediaFormat;
import android.content.ContentValues;
import android.media.MediaMuxer;
import android.media.MediaRecorder;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Environment;
import android.provider.MediaStore;
import java.io.File;
import java.io.FileInputStream;
import java.io.OutputStream;
import android.media.audiofx.AcousticEchoCanceler;
import android.media.audiofx.AutomaticGainControl;
import android.media.audiofx.NoiseSuppressor;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.Looper;
import android.util.Range;
import android.util.Size;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.Surface;
import android.view.SurfaceHolder;
import android.view.SurfaceView;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.ArrayAdapter;
import android.widget.EditText;
import android.widget.ListView;
import android.text.Editable;
import android.text.TextWatcher;
import android.widget.FrameLayout;
import android.widget.HorizontalScrollView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.SeekBar;
import android.widget.TextView;
import android.widget.Toast;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import java.nio.ByteBuffer;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicBoolean;
import org.json.JSONArray;
import org.json.JSONObject;

public class KavyaRtmpLiveActivity extends Activity implements KavyaRtmpPublisher.StatusListener {
    public static final String ACTION_FORCE_STOP = "com.kavyachaupal.app.STOP_RTMP_ACTIVITY";
    public static volatile boolean isBroadcastingNow = false;
    public static volatile String lastResultJson = "";
    public static volatile boolean pendingResultReady = false;
    public static volatile String pendingConfigJson = "";

    private static final int REQ_PERMS = 7821;
    private static final int AUDIO_SAMPLE_RATE = 44100;
    private static final int AUDIO_BITRATE_KBPS = 128;
    private static final int VIDEO_FPS = 30;

    private static final String[][] FRAMES = new String[][]{
        {"royal_gold", "🪔 स्वर्ण मंच"},
        {"tv_news", "📺 TV लाइव"},
        {"deepotsav", "🪔 दीपोत्सव"},
        {"kavi_sammelan", "🏛️ सम्मेलन"},
        {"manuscript", "📜 पांडुलिपि"},
        {"mehfil_night", "🌙 शब-ए-ग़ज़ल"},
        {"lotus_grace", "🪷 कमल मंच"},
        {"tiranga_pride", "🇮🇳 राष्ट्र वंदना"},
        {"cinema_bars", "🎬 सिनेमा"},
        {"clean", "🎯 साफ़"}
    };

    private static final String[] FILTER_NAMES = new String[]{
        "✨ रील्स HD", "☀️ स्वर्ण ग्लो", "🎬 शाही सिनेमा", "📷 मूल स्टॉक कैमरा"
    };

    private static final String[][] DEFAULT_TRACKS = new String[][]{
        {"kc_dhun_literary", "🪔 सारस्वत वातावरण", "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/stage-audio/literary_atmosphere.m4a"},
        {"kc_dhun_chand", "🌙 चाँद महफ़िल", "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/stage-audio/chand_mehfil.m4a"},
        {"kc_dhun_bansuri1", "🪈 गोधूलि बाँसुरी 1", "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/stage-audio/twilight_bansuri_1.m4a"},
        {"kc_dhun_bansuri2", "🪈 गोधूलि बाँसुरी 2", "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/stage-audio/twilight_bansuri_2.m4a"},
        {"kc_dhun_sitar", "🌧️ सावन सितार", "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/stage-audio/rainy_evening_sitar.m4a"},
        {"kc_dhun_subah", "🌅 सुबह का स्वर", "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/stage-audio/subah_ka_swar.m4a"},
        {"kc_dhun_kaal", "⏳ काल की आवाज़", "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/stage-audio/kaal_ki_awaaz.m4a"},
        {"kc_dhun_veer1", "🔥 वीर रस 1", "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/stage-audio/veer_ras_1.m4a"},
        {"kc_dhun_veer2", "🥁 वीर रस 2", "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev/stage-audio/veer_ras_2.m4a"}
    };

    private String liveTitle = "काव्य चौपाल — सजीव प्रसारण";
    private boolean localRecordOnly = false;
    private final Object muxerLock = new Object();
    private volatile MediaMuxer mediaMuxer = null;
    private volatile File localMp4File = null;
    private volatile int muxVideoTrack = -1;
    private volatile int muxAudioTrack = -1;
    private volatile boolean muxerStarted = false;
    private volatile boolean muxGotFirstVideoKey = false;
    private volatile long muxBasePtsUs = -1L;
    private volatile long muxAudioBasePtsUs = -1L;
    private volatile boolean muxRotate90Portrait = false;
    private volatile long muxLastVideoPtsUs = -1L;
    private volatile long muxLastAudioPtsUs = -1L;
    private volatile String savedGalleryDisplayName = "";
    private boolean isHorizontal = false;
    private String qualityPreset = "auto_max";
    private int initialFilterMode = 3;
    private boolean initialMirrorFront = true;
    private float initialBeautyLevel = 0.0f;
    private boolean initialAutoLight = false;
    private HandlerThread overlayThread;
    private volatile Handler overlayHandler;
    private String teleprompterText = "";
    private String initialMusicId = "";
    private String initialMusicName = "";
    private String initialMusicUrl = "";
    private float initialMusicVol = 0.34f;
    private boolean initialAutoDuck = true;
    private int initialAudioPreset = 0;
    private float initialDehazeLevel = 0.75f;
    private float initialBokehLevel = 0.0f;
    private boolean initialShowTeleprompter = false;
    private boolean tpOnlyMyPoems = false;
    private boolean tpTopPosition = true;
    private int lastInsetTop = 0;
    private int lastInsetBottom = 0;
    private boolean camSupportsAfContinuousVideo = true;
    private boolean camSupportsAfContinuousPic = false;
    private int camSensorOrientation = 270;
    private int camMaxAfRegions = 0;
    private int camMaxAeRegions = 0;
    private volatile long lastFaceAeUpdateMs = 0L;
    private volatile float lastFaceAeCx = -1f, lastFaceAeCy = -1f;
    private volatile CameraCaptureSession.CaptureCallback activeFaceCb = null;
    // [v285 THREAD-SAFE CAMERA2 REQUEST LOCK]: Prevents concurrent activeCapReq mutation between UI tap/EV/torch & camHandler faceCb!
    private final Object capReqLock = new Object();
    private LinearLayout topWrapRef = null;
    private final List<JSONObject> targetsCfg = new ArrayList<>();
    private final List<String[]> musicTracks = new ArrayList<>();
    private final List<String[]> appPoems = new ArrayList<>();
    private TextView tpTvRef;
    private float tpFontSp = 17f;

    private final KavyaBroadcastOverlayRenderer.OverlayState ovlState = new KavyaBroadcastOverlayRenderer.OverlayState();
    // [v283 ZERO-RACE VOLATILE TEARDOWN]: Shared cross-thread refs snapshotted locally before calls!
    private volatile KavyaBroadcastOverlayRenderer overlayRenderer;
    private volatile KavyaBroadcastAudioMixer audioMixer;

    private volatile int outW = 720;
    private volatile int outH = 1280;
    private volatile int videoBitrateKbps = 3400;
    private volatile String activeVideoMime = MediaFormat.MIMETYPE_VIDEO_AVC;
    private volatile String activeQualityBadge = "1080p";
    private int camW = 1920;
    private int camH = 1080;

    private SurfaceView previewView;
    private Surface previewSurface;
    private TextView statusPillTv;
    private TextView bitrateTv;
    private TextView vuPillTv;
    private LinearLayout targetsChipRow;
    private Button muteBtn;
    private Button musicDockBtn;
    private Button stageDockBtn;
    private Button tpDockBtn;
    private Button moreDockBtn;
    private Button mainActionBtn;
    private volatile AlertDialog activeSavingDlg;
    private TextView countdownChipTv;
    private FrameLayout countdownOverlay;
    private TextView countdownNumTv;
    private TextView countdownSubTv;
    private int countdownSec = 3;
    private volatile boolean countdownRunning = false;
    private int countdownLeft = 0;
    private boolean userTouchedMusicInPreview = false;
    private float tpScrollFrac = 0f;

    private LinearLayout activeDrawerContainer;
    private String openDrawer = ""; // "" | "music" | "stage" | "tp" | "more"
    private final java.util.HashMap<String, Integer> drawerScrollXMap = new java.util.HashMap<>();
    private volatile Uri directGalleryUri = null;
    private volatile android.os.ParcelFileDescriptor directGalleryPfd = null;
    private volatile String directGalleryDisplayName = "";
    private ScrollView tpOverlay;
    private Button tpPlayBtn;
    // [v273 2-MODE SCIENTIFIC TELEPROMPTER & VOLUME-KEY STANZA NAV]: Stanza mode (default) + Line-Height-Normalized Scroll + Optional Caption Bar!
    private boolean tpAutoScroll = false;
    private boolean tpStanzaMode = true;
    private int tpStanzaIdx = 0;
    private final List<String> tpStanzas = new ArrayList<>();
    private TextView tpStanzaCounterTv;
    private TextView tpNextPreviewTv;
    private Button tpModeBtn;
    private Button tpCapBtn;
    private float tpSpeed = 0.7f;
    private TextView musicStatusTv;

    private final Handler uiHandler = new Handler(Looper.getMainLooper());
    private HandlerThread camThread;
    private Handler camHandler;
    private CameraDevice cameraDevice;
    private CameraCaptureSession captureSession;
    private Surface glCameraInputSurface;
    private volatile KavyaGlEncoderBridge glBridge;
    private boolean isFrontCamera = true;
    private volatile boolean flipBusy = false;
    private volatile CaptureRequest.Builder activeCapReq;
    private int activeEvSteps = 0;
    private int stageDrawerSubTab = 0; // 0=Filter/Beauty, 1=Frames, 2=Overlays/Daad
    private int evMinSteps = -4, evMaxSteps = 4;
    private boolean camHasOis = false;
    private boolean camTorchOn = false;
    private float camZoomFactor = 1.0f;
    private float camMaxDigitalZoom = 1.0f;
    private android.graphics.Rect camSensorRect = null;

    private volatile MediaCodec videoEncoder;
    private volatile MediaCodec audioEncoder;
    private volatile AudioRecord audioRecord;
    private volatile NoiseSuppressor noiseSuppressor;
    private volatile AcousticEchoCanceler echoCanceler;
    private volatile AutomaticGainControl agcEffect;
    private volatile Thread startRecThread;
    private volatile Thread videoDrainThread;
    private volatile Thread audioRecThread;
    private volatile Thread audioDrainThread;
    private volatile boolean activityPaused = false;
    private final AtomicBoolean streaming = new AtomicBoolean(false);
    private final AtomicBoolean micMuted = new AtomicBoolean(false);
    private final AtomicBoolean activityClosing = new AtomicBoolean(false);
    private volatile float lastMicVu = 0f;

    private volatile long streamStartNs = 0L;
    private volatile long streamStartMs = 0L;
    private volatile boolean camDisconnectedByOs = false;
    private final Object codecReleaseLock = new Object();
    private final Object videoCodecLock = new Object();
    private final AtomicBoolean audioCaptureStopping = new AtomicBoolean(false);
    private volatile byte[] spsBytes = null;
    private volatile byte[] ppsBytes = null;
    private volatile byte[] lastSeqSps = null;
    private volatile byte[] lastSeqPps = null;
    private volatile byte[] cachedAvcSeq = null;
    private volatile byte[] cachedAacSeq = null;

    private final List<KavyaRtmpPublisher> publishers = new java.util.concurrent.CopyOnWriteArrayList<>();
    private final Map<String, TextView> targetChipMap = new ConcurrentHashMap<>();
    private final Map<String, String> targetLastDetailMap = new ConcurrentHashMap<>();

    private final BroadcastReceiver stopReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) { stopAndFinish(false); }
    };
    private boolean stopReceiverBound = false;

    private final Runnable timerRunnable = new Runnable() {
        @Override
        public void run() {
            if (!streaming.get()) return;
            long sec = Math.max(0L, (System.currentTimeMillis() - streamStartMs) / 1000L);
            if (statusPillTv != null) statusPillTv.setText(String.format(localRecordOnly ? "⏺️ REC  %02d:%02d" : "🔴 LIVE  %02d:%02d", sec / 60L, sec % 60L));
            int maxKbps = localRecordOnly ? videoBitrateKbps : 0;
            for (KavyaRtmpPublisher p : publishers) maxKbps = Math.max(maxKbps, p.getKbps());
            if (bitrateTv != null) {
                int dispW = (localRecordOnly && muxRotate90Portrait) ? outH : outW;
                int dispH = (localRecordOnly && muxRotate90Portrait) ? outW : outH;
                String shortQ = activeQualityBadge.contains("8K") ? "8K" : (activeQualityBadge.contains("4K") ? "4K" : (activeQualityBadge.contains("2K") ? "2K" : (activeQualityBadge.contains("1080") ? "1080p" : (activeQualityBadge.contains("720") ? "720p" : (activeQualityBadge.contains("480") ? "480p" : "HD")))));
                bitrateTv.setText(String.format("%s (%d×%d)", shortQ, dispW, dispH));
            }
            if (vuPillTv != null) {
                if (micMuted.get()) vuPillTv.setText("🔇 म्यूट");
                else vuPillTv.setText(lastMicVu > 0.25f ? "🎙️ ▮▮▮" : (lastMicVu > 0.08f ? "🎙️ ▮▮" : "🎙️ ▮"));
            }
            if (ovlState.daadUntilMs > 0L && System.currentTimeMillis() >= ovlState.daadUntilMs) {
                ovlState.daadUntilMs = 0L;
                ovlState.daadText = "";
                refreshBroadcastOverlay();
            }
            uiHandler.postDelayed(this, 600L);
        }
    };

    private final Runnable tpScrollRunnable = new Runnable() {
        @Override
        public void run() {
            if (!"tp".equals(openDrawer) || !tpAutoScroll || tpOverlay == null || activityClosing.get()) return;
            if (tpStanzaMode) return;
            // [v273 LINE-HEIGHT-NORMALIZED NATIVE SCROLL]: Identical 0.55 lines/sec standard matching Web Studio & Reader!
            float lhPx = (tpTvRef != null && tpTvRef.getLineHeight() > 10) ? (float) tpTvRef.getLineHeight() : (tpFontSp * getResources().getDisplayMetrics().scaledDensity * 1.4f);
            tpScrollFrac += (0.033f * lhPx * 0.55f * tpSpeed);
            int stepPx = (int) tpScrollFrac;
            if (stepPx >= 1) {
                tpScrollFrac -= stepPx;
                tpOverlay.scrollBy(0, stepPx);
            }
            uiHandler.postDelayed(this, 33L);
        }
    };

    private int dp(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        parseConfig();
        applyOutputResolution(isHorizontal, qualityPreset);
        if (getResources().getConfiguration().smallestScreenWidthDp < 600) {
            setRequestedOrientation(isHorizontal ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE : ActivityInfo.SCREEN_ORIENTATION_USER_PORTRAIT);
        }

        overlayRenderer = new KavyaBroadcastOverlayRenderer(this);
        audioMixer = new KavyaBroadcastAudioMixer(this, (tid, tname, playing, msgHi) -> uiHandler.post(() -> {
            if (musicStatusTv != null) musicStatusTv.setText(msgHi);
            if (musicDockBtn != null) {
                musicDockBtn.setText(playing ? "🎵 ON" : "🎵 संगीत");
            }
            updateDockActiveStyles();
        }));
        audioMixer.setMusicVolume(initialMusicVol);
        audioMixer.setAutoDuck(initialAutoDuck);
        audioMixer.setAudioPreset(initialAudioPreset);
        audioMixer.precacheTracksInBackground(musicTracks, 2, initialMusicId, initialMusicUrl);

        buildUi();
        try {
            IntentFilter flt = new IntentFilter(ACTION_FORCE_STOP);
            if (Build.VERSION.SDK_INT >= 33) registerReceiver(stopReceiver, flt, Context.RECEIVER_NOT_EXPORTED);
            else registerReceiver(stopReceiver, flt);
            stopReceiverBound = true;
        } catch (Throwable ignored) {}
        if (Build.VERSION.SDK_INT >= 33) {
            try {
                getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::confirmExitLive
                );
            } catch (Throwable ignored) {}
        }
        if (!hasPermissions()) {
            ActivityCompat.requestPermissions(this, new String[]{Manifest.permission.CAMERA, Manifest.permission.RECORD_AUDIO}, REQ_PERMS);
        }
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        KavyaGlEncoderBridge gCfg = glBridge;
        if (gCfg != null) {
            gCfg.updateDisplayRotation(getDisplayRotationDegrees());
            uiHandler.postDelayed(() -> {
                KavyaGlEncoderBridge gCfg2 = glBridge;
                if (gCfg2 != null) gCfg2.updateDisplayRotation(getDisplayRotationDegrees());
                applyDrawerGravityPosition();
            }, 200L);
        }
    }

    private void parseConfig() {
        String raw = pendingConfigJson;
        pendingConfigJson = "";
        if ((raw == null || raw.isEmpty()) && getIntent() != null) {
            String ex = getIntent().getStringExtra("configJson");
            if (ex != null) raw = ex;
            getIntent().removeExtra("configJson");
        }
        targetsCfg.clear();
        musicTracks.clear();
        appPoems.clear();
        for (String[] dt : DEFAULT_TRACKS) musicTracks.add(dt);

        try {
            if (raw != null && !raw.isEmpty()) {
                JSONObject o = new JSONObject(raw);
                liveTitle = o.optString("title", liveTitle);
                localRecordOnly = "local_record".equalsIgnoreCase(o.optString("mode", "rtmp"));
                ovlState.showLiveBug = !localRecordOnly;
                isHorizontal = "horizontal".equalsIgnoreCase(o.optString("orientation", "vertical"));
                qualityPreset = o.optString("quality", "auto_max");
                countdownSec = Math.max(0, Math.min(10, o.optInt("countdownSec", 3)));
                teleprompterText = o.optString("teleprompterText", "");
                tpStanzaMode = !"scroll".equalsIgnoreCase(o.optString("tpMode", "stanza"));
                initialShowTeleprompter = o.optBoolean("showTeleprompter", false);
                tpOnlyMyPoems = o.optBoolean("tpOnlyMyPoems", false);
                initialAudioPreset = Math.max(0, Math.min(2, o.optInt("audioPreset", 0)));
                initialDehazeLevel = (float) Math.max(0.0, Math.min(1.0, o.optDouble("dehazeLevel", 0.75)));
                initialBokehLevel = (float) Math.max(0.0, Math.min(1.0, o.optDouble("bokehLevel", 0.0)));
                ovlState.showCaptionBar = o.optBoolean("showCaptionBar", false);
                rebuildNativeTpStanzas();
                isFrontCamera = !"back".equalsIgnoreCase(o.optString("camera", "front"));
                initialFilterMode = Math.max(0, Math.min(3, o.optInt("filterMode", 3)));
                initialMirrorFront = o.optBoolean("mirrorFront", true);
                initialBeautyLevel = (float) Math.max(0.0, Math.min(1.0, o.optDouble("beautyLevel", 0.0) / 100.0));
                initialAutoLight = o.optBoolean("autoLight", false);

                // Studio Visual Branding Passed Directly from Web Studio Pro!
                ovlState.frameId = o.optString("frameTheme", "royal_gold");
                ovlState.showLogo = o.optBoolean("showLogo", false);
                ovlState.showLowerThird = o.optBoolean("showLowerThird", true);
                ovlState.lowerThirdStyle = o.optString("lowerThirdStyle", "royal");
                ovlState.poetName = o.optString("lowerThirdPoet", "काव्य चौपाल");
                ovlState.city = o.optString("lowerThirdCity", "");
                ovlState.poemTitle = o.optString("lowerThirdPoem", liveTitle);
                ovlState.showStagePoem = o.optBoolean("stagePoemVisible", false);
                ovlState.stagePoemTitle = o.optString("stagePoemTitle", "");
                ovlState.stagePoemText = o.optString("stagePoemText", "");

                initialMusicId = o.optString("activeMusicId", "");
                initialMusicName = o.optString("activeMusicName", "");
                initialMusicUrl = o.optString("activeMusicUrl", "");
                initialMusicVol = (float) o.optDouble("musicVolume", 0.34);
                initialAutoDuck = o.optBoolean("musicAutoDuck", true);

                JSONArray arr = o.optJSONArray("targets");
                if (arr != null) {
                    for (int i = 0; i < arr.length(); i++) {
                        JSONObject t = arr.optJSONObject(i);
                        if (t != null) targetsCfg.add(t);
                    }
                }
                JSONArray mArr = o.optJSONArray("musicTracks");
                if (mArr != null && mArr.length() > 0) {
                    musicTracks.clear();
                    for (int i = 0; i < mArr.length(); i++) {
                        JSONObject mt = mArr.optJSONObject(i);
                        if (mt != null && mt.optString("url", "").startsWith("http")) {
                            musicTracks.add(new String[]{
                                mt.optString("id", "m" + i),
                                mt.optString("name", "धुन"),
                                mt.optString("url", "")
                            });
                        }
                    }
                    if (musicTracks.isEmpty()) {
                        for (String[] dt : DEFAULT_TRACKS) musicTracks.add(dt);
                    }
                }
                JSONArray pArr = o.optJSONArray("poemsList");
                if (pArr != null) {
                    for (int i = 0; i < pArr.length(); i++) {
                        JSONObject po = pArr.optJSONObject(i);
                        if (po != null) {
                            String ptT = po.optString("title", "").trim();
                            String ptP = po.optString("poet", "").trim();
                            String ptC = po.optString("content", "").trim();
                            String ptM = po.optBoolean("mine", false) ? "1" : "0";
                            if (!ptT.isEmpty() && !ptC.isEmpty()) appPoems.add(new String[]{ptT, ptP, ptC, ptM});
                        }
                    }
                }
            }
        } catch (Throwable ignored) {}
    }

    // [v299 PER-RESOLUTION TIER PROFILES]: Dedicated bitrate & dimensions for 480p / 720p / 1080p / 2K-1440p / 4K / 8K (Front & Back)!
    private void applyOutputResolution(boolean horiz, String q) {
        int shortSide, longSide;
        if (localRecordOnly && ("8k".equalsIgnoreCase(q) || "auto_max".equalsIgnoreCase(q) || "4k".equalsIgnoreCase(q))) { shortSide = 2160; longSide = 3840; videoBitrateKbps = 36000; }
        else if (localRecordOnly && ("2k".equalsIgnoreCase(q) || "1440p".equalsIgnoreCase(q))) { shortSide = 1440; longSide = 2560; videoBitrateKbps = 24000; }
        else if (!localRecordOnly && ("8k".equalsIgnoreCase(q) || "auto_max".equalsIgnoreCase(q) || "4k".equalsIgnoreCase(q) || "2k".equalsIgnoreCase(q) || "1440p".equalsIgnoreCase(q))) { shortSide = 1080; longSide = 1920; videoBitrateKbps = 4800; }
        else if ("1080p".equalsIgnoreCase(q)) { shortSide = 1080; longSide = 1920; videoBitrateKbps = localRecordOnly ? 18000 : 4800; }
        else if ("480p".equalsIgnoreCase(q)) { shortSide = 480; longSide = 864; videoBitrateKbps = localRecordOnly ? 5000 : 1800; }
        else { shortSide = 720; longSide = 1280; videoBitrateKbps = localRecordOnly ? 10000 : 3400; }
        outW = horiz ? longSide : shortSide;
        outH = horiz ? shortSide : longSide;
    }

    private static int calcCameraResTier(int w, int h) {
        long px = (long) w * (long) h;
        if (px > 5500000L) return 3; // True 4K / 8K UHD
        if (px > 3000000L) return 2; // 2K / 1440p QHD
        if (px > 1200000L) return 1; // 1080p FHD (incl. 1080x2400 20:9!)
        return 0;                    // 480p / 720p HD
    }

    private boolean hasPermissions() {
        return ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED
            && ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_PERMS) {
            if (hasPermissions() && previewSurface != null) initCameraAndStream(previewSurface);
            else if (!hasPermissions()) {
                Toast.makeText(this, "लाइव के लिए कैमरा व माइक अनुमति आवश्यक है।", Toast.LENGTH_LONG).show();
                finish();
            }
        }
    }

    private void refreshBroadcastOverlay() {
        if (overlayRenderer == null || glBridge == null || activityClosing.get()) return;
        Handler oh = overlayHandler;
        if (oh == null) return;
        // Coalesce rapid frame taps (latest-wins!) on a background thread -> ZERO UI freeze!
        oh.removeCallbacksAndMessages(null);
        final String fId = ovlState.frameId;
        final boolean sLogo = ovlState.showLogo;
        final boolean sLive = ovlState.showLiveBug;
        final boolean sLt = ovlState.showLowerThird;
        final String ltSty = ovlState.lowerThirdStyle;
        final String poet = ovlState.poetName;
        final String city = ovlState.city;
        final String pTtl = ovlState.poemTitle;
        final boolean sPoem = ovlState.showStagePoem;
        final String spTtl = ovlState.stagePoemTitle;
        final String spTxt = ovlState.stagePoemText;
        final String daad = ovlState.daadText;
        final long daadU = ovlState.daadUntilMs;
        final boolean sCap = ovlState.showCaptionBar;
        final String capTxt = ovlState.captionText;
        final int ow = isHorizontal ? 1280 : 720;
        final int ohPx = isHorizontal ? 720 : 1280;
        oh.post(() -> {
            KavyaBroadcastOverlayRenderer ovr = overlayRenderer;
            KavyaGlEncoderBridge gb = glBridge;
            if (activityClosing.get() || ovr == null || gb == null) return;
            try {
                KavyaBroadcastOverlayRenderer.OverlayState snap = new KavyaBroadcastOverlayRenderer.OverlayState();
                snap.frameId = fId; snap.showLogo = sLogo; snap.showLiveBug = sLive;
                snap.showLowerThird = sLt; snap.lowerThirdStyle = ltSty;
                snap.poetName = poet; snap.city = city; snap.poemTitle = pTtl;
                snap.showStagePoem = sPoem; snap.stagePoemTitle = spTtl; snap.stagePoemText = spTxt;
                snap.daadText = daad; snap.daadUntilMs = daadU;
                snap.showCaptionBar = sCap; snap.captionText = capTxt;
                Bitmap bmp = ovr.render(ow, ohPx, snap);
                KavyaGlEncoderBridge gb2 = glBridge;
                if (bmp != null) {
                    if (!activityClosing.get() && gb2 != null) {
                        gb2.setOverlayBitmap(bmp);
                    } else if (!bmp.isRecycled()) {
                        try { bmp.recycle(); } catch (Throwable ignoredRc) {}
                    }
                }
            } catch (Throwable ignored) {}
        });
    }

    private void buildUi() {
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);

        previewView = new SurfaceView(this);
        previewView.getHolder().addCallback(new SurfaceHolder.Callback() {
            @Override
            public void surfaceCreated(SurfaceHolder holder) {
                if (activityClosing.get()) return;
                previewSurface = holder.getSurface();
                KavyaGlEncoderBridge gSc = glBridge;
                if (gSc != null) {
                    gSc.replacePreviewSurface(previewSurface, previewView.getWidth(), previewView.getHeight());
                    gSc.updateDisplayRotation(getDisplayRotationDegrees());
                } else if (hasPermissions()) {
                    initCameraAndStream(previewSurface);
                }
            }
            @Override
            public void surfaceChanged(SurfaceHolder holder, int format, int width, int height) {
                KavyaGlEncoderBridge gCh = glBridge;
                if (gCh != null && !activityClosing.get()) {
                    gCh.updatePreviewSize(width, height);
                    gCh.updateDisplayRotation(getDisplayRotationDegrees());
                }
            }
            @Override
            public void surfaceDestroyed(SurfaceHolder holder) {
                previewSurface = null;
                KavyaGlEncoderBridge gDs = glBridge;
                if (gDs != null) gDs.replacePreviewSurface(null, 2, 2);
            }
        });
        // [v287 CLEAN-TAP-ONLY METER/FOCUS]: Rejects swipes/drags so accidental gestures never trigger exposure jumps!
        final float[] tapDown = new float[2];
        final long[] tapDownMs = new long[1];
        previewView.setOnTouchListener((v, ev) -> {
            if (ev == null) return false;
            int act = ev.getAction();
            if (act == MotionEvent.ACTION_DOWN) {
                tapDown[0] = ev.getX(); tapDown[1] = ev.getY(); tapDownMs[0] = System.currentTimeMillis();
                return true;
            }
            if (act == MotionEvent.ACTION_UP) {
                float dx = Math.abs(ev.getX() - tapDown[0]);
                float dy = Math.abs(ev.getY() - tapDown[1]);
                if (dx < dp(16) && dy < dp(16) && (System.currentTimeMillis() - tapDownMs[0]) < 420L) {
                    triggerTapMeterAndFocus(ev.getX(), ev.getY(), v.getWidth(), v.getHeight());
                }
                return true;
            }
            return true;
        });
        root.addView(previewView, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));

        // Top Telemetry Bar (NOT encoded into stream; only visible to host!)
        LinearLayout topWrap = new LinearLayout(this);
        topWrapRef = topWrap;
        topWrap.setOrientation(LinearLayout.VERTICAL);
        topWrap.setClickable(true);
        topWrap.setPadding(dp(10), dp(12), dp(10), dp(6));

        LinearLayout row1 = new LinearLayout(this);
        row1.setOrientation(LinearLayout.HORIZONTAL);
        row1.setGravity(Gravity.CENTER_VERTICAL);
        statusPillTv = makePill(localRecordOnly ? "🎥 तैयार • प्रीव्यू" : "📡 लाइव तैयार", "#CC2B070D", "#FEF08A", "#F7DC8B");
        row1.addView(statusPillTv);
        vuPillTv = makePill("🎙️ ▮", "#CC2B070D", "#86EFAC", "#C6922C");
        LinearLayout.LayoutParams vuLp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        vuLp.leftMargin = dp(6);
        row1.addView(vuPillTv, vuLp);
        countdownChipTv = makePill("⏱️ " + countdownSec + "s", "#CC4A0B12", "#FEF08A", "#F7DC8B");
        LinearLayout.LayoutParams cdLp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        cdLp.leftMargin = dp(6);
        countdownChipTv.setOnClickListener(v -> {
            if (streaming.get() || countdownRunning) return;
            countdownSec = (countdownSec == 3) ? 5 : ((countdownSec == 5) ? 10 : ((countdownSec == 10) ? 0 : 3));
            countdownChipTv.setText("⏱️ " + countdownSec + "s");
            Toast.makeText(this, countdownSec > 0 ? ("⏱️ टाइमर: " + countdownSec + " सेकंड") : "⏱️ तुरंत शुरू (0s)", Toast.LENGTH_SHORT).show();
        });
        row1.addView(countdownChipTv, cdLp);
        row1.addView(new View(this), new LinearLayout.LayoutParams(0, 1, 1f));
        bitrateTv = makePill(outW + "×" + outH, "#CC2B070D", "#F7DC8B", "#C6922C");
        row1.addView(bitrateTv);
        topWrap.addView(row1);

        targetsChipRow = new LinearLayout(this);
        targetsChipRow.setOrientation(LinearLayout.HORIZONTAL);
        LinearLayout.LayoutParams tcLp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        tcLp.topMargin = dp(6);
        topWrap.addView(targetsChipRow, tcLp);
        root.addView(topWrap, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.WRAP_CONTENT, Gravity.TOP));

        // Dynamic Studio Drawer Container (Music / Stage Frames & Graphics / Teleprompter / Tools)
        // [v292 ZERO TOUCH FALL-THROUGH]: Swallows drawer/dock padding taps so preview Tap-to-Focus never fires accidentally!
        activeDrawerContainer = new LinearLayout(this);
        activeDrawerContainer.setOrientation(LinearLayout.VERTICAL);
        activeDrawerContainer.setClickable(true);
        GradientDrawable drBg = new GradientDrawable();
        drBg.setColor(Color.parseColor("#B81B0509"));
        drBg.setCornerRadius(dp(16));
        drBg.setStroke(dp(1), Color.parseColor("#BBF7DC8B"));
        activeDrawerContainer.setBackground(drBg);
        activeDrawerContainer.setPadding(dp(11), dp(9), dp(11), dp(10));
        activeDrawerContainer.setVisibility(View.GONE);
        FrameLayout.LayoutParams drLp = new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.WRAP_CONTENT, Gravity.BOTTOM);
        drLp.leftMargin = dp(10); drLp.rightMargin = dp(10); drLp.bottomMargin = dp(80);
        root.addView(activeDrawerContainer, drLp);

        // Clean 6-Button Broadcast Studio Bottom Console
        LinearLayout dock = new LinearLayout(this);
        dock.setOrientation(LinearLayout.HORIZONTAL);
        dock.setClickable(true);
        dock.setGravity(Gravity.CENTER);
        dock.setPadding(dp(6), dp(10), dp(6), dp(16));
        dock.setBackground(new GradientDrawable(GradientDrawable.Orientation.BOTTOM_TOP, new int[]{Color.parseColor("#D9180408"), Color.parseColor("#00000000")}));

        muteBtn = makeDockBtn("🎙️", "#4A0B12", "#F7DC8B", 0.9f);
        muteBtn.setOnClickListener(v -> toggleMute());
        dock.addView(muteBtn);

        musicDockBtn = makeDockBtn("🎵 संगीत", "#4A0B12", "#F7DC8B", 1.15f);
        musicDockBtn.setOnClickListener(v -> toggleStudioDrawer("music"));
        dock.addView(musicDockBtn);

        stageDockBtn = makeDockBtn("✨ ब्यूटी", "#4A0B12", "#F7DC8B", 1.15f);
        stageDockBtn.setOnClickListener(v -> toggleStudioDrawer("stage"));
        dock.addView(stageDockBtn);

        tpDockBtn = makeDockBtn("📜 पाठ", "#4A0B12", "#F7DC8B", 1.0f);
        tpDockBtn.setOnClickListener(v -> toggleStudioDrawer("tp"));
        dock.addView(tpDockBtn);

        moreDockBtn = makeDockBtn("⋯", "#4A0B12", "#F7DC8B", 0.85f);
        moreDockBtn.setOnClickListener(v -> toggleStudioDrawer("more"));
        dock.addView(moreDockBtn);

        mainActionBtn = makeDockBtn(localRecordOnly ? "⏺️ शुरू" : "🔴 लाइव", localRecordOnly ? "#15803D" : "#B91C1C", localRecordOnly ? "#86EFAC" : "#FCA5A5", 1.3f);
        mainActionBtn.setOnClickListener(v -> onMainRecordOrLiveBtnTapped());
        dock.addView(mainActionBtn);

        root.addView(dock, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.WRAP_CONTENT, Gravity.BOTTOM));

        // [v223 NATIVE 3-2-1 COUNTDOWN OVERLAY]: Lets user prepare posture/framing before recording or RTMP Live begins!
        countdownOverlay = new FrameLayout(this);
        countdownOverlay.setBackgroundColor(Color.parseColor("#99140407"));
        countdownOverlay.setVisibility(View.GONE);
        countdownOverlay.setClickable(true);
        LinearLayout cdCol = new LinearLayout(this);
        cdCol.setOrientation(LinearLayout.VERTICAL);
        cdCol.setGravity(Gravity.CENTER);
        countdownNumTv = new TextView(this);
        countdownNumTv.setText("3");
        countdownNumTv.setTextColor(Color.parseColor("#FEF08A"));
        countdownNumTv.setTextSize(84f);
        countdownNumTv.setTypeface(null, Typeface.BOLD);
        countdownNumTv.setGravity(Gravity.CENTER);
        cdCol.addView(countdownNumTv);
        countdownSubTv = new TextView(this);
        countdownSubTv.setText(localRecordOnly ? "तैयार हो जाइए… रिकॉर्डिंग शुरू हो रही है" : "तैयार हो जाइए… लाइव शुरू हो रहा है");
        countdownSubTv.setTextColor(Color.WHITE);
        countdownSubTv.setTextSize(15f);
        countdownSubTv.setTypeface(null, Typeface.BOLD);
        countdownSubTv.setGravity(Gravity.CENTER);
        countdownSubTv.setPadding(dp(16), dp(6), dp(16), dp(16));
        cdCol.addView(countdownSubTv);
        Button cancelCdBtn = makeChipBtn("✕ रद्द करें", "#991B1B", "#FCA5A5");
        cancelCdBtn.setOnClickListener(v -> cancelPreStartCountdown());
        cdCol.addView(cancelCdBtn);
        countdownOverlay.addView(cdCol, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.WRAP_CONTENT, FrameLayout.LayoutParams.WRAP_CONTENT, Gravity.CENTER));
        root.addView(countdownOverlay, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));

        root.setOnApplyWindowInsetsListener((v, insets) -> {
            try {
                int t = 0, b = 0, l = 0, r = 0;
                if (Build.VERSION.SDK_INT >= 30) {
                    android.graphics.Insets sb = insets.getInsets(android.view.WindowInsets.Type.systemBars() | android.view.WindowInsets.Type.displayCutout());
                    l = sb.left; t = sb.top; r = sb.right; b = sb.bottom;
                } else {
                    l = insets.getSystemWindowInsetLeft(); t = insets.getSystemWindowInsetTop();
                    r = insets.getSystemWindowInsetRight(); b = insets.getSystemWindowInsetBottom();
                }
                lastInsetTop = t;
                lastInsetBottom = b;
                topWrap.setPadding(dp(10) + l, dp(8) + t, dp(10) + r, dp(4));
                dock.setPadding(dp(6) + l, dp(8), dp(6) + r, dp(12) + b);
                applyDrawerGravityPosition();
            } catch (Throwable ignored) {}
            return insets;
        });

        setContentView(root);
    }

    private void toggleStudioDrawer(String which) {
        if (activityClosing.get() || activeDrawerContainer == null) return;
        if (which.equals(openDrawer)) {
            openDrawer = "";
            tpAutoScroll = false;
            uiHandler.removeCallbacks(tpScrollRunnable);
            tpTvRef = null; tpNextPreviewTv = null; tpStanzaCounterTv = null;
            activeDrawerContainer.setVisibility(View.GONE);
            activeDrawerContainer.removeAllViews();
            updateDockActiveStyles();
            return;
        }
        openDrawer = which;
        tpAutoScroll = false;
        uiHandler.removeCallbacks(tpScrollRunnable);
        tpTvRef = null; tpNextPreviewTv = null; tpStanzaCounterTv = null;
        activeDrawerContainer.removeAllViews();
        applyDrawerGravityPosition();
        activeDrawerContainer.setVisibility(View.VISIBLE);

        if ("music".equals(which)) buildMusicDrawer();
        else if ("stage".equals(which)) buildStageDrawer();
        else if ("tp".equals(which)) buildTeleprompterDrawer();
        else buildMoreToolsDrawer();
        updateDockActiveStyles();
    }

    // [v284 TOP LENS-LINE TELEPROMPTER]: Positions teleprompter directly beneath front camera lens (Gravity.TOP) so eye contact stays natural!
    private void applyDrawerGravityPosition() {
        if (activeDrawerContainer == null) return;
        FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) activeDrawerContainer.getLayoutParams();
        if (lp == null) return;
        if ("tp".equals(openDrawer) && tpTopPosition) {
            lp.gravity = Gravity.TOP;
            int hdrH = (topWrapRef != null && topWrapRef.getHeight() > 0) ? (topWrapRef.getHeight() + dp(2)) : (lastInsetTop + dp(localRecordOnly ? 56 : 86));
            lp.topMargin = Math.max(lastInsetTop + dp(52), hdrH);
            lp.bottomMargin = 0;
        } else {
            lp.gravity = Gravity.BOTTOM;
            lp.topMargin = 0;
            lp.bottomMargin = dp(76) + lastInsetBottom;
        }
        activeDrawerContainer.setLayoutParams(lp);
    }

    private void styleBtnBg(Button b, String bgHex, String strokeHex, int radiusDp, int strokeDp) {
        if (b == null) return;
        GradientDrawable gd = new GradientDrawable();
        gd.setColor(Color.parseColor(bgHex));
        gd.setCornerRadius(dp(radiusDp));
        gd.setStroke(dp(strokeDp), Color.parseColor(strokeHex));
        b.setBackground(gd);
    }

    private void updateDockActiveStyles() {
        boolean musPlay = (audioMixer != null && audioMixer.getActiveTrackId() != null && !audioMixer.getActiveTrackId().isEmpty());
        styleBtnBg(musicDockBtn, "music".equals(openDrawer) ? "#B45309" : (musPlay ? "#15803D" : "#4A0B12"), "music".equals(openDrawer) ? "#FEF08A" : (musPlay ? "#86EFAC" : "#F7DC8B"), 14, "music".equals(openDrawer) ? 2 : 1);
        styleBtnBg(stageDockBtn, "stage".equals(openDrawer) ? "#B45309" : "#4A0B12", "stage".equals(openDrawer) ? "#FEF08A" : "#F7DC8B", 14, "stage".equals(openDrawer) ? 2 : 1);
        styleBtnBg(tpDockBtn, "tp".equals(openDrawer) ? "#B45309" : "#4A0B12", "tp".equals(openDrawer) ? "#FEF08A" : "#F7DC8B", 14, "tp".equals(openDrawer) ? 2 : 1);
        styleBtnBg(moreDockBtn, "more".equals(openDrawer) ? "#B45309" : "#4A0B12", "more".equals(openDrawer) ? "#FEF08A" : "#F7DC8B", 14, "more".equals(openDrawer) ? 2 : 1);
        styleBtnBg(muteBtn, micMuted.get() ? "#DC2626" : "#4A0B12", micMuted.get() ? "#FCA5A5" : "#F7DC8B", 14, micMuted.get() ? 2 : 1);
    }

    private void attachDrawerScrollMemory(final HorizontalScrollView hsv, final String key) {
        if (hsv == null || key == null) return;
        Integer saved = drawerScrollXMap.get(key);
        if (saved != null && saved > 0) {
            final int sx = saved;
            hsv.post(() -> { try { hsv.scrollTo(sx, 0); } catch (Throwable ignored) {} });
        }
        try {
            hsv.getViewTreeObserver().addOnScrollChangedListener(() -> {
                try { drawerScrollXMap.put(key, hsv.getScrollX()); } catch (Throwable ignored) {}
            });
        } catch (Throwable ignored) {}
    }

    private void buildMusicDrawer() {
        LinearLayout hdr = makeDrawerHeader("🎵 मंच बैकग्राउंड संगीत (लाइव ऑडियो में मिक्स)");
        activeDrawerContainer.addView(hdr);

        // [v293 ZERO-DOUBLE-READ SNAPSHOTS]: Local volatile snapshot eliminates any UI-vs-stopThread NPE!
        final KavyaBroadcastAudioMixer amInit = audioMixer;
        musicStatusTv = new TextView(this);
        String curNm = amInit != null ? amInit.getActiveTrackName() : "";
        musicStatusTv.setText(curNm.isEmpty() ? "कोई धुन चुनें — सीधे लाइव दर्शकों को सुनाई देगी" : ("🎵 चालू: " + curNm));
        musicStatusTv.setTextColor(Color.parseColor("#86EFAC"));
        musicStatusTv.setTextSize(11.5f);
        musicStatusTv.setPadding(0, dp(2), 0, dp(6));
        activeDrawerContainer.addView(musicStatusTv);

        // Horizontal scroll of all 9 Official Kavya Chaupal Dhuns + Stop button
        HorizontalScrollView hsv = new HorizontalScrollView(this);
        hsv.setHorizontalScrollBarEnabled(false);
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);

        Button stopMus = makeChipBtn("⏹️ बन्द करें", "#991B1B", "#FCA5A5");
        stopMus.setOnClickListener(v -> {
            userTouchedMusicInPreview = true;
            KavyaBroadcastAudioMixer amSt = audioMixer;
            if (amSt != null) amSt.stopMusic();
            Toast.makeText(this, "⏹️ बैकग्राउण्ड संगीत बन्द", Toast.LENGTH_SHORT).show();
            toggleStudioDrawer(""); toggleStudioDrawer("music");
        });
        row.addView(stopMus);

        String activeId = amInit != null ? amInit.getActiveTrackId() : "";
        for (String[] tr : musicTracks) {
            final String tid = tr[0], tnm = tr[1], turl = tr[2];
            boolean isOn = tid.equals(activeId);
            Button tb = makeChipBtn((isOn ? "🔊 " : "▶ ") + tnm, isOn ? "#15803D" : "#5B1118", isOn ? "#86EFAC" : "#F3D47E");
            tb.setOnClickListener(v -> {
                userTouchedMusicInPreview = true;
                KavyaBroadcastAudioMixer amTr = audioMixer;
                if (amTr != null) {
                    if (tid.equals(amTr.getActiveTrackId())) amTr.stopMusic();
                    else amTr.startTrack(tid, tnm, turl);
                    toggleStudioDrawer(""); toggleStudioDrawer("music");
                }
            });
            row.addView(tb);
        }
        hsv.addView(row);
        attachDrawerScrollMemory(hsv, "music");
        activeDrawerContainer.addView(hsv);

        // Volume slider (5%-80%) + Plain-Hindi Auto-Lower toggle
        LinearLayout volRow = new LinearLayout(this);
        volRow.setOrientation(LinearLayout.HORIZONTAL);
        volRow.setGravity(Gravity.CENTER_VERTICAL);
        volRow.setPadding(0, dp(8), 0, 0);

        final TextView vLbl = new TextView(this);
        int initPct = Math.round((amInit != null ? amInit.getMusicVolume() : 0.34f) * 100f);
        vLbl.setText("🔊 " + initPct + "%");
        vLbl.setTextColor(Color.parseColor("#FEF08A"));
        vLbl.setTextSize(11.5f);
        volRow.addView(vLbl);

        SeekBar sb = new SeekBar(this);
        sb.setMax(80);
        sb.setProgress(Math.max(5, Math.min(80, initPct)));
        sb.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            @Override public void onProgressChanged(SeekBar s, int prog, boolean fromUser) {
                int p = Math.max(5, prog);
                vLbl.setText("🔊 " + p + "%");
                KavyaBroadcastAudioMixer amVol = audioMixer;
                if (amVol != null) amVol.setMusicVolume(p / 100f);
            }
            @Override public void onStartTrackingTouch(SeekBar s) {}
            @Override public void onStopTrackingTouch(SeekBar s) {}
        });
        volRow.addView(sb, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f));

        boolean initDuck = (amInit != null && amInit.isAutoDuck());
        final Button duckBtn = makeChipBtn(initDuck ? "🎚️ स्वतः धीमा: ON" : "🎚️ स्वतः धीमा: OFF", initDuck ? "#15803D" : "#3B0A10", initDuck ? "#86EFAC" : "#FCA5A5");
        duckBtn.setOnClickListener(v -> {
            KavyaBroadcastAudioMixer amDk = audioMixer;
            if (amDk != null) {
                boolean nv = !amDk.isAutoDuck();
                amDk.setAutoDuck(nv);
                duckBtn.setText(nv ? "🎚️ स्वतः धीमा: ON" : "🎚️ स्वतः धीमा: OFF");
                styleBtnBg(duckBtn, nv ? "#15803D" : "#3B0A10", nv ? "#86EFAC" : "#FCA5A5", 99, nv ? 2 : 1);
                Toast.makeText(this, nv ? "🎚️ बोलते समय संगीत कोमलता से धीमा होगा ✓" : "🎚️ संगीत एकसमान आवाज़ में बजेगा", Toast.LENGTH_SHORT).show();
            }
        });
        volRow.addView(duckBtn);
        activeDrawerContainer.addView(volRow);

        // [v284 1-TAP 3-MODE NOISE REDUCTION PRESETS] + [v290 NARROW-SCREEN HSCROLL]: Never clips 3rd preset chip on 320-360dp phones!
        HorizontalScrollView nrHsv = new HorizontalScrollView(this);
        nrHsv.setHorizontalScrollBarEnabled(false);
        LinearLayout nrRow = new LinearLayout(this);
        nrRow.setOrientation(LinearLayout.HORIZONTAL);
        nrRow.setGravity(Gravity.CENTER_VERTICAL);
        nrRow.setPadding(0, dp(6), 0, 0);
        TextView nrLbl = new TextView(this);
        nrLbl.setText("🎙️ शोर-रोधी:");
        nrLbl.setTextColor(Color.parseColor("#FDE68A"));
        nrLbl.setTextSize(11.5f);
        nrLbl.setPadding(0, 0, dp(6), 0);
        nrRow.addView(nrLbl);
        int curPr = (amInit != null) ? amInit.getAudioPreset() : initialAudioPreset;
        final String[] nrNames = new String[]{"🏠 इंडोर", "🌬️ आउटडोर", "🎵 महफ़िल"};
        final Button[] nrBtns = new Button[3];
        for (int pi = 0; pi < 3; pi++) {
            final int pIdx = pi;
            boolean pAct = (curPr == pi);
            Button pb = makeChipBtn(nrNames[pi], pAct ? "#15803D" : "#3B0A10", pAct ? "#86EFAC" : "#F3D47E");
            nrBtns[pi] = pb;
            pb.setOnClickListener(v -> {
                initialAudioPreset = pIdx;
                KavyaBroadcastAudioMixer amPr = audioMixer;
                if (amPr != null) amPr.setAudioPreset(pIdx);
                for (int k = 0; k < 3; k++) {
                    boolean sel = (k == pIdx);
                    styleBtnBg(nrBtns[k], sel ? "#15803D" : "#3B0A10", sel ? "#86EFAC" : "#F3D47E", 99, sel ? 2 : 1);
                }
                Toast.makeText(this, "🎙️ ऑडियो मोड: " + nrNames[pIdx] + " सक्रिय ✓", Toast.LENGTH_SHORT).show();
            });
            nrRow.addView(pb);
        }
        nrHsv.addView(nrRow);
        activeDrawerContainer.addView(nrHsv);
    }

    private void buildStageDrawer() {
        // Ultra-Compact 3-Tab Reels-Style Native Drawer (~110dp total -> 80%+ of camera face stays 100% clear!)
        LinearLayout tabRow = new LinearLayout(this);
        tabRow.setOrientation(LinearLayout.HORIZONTAL);
        tabRow.setGravity(Gravity.CENTER_VERTICAL);
        tabRow.setPadding(0, 0, 0, dp(5));
        HorizontalScrollView tabHsv = new HorizontalScrollView(this);
        tabHsv.setHorizontalScrollBarEnabled(false);
        LinearLayout tabInner = new LinearLayout(this);
        tabInner.setOrientation(LinearLayout.HORIZONTAL);
        String[] subTabs = new String[]{"✨ फ़िल्टर व ब्यूटी", "🖼️ 10 फ़्रेम", "🏷️ पट्टी व दाद"};
        for (int ti = 0; ti < subTabs.length; ti++) {
            final int tIdx = ti;
            boolean activeT = (stageDrawerSubTab == tIdx);
            Button tb = makeChipBtn(subTabs[ti], activeT ? "#B45309" : "#3B0A10", activeT ? "#FEF08A" : "#C6922C");
            tb.setOnClickListener(v -> {
                stageDrawerSubTab = tIdx;
                toggleStudioDrawer(""); toggleStudioDrawer("stage");
            });
            tabInner.addView(tb);
        }
        tabHsv.addView(tabInner);
        tabRow.addView(tabHsv, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f));
        Button clsBtn = makeChipBtn("✕", "#4A0B12", "#FCA5A5");
        clsBtn.setOnClickListener(v -> toggleStudioDrawer(""));
        tabRow.addView(clsBtn);
        activeDrawerContainer.addView(tabRow);

        if (stageDrawerSubTab == 1) {
            HorizontalScrollView fhsv = new HorizontalScrollView(this);
            fhsv.setHorizontalScrollBarEnabled(false);
            LinearLayout frow = new LinearLayout(this);
            frow.setOrientation(LinearLayout.HORIZONTAL);
            for (String[] fr : FRAMES) {
                final String fid = fr[0], flbl = fr[1];
                boolean on = fid.equals(ovlState.frameId);
                Button fb = makeChipBtn(flbl, on ? "#B45309" : "#4A0B12", on ? "#FEF08A" : "#C6922C");
                fb.setOnClickListener(v -> {
                    ovlState.frameId = fid;
                    refreshBroadcastOverlay();
                    toggleStudioDrawer(""); toggleStudioDrawer("stage");
                });
                frow.addView(fb);
            }
            fhsv.addView(frow);
            attachDrawerScrollMemory(fhsv, "stage_frames");
            activeDrawerContainer.addView(fhsv);
            return;
        }

        if (stageDrawerSubTab == 2) {
            HorizontalScrollView ohsv = new HorizontalScrollView(this);
            ohsv.setHorizontalScrollBarEnabled(false);
            LinearLayout orow = new LinearLayout(this);
            orow.setOrientation(LinearLayout.HORIZONTAL);
            Button ltBtn = makeChipBtn(ovlState.showLowerThird ? "🏷️ पट्टी: ON" : "🏷️ पट्टी: OFF", ovlState.showLowerThird ? "#15803D" : "#3B0A10", "#F3D47E");
            ltBtn.setOnClickListener(v -> { ovlState.showLowerThird = !ovlState.showLowerThird; refreshBroadcastOverlay(); toggleStudioDrawer(""); toggleStudioDrawer("stage"); });
            orow.addView(ltBtn);
            Button stBtn = makeChipBtn("tv".equals(ovlState.lowerThirdStyle) ? "📺 TV स्टाइल" : "👑 शाही", "#4A0B12", "#F3D47E");
            stBtn.setOnClickListener(v -> { ovlState.lowerThirdStyle = "tv".equals(ovlState.lowerThirdStyle) ? "royal" : "tv"; refreshBroadcastOverlay(); toggleStudioDrawer(""); toggleStudioDrawer("stage"); });
            orow.addView(stBtn);
            Button lgBtn = makeChipBtn(ovlState.showLogo ? "🪔 लोगो: ON" : "🪔 लोगो: OFF", ovlState.showLogo ? "#15803D" : "#3B0A10", "#F3D47E");
            lgBtn.setOnClickListener(v -> { ovlState.showLogo = !ovlState.showLogo; refreshBroadcastOverlay(); toggleStudioDrawer(""); toggleStudioDrawer("stage"); });
            orow.addView(lgBtn);
            if (ovlState.stagePoemText != null && !ovlState.stagePoemText.trim().isEmpty()) {
                Button pmBtn = makeChipBtn(ovlState.showStagePoem ? "📌 कविता: ON" : "📌 कविता: OFF", ovlState.showStagePoem ? "#15803D" : "#3B0A10", "#F3D47E");
                pmBtn.setOnClickListener(v -> { ovlState.showStagePoem = !ovlState.showStagePoem; refreshBroadcastOverlay(); toggleStudioDrawer(""); toggleStudioDrawer("stage"); });
                orow.addView(pmBtn);
            }
            for (final String d : new String[]{"👏 वाह! वाह!", "🌹 अद्भुत!", "🪔 सादर नमन"}) {
                boolean dAct = d.equals(ovlState.daadText) && System.currentTimeMillis() < ovlState.daadUntilMs;
                Button db = makeChipBtn(d, dAct ? "#15803D" : "#7B1620", dAct ? "#86EFAC" : "#FEF08A");
                db.setOnClickListener(v -> {
                    ovlState.daadText = d;
                    ovlState.daadUntilMs = System.currentTimeMillis() + 3800L;
                    refreshBroadcastOverlay();
                    styleBtnBg(db, "#15803D", "#86EFAC", 99, 2);
                    Toast.makeText(this, d + " — ऊपर स्क्रीन पर दिखाया गया ✨", Toast.LENGTH_SHORT).show();
                    uiHandler.postDelayed(() -> styleBtnBg(db, "#7B1620", "#FEF08A", 99, 1), 1600L);
                });
                orow.addView(db);
            }
            ohsv.addView(orow);
            attachDrawerScrollMemory(ohsv, "stage_overlays");
            activeDrawerContainer.addView(ohsv);
            return;
        }

        // Tab 0 (Default): 1 Horizontal Filter Strip + 1 Horizontal Beauty/Light/Sharp Strip!
        HorizontalScrollView clhsv = new HorizontalScrollView(this);
        clhsv.setHorizontalScrollBarEnabled(false);
        LinearLayout clrow = new LinearLayout(this);
        clrow.setOrientation(LinearLayout.HORIZONTAL);
        final KavyaGlEncoderBridge gbStg = glBridge;
        int curF = gbStg != null ? gbStg.getFilterMode() : initialFilterMode;
        for (int i = 0; i < FILTER_NAMES.length; i++) {
            final int fi = i;
            boolean on = (curF == fi);
            Button cb = makeChipBtn(FILTER_NAMES[i], on ? "#15803D" : "#3B0A10", on ? "#86EFAC" : "#C6922C");
            cb.setOnClickListener(v -> {
                KavyaGlEncoderBridge gFl = glBridge;
                if (gFl != null) gFl.setFilterMode(fi);
                toggleStudioDrawer(""); toggleStudioDrawer("stage");
            });
            clrow.addView(cb);
        }
        clhsv.addView(clrow);
        attachDrawerScrollMemory(clhsv, "stage_filters");
        activeDrawerContainer.addView(clhsv);

        HorizontalScrollView bthsv = new HorizontalScrollView(this);
        bthsv.setHorizontalScrollBarEnabled(false);
        LinearLayout btrow = new LinearLayout(this);
        btrow.setOrientation(LinearLayout.HORIZONTAL);
        btrow.setPadding(0, dp(5), 0, 0);
        float curBt = gbStg != null ? gbStg.getBeautyLevel() : initialBeautyLevel;
        float[] btVals = new float[]{0.0f, 0.45f, 0.75f, 1.0f};
        String[] btLbls = new String[]{"ब्यूटी: बन्द", "सौम्य", "✨ निखार", "💎 ब्यूटी+"};
        for (int bi = 0; bi < btVals.length; bi++) {
            final float bv = btVals[bi];
            boolean bon = Math.abs(curBt - bv) < 0.16f;
            Button bb = makeChipBtn(btLbls[bi], bon ? "#BE185D" : "#3B0A10", bon ? "#FBCFE8" : "#C6922C");
            bb.setOnClickListener(v -> {
                initialBeautyLevel = bv;
                KavyaGlEncoderBridge gBt = glBridge;
                if (gBt != null) gBt.setBeautyLevel(bv);
                toggleStudioDrawer(""); toggleStudioDrawer("stage");
            });
            btrow.addView(bb);
        }
        // [v284 1-TAP CINEMA BOKEH & SUNLIGHT ANTI-GLARE CONTROLS]
        float curBk = gbStg != null ? gbStg.getBokehLevel() : initialBokehLevel;
        String bkLbl = curBk >= 0.8f ? "🎥 बोकेह: सिनेमा+" : (curBk >= 0.25f ? "🎬 बोकेह: सौम्य" : "🎬 बोकेह: बन्द");
        Button bkBtn = makeChipBtn(bkLbl, curBk >= 0.25f ? "#7C3AED" : "#3B0A10", curBk >= 0.25f ? "#DDD6FE" : "#C6922C");
        bkBtn.setOnClickListener(v -> {
            float nxt = curBk < 0.25f ? 0.55f : (curBk < 0.8f ? 1.0f : 0.0f);
            initialBokehLevel = nxt;
            KavyaGlEncoderBridge gBk = glBridge;
            if (gBk != null) gBk.setBokehLevel(nxt);
            Toast.makeText(this, nxt >= 0.8f ? "🎥 सिनेमा पोर्ट्रेट बोकेह+ चालू (केवल कवि स्पष्ट, पृष्ठभूमि ब्लर) ✓" : (nxt >= 0.25f ? "🎬 सौम्य पोर्ट्रेट बोकेह चालू ✓" : "🎬 पोर्ट्रेट बोकेह बन्द"), Toast.LENGTH_SHORT).show();
            toggleStudioDrawer(""); toggleStudioDrawer("stage");
        });
        btrow.addView(bkBtn);

        float curDh = gbStg != null ? gbStg.getDehazeLevel() : initialDehazeLevel;
        boolean dhOn = curDh > 0.1f;
        Button dhBtn = makeChipBtn(dhOn ? "🌤️ चमक-रोधी: ON" : "🌤️ चमक-रोधी: OFF", dhOn ? "#15803D" : "#3B0A10", dhOn ? "#86EFAC" : "#C6922C");
        dhBtn.setOnClickListener(v -> {
            float nxtD = dhOn ? 0.0f : 0.75f;
            initialDehazeLevel = nxtD;
            KavyaGlEncoderBridge gDh = glBridge;
            if (gDh != null) gDh.setDehazeLevel(nxtD);
            Toast.makeText(this, nxtD > 0.1f ? "🌤️ सूरज चमक-रोधी व क्लैरिटी चालू ✓" : "🌤️ चमक-रोधी बन्द", Toast.LENGTH_SHORT).show();
            toggleStudioDrawer(""); toggleStudioDrawer("stage");
        });
        btrow.addView(dhBtn);

        boolean curAL = gbStg != null ? gbStg.isAutoLightEnabled() : initialAutoLight;
        Button alBtn = makeChipBtn(curAL ? "☀️ ऑटो-लाइट: ON" : "☀️ ऑटो-लाइट: OFF", curAL ? "#B45309" : "#3B0A10", curAL ? "#FEF08A" : "#C6922C");
        alBtn.setOnClickListener(v -> {
            KavyaGlEncoderBridge gAl = glBridge;
            if (gAl != null) gAl.setAutoLightEnabled(!gAl.isAutoLightEnabled());
            toggleStudioDrawer(""); toggleStudioDrawer("stage");
        });
        btrow.addView(alBtn);
        KavyaGlEncoderBridge gShCur = glBridge;
        int curSh = gShCur != null ? gShCur.getSharpnessLevel() : 1;
        Button shBtn = makeChipBtn(curSh == 0 ? "शार्प: बंद" : (curSh == 1 ? "शार्प: मध्यम" : "✨ शार्प: तीव्र"), curSh > 0 ? "#0F766E" : "#3B0A10", "#99F6E4");
        shBtn.setOnClickListener(v -> {
            KavyaGlEncoderBridge gSh = glBridge;
            if (gSh != null) gSh.setSharpnessLevel((gSh.getSharpnessLevel() + 1) % 3);
            toggleStudioDrawer(""); toggleStudioDrawer("stage");
        });
        btrow.addView(shBtn);
        bthsv.addView(btrow);
        attachDrawerScrollMemory(bthsv, "stage_beauty");
        activeDrawerContainer.addView(bthsv);
    }

    private void rebuildNativeTpStanzas() {
        tpStanzas.clear();
        String raw = (teleprompterText != null) ? teleprompterText.replace("\r\n", "\n").trim() : "";
        if (!raw.isEmpty()) {
            String[] blocks = raw.split("\\n\\s*\\n+");
            for (String blk : blocks) {
                String[] rawLns = blk.split("\\n");
                List<String> cleanLns = new ArrayList<>();
                for (String ln : rawLns) {
                    String t = ln.trim();
                    if (!t.isEmpty()) cleanLns.add(t);
                }
                for (int i = 0; i < cleanLns.size(); i += 2) {
                    if (i + 1 < cleanLns.size()) tpStanzas.add(cleanLns.get(i) + "\n" + cleanLns.get(i + 1));
                    else tpStanzas.add(cleanLns.get(i));
                }
            }
        }
        if (tpStanzas.isEmpty()) tpStanzaIdx = 0;
        else tpStanzaIdx = Math.max(0, Math.min(tpStanzas.size() - 1, tpStanzaIdx));
        syncNativeTpCaptionOverlay();
    }

    private void syncNativeTpCaptionOverlay() {
        ovlState.captionText = (ovlState.showCaptionBar && !tpStanzas.isEmpty()) ? tpStanzas.get(Math.max(0, Math.min(tpStanzas.size() - 1, tpStanzaIdx))) : "";
        refreshBroadcastOverlay();
    }

    private void refreshNativeTpDisplay() {
        // [v274 DRAWER-CLOSED CAPTION SYNC]: Always update caption overlay even when TP drawer is closed (tpTvRef == null)!
        if (tpTvRef != null) {
            if (tpStanzaMode) {
                if (tpStanzas.isEmpty()) {
                    tpTvRef.setText("ऊपर '📚 कविता' या '✏️ एडिट' दबाकर अपनी कविता जोड़ें।");
                    if (tpNextPreviewTv != null) tpNextPreviewTv.setText("");
                    if (tpStanzaCounterTv != null) tpStanzaCounterTv.setText("0 / 0");
                } else {
                    int idx = Math.max(0, Math.min(tpStanzas.size() - 1, tpStanzaIdx));
                    tpStanzaIdx = idx;
                    tpTvRef.setText(tpStanzas.get(idx));
                    if (tpNextPreviewTv != null) {
                        tpNextPreviewTv.setText((idx + 1 < tpStanzas.size()) ? ("अगला: " + tpStanzas.get(idx + 1).replace("\n", "  /  ")) : "✦ अन्तिम बंद ✦");
                    }
                    if (tpStanzaCounterTv != null) {
                        tpStanzaCounterTv.setText("बंद " + (idx + 1) + " / " + tpStanzas.size() + " • टैप या Vol- = अगला");
                    }
                }
                if (tpOverlay != null) tpOverlay.scrollTo(0, 0);
            } else {
                tpTvRef.setText(teleprompterText != null && !teleprompterText.trim().isEmpty() ? teleprompterText : "ऊपर '📚 कविता' या '✏️ एडिट' दबाकर अपनी कविता जोड़ें।");
            }
        }
        syncNativeTpCaptionOverlay();
    }

    private void stepNativeTpStanza(int delta) {
        if (tpStanzas.isEmpty()) return;
        int next = Math.max(0, Math.min(tpStanzas.size() - 1, tpStanzaIdx + delta));
        if (next != tpStanzaIdx || ovlState.showCaptionBar) {
            tpStanzaIdx = next;
            refreshNativeTpDisplay();
        }
    }

    private void buildTeleprompterDrawer() {
        rebuildNativeTpStanzas();
        activeDrawerContainer.addView(makeDrawerHeader("📜 सीक्रेट टेलीप्रॉम्प्टर (वीडियो में नहीं दिखेगा)"));

        HorizontalScrollView actHsv = new HorizontalScrollView(this);
        actHsv.setHorizontalScrollBarEnabled(false);
        LinearLayout actRow = new LinearLayout(this);
        actRow.setOrientation(LinearLayout.HORIZONTAL);
        actRow.setPadding(0, dp(4), 0, dp(4));

        tpModeBtn = makeChipBtn(tpStanzaMode ? "📖 बंद मोड" : "📜 स्क्रॉल मोड", tpStanzaMode ? "#15803D" : "#7B1620", tpStanzaMode ? "#86EFAC" : "#FEF08A");
        tpModeBtn.setOnClickListener(v -> {
            tpStanzaMode = !tpStanzaMode;
            tpAutoScroll = false;
            uiHandler.removeCallbacks(tpScrollRunnable);
            toggleStudioDrawer("");
            toggleStudioDrawer("tp");
            Toast.makeText(this, tpStanzaMode ? "📖 बंद-दर-बंद मोड (Vol-/टैप = अगला बंद)" : "📜 मानकीकृत स्क्रॉल मोड सक्रिय", Toast.LENGTH_SHORT).show();
        });
        actRow.addView(tpModeBtn);

        tpCapBtn = makeChipBtn(ovlState.showCaptionBar ? "💬 काव्य-पट्टी: ON" : "💬 काव्य-पट्टी: OFF", ovlState.showCaptionBar ? "#15803D" : "#3B0A10", ovlState.showCaptionBar ? "#86EFAC" : "#F3D47E");
        tpCapBtn.setOnClickListener(v -> {
            ovlState.showCaptionBar = !ovlState.showCaptionBar;
            if (ovlState.showCaptionBar && !tpStanzaMode) {
                tpStanzaMode = true;
                tpAutoScroll = false;
                uiHandler.removeCallbacks(tpScrollRunnable);
            }
            syncNativeTpCaptionOverlay();
            toggleStudioDrawer("");
            toggleStudioDrawer("tp");
            Toast.makeText(this, ovlState.showCaptionBar ? "💬 सक्रिय बंद काव्य-पट्टी वीडियो पर चालू ✓" : "💬 काव्य-पट्टी बंद (स्वच्छ वीडियो)", Toast.LENGTH_SHORT).show();
        });
        actRow.addView(tpCapBtn);

        Button pickBtn = makeChipBtn("📚 कविता" + (appPoems.isEmpty() ? "" : (" (" + appPoems.size() + ")")), "#B45309", "#FEF08A");
        pickBtn.setOnClickListener(v -> showTeleprompterPoemPickerDialog());
        actRow.addView(pickBtn);

        Button editBtn = makeChipBtn("✏️ एडिट", "#3B0A10", "#DCFCE7");
        editBtn.setOnClickListener(v -> showEditTeleprompterDialog());
        actRow.addView(editBtn);

        Button fsDown = makeChipBtn("A-", "#3B0A10", "#F3D47E");
        fsDown.setOnClickListener(v -> {
            tpFontSp = Math.max(13f, tpFontSp - 2f);
            if (tpTvRef != null) tpTvRef.setTextSize(tpFontSp);
        });
        actRow.addView(fsDown);

        Button fsUp = makeChipBtn("A+", "#3B0A10", "#F3D47E");
        fsUp.setOnClickListener(v -> {
            tpFontSp = Math.min(28f, tpFontSp + 2f);
            if (tpTvRef != null) tpTvRef.setTextSize(tpFontSp);
        });
        actRow.addView(fsUp);

        Button posBtn = makeChipBtn(tpTopPosition ? "↕ नीचे" : "↕ ऊपर", "#3B0A10", "#F3D47E");
        posBtn.setOnClickListener(v -> {
            tpTopPosition = !tpTopPosition;
            applyDrawerGravityPosition();
            posBtn.setText(tpTopPosition ? "↕ नीचे" : "↕ ऊपर");
            Toast.makeText(this, tpTopPosition ? "📜 टेलीप्रॉम्प्टर ऊपर (कैमरा लेंस के पास) ✓" : "📜 टेलीप्रॉम्प्टर नीचे", Toast.LENGTH_SHORT).show();
        });
        actRow.addView(posBtn);

        Button topBtn = makeChipBtn("↺", "#3B0A10", "#F3D47E");
        topBtn.setOnClickListener(v -> {
            tpStanzaIdx = 0;
            if (tpOverlay != null) tpOverlay.smoothScrollTo(0, 0);
            refreshNativeTpDisplay();
        });
        actRow.addView(topBtn);

        actHsv.addView(actRow);
        activeDrawerContainer.addView(actHsv);

        if (tpStanzaMode) {
            LinearLayout stzBar = new LinearLayout(this);
            stzBar.setOrientation(LinearLayout.HORIZONTAL);
            stzBar.setGravity(Gravity.CENTER_VERTICAL);
            stzBar.setPadding(0, dp(2), 0, dp(6));

            Button prevB = makeChipBtn("◀ पिछला", "#3B0A10", "#F3D47E");
            prevB.setOnClickListener(v -> stepNativeTpStanza(-1));
            stzBar.addView(prevB);

            tpStanzaCounterTv = new TextView(this);
            tpStanzaCounterTv.setTextColor(Color.parseColor("#FDE68A"));
            tpStanzaCounterTv.setTextSize(11.5f);
            tpStanzaCounterTv.setGravity(Gravity.CENTER);
            tpStanzaCounterTv.setTypeface(null, Typeface.BOLD);
            LinearLayout.LayoutParams cntLp = new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f);
            stzBar.addView(tpStanzaCounterTv, cntLp);

            Button nextB = makeChipBtn("अगला ▶", "#15803D", "#86EFAC");
            nextB.setOnClickListener(v -> stepNativeTpStanza(1));
            stzBar.addView(nextB);

            activeDrawerContainer.addView(stzBar);
        } else {
            HorizontalScrollView spHsv = new HorizontalScrollView(this);
            spHsv.setHorizontalScrollBarEnabled(false);
            LinearLayout tpBar = new LinearLayout(this);
            tpBar.setOrientation(LinearLayout.HORIZONTAL);
            tpBar.setGravity(Gravity.CENTER_VERTICAL);
            tpBar.setPadding(0, dp(2), 0, dp(6));

            tpPlayBtn = makeChipBtn(tpAutoScroll ? "⏸ रोकें" : "▶ स्क्रॉल", tpAutoScroll ? "#15803D" : "#7B1620", tpAutoScroll ? "#86EFAC" : "#FEF08A");
            tpPlayBtn.setOnClickListener(v -> {
                tpAutoScroll = !tpAutoScroll;
                tpPlayBtn.setText(tpAutoScroll ? "⏸ रोकें" : "▶ स्क्रॉल");
                styleBtnBg(tpPlayBtn, tpAutoScroll ? "#15803D" : "#7B1620", tpAutoScroll ? "#86EFAC" : "#FEF08A", 99, tpAutoScroll ? 2 : 1);
                uiHandler.removeCallbacks(tpScrollRunnable);
                if (tpAutoScroll) { tpScrollFrac = 0f; uiHandler.post(tpScrollRunnable); }
            });
            tpBar.addView(tpPlayBtn);

            final float[] speeds = new float[]{0.4f, 0.7f, 1.0f, 1.4f, 1.8f};
            final String[] spLbls = new String[]{"अति-धीमा", "धीमा", "सामान्य", "तेज़", "द्रुत"};
            final Button[] spBtns = new Button[speeds.length];
            for (int i = 0; i < speeds.length; i++) {
                final int idxS = i;
                final float sv = speeds[i];
                boolean spAct = Math.abs(tpSpeed - sv) < 0.12f;
                Button sb = makeChipBtn(spLbls[i], spAct ? "#15803D" : "#3B0A10", spAct ? "#86EFAC" : "#F3D47E");
                spBtns[i] = sb;
                sb.setOnClickListener(v -> {
                    tpSpeed = sv;
                    for (int k = 0; k < spBtns.length; k++) {
                        boolean isSel = (k == idxS);
                        styleBtnBg(spBtns[k], isSel ? "#15803D" : "#3B0A10", isSel ? "#86EFAC" : "#F3D47E", 99, isSel ? 2 : 1);
                    }
                    if (!tpAutoScroll) {
                        tpAutoScroll = true;
                        tpPlayBtn.setText("⏸ रोकें");
                        styleBtnBg(tpPlayBtn, "#15803D", "#86EFAC", 99, 2);
                        tpScrollFrac = 0f;
                        uiHandler.removeCallbacks(tpScrollRunnable);
                        uiHandler.post(tpScrollRunnable);
                    }
                    Toast.makeText(this, "📜 स्क्रॉल गति: " + spLbls[idxS], Toast.LENGTH_SHORT).show();
                });
                tpBar.addView(sb);
            }
            spHsv.addView(tpBar);
            activeDrawerContainer.addView(spHsv);
        }

        tpOverlay = new ScrollView(this);
        LinearLayout tpInner = new LinearLayout(this);
        tpInner.setOrientation(LinearLayout.VERTICAL);

        tpTvRef = new TextView(this);
        tpTvRef.setTextColor(Color.parseColor("#FFFDF7"));
        tpTvRef.setTextSize(tpFontSp);
        tpTvRef.setGravity(Gravity.CENTER_HORIZONTAL);
        tpTvRef.setLineSpacing(dp(4), 1.28f);
        tpTvRef.setPadding(dp(8), dp(6), dp(8), tpStanzaMode ? dp(10) : dp(44));
        tpTvRef.setOnClickListener(v -> {
            if (tpStanzaMode) {
                stepNativeTpStanza(1);
            } else if (tpPlayBtn != null) {
                tpPlayBtn.performClick();
            }
        });
        tpInner.addView(tpTvRef);

        if (tpStanzaMode) {
            tpNextPreviewTv = new TextView(this);
            tpNextPreviewTv.setTextColor(Color.parseColor("#99F7DC8B"));
            tpNextPreviewTv.setTextSize(13f);
            tpNextPreviewTv.setGravity(Gravity.CENTER_HORIZONTAL);
            tpNextPreviewTv.setPadding(dp(8), dp(2), dp(8), dp(12));
            tpNextPreviewTv.setOnClickListener(v -> stepNativeTpStanza(1));
            tpInner.addView(tpNextPreviewTv);
        } else {
            tpNextPreviewTv = null;
        }

        tpOverlay.addView(tpInner);
        // [v287 LANDSCAPE-SAFE TOP TELEPROMPTER HEIGHT]: Keeps poet face & dock clear in both 9:16 Portrait & 16:9 Landscape!
        activeDrawerContainer.addView(tpOverlay, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(isHorizontal ? 76 : 138)));
        refreshNativeTpDisplay();
    }

    private void showEditTeleprompterDialog() {
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(dp(16), dp(10), dp(16), dp(6));

        final EditText et = new EditText(this);
        et.setHint("अपनी कविता यहाँ लिखें या पेस्ट करें...");
        et.setText(teleprompterText != null ? teleprompterText : "");
        et.setMinLines(6);
        et.setMaxLines(12);
        et.setGravity(Gravity.TOP | Gravity.START);
        box.addView(et);

        LinearLayout qRow = new LinearLayout(this);
        qRow.setOrientation(LinearLayout.HORIZONTAL);
        qRow.setPadding(0, dp(8), 0, 0);

        Button pasteBtn = makeChipBtn("📋 क्लिपबोर्ड से पेस्ट करें", "#15803D", "#DCFCE7");
        pasteBtn.setOnClickListener(v -> {
            try {
                ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                if (cm != null && cm.hasPrimaryClip()) {
                    ClipData cd = cm.getPrimaryClip();
                    if (cd != null && cd.getItemCount() > 0) {
                        CharSequence cs = cd.getItemAt(0).coerceToText(this);
                        if (cs != null && cs.length() > 0) {
                            et.setText(cs.toString());
                            Toast.makeText(this, "📋 कविता पेस्ट हो गई ✓", Toast.LENGTH_SHORT).show();
                            return;
                        }
                    }
                }
                Toast.makeText(this, "क्लिपबोर्ड खाली है", Toast.LENGTH_SHORT).show();
            } catch (Throwable ignored) {}
        });
        qRow.addView(pasteBtn);

        Button clrBtn = makeChipBtn("🗑️ साफ़ करें", "#991B1B", "#FCA5A5");
        clrBtn.setOnClickListener(v -> et.setText(""));
        qRow.addView(clrBtn);
        box.addView(qRow);

        new AlertDialog.Builder(this)
            .setTitle("✏️ सीक्रेट टेलीप्रॉम्प्टर संपादित करें")
            .setView(box)
            .setPositiveButton("लागू करें", (d, w) -> {
                teleprompterText = et.getText().toString().trim();
                tpStanzaIdx = 0;
                rebuildNativeTpStanzas();
                refreshNativeTpDisplay();
                if (tpOverlay != null) tpOverlay.scrollTo(0, 0);
                Toast.makeText(this, "📜 टेलीप्रॉम्प्टर पाठ अपडेट हो गया ✓", Toast.LENGTH_SHORT).show();
            })
            .setNegativeButton("रद्द", null)
            .show();
    }

    private void showTeleprompterPoemPickerDialog() {
        if (appPoems.isEmpty()) {
            Toast.makeText(this, "ऐप की कविता सूची उपलब्ध नहीं — '✏️ लिखें / पेस्ट' उपयोग करें", Toast.LENGTH_LONG).show();
            showEditTeleprompterDialog();
            return;
        }
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(dp(14), dp(10), dp(14), dp(6));

        // [v284 NATIVE MY-POEMS FILTER]: Keep "⭐ केवल मेरी रचनाएँ" toggle right inside Native Recorder picker!
        int myPoemCount = 0;
        for (String[] p : appPoems) { if (p.length >= 4 && "1".equals(p[3])) myPoemCount++; }
        final boolean[] onlyMineFlag = new boolean[]{ tpOnlyMyPoems && myPoemCount > 0 };

        LinearLayout topFilterRow = new LinearLayout(this);
        topFilterRow.setOrientation(LinearLayout.HORIZONTAL);
        topFilterRow.setGravity(Gravity.CENTER_VERTICAL);
        topFilterRow.setPadding(0, 0, 0, dp(6));

        final EditText searchEt = new EditText(this);
        searchEt.setHint("🔍 कविता या कवि का नाम खोजें...");
        topFilterRow.addView(searchEt, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f));

        final Button mineBtn = makeChipBtn(onlyMineFlag[0] ? ("⭐ मेरी: ON (" + myPoemCount + ")") : ("⭐ मेरी (" + myPoemCount + ")"),
            onlyMineFlag[0] ? "#15803D" : "#5B1118", onlyMineFlag[0] ? "#86EFAC" : "#F3D47E");
        if (myPoemCount == 0) mineBtn.setVisibility(View.GONE);
        topFilterRow.addView(mineBtn);
        box.addView(topFilterRow);

        final List<String[]> filtered = new ArrayList<>();
        final List<String> labels = new ArrayList<>();
        final ArrayAdapter<String> adapter = new ArrayAdapter<>(this, android.R.layout.simple_list_item_1, labels);
        final Runnable applyFilter = () -> {
            String q = searchEt.getText() != null ? searchEt.getText().toString().trim().toLowerCase() : "";
            filtered.clear();
            labels.clear();
            for (String[] p : appPoems) {
                boolean isMineP = (p.length >= 4 && "1".equals(p[3]));
                if (onlyMineFlag[0] && !isMineP) continue;
                if (q.isEmpty() || p[0].toLowerCase().contains(q) || p[1].toLowerCase().contains(q) || p[2].toLowerCase().contains(q)) {
                    filtered.add(p);
                    labels.add((isMineP ? "⭐ " : "📜 ") + p[0] + (p[1].isEmpty() ? "" : (" — " + p[1])));
                }
            }
            adapter.notifyDataSetChanged();
        };
        applyFilter.run();

        final int finalMyCnt = myPoemCount;
        mineBtn.setOnClickListener(v -> {
            onlyMineFlag[0] = !onlyMineFlag[0];
            tpOnlyMyPoems = onlyMineFlag[0];
            mineBtn.setText(onlyMineFlag[0] ? ("⭐ मेरी: ON (" + finalMyCnt + ")") : ("⭐ मेरी (" + finalMyCnt + ")"));
            styleBtnBg(mineBtn, onlyMineFlag[0] ? "#15803D" : "#5B1118", onlyMineFlag[0] ? "#86EFAC" : "#F3D47E", 99, onlyMineFlag[0] ? 2 : 1);
            applyFilter.run();
        });

        ListView lv = new ListView(this);
        lv.setAdapter(adapter);
        box.addView(lv, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(290)));

        searchEt.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int start, int count, int after) {}
            @Override public void onTextChanged(CharSequence s, int start, int before, int count) { applyFilter.run(); }
            @Override public void afterTextChanged(Editable s) {}
        });

        final AlertDialog dlg = new AlertDialog.Builder(this)
            .setTitle("📚 कविता चुनें (कुल " + appPoems.size() + (myPoemCount > 0 ? (" • मेरी " + myPoemCount) : "") + ")")
            .setView(box)
            .setNegativeButton("बंद करें", null)
            .create();

        lv.setOnItemClickListener((parent, view, position, id) -> {
            if (position >= 0 && position < filtered.size()) {
                String[] chosen = filtered.get(position);
                teleprompterText = chosen[0] + (chosen[1].isEmpty() ? "" : ("\n— " + chosen[1])) + "\n\n" + chosen[2];
                tpStanzaIdx = 0;
                rebuildNativeTpStanzas();
                refreshNativeTpDisplay();
                if (tpOverlay != null) tpOverlay.scrollTo(0, 0);
                ovlState.poemTitle = chosen[0];
                refreshBroadcastOverlay();
                Toast.makeText(this, "📜 \"" + chosen[0] + "\" टेलीप्रॉम्प्टर में लोड हुई ✓", Toast.LENGTH_SHORT).show();
                dlg.dismiss();
            }
        });
        dlg.show();
    }

    private void buildMoreToolsDrawer() {
        activeDrawerContainer.addView(makeDrawerHeader("⚙️ कैमरा व नाम-पट्टी उपकरण"));
        HorizontalScrollView hsv = new HorizontalScrollView(this);
        hsv.setHorizontalScrollBarEnabled(false);
        attachDrawerScrollMemory(hsv, "more_tools");
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setPadding(0, dp(4), 0, 0);

        Button btQuick = makeChipBtn("✨ ब्यूटी व फ़िल्टर", "#BE185D", "#FBCFE8");
        btQuick.setOnClickListener(v -> { stageDrawerSubTab = 0; toggleStudioDrawer("stage"); });
        row.addView(btQuick);

        Button flp = makeChipBtn("🔄 कैमरा पलटें", "#4A0B12", "#F3D47E");
        flp.setOnClickListener(v -> flipCameraMidStream());
        row.addView(flp);

        if (!isFrontCamera) {
            Button torchBtn = makeChipBtn(camTorchOn ? "🔦 फ़्लैश: ON" : "🔦 फ़्लैश: OFF", camTorchOn ? "#B45309" : "#3B0A10", "#FEF08A");
            torchBtn.setOnClickListener(v -> { toggleBackTorch(); toggleStudioDrawer(""); toggleStudioDrawer("more"); });
            row.addView(torchBtn);
        }

        if (camMaxDigitalZoom >= 1.5f) {
            Button zmBtn = makeChipBtn(String.format("🔍 %.1fx", camZoomFactor), camZoomFactor > 1.05f ? "#0F766E" : "#3B0A10", "#99F6E4");
            zmBtn.setOnClickListener(v -> { cycleCameraZoom(); toggleStudioDrawer(""); toggleStudioDrawer("more"); });
            row.addView(zmBtn);
        }

        final KavyaGlEncoderBridge gbMore = glBridge;
        int curRot = gbMore != null ? gbMore.getExtraRotation() : 0;
        Button rot = makeChipBtn("↻ कोण: " + curRot + "°", curRot != 0 ? "#B45309" : "#4A0B12", curRot != 0 ? "#FEF08A" : "#F3D47E");
        rot.setOnClickListener(v -> {
            KavyaGlEncoderBridge gRt = glBridge;
            if (gRt != null) {
                gRt.cycleExtraRotation();
                Toast.makeText(this, "फ़्रेम कोण: " + gRt.getExtraRotation() + "°", Toast.LENGTH_SHORT).show();
                toggleStudioDrawer(""); toggleStudioDrawer("more");
            }
        });
        row.addView(rot);

        boolean curMir = gbMore != null && gbMore.isMirrorOverrideActive();
        Button mir = makeChipBtn(curMir ? "🪞 मिरर: ON" : "🪞 मिरर: OFF", curMir ? "#15803D" : "#4A0B12", curMir ? "#86EFAC" : "#F3D47E");
        mir.setOnClickListener(v -> {
            KavyaGlEncoderBridge gMr = glBridge;
            if (gMr != null) {
                gMr.toggleMirrorOverride();
                Toast.makeText(this, gMr.isMirrorOverrideActive() ? "🪞 मिरर फ़िक्स: चालू" : "🪞 मिरर फ़िक्स: बन्द", Toast.LENGTH_SHORT).show();
                toggleStudioDrawer(""); toggleStudioDrawer("more");
            }
        });
        row.addView(mir);

        Button edLt = makeChipBtn("✏️ नाम-पट्टी बदलें", "#7B1620", "#FEF08A");
        edLt.setOnClickListener(v -> showEditLowerThirdDialog());
        row.addView(edLt);

        Button evDown = makeChipBtn("🔅 लाइट कम", activeEvSteps < 0 ? "#B45309" : "#3B0A10", "#F3D47E");
        evDown.setOnClickListener(v -> { adjustExposureEv(-1); toggleStudioDrawer(""); toggleStudioDrawer("more"); });
        row.addView(evDown);

        String evLbl = (activeEvSteps == 0) ? "☀️ लाइट ऑटो" : ("☀️ EV " + (activeEvSteps > 0 ? "+" : "") + activeEvSteps);
        Button evReset = makeChipBtn(evLbl, activeEvSteps == 0 ? "#15803D" : "#B45309", "#FEF08A");
        evReset.setOnClickListener(v -> { adjustExposureEv(0); toggleStudioDrawer(""); toggleStudioDrawer("more"); });
        row.addView(evReset);

        Button evUp = makeChipBtn("🔆 लाइट ज़्यादा", activeEvSteps > 0 ? "#B45309" : "#3B0A10", "#F3D47E");
        evUp.setOnClickListener(v -> { adjustExposureEv(1); toggleStudioDrawer(""); toggleStudioDrawer("more"); });
        row.addView(evUp);

        hsv.addView(row);
        activeDrawerContainer.addView(hsv);

        TextView qInfo = new TextView(this);
        qInfo.setTextColor(Color.parseColor("#FEF08A"));
        qInfo.setTextSize(11.5f);
        qInfo.setPadding(dp(4), dp(8), dp(4), dp(2));
        qInfo.setText((isFrontCamera ? "🤳 फ्रंट कैमरा" : "📷 बैक कैमरा") + " • सेंसर: " + camW + "×" + camH + " → आउटपुट: " + activeQualityBadge + " (" + outW + "×" + outH + " • " + String.format("%.1f", videoBitrateKbps / 1000.0) + " Mbps)");
        activeDrawerContainer.addView(qInfo);
    }

    private void showEditLowerThirdDialog() {
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(dp(18), dp(12), dp(18), dp(6));

        final EditText etPoet = new EditText(this);
        etPoet.setHint("कवि / संचालक का नाम");
        etPoet.setText(ovlState.poetName);
        box.addView(etPoet);

        final EditText etTitle = new EditText(this);
        etTitle.setHint("शीर्षक / कार्यक्रम का नाम");
        etTitle.setText(ovlState.poemTitle);
        box.addView(etTitle);

        new AlertDialog.Builder(this)
            .setTitle("🏷️ लाइव नाम-पट्टी बदलें")
            .setView(box)
            .setPositiveButton("लागू करें", (d, w) -> {
                ovlState.poetName = etPoet.getText().toString().trim();
                ovlState.poemTitle = etTitle.getText().toString().trim();
                ovlState.showLowerThird = true;
                refreshBroadcastOverlay();
            })
            .setNegativeButton("रद्द", null)
            .show();
    }

    private LinearLayout makeDrawerHeader(String title) {
        LinearLayout hdr = new LinearLayout(this);
        hdr.setOrientation(LinearLayout.HORIZONTAL);
        hdr.setGravity(Gravity.CENTER_VERTICAL);
        hdr.setPadding(0, 0, 0, dp(4));
        TextView tv = new TextView(this);
        tv.setText(title);
        tv.setTextColor(Color.parseColor("#FEF08A"));
        tv.setTextSize(12.5f);
        tv.setTypeface(null, Typeface.BOLD);
        hdr.addView(tv, new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f));
        Button cls = makeChipBtn("✕", "#3B0A10", "#FCA5A5");
        cls.setOnClickListener(v -> toggleStudioDrawer(openDrawer));
        hdr.addView(cls);
        return hdr;
    }

    private Button makeChipBtn(String txt, String bgHex, String strokeHex) {
        Button b = new Button(this);
        b.setText(txt);
        b.setAllCaps(false);
        b.setTextColor(Color.parseColor("#FFFDF7"));
        b.setTextSize(11.5f);
        b.setTypeface(null, Typeface.BOLD);
        b.setPadding(dp(10), dp(4), dp(10), dp(4));
        b.setMinimumWidth(0); b.setMinWidth(0); b.setMinimumHeight(0); b.setMinHeight(0);
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Color.parseColor(bgHex));
        bg.setCornerRadius(dp(99));
        bg.setStroke(dp(1), Color.parseColor(strokeHex));
        b.setBackground(bg);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, dp(34));
        lp.rightMargin = dp(6);
        b.setLayoutParams(lp);
        attachPressFeedback(b);
        return b;
    }

    private void attachPressFeedback(final Button b) {
        b.setOnTouchListener((v, ev) -> {
            int act = ev.getActionMasked();
            if (act == android.view.MotionEvent.ACTION_DOWN) {
                v.animate().scaleX(0.93f).scaleY(0.93f).alpha(0.80f).setDuration(60L).start();
                try { v.performHapticFeedback(android.view.HapticFeedbackConstants.VIRTUAL_KEY); } catch (Throwable ignoredH) {}
            } else if (act == android.view.MotionEvent.ACTION_UP || act == android.view.MotionEvent.ACTION_CANCEL) {
                v.animate().scaleX(1f).scaleY(1f).alpha(1f).setDuration(90L).start();
            }
            return false;
        });
    }

    private TextView makePill(String txt, String bgHex, String fgHex, String strokeHex) {
        TextView tv = new TextView(this);
        tv.setText(txt);
        tv.setTextColor(Color.parseColor(fgHex));
        tv.setTextSize(11.5f);
        tv.setTypeface(null, Typeface.BOLD);
        tv.setPadding(dp(9), dp(4), dp(9), dp(4));
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Color.parseColor(bgHex));
        bg.setCornerRadius(dp(99));
        bg.setStroke(dp(1), Color.parseColor(strokeHex));
        tv.setBackground(bg);
        return tv;
    }

    private Button makeDockBtn(String txt, String bgHex, String strokeHex, float weight) {
        Button b = new Button(this);
        b.setText(txt);
        b.setAllCaps(false);
        b.setTextColor(Color.WHITE);
        b.setTextSize(12);
        b.setTypeface(null, Typeface.BOLD);
        b.setPadding(dp(2), dp(2), dp(2), dp(2));
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Color.parseColor(bgHex));
        bg.setCornerRadius(dp(14));
        bg.setStroke(dp(1), Color.parseColor(strokeHex));
        b.setBackground(bg);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, dp(46), weight);
        lp.leftMargin = dp(2); lp.rightMargin = dp(2);
        b.setLayoutParams(lp);
        attachPressFeedback(b);
        return b;
    }

    private int getDisplayRotationDegrees() {
        try {
            int rot = (Build.VERSION.SDK_INT >= 30 && getDisplay() != null)
                ? getDisplay().getRotation()
                : getWindowManager().getDefaultDisplay().getRotation();
            if (rot == Surface.ROTATION_90) return 90;
            if (rot == Surface.ROTATION_180) return 180;
            if (rot == Surface.ROTATION_270) return 270;
        } catch (Throwable ignored) {}
        return 0;
    }

    private void initCameraAndStream(Surface pSurf) {
        if (streaming.get() || activityClosing.get()) return;
        if (!localRecordOnly && targetsCfg.isEmpty()) {
            Toast.makeText(this, "कोई YouTube/Facebook लक्ष्य नहीं मिला।", Toast.LENGTH_LONG).show();
            finish();
            return;
        }
        camThread = new HandlerThread("KavyaCam2Thread");
        camThread.start();
        camHandler = new Handler(camThread.getLooper());
        glBridge = new KavyaGlEncoderBridge();
        if (overlayThread == null) { overlayThread = new HandlerThread("KavyaOverlayThread"); overlayThread.start(); overlayHandler = new Handler(overlayThread.getLooper()); }
        glBridge.setFilterMode(initialFilterMode);
        glBridge.setBeautyLevel(initialBeautyLevel);
        glBridge.setAutoLightEnabled(initialAutoLight);
        glBridge.setDehazeLevel(initialDehazeLevel);
        glBridge.setBokehLevel(initialBokehLevel);
        glBridge.setMirrorBroadcastOverride(initialMirrorFront);
        glBridge.init(pSurf, Math.max(2, previewView.getWidth()), Math.max(2, previewView.getHeight()), camW, camH, new KavyaGlEncoderBridge.ReadyCallback() {
            @Override
            public void onReady(Surface cameraSurface) {
                glCameraInputSurface = cameraSurface;
                uiHandler.post(() -> {
                    if (activityClosing.get() || isFinishing() || isDestroyed()) return;
                    refreshBroadcastOverlay();
                    openCamera();
                    // [v223 READY-PREVIEW-FIRST] + [v284 SEAMLESS STUDIO CONTINUITY]: Preserve open top Teleprompter & active Music immediately!
                    if (initialShowTeleprompter && !"tp".equals(openDrawer)) {
                        toggleStudioDrawer("tp");
                    }
                    if (!userTouchedMusicInPreview && audioMixer != null && initialMusicUrl != null && initialMusicUrl.startsWith("http")) {
                        String curM = audioMixer.getActiveTrackId();
                        if (curM == null || curM.isEmpty()) audioMixer.startTrack(initialMusicId, initialMusicName, initialMusicUrl);
                    }
                    if (statusPillTv != null) statusPillTv.setText(localRecordOnly ? "🎥 तैयार — शुरू दबाएँ" : "📡 तैयार — लाइव दबाएँ");
                    Toast.makeText(KavyaRtmpLiveActivity.this, localRecordOnly ? "🎥 तैयार है — ‘⏺️ शुरू’ दबाएँ (" + countdownSec + "s टाइमर)" : "📡 तैयार है — ‘🔴 लाइव’ दबाएँ (" + countdownSec + "s टाइमर)", Toast.LENGTH_SHORT).show();
                });
            }
            @Override
            public void onError(String msg) {
                uiHandler.post(() -> {
                    Toast.makeText(KavyaRtmpLiveActivity.this, "कैमरा ग्राफ़िक्स त्रुटि: " + msg, Toast.LENGTH_LONG).show();
                    stopAndFinish(false);
                });
            }
        });
    }

    private String pickCameraId(CameraManager cm, boolean front) throws CameraAccessException {
        int wantFacing = front ? CameraCharacteristics.LENS_FACING_FRONT : CameraCharacteristics.LENS_FACING_BACK;
        for (String cid : cm.getCameraIdList()) {
            CameraCharacteristics ch = cm.getCameraCharacteristics(cid);
            Integer f = ch.get(CameraCharacteristics.LENS_FACING);
            if (f != null && f == wantFacing) return cid;
        }
        String[] list = cm.getCameraIdList();
        return list.length > 0 ? list[0] : null;
    }

    private Size pickOptimalCameraSize(CameraManager cm, String cid) {
        try {
            CameraCharacteristics ch = cm.getCameraCharacteristics(cid);
            StreamConfigurationMap map = ch.get(CameraCharacteristics.SCALER_STREAM_CONFIGURATION_MAP);
            if (map != null) {
                // [v284 SURFACETEXTURE-STRICT CAMERA2 SIZE]: Never pick MediaRecorder-only size for SurfaceTexture (eliminates HAL 480p stretch blur!)
                Size[] stSizes = map.getOutputSizes(android.graphics.SurfaceTexture.class);
                List<Size> sizes = new ArrayList<>();
                if (stSizes != null) {
                    for (Size s : stSizes) sizes.add(s);
                }
                if (sizes.isEmpty()) {
                    Size[] mrSizes = map.getOutputSizes(android.media.MediaRecorder.class);
                    if (mrSizes != null) for (Size s : mrSizes) sizes.add(s);
                }
                if (!sizes.isEmpty()) {
                    boolean wantUltra = localRecordOnly && ("8k".equalsIgnoreCase(qualityPreset) || "4k".equalsIgnoreCase(qualityPreset) || "auto_max".equalsIgnoreCase(qualityPreset));
                    boolean want2k = localRecordOnly && (wantUltra || "2k".equalsIgnoreCase(qualityPreset) || "1440p".equalsIgnoreCase(qualityPreset));
                    // Always check landscape hardware encoder capability (Qualcomm/MediaTek encode 2K/4K/8K portrait rotated 90 deg!)
                    boolean hw8k = wantUltra && ("8k".equalsIgnoreCase(qualityPreset) || "auto_max".equalsIgnoreCase(qualityPreset)) && isHwEncoderSupported(MediaFormat.MIMETYPE_VIDEO_HEVC, 7680, 4320);
                    boolean hw4k = wantUltra && (isHwEncoderSupported(MediaFormat.MIMETYPE_VIDEO_AVC, 3840, 2160) || isHwEncoderSupported(MediaFormat.MIMETYPE_VIDEO_HEVC, 3840, 2160));
                    boolean hw2k = want2k && (isHwEncoderSupported(MediaFormat.MIMETYPE_VIDEO_AVC, 2560, 1440) || isHwEncoderSupported(MediaFormat.MIMETYPE_VIDEO_HEVC, 2560, 1440));
                    int maxLong = hw8k ? 7680 : (hw4k ? 3840 : (hw2k ? 2560 : 1920));
                    int maxShort = hw8k ? 4320 : (hw4k ? 2160 : (hw2k ? 1440 : 1080));
                    int wantLong = maxLong;
                    int wantShort = maxShort;
                    if ("480p".equalsIgnoreCase(qualityPreset)) { maxLong = 1280; maxShort = 720; wantLong = 1280; wantShort = 720; }
                    else if ("720p".equalsIgnoreCase(qualityPreset)) { maxLong = 1920; maxShort = 1080; wantLong = 1280; wantShort = 720; }
                    else if ("1080p".equalsIgnoreCase(qualityPreset)) { maxLong = 1920; maxShort = 1080; wantLong = 1920; wantShort = 1080; }
                    else if ("2k".equalsIgnoreCase(qualityPreset) || "1440p".equalsIgnoreCase(qualityPreset)) {
                        maxLong = hw2k ? 2560 : 1920; maxShort = hw2k ? 1440 : 1080;
                        wantLong = maxLong; wantShort = maxShort;
                    }
                    Size best = sizes.get(0); int bestDiff = Integer.MAX_VALUE;
                    for (Size s : sizes) {
                        int sw = Math.max(s.getWidth(), s.getHeight()), sh = Math.min(s.getWidth(), s.getHeight());
                        if (sw > maxLong || sh > maxShort || sw < 640) continue;
                        try {
                            long minDur = map.getOutputMinFrameDuration(android.graphics.SurfaceTexture.class, s);
                            if (minDur <= 0L) minDur = map.getOutputMinFrameDuration(android.media.MediaRecorder.class, s);
                            if (minDur > 42000000L) continue;
                        } catch (Throwable ignoredFd) {}
                        float ar = (float) sw / Math.max(1f, sh);
                        int diff = Math.abs(sw - wantLong) + Math.abs(sh - wantShort) + (Math.abs(ar - (16f / 9f)) < 0.06f ? 0 : 1800);
                        if (diff < bestDiff) { bestDiff = diff; best = s; }
                    }
                    return best;
                }
            }
        } catch (Throwable ignored) {}
        return new Size(1280, 720);
    }

    private Range<Integer> pickBest30FpsRange(CameraManager cm, String cid) {
        try {
            CameraCharacteristics ch = cm.getCameraCharacteristics(cid);
            Range<Integer>[] ranges = ch.get(CameraCharacteristics.CONTROL_AE_AVAILABLE_TARGET_FPS_RANGES);
            if (ranges != null) {
                // [v104 ZERO-FLICKER / LOW-ISO CLARITY]: For local 1080p/4K recording under Indian 50Hz LED lighting,
                // prefer adaptive [15..24, 30] over rigid [30, 30] so AE can cleanly use 1/25s (40ms = exact 50Hz multiple)
                // indoors -> 2x brighter exposure, 2x LOWER ISO noise (zero white speckles/flicker!) & crisp 30fps in good light!
                Range<Integer> bestAdaptive = null;
                Range<Integer> exact30 = null;
                // [v294 LOW-ISO ZERO-GRAIN 50Hz SHUTTER]: Prefer adaptive [15..25, 30] (highest lower bound first) so indoor 50Hz LED uses 1/25s (2x lower ISO, 0 sparkling dots!) & daylight runs crisp 30fps!
                for (Range<Integer> r : ranges) {
                    if (r.getUpper() == 30) {
                        if (r.getLower() == 30) {
                            exact30 = r;
                        } else if (r.getLower() >= 15 && r.getLower() <= 25) {
                            if (bestAdaptive == null || r.getLower() > bestAdaptive.getLower()) bestAdaptive = r;
                        }
                    }
                }
                if (localRecordOnly && bestAdaptive != null) return bestAdaptive;
                if (exact30 != null) return exact30;
                if (bestAdaptive != null) return bestAdaptive;
            }
        } catch (Throwable ignored) {}
        return null;
    }

    private void openCamera() {
        if (activityClosing.get() || glCameraInputSurface == null) { flipBusy = false; return; }
        try {
            CameraManager cm = (CameraManager) getSystemService(Context.CAMERA_SERVICE);
            if (cm == null) { flipBusy = false; return; }
            final String cid = pickCameraId(cm, isFrontCamera);
            if (cid == null) { flipBusy = false; return; }
            Size chosen = pickOptimalCameraSize(cm, cid);
            camW = chosen.getWidth(); camH = chosen.getHeight();
            KavyaGlEncoderBridge gOpen = glBridge;
            if (gOpen != null) {
                gOpen.resetFaceBoxCenter();
                gOpen.setCameraParamsSync(camW, camH, isFrontCamera, getDisplayRotationDegrees(), 250L);
            }
            // [v299 HONEST PREVIEW RES BADGE]: Show true active camera tier & size (never fake 2160x3840 on a 1080p front camera!)
            if (!streaming.get()) {
                final int actL = Math.max(camW, camH), actS = Math.min(camW, camH);
                final int dispW = isHorizontal ? Math.min(outW, actL) : Math.min(outW, actS);
                final int dispH = isHorizontal ? Math.min(outH, actS) : Math.min(outH, actL);
                final String actTag = tierFromDims(Math.max(dispW, dispH), Math.min(dispW, dispH)).toUpperCase();
                uiHandler.post(() -> { if (bitrateTv != null && !streaming.get()) bitrateTv.setText(actTag + " " + dispW + "×" + dispH); });
            }
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) { flipBusy = false; return; }
            final Range<Integer> fpsRange = pickBest30FpsRange(cm, cid);
            camHasOis = false;
            activeEvSteps = 0;
            try {
                CameraCharacteristics chMeta = cm.getCameraCharacteristics(cid);
                int[] oisModes = chMeta.get(CameraCharacteristics.LENS_INFO_AVAILABLE_OPTICAL_STABILIZATION);
                if (oisModes != null) { for (int om : oisModes) { if (om == CameraMetadata.LENS_OPTICAL_STABILIZATION_MODE_ON) { camHasOis = true; break; } } }
                Range<Integer> evR = chMeta.get(CameraCharacteristics.CONTROL_AE_COMPENSATION_RANGE);
                if (evR != null) { evMinSteps = Math.max(-8, evR.getLower()); evMaxSteps = Math.min(8, evR.getUpper()); }
                camSensorRect = chMeta.get(CameraCharacteristics.SENSOR_INFO_ACTIVE_ARRAY_SIZE);
                Float maxZ = chMeta.get(CameraCharacteristics.SCALER_AVAILABLE_MAX_DIGITAL_ZOOM);
                camMaxDigitalZoom = (maxZ != null && maxZ > 1.0f) ? Math.min(4.0f, maxZ) : 1.0f;
                camZoomFactor = 1.0f;
                if (isFrontCamera) camTorchOn = false;
                Integer sOri = chMeta.get(CameraCharacteristics.SENSOR_ORIENTATION);
                camSensorOrientation = (sOri != null) ? sOri : (isFrontCamera ? 270 : 90);
                camSupportsAfContinuousVideo = false;
                camSupportsAfContinuousPic = false;
                int[] afModes = chMeta.get(CameraCharacteristics.CONTROL_AF_AVAILABLE_MODES);
                if (afModes != null) {
                    for (int am : afModes) {
                        if (am == CameraMetadata.CONTROL_AF_MODE_CONTINUOUS_VIDEO) camSupportsAfContinuousVideo = true;
                        if (am == CameraMetadata.CONTROL_AF_MODE_CONTINUOUS_PICTURE) camSupportsAfContinuousPic = true;
                    }
                }
                Integer mAfR = chMeta.get(CameraCharacteristics.CONTROL_MAX_REGIONS_AF);
                Integer mAeR = chMeta.get(CameraCharacteristics.CONTROL_MAX_REGIONS_AE);
                camMaxAfRegions = (mAfR != null) ? mAfR : 0;
                camMaxAeRegions = (mAeR != null) ? mAeR : 0;
                lastFaceAeUpdateMs = 0L; lastFaceAeCx = -1f; lastFaceAeCy = -1f;
            } catch (Throwable ignoredMeta) {}
            cm.openCamera(cid, new CameraDevice.StateCallback() {
                @Override public void onOpened(CameraDevice device) {
                    if (activityClosing.get()) { try { device.close(); } catch (Throwable ignoredC) {} flipBusy = false; return; }
                    camDisconnectedByOs = false;
                    cameraDevice = device; createCameraSession(device, fpsRange); flipBusy = false;
                }
                @Override public void onDisconnected(CameraDevice device) { camDisconnectedByOs = true; device.close(); cameraDevice = null; flipBusy = false; }
                @Override public void onError(CameraDevice device, int error) { device.close(); cameraDevice = null; flipBusy = false; }
            }, camHandler);
        } catch (Throwable ex) { flipBusy = false; }
    }

    private void createCameraSession(CameraDevice device, Range<Integer> fpsRange) {
        if (device == null || glCameraInputSurface == null) return;
        try {
            final CaptureRequest.Builder req = device.createCaptureRequest(CameraDevice.TEMPLATE_RECORD);
            req.addTarget(glCameraInputSurface);
            req.set(CaptureRequest.CONTROL_MODE, CaptureRequest.CONTROL_MODE_AUTO);
            int bestAf = camSupportsAfContinuousVideo ? CaptureRequest.CONTROL_AF_MODE_CONTINUOUS_VIDEO
                : (camSupportsAfContinuousPic ? CaptureRequest.CONTROL_AF_MODE_CONTINUOUS_PICTURE : CaptureRequest.CONTROL_AF_MODE_AUTO);
            try { req.set(CaptureRequest.CONTROL_AF_MODE, bestAf); } catch (Throwable ignoredAf) {}
            req.set(CaptureRequest.CONTROL_AWB_MODE, CaptureRequest.CONTROL_AWB_MODE_AUTO);
            // [v299 4-TIER PER-RESOLUTION ISP PROFILE]:
            // - Tier 0/1 (480p/720p/1080p incl. 20:9): HQ NR + HQ Hot-Pixel + HQ Tonemap/Color/Shading + FAST Edge (deep blacks, 0 dancing dots, silky 30fps!)
            // - Tier 2 (2K/1440p): FAST NR (no HAL stall) + HQ Hot-Pixel + HQ Tonemap/Color/Shading + FAST Edge
            // - Tier 3 (4K/8K or RTMP Live): FAST ISP for locked 30fps + HQ Hot-Pixel on local record
            int camResTier = calcCameraResTier(camW, camH);
            boolean isUltra4kCam = (camResTier >= 3);
            boolean useFastIsp = isUltra4kCam || !localRecordOnly;
            boolean useFastNr = (camResTier >= 2) || !localRecordOnly;
            try { req.set(CaptureRequest.NOISE_REDUCTION_MODE, useFastNr ? CameraMetadata.NOISE_REDUCTION_MODE_FAST : CameraMetadata.NOISE_REDUCTION_MODE_HIGH_QUALITY); } catch (Throwable ignored) {}
            try { req.set(CaptureRequest.EDGE_MODE, CameraMetadata.EDGE_MODE_FAST); } catch (Throwable ignored) {}
            try { req.set(CaptureRequest.HOT_PIXEL_MODE, localRecordOnly ? CameraMetadata.HOT_PIXEL_MODE_HIGH_QUALITY : CameraMetadata.HOT_PIXEL_MODE_FAST); } catch (Throwable ignored) {}
            try { req.set(CaptureRequest.COLOR_CORRECTION_MODE, useFastIsp ? CameraMetadata.COLOR_CORRECTION_MODE_FAST : CameraMetadata.COLOR_CORRECTION_MODE_HIGH_QUALITY); } catch (Throwable ignored) {}
            try { req.set(CaptureRequest.COLOR_CORRECTION_ABERRATION_MODE, CameraMetadata.COLOR_CORRECTION_ABERRATION_MODE_FAST); } catch (Throwable ignored) {}
            // Stock-Camera / Reels Stabilization Rule:
            // - Front Selfie camera: DISABLE EIS (prevents 20% sensor crop blur!) + prioritize crisp face AE!
            // - Back camera: Use OIS ONLY if hardware supports OIS, else EIS ONLY (NEVER both simultaneously!)
            if (isFrontCamera) {
                try { req.set(CaptureRequest.CONTROL_VIDEO_STABILIZATION_MODE, CameraMetadata.CONTROL_VIDEO_STABILIZATION_MODE_OFF); } catch (Throwable ignored) {}
                try { req.set(CaptureRequest.LENS_OPTICAL_STABILIZATION_MODE, CameraMetadata.LENS_OPTICAL_STABILIZATION_MODE_OFF); } catch (Throwable ignored) {}
            } else if (camHasOis) {
                try { req.set(CaptureRequest.CONTROL_VIDEO_STABILIZATION_MODE, CameraMetadata.CONTROL_VIDEO_STABILIZATION_MODE_OFF); } catch (Throwable ignored) {}
                try { req.set(CaptureRequest.LENS_OPTICAL_STABILIZATION_MODE, CameraMetadata.LENS_OPTICAL_STABILIZATION_MODE_ON); } catch (Throwable ignored) {}
            } else {
                try { req.set(CaptureRequest.CONTROL_VIDEO_STABILIZATION_MODE, CameraMetadata.CONTROL_VIDEO_STABILIZATION_MODE_ON); } catch (Throwable ignored) {}
                try { req.set(CaptureRequest.LENS_OPTICAL_STABILIZATION_MODE, CameraMetadata.LENS_OPTICAL_STABILIZATION_MODE_OFF); } catch (Throwable ignored) {}
            }
            try { req.set(CaptureRequest.CONTROL_AE_MODE, CameraMetadata.CONTROL_AE_MODE_ON); } catch (Throwable ignored) {}
            try { req.set(CaptureRequest.CONTROL_AE_EXPOSURE_COMPENSATION, activeEvSteps); } catch (Throwable ignored) {}
            synchronized (capReqLock) { activeCapReq = req; }
            try { req.set(CaptureRequest.TONEMAP_MODE, useFastIsp ? CameraMetadata.TONEMAP_MODE_FAST : CameraMetadata.TONEMAP_MODE_HIGH_QUALITY); } catch (Throwable ignored) {}
            try { req.set(CaptureRequest.SHADING_MODE, useFastIsp ? CameraMetadata.SHADING_MODE_FAST : CameraMetadata.SHADING_MODE_HIGH_QUALITY); } catch (Throwable ignored) {}
            try { req.set(CaptureRequest.CONTROL_AE_ANTIBANDING_MODE, CameraMetadata.CONTROL_AE_ANTIBANDING_MODE_50HZ); } catch (Throwable ignored) {}
            try { req.set(CaptureRequest.STATISTICS_FACE_DETECT_MODE, CameraMetadata.STATISTICS_FACE_DETECT_MODE_SIMPLE); } catch (Throwable ignored) {}
            if (fpsRange != null) {
                try { req.set(CaptureRequest.CONTROL_AE_TARGET_FPS_RANGE, fpsRange); } catch (Throwable ignored) {}
            }
            device.createCaptureSession(Collections.singletonList(glCameraInputSurface), new CameraCaptureSession.StateCallback() {
                @Override
                public void onConfigured(CameraCaptureSession session) {
                    if (activityClosing.get() || cameraDevice == null) { try { session.close(); } catch (Throwable ignoredCl) {} return; }
                    synchronized (capReqLock) { captureSession = session; }
                    try {
                        if (!isFrontCamera && camTorchOn) req.set(CaptureRequest.FLASH_MODE, CameraMetadata.FLASH_MODE_TORCH);
                        // [v284 HARDWARE FACE-TRACKING BOKEH & BACKLIT FACE-PRIORITY AE]: Runs on camHandler background thread (0 UI load!)
                        final CameraCaptureSession.CaptureCallback faceCb = new CameraCaptureSession.CaptureCallback() {
                            @Override
                            public void onCaptureCompleted(CameraCaptureSession s, CaptureRequest r, android.hardware.camera2.TotalCaptureResult res) {
                                if (activityClosing.get() || camSensorRect == null) return;
                                try {
                                    // [v299 PHYSICAL SCENE-BRIGHTNESS SENSOR]: Zero GPU cost — reads Camera2 ISO x exposure time so dim rooms stay bright & hazy/sunlit scenes get crisp rich blacks!
                                    KavyaGlEncoderBridge gbEv = glBridge;
                                    if (gbEv != null) {
                                        Integer isoV = res.get(android.hardware.camera2.CaptureResult.SENSOR_SENSITIVITY);
                                        Long expNsV = res.get(android.hardware.camera2.CaptureResult.SENSOR_EXPOSURE_TIME);
                                        if (isoV != null && expNsV != null && isoV > 0 && expNsV > 0L) {
                                            float evMetric = isoV * (expNsV / 1_000_000_000.0f);
                                            float rawBright = 1.0f - Math.max(0.0f, Math.min(1.0f, (evMetric - 14.0f) / 42.0f));
                                            gbEv.updateSceneBrightSmooth(rawBright);
                                        }
                                    }
                                    android.hardware.camera2.params.Face[] faces = res.get(android.hardware.camera2.CaptureResult.STATISTICS_FACES);
                                    if (faces == null || faces.length == 0) return;
                                    android.graphics.Rect bestF = null;
                                    long bestArea = 0L;
                                    for (android.hardware.camera2.params.Face f : faces) {
                                        if (f == null || f.getBounds() == null) continue;
                                        android.graphics.Rect b = f.getBounds();
                                        long a = (long) Math.max(0, b.width()) * Math.max(0, b.height());
                                        if (a > bestArea) { bestArea = a; bestF = b; }
                                    }
                                    if (bestF == null || bestArea <= 0L) return;
                                    int sw = Math.max(1, camSensorRect.width());
                                    int sh = Math.max(1, camSensorRect.height());
                                    float sx = (bestF.exactCenterX() - camSensorRect.left) / (float) sw;
                                    float sy = (bestF.exactCenterY() - camSensorRect.top) / (float) sh;
                                    float srw = (bestF.width() / (float) sw) * 0.55f;
                                    float srh = (bestF.height() / (float) sh) * 0.55f;
                                    float ux, uy, urw, urh;
                                    int effRot = (camSensorOrientation + (isFrontCamera ? getDisplayRotationDegrees() : (360 - getDisplayRotationDegrees()))) % 360;
                                    if (effRot == 90) { ux = 1.0f - sy; uy = sx; urw = srh; urh = srw; }
                                    else if (effRot == 270) { ux = sy; uy = 1.0f - sx; urw = srh; urh = srw; }
                                    else if (effRot == 180) { ux = 1.0f - sx; uy = 1.0f - sy; urw = srw; urh = srh; }
                                    else { ux = sx; uy = sy; urw = srw; urh = srh; }
                                    if (isFrontCamera) ux = 1.0f - ux;
                                    KavyaGlEncoderBridge gbF = glBridge;
                                    if (gbF != null) gbF.updateFaceBoxSmooth(ux, uy, urw, urh);

                                    // Throttled Hardware Face-Priority AE (exposes for poet's face instead of sunny window behind!)
                                    long nowF = System.currentTimeMillis();
                                    if (camMaxAeRegions > 0 && (nowF - lastFaceAeUpdateMs) > 1500L) {
                                        float dx = Math.abs(ux - lastFaceAeCx);
                                        float dy = Math.abs(uy - lastFaceAeCy);
                                        if (lastFaceAeCx < 0f || dx > 0.06f || dy > 0.06f) {
                                            synchronized (capReqLock) {
                                                if (activeCapReq != null && captureSession == s && !activityClosing.get()) {
                                                    // [v291 EDGE-FACE CLAMP]: Clamps Face.getBounds() inside sensor active array (prevents negative-coord MeteringRectangle IllegalArgumentException!)
                                                    int cL = Math.max(Math.max(0, camSensorRect.left), bestF.left);
                                                    int cT = Math.max(Math.max(0, camSensorRect.top), bestF.top);
                                                    int cR = Math.min(camSensorRect.right, bestF.right);
                                                    int cB = Math.min(camSensorRect.bottom, bestF.bottom);
                                                    if ((cR - cL) >= 16 && (cB - cT) >= 16) {
                                                        lastFaceAeUpdateMs = nowF;
                                                        lastFaceAeCx = ux; lastFaceAeCy = uy;
                                                        android.graphics.Rect safeFaceRect = new android.graphics.Rect(cL, cT, cR, cB);
                                                        android.hardware.camera2.params.MeteringRectangle[] fRegs = new android.hardware.camera2.params.MeteringRectangle[]{
                                                            new android.hardware.camera2.params.MeteringRectangle(safeFaceRect, 750)
                                                        };
                                                        activeCapReq.set(CaptureRequest.CONTROL_AE_REGIONS, fRegs);
                                                        s.setRepeatingRequest(activeCapReq.build(), this, camHandler);
                                                    }
                                                }
                                            }
                                        }
                                    }
                                } catch (Throwable ignoredF) {}
                            }
                        };
                        synchronized (capReqLock) {
                            activeFaceCb = faceCb;
                            if (captureSession == session && !activityClosing.get()) {
                                session.setRepeatingRequest(req.build(), faceCb, camHandler);
                            }
                        }
                        if (!isFrontCamera) uiHandler.postDelayed(() -> triggerTapAutofocusSilent(), 260L);
                    } catch (Throwable ignored) {}
                }
                @Override public void onConfigureFailed(CameraCaptureSession session) {}
            }, camHandler);
        } catch (Throwable ignored) {}
    }

    private void triggerTapAutofocusSilent() {
        synchronized (capReqLock) {
            try {
                if (captureSession == null || activeCapReq == null || isFrontCamera) return;
                int afMode = camSupportsAfContinuousVideo ? CaptureRequest.CONTROL_AF_MODE_CONTINUOUS_VIDEO
                    : (camSupportsAfContinuousPic ? CaptureRequest.CONTROL_AF_MODE_CONTINUOUS_PICTURE : CaptureRequest.CONTROL_AF_MODE_AUTO);
                activeCapReq.set(CaptureRequest.CONTROL_AF_MODE, afMode);
                activeCapReq.set(CaptureRequest.CONTROL_AF_TRIGGER, CaptureRequest.CONTROL_AF_TRIGGER_CANCEL);
                captureSession.capture(activeCapReq.build(), null, camHandler);
                activeCapReq.set(CaptureRequest.CONTROL_AF_TRIGGER, CaptureRequest.CONTROL_AF_TRIGGER_IDLE);
                captureSession.setRepeatingRequest(activeCapReq.build(), activeFaceCb, camHandler);
            } catch (Throwable ignored) {}
        }
    }

    private void triggerTapMeterAndFocus(float tx, float ty, int vw, int vh) {
        if (openDrawer != null && !openDrawer.isEmpty() && !"tp".equals(openDrawer)) return;
        if (vw <= 0 || vh <= 0) return;
        try {
            if (camSensorRect != null && (camMaxAeRegions > 0 || camMaxAfRegions > 0)) {
                // [v286 EXACT INVERSE TAP->SENSOR MAPPING]: Accurate for both Front (270° mirrored) & Back (90°) in Portrait & Landscape!
                float ux = Math.max(0.08f, Math.min(0.92f, tx / vw));
                float uy = Math.max(0.08f, Math.min(0.92f, ty / vh));
                float rx = isFrontCamera ? (1.0f - ux) : ux;
                int effRot = (camSensorOrientation + (isFrontCamera ? getDisplayRotationDegrees() : (360 - getDisplayRotationDegrees()))) % 360;
                float sx, sy;
                if (effRot == 90) { sx = uy; sy = 1.0f - rx; }
                else if (effRot == 270) { sx = 1.0f - uy; sy = rx; }
                else if (effRot == 180) { sx = 1.0f - rx; sy = 1.0f - uy; }
                else { sx = rx; sy = uy; }
                int sw = camSensorRect.width(), sh = camSensorRect.height();
                int sL = Math.max(0, camSensorRect.left), sT = Math.max(0, camSensorRect.top);
                int cx = sL + Math.round(sx * sw);
                int cy = sT + Math.round(sy * sh);
                int half = Math.max(60, Math.min(sw, sh) / 10);
                int mL = Math.max(sL, cx - half), mT = Math.max(sT, cy - half);
                int mR = Math.min(camSensorRect.right, cx + half), mB = Math.min(camSensorRect.bottom, cy + half);
                if ((mR - mL) < 16 || (mB - mT) < 16) return;
                android.graphics.Rect mr = new android.graphics.Rect(mL, mT, mR, mB);
                android.hardware.camera2.params.MeteringRectangle[] regs = new android.hardware.camera2.params.MeteringRectangle[]{
                    new android.hardware.camera2.params.MeteringRectangle(mr, 850)
                };
                synchronized (capReqLock) {
                    if (captureSession == null || activeCapReq == null) return;
                    if (camMaxAeRegions > 0) activeCapReq.set(CaptureRequest.CONTROL_AE_REGIONS, regs);
                    if (!isFrontCamera && camMaxAfRegions > 0) activeCapReq.set(CaptureRequest.CONTROL_AF_REGIONS, regs);
                    captureSession.setRepeatingRequest(activeCapReq.build(), activeFaceCb, camHandler);
                    lastFaceAeUpdateMs = System.currentTimeMillis() + 3000L; // Hold user's manual tap exposure for 4.5s!
                }
            }
            if (!isFrontCamera) triggerTapAutofocusSilent();
            Toast.makeText(this, isFrontCamera ? "☀️ चेहरे पर लाइट व क्लैरिटी सेट ✓" : "🎯 फ़ोकस व लाइट सेट ✓", Toast.LENGTH_SHORT).show();
        } catch (Throwable ignored) {}
    }

    private void toggleBackTorch() {
        if (isFrontCamera) return;
        camTorchOn = !camTorchOn;
        synchronized (capReqLock) {
            try {
                if (captureSession != null && activeCapReq != null) {
                    activeCapReq.set(CaptureRequest.FLASH_MODE, camTorchOn ? CameraMetadata.FLASH_MODE_TORCH : CameraMetadata.FLASH_MODE_OFF);
                    captureSession.setRepeatingRequest(activeCapReq.build(), activeFaceCb, camHandler);
                }
            } catch (Throwable ignored) {}
        }
        Toast.makeText(this, camTorchOn ? "🔦 बैक फ़्लैश चालू" : "🔦 बैक फ़्लैश बन्द", Toast.LENGTH_SHORT).show();
    }

    private void cycleCameraZoom() {
        if (camSensorRect == null || camMaxDigitalZoom < 1.5f) return;
        if (camZoomFactor < 1.4f) camZoomFactor = Math.min(camMaxDigitalZoom, 1.5f);
        else if (camZoomFactor < 1.9f && camMaxDigitalZoom >= 2.0f) camZoomFactor = 2.0f;
        else camZoomFactor = 1.0f;
        synchronized (capReqLock) {
            try {
                if (captureSession != null && activeCapReq != null) {
                    int sw = camSensorRect.width(), sh = camSensorRect.height();
                    int cw = Math.max(2, Math.round(sw / camZoomFactor));
                    int ch = Math.max(2, Math.round(sh / camZoomFactor));
                    int dx = (sw - cw) / 2, dy = (sh - ch) / 2;
                    activeCapReq.set(CaptureRequest.SCALER_CROP_REGION, new android.graphics.Rect(dx, dy, dx + cw, dy + ch));
                    captureSession.setRepeatingRequest(activeCapReq.build(), activeFaceCb, camHandler);
                }
            } catch (Throwable ignored) {}
        }
        Toast.makeText(this, String.format("🔍 ज़ूम: %.1fx", camZoomFactor), Toast.LENGTH_SHORT).show();
    }

    private void adjustExposureEv(int delta) {
        if (delta == 0) activeEvSteps = 0;
        else activeEvSteps = Math.max(evMinSteps, Math.min(evMaxSteps, activeEvSteps + (delta * 2)));
        synchronized (capReqLock) {
            try {
                if (captureSession != null && activeCapReq != null) {
                    activeCapReq.set(CaptureRequest.CONTROL_AE_EXPOSURE_COMPENSATION, activeEvSteps);
                    captureSession.setRepeatingRequest(activeCapReq.build(), activeFaceCb, camHandler);
                }
            } catch (Throwable ignored) {}
        }
        Toast.makeText(this, "☀️ कैमरा लाइट (EV): " + (activeEvSteps > 0 ? ("+" + activeEvSteps) : String.valueOf(activeEvSteps)), Toast.LENGTH_SHORT).show();
    }

    private void flipCameraMidStream() {
        if (flipBusy || activityClosing.get()) return;
        flipBusy = true;
        isFrontCamera = !isFrontCamera;
        synchronized (capReqLock) {
            activeFaceCb = null;
            activeCapReq = null;
            try { if (captureSession != null) { captureSession.close(); captureSession = null; } } catch (Throwable ignored) {}
        }
        try { if (cameraDevice != null) { cameraDevice.close(); cameraDevice = null; } } catch (Throwable ignored) {}
        Toast.makeText(this, isFrontCamera ? "🤳 फ्रंट कैमरा सक्रिय" : "📷 बैक कैमरा सक्रिय", Toast.LENGTH_SHORT).show();
        uiHandler.postDelayed(() -> {
            openCamera();
            if ("more".equals(openDrawer)) {
                uiHandler.postDelayed(() -> { if ("more".equals(openDrawer)) { toggleStudioDrawer(""); toggleStudioDrawer("more"); } }, 320L);
            }
        }, 120L);
    }

    private void toggleMute() {
        boolean m = !micMuted.get();
        micMuted.set(m);
        if (muteBtn != null) muteBtn.setText(m ? "🔇" : "🎙️");
        updateDockActiveStyles();
        Toast.makeText(this, m ? "🔇 माइक म्यूट (संगीत व स्ट्रीम चालू)" : "🎙️ माइक चालू", Toast.LENGTH_SHORT).show();
    }

    private final Runnable countdownTickRunnable = new Runnable() {
        @Override
        public void run() {
            if (!countdownRunning || activityClosing.get()) return;
            countdownLeft -= 1;
            if (countdownLeft <= 0) {
                countdownRunning = false;
                if (countdownOverlay != null) countdownOverlay.setVisibility(View.GONE);
                startEncodersAndPublishers();
            } else {
                if (countdownNumTv != null) countdownNumTv.setText(String.valueOf(countdownLeft));
                try { if (countdownNumTv != null) countdownNumTv.performHapticFeedback(android.view.HapticFeedbackConstants.VIRTUAL_KEY); } catch (Throwable ignoredH) {}
                uiHandler.postDelayed(this, 1000L);
            }
        }
    };

    private void cancelPreStartCountdown() {
        countdownRunning = false;
        uiHandler.removeCallbacks(countdownTickRunnable);
        if (countdownOverlay != null) countdownOverlay.setVisibility(View.GONE);
        if (statusPillTv != null) statusPillTv.setText(localRecordOnly ? "🎥 तैयार — शुरू दबाएँ" : "📡 तैयार — लाइव दबाएँ");
    }

    private void onMainRecordOrLiveBtnTapped() {
        if (streaming.get()) { confirmExitLive(); return; }
        if (countdownRunning) { cancelPreStartCountdown(); return; }
        if (openDrawer != null && !openDrawer.isEmpty() && !"tp".equals(openDrawer)) toggleStudioDrawer("");
        if (countdownSec <= 0) {
            startEncodersAndPublishers();
            return;
        }
        countdownRunning = true;
        countdownLeft = countdownSec;
        if (countdownNumTv != null) countdownNumTv.setText(String.valueOf(countdownLeft));
        if (countdownSubTv != null) countdownSubTv.setText(localRecordOnly ? "तैयार हो जाइए… रिकॉर्डिंग शुरू हो रही है" : "तैयार हो जाइए… लाइव शुरू हो रहा है");
        if (countdownOverlay != null) countdownOverlay.setVisibility(View.VISIBLE);
        if (statusPillTv != null) statusPillTv.setText("⏱️ " + countdownLeft + "…");
        uiHandler.removeCallbacks(countdownTickRunnable);
        uiHandler.postDelayed(countdownTickRunnable, 1000L);
    }

    // [v295 ZERO-ANR ASYNC RECORDING START]: Moves MediaCodecList scan, MediaCodec.configure/start, AudioRecord & MediaStore.insert OFF Main UI Thread!
    private void startEncodersAndPublishers() {
        if (streaming.getAndSet(true)) return;
        audioCaptureStopping.set(false);
        uiHandler.post(() -> {
            if (mainActionBtn != null) mainActionBtn.setEnabled(false);
            if (statusPillTv != null) statusPillTv.setText("⏳ शुरू हो रहा है…");
        });
        Thread startTh = new Thread(this::startEncodersAndPublishersBg, "kc-start-rec");
        startTh.setPriority(Thread.MAX_PRIORITY - 1);
        startRecThread = startTh;
        startTh.start();
    }

    private void startEncodersAndPublishersBg() {
        try {
        if (activityClosing.get() || activityPaused || isFinishing() || isDestroyed()) {
            streaming.set(false);
            uiHandler.post(() -> {
                if (!activityClosing.get() && mainActionBtn != null) mainActionBtn.setEnabled(true);
                if (!activityClosing.get() && statusPillTv != null) statusPillTv.setText(localRecordOnly ? "🎥 तैयार — शुरू दबाएँ" : "📡 तैयार — लाइव दबाएँ");
            });
            return;
        }
        streamStartNs = System.nanoTime();
        streamStartMs = System.currentTimeMillis();

        Surface encSurface = setupVideoEncoderWithFallback();
        if (encSurface == null || activityClosing.get() || activityPaused) {
            // [v296 ZERO-LEAK ABORT]: Release encoder/surface if user closed or backgrounded mid-init (zero BG FGS crash!)
            if (encSurface != null) { try { encSurface.release(); } catch (Throwable ignoredEs) {} }
            synchronized (videoCodecLock) {
                try { if (videoEncoder != null) { videoEncoder.stop(); videoEncoder.release(); videoEncoder = null; } } catch (Throwable ignoredVe) {}
            }
            streaming.set(false);
            if (!activityClosing.get()) {
                if (encSurface == null) {
                    uiHandler.post(() -> Toast.makeText(this, "हार्डवेयर वीडियो एन्कोडर उपलब्ध नहीं।", Toast.LENGTH_LONG).show());
                    stopAndFinish(false);
                } else {
                    uiHandler.post(() -> {
                        if (mainActionBtn != null) mainActionBtn.setEnabled(true);
                        if (statusPillTv != null) statusPillTv.setText(localRecordOnly ? "🎥 तैयार — शुरू दबाएँ" : "📡 तैयार — लाइव दबाएँ");
                    });
                }
            }
            return;
        }
        // [v207 POST-ENCODER FGS START]: Start Live Foreground Service ONLY after hardware encoder succeeds & Activity is foreground!
        isBroadcastingNow = true;
        KavyaRtmpLiveService.startLive(this, liveTitle, localRecordOnly);
        if (glBridge != null) {
            glBridge.setEncoderPortraitRotate90(localRecordOnly && muxRotate90Portrait);
            glBridge.attachEncoderSurface(encSurface, outW, outH, streamStartNs);
        }
        refreshBroadcastOverlay();
        // [v224 PREVIEW-MUSIC-HONOR] + [v284/v286 ZERO-OVERLAP HANDOFF]: Stop preview monitor strictly BEFORE audioRecThread starts!
        if (audioMixer != null) audioMixer.setRecordingActive(true);
        setupAudioEncoderAndRecord();
        String curActiveMus = (audioMixer != null) ? audioMixer.getActiveTrackId() : "";
        if (!userTouchedMusicInPreview && audioMixer != null && (curActiveMus == null || curActiveMus.isEmpty()) && initialMusicUrl != null && initialMusicUrl.startsWith("http")) {
            audioMixer.startTrack(initialMusicId, initialMusicName, initialMusicUrl);
        }

        if (localRecordOnly) {
            // [v192 ZERO-COPY DIRECT MEDIASTORE MUXER]: On API 29+, mux directly into MediaStore PFD (0 copy, 0 ANR, 0 double storage)!
            directGalleryUri = null; directGalleryPfd = null; directGalleryDisplayName = ""; localMp4File = null;
            if (Build.VERSION.SDK_INT >= 29) {
                try {
                    String fnameDirect = "KavyaChaupal_HD_" + System.currentTimeMillis() + ".mp4";
                    ContentValues cvD = new ContentValues();
                    cvD.put(MediaStore.MediaColumns.DISPLAY_NAME, fnameDirect);
                    cvD.put(MediaStore.MediaColumns.MIME_TYPE, "video/mp4");
                    cvD.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_MOVIES + "/KavyaChaupal");
                    cvD.put(MediaStore.MediaColumns.IS_PENDING, 1);
                    Uri uriD = getContentResolver().insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, cvD);
                    if (uriD != null) {
                        android.os.ParcelFileDescriptor pfdD = getContentResolver().openFileDescriptor(uriD, "rw");
                        if (pfdD != null) {
                            mediaMuxer = new MediaMuxer(pfdD.getFileDescriptor(), MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
                            directGalleryUri = uriD;
                            directGalleryPfd = pfdD;
                            directGalleryDisplayName = "Movies/KavyaChaupal/" + fnameDirect;
                        } else {
                            try { getContentResolver().delete(uriD, null, null); } catch (Throwable ignoredDelD) {}
                        }
                    }
                } catch (Throwable exDirect) {
                    mediaMuxer = null;
                    try { if (directGalleryPfd != null) directGalleryPfd.close(); } catch (Throwable ignoredCp) {}
                    try { if (directGalleryUri != null) getContentResolver().delete(directGalleryUri, null, null); } catch (Throwable ignoredCu) {}
                    directGalleryPfd = null; directGalleryUri = null; directGalleryDisplayName = "";
                }
            }
            if (mediaMuxer == null) {
                try {
                    File recDir = new File(getCacheDir(), "kc_native_rec");
                    if (!recDir.exists()) recDir.mkdirs();
                    localMp4File = new File(recDir, "KC_Studio_" + System.currentTimeMillis() + ".mp4");
                    mediaMuxer = new MediaMuxer(localMp4File.getAbsolutePath(), MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4);
                } catch (Throwable exM) { mediaMuxer = null; }
            }
            if (mediaMuxer == null) {
                uiHandler.post(() -> Toast.makeText(this, "⚠️ फ़ोन स्टोरेज या फ़ाइल अनुमति न मिलने से रिकॉर्डिंग शुरू नहीं हो सकी।", Toast.LENGTH_LONG).show());
                stopAndFinish(false);
                return;
            }
            if (muxRotate90Portrait) { try { mediaMuxer.setOrientationHint(90); } catch (Throwable ignoredOh) {} }
            muxVideoTrack = -1; muxAudioTrack = -1; muxerStarted = false; muxGotFirstVideoKey = false; muxBasePtsUs = -1L; muxAudioBasePtsUs = -1L; muxLastVideoPtsUs = -1L; muxLastAudioPtsUs = -1L;
        }
        publishers.clear();
        targetChipMap.clear();
        uiHandler.post(() -> { if (targetsChipRow != null) targetsChipRow.removeAllViews(); });
        for (int i = 0; i < targetsCfg.size(); i++) {
            JSONObject t = targetsCfg.get(i);
            final String tid = t.optString("id", "t" + i);
            final String label = t.optString("label", "लाइव लक्ष्य");
            String url = t.optString("serverUrl", "");
            String key = t.optString("streamKey", "");
            uiHandler.post(() -> {
                if (activityClosing.get() || targetsChipRow == null) return;
                TextView chip = makePill("⏳ " + label, "#CC2B070D", "#FEF08A", "#C6922C");
                LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT);
                lp.rightMargin = dp(6);
                chip.setOnClickListener(v -> {
                    String det = targetLastDetailMap.get(tid);
                    if (det != null && !det.isEmpty()) Toast.makeText(this, label + ": " + det, Toast.LENGTH_LONG).show();
                });
                targetsChipRow.addView(chip, lp);
                targetChipMap.put(tid, chip);
            });

            KavyaRtmpPublisher pub = new KavyaRtmpPublisher(
                tid, label, url, key, outW, outH, videoBitrateKbps, VIDEO_FPS, AUDIO_BITRATE_KBPS, AUDIO_SAMPLE_RATE, this
            );
            publishers.add(pub);
            pub.start();
        }
        if (activityClosing.get()) return;
        startDrainAndAudioThreads();
        // [v296 POST-INIT STOP ENABLE]: Enable Stop button ONLY after encoder, audio, muxer & drain threads are fully ready!
        uiHandler.post(() -> {
            if (activityClosing.get()) return;
            if (countdownChipTv != null) countdownChipTv.setVisibility(View.GONE);
            if (mainActionBtn != null) {
                mainActionBtn.setEnabled(true);
                mainActionBtn.setText("⏹️ रोकें");
                styleBtnBg(mainActionBtn, "#DC2626", "#FCA5A5", 14, 1);
            }
            if (bitrateTv != null) {
                int dW0 = (localRecordOnly && muxRotate90Portrait) ? outH : outW;
                int dH0 = (localRecordOnly && muxRotate90Portrait) ? outW : outH;
                bitrateTv.setText(dW0 + "×" + dH0);
            }
        });
        uiHandler.post(timerRunnable);
        } catch (Throwable exStart) {
            streaming.set(false);
            if (!activityClosing.get()) {
                uiHandler.post(() -> Toast.makeText(this, "⚠️ रिकॉर्डिंग प्रारंभ करने में त्रुटि", Toast.LENGTH_LONG).show());
                stopAndFinish(false);
            }
        } finally {
            if (startRecThread == Thread.currentThread()) startRecThread = null;
        }
    }

    private long getAvailableStorageMb() {
        try {
            StatFs sf = new StatFs(getCacheDir().getAbsolutePath());
            return sf.getAvailableBytes() / (1024L * 1024L);
        } catch (Throwable ignored) {
            return 2048L;
        }
    }

    private boolean isHwEncoderSupported(String mime, int w, int h) {
        return isHwEncoderSupportedStatic(mime, w, h);
    }

    public static boolean isHwEncoderSupportedStatic(String mime, int w, int h) {
        try {
            MediaCodecList mcl = new MediaCodecList(MediaCodecList.REGULAR_CODECS);
            for (MediaCodecInfo info : mcl.getCodecInfos()) {
                if (!info.isEncoder()) continue;
                String nameL = info.getName() != null ? info.getName().toLowerCase() : "";
                if (nameL.startsWith("omx.google.") || nameL.startsWith("c2.android.")) continue;
                for (String t : info.getSupportedTypes()) {
                    if (mime.equalsIgnoreCase(t)) {
                        MediaCodecInfo.VideoCapabilities vc = info.getCapabilitiesForType(t).getVideoCapabilities();
                        if (vc != null && vc.areSizeAndRateSupported(w, h, VIDEO_FPS)) return true;
                    }
                }
            }
        } catch (Throwable ignored) {}
        return false;
    }

    private static String tierFromDims(int longSide, int shortSide) {
        if (longSide >= 7000 && shortSide >= 3800) return "8k";
        if (longSide >= 3200 && shortSide >= 1800) return "4k";
        if (longSide >= 2300 && shortSide >= 1280) return "2k";
        if (longSide >= 1800 && shortSide >= 1000) return "1080p";
        if (longSide >= 1200 && shortSide >= 680) return "720p";
        return "480p";
    }

    private static String resolveEffectiveTier(String camTier, boolean e8k, boolean e4k, boolean e2k, boolean e1080) {
        if ("8k".equals(camTier) && e8k) return "8k";
        if (("8k".equals(camTier) || "4k".equals(camTier)) && e4k) return "4k";
        if (("8k".equals(camTier) || "4k".equals(camTier) || "2k".equals(camTier)) && e2k) return "2k";
        if (("8k".equals(camTier) || "4k".equals(camTier) || "2k".equals(camTier) || "1080p".equals(camTier)) && e1080) return "1080p";
        return "720p".equals(camTier) ? "720p" : "480p";
    }

    public static String probeDeviceVideoCapabilities(Context ctx) {
        JSONObject out = new JSONObject();
        try {
            boolean enc8kHevc = isHwEncoderSupportedStatic(MediaFormat.MIMETYPE_VIDEO_HEVC, 7680, 4320) || isHwEncoderSupportedStatic(MediaFormat.MIMETYPE_VIDEO_HEVC, 4320, 7680);
            boolean enc4kAvc = isHwEncoderSupportedStatic(MediaFormat.MIMETYPE_VIDEO_AVC, 3840, 2160) || isHwEncoderSupportedStatic(MediaFormat.MIMETYPE_VIDEO_AVC, 2160, 3840);
            boolean enc4kHevc = isHwEncoderSupportedStatic(MediaFormat.MIMETYPE_VIDEO_HEVC, 3840, 2160) || isHwEncoderSupportedStatic(MediaFormat.MIMETYPE_VIDEO_HEVC, 2160, 3840);
            boolean enc2kAvc = isHwEncoderSupportedStatic(MediaFormat.MIMETYPE_VIDEO_AVC, 2560, 1440) || isHwEncoderSupportedStatic(MediaFormat.MIMETYPE_VIDEO_AVC, 1440, 2560);
            boolean enc2kHevc = isHwEncoderSupportedStatic(MediaFormat.MIMETYPE_VIDEO_HEVC, 2560, 1440) || isHwEncoderSupportedStatic(MediaFormat.MIMETYPE_VIDEO_HEVC, 1440, 2560);
            boolean enc1080Avc = isHwEncoderSupportedStatic(MediaFormat.MIMETYPE_VIDEO_AVC, 1920, 1080) || isHwEncoderSupportedStatic(MediaFormat.MIMETYPE_VIDEO_AVC, 1080, 1920);
            int bW = 0, bH = 0, fW = 0, fH = 0;
            CameraManager cm = (CameraManager) ctx.getSystemService(Context.CAMERA_SERVICE);
            if (cm != null) {
                for (String cid : cm.getCameraIdList()) {
                    CameraCharacteristics ch = cm.getCameraCharacteristics(cid);
                    Integer facing = ch.get(CameraCharacteristics.LENS_FACING);
                    StreamConfigurationMap map = ch.get(CameraCharacteristics.SCALER_STREAM_CONFIGURATION_MAP);
                    if (map == null || facing == null) continue;
                    // Strict SurfaceTexture probe so reported capability matches actual real GL recording sizes!
                    Size[] stS = map.getOutputSizes(android.graphics.SurfaceTexture.class);
                    List<Size> sizes = new ArrayList<>();
                    if (stS != null) for (Size s : stS) sizes.add(s);
                    if (sizes.isEmpty()) {
                        Size[] mrS = map.getOutputSizes(android.media.MediaRecorder.class);
                        if (mrS != null) for (Size s : mrS) sizes.add(s);
                    }
                    if (sizes.isEmpty()) continue;
                    int maxL = 0, maxS = 0;
                    for (Size s : sizes) {
                        int sw = Math.max(s.getWidth(), s.getHeight());
                        int sh = Math.min(s.getWidth(), s.getHeight());
                        if (sw > 7680 || sh > 4320) continue;
                        try {
                            long md = map.getOutputMinFrameDuration(android.graphics.SurfaceTexture.class, s);
                            if (md <= 0L) md = map.getOutputMinFrameDuration(android.media.MediaRecorder.class, s);
                            if (md > 42000000L) continue;
                        } catch (Throwable ignoredMd) {}
                        if ((long) sw * sh > (long) maxL * maxS) { maxL = sw; maxS = sh; }
                    }
                    if (facing == CameraCharacteristics.LENS_FACING_BACK && (long) maxL * maxS > (long) bW * bH) { bW = maxL; bH = maxS; }
                    if (facing == CameraCharacteristics.LENS_FACING_FRONT && (long) maxL * maxS > (long) fW * fH) { fW = maxL; fH = maxS; }
                }
            }
            String effB = resolveEffectiveTier(tierFromDims(bW, bH), enc8kHevc, (enc4kAvc || enc4kHevc), (enc2kAvc || enc2kHevc), enc1080Avc);
            String effF = resolveEffectiveTier(tierFromDims(fW, fH), enc8kHevc, (enc4kAvc || enc4kHevc), (enc2kAvc || enc2kHevc), enc1080Avc);
            out.put("ok", true);
            out.put("backMaxW", bW); out.put("backMaxH", bH); out.put("backTier", effB);
            out.put("frontMaxW", fW); out.put("frontMaxH", fH); out.put("frontTier", effF);
            out.put("enc8kHevc", enc8kHevc);
            out.put("enc4kAvc", enc4kAvc);
            out.put("enc4kHevc", enc4kHevc);
            out.put("enc2kAvc", enc2kAvc);
            out.put("enc2kHevc", enc2kHevc);
            out.put("enc1080Avc", enc1080Avc);
        } catch (Throwable ex) {
            try { out.put("ok", false); out.put("err", String.valueOf(ex.getMessage())); } catch (Throwable ignored) {}
        }
        return out.toString();
    }

    private Surface setupVideoEncoderWithFallback() {
        long freeMb = getAvailableStorageMb();
        if (localRecordOnly && freeMb < 350L) {
            uiHandler.post(() -> Toast.makeText(this, "⚠️ फ़ोन में स्टोरेज कम है (" + freeMb + " MB) — कृपया खाली जगह बनाएँ", Toast.LENGTH_LONG).show());
        }
        int camLong = Math.max(camW, camH);
        int camShort = Math.min(camW, camH);
        boolean wantUltra = localRecordOnly && ("8k".equalsIgnoreCase(qualityPreset) || "4k".equalsIgnoreCase(qualityPreset) || "auto_max".equalsIgnoreCase(qualityPreset));
        boolean want2k = localRecordOnly && (wantUltra || "2k".equalsIgnoreCase(qualityPreset) || "1440p".equalsIgnoreCase(qualityPreset));
        boolean want8k = localRecordOnly && ("8k".equalsIgnoreCase(qualityPreset) || "auto_max".equalsIgnoreCase(qualityPreset));

        muxRotate90Portrait = false;
        List<Object[]> attempts = new ArrayList<>();
        if (want8k && freeMb >= 1400L && camLong >= 7000 && camShort >= 3800) {
            if (isHwEncoderSupported(MediaFormat.MIMETYPE_VIDEO_HEVC, 7680, 4320)) {
                attempts.add(new Object[]{7680, 4320, 52000, MediaFormat.MIMETYPE_VIDEO_HEVC, 0, "8K HEVC", !isHorizontal});
            }
        }
        if (wantUltra && freeMb >= 650L && camLong >= 3200 && camShort >= 1800) {
            if (isHwEncoderSupported(MediaFormat.MIMETYPE_VIDEO_AVC, 3840, 2160)) {
                attempts.add(new Object[]{3840, 2160, 36000, MediaFormat.MIMETYPE_VIDEO_AVC, 3, "4K UHD", !isHorizontal});
                attempts.add(new Object[]{3840, 2160, 30000, MediaFormat.MIMETYPE_VIDEO_AVC, 0, "4K UHD", !isHorizontal});
            }
            if (isHwEncoderSupported(MediaFormat.MIMETYPE_VIDEO_HEVC, 3840, 2160)) {
                attempts.add(new Object[]{3840, 2160, 26000, MediaFormat.MIMETYPE_VIDEO_HEVC, 0, "4K HEVC", !isHorizontal});
            }
        }
        // True 2K / 1440p QHD tier (unlocks 1440p/2K front & back sensors!)
        if (want2k && freeMb >= 450L && camLong >= 2300 && camShort >= 1280) {
            if (isHwEncoderSupported(MediaFormat.MIMETYPE_VIDEO_AVC, 2560, 1440)) {
                attempts.add(new Object[]{2560, 1440, 24000, MediaFormat.MIMETYPE_VIDEO_AVC, 3, "2K QHD", !isHorizontal});
                attempts.add(new Object[]{2560, 1440, 20000, MediaFormat.MIMETYPE_VIDEO_AVC, 0, "2K QHD", !isHorizontal});
            }
            if (isHwEncoderSupported(MediaFormat.MIMETYPE_VIDEO_HEVC, 2560, 1440)) {
                attempts.add(new Object[]{2560, 1440, 18000, MediaFormat.MIMETYPE_VIDEO_HEVC, 0, "2K HEVC", !isHorizontal});
            }
        }
        if (localRecordOnly) {
            int w10 = isHorizontal ? 1920 : 1080, h10 = isHorizontal ? 1080 : 1920;
            int w7 = isHorizontal ? 1280 : 720, h7 = isHorizontal ? 720 : 1280;
            int w48 = isHorizontal ? 864 : 480, h48 = isHorizontal ? 480 : 864;
            if ("480p".equalsIgnoreCase(qualityPreset)) {
                attempts.add(new Object[]{w48, h48, 5000, MediaFormat.MIMETYPE_VIDEO_AVC, 0, "480p HD"});
            } else if ("720p".equalsIgnoreCase(qualityPreset)) {
                attempts.add(new Object[]{w7, h7, 10000, MediaFormat.MIMETYPE_VIDEO_AVC, 2, "720p TV-HD"});
                attempts.add(new Object[]{w7, h7, 8000, MediaFormat.MIMETYPE_VIDEO_AVC, 0, "720p HD"});
            } else {
                attempts.add(new Object[]{w10, h10, 18000, MediaFormat.MIMETYPE_VIDEO_AVC, 2, "1080p TV-Master"});
                attempts.add(new Object[]{w10, h10, 14000, MediaFormat.MIMETYPE_VIDEO_AVC, 1, "1080p Main"});
                attempts.add(new Object[]{w10, h10, 12000, MediaFormat.MIMETYPE_VIDEO_AVC, 0, "1080p HD"});
                // [v223 TRUE-1080P PORTRAIT FALLBACK]: If chipset AVC encoder rejects 1080x1920 portrait directly, encode 1920x1080 + 90deg rotation hint BEFORE ever dropping to 720p!
                if (!isHorizontal) {
                    attempts.add(new Object[]{1920, 1080, 14000, MediaFormat.MIMETYPE_VIDEO_AVC, 0, "1080p HD", true});
                }
                attempts.add(new Object[]{w7, h7, 9000, MediaFormat.MIMETYPE_VIDEO_AVC, 0, "720p TV-HD"});
            }
            attempts.add(new Object[]{w48, h48, 5000, MediaFormat.MIMETYPE_VIDEO_AVC, 0, "480p Safe"});
        } else {
            attempts.add(new Object[]{outW, outH, videoBitrateKbps, MediaFormat.MIMETYPE_VIDEO_AVC, 2, Math.min(outW, outH) + "p LIVE"});
            attempts.add(new Object[]{outW, outH, videoBitrateKbps, MediaFormat.MIMETYPE_VIDEO_AVC, 1, Math.min(outW, outH) + "p LIVE"});
            attempts.add(new Object[]{outW, outH, videoBitrateKbps, MediaFormat.MIMETYPE_VIDEO_AVC, 0, Math.min(outW, outH) + "p LIVE"});
            attempts.add(new Object[]{isHorizontal ? 1280 : 720, isHorizontal ? 720 : 1280, 2800, MediaFormat.MIMETYPE_VIDEO_AVC, 0, "720p LIVE"});
            attempts.add(new Object[]{isHorizontal ? 864 : 480, isHorizontal ? 480 : 864, 1600, MediaFormat.MIMETYPE_VIDEO_AVC, 0, "480p LIVE"});
        }

        for (Object[] a : attempts) {
            int tw = (Integer) a[0], th = (Integer) a[1], tkbps = (Integer) a[2], prof = (Integer) a[4];
            String mime = (String) a[3], badge = (String) a[5];
            MediaCodec enc = null;
            Surface s = null;
            try {
                MediaFormat vf = MediaFormat.createVideoFormat(mime, tw, th);
                vf.setInteger(MediaFormat.KEY_COLOR_FORMAT, MediaCodecInfo.CodecCapabilities.COLOR_FormatSurface);
                vf.setInteger(MediaFormat.KEY_BIT_RATE, tkbps * 1000);
                vf.setInteger(MediaFormat.KEY_FRAME_RATE, VIDEO_FPS);
                vf.setInteger(MediaFormat.KEY_I_FRAME_INTERVAL, localRecordOnly ? 1 : 2);
                if (MediaFormat.MIMETYPE_VIDEO_AVC.equals(mime)) {
                    if (prof == 3) {
                        vf.setInteger(MediaFormat.KEY_PROFILE, MediaCodecInfo.CodecProfileLevel.AVCProfileHigh);
                        vf.setInteger(MediaFormat.KEY_LEVEL, MediaCodecInfo.CodecProfileLevel.AVCLevel51);
                        vf.setInteger(MediaFormat.KEY_BITRATE_MODE, MediaCodecInfo.EncoderCapabilities.BITRATE_MODE_VBR);
                    } else if (prof == 2) {
                        vf.setInteger(MediaFormat.KEY_PROFILE, MediaCodecInfo.CodecProfileLevel.AVCProfileHigh);
                        vf.setInteger(MediaFormat.KEY_LEVEL, MediaCodecInfo.CodecProfileLevel.AVCLevel41);
                        vf.setInteger(MediaFormat.KEY_BITRATE_MODE, localRecordOnly ? MediaCodecInfo.EncoderCapabilities.BITRATE_MODE_VBR : MediaCodecInfo.EncoderCapabilities.BITRATE_MODE_CBR);
                    } else if (prof == 1) {
                        vf.setInteger(MediaFormat.KEY_PROFILE, MediaCodecInfo.CodecProfileLevel.AVCProfileMain);
                        vf.setInteger(MediaFormat.KEY_LEVEL, MediaCodecInfo.CodecProfileLevel.AVCLevel41);
                        if (localRecordOnly) vf.setInteger(MediaFormat.KEY_BITRATE_MODE, MediaCodecInfo.EncoderCapabilities.BITRATE_MODE_VBR);
                    }
                } else if (MediaFormat.MIMETYPE_VIDEO_HEVC.equals(mime) && localRecordOnly) {
                    vf.setInteger(MediaFormat.KEY_BITRATE_MODE, MediaCodecInfo.EncoderCapabilities.BITRATE_MODE_VBR);
                }
                enc = MediaCodec.createEncoderByType(mime);
                enc.configure(vf, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE);
                s = enc.createInputSurface();
                enc.start();
                videoEncoder = enc; outW = tw; outH = th; videoBitrateKbps = tkbps;
                activeVideoMime = mime; activeQualityBadge = badge;
                muxRotate90Portrait = (a.length > 6 && Boolean.TRUE.equals(a[6]));
                if (localRecordOnly && want2k) {
                    boolean picked8k = "8k".equalsIgnoreCase(qualityPreset) || "auto_max".equalsIgnoreCase(qualityPreset);
                    boolean picked2k = "2k".equalsIgnoreCase(qualityPreset) || "1440p".equalsIgnoreCase(qualityPreset);
                    if ((picked8k && !badge.startsWith("8K")) || ("4k".equalsIgnoreCase(qualityPreset) && !badge.startsWith("4K")) || (picked2k && !badge.startsWith("2K"))) {
                        final String camHint = isFrontCamera ? " (इस फ़ोन के फ़्रंट कैमरे की यही अधिकतम हार्डवेयर सीमा है)" : "";
                        final String msgInfo = badge.startsWith("4K")
                            ? ("ℹ️ अधिकतम 4K Ultra-HD सक्रिय" + camHint)
                            : (badge.startsWith("2K")
                                ? ("ℹ️ अधिकतम 2K QHD (1440p) सक्रिय (" + (tkbps / 1000) + " Mbps)" + camHint)
                                : ("ℹ️ सक्रिय अधिकतम गुणवत्ता: " + badge + " (" + (tkbps / 1000) + " Mbps)" + camHint));
                        uiHandler.post(() -> Toast.makeText(this, msgInfo, Toast.LENGTH_LONG).show());
                    }
                }
                return s;
            } catch (Throwable ignored) {
                if (s != null) { try { s.release(); } catch (Throwable ignoredS) {} }
                if (enc != null && enc != videoEncoder) { try { enc.release(); } catch (Throwable ignoredE) {} }
                if (videoEncoder != null) { try { videoEncoder.release(); } catch (Throwable ignored2) {} videoEncoder = null; }
            }
        }
        return null;
    }

    private void setupAudioEncoderAndRecord() {
        try {
            MediaFormat af = MediaFormat.createAudioFormat(MediaFormat.MIMETYPE_AUDIO_AAC, AUDIO_SAMPLE_RATE, 1);
            af.setInteger(MediaFormat.KEY_AAC_PROFILE, MediaCodecInfo.CodecProfileLevel.AACObjectLC);
            af.setInteger(MediaFormat.KEY_BIT_RATE, (localRecordOnly ? 192 : AUDIO_BITRATE_KBPS) * 1000);
            af.setInteger(MediaFormat.KEY_MAX_INPUT_SIZE, 16384);
            audioEncoder = MediaCodec.createEncoderByType(MediaFormat.MIMETYPE_AUDIO_AAC);
            audioEncoder.configure(af, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE);
            audioEncoder.start();
        } catch (Throwable ignored) { audioEncoder = null; }
        try {
            int minBuf = AudioRecord.getMinBufferSize(AUDIO_SAMPLE_RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT);
            if (minBuf <= 0) minBuf = 4096;
            int recBuf = Math.max(minBuf * 4, 16384);
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                // [v210 STUDIO BROADCAST CLEAN-VOICE CAPTURE]:
                // NEVER use VOICE_COMMUNICATION, hardware AGC, or hardware AEC in solo Recording/RTMP Live!
                // Hardware AGC pumps ceiling-fan/room noise +20dB in pauses; hardware AEC garbles vocals whenever music plays.
                // Use clean full-bandwidth vocal sources + NoiseSuppressor ONLY; KavyaBroadcastAudioMixer runs deterministic 44.1kHz Studio DSP!
                // [v268 FULL-GAIN CAMCORDER-FIRST CAPTURE]: CAMCORDER/MIC deliver full vocal loudness on Redmi/Samsung/Vivo (VOICE_RECOGNITION fallback retained)!
                int[] sources = new int[]{
                    MediaRecorder.AudioSource.CAMCORDER,
                    MediaRecorder.AudioSource.MIC,
                    MediaRecorder.AudioSource.VOICE_RECOGNITION
                };
                for (int src : sources) {
                    try {
                        AudioRecord ar = new AudioRecord(src, AUDIO_SAMPLE_RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, recBuf);
                        if (ar.getState() == AudioRecord.STATE_INITIALIZED) {
                            audioRecord = ar;
                            try { if (NoiseSuppressor.isAvailable()) { noiseSuppressor = NoiseSuppressor.create(ar.getAudioSessionId()); if (noiseSuppressor != null) noiseSuppressor.setEnabled(true); } } catch (Throwable ignored) {}
                            // Explicitly keep hardware AEC & AGC disabled so solo vocal + music stays 100% pure & non-pumping!
                            echoCanceler = null;
                            agcEffect = null;
                            ar.startRecording();
                            break;
                        } else ar.release();
                    } catch (Throwable ignored) {}
                }
            }
        } catch (Throwable ignored) {}
        if (audioRecord == null) {
            uiHandler.post(() -> Toast.makeText(this, "⚠️ माइक्रोफ़ोन उपलब्ध नहीं है — कृपया Mic अनुमति जाँचें या अन्य कॉल बंद करें।", Toast.LENGTH_LONG).show());
        }
        cachedAacSeq = KavyaRtmpPublisher.buildAacSequenceHeader(new byte[]{0x12, 0x08});
        for (KavyaRtmpPublisher p : publishers) p.setAacSequenceHeader(cachedAacSeq);
    }

    private void startDrainAndAudioThreads() {
        videoDrainThread = new Thread(() -> {
            MediaCodec.BufferInfo bi = new MediaCodec.BufferInfo();
            while (streaming.get() && !Thread.currentThread().isInterrupted()) {
                try {
                    // [v297 ZERO-DEADLOCK NON-BLOCKING DRAIN]: Never call onNeedKeyframe inside muxerLock & never sleep while holding codec locks!
                    boolean needKfV = false;
                    boolean didWorkV = false;
                    boolean sawEosV = false;
                    synchronized (videoCodecLock) {
                    MediaCodec vEnc = videoEncoder;
                    if (vEnc == null) break;
                    int idx = vEnc.dequeueOutputBuffer(bi, 0L);
                    if (idx == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                        didWorkV = true;
                        MediaFormat fmt = vEnc.getOutputFormat();
                        ByteBuffer csd0 = fmt.getByteBuffer("csd-0");
                        ByteBuffer csd1 = fmt.getByteBuffer("csd-1");
                        if (csd0 != null) updateSpsPpsFromBuffer(csd0);
                        if (csd1 != null) updateSpsPpsFromBuffer(csd1);
                        emitAvcSeqIfReady();
                        if (localRecordOnly && mediaMuxer != null) {
                            synchronized (muxerLock) {
                                if (muxVideoTrack < 0 && !muxerStarted) {
                                    muxVideoTrack = mediaMuxer.addTrack(fmt);
                                    if (muxVideoTrack >= 0 && (muxAudioTrack >= 0 || audioEncoder == null)) { mediaMuxer.start(); muxerStarted = true; needKfV = true; }
                                }
                            }
                        }
                    } else if (idx >= 0) {
                        didWorkV = true;
                        ByteBuffer outBuf = vEnc.getOutputBuffer(idx);
                        if (outBuf != null && bi.size > 0) {
                            if (localRecordOnly && muxerStarted && muxVideoTrack >= 0 && (bi.flags & MediaCodec.BUFFER_FLAG_CODEC_CONFIG) == 0) {
                                boolean isMuxKey = (bi.flags & MediaCodec.BUFFER_FLAG_KEY_FRAME) != 0;
                                if (!muxGotFirstVideoKey && isMuxKey) {
                                    synchronized (muxerLock) {
                                        if (!muxGotFirstVideoKey) {
                                            muxBasePtsUs = Math.max(0L, bi.presentationTimeUs);
                                            muxGotFirstVideoKey = true;
                                        }
                                    }
                                }
                                if (muxGotFirstVideoKey) {
                                    synchronized (muxerLock) {
                                        try {
                                            MediaCodec.BufferInfo mbi = new MediaCodec.BufferInfo();
                                            long baseUs = Math.max(0L, muxBasePtsUs);
                                            long ptsV = Math.max(0L, bi.presentationTimeUs - baseUs);
                                            if (ptsV <= muxLastVideoPtsUs) ptsV = muxLastVideoPtsUs + 1000L;
                                            muxLastVideoPtsUs = ptsV;
                                            mbi.set(bi.offset, bi.size, ptsV, bi.flags);
                                            outBuf.position(bi.offset); outBuf.limit(bi.offset + bi.size);
                                            mediaMuxer.writeSampleData(muxVideoTrack, outBuf, mbi);
                                        } catch (Throwable ignoredM) {}
                                    }
                                }
                            }
                            if ((bi.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) { vEnc.releaseOutputBuffer(idx, false); sawEosV = true; break; }
                            if (localRecordOnly) { vEnc.releaseOutputBuffer(idx, false); continue; }
                            byte[] raw = new byte[bi.size];
                            outBuf.position(bi.offset); outBuf.limit(bi.offset + bi.size); outBuf.get(raw);
                            if ((bi.flags & MediaCodec.BUFFER_FLAG_CODEC_CONFIG) != 0) {
                                updateSpsPpsFromBytes(raw); emitAvcSeqIfReady();
                            } else {
                                List<byte[]> nals = KavyaRtmpPublisher.splitAnnexBNals(raw);
                                List<byte[]> mediaNals = new ArrayList<>();
                                boolean isKey = (bi.flags & MediaCodec.BUFFER_FLAG_KEY_FRAME) != 0;
                                boolean updatedCfg = false;
                                for (byte[] nal : nals) {
                                    if (nal.length == 0) continue;
                                    int nType = nal[0] & 0x1F;
                                    if (nType == 7) { spsBytes = nal; updatedCfg = true; }
                                    else if (nType == 8) { ppsBytes = nal; updatedCfg = true; }
                                    else if (nType == 9) continue;
                                    else { if (nType == 5) isKey = true; mediaNals.add(nal); }
                                }
                                if (updatedCfg) emitAvcSeqIfReady();
                                if (!mediaNals.isEmpty()) {
                                    byte[] flv = KavyaRtmpPublisher.buildFlvVideoPacket(mediaNals, isKey);
                                    if (flv != null) {
                                        long tsMs = Math.max(0L, bi.presentationTimeUs / 1000L);
                                        KavyaRtmpPublisher.FlvPacket pkt = new KavyaRtmpPublisher.FlvPacket(9, tsMs, flv, isKey);
                                        for (KavyaRtmpPublisher p : publishers) p.enqueueMedia(pkt);
                                    }
                                }
                            }
                        }
                        // [v298 ZERO-BYTE EOS FAST EXIT]: Catch 0-byte BUFFER_FLAG_END_OF_STREAM cleanly so stop finishes in <10ms!
                        if ((bi.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) { sawEosV = true; }
                        vEnc.releaseOutputBuffer(idx, false);
                    }
                    }
                    if (sawEosV) break;
                    if (needKfV) onNeedKeyframe("mux");
                    if (!didWorkV) { try { Thread.sleep(4L); } catch (InterruptedException ie) { break; } }
                } catch (Throwable ignored) {}
            }
        }, "KavyaVideoDrain");
        videoDrainThread.setDaemon(true);
        videoDrainThread.start();

        audioRecThread = new Thread(() -> {
            byte[] pcm = new byte[2048];
            long audioBasePtsUs = -1L;
            long samplesSent = 0L;
            long lastQueuedAudioPtsUs = -1L;
            while (streaming.get() && !audioCaptureStopping.get() && !Thread.currentThread().isInterrupted()) {
                try {
                    int n = 0;
                    AudioRecord ar = audioRecord;
                    if (ar != null) n = ar.read(pcm, 0, pcm.length);
                    else { try { Thread.sleep(23L); } catch (InterruptedException ie) { break; } n = pcm.length; Arrays.fill(pcm, (byte) 0); }
                    if (!streaming.get() || audioCaptureStopping.get() || Thread.currentThread().isInterrupted()) break;
                    if (n < 0) { try { Thread.sleep(10L); } catch (InterruptedException ie) { break; } continue; }
                    if (n == 0) continue;
                    long readDoneNs = System.nanoTime();
                    long bufDurUs = ((long) n * 1000000L) / (2L * AUDIO_SAMPLE_RATE);
                    long wallPtsUs = Math.max(0L, ((readDoneNs - streamStartNs) / 1000L) - bufDurUs);
                    // [v100 MASTER A/V SYNC LOCK]: Anchor audio PTS to the EXACT SAME `streamStartNs` monotonic clock as Video!
                    if (audioBasePtsUs < 0L) {
                        audioBasePtsUs = wallPtsUs;
                        samplesSent = 0L;
                    }
                    long ptsUs = audioBasePtsUs + (samplesSent * 1000000L) / AUDIO_SAMPLE_RATE;
                    long driftUs = wallPtsUs - ptsUs;
                    if (Math.abs(driftUs) > 45000L) {
                        audioBasePtsUs = wallPtsUs;
                        samplesSent = 0L;
                        ptsUs = wallPtsUs;
                    }
                    if (ptsUs <= lastQueuedAudioPtsUs) {
                        ptsUs = lastQueuedAudioPtsUs + Math.max(1000L, bufDurUs);
                    }
                    samplesSent += (n / 2L);
                    // Mix Live Mic + Background MP3 Music + Auto-Ducking + Soft Limiter!
                    KavyaBroadcastAudioMixer amSnap = audioMixer;
                    if (amSnap != null) {
                        lastMicVu = amSnap.mixIntoMicPcm(pcm, n, micMuted.get());
                    } else if (micMuted.get()) {
                        Arrays.fill(pcm, 0, n, (byte) 0);
                        lastMicVu = 0f;
                    }
                    boolean queuedA = false;
                    boolean abortA = false;
                    for (int aTry = 0; aTry < 3 && streaming.get() && !audioCaptureStopping.get(); aTry++) {
                        synchronized (codecReleaseLock) {
                            MediaCodec aEncIn = audioEncoder;
                            if (aEncIn == null || !streaming.get() || audioCaptureStopping.get()) { abortA = true; break; }
                            int inIdx = aEncIn.dequeueInputBuffer(0L);
                            if (inIdx >= 0) {
                                ByteBuffer inBuf = aEncIn.getInputBuffer(inIdx);
                                if (inBuf != null) {
                                    inBuf.clear();
                                    int copy = Math.min(n, inBuf.remaining());
                                    inBuf.put(pcm, 0, copy);
                                    lastQueuedAudioPtsUs = ptsUs;
                                    aEncIn.queueInputBuffer(inIdx, 0, copy, ptsUs, 0);
                                    queuedA = true;
                                }
                                break;
                            }
                        }
                        if (!queuedA) { try { Thread.sleep(3L); } catch (InterruptedException ie) { abortA = true; break; } }
                    }
                    if (abortA) break;
                } catch (Throwable ignored) {}
            }
        }, "KavyaAudioRec");
        audioRecThread.setDaemon(true);
        audioRecThread.start();

        audioDrainThread = new Thread(() -> {
            MediaCodec.BufferInfo bi = new MediaCodec.BufferInfo();
            while (streaming.get() && !Thread.currentThread().isInterrupted()) {
                try {
                    boolean needKfA = false;
                    boolean didWorkA = false;
                    synchronized (codecReleaseLock) {
                    MediaCodec aEncOut = audioEncoder;
                    if (aEncOut == null) break;
                    int idx = aEncOut.dequeueOutputBuffer(bi, 0L);
                    if (idx == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                        didWorkA = true;
                        MediaFormat fmt = aEncOut.getOutputFormat();
                        ByteBuffer csd0 = fmt.getByteBuffer("csd-0");
                        if (csd0 != null) {
                            ByteBuffer dup = csd0.duplicate();
                            byte[] asc = new byte[dup.remaining()];
                            dup.get(asc);
                            cachedAacSeq = KavyaRtmpPublisher.buildAacSequenceHeader(asc);
                            for (KavyaRtmpPublisher p : publishers) p.setAacSequenceHeader(cachedAacSeq);
                        }
                        if (localRecordOnly && mediaMuxer != null) {
                            synchronized (muxerLock) {
                                if (muxAudioTrack < 0 && !muxerStarted) {
                                    muxAudioTrack = mediaMuxer.addTrack(fmt);
                                    if (muxVideoTrack >= 0 && muxAudioTrack >= 0) { mediaMuxer.start(); muxerStarted = true; needKfA = true; }
                                }
                            }
                        }
                    } else if (idx >= 0) {
                        didWorkA = true;
                        ByteBuffer outBuf = aEncOut.getOutputBuffer(idx);
                        if (outBuf != null && bi.size > 0 && (bi.flags & MediaCodec.BUFFER_FLAG_CODEC_CONFIG) == 0) {
                            if (localRecordOnly && muxerStarted && muxAudioTrack >= 0 && muxGotFirstVideoKey) {
                                synchronized (muxerLock) {
                                    if (muxGotFirstVideoKey && muxBasePtsUs >= 0L) {
                                        // [v269 CLOCK-EPOCH MISMATCH AUDIO RESCUE]: Some Xiaomi/Qualcomm/MediaTek Surface encoders output raw uptime PTS instead of 0-based eglPresentationTime!
                                        // Keep shared muxBasePtsUs when clocks match (<=0.5s); if clocks diverge (>0.5s), anchor audio cleanly at first post-keyframe audio PTS so ZERO audio samples are ever dropped!
                                        long relPtsA = bi.presentationTimeUs - muxBasePtsUs;
                                        if (muxAudioBasePtsUs < 0L) {
                                            muxAudioBasePtsUs = (Math.abs(relPtsA) > 500000L) ? bi.presentationTimeUs : muxBasePtsUs;
                                        }
                                        if (muxAudioBasePtsUs != muxBasePtsUs) {
                                            relPtsA = bi.presentationTimeUs - muxAudioBasePtsUs;
                                        }
                                        if (relPtsA >= -20000L) {
                                            try {
                                                MediaCodec.BufferInfo abi = new MediaCodec.BufferInfo();
                                                long ptsA = Math.max(0L, relPtsA);
                                                if (ptsA <= muxLastAudioPtsUs) ptsA = muxLastAudioPtsUs + 1000L;
                                                muxLastAudioPtsUs = ptsA;
                                                abi.set(bi.offset, bi.size, ptsA, bi.flags);
                                                outBuf.position(bi.offset); outBuf.limit(bi.offset + bi.size);
                                                mediaMuxer.writeSampleData(muxAudioTrack, outBuf, abi);
                                            } catch (Throwable ignoredMa) {}
                                        }
                                    }
                                }
                            }
                            if (localRecordOnly) { aEncOut.releaseOutputBuffer(idx, false); continue; }
                            byte[] aac = new byte[bi.size];
                            outBuf.position(bi.offset); outBuf.limit(bi.offset + bi.size); outBuf.get(aac);
                            byte[] flv = KavyaRtmpPublisher.buildFlvAudioPacket(aac);
                            if (flv != null) {
                                long tsMs = Math.max(0L, bi.presentationTimeUs / 1000L);
                                KavyaRtmpPublisher.FlvPacket pkt = new KavyaRtmpPublisher.FlvPacket(8, tsMs, flv, false);
                                for (KavyaRtmpPublisher p : publishers) p.enqueueMedia(pkt);
                            }
                        }
                        aEncOut.releaseOutputBuffer(idx, false);
                    }
                    }
                    if (needKfA) onNeedKeyframe("mux");
                    if (!didWorkA) { try { Thread.sleep(4L); } catch (InterruptedException ie) { break; } }
                } catch (Throwable ignored) {}
            }
        }, "KavyaAudioDrain");
        audioDrainThread.setDaemon(true);
        audioDrainThread.start();
    }

    private void updateSpsPpsFromBuffer(ByteBuffer bb) {
        ByteBuffer dup = bb.duplicate();
        byte[] raw = new byte[dup.remaining()];
        dup.get(raw);
        updateSpsPpsFromBytes(raw);
    }

    private void updateSpsPpsFromBytes(byte[] raw) {
        for (byte[] nal : KavyaRtmpPublisher.splitAnnexBNals(raw)) {
            if (nal.length == 0) continue;
            int nType = nal[0] & 0x1F;
            if (nType == 7) spsBytes = nal;
            else if (nType == 8) ppsBytes = nal;
        }
    }

    private void emitAvcSeqIfReady() {
        byte[] curSps = spsBytes;
        byte[] curPps = ppsBytes;
        if (curSps != null && curPps != null && (cachedAvcSeq == null || !Arrays.equals(curSps, lastSeqSps) || !Arrays.equals(curPps, lastSeqPps))) {
            byte[] seq = KavyaRtmpPublisher.buildAvcSequenceHeader(curSps, curPps);
            if (seq != null) {
                lastSeqSps = curSps;
                lastSeqPps = curPps;
                cachedAvcSeq = seq;
                for (KavyaRtmpPublisher p : publishers) p.setAvcSequenceHeader(seq);
            }
        }
    }

    @Override
    public void onStatus(String targetId, String state, String detailHi, long bytesSent, int kbps, long dropped) {
        targetLastDetailMap.put(targetId, detailHi != null ? detailHi : "");
        uiHandler.post(() -> {
            if (activityClosing.get()) return;
            TextView chip = targetChipMap.get(targetId);
            if (chip == null) return;
            String icon = "live".equals(state) ? "🟢" : ("reconnecting".equals(state) ? "🔄" : ("error".equals(state) ? "⚠️" : "⏳"));
            String bg = "live".equals(state) ? "#CC14532D" : ("error".equals(state) ? "#CC991B1B" : "#CC2B070D");
            String label = targetId;
            for (JSONObject t : targetsCfg) {
                if (targetId.equals(t.optString("id", ""))) { label = t.optString("label", targetId); break; }
            }
            chip.setText(icon + " " + label + ("live".equals(state) ? (" " + kbps + "k") : ""));
            if (chip.getBackground() instanceof GradientDrawable) {
                ((GradientDrawable) chip.getBackground()).setColor(Color.parseColor(bg));
            }
        });
    }

    @Override
    public void onNeedKeyframe(String targetId) {
        synchronized (videoCodecLock) {
            try {
                MediaCodec vK = videoEncoder;
                if (vK != null && Build.VERSION.SDK_INT >= 19) {
                    Bundle b = new Bundle();
                    b.putInt(MediaCodec.PARAMETER_KEY_REQUEST_SYNC_FRAME, 0);
                    vK.setParameters(b);
                }
            } catch (Throwable ignored) {}
        }
    }

    private void confirmExitLive() {
        if (countdownRunning) { cancelPreStartCountdown(); return; }
        if (!streaming.get()) { stopAndFinish(false); return; }
        new AlertDialog.Builder(this)
            .setTitle(localRecordOnly ? (((activeQualityBadge != null && !activeQualityBadge.isEmpty()) ? activeQualityBadge : "HD") + " रिकॉर्डिंग समाप्त कर सेव करें?") : "सजीव प्रसारण समाप्त करें?")
            .setMessage(localRecordOnly ? "वीडियो सीधे फ़ोन गैलरी (Movies/KavyaChaupal) में HD MP4 के रूप में सहेजा जाएगा।" : "YouTube / Facebook पर चल रहा लाइव बंद हो जाएगा।")
            .setPositiveButton("हाँ, समाप्त करें", (d, w) -> stopAndFinish(true))
            .setNegativeButton("जारी रखें", null)
            .show();
    }

    private void safeJoin(Thread t) {
        if (t != null) { try { t.join(250L); } catch (Throwable ignored) {} }
    }

    private void stopAndFinish(boolean userEnded) {
        if (activityClosing.getAndSet(true)) return;
        tpAutoScroll = false;
        isBroadcastingNow = false;
        uiHandler.removeCallbacksAndMessages(null);

        long durSec = streamStartMs > 0 ? Math.max(1L, (System.currentTimeMillis() - streamStartMs) / 1000L) : 0L;
        long totBytes = 0L, totDropped = 0L;
        JSONArray tRes = new JSONArray();
        for (KavyaRtmpPublisher p : publishers) {
            totBytes = Math.max(totBytes, p.getBytesSent());
            totDropped += p.getDroppedFrames();
            try {
                JSONObject jo = new JSONObject();
                jo.put("id", p.id); jo.put("label", p.label);
                jo.put("status", p.getLastStatus()); jo.put("detail", p.getLastDetail());
                jo.put("bytesSent", p.getBytesSent());
                tRes.put(jo);
            } catch (Throwable ignored) {}
            p.stop();
        }
        try {
            JSONObject sum = new JSONObject();
            sum.put("event", "ended"); sum.put("userEnded", userEnded);
            sum.put("durationSec", durSec); sum.put("bytesSent", totBytes);
            sum.put("droppedFrames", totDropped); sum.put("targets", tRes);
            lastResultJson = sum.toString();
        } catch (Throwable ignored) {}

        // [v279 ZERO-ANR ASYNC TEARDOWN] + [v281 FGS-PROTECTED MP4 FINALIZE & ZERO-WINDOW-LEAK]:
        // Keep Foreground Service alive until MediaMuxer.stop() + gallery save complete so Android/MIUI NEVER kills process mid-MP4!
        final Context appCtx = getApplicationContext();
        final boolean wasActivelyStreaming = streaming.get() || (localRecordOnly && muxerStarted);
        runOnUiThread(() -> {
            try { if (mainActionBtn != null) mainActionBtn.setEnabled(false); } catch (Throwable ignoredBtn) {}
            if (wasActivelyStreaming && !isFinishing() && !isDestroyed()) {
                try {
                    AlertDialog dlg = new AlertDialog.Builder(KavyaRtmpLiveActivity.this)
                        .setMessage(localRecordOnly ? "⏳ HD वीडियो गैलरी में सहेजा जा रहा है…" : "⏳ प्रसारण सुरक्षित समाप्त हो रहा है…")
                        .setCancelable(false)
                        .create();
                    activeSavingDlg = dlg;
                    dlg.show();
                } catch (Throwable ignoredDlg) { activeSavingDlg = null; }
            }
        });

        Thread stopThread = new Thread(() -> {
            try {
            // [v296 START-BEFORE-STOP JOIN]: Wait cleanly if kc-start-rec is mid-init so zero encoder/muxer/FGS ever leaks after stop!
            Thread srJoin = startRecThread;
            if (srJoin != null && srJoin != Thread.currentThread()) {
                try { srJoin.join(1500L); } catch (Throwable ignoredSr) {}
            }
            for (KavyaRtmpPublisher pLate : publishers) { try { pLate.stop(); } catch (Throwable ignoredPl) {} }
            // [v192 CLEAN EOS DRAIN] + [v192 + v207 SAFE GL/EOS/CODEC/OVERLAY SHUTDOWN ORDER]: Sync-detach GL -> signal EOS -> join drains -> release codecs -> quit+join overlayThread -> release overlayRenderer!
            // [v295 ZERO-HANG INSTANT STOP]: Halt audio capture in lockstep with video EOS + interrupt waiting threads!
            audioCaptureStopping.set(true);
            AudioRecord arClose = audioRecord;
            audioRecord = null;
            if (arClose != null) { try { arClose.stop(); } catch (Throwable ignored) {} }
            if (audioRecThread != null) { try { audioRecThread.interrupt(); } catch (Throwable ignored) {} }
            if (glBridge != null) glBridge.detachEncoderSurfaceSync(500L);
            if (localRecordOnly) {
                boolean sentEos = false;
                synchronized (videoCodecLock) {
                    MediaCodec vEos = videoEncoder;
                    if (vEos != null) {
                        try { vEos.signalEndOfInputStream(); sentEos = true; } catch (Throwable ignoredEos) {}
                    }
                }
                if (sentEos) {
                    try { if (videoDrainThread != null) videoDrainThread.join(600L); } catch (Throwable ignoredJoin) {}
                }
            }
            streaming.set(false);
            if (videoDrainThread != null) { try { videoDrainThread.interrupt(); videoDrainThread.join(400L); } catch (Throwable ignored) {} }
            if (audioRecThread != null) { try { audioRecThread.interrupt(); audioRecThread.join(400L); } catch (Throwable ignored) {} }
            if (audioDrainThread != null) { try { audioDrainThread.interrupt(); audioDrainThread.join(400L); } catch (Throwable ignored) {} }
            // Release audioMixer strictly AFTER audioRecThread has exited (zero NPE/race with mixIntoMicPcm!)
            KavyaBroadcastAudioMixer amClose = audioMixer;
            audioMixer = null;
            if (amClose != null) { try { amClose.release(); } catch (Throwable ignoredAm) {} }
            synchronized (capReqLock) {
                activeFaceCb = null;
                activeCapReq = null;
                try { if (captureSession != null) { captureSession.close(); captureSession = null; } } catch (Throwable ignored) {}
            }
            try { if (cameraDevice != null) { cameraDevice.close(); cameraDevice = null; } } catch (Throwable ignored) {}
            try { if (noiseSuppressor != null) { noiseSuppressor.release(); noiseSuppressor = null; } } catch (Throwable ignored) {}
            try { if (echoCanceler != null) { echoCanceler.release(); echoCanceler = null; } } catch (Throwable ignored) {}
            try { if (agcEffect != null) { agcEffect.release(); agcEffect = null; } } catch (Throwable ignored) {}
            synchronized (videoCodecLock) {
                try { if (videoEncoder != null) { videoEncoder.stop(); videoEncoder.release(); videoEncoder = null; } } catch (Throwable ignored) {}
            }
            synchronized (codecReleaseLock) {
                if (arClose != null) { try { arClose.release(); } catch (Throwable ignored) {} }
                try { if (audioEncoder != null) { audioEncoder.stop(); audioEncoder.release(); audioEncoder = null; } } catch (Throwable ignored) {}
            }
            boolean wasMuxStarted = false;
            boolean muxStopOk = false;
            if (localRecordOnly && mediaMuxer != null) {
                synchronized (muxerLock) {
                    wasMuxStarted = muxerStarted;
                    try { if (muxerStarted) { mediaMuxer.stop(); muxStopOk = true; } } catch (Throwable ignoredMs) { muxStopOk = false; }
                    try { mediaMuxer.release(); } catch (Throwable ignoredMr) {}
                    mediaMuxer = null; muxerStarted = false;
                }
            }
            KavyaGlEncoderBridge gClose = glBridge;
            glBridge = null;
            if (gClose != null) { try { gClose.releaseSync(400L); } catch (Throwable ignoredGl) {} }
            Handler ohClose = overlayHandler;
            overlayHandler = null;
            if (ohClose != null) { try { ohClose.removeCallbacksAndMessages(null); } catch (Throwable ignoredOh) {} }
            if (overlayThread != null) { try { overlayThread.quitSafely(); overlayThread.join(400L); } catch (Throwable ignored) {} overlayThread = null; }
            KavyaBroadcastOverlayRenderer ovrClose = overlayRenderer;
            overlayRenderer = null;
            if (ovrClose != null) { try { ovrClose.release(); } catch (Throwable ignoredOvr) {} }
            if (camThread != null) { try { camThread.quitSafely(); } catch (Throwable ignored) {} camThread = null; }

            if (localRecordOnly && directGalleryUri != null) {
                long directBytes = 0L;
                try { if (directGalleryPfd != null) directBytes = directGalleryPfd.getStatSize(); } catch (Throwable ignoredSz) {}
                try { if (directGalleryPfd != null) directGalleryPfd.close(); } catch (Throwable ignoredPfd) {}
                directGalleryPfd = null;
                if (wasMuxStarted && muxStopOk && muxGotFirstVideoKey && directBytes > 4096L) {
                    try {
                        ContentValues cvDone = new ContentValues();
                        cvDone.put(MediaStore.MediaColumns.IS_PENDING, 0);
                        appCtx.getContentResolver().update(directGalleryUri, cvDone, null, null);
                    } catch (Throwable ignoredUpDone) {}
                    savedGalleryDisplayName = directGalleryDisplayName;
                    try {
                        JSONObject sumM = new JSONObject(lastResultJson);
                        sumM.put("mode", "local_record");
                        sumM.put("bytesSent", directBytes);
                        sumM.put("galleryName", savedGalleryDisplayName);
                        int effW = (localRecordOnly && muxRotate90Portrait) ? outH : outW;
                        int effH = (localRecordOnly && muxRotate90Portrait) ? outW : outH;
                        sumM.put("qualityBadge", activeQualityBadge);
                        sumM.put("width", effW);
                        sumM.put("height", effH);
                        lastResultJson = sumM.toString();
                    } catch (Throwable ignoredJ) {}
                } else {
                    try { appCtx.getContentResolver().delete(directGalleryUri, null, null); } catch (Throwable ignoredDelEmpty) {}
                }
                directGalleryUri = null;
            } else if (localRecordOnly && localMp4File != null && localMp4File.exists() && localMp4File.length() > 4096L) {
                // [v192 ANR-FREE BACKGROUND GALLERY COPY]: Copy off Main UI Thread & preserve localMp4File if copy fails!
                final File srcCopy = localMp4File;
                final long fBytes = srcCopy.length();
                String savedPath = saveMp4ToPhoneGallery(srcCopy);
                if (savedPath != null && !savedPath.isEmpty()) {
                    savedGalleryDisplayName = savedPath;
                    try {
                        JSONObject sumM = new JSONObject(lastResultJson);
                        sumM.put("mode", "local_record");
                        sumM.put("bytesSent", fBytes);
                        sumM.put("galleryName", savedGalleryDisplayName);
                        int effW2 = (localRecordOnly && muxRotate90Portrait) ? outH : outW;
                        int effH2 = (localRecordOnly && muxRotate90Portrait) ? outW : outH;
                        sumM.put("qualityBadge", activeQualityBadge);
                        sumM.put("width", effW2);
                        sumM.put("height", effH2);
                        lastResultJson = sumM.toString();
                    } catch (Throwable ignoredJ) {}
                    try { srcCopy.delete(); } catch (Throwable ignoredD) {}
                }
            }
            } finally {
                try { KavyaRtmpLiveService.stopLive(getApplicationContext()); } catch (Throwable ignoredSl) {}
                pendingResultReady = true;
                runOnUiThread(() -> {
                    AlertDialog dClose = activeSavingDlg;
                    activeSavingDlg = null;
                    try { if (dClose != null && dClose.isShowing()) dClose.dismiss(); } catch (Throwable ignoredDs) {}
                    if (!isFinishing() && !isDestroyed()) finish();
                });
            }
        }, "kc-stop-cleanup");
        stopThread.setDaemon(false);
        stopThread.start();
    }

    private String saveMp4ToPhoneGallery(File srcFile) {
        final Context appCtx = getApplicationContext();
        String fname = "KavyaChaupal_HD_" + System.currentTimeMillis() + ".mp4";
        try {
            if (Build.VERSION.SDK_INT >= 29) {
                ContentValues cv = new ContentValues();
                cv.put(MediaStore.MediaColumns.DISPLAY_NAME, fname);
                cv.put(MediaStore.MediaColumns.MIME_TYPE, "video/mp4");
                cv.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_MOVIES + "/KavyaChaupal");
                cv.put(MediaStore.MediaColumns.IS_PENDING, 1);
                Uri uri = appCtx.getContentResolver().insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, cv);
                if (uri != null) {
                    boolean copyOk = false;
                    try (OutputStream out = appCtx.getContentResolver().openOutputStream(uri); FileInputStream in = new FileInputStream(srcFile)) {
                        if (out != null) {
                            byte[] buf = new byte[32768]; int n;
                            while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                            out.flush();
                            copyOk = true;
                        }
                    } finally {
                        if (copyOk) {
                            cv.clear();
                            cv.put(MediaStore.MediaColumns.IS_PENDING, 0);
                            try { appCtx.getContentResolver().update(uri, cv, null, null); } catch (Throwable ignoredUp) {}
                        } else {
                            try { appCtx.getContentResolver().delete(uri, null, null); } catch (Throwable ignoredDel) {}
                        }
                    }
                    if (copyOk) return "Movies/KavyaChaupal/" + fname;
                }
            } else {
                File dir = new File(appCtx.getExternalFilesDir(Environment.DIRECTORY_MOVIES), "KavyaChaupal");
                if (!dir.exists()) dir.mkdirs();
                File dst = new File(dir, fname);
                try (java.io.FileOutputStream out = new java.io.FileOutputStream(dst); FileInputStream in = new FileInputStream(srcFile)) {
                    byte[] buf = new byte[32768]; int n;
                    while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                    out.flush();
                }
                MediaScannerConnection.scanFile(appCtx, new String[]{dst.getAbsolutePath()}, new String[]{"video/mp4"}, null);
                return dst.getName();
            }
        } catch (Throwable ignored) {}
        return null;
    }

    @Override
    protected void onPause() {
        super.onPause();
        activityPaused = true;
        // [v292 ANDROID 14-16 ZERO-BG-FGS-CRASH]: Cancel pending 3-2-1 countdown on backgrounding so Camera/Mic FGS never starts from background!
        if (countdownRunning) cancelPreStartCountdown();
        // [v289 LIFECYCLE PREVIEW SILENCE]: Silence preview music when leaving screen before recording starts (never disrupts active recording/live!)
        if (!streaming.get() && !activityClosing.get()) {
            KavyaBroadcastAudioMixer amP = audioMixer;
            if (amP != null) amP.setPreviewPaused(true);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        activityPaused = false;
        if (!streaming.get() && !activityClosing.get()) {
            KavyaBroadcastAudioMixer amR = audioMixer;
            if (amR != null) amR.setPreviewPaused(false);
        }
        if (camDisconnectedByOs && !activityClosing.get() && glCameraInputSurface != null && hasPermissions()) {
            camDisconnectedByOs = false;
            openCamera();
        }
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (!tpStanzas.isEmpty() && ((tpStanzaMode && "tp".equals(openDrawer)) || ovlState.showCaptionBar)) {
            if (keyCode == KeyEvent.KEYCODE_VOLUME_DOWN) {
                if (event == null || event.getRepeatCount() == 0) stepNativeTpStanza(1);
                return true;
            }
            if (keyCode == KeyEvent.KEYCODE_VOLUME_UP) {
                if (event == null || event.getRepeatCount() == 0) stepNativeTpStanza(-1);
                return true;
            }
        }
        return super.onKeyDown(keyCode, event);
    }

    @Override
    public boolean onKeyUp(int keyCode, KeyEvent event) {
        if (!tpStanzas.isEmpty() && ((tpStanzaMode && "tp".equals(openDrawer)) || ovlState.showCaptionBar)) {
            if (keyCode == KeyEvent.KEYCODE_VOLUME_DOWN || keyCode == KeyEvent.KEYCODE_VOLUME_UP) {
                return true;
            }
        }
        return super.onKeyUp(keyCode, event);
    }

    @Override
    public void onBackPressed() { confirmExitLive(); }

    @Override
    protected void onDestroy() {
        AlertDialog dLeak = activeSavingDlg;
        activeSavingDlg = null;
        try { if (dLeak != null && dLeak.isShowing()) dLeak.dismiss(); } catch (Throwable ignoredDl) {}
        if (stopReceiverBound) {
            try { unregisterReceiver(stopReceiver); } catch (Throwable ignored) {}
            stopReceiverBound = false;
        }
        if (!activityClosing.get()) stopAndFinish(false);
        super.onDestroy();
    }
}
