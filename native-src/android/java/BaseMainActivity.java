package com.kavyachaupal.app;

import android.Manifest;
import android.app.NotificationManager;
import android.app.PictureInPictureParams;
import android.content.res.Configuration;
import android.util.Rational;
import android.content.ContentValues;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.media.AudioAttributes;
import android.media.AudioDeviceCallback;
import android.media.AudioDeviceInfo;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.provider.Settings;
import android.graphics.Color;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.widget.FrameLayout;
import androidx.activity.OnBackPressedCallback;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebChromeClient;
import com.google.firebase.messaging.FirebaseMessaging;
import org.json.JSONObject;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * [v216 ZERO-DUPLICATION BASE ACTIVITY]: Shared 100% Play-Clean Capacitor BridgeActivity base class.
 * Play Store MainActivity (~12 lines) and Direct-APK MainActivity (~579 lines) both extend this class.
 */
public abstract class BaseMainActivity extends BridgeActivity {
    protected boolean kcBridgesAdded = false;
    protected volatile String kcPendingNativeActionJson = "";
    protected volatile boolean kcHadExplicitLaunchAction = false;
    protected final Object kcActionLock = new Object();
    protected static final int KC_WARM_BG = 0xFF2B070D;
    // [v266 NATIVE VIDEO FULLSCREEN & LANDSCAPE ENGINE]: True Android WebChromeClient custom-view + immersive landscape rotation!
    private boolean kcWebChromeInstalled = false;
    private volatile boolean kcImmersiveFsActive = false;
    private volatile boolean kcModalVideoFsActive = false;
    private volatile boolean kcStudioLandscapeActive = false;
    private volatile boolean kcNextFullscreenIsVertical = false;
    private View kcCustomFsView = null;
    private FrameLayout kcCustomFsContainer = null;
    private WebChromeClient.CustomViewCallback kcCustomFsCallback = null;
    private OnBackPressedCallback kcFsBackCallback = null;

    protected boolean kcIsPlayStoreBuild() { return true; }
    protected boolean kcIsBatteryUnrestricted() { return true; }
    protected void kcOnResumeExtra() {}
    protected void kcOnStartExtra() {}
    protected void kcRegisterExtraBridges() {}
    protected void kcOnDestroyExtra() {}
    protected void kcOpenAutostartSettingsImpl() {
        runOnUiThread(() -> {
            try {
                Intent appSettings = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
                appSettings.setData(Uri.parse("package:" + getPackageName()));
                startActivity(appSettings);
            } catch (Throwable ignored) {}
        });
    }
    protected Object kcCreateNotifyBridge() { return new KcBaseNotifyBridge(); }
    private final Map<String, OutputStream> kcVidStreams = new ConcurrentHashMap<>();
    private final Map<String, Uri> kcVidUris = new ConcurrentHashMap<>();
    private final Map<String, File> kcVidFiles = new ConcurrentHashMap<>();
    private final Map<String, String> kcVidMimes = new ConcurrentHashMap<>();
    private AudioFocusRequest kcCallAudioFocusReq = null;
    private AudioFocusRequest kcListenerAudioFocusReq = null;
    private volatile boolean kcGsmCallInterrupted = false;
    // [v195 THREAD-SAFE AUDIO & SINGLE HANDLER]: volatile flags + single kcMainHandler cleaned in onDestroy()!
    private final Handler kcMainHandler = new Handler(Looper.getMainLooper());
    private volatile boolean kcInCallAudioMode = false;
    private final AudioManager.OnAudioFocusChangeListener kcAudioFocusListener = new AudioManager.OnAudioFocusChangeListener() {
        @Override
        public void onAudioFocusChange(int focusChange) {
            if (!kcInCallAudioMode && !kcOngoingCallActive) return;
            if (focusChange == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT || focusChange == AudioManager.AUDIOFOCUS_LOSS) {
                // [v114 CRITICAL FIX]: ONLY mute/pause app call if Android is ACTUALLY in a cellular phone call (MODE_IN_CALL / MODE_RINGTONE)!
                // Prevents notifications, WebView AudioContext (⏺️ रिकॉर्ड) or system chimes from falsely muting mic & dropping call audio!
                boolean isRealCellularCall = false;
                try {
                    AudioManager amChk = (AudioManager) getSystemService(AUDIO_SERVICE);
                    int mNow = (amChk != null) ? amChk.getMode() : AudioManager.MODE_NORMAL;
                    isRealCellularCall = (mNow == AudioManager.MODE_IN_CALL || mNow == AudioManager.MODE_RINGTONE);
                } catch (Throwable ignoredChk) {}
                if (isRealCellularCall && !kcGsmCallInterrupted) {
                    kcGsmCallInterrupted = true;
                    kcNotifyWebGsmCallState(true);
                } else if (!isRealCellularCall && !kcGsmCallInterrupted) {
                    // [v116] Android 12-15 GSM calls can fire focus-loss 40-120ms before mode switches to MODE_RINGTONE/MODE_IN_CALL;
                    // verify once after 250ms (notifications & AudioContext NEVER enter MODE_IN_CALL/MODE_RINGTONE -> 0% false mutes!)
                    kcMainHandler.postDelayed(() -> {
                        if ((!kcInCallAudioMode && !kcOngoingCallActive) || kcGsmCallInterrupted) return;
                        try {
                            AudioManager am2 = (AudioManager) getSystemService(AUDIO_SERVICE);
                            int m2 = (am2 != null) ? am2.getMode() : AudioManager.MODE_NORMAL;
                            if (m2 == AudioManager.MODE_IN_CALL || m2 == AudioManager.MODE_RINGTONE) {
                                kcGsmCallInterrupted = true;
                                kcNotifyWebGsmCallState(true);
                            }
                        } catch (Throwable ignoredChk2) {}
                    }, 250L);
                }
            } else if (focusChange == AudioManager.AUDIOFOCUS_GAIN) {
                if (kcGsmCallInterrupted) {
                    kcGsmCallInterrupted = false;
                    try { if (kcInCallAudioMode) kcApplyCallAudioRouting(kcLastWantSpeaker); else if (kcOngoingCallActive) kcRequestListenerMediaFocus(); } catch (Throwable ignoredR) {}
                    kcNotifyWebGsmCallState(false);
                    // [v118] Re-assert speaker/AEC routing 450ms later after Android Telecom finishes releasing MODE_IN_CALL!
                    kcMainHandler.postDelayed(() -> {
                        try { if (kcInCallAudioMode && !kcGsmCallInterrupted) kcApplyCallAudioRouting(kcLastWantSpeaker); } catch (Throwable ignoredR2) {}
                    }, 450L);
                }
            }
        }
    };
    private void kcNotifyWebGsmCallState(final boolean onPhoneCall) {
        try {
            if (getBridge() == null || getBridge().getWebView() == null) return;
            final String js = "if(window.kcOnNativePhoneCallState){window.kcOnNativePhoneCallState(" + (onPhoneCall ? "true" : "false") + ");}";
            runOnUiThread(() -> {
                try {
                    if (!onPhoneCall) {
                        getBridge().getWebView().onResume();
                        getBridge().getWebView().resumeTimers();
                    }
                    getBridge().getWebView().evaluateJavascript(js, null);
                } catch (Throwable ignored) {}
            });
        } catch (Throwable ignored) {}
    }
    private volatile boolean kcLastHeadsetState = false;
    private volatile boolean kcLastWantSpeaker = true;
    private final Object kcAudioLock = new Object();
    private AudioDeviceCallback kcAudioDevCb = null;
    private volatile boolean kcOngoingCallActive = false;
    private volatile boolean kcOngoingCallIsVideo = false;
    private volatile String kcOngoingCallPeer = "";
    private long kcLastTokenFetchMs = 0L;

    private boolean kcHasExternalHeadset(AudioManager am) {
        if (am == null) return false;
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                AudioDeviceInfo[] outs = am.getDevices(AudioManager.GET_DEVICES_OUTPUTS);
                for (AudioDeviceInfo d : outs) {
                    int t = d.getType();
                    if (t == AudioDeviceInfo.TYPE_WIRED_HEADSET || t == AudioDeviceInfo.TYPE_WIRED_HEADPHONES ||
                        t == AudioDeviceInfo.TYPE_BLUETOOTH_SCO || t == AudioDeviceInfo.TYPE_BLUETOOTH_A2DP ||
                        t == AudioDeviceInfo.TYPE_USB_HEADSET || t == AudioDeviceInfo.TYPE_HEARING_AID || t == 26) {
                        return true;
                    }
                }
            }
        } catch (Throwable ignored) {}
        return false;
    }


    private boolean kcHasBluetoothHeadset(AudioManager am) {
        if (am == null) return false;
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                AudioDeviceInfo[] outs = am.getDevices(AudioManager.GET_DEVICES_OUTPUTS);
                for (AudioDeviceInfo d : outs) {
                    int t = d.getType();
                    if (t == AudioDeviceInfo.TYPE_BLUETOOTH_SCO || t == AudioDeviceInfo.TYPE_BLUETOOTH_A2DP || t == 26) return true;
                }
            } else {
                return am.isBluetoothScoOn() || am.isBluetoothA2dpOn();
            }
        } catch (Throwable ignored) {}
        return false;
    }

    // [v138 LISTENER BACKGROUND & GSM FOCUS]: Gives Swar-Sabha Listeners proper USAGE_MEDIA AudioFocus
    // without touching MODE_IN_COMMUNICATION — ensures background continuity AND automatic GSM call pause/resume!
    private void kcRequestListenerMediaFocus() {
        synchronized (kcAudioLock) {
            if (kcInCallAudioMode) return;
            try {
                AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
                if (am == null) return;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    if (kcListenerAudioFocusReq == null) {
                        AudioAttributes aa = new AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_MEDIA)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                            .build();
                        kcListenerAudioFocusReq = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                            .setAudioAttributes(aa)
                            .setOnAudioFocusChangeListener(kcAudioFocusListener)
                            .setAcceptsDelayedFocusGain(true)
                            .build();
                    }
                    am.requestAudioFocus(kcListenerAudioFocusReq);
                } else {
                    am.requestAudioFocus(kcAudioFocusListener, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN);
                }
            } catch (Throwable ignored) {}
        }
    }

    private void kcAbandonListenerMediaFocus() {
        synchronized (kcAudioLock) {
            try {
                AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
                if (am != null) {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && kcListenerAudioFocusReq != null) {
                        am.abandonAudioFocusRequest(kcListenerAudioFocusReq);
                        kcListenerAudioFocusReq = null;
                    } else if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O && !kcInCallAudioMode) {
                        am.abandonAudioFocus(kcAudioFocusListener);
                    }
                }
            } catch (Throwable ignored) {}
        }
    }

    private String kcApplyCallAudioRouting(boolean wantSpeaker) {
        synchronized (kcAudioLock) {
        kcAbandonListenerMediaFocus();
        try {
            AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
            if (am == null) return "unknown";
            if (!kcInCallAudioMode) {
                kcInCallAudioMode = true;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    AudioAttributes aa = new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_VOICE_COMMUNICATION)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                        .build();
                    kcCallAudioFocusReq = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
                        .setAudioAttributes(aa)
                        .setOnAudioFocusChangeListener(kcAudioFocusListener)
                        .setAcceptsDelayedFocusGain(true)
                        .build();
                    am.requestAudioFocus(kcCallAudioFocusReq);
                } else {
                    am.requestAudioFocus(kcAudioFocusListener, AudioManager.STREAM_VOICE_CALL, AudioManager.AUDIOFOCUS_GAIN_TRANSIENT);
                }
            }
            am.setMode(AudioManager.MODE_IN_COMMUNICATION);
            runOnUiThread(() -> { try { setVolumeControlStream(AudioManager.STREAM_VOICE_CALL); } catch (Throwable ignored) {} });
            kcLastWantSpeaker = wantSpeaker;
            boolean hasHeadset = kcHasExternalHeadset(am);
            kcLastHeadsetState = hasHeadset;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && kcAudioDevCb == null) {
                try {
                    kcAudioDevCb = new AudioDeviceCallback() {
                        @Override
                        public void onAudioDevicesAdded(AudioDeviceInfo[] addedDevices) {
                            if (!kcInCallAudioMode) return;
                            try {
                                AudioManager amCb = (AudioManager) getSystemService(AUDIO_SERVICE);
                                if (amCb == null) return;
                                boolean curHsCb = kcHasExternalHeadset(amCb);
                                if (curHsCb != kcLastHeadsetState) {
                                    kcApplyCallAudioRouting(kcLastWantSpeaker);
                                    if (curHsCb) kcApplyBareLoudspeakerGuard(0);
                                }
                            } catch (Throwable ignored) {}
                        }
                        @Override
                        public void onAudioDevicesRemoved(AudioDeviceInfo[] removedDevices) {
                            if (!kcInCallAudioMode) return;
                            try {
                                AudioManager amCb = (AudioManager) getSystemService(AUDIO_SERVICE);
                                if (amCb == null) return;
                                boolean curHsCb = kcHasExternalHeadset(amCb);
                                if (curHsCb != kcLastHeadsetState) {
                                    kcApplyCallAudioRouting(kcLastWantSpeaker);
                                }
                            } catch (Throwable ignored) {}
                        }
                    };
                    am.registerAudioDeviceCallback(kcAudioDevCb, kcMainHandler);
                } catch (Throwable ignored) {}
            }
            if (hasHeadset) {
                am.setSpeakerphoneOn(false);
                if (Build.VERSION.SDK_INT >= 31) {
                    try {
                        boolean hsRouted31 = false;
                        for (AudioDeviceInfo d : am.getAvailableCommunicationDevices()) {
                            int t = d.getType();
                            if (t == AudioDeviceInfo.TYPE_BLUETOOTH_SCO || t == AudioDeviceInfo.TYPE_WIRED_HEADSET || t == AudioDeviceInfo.TYPE_WIRED_HEADPHONES || t == AudioDeviceInfo.TYPE_USB_HEADSET || t == AudioDeviceInfo.TYPE_HEARING_AID || t == 26) {
                                hsRouted31 = am.setCommunicationDevice(d);
                                break;
                            }
                        }
                        if (!hsRouted31) am.clearCommunicationDevice();
                    } catch (Throwable ignored) {}
                } else {
                    // [v195 API<31 BLUETOOTH SCO ROUTING]: Enable Bluetooth SCO for earbuds/headsets on Android 9-11!
                    try {
                        if (kcHasBluetoothHeadset(am)) {
                            am.startBluetoothSco();
                            am.setBluetoothScoOn(true);
                        }
                    } catch (Throwable ignoredSco) {}
                }
                return "headset";
            }
            boolean routedVia31 = false;
            if (Build.VERSION.SDK_INT >= 31) {
                try {
                    int targetType = wantSpeaker ? AudioDeviceInfo.TYPE_BUILTIN_SPEAKER : AudioDeviceInfo.TYPE_BUILTIN_EARPIECE;
                    for (AudioDeviceInfo d : am.getAvailableCommunicationDevices()) {
                        if (d.getType() == targetType) {
                            routedVia31 = am.setCommunicationDevice(d);
                            break;
                        }
                    }
                } catch (Throwable ignored) {}
            }
            if (Build.VERSION.SDK_INT < 31) {
                try { am.stopBluetoothSco(); am.setBluetoothScoOn(false); } catch (Throwable ignoredScoOff) {}
            }
            if (!routedVia31) am.setSpeakerphoneOn(wantSpeaker);
            return wantSpeaker ? "speaker" : "earpiece";
        } catch (Throwable ignored) {
            return wantSpeaker ? "speaker" : "earpiece";
        }
        }
    }

    private void kcApplyBareLoudspeakerGuard(int level) {
        synchronized (kcAudioLock) {
        try {
            AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
            if (am == null) return;
            // [v94] Respect user's hardware volume buttons 100% — NEVER force STREAM_VOICE_CALL volume down!
            // Keep instant headset plug/unplug routing sync intact; Android hardware AEC handles echo cleanly.
            boolean curHs = kcHasExternalHeadset(am);
            if (kcInCallAudioMode && curHs != kcLastHeadsetState) {
                kcApplyCallAudioRouting(kcLastWantSpeaker);
            }
        } catch (Throwable ignored) {}
        }
    }

    private void kcReleaseCallAudioRouting() {
        synchronized (kcAudioLock) {
        kcApplyBareLoudspeakerGuard(0);
        try {
            AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
            if (am != null) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && kcAudioDevCb != null) {
                    try { am.unregisterAudioDeviceCallback(kcAudioDevCb); } catch (Throwable ignored) {}
                    kcAudioDevCb = null;
                }
                if (Build.VERSION.SDK_INT >= 31) {
                    try { am.clearCommunicationDevice(); } catch (Throwable ignored) {}
                } else {
                    try { am.stopBluetoothSco(); am.setBluetoothScoOn(false); } catch (Throwable ignoredScoR) {}
                }
                am.setSpeakerphoneOn(false);
                am.setMode(AudioManager.MODE_NORMAL);
                runOnUiThread(() -> { try { setVolumeControlStream(AudioManager.USE_DEFAULT_STREAM_TYPE); } catch (Throwable ignored) {} });
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && kcCallAudioFocusReq != null) {
                    am.abandonAudioFocusRequest(kcCallAudioFocusReq);
                    kcCallAudioFocusReq = null;
                } else {
                    am.abandonAudioFocus(kcAudioFocusListener);
                }
            }
            kcGsmCallInterrupted = false;
            kcInCallAudioMode = false;
        } catch (Throwable ignored) {}
        }
        if (kcOngoingCallActive && !kcOngoingCallIsVideo) kcRequestListenerMediaFocus();
    }

    protected boolean kcHasExplicitLaunchAction() { return kcHadExplicitLaunchAction; }

    // [v299 SHARED DEEP-LINK DISPATCHER]: Reused by Android App Links, kavyachaupal:// AND Play Install Referrer deferred links!
    protected void kcDispatchDeepLinkJson(final String dlJson, final boolean dispatchNow) {
        if (dlJson == null || dlJson.isEmpty()) return;
        if (dispatchNow && getBridge() != null && getBridge().getWebView() != null) {
            // [v195 ZERO-DROP NATIVE ACTION] + [v200 ZERO-DOUBLE-DISPATCH]: Clear before eval; restore ONLY on !"OK" if no newer action arrived!
            synchronized (kcActionLock) { kcPendingNativeActionJson = ""; }
            final String dlJs = dlJson.replace("\\", "\\\\").replace("'", "\\'").replace("\r", " ").replace("\n", " ");
            final String evalScriptDl = "(function(){if(typeof window.kcHandleNativeAction==='function'){window.kcHandleNativeAction('" + dlJs + "');return 'OK';}return 'MISS';})()";
            runOnUiThread(() -> {
                try {
                    getBridge().getWebView().evaluateJavascript(evalScriptDl, res -> {
                        if (!"\"OK\"".equals(res)) {
                            synchronized (kcActionLock) {
                                if (kcPendingNativeActionJson == null || kcPendingNativeActionJson.isEmpty()) kcPendingNativeActionJson = dlJson;
                            }
                        }
                    });
                } catch (Throwable exDl) {
                    synchronized (kcActionLock) {
                        if (kcPendingNativeActionJson == null || kcPendingNativeActionJson.isEmpty()) kcPendingNativeActionJson = dlJson;
                    }
                }
            });
        } else {
            synchronized (kcActionLock) { kcPendingNativeActionJson = dlJson; }
        }
    }

    private void kcCaptureLaunchIntent(Intent intent, boolean dispatchNow) {
        if (intent == null) return;
        try {
            String act = intent.getStringExtra("kc_action");
            if ((act == null || act.trim().length() == 0) && Intent.ACTION_VIEW.equals(intent.getAction()) && intent.getData() != null) {
                Uri dlUri = intent.getData();
                JSONObject dlObj = new JSONObject();
                dlObj.put("action", "deep_link");
                dlObj.put("url", dlUri.toString());
                String dType = dlUri.getQueryParameter("type");
                String dId = dlUri.getQueryParameter("id");
                String dPath = dlUri.getPath() != null ? dlUri.getPath() : "";
                if (dType == null || dType.length() == 0) {
                    if (dPath.startsWith("/p/")) { dType = "poem"; dId = Uri.decode(dPath.substring(3)); }
                    else if (dPath.startsWith("/s/")) { dType = "swarsabha"; dId = Uri.decode(dPath.substring(3)); }
                    else if (dPath.startsWith("/poet/")) { dType = "poet"; dId = Uri.decode(dPath.substring(6)); }
                    else if (dPath.startsWith("/v/")) { dType = "video"; dId = Uri.decode(dPath.substring(3)); }
                    else if (dPath.startsWith("/b/")) { dType = "ebook"; dId = Uri.decode(dPath.substring(3)); }
                    else if (dPath.startsWith("/e/")) { dType = "event"; dId = Uri.decode(dPath.substring(3)); }
                    if (dId != null) dId = dId.replaceAll("/+$", "");
                }
                String dMode = dlUri.getQueryParameter("m");
                String dTitle = dlUri.getQueryParameter("t");
                dlObj.put("dlType", dType != null ? dType : "");
                dlObj.put("dlId", dId != null ? dId : "");
                dlObj.put("dlMode", dMode != null ? dMode : "");
                dlObj.put("dlTitle", dTitle != null ? dTitle : "");
                dlObj.put("ts", System.currentTimeMillis());
                final String dlJson = dlObj.toString();
                intent.setData(null);
                kcHadExplicitLaunchAction = true;
                kcDispatchDeepLinkJson(dlJson, dispatchNow);
                return;
            }
            if (act == null || act.trim().length() == 0) return;
            if ("answer_call".equals(act) || "decline_call".equals(act)) {
                KavyaIncomingCallService.stopRinging(this);
            }
            JSONObject obj = new JSONObject();
            obj.put("action", act);
            obj.put("roomId", intent.getStringExtra("kc_room_id") != null ? intent.getStringExtra("kc_room_id") : "");
            obj.put("callType", intent.getStringExtra("kc_call_type") != null ? intent.getStringExtra("kc_call_type") : "audio");
            obj.put("callerName", intent.getStringExtra("kc_caller_name") != null ? intent.getStringExtra("kc_caller_name") : "");
            obj.put("notifType", intent.getStringExtra("kc_notif_type") != null ? intent.getStringExtra("kc_notif_type") : "");
            obj.put("targetId", intent.getStringExtra("kc_target_id") != null ? intent.getStringExtra("kc_target_id") : "");
            obj.put("ts", System.currentTimeMillis());
            final String capturedJson = obj.toString();
            intent.removeExtra("kc_action");
            kcHadExplicitLaunchAction = true;
            if (dispatchNow && getBridge() != null && getBridge().getWebView() != null) {
                synchronized (kcActionLock) { kcPendingNativeActionJson = ""; }
                final String payloadJs = capturedJson.replace("\\", "\\\\").replace("'", "\\'").replace("\r", " ").replace("\n", " ");
                final String evalScriptAct = "(function(){if(typeof window.kcHandleNativeAction==='function'){window.kcHandleNativeAction('" + payloadJs + "');return 'OK';}return 'MISS';})()";
                runOnUiThread(() -> {
                    try {
                        getBridge().getWebView().evaluateJavascript(evalScriptAct, res -> {
                            if (!"\"OK\"".equals(res)) {
                                synchronized (kcActionLock) {
                                    if (kcPendingNativeActionJson == null || kcPendingNativeActionJson.isEmpty()) kcPendingNativeActionJson = capturedJson;
                                }
                            }
                        });
                    } catch (Throwable exDisp) {
                        synchronized (kcActionLock) {
                            if (kcPendingNativeActionJson == null || kcPendingNativeActionJson.isEmpty()) kcPendingNativeActionJson = capturedJson;
                        }
                    }
                });
            } else {
                synchronized (kcActionLock) { kcPendingNativeActionJson = capturedJson; }
            }
        } catch (Throwable ignored) {}
    }

    protected void kcFetchNativeFcmTokenAsync() {
        try {
            try { FirebaseMessaging.getInstance().subscribeToTopic("kc_all_users"); } catch (Throwable ignored) {}
            FirebaseMessaging.getInstance().getToken().addOnCompleteListener(task -> {
                try {
                    if (task.isSuccessful() && task.getResult() != null && task.getResult().length() > 10) {
                        String tk = task.getResult();
                        getSharedPreferences("kc_push_prefs", MODE_PRIVATE).edit().putString("fcm_token", tk).apply();
                        if (getBridge() != null && getBridge().getWebView() != null) {
                            final String safeTk = tk.replace("'", "");
                            runOnUiThread(() -> {
                                try {
                                    getBridge().getWebView().evaluateJavascript("if(window.kcOnNativeFcmToken){window.kcOnNativeFcmToken('" + safeTk + "');}", null);
                                } catch (Throwable ignored) {}
                            });
                        }
                    }
                } catch (Throwable ignored) {}
            });
        } catch (Throwable ignored) {}
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == 9041) {
            final boolean granted = (grantResults != null && grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED);
            kcFetchNativeFcmTokenAsync();
            runOnUiThread(() -> {
                try {
                    if (getBridge() != null && getBridge().getWebView() != null) {
                        getBridge().getWebView().evaluateJavascript("if(window.kcOnNativeNotifPermResult)window.kcOnNativeNotifPermResult(" + (granted ? "true" : "false") + ");", null);
                    }
                } catch (Throwable ignoredP) {}
            });
        }
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        KavyaNotificationHelper.ensureChannels(this);
        // [v195 ZERO-PREMATURE-PERM-POPUP]: Let welcome splash & Hindi notification wizard appear first; request POST_NOTIFICATIONS on explicit user 1-tap!
        kcCaptureLaunchIntent(getIntent(), false);
        kcFetchNativeFcmTokenAsync();
        try {
            if (getWindow() != null && getWindow().getDecorView() != null) {
                getWindow().getDecorView().setBackgroundColor(KC_WARM_BG);
                android.view.View contentRoot = findViewById(android.R.id.content);
                if (contentRoot != null) {
                    ViewCompat.setOnApplyWindowInsetsListener(contentRoot, (v, insets) -> {
                        if (kcImmersiveFsActive) {
                            v.setPadding(0, 0, 0, 0);
                            return WindowInsetsCompat.CONSUMED;
                        }
                        Insets sb = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
                        Insets ime = insets.getInsets(WindowInsetsCompat.Type.ime());
                        v.setPadding(sb.left, sb.top, sb.right, Math.max(sb.bottom, ime.bottom));
                        return WindowInsetsCompat.CONSUMED;
                    });
                }
            }
        } catch (Throwable ignored) {}
        kcInitFullscreenBackCallback();
        kcInstallFullscreenWebChromeClient();
        kcEnsureNativeBridges();
    }

    private void kcInitFullscreenBackCallback() {
        if (kcFsBackCallback != null) return;
        try {
            kcFsBackCallback = new OnBackPressedCallback(false) {
                @Override
                public void handleOnBackPressed() {
                    if (kcCustomFsView != null) {
                        kcExitCustomFullscreenView();
                    } else {
                        setEnabled(false);
                    }
                }
            };
            getOnBackPressedDispatcher().addCallback(this, kcFsBackCallback);
        } catch (Throwable ignored) {}
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus && kcImmersiveFsActive) {
            kcApplyImmersiveFullscreen(true);
        }
    }

    private void kcApplyImmersiveFullscreen(final boolean enable) {
        kcImmersiveFsActive = enable;
        try {
            if (getWindow() == null || getWindow().getDecorView() == null) return;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                WindowManager.LayoutParams lp = getWindow().getAttributes();
                if (lp != null) {
                    lp.layoutInDisplayCutoutMode = enable
                        ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
                        : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_DEFAULT;
                    getWindow().setAttributes(lp);
                }
            }
            WindowInsetsControllerCompat ctrl = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
            if (ctrl != null) {
                if (enable) {
                    ctrl.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                    ctrl.hide(WindowInsetsCompat.Type.systemBars());
                } else {
                    ctrl.show(WindowInsetsCompat.Type.systemBars());
                }
            }
            View contentRoot = findViewById(android.R.id.content);
            if (contentRoot != null) {
                if (enable) {
                    contentRoot.setPadding(0, 0, 0, 0);
                } else {
                    ViewCompat.requestApplyInsets(contentRoot);
                }
            }
        } catch (Throwable ignored) {}
    }

    private void kcExitCustomFullscreenView() {
        if (kcCustomFsView == null && kcCustomFsContainer == null && kcCustomFsCallback == null) return;
        runOnUiThread(() -> {
            try {
                if (kcFsBackCallback != null) kcFsBackCallback.setEnabled(false);
                if (kcCustomFsContainer != null && getWindow() != null && getWindow().getDecorView() instanceof ViewGroup) {
                    ViewGroup decor = (ViewGroup) getWindow().getDecorView();
                    try { kcCustomFsContainer.removeAllViews(); } catch (Throwable ignored) {}
                    try { decor.removeView(kcCustomFsContainer); } catch (Throwable ignored) {}
                    kcCustomFsContainer = null;
                }
                kcCustomFsView = null;
                WebChromeClient.CustomViewCallback cb = kcCustomFsCallback;
                kcCustomFsCallback = null;
                if (cb != null) {
                    try { cb.onCustomViewHidden(); } catch (Throwable ignored) {}
                }
                try { if (getWindow() != null) getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); } catch (Throwable ignored) {}
                if (isFinishing() || isDestroyed()) return;
                if (!kcModalVideoFsActive) {
                    kcApplyImmersiveFullscreen(false);
                    boolean isPhone = getResources().getConfiguration().smallestScreenWidthDp < 600;
                    if (isPhone && !kcStudioLandscapeActive) {
                        setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_USER_PORTRAIT);
                    }
                }
                if (getBridge() != null && getBridge().getWebView() != null) {
                    getBridge().getWebView().evaluateJavascript("window.__KC_NATIVE_CUSTOM_FS_ACTIVE__=false;", null);
                }
            } catch (Throwable ignored) {}
        });
    }

    private void kcInstallFullscreenWebChromeClient() {
        if (kcWebChromeInstalled) return;
        if (getBridge() == null || getBridge().getWebView() == null) return;
        kcWebChromeInstalled = true;
        try {
            getBridge().getWebView().setWebChromeClient(new BridgeWebChromeClient(getBridge()) {
                @Override
                public void onShowCustomView(final View view, final WebChromeClient.CustomViewCallback callback) {
                    runOnUiThread(() -> {
                        try {
                            if (view == null || getWindow() == null || !(getWindow().getDecorView() instanceof ViewGroup)) {
                                if (callback != null) callback.onCustomViewHidden();
                                return;
                            }
                            if (kcCustomFsView != null) {
                                if (callback != null) {
                                    try { callback.onCustomViewHidden(); } catch (Throwable ignored) {}
                                }
                                return;
                            }
                            kcCustomFsView = view;
                            kcCustomFsCallback = callback;
                            ViewGroup decor = (ViewGroup) getWindow().getDecorView();
                            FrameLayout container = new FrameLayout(BaseMainActivity.this);
                            container.setBackgroundColor(Color.BLACK);
                            container.setClickable(true);
                            container.setFocusable(true);
                            container.setFocusableInTouchMode(true);
                            container.addView(view, new FrameLayout.LayoutParams(
                                ViewGroup.LayoutParams.MATCH_PARENT,
                                ViewGroup.LayoutParams.MATCH_PARENT
                            ));
                            decor.addView(container, new FrameLayout.LayoutParams(
                                ViewGroup.LayoutParams.MATCH_PARENT,
                                ViewGroup.LayoutParams.MATCH_PARENT
                            ));
                            kcCustomFsContainer = container;
                            kcApplyImmersiveFullscreen(true);
                            getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                            if (kcFsBackCallback != null) kcFsBackCallback.setEnabled(true);
                            boolean isPhone = getResources().getConfiguration().smallestScreenWidthDp < 600;
                            if (isPhone) {
                                if (kcNextFullscreenIsVertical) {
                                    setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_USER_PORTRAIT);
                                } else {
                                    setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
                                }
                            }
                            if (getBridge() != null && getBridge().getWebView() != null) {
                                getBridge().getWebView().evaluateJavascript("window.__KC_NATIVE_CUSTOM_FS_ACTIVE__=true;", null);
                            }
                        } catch (Throwable ignored) {}
                    });
                }

                @Override
                public void onHideCustomView() {
                    kcExitCustomFullscreenView();
                }
            });
        } catch (Throwable ignored) {}
    }

    @Override
    public void onResume() {
        super.onResume();
        if (kcGsmCallInterrupted && (kcInCallAudioMode || kcOngoingCallActive)) {
            final Runnable checkResumeGsmEnd = () -> {
                if (!kcGsmCallInterrupted) return;
                try {
                    AudioManager amRes = (AudioManager) getSystemService(AUDIO_SERVICE);
                    int mRes = (amRes != null) ? amRes.getMode() : AudioManager.MODE_NORMAL;
                    if (mRes != AudioManager.MODE_IN_CALL && mRes != AudioManager.MODE_RINGTONE) {
                        kcGsmCallInterrupted = false;
                        if (kcInCallAudioMode) kcApplyCallAudioRouting(kcLastWantSpeaker);
                        else if (kcOngoingCallActive) kcRequestListenerMediaFocus();
                        kcNotifyWebGsmCallState(false);
                        kcMainHandler.postDelayed(() -> {
                            try { if (kcInCallAudioMode && !kcGsmCallInterrupted) kcApplyCallAudioRouting(kcLastWantSpeaker); } catch (Throwable ignoredR3) {}
                        }, 450L);
                    }
                } catch (Throwable ignoredRes) {}
            };
            checkResumeGsmEnd.run();
            if (kcGsmCallInterrupted) {
                kcMainHandler.postDelayed(checkResumeGsmEnd, 650L);
                kcMainHandler.postDelayed(checkResumeGsmEnd, 1500L);
                kcMainHandler.postDelayed(checkResumeGsmEnd, 2800L);
            }
        } else if (kcOngoingCallActive && !kcInCallAudioMode && !kcOngoingCallIsVideo) {
            kcRequestListenerMediaFocus();
        }
        kcOnResumeExtra();
        if (KavyaRtmpLiveActivity.pendingResultReady) {
            KavyaRtmpLiveActivity.pendingResultReady = false;
            final String rJson = KavyaRtmpLiveActivity.lastResultJson;
            if (rJson != null && rJson.length() > 0 && getBridge() != null && getBridge().getWebView() != null) {
                getBridge().getWebView().postDelayed(() -> {
                    try {
                        getBridge().getWebView().evaluateJavascript("if(window.kcOnNativeRtmpEvent)window.kcOnNativeRtmpEvent(" + JSONObject.quote(rJson) + ");", null);
                    } catch (Throwable ignored) {}
                }, 250L);
            }
        }
        long now = System.currentTimeMillis();
        if ((now - kcLastTokenFetchMs) > 60000L) {
            kcLastTokenFetchMs = now;
            kcFetchNativeFcmTokenAsync();
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        kcCaptureLaunchIntent(intent, true);
    }

    @Override
    public void onStart() {
        super.onStart();
        try {
            if (getWindow() != null && getWindow().getDecorView() != null) {
                getWindow().getDecorView().setBackgroundColor(KC_WARM_BG);
            }
        } catch (Throwable ignored) {}
        kcEnsureNativeBridges();
        kcOnStartExtra();
        if (getBridge() != null && getBridge().getWebView() != null) {
            try { getBridge().getWebView().postDelayed(this::kcFetchNativeFcmTokenAsync, 1500L); } catch (Throwable ignored) {}
        }
    }

    private PictureInPictureParams kcBuildCallPipParams(boolean autoEnter) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return null;
        PictureInPictureParams.Builder b = new PictureInPictureParams.Builder()
            .setAspectRatio(new Rational(3, 4));
        if (Build.VERSION.SDK_INT >= 31) {
            b.setAutoEnterEnabled(autoEnter);
            b.setSeamlessResizeEnabled(true);
        }
        return b.build();
    }

    private void kcApplyAutoPipFlag(final boolean active) {
        if (Build.VERSION.SDK_INT < 31) return;
        runOnUiThread(() -> {
            try {
                PictureInPictureParams p = kcBuildCallPipParams(active);
                if (p != null) setPictureInPictureParams(p);
            } catch (Throwable ignored) {}
        });
    }

    private void kcTryEnterCallPipNow() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        runOnUiThread(() -> {
            try {
                if (!kcOngoingCallActive || !kcOngoingCallIsVideo || isFinishing() || isDestroyed()) return;
                if (!getPackageManager().hasSystemFeature(PackageManager.FEATURE_PICTURE_IN_PICTURE)) return;
                if (isInPictureInPictureMode()) return;
                PictureInPictureParams p = kcBuildCallPipParams(true);
                if (p != null) enterPictureInPictureMode(p);
            } catch (Throwable ignored) {}
        });
    }

    @Override
    public void onUserLeaveHint() {
        super.onUserLeaveHint();
        if (kcOngoingCallActive && kcOngoingCallIsVideo && Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && Build.VERSION.SDK_INT < 31) {
            kcTryEnterCallPipNow();
        }
    }

    @Override
    public void onPictureInPictureModeChanged(boolean isInPip, Configuration newConfig) {
        super.onPictureInPictureModeChanged(isInPip, newConfig);
        try {
            if (getBridge() != null && getBridge().getWebView() != null) {
                final String js = "if(window.kcOnNativePipChanged){window.kcOnNativePipChanged(" + (isInPip ? "true" : "false") + ");}";
                runOnUiThread(() -> {
                    try {
                        getBridge().getWebView().onResume();
                        getBridge().getWebView().resumeTimers();
                        getBridge().getWebView().evaluateJavascript(js, null);
                    } catch (Throwable ignored) {}
                });
            }
        } catch (Throwable ignored) {}
    }

    @Override
    public void onPause() {
        super.onPause();
        if ((kcOngoingCallActive || kcInCallAudioMode) && !isFinishing() && !isDestroyed()) {
            try {
                if (getBridge() != null && getBridge().getWebView() != null) {
                    getBridge().getWebView().onResume();
                    getBridge().getWebView().resumeTimers();
                }
            } catch (Throwable ignored) {}
        }
    }

    @Override
    public void onStop() {
        super.onStop();
        // [v135 BACKGROUND AUDIO SHIELD]: Keep WebView & WebRTC audio/mic alive when user switches to WhatsApp/Notes!
        if ((kcOngoingCallActive || kcInCallAudioMode) && !isFinishing() && !isDestroyed()) {
            try {
                if (getBridge() != null && getBridge().getWebView() != null) {
                    getBridge().getWebView().onResume();
                    getBridge().getWebView().resumeTimers();
                }
            } catch (Throwable ignored) {}
        }
    }

    @Override
    public void onDestroy() {
        if (isFinishing()) {
            try { KavyaOngoingCallService.dispatchSwarSabhaLeaveAsync(); } catch (Throwable ignored) {}
        }
        try { KavyaOngoingCallService.stopOngoing(this); } catch (Throwable ignored) {}
        kcAbandonListenerMediaFocus();
        try {
            for (OutputStream os : kcVidStreams.values()) { if (os != null) { try { os.close(); } catch (Throwable ignored) {} } }
            for (Uri u : kcVidUris.values()) { if (u != null) { try { getContentResolver().delete(u, null, null); } catch (Throwable ignored) {} } }
            for (File f : kcVidFiles.values()) { if (f != null && f.exists()) { try { f.delete(); } catch (Throwable ignored) {} } }
            kcVidStreams.clear(); kcVidUris.clear(); kcVidFiles.clear(); kcVidMimes.clear();
        } catch (Throwable ignored) {}
        kcExitCustomFullscreenView();
        kcMainHandler.removeCallbacksAndMessages(null);
        kcOnDestroyExtra();
        kcReleaseCallAudioRouting();
        super.onDestroy();
    }

    private void kcEnsureNativeBridges() {
        if (getBridge() == null || getBridge().getWebView() == null) return;
        try { getBridge().getWebView().setBackgroundColor(KC_WARM_BG); } catch (Throwable ignored) {}
        try { getBridge().getWebView().getSettings().setMediaPlaybackRequiresUserGesture(false); } catch (Throwable ignored) {}
        if (kcBridgesAdded) return;
        kcBridgesAdded = true;

        getBridge().getWebView().addJavascriptInterface(new Object() {
            @JavascriptInterface
            public void setMode(final String mode) {
                runOnUiThread(() -> {
                    try {
                        kcStudioLandscapeActive = "landscape".equals(mode);
                        if (getResources().getConfiguration().smallestScreenWidthDp >= 600) return;
                        if ("landscape".equals(mode)) {
                            setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
                        } else if ("portrait".equals(mode)) {
                            if (kcCustomFsView == null && !kcModalVideoFsActive) {
                                setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_USER_PORTRAIT);
                            }
                        } else {
                            setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
                        }
                    } catch (Throwable ignored) {}
                });
            }

            @JavascriptInterface
            public void setFullscreenVideoVertical(final boolean isVert) {
                kcNextFullscreenIsVertical = isVert;
            }

            @JavascriptInterface
            public void setVideoFullscreen(final String mode) {
                runOnUiThread(() -> {
                    try {
                        // [v267 ZERO-DEADLOCK FULLSCREEN STATE MACHINE]: Never let JS fullscreenchange pollute kcModalVideoFsActive while native custom-view owns fullscreen!
                        boolean isPhone = getResources().getConfiguration().smallestScreenWidthDp < 600;
                        if ("landscape".equals(mode) || "portrait".equals(mode)) {
                            if (kcCustomFsView == null) {
                                kcModalVideoFsActive = true;
                            }
                            kcNextFullscreenIsVertical = "portrait".equals(mode);
                            kcApplyImmersiveFullscreen(true);
                            if (getWindow() != null) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                            if (isPhone) {
                                setRequestedOrientation("landscape".equals(mode)
                                    ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
                                    : ActivityInfo.SCREEN_ORIENTATION_USER_PORTRAIT);
                            }
                        } else {
                            kcModalVideoFsActive = false;
                            if (kcCustomFsView != null) {
                                kcExitCustomFullscreenView();
                            } else {
                                kcApplyImmersiveFullscreen(false);
                                if (getWindow() != null) getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                                if (isPhone && !kcStudioLandscapeActive) {
                                    setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_USER_PORTRAIT);
                                }
                            }
                        }
                    } catch (Throwable ignored) {}
                });
            }
        }, "KCAndroidOrientation");

        getBridge().getWebView().addJavascriptInterface(new Object() {
            @JavascriptInterface
            public String enterCallAudioMode(final boolean wantSpeaker) { return kcApplyCallAudioRouting(wantSpeaker); }
            @JavascriptInterface
            public String setSpeakerphone(final boolean on) { return kcApplyCallAudioRouting(on); }
            @JavascriptInterface
            public void exitCallAudioMode() { kcReleaseCallAudioRouting(); }
            @JavascriptInterface
            public boolean isHeadsetConnected() {
                try { AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE); return am != null && kcHasExternalHeadset(am); }
                catch (Throwable ignored) { return false; }
            }
            @JavascriptInterface
            public void setBareLoudspeakerGuard(final int level) { kcApplyBareLoudspeakerGuard(level); }
            @JavascriptInterface
            public void startOngoingCall(final String peerName, final boolean isVideo) {
                kcOngoingCallActive = true;
                kcOngoingCallIsVideo = isVideo;
                kcOngoingCallPeer = (peerName != null && peerName.trim().length() > 0) ? peerName.trim() : "काव्य चौपाल कॉल";
                try { KavyaOngoingCallService.startOngoing(BaseMainActivity.this, kcOngoingCallPeer, isVideo); } catch (Throwable ignored) {}
                if (!kcInCallAudioMode && !isVideo) kcRequestListenerMediaFocus();
                kcApplyAutoPipFlag(isVideo);
            }
            @JavascriptInterface
            public void stopOngoingCall() {
                kcOngoingCallActive = false;
                kcOngoingCallIsVideo = false;
                kcAbandonListenerMediaFocus();
                try { KavyaOngoingCallService.stopOngoing(BaseMainActivity.this); } catch (Throwable ignored) {}
                kcApplyAutoPipFlag(false);
            }
            @JavascriptInterface
            public void enterCallPipNow() { kcTryEnterCallPipNow(); }
            @JavascriptInterface
            public boolean isInPipMode() {
                try { return Build.VERSION.SDK_INT >= Build.VERSION_CODES.N && isInPictureInPictureMode(); } catch (Throwable ignored) { return false; }
            }
            @JavascriptInterface
            public void setSwarSabhaSession(final String roomId, final String peerId, final String workerUrl, final boolean listenerOnly) {
                try { KavyaOngoingCallService.setSwarSabhaSession(roomId, peerId, workerUrl, listenerOnly); } catch (Throwable ignored) {}
            }
            @JavascriptInterface
            public void setSwarSabhaSessionWithToken(final String roomId, final String peerId, final String workerUrl, final boolean listenerOnly, final String leaveToken) {
                try { KavyaOngoingCallService.setSwarSabhaSession(roomId, peerId, workerUrl, listenerOnly, leaveToken); } catch (Throwable ignored) {}
            }
            @JavascriptInterface
            public void setSwarSabhaSessionAuthed(final String roomId, final String peerId, final String workerUrl, final boolean listenerOnly, final String authToken, final String hostSecret) {
                try { KavyaOngoingCallService.setSwarSabhaSession(roomId, peerId, workerUrl, listenerOnly, authToken, hostSecret); } catch (Throwable ignored) {}
            }
            @JavascriptInterface
            public void clearSwarSabhaSession() {
                try { KavyaOngoingCallService.clearSwarSabhaSession(); } catch (Throwable ignored) {}
            }
            @JavascriptInterface
            public void moveAppToBackground() {
                runOnUiThread(() -> { try { moveTaskToBack(true); } catch (Throwable ignored) {} });
            }
            @JavascriptInterface
            public boolean isCellularCallActiveNow() {
                try {
                    AudioManager amC = (AudioManager) getSystemService(AUDIO_SERVICE);
                    int mC = (amC != null) ? amC.getMode() : AudioManager.MODE_NORMAL;
                    return (mC == AudioManager.MODE_IN_CALL || mC == AudioManager.MODE_RINGTONE);
                } catch (Throwable ignored) { return false; }
            }
        }, "KCAndroidAudio");

        getBridge().getWebView().addJavascriptInterface(new Object() {
            private String kcCleanBareMime(String m, String fallback) {
                if (m == null || m.trim().length() == 0) return fallback;
                String s = m.trim().toLowerCase();
                int semi = s.indexOf(";");
                if (semi != -1) s = s.substring(0, semi).trim();
                return s.length() > 0 ? s : fallback;
            }

            @JavascriptInterface
            public String beginVideoSave(final String fileName, final String mimeType) {
                try {
                    String safeMime = kcCleanBareMime(mimeType, "video/mp4");
                    String defExt = safeMime.contains("mp4") ? ".mp4" : ".webm";
                    String safeName = (fileName != null && fileName.length() > 0) ? fileName : ("kavya_chaupal_" + System.currentTimeMillis() + defExt);
                    if (safeMime.contains("mp4") && !safeName.toLowerCase().endsWith(".mp4")) {
                        int dotIdx = safeName.lastIndexOf(".");
                        safeName = (dotIdx > 0 ? safeName.substring(0, dotIdx) : safeName) + ".mp4";
                    }
                    String handle = "v_" + System.currentTimeMillis() + "_" + (int)(Math.random() * 9000);
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                        ContentValues cv = new ContentValues();
                        cv.put(MediaStore.Video.Media.DISPLAY_NAME, safeName);
                        cv.put(MediaStore.Video.Media.MIME_TYPE, safeMime);
                        cv.put(MediaStore.Video.Media.RELATIVE_PATH, Environment.DIRECTORY_MOVIES + "/KavyaChaupal");
                        cv.put(MediaStore.Video.Media.IS_PENDING, 1);
                        Uri uri = getContentResolver().insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, cv);
                        if (uri == null) return "ERR:vid_insert_null";
                        OutputStream os = null;
                        try { os = getContentResolver().openOutputStream(uri); } catch (Throwable openEx) {
                            try { getContentResolver().delete(uri, null, null); } catch (Throwable ignoredDel) {}
                            throw openEx;
                        }
                        if (os == null) { try { getContentResolver().delete(uri, null, null); } catch (Throwable ignoredDel2) {} return "ERR:vid_stream_null"; }
                        kcVidStreams.put(handle, os); kcVidUris.put(handle, uri); kcVidMimes.put(handle, safeMime);
                        return "OK:" + handle;
                    } else {
                        File dir = new File(getExternalFilesDir(Environment.DIRECTORY_MOVIES), "KavyaChaupal");
                        if (!dir.exists()) dir.mkdirs();
                        File outFile = new File(dir, safeName);
                        kcVidStreams.put(handle, new FileOutputStream(outFile));
                        kcVidFiles.put(handle, outFile); kcVidMimes.put(handle, safeMime);
                        return "OK:" + handle;
                    }
                } catch (Throwable ex) { return "ERR:" + ex.getMessage(); }
            }

            @JavascriptInterface
            public String appendVideoChunk(final String handle, final String base64Chunk) {
                try {
                    OutputStream os = kcVidStreams.get(handle);
                    if (os == null) return "ERR:no_handle";
                    os.write(Base64.decode(base64Chunk, Base64.DEFAULT));
                    return "OK";
                } catch (Throwable ex) { return "ERR:" + ex.getMessage(); }
            }

            @JavascriptInterface
            public String finishVideoSave(final String handle) {
                OutputStream os = kcVidStreams.remove(handle);
                Uri uri = kcVidUris.remove(handle);
                File f = kcVidFiles.remove(handle);
                String mime = kcVidMimes.remove(handle);
                boolean finOk = false;
                try {
                    if (os != null) { os.flush(); os.close(); os = null; }
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q && uri != null) {
                        ContentValues cv = new ContentValues();
                        cv.put(MediaStore.Video.Media.IS_PENDING, 0);
                        getContentResolver().update(uri, cv, null, null);
                        try { getContentResolver().notifyChange(uri, null); } catch (Throwable ignored) {}
                        finOk = true;
                        return "OK:" + uri.toString();
                    } else if (f != null) {
                        MediaScannerConnection.scanFile(BaseMainActivity.this, new String[]{ f.getAbsolutePath() }, new String[]{ mime != null ? mime : "video/webm" }, null);
                        finOk = true;
                        return "OK:" + f.getAbsolutePath();
                    }
                    return "ERR:missing_target";
                } catch (Throwable ex) {
                    return "ERR:" + ex.getMessage();
                } finally {
                    if (os != null) { try { os.close(); } catch (Throwable ignored) {} }
                    if (!finOk && Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q && uri != null) {
                        try { getContentResolver().delete(uri, null, null); } catch (Throwable ignored) {}
                    } else if (!finOk && f != null && f.exists()) {
                        try { f.delete(); } catch (Throwable ignored) {}
                    }
                }
            }

            @JavascriptInterface
            public void cancelVideoSave(final String handle) {
                try {
                    OutputStream os = kcVidStreams.remove(handle);
                    Uri uri = kcVidUris.remove(handle);
                    File f = kcVidFiles.remove(handle);
                    kcVidMimes.remove(handle);
                    if (os != null) { try { os.close(); } catch (Throwable ignored) {} }
                    if (uri != null) { try { getContentResolver().delete(uri, null, null); } catch (Throwable ignored) {} }
                    if (f != null && f.exists()) { try { f.delete(); } catch (Throwable ignored) {} }
                } catch (Throwable ignored) {}
            }

            @JavascriptInterface
            public String saveImageBase64(final String dataUrl, final String fileName, final String mimeType) {
                if (dataUrl == null || dataUrl.isEmpty()) return "ERR:empty";
                try {
                    String raw = dataUrl;
                    int b64Idx = raw.indexOf(";base64,");
                    if (b64Idx != -1) raw = raw.substring(b64Idx + 8);
                    else { int commaIdx = raw.lastIndexOf(","); if (commaIdx != -1) raw = raw.substring(commaIdx + 1); }
                    byte[] bytes = Base64.decode(raw, Base64.DEFAULT);
                    String safeMime = kcCleanBareMime(mimeType, "image/jpeg");
                    String safeName = (fileName != null && fileName.length() > 0) ? fileName : ("kavya_chaupal_" + System.currentTimeMillis() + ".jpg");
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                        ContentValues cv = new ContentValues();
                        cv.put(MediaStore.Images.Media.DISPLAY_NAME, safeName);
                        cv.put(MediaStore.Images.Media.MIME_TYPE, safeMime);
                        cv.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/KavyaChaupal");
                        cv.put(MediaStore.Images.Media.IS_PENDING, 1);
                        Uri uri = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, cv);
                        if (uri == null) return "ERR:insert_null";
                        OutputStream os = null; boolean savedOk = false;
                        try {
                            os = getContentResolver().openOutputStream(uri);
                            if (os == null) return "ERR:stream_null";
                            os.write(bytes); os.flush(); os.close(); os = null;
                            cv.clear(); cv.put(MediaStore.Images.Media.IS_PENDING, 0);
                            getContentResolver().update(uri, cv, null, null);
                            savedOk = true;
                            return "OK:" + uri.toString();
                        } finally {
                            if (os != null) { try { os.close(); } catch (Throwable ignored) {} }
                            if (!savedOk) { try { getContentResolver().delete(uri, null, null); } catch (Throwable ignored) {} }
                        }
                    } else {
                        File dir = new File(getExternalFilesDir(Environment.DIRECTORY_PICTURES), "KavyaChaupal");
                        if (!dir.exists()) dir.mkdirs();
                        File outFile = new File(dir, safeName);
                        try (FileOutputStream fos = new FileOutputStream(outFile)) { fos.write(bytes); fos.flush(); }
                        MediaScannerConnection.scanFile(BaseMainActivity.this, new String[]{ outFile.getAbsolutePath() }, new String[]{ safeMime }, null);
                        return "OK:" + outFile.getAbsolutePath();
                    }
                } catch (Throwable ex) { return "ERR:" + ex.getMessage(); }
            }

            @JavascriptInterface
            public String saveAudioBase64(final String dataUrl, final String fileName, final String mimeType) {
                if (dataUrl == null || dataUrl.isEmpty()) return "ERR:empty";
                try {
                    String raw = dataUrl;
                    int b64Idx = raw.indexOf(";base64,");
                    if (b64Idx != -1) raw = raw.substring(b64Idx + 8);
                    else { int commaIdx = raw.lastIndexOf(","); if (commaIdx != -1) raw = raw.substring(commaIdx + 1); }
                    byte[] bytes = Base64.decode(raw, Base64.DEFAULT);
                    String safeMime = kcCleanBareMime(mimeType, "audio/mp4");
                    String safeName = (fileName != null && fileName.length() > 0) ? fileName : ("swarsabha_" + System.currentTimeMillis() + ".webm");
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                        boolean useDownloads = safeMime.contains("webm") || safeMime.contains("ogg") || safeName.toLowerCase().endsWith(".webm");
                        ContentValues cv = new ContentValues();
                        cv.put(MediaStore.MediaColumns.DISPLAY_NAME, safeName);
                        cv.put(MediaStore.MediaColumns.MIME_TYPE, useDownloads ? "application/octet-stream" : safeMime);
                        cv.put(MediaStore.MediaColumns.RELATIVE_PATH, (useDownloads ? Environment.DIRECTORY_DOWNLOADS : Environment.DIRECTORY_MUSIC) + "/KavyaChaupal");
                        cv.put(MediaStore.MediaColumns.IS_PENDING, 1);
                        Uri uri = null;
                        try { uri = getContentResolver().insert(useDownloads ? MediaStore.Downloads.EXTERNAL_CONTENT_URI : MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, cv); } catch (Throwable ignoredIns) { uri = null; }
                        if (uri == null) {
                            cv.clear();
                            cv.put(MediaStore.MediaColumns.DISPLAY_NAME, safeName);
                            cv.put(MediaStore.MediaColumns.MIME_TYPE, "application/octet-stream");
                            cv.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/KavyaChaupal");
                            cv.put(MediaStore.MediaColumns.IS_PENDING, 1);
                            uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
                        }
                        if (uri == null) return "ERR:audio_insert_null";
                        OutputStream os = null; boolean savedOk = false;
                        try {
                            os = getContentResolver().openOutputStream(uri);
                            if (os == null) return "ERR:audio_stream_null";
                            os.write(bytes); os.flush(); os.close(); os = null;
                            cv.clear(); cv.put(MediaStore.MediaColumns.IS_PENDING, 0);
                            getContentResolver().update(uri, cv, null, null);
                            savedOk = true;
                            return "OK:" + uri.toString();
                        } finally {
                            if (os != null) { try { os.close(); } catch (Throwable ignored) {} }
                            if (!savedOk) { try { getContentResolver().delete(uri, null, null); } catch (Throwable ignored) {} }
                        }
                    } else {
                        File dir = new File(getExternalFilesDir(Environment.DIRECTORY_MUSIC), "KavyaChaupal");
                        if (!dir.exists()) dir.mkdirs();
                        File outFile = new File(dir, safeName);
                        try (FileOutputStream fos = new FileOutputStream(outFile)) { fos.write(bytes); fos.flush(); }
                        MediaScannerConnection.scanFile(BaseMainActivity.this, new String[]{ outFile.getAbsolutePath() }, new String[]{ safeMime }, null);
                        return "OK:" + outFile.getAbsolutePath();
                    }
                } catch (Throwable ex) { return "ERR:" + ex.getMessage(); }
            }

            @JavascriptInterface
            public String shareImageBase64(final String dataUrl, final String fileName, final String title, final String text) {
                try {
                    String saved = saveImageBase64(dataUrl, fileName, "image/jpeg");
                    if (saved == null || !saved.startsWith("OK:")) return "ERR:save_failed";
                    final String uriStr = saved.substring(3);
                    // [v195 API<29 FILEPROVIDER SHARE]: Wrap legacy file path with FileProvider.getUriForFile so Android 8/9 share works cleanly!
                    final Uri shareUri;
                    if (uriStr.startsWith("content://")) {
                        shareUri = Uri.parse(uriStr);
                    } else {
                        shareUri = FileProvider.getUriForFile(BaseMainActivity.this, getPackageName() + ".fileprovider", new File(uriStr));
                    }
                    runOnUiThread(() -> {
                        try {
                            Intent share = new Intent(Intent.ACTION_SEND);
                            share.setType("image/jpeg");
                            share.putExtra(Intent.EXTRA_STREAM, shareUri);
                            if (text != null && text.length() > 0) share.putExtra(Intent.EXTRA_TEXT, text);
                            if (title != null && title.length() > 0) share.putExtra(Intent.EXTRA_SUBJECT, title);
                            share.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                            startActivity(Intent.createChooser(share, title != null ? title : "काव्य चौपाल कार्ड साझा करें"));
                        } catch (Throwable ignored) {}
                    });
                    return "OK:" + uriStr;
                } catch (Throwable ex) { return "ERR:" + ex.getMessage(); }
            }

            @JavascriptInterface
            public String shareMediaUri(final String uriStr, final String mimeType, final String title) {
                try {
                    if (uriStr == null || uriStr.trim().isEmpty()) return "ERR:invalid_uri";
                    // [v200 API<29 FILEPROVIDER MEDIA SHARE]: Support legacy file paths via FileProvider.getUriForFile!
                    final Uri mediaUri = uriStr.startsWith("content://")
                        ? Uri.parse(uriStr)
                        : FileProvider.getUriForFile(BaseMainActivity.this, getPackageName() + ".fileprovider", new File(uriStr));
                    final String cleanMime = kcCleanBareMime(mimeType, "video/mp4");
                    runOnUiThread(() -> {
                        try {
                            Intent share = new Intent(Intent.ACTION_SEND);
                            share.setType(cleanMime);
                            share.putExtra(Intent.EXTRA_STREAM, mediaUri);
                            share.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                            startActivity(Intent.createChooser(share, title != null ? title : "काव्य चौपाल वीडियो साझा करें"));
                        } catch (Throwable ignored) {}
                    });
                    return "OK";
                } catch (Throwable ex) { return "ERR:" + ex.getMessage(); }
            }
        }, "KCAndroidMedia");

        getBridge().getWebView().addJavascriptInterface(kcCreateNotifyBridge(), "KCNativeNotify");
        getBridge().getWebView().addJavascriptInterface(new Object() {
            @JavascriptInterface
            public boolean isAvailable() { return true; }
            @JavascriptInterface
            public String getVideoCapabilities() { return KavyaRtmpLiveActivity.probeDeviceVideoCapabilities(BaseMainActivity.this); }
            @JavascriptInterface
            public boolean isBroadcasting() { return KavyaRtmpLiveActivity.isBroadcastingNow; }
            @JavascriptInterface
            public String getLastResultJson() { return KavyaRtmpLiveActivity.lastResultJson != null ? KavyaRtmpLiveActivity.lastResultJson : ""; }
            @JavascriptInterface
            public void stopBroadcast() {
                try { Intent i = new Intent(KavyaRtmpLiveActivity.ACTION_FORCE_STOP); i.setPackage(getPackageName()); sendBroadcast(i); } catch (Throwable ignored) {}
            }
            @JavascriptInterface
            public void startBroadcast(final String configJson) {
                runOnUiThread(() -> {
                    try {
                        KavyaRtmpLiveActivity.pendingConfigJson = (configJson != null) ? configJson : "";
                        KavyaRtmpLiveActivity.pendingResultReady = false;
                        Intent it = new Intent(BaseMainActivity.this, KavyaRtmpLiveActivity.class);
                        it.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
                        if (KavyaRtmpLiveActivity.pendingConfigJson.length() < 120000) it.putExtra("configJson", KavyaRtmpLiveActivity.pendingConfigJson);
                        startActivity(it);
                    } catch (Throwable ex) {
                        android.widget.Toast.makeText(BaseMainActivity.this, "लाइव शुरू करने में त्रुटि", android.widget.Toast.LENGTH_LONG).show();
                    }
                });
            }
        }, "KCAndroidRtmpLive");
        kcRegisterExtraBridges();
    }

    protected class KcBaseNotifyBridge {
            @JavascriptInterface
            public String getStatusJson() {
                try {
                    JSONObject j = new JSONObject();
                    boolean postOk = true;
                    if (Build.VERSION.SDK_INT >= 33) {
                        postOk = ContextCompat.checkSelfPermission(BaseMainActivity.this, Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
                    }
                    boolean fsiOk = true;
                    if (Build.VERSION.SDK_INT >= 34) {
                        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
                        fsiOk = (nm == null) || nm.canUseFullScreenIntent();
                    }
                    SharedPreferences sp = getSharedPreferences("kc_push_prefs", MODE_PRIVATE);
                    String tk = sp.getString("fcm_token", "");
                    if (tk == null || tk.length() < 10) kcFetchNativeFcmTokenAsync();
                    j.put("postNotifications", postOk);
                    j.put("fullScreenIntent", fsiOk);
                    j.put("batteryUnrestricted", kcIsBatteryUnrestricted());
                    if (kcIsPlayStoreBuild()) j.put("playStoreBuild", true);
                    j.put("fcmToken", tk != null ? tk : "");
                    boolean callChMuted = false;
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                        try {
                            NotificationManager nmCh = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
                            if (nmCh != null) {
                                android.app.NotificationChannel chObj = nmCh.getNotificationChannel(KavyaNotificationHelper.CH_CALLS);
                                if (chObj != null && chObj.getImportance() == NotificationManager.IMPORTANCE_NONE) callChMuted = true;
                            }
                        } catch (Throwable ignored) {}
                    }
                    j.put("callChannelMuted", callChMuted);
                    j.put("lastRingAt", sp.getLong("last_ring_at", 0L));
                    j.put("sdkInt", Build.VERSION.SDK_INT);
                    j.put("manufacturer", Build.MANUFACTURER != null ? Build.MANUFACTURER : "");
                    return j.toString();
                } catch (Throwable ex) { return "{}"; }
            }

            @JavascriptInterface
            public String getFcmToken() {
                SharedPreferences sp = getSharedPreferences("kc_push_prefs", MODE_PRIVATE);
                String tk = sp.getString("fcm_token", "");
                kcFetchNativeFcmTokenAsync();
                return tk != null ? tk : "";
            }

            @JavascriptInterface
            public void forceRefreshFcmToken() {
                try {
                    getSharedPreferences("kc_push_prefs", MODE_PRIVATE).edit().remove("fcm_token").apply();
                    FirebaseMessaging.getInstance().deleteToken().addOnCompleteListener(t -> kcFetchNativeFcmTokenAsync());
                } catch (Throwable ignored) { kcFetchNativeFcmTokenAsync(); }
            }

            @JavascriptInterface
            public void requestNotificationPermission() {
                runOnUiThread(() -> {
                    try {
                        if (Build.VERSION.SDK_INT >= 33) {
                            ActivityCompat.requestPermissions(BaseMainActivity.this, new String[]{Manifest.permission.POST_NOTIFICATIONS}, 9041);
                        }
                        KavyaNotificationHelper.ensureChannels(BaseMainActivity.this);
                        kcFetchNativeFcmTokenAsync();
                    } catch (Throwable ignored) {}
                });
            }

            @JavascriptInterface
            public void openFullScreenIntentSettings() {
                runOnUiThread(() -> {
                    try {
                        if (Build.VERSION.SDK_INT >= 34) {
                            Intent i = new Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT);
                            i.setData(Uri.parse("package:" + getPackageName()));
                            startActivity(i);
                            return;
                        }
                    } catch (Throwable ignored) {}
                    openAutostartSettings();
                });
            }

            @JavascriptInterface
            public void openAutostartSettings() {
                kcOpenAutostartSettingsImpl();
            }

            @JavascriptInterface
            public void openChannelSettings(final String channelId) {
                runOnUiThread(() -> {
                    try {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                            Intent i = new Intent(Settings.ACTION_CHANNEL_NOTIFICATION_SETTINGS);
                            i.putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName());
                            i.putExtra(Settings.EXTRA_CHANNEL_ID, (channelId != null && channelId.length() > 0) ? channelId : KavyaNotificationHelper.CH_CALLS);
                            startActivity(i);
                            return;
                        }
                    } catch (Throwable ignored) {}
                    try {
                        Intent i2 = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS);
                        i2.putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName());
                        startActivity(i2);
                    } catch (Throwable ignored) {}
                });
            }

            @JavascriptInterface
            public void showIncomingCallNow(final String roomId, final String callerName, final String callType) {
                runOnUiThread(() -> {
                    try {
                        String safeRoom = (roomId != null) ? roomId.trim() : "";
                        String safeCaller = (callerName != null && callerName.trim().length() > 0) ? callerName.trim() : "काव्य चौपाल सदस्य";
                        String safeType = (callType != null && callType.trim().length() > 0) ? callType.trim() : "audio";
                        SharedPreferences sp = getSharedPreferences("kc_push_prefs", MODE_PRIVATE);
                        String prevRoom = sp.getString("last_ring_room_id", "");
                        long prevAt = sp.getLong("last_ring_at", 0L);
                        if (safeRoom.length() > 0 && !"test_call_demo".equals(safeRoom) && safeRoom.equals(prevRoom) && (System.currentTimeMillis() - prevAt) < 15000L && KavyaIncomingCallService.isRingingNow) {
                            return;
                        }
                        sp.edit().putString("last_ring_room_id", safeRoom).putString("last_ring_caller", safeCaller).putLong("last_ring_at", System.currentTimeMillis()).apply();
                        KavyaIncomingCallService.activeRingRoomId = safeRoom;
                        KavyaIncomingCallService.isRingingNow = true;
                        KavyaNotificationHelper.showIncomingCallNotificationNow(BaseMainActivity.this, safeRoom, safeCaller, safeType);
                        Intent svc = new Intent(BaseMainActivity.this, KavyaIncomingCallService.class);
                        svc.setAction(KavyaIncomingCallService.ACTION_START);
                        svc.putExtra("roomId", safeRoom);
                        svc.putExtra("callerName", safeCaller);
                        svc.putExtra("callType", safeType);
                        svc.putExtra("fromFcm", true);
                        try {
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) startForegroundService(svc);
                            else startService(svc);
                        } catch (Throwable ignored) {}
                    } catch (Throwable ignored) {}
                });
            }

            @JavascriptInterface
            public void testIncomingCallRing(final String callerName, final String callType) {
                String safeCaller = (callerName != null && callerName.length() > 0) ? callerName : "काव्य चौपाल टेस्ट कॉल";
                String safeType = (callType != null && callType.length() > 0) ? callType : "audio";
                showIncomingCallNow("test_call_demo", safeCaller, safeType);
            }

            @JavascriptInterface
            public void stopIncomingCallRing() { KavyaIncomingCallService.stopRinging(BaseMainActivity.this); }

            @JavascriptInterface
            public void setLoggedInEmail(final String email) {
                try {
                    String clean = (email != null) ? email.trim().toLowerCase() : "";
                    SharedPreferences sp = getSharedPreferences("kc_push_prefs", MODE_PRIVATE);
                    String prev = sp.getString("user_email", "");
                    if (!clean.equals(prev)) {
                        sp.edit().putString("user_email", clean).apply();
                        FirebaseMessaging.getInstance().subscribeToTopic("kc_all_users");
                    }
                } catch (Throwable ignored) {}
            }

            @JavascriptInterface
            public boolean hasPendingCallAction() {
                return kcPendingNativeActionJson != null && kcPendingNativeActionJson.contains("answer_call");
            }

            @JavascriptInterface
            public String consumePendingAction() {
                String res;
                synchronized (kcActionLock) { res = kcPendingNativeActionJson; kcPendingNativeActionJson = ""; }
                if (res == null || res.length() == 0) {
                    SharedPreferences sp = getSharedPreferences("kc_push_prefs", MODE_PRIVATE);
                    String decRoom = sp.getString("pending_decline_room", "");
                    if (decRoom != null && decRoom.length() > 0) {
                        sp.edit().remove("pending_decline_room").apply();
                        try {
                            JSONObject dObj = new JSONObject();
                            dObj.put("action", "decline_call");
                            dObj.put("roomId", decRoom);
                            return dObj.toString();
                        } catch (Throwable ignored) {}
                    }
                }
                return res != null ? res : "";
            }
    }
}

