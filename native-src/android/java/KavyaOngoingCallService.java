package com.kavyachaupal.app;

import android.Manifest;
import android.app.Notification;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import androidx.core.content.ContextCompat;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

public class KavyaOngoingCallService extends Service {
    public static final String ACTION_START = "com.kavyachaupal.app.START_ONGOING_CALL";
    public static final String ACTION_STOP = "com.kavyachaupal.app.STOP_ONGOING_CALL";

    public static volatile boolean isActive = false;
    private PowerManager.WakeLock wakeLock;
    // [v247 MARATHON 6H AUTO-RENEW WAKELOCK]: Keeps 3-8 hour Swar-Sabhas & calls uninterrupted under Android Doze!
    private final Handler wakeRenewHandler = new Handler(Looper.getMainLooper());
    private final Runnable wakeRenewTask = new Runnable() {
        @Override
        public void run() {
            if (!isActive) return;
            try {
                if (wakeLock != null) wakeLock.acquire(6 * 60 * 60 * 1000L);
            } catch (Throwable ignoredW) {}
            wakeRenewHandler.postDelayed(this, 90 * 60 * 1000L);
        }
    };

    public static volatile String activePeerName = "";
    public static volatile boolean activeIsVideo = false;
    private static volatile int activeFgsFlags = 0;
    // [v135 X-SPACES TRUE-CLOSE TRACKER]: Stores active Swar-Sabha session ONLY for Recents swipe-close cleanup
    public static volatile String ssRoomId = "";
    public static volatile String ssPeerId = "";
    public static volatile String ssWorkerUrl = "";
    public static volatile boolean ssListenerOnly = true;
    public static volatile String ssLeaveToken = "";
    public static volatile String ssAuthToken = "";
    public static volatile String ssHostSecret = "";
    private static volatile String ssLeaveSentKey = "";

    public static void setSwarSabhaSession(String roomId, String peerId, String workerUrl, boolean listenerOnly) {
        setSwarSabhaSession(roomId, peerId, workerUrl, listenerOnly, "", "");
    }

    // [v200 AUTHED TASK-REMOVED LEAVE]: Stores peerLeaveToken/hostSecret so Recents swipe /sfu/room/leave NEVER hits 403!
    public static void setSwarSabhaSession(String roomId, String peerId, String workerUrl, boolean listenerOnly, String leaveToken) {
        setSwarSabhaSession(roomId, peerId, workerUrl, listenerOnly, "", leaveToken);
    }

    // [v207 FULL-AUTH RECENTS LEAVE]: Supports Bearer authToken + X-KC-Host-Secret + peerLeaveToken cleanly!
    public static void setSwarSabhaSession(String roomId, String peerId, String workerUrl, boolean listenerOnly, String authToken, String hostSecret) {
        ssRoomId = roomId != null ? roomId.trim() : "";
        ssPeerId = peerId != null ? peerId.trim() : "";
        ssWorkerUrl = workerUrl != null ? workerUrl.trim() : "";
        ssListenerOnly = listenerOnly;
        ssAuthToken = authToken != null ? authToken.trim() : "";
        ssHostSecret = hostSecret != null ? hostSecret.trim() : "";
        ssLeaveToken = ssHostSecret;
        ssLeaveSentKey = "";
    }

    public static void clearSwarSabhaSession() {
        ssRoomId = "";
        ssPeerId = "";
        ssWorkerUrl = "";
        ssListenerOnly = true;
        ssLeaveToken = "";
        ssAuthToken = "";
        ssHostSecret = "";
        ssLeaveSentKey = "";
    }

    public static void dispatchSwarSabhaLeaveAsync() {
        dispatchSwarSabhaLeaveInternal(0L);
    }

    // [v192 SAFE JSON & RELIABLE TASK-REMOVED LEAVE]: Uses JSONObject + 1500ms timeout + optional join(1200ms) so /sfu/room/leave reaches Worker before process kill!
    private static void dispatchSwarSabhaLeaveInternal(long joinWaitMs) {
        final String rid = ssRoomId;
        final String pid = ssPeerId;
        final String base = ssWorkerUrl;
        final boolean lsOnly = ssListenerOnly;
        final String leaveTok = ssLeaveToken;
        final String authTok = ssAuthToken;
        final String hostSec = ssHostSecret;
        if (rid == null || rid.isEmpty() || pid == null || pid.isEmpty() || base == null || !base.startsWith("https://")) return;
        final String dedupeKey = rid + "|" + pid;
        if (dedupeKey.equals(ssLeaveSentKey)) return;
        clearSwarSabhaSession();
        ssLeaveSentKey = dedupeKey;
        Thread t = new Thread(() -> {
            HttpURLConnection conn = null;
            try {
                String cleanBase = base.endsWith("/") ? base.substring(0, base.length() - 1) : base;
                URL url = new URL(cleanBase + "/sfu/room/leave");
                conn = (HttpURLConnection) url.openConnection();
                conn.setRequestMethod("POST");
                conn.setConnectTimeout(1500);
                conn.setReadTimeout(1500);
                conn.setDoOutput(true);
                conn.setRequestProperty("Content-Type", "application/json; charset=utf-8");
                if (hostSec != null && !hostSec.isEmpty()) conn.setRequestProperty("X-KC-Host-Secret", hostSec);
                if (authTok != null && !authTok.isEmpty()) conn.setRequestProperty("Authorization", "Bearer " + authTok);
                JSONObject payload = new JSONObject();
                payload.put("roomId", rid);
                payload.put("peerId", pid);
                payload.put("listenerOnly", lsOnly);
                if (leaveTok != null && !leaveTok.isEmpty()) payload.put("peerLeaveToken", leaveTok);
                if (hostSec != null && !hostSec.isEmpty()) payload.put("hostSecret", hostSec);
                byte[] out = payload.toString().getBytes(StandardCharsets.UTF_8);
                conn.setFixedLengthStreamingMode(out.length);
                try (OutputStream os = conn.getOutputStream()) { os.write(out); os.flush(); }
                conn.getResponseCode();
            } catch (Throwable ignored) {
            } finally {
                if (conn != null) { try { conn.disconnect(); } catch (Throwable ignored) {} }
            }
        }, "kc-ss-task-removed-leave");
        t.setDaemon(false);
        t.start();
        if (joinWaitMs > 0L) {
            try { t.join(joinWaitMs); } catch (Throwable ignoredJoin) {}
        }
    }

    public static void startOngoing(Context ctx, String peerName, boolean isVideo) {
        if (ctx == null) return;
        String safePeer = (peerName != null && peerName.trim().length() > 0) ? peerName.trim() : "काव्य चौपाल कॉल";
        try {
            // CRITICAL ANDROID 12-16 SAFETY: Never call startForegroundService() before RECORD_AUDIO is granted,
            // otherwise Android throws ForegroundServiceDidNotStartInTimeException / SecurityException!
            // [v192 LISTENER MEDIA_PLAYBACK FGS]: Audio listeners (Swar-Sabha / !isVideo) run cleanly under FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK even without RECORD_AUDIO!
            int reqFlags = computeRequiredFgsFlags(ctx, isVideo);
            if (Build.VERSION.SDK_INT >= 30) {
                boolean hasMic = ContextCompat.checkSelfPermission(ctx, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
                boolean hasCam = ContextCompat.checkSelfPermission(ctx, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED;
                // [v207 FGS PROMOTION & 1-TO-1 VIDEO GUARD]: Never start a 1-to-1 video call without mic/cam as mediaPlayback!
                boolean allowMediaPlaybackListener = (!isVideo || (!ssRoomId.isEmpty() && ssListenerOnly));
                if (!hasMic && !(isVideo && hasCam) && !allowMediaPlaybackListener) return;
            }
            // Deduplicate ONLY when peer, video mode AND required FGS flags are all unchanged (re-promotes Listener->Speaker!)
            if (isActive && safePeer.equals(activePeerName) && isVideo == activeIsVideo && reqFlags == activeFgsFlags) return;
            Intent i = new Intent(ctx, KavyaOngoingCallService.class);
            i.setAction(ACTION_START);
            i.putExtra("peerName", safePeer);
            i.putExtra("isVideo", isVideo);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                ctx.startForegroundService(i);
            } else {
                ctx.startService(i);
            }
        } catch (Throwable ignored) {}
    }

    private static int computeRequiredFgsFlags(Context ctx, boolean isVideo) {
        if (ctx == null || Build.VERSION.SDK_INT < 30) return 0;
        boolean hasMic = ContextCompat.checkSelfPermission(ctx, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
        boolean hasCam = ContextCompat.checkSelfPermission(ctx, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED;
        boolean allowMediaPlayback = (!isVideo || (!ssRoomId.isEmpty() && ssListenerOnly));
        int fgs = 0;
        if (hasMic) fgs |= ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE;
        if (isVideo && hasCam) fgs |= ServiceInfo.FOREGROUND_SERVICE_TYPE_CAMERA;
        if (allowMediaPlayback && (fgs == 0 || !isVideo || (!ssRoomId.isEmpty() && ssListenerOnly))) {
            fgs |= ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK;
        }
        return fgs;
    }

    public static void stopOngoing(Context ctx) {
        isActive = false;
        activePeerName = "";
        activeIsVideo = false;
        activeFgsFlags = 0;
        if (ctx == null) return;
        try {
            ctx.stopService(new Intent(ctx, KavyaOngoingCallService.class));
        } catch (Throwable ignored) {}
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent != null ? intent.getAction() : ACTION_START;
        if (ACTION_STOP.equals(action)) {
            stopSelfSafely();
            return START_NOT_STICKY;
        }
        String peer = (intent != null && intent.getStringExtra("peerName") != null)
            ? intent.getStringExtra("peerName") : "काव्य चौपाल कॉल";
        boolean isVideo = intent != null && intent.getBooleanExtra("isVideo", false);

        Notification notif = KavyaNotificationHelper.buildOngoingCallNotification(this, peer, isVideo);
        boolean started = false;
        try {
            if (Build.VERSION.SDK_INT >= 34) {
                boolean hasMic = ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
                boolean hasCam = ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED;
                int fgsType = computeRequiredFgsFlags(this, isVideo);
                if (fgsType == 0) { stopSelf(); return START_NOT_STICKY; }
                startForeground(KavyaNotificationHelper.ONGOING_CALL_NOTIF_ID, notif, fgsType);
                activeFgsFlags = fgsType;
                started = true;
            } else if (Build.VERSION.SDK_INT >= 30) {
                boolean hasMic = ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
                int fgs30 = computeRequiredFgsFlags(this, isVideo);
                if (fgs30 == 0) { stopSelf(); return START_NOT_STICKY; }
                startForeground(KavyaNotificationHelper.ONGOING_CALL_NOTIF_ID, notif, fgs30);
                activeFgsFlags = fgs30;
                started = true;
            } else {
                startForeground(KavyaNotificationHelper.ONGOING_CALL_NOTIF_ID, notif);
                started = true;
            }
        } catch (Throwable ignored) {}

        if (!started) {
            stopSelf();
            return START_NOT_STICKY;
        }

        isActive = true;
        activePeerName = peer;
        activeIsVideo = isVideo;
        try {
            if (wakeLock == null) {
                PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
                if (pm != null) {
                    wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "KavyaChaupal:OngoingCallLock");
                    wakeLock.setReferenceCounted(false);
                    wakeLock.acquire(6 * 60 * 60 * 1000L);
                }
            } else {
                wakeLock.acquire(6 * 60 * 60 * 1000L);
            }
            wakeRenewHandler.removeCallbacks(wakeRenewTask);
            wakeRenewHandler.postDelayed(wakeRenewTask, 90 * 60 * 1000L);
        } catch (Throwable ignored) {}

        return START_NOT_STICKY;
    }

    private void stopSelfSafely() {
        isActive = false;
        activePeerName = "";
        activeIsVideo = false;
        activeFgsFlags = 0;
        try {
            wakeRenewHandler.removeCallbacks(wakeRenewTask);
            if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
            wakeLock = null;
        } catch (Throwable ignored) {}
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) stopForeground(STOP_FOREGROUND_REMOVE);
            else stopForeground(true);
        } catch (Throwable ignored) {}
        stopSelf();
    }

    @Override
    public void onTaskRemoved(Intent rootIntent) {
        // Fires EXCLUSIVELY when user swipes the app away from Android Recents (NEVER on minimize/Home/app-switch!)
        try { dispatchSwarSabhaLeaveInternal(1200L); } catch (Throwable ignored) {}
        try { stopSelfSafely(); } catch (Throwable ignored) {}
        super.onTaskRemoved(rootIntent);
    }

    @Override
    public void onDestroy() {
        isActive = false;
        activePeerName = "";
        activeIsVideo = false;
        activeFgsFlags = 0;
        try {
            wakeRenewHandler.removeCallbacks(wakeRenewTask);
            if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
            wakeLock = null;
        } catch (Throwable ignored) {}
        super.onDestroy();
    }
}
