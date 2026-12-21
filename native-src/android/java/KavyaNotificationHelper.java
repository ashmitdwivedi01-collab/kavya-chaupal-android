package com.kavyachaupal.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import androidx.core.app.NotificationCompat;

public class KavyaNotificationHelper {
    public static final String CH_CALLS = "kc_incoming_calls_v4";
    public static final String CH_CHATS = "kc_chat_messages_v3";
    public static final String CH_ALERTS = "kc_high_alerts_v3";
    public static final String CH_ONGOING_CALL = "kc_ongoing_call_v1";
    public static final int CALL_NOTIF_ID = 9901;
    public static final int ONGOING_CALL_NOTIF_ID = 9902;

    public static void ensureChannels(Context ctx) {
        if (ctx == null || Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        try {
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;

            try { nm.deleteNotificationChannel("kc_incoming_calls_v3"); } catch (Throwable ignored) {}

            NotificationChannel callCh = new NotificationChannel(
                CH_CALLS,
                "काव्य चौपाल इनकमिंग कॉल",
                NotificationManager.IMPORTANCE_HIGH
            );
            callCh.setDescription("काव्य चौपाल इनकमिंग ऑडियो/वीडियो कॉल घंटी व स्क्रीन");
            callCh.enableVibration(true);
            callCh.setVibrationPattern(new long[]{0, 1000, 700});
            callCh.enableLights(true);
            callCh.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            callCh.setBypassDnd(true);
            Uri ringUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE);
            if (ringUri == null) ringUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
            AudioAttributes ringAttr = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build();
            callCh.setSound(ringUri, ringAttr);
            nm.createNotificationChannel(callCh);

            NotificationChannel ongoingCh = new NotificationChannel(
                CH_ONGOING_CALL,
                "काव्य चौपाल सक्रिय कॉल",
                NotificationManager.IMPORTANCE_LOW
            );
            ongoingCh.setDescription("सक्रिय ऑडियो व वीडियो कॉल को बैकग्राउंड में चालू रखने हेतु");
            ongoingCh.setSound(null, null);
            ongoingCh.enableVibration(false);
            ongoingCh.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            nm.createNotificationChannel(ongoingCh);

            NotificationChannel chatCh = new NotificationChannel(
                CH_CHATS,
                "चौपाल सोशल चैट व संदेश",
                NotificationManager.IMPORTANCE_HIGH
            );
            chatCh.setDescription("सदस्यों के नए चैट संदेश व उत्तर");
            chatCh.enableVibration(true);
            chatCh.setVibrationPattern(new long[]{0, 220, 120, 220});
            chatCh.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            nm.createNotificationChannel(chatCh);

            NotificationChannel alertCh = new NotificationChannel(
                CH_ALERTS,
                "काव्य चौपाल सूचनाएँ व स्वर-सभा",
                NotificationManager.IMPORTANCE_HIGH
            );
            alertCh.setDescription("नई रचना, टिप्पणी, दाद और लाइव स्वर-सभा सूचनाएँ");
            alertCh.enableVibration(true);
            alertCh.setVibrationPattern(new long[]{0, 250, 150, 250});
            alertCh.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            nm.createNotificationChannel(alertCh);
        } catch (Throwable ignored) {}
    }

    public static Notification buildIncomingCallNotification(
        Context ctx,
        String roomId,
        String callerName,
        String callType,
        boolean silent,
        boolean insistent,
        boolean onlyAlertOnce
    ) {
        ensureChannels(ctx);
        String safeRoom = (roomId != null) ? roomId : "";
        String safeCaller = (callerName != null && callerName.trim().length() > 0) ? callerName : "काव्य चौपाल सदस्य";
        String safeType = (callType != null && callType.trim().length() > 0) ? callType : "audio";
        String kindLabel = "video".equalsIgnoreCase(safeType) ? "वीडियो कॉल" : "ऑडियो कॉल";

        int piFlags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) piFlags |= PendingIntent.FLAG_IMMUTABLE;

        Intent fsIntent = new Intent(ctx, IncomingCallActivity.class);
        fsIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        fsIntent.putExtra("roomId", safeRoom);
        fsIntent.putExtra("callerName", safeCaller);
        fsIntent.putExtra("callType", safeType);
        PendingIntent fullScreenPI = PendingIntent.getActivity(ctx, 9910, fsIntent, piFlags);

        Intent answerIntent = new Intent(ctx, MainActivity.class);
        answerIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        answerIntent.putExtra("kc_action", "answer_call");
        answerIntent.putExtra("kc_room_id", safeRoom);
        answerIntent.putExtra("kc_call_type", safeType);
        answerIntent.putExtra("kc_caller_name", safeCaller);
        PendingIntent answerPI = PendingIntent.getActivity(ctx, 9911, answerIntent, piFlags);

        Intent declineIntent = new Intent(ctx, KavyaCallActionReceiver.class);
        declineIntent.setAction(KavyaCallActionReceiver.ACTION_DECLINE);
        declineIntent.putExtra("roomId", safeRoom);
        PendingIntent declinePI = PendingIntent.getBroadcast(ctx, 9912, declineIntent, piFlags);

        NotificationCompat.Builder b = new NotificationCompat.Builder(ctx, CH_CALLS)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle("📞 इनकमिंग " + kindLabel + " — काव्य चौपाल")
            .setContentText(safeCaller + " आपको कॉल कर रहे हैं")
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_CALL)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setOngoing(true)
            .setAutoCancel(false)
            .setOnlyAlertOnce(onlyAlertOnce)
            .setTimeoutAfter(45000L)
            .setFullScreenIntent(fullScreenPI, true)
            .setContentIntent(fullScreenPI)
            .setDeleteIntent(declinePI)
            .addAction(android.R.drawable.ic_menu_call, "✅ उठाएँ", answerPI)
            .addAction(android.R.drawable.ic_menu_close_clear_cancel, "❌ काटें", declinePI);

        if (silent) {
            b.setSilent(true);
        } else {
            Uri ringUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE);
            if (ringUri == null) ringUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
            if (ringUri != null) b.setSound(ringUri);
            b.setVibrate(new long[]{0, 1000, 700});
        }

        Notification notif = b.build();
        if (insistent && !silent) {
            notif.flags |= Notification.FLAG_INSISTENT;
        }
        return notif;
    }

    public static void showIncomingCallNotificationNow(Context ctx, String roomId, String callerName, String callType) {
        if (ctx == null) return;
        try {
            Notification notif = buildIncomingCallNotification(ctx, roomId, callerName, callType, false, true, false);
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null) {
                nm.notify(CALL_NOTIF_ID, notif);
            }
        } catch (Throwable ignored) {}
    }

    public static void showStandardNotification(Context ctx, String title, String body, String channelId, String notifType, String targetId) {
        if (ctx == null) return;
        ensureChannels(ctx);
        try {
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;

            Intent openIntent = new Intent(ctx, MainActivity.class);
            openIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            openIntent.putExtra("kc_action", "open_notif");
            openIntent.putExtra("kc_notif_type", notifType != null ? notifType : "info");
            openIntent.putExtra("kc_target_id", targetId != null ? targetId : "");

            int flags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags |= PendingIntent.FLAG_IMMUTABLE;
            int reqCode = (int) (System.currentTimeMillis() & 0x7FFFFFFF);
            PendingIntent pi = PendingIntent.getActivity(ctx, reqCode, openIntent, flags);

            String ch = (channelId != null && channelId.length() > 0) ? channelId : CH_ALERTS;
            NotificationCompat.Builder b = new NotificationCompat.Builder(ctx, ch)
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle((title != null && title.length() > 0) ? title : "काव्य चौपाल")
                .setContentText((body != null && body.length() > 0) ? body : "काव्य चौपाल पर नई सूचना आई है।")
                .setStyle(new NotificationCompat.BigTextStyle().bigText((body != null && body.length() > 0) ? body : "काव्य चौपाल पर नई सूचना आई है।"))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .setAutoCancel(true)
                .setDefaults(NotificationCompat.DEFAULT_ALL)
                .setContentIntent(pi);

            nm.notify(reqCode, b.build());
        } catch (Throwable ignored) {}
    }

    public static Notification buildOngoingCallNotification(Context ctx, String peerName, boolean isVideo) {
        ensureChannels(ctx);
        Intent openIntent = new Intent(ctx, MainActivity.class);
        openIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pi = PendingIntent.getActivity(ctx, 9902, openIntent, flags);
        String who = (peerName != null && peerName.trim().length() > 0) ? peerName.trim() : "काव्य चौपाल कॉल";
        String title = isVideo ? ("📹 वीडियो कॉल चालू है • " + who) : ("📞 ऑडियो कॉल चालू है • " + who);
        return new NotificationCompat.Builder(ctx, CH_ONGOING_CALL)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(title)
            .setContentText("कॉल पर वापस लौटने के लिए टैप करें")
            .setCategory(NotificationCompat.CATEGORY_CALL)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setOngoing(true)
            .setSilent(true)
            .setUsesChronometer(true)
            .setContentIntent(pi)
            .build();
    }
}