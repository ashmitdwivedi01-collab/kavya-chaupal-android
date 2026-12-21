package com.kavyachaupal.app;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.VibrationEffect;
import android.os.Vibrator;

public class KavyaIncomingCallService extends Service {
    public static final String ACTION_START = "com.kavyachaupal.app.START_CALL_RING";
    public static final String ACTION_STOP = "com.kavyachaupal.app.STOP_CALL_RING";

    public static volatile boolean isRingingNow = false;
    private Vibrator vibrator;
    private PowerManager.WakeLock wakeLock;
    private final Handler timeoutHandler = new Handler(Looper.getMainLooper());
    private final Runnable timeoutRunnable = new Runnable() {
        @Override
        public void run() {
            stopAllAndSelf();
        }
    };

    public static void stopRinging(Context ctx) {
        if (ctx == null) return;
        isRingingNow = false;
        try {
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null) nm.cancel(KavyaNotificationHelper.CALL_NOTIF_ID);
        } catch (Throwable ignored) {}
        try {
            Intent closeUi = new Intent(KavyaCallActionReceiver.ACTION_CLOSE_UI);
            closeUi.setPackage(ctx.getPackageName());
            ctx.sendBroadcast(closeUi);
        } catch (Throwable ignored) {}
        try {
            ctx.stopService(new Intent(ctx, KavyaIncomingCallService.class));
        } catch (Throwable ignored) {}
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    public void onTimeout(int startId) {
        stopAllAndSelf();
    }

    public void onTimeout(int startId, int fgsType) {
        stopAllAndSelf();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent == null || ACTION_STOP.equals(intent.getAction())) {
            stopAllAndSelf();
            return START_NOT_STICKY;
        }

        String roomId = intent.getStringExtra("roomId");
        String callerName = intent.getStringExtra("callerName");
        String callType = intent.getStringExtra("callType");
        boolean fromFcm = intent.getBooleanExtra("fromFcm", false);
        if (callerName == null || callerName.trim().length() == 0) callerName = "काव्य चौपाल सदस्य";
        if (callType == null || callType.trim().length() == 0) callType = "audio";

        // NEVER overwrite with silent=true! Keep OS-managed FLAG_INSISTENT ringtone alive via onlyAlertOnce=fromFcm
        Notification notif = KavyaNotificationHelper.buildIncomingCallNotification(
            this, roomId, callerName, callType, false, true, fromFcm
        );

        boolean fgStarted = false;
        if (Build.VERSION.SDK_INT >= 34) {
            try {
                startForeground(KavyaNotificationHelper.CALL_NOTIF_ID, notif, ServiceInfo.FOREGROUND_SERVICE_TYPE_SHORT_SERVICE);
                fgStarted = true;
            } catch (Throwable ex1) {
                try {
                    startForeground(KavyaNotificationHelper.CALL_NOTIF_ID, notif, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
                    fgStarted = true;
                } catch (Throwable ignored) {}
            }
        }
        if (!fgStarted) {
            try {
                startForeground(KavyaNotificationHelper.CALL_NOTIF_ID, notif);
            } catch (Throwable ignored) {}
        }

        isRingingNow = true;
        acquireWakeLockSafe();
        startLoopingVibration();

        try {
            Intent fsIntent = new Intent(this, IncomingCallActivity.class);
            fsIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            fsIntent.putExtra("roomId", roomId != null ? roomId : "");
            fsIntent.putExtra("callerName", callerName);
            fsIntent.putExtra("callType", callType);
            startActivity(fsIntent);
        } catch (Throwable ignored) {}

        timeoutHandler.removeCallbacks(timeoutRunnable);
        timeoutHandler.postDelayed(timeoutRunnable, 45000L);
        return START_NOT_STICKY;
    }

    private void acquireWakeLockSafe() {
        try {
            PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
            if (pm != null) {
                if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
                wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "KavyaChaupal:IncomingCallRing");
                wakeLock.acquire(46000L);
            }
        } catch (Throwable ignored) {}
    }

    private void startLoopingVibration() {
        stopVibrationOnly();
        try {
            if (Build.VERSION.SDK_INT >= 31) {
                android.os.VibratorManager vm = (android.os.VibratorManager) getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
                vibrator = (vm != null) ? vm.getDefaultVibrator() : null;
            } else {
                vibrator = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            }
            if (vibrator != null && vibrator.hasVibrator()) {
                long[] pattern = new long[]{0, 900, 700};
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    vibrator.vibrate(VibrationEffect.createWaveform(pattern, 0));
                } else {
                    vibrator.vibrate(pattern, 0);
                }
            }
        } catch (Throwable ignored) {}
    }

    private void stopVibrationOnly() {
        try {
            if (vibrator != null) {
                vibrator.cancel();
                vibrator = null;
            }
        } catch (Throwable ignored) {}
    }

    private void stopAllAndSelf() {
        isRingingNow = false;
        timeoutHandler.removeCallbacks(timeoutRunnable);
        stopVibrationOnly();
        try {
            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null) nm.cancel(KavyaNotificationHelper.CALL_NOTIF_ID);
        } catch (Throwable ignored) {}
        try {
            if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
            wakeLock = null;
        } catch (Throwable ignored) {}
        try {
            Intent closeUi = new Intent(KavyaCallActionReceiver.ACTION_CLOSE_UI);
            closeUi.setPackage(getPackageName());
            sendBroadcast(closeUi);
        } catch (Throwable ignored) {}
        try { if (Build.VERSION.SDK_INT >= 24) stopForeground(STOP_FOREGROUND_REMOVE); else stopForeground(true); } catch (Throwable ignored) {}
        stopSelf();
    }

    @Override
    public void onDestroy() {
        isRingingNow = false;
        timeoutHandler.removeCallbacks(timeoutRunnable);
        stopVibrationOnly();
        try {
            if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
            wakeLock = null;
        } catch (Throwable ignored) {}
        super.onDestroy();
    }
}
