package com.kavyachaupal.app;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.os.PowerManager;
import com.google.firebase.messaging.FirebaseMessaging;
import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;
import java.util.Map;

public class KavyaFirebaseMessagingService extends FirebaseMessagingService {

    @Override
    public void onNewToken(String token) {
        super.onNewToken(token);
        if (token != null && token.length() > 10) {
            try {
                getSharedPreferences("kc_push_prefs", MODE_PRIVATE)
                    .edit().putString("fcm_token", token).apply();
                FirebaseMessaging.getInstance().subscribeToTopic("kc_all_users");
            } catch (Throwable ignored) {}
        }
    }

    @Override
    public void onMessageReceived(RemoteMessage remoteMessage) {
        super.onMessageReceived(remoteMessage);
        if (remoteMessage == null) return;

        Map<String, String> data = remoteMessage.getData();
        String type = (data != null && data.get("type") != null) ? data.get("type").trim() : "";
        if ((type == null || type.length() == 0) && remoteMessage.getNotification() != null) {
            type = "info";
        }
        if ("call".equals(type)) type = "incoming_call";

        if ("incoming_call".equals(type)) {
            if (data != null && data.get("excludeEmail") != null && data.get("excludeEmail").trim().length() > 0) {
                try {
                    String myCallEm = getSharedPreferences("kc_push_prefs", MODE_PRIVATE).getString("user_email", "");
                    if (myCallEm != null && myCallEm.trim().equalsIgnoreCase(data.get("excludeEmail").trim())) return;
                } catch (Throwable ignored) {}
            }
            try {
                String tsStr = data != null ? data.get("ts") : null;
                if (tsStr != null && tsStr.length() > 0) {
                    long sentTs = Long.parseLong(tsStr);
                    if (sentTs > 0L && (System.currentTimeMillis() - sentTs) > 50000L) return;
                }
            } catch (Throwable ignored) {}

            String roomId = (data != null && data.get("roomId") != null) ? data.get("roomId").trim() : "";
            String callerName = (data != null && data.get("callerName") != null && data.get("callerName").trim().length() > 0)
                ? data.get("callerName").trim()
                : "काव्य चौपाल सदस्य";
            String callType = (data != null && data.get("callType") != null) ? data.get("callType").trim() : "audio";
            String callerEmail = (data != null && data.get("callerEmail") != null) ? data.get("callerEmail").trim().toLowerCase() : "";
            String declineSig = (data != null && data.get("declineSig") != null) ? data.get("declineSig").trim() : "";
            String callTs = (data != null && data.get("callTs") != null && !data.get("callTs").trim().isEmpty())
                ? data.get("callTs").trim()
                : ((data != null && data.get("ts") != null) ? data.get("ts").trim() : "");

            try {
                SharedPreferences sp = getSharedPreferences("kc_push_prefs", MODE_PRIVATE);
                String prevRoom = sp.getString("last_ring_room_id", "");
                long prevAt = sp.getLong("last_ring_at", 0L);
                if (roomId.length() > 0 && !"test_call_demo".equals(roomId) && roomId.equals(prevRoom) && (System.currentTimeMillis() - prevAt) < 15000L && KavyaIncomingCallService.isRingingNow) {
                    return;
                }
                sp.edit()
                    .putString("last_ring_room_id", roomId)
                    .putString("last_ring_caller", callerName)
                    .putString("last_ring_caller_email", callerEmail)
                    .putString("last_ring_decline_sig", declineSig)
                    .putString("last_ring_call_ts", callTs)
                    .putLong("last_ring_at", System.currentTimeMillis())
                    .apply();
            } catch (Throwable ignored) {}

            try {
                PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
                if (pm != null) {
                    PowerManager.WakeLock wl = pm.newWakeLock(
                        PowerManager.PARTIAL_WAKE_LOCK,
                        "KavyaChaupal:FcmCallWake"
                    );
                    wl.acquire(10000L);
                }
            } catch (Throwable ignored) {}

            // [v244 CALL-WAITING SHIELD]: If user is already inside an active call or Swar-Sabha, show non-disruptive call-waiting notification instead of blasting ringtone over active audio!
            if (KavyaOngoingCallService.isActive) {
                String cwKind = "video".equalsIgnoreCase(callType) ? "वीडियो" : "ऑडियो";
                KavyaNotificationHelper.showStandardNotification(
                    this,
                    "📞 प्रतीक्षारत " + cwKind + " कॉल: " + callerName,
                    "आप पहले से सक्रिय कॉल/स्वर-सभा में हैं — बाद में वापस कॉल करें।",
                    KavyaNotificationHelper.CH_ALERTS,
                    "missed_call",
                    callerEmail
                );
                return;
            }
            // [v192 ACTIVE RING ROOM ID]: Set activeRingRoomId BEFORE FullScreenIntent so IncomingCallActivity never hits stale-ring race!
            KavyaIncomingCallService.activeRingRoomId = roomId;
            KavyaIncomingCallService.isRingingNow = true;
            // STEP 1 (GUARANTEED 0ms — OS-looped ringtone on kc_incoming_calls_v4 + FullScreenIntent):
            KavyaNotificationHelper.showIncomingCallNotificationNow(this, roomId, callerName, callType, callerEmail, declineSig, callTs);

            // STEP 2 (Foreground Service keeps notification alive WITHOUT silencing it, vibrates & opens Lockscreen UI):
            Intent svc = new Intent(this, KavyaIncomingCallService.class);
            svc.setAction(KavyaIncomingCallService.ACTION_START);
            svc.putExtra("roomId", roomId);
            svc.putExtra("callerName", callerName);
            svc.putExtra("callType", callType);
            svc.putExtra("callerEmail", callerEmail);
            svc.putExtra("declineSig", declineSig);
            svc.putExtra("callTs", callTs);
            svc.putExtra("fromFcm", true);
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    startForegroundService(svc);
                } else {
                    startService(svc);
                }
            } catch (Throwable ignored) {}
            return;
        }

        // [v206 CALL_DECLINED SILENT STOP]: Never fall through to showStandardNotification() on call_declined!
        if ("call_ended".equals(type) || "call_cancelled".equals(type) || "call_answered".equals(type) || "call_declined".equals(type)) {
            // [v192 ROOM-MATCHED CALL-END GUARD]: Do NOT silence a newer incoming call if push roomId belongs to a different room!
            String endRoomId = (data != null && data.get("roomId") != null) ? data.get("roomId").trim() : "";
            String curRingRoom = KavyaIncomingCallService.activeRingRoomId;
            if (!endRoomId.isEmpty() && curRingRoom != null && !curRingRoom.isEmpty() && !endRoomId.equals(curRingRoom)) {
                return;
            }
            KavyaIncomingCallService.stopRinging(this);
            return;
        }

        if (data != null && data.get("excludeEmail") != null && data.get("excludeEmail").trim().length() > 0) {
            try {
                String myEm = getSharedPreferences("kc_push_prefs", MODE_PRIVATE).getString("user_email", "");
                if (myEm != null && myEm.trim().equalsIgnoreCase(data.get("excludeEmail").trim())) return;
            } catch (Throwable ignored) {}
        }

        String title = (data != null && data.get("title") != null) ? data.get("title") : null;
        String body = (data != null && data.get("body") != null) ? data.get("body") : null;
        if (remoteMessage.getNotification() != null) {
            if (title == null || title.trim().length() == 0) title = remoteMessage.getNotification().getTitle();
            if (body == null || body.trim().length() == 0) body = remoteMessage.getNotification().getBody();
        }
        String chId = ("social_chat".equals(type) || "social_group".equals(type))
            ? KavyaNotificationHelper.CH_CHATS
            : KavyaNotificationHelper.CH_ALERTS;
        String targetId = (data != null && data.get("targetId") != null)
            ? data.get("targetId")
            : ((data != null && data.get("notifId") != null) ? data.get("notifId") : "");

        KavyaNotificationHelper.showStandardNotification(this, title, body, chId, type, targetId);
    }
}
