package com.kavyachaupal.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import org.json.JSONArray;
import org.json.JSONObject;

public class KavyaCallActionReceiver extends BroadcastReceiver {
    public static final String ACTION_DECLINE = "com.kavyachaupal.app.ACTION_DECLINE_CALL";
    public static final String ACTION_CLOSE_UI = "com.kavyachaupal.app.CLOSE_INCOMING_CALL";
    private static final String DEFAULT_PUSH_WORKER_URL = "https://kavya-chaupal-push.ashmitdwivedi01.workers.dev";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (context == null || intent == null) return;
        final String roomId = intent.getStringExtra("roomId") != null ? intent.getStringExtra("roomId").trim() : "";
        SharedPreferences sp = context.getSharedPreferences("kc_push_prefs", Context.MODE_PRIVATE);
        if (roomId.length() > 0 && !"test_call_demo".equals(roomId)) {
            sp.edit().putString("pending_decline_room", roomId).apply();
        }
        KavyaIncomingCallService.stopRinging(context);
        try {
            Intent closeUi = new Intent(ACTION_CLOSE_UI);
            closeUi.setPackage(context.getPackageName());
            context.sendBroadcast(closeUi);
        } catch (Throwable ignored) {}

        // [v192 INSTANT CALLER DECLINE SIGNAL]: Notify caller immediately via Worker push using goAsync()!
        if (ACTION_DECLINE.equals(intent.getAction()) && roomId.length() > 0 && !"test_call_demo".equals(roomId)) {
            String rawCaller = intent.getStringExtra("callerEmail");
            if (rawCaller == null || rawCaller.trim().isEmpty()) {
                rawCaller = sp.getString("last_ring_caller_email", "");
            }
            final String callerEm = rawCaller != null ? rawCaller.trim().toLowerCase() : "";
            String rawHook = intent.getStringExtra("pushWebhookUrl");
            if (rawHook == null || !rawHook.trim().startsWith("https://")) {
                rawHook = sp.getString("push_webhook_url", DEFAULT_PUSH_WORKER_URL);
            }
            final String hookUrl = (rawHook != null && rawHook.trim().startsWith("https://")) ? rawHook.trim() : DEFAULT_PUSH_WORKER_URL;
            String rawSig = intent.getStringExtra("declineSig");
            if (rawSig == null || rawSig.trim().isEmpty()) rawSig = sp.getString("last_ring_decline_sig", "");
            final String declineSig = rawSig != null ? rawSig.trim() : "";
            String rawCallTs = intent.getStringExtra("callTs");
            if (rawCallTs == null || rawCallTs.trim().isEmpty()) rawCallTs = sp.getString("last_ring_call_ts", "");
            final String callTs = rawCallTs != null ? rawCallTs.trim() : "";
            final String myEm = sp.getString("user_email", "");
            if (!callerEm.isEmpty()) {
                final PendingResult pendingResult = goAsync();
                Thread t = new Thread(() -> {
                    HttpURLConnection conn = null;
                    try {
                        URL url = new URL(hookUrl);
                        conn = (HttpURLConnection) url.openConnection();
                        conn.setRequestMethod("POST");
                        conn.setConnectTimeout(2500);
                        conn.setReadTimeout(2500);
                        conn.setDoOutput(true);
                        conn.setRequestProperty("Content-Type", "application/json; charset=utf-8");
                        JSONObject payload = new JSONObject();
                        payload.put("type", "call_declined");
                        payload.put("roomId", roomId);
                        JSONArray targets = new JSONArray();
                        targets.put(callerEm);
                        payload.put("targetEmails", targets);
                        if (myEm != null && !myEm.trim().isEmpty()) {
                            payload.put("callerEmail", myEm.trim().toLowerCase());
                            payload.put("excludeEmail", myEm.trim().toLowerCase());
                        }
                        if (!declineSig.isEmpty()) payload.put("declineSig", declineSig);
                        if (!callTs.isEmpty()) payload.put("callTs", callTs);
                        byte[] out = payload.toString().getBytes(StandardCharsets.UTF_8);
                        conn.setFixedLengthStreamingMode(out.length);
                        try (OutputStream os = conn.getOutputStream()) { os.write(out); os.flush(); }
                        conn.getResponseCode();
                    } catch (Throwable ignoredNet) {
                    } finally {
                        if (conn != null) { try { conn.disconnect(); } catch (Throwable ignoredD) {} }
                        try { if (pendingResult != null) pendingResult.finish(); } catch (Throwable ignoredF) {}
                    }
                }, "kc-call-decline-notify");
                t.setDaemon(true);
                t.start();
            }
        }
    }
}
