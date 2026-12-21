package com.kavyachaupal.app;

import android.Manifest;
import android.app.Notification;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;

public class KavyaRtmpLiveService extends Service {
    public static final String ACTION_START = "com.kavyachaupal.app.START_RTMP_LIVE_SVC";
    public static final String ACTION_STOP = "com.kavyachaupal.app.STOP_RTMP_LIVE_SVC";
    private static final int NOTIF_ID = 9921;

    public static volatile boolean isRunning = false;
    private PowerManager.WakeLock wakeLock;

    public static void startLive(Context ctx, String title) {
        if (ctx == null) return;
        try {
            if (Build.VERSION.SDK_INT >= 30) {
                boolean hasMic = ContextCompat.checkSelfPermission(ctx, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
                boolean hasCam = ContextCompat.checkSelfPermission(ctx, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED;
                if (!hasMic && !hasCam) return;
            }
            Intent i = new Intent(ctx, KavyaRtmpLiveService.class);
            i.setAction(ACTION_START);
            i.putExtra("title", title != null ? title : "काव्य चौपाल सजीव प्रसारण");
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) ctx.startForegroundService(i);
            else ctx.startService(i);
        } catch (Throwable ignored) {}
    }

    public static void stopLive(Context ctx) {
        isRunning = false;
        if (ctx == null) return;
        try { ctx.stopService(new Intent(ctx, KavyaRtmpLiveService.class)); } catch (Throwable ignored) {}
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && ACTION_STOP.equals(intent.getAction())) {
            stopSelfSafely();
            return START_NOT_STICKY;
        }
        String title = (intent != null && intent.getStringExtra("title") != null)
            ? intent.getStringExtra("title") : "काव्य चौपाल सजीव प्रसारण";
        KavyaNotificationHelper.ensureChannels(this);

        Intent openInt = new Intent(this, KavyaRtmpLiveActivity.class);
        openInt.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
        int piFlags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) piFlags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pi = PendingIntent.getActivity(this, 9922, openInt, piFlags);

        Notification notif = new NotificationCompat.Builder(this, KavyaNotificationHelper.CH_ONGOING_CALL)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle("🔴 लाइव प्रसारण चालू है • " + title)
            .setContentText("YouTube / Facebook लाइव स्टूडियो खोलने के लिए टैप करें")
            .setCategory(NotificationCompat.CATEGORY_SERVICE)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setOngoing(true)
            .setSilent(true)
            .setUsesChronometer(true)
            .setContentIntent(pi)
            .build();

        boolean started = false;
        try {
            if (Build.VERSION.SDK_INT >= 34) {
                boolean hasMic = ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
                boolean hasCam = ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED;
                int fgsType = 0;
                if (hasMic) fgsType |= ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE;
                if (hasCam) fgsType |= ServiceInfo.FOREGROUND_SERVICE_TYPE_CAMERA;
                if (fgsType != 0) {
                    startForeground(NOTIF_ID, notif, fgsType);
                    started = true;
                }
            } else if (Build.VERSION.SDK_INT >= 30) {
                boolean hasMic = ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED;
                if (hasMic) startForeground(NOTIF_ID, notif, ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE);
                else startForeground(NOTIF_ID, notif);
                started = true;
            } else {
                startForeground(NOTIF_ID, notif);
                started = true;
            }
        } catch (Throwable ignored) {}

        if (!started) {
            stopSelf();
            return START_NOT_STICKY;
        }
        isRunning = true;
        try {
            if (wakeLock == null) {
                PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
                if (pm != null) {
                    wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "KavyaChaupal:RtmpLiveLock");
                    wakeLock.setReferenceCounted(false);
                    wakeLock.acquire(4 * 60 * 60 * 1000L);
                }
            }
        } catch (Throwable ignored) {}
        return START_NOT_STICKY;
    }

    private void stopSelfSafely() {
        isRunning = false;
        try { if (wakeLock != null && wakeLock.isHeld()) wakeLock.release(); wakeLock = null; } catch (Throwable ignored) {}
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) stopForeground(STOP_FOREGROUND_REMOVE);
            else stopForeground(true);
        } catch (Throwable ignored) {}
        stopSelf();
    }

    @Override
    public void onDestroy() {
        isRunning = false;
        try { if (wakeLock != null && wakeLock.isHeld()) wakeLock.release(); wakeLock = null; } catch (Throwable ignored) {}
        super.onDestroy();
    }
}
