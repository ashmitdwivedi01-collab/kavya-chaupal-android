package com.kavyachaupal.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class KavyaCallActionReceiver extends BroadcastReceiver {
    public static final String ACTION_DECLINE = "com.kavyachaupal.app.ACTION_DECLINE_CALL";
    public static final String ACTION_CLOSE_UI = "com.kavyachaupal.app.CLOSE_INCOMING_CALL";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (context == null || intent == null) return;
        String roomId = intent.getStringExtra("roomId");
        if (roomId != null && roomId.length() > 0 && !"test_call_demo".equals(roomId)) {
            context.getSharedPreferences("kc_push_prefs", Context.MODE_PRIVATE)
                .edit().putString("pending_decline_room", roomId).apply();
        }
        KavyaIncomingCallService.stopRinging(context);
        try {
            Intent closeUi = new Intent(ACTION_CLOSE_UI);
            closeUi.setPackage(context.getPackageName());
            context.sendBroadcast(closeUi);
        } catch (Throwable ignored) {}
    }
}
