package com.kavyachaupal.app;

import android.Manifest;
import android.app.Notification;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import androidx.core.content.ContextCompat;

public class KavyaOngoingCallService extends Service {
    public static final String ACTION_START = "com.kavyachaupal.app.START_ONGOING_CALL";
    public static final String ACTION_STOP = "com.kavyachaupal.app.STOP_ONGOING_CALL";

    public static volatile boolean isActive = false;
    private PowerManager.WakeLock wakeLock;

    public static volatile String activePeerName = "";
    public static volatile boolean activeIsVideo = false;

    public static void startOngoing(Context ctx, String peerName, boolean isVideo) {
        if (ctx == null) return;
        String safePeer = (peerName != null && peerName.trim().length() > 0) ? peerName.trim() : "काव्य चौपाल कॉल";
        try {
            // CRITICAL ANDROID 12-16 SAFETY: Never call startForegroundService() before RECORD_AUDIO is granted,
            // otherwise Android throws ForegroundServiceDidNotStartInTimeException / SecurityException!
            if (Build.VERSION.SDK_INT >= 30) {
                boolean hasMic = ContextCompat.checkSelfPermission(ctx, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
                boolean hasCam = ContextCompat.checkSelfPermission(ctx, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED;
                if (!hasMic && !(isVideo && hasCam)) return;
            }
            // Deduplicate: avoid spamming startForegroundService on repeated UI ticks if already active with same state
            if (isActive && safePeer.equals(activePeerName) && isVideo == activeIsVideo) return;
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

    public static void stopOngoing(Context ctx) {
        isActive = false;
        activePeerName = "";
        activeIsVideo = false;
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
                int fgsType = 0;
                if (hasMic) fgsType |= ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE;
                if (isVideo && hasCam) fgsType |= ServiceInfo.FOREGROUND_SERVICE_TYPE_CAMERA;
                if (fgsType != 0) {
                    startForeground(KavyaNotificationHelper.ONGOING_CALL_NOTIF_ID, notif, fgsType);
                    started = true;
                }
            } else if (Build.VERSION.SDK_INT >= 30) {
                boolean hasMic = ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
                if (hasMic) {
                    startForeground(KavyaNotificationHelper.ONGOING_CALL_NOTIF_ID, notif, ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE);
                    started = true;
                } else {
                    startForeground(KavyaNotificationHelper.ONGOING_CALL_NOTIF_ID, notif);
                    started = true;
                }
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
                    wakeLock.acquire(2 * 60 * 60 * 1000L);
                }
            }
        } catch (Throwable ignored) {}

        return START_NOT_STICKY;
    }

    private void stopSelfSafely() {
        isActive = false;
        activePeerName = "";
        activeIsVideo = false;
        try {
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
    public void onDestroy() {
        isActive = false;
        activePeerName = "";
        activeIsVideo = false;
        try {
            if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
            wakeLock = null;
        } catch (Throwable ignored) {}
        super.onDestroy();
    }
}
