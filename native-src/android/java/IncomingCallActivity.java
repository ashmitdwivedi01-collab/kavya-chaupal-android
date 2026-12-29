package com.kavyachaupal.app;

import android.app.Activity;
import android.app.KeyguardManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

public class IncomingCallActivity extends Activity {
    private String roomId = "";
    private String callerName = "काव्य चौपाल सदस्य";
    private String callType = "audio";
    private String callerEmail = "";
    private String declineSig = "";
    private String callTs = "";
    private boolean receiverBound = false;
    private TextView nameTv;
    private TextView kindLbl;

    private final BroadcastReceiver closeReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            finish();
        }
    };

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // [v192 LOCKSCREEN ZERO-PIN-PROMPT]: Show call UI over lockscreen WITHOUT forcing PIN prompt until user taps Answer!
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true);
            setTurnScreenOn(true);
        } else {
            getWindow().addFlags(
                WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED |
                WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
            );
        }
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        Intent src = getIntent();
        if (src != null) {
            if (src.getStringExtra("roomId") != null) roomId = src.getStringExtra("roomId");
            if (src.getStringExtra("callerName") != null && src.getStringExtra("callerName").trim().length() > 0) {
                callerName = src.getStringExtra("callerName");
            }
            if (src.getStringExtra("callType") != null) callType = src.getStringExtra("callType");
            if (src.getStringExtra("callerEmail") != null) callerEmail = src.getStringExtra("callerEmail");
            if (src.getStringExtra("declineSig") != null) declineSig = src.getStringExtra("declineSig");
            if (src.getStringExtra("callTs") != null) callTs = src.getStringExtra("callTs");
        }

        String kindTxt = "video".equalsIgnoreCase(callType) ? "📹 इनकमिंग वीडियो कॉल" : "📞 इनकमिंग ऑडियो कॉल";

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER_HORIZONTAL);
        root.setPadding(dp(24), dp(64), dp(24), dp(48));
        GradientDrawable bgGrad = new GradientDrawable(
            GradientDrawable.Orientation.TOP_BOTTOM,
            new int[]{Color.parseColor("#5B1118"), Color.parseColor("#2B070D"), Color.parseColor("#120306")}
        );
        root.setBackground(bgGrad);

        TextView brandLbl = new TextView(this);
        brandLbl.setText("🪔 काव्य चौपाल");
        brandLbl.setTextColor(Color.parseColor("#F7DC8B"));
        brandLbl.setTextSize(16);
        brandLbl.setTypeface(null, Typeface.BOLD);
        brandLbl.setGravity(Gravity.CENTER);
        root.addView(brandLbl);

        kindLbl = new TextView(this);
        kindLbl.setText(kindTxt);
        kindLbl.setTextColor(Color.parseColor("#FDE68A"));
        kindLbl.setTextSize(14);
        kindLbl.setPadding(dp(14), dp(6), dp(14), dp(6));
        GradientDrawable pillBg = new GradientDrawable();
        pillBg.setColor(Color.parseColor("#33F7DC8B"));
        pillBg.setCornerRadius(dp(99));
        pillBg.setStroke(dp(1), Color.parseColor("#F7DC8B"));
        kindLbl.setBackground(pillBg);
        LinearLayout.LayoutParams kindLp = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT
        );
        kindLp.topMargin = dp(12);
        root.addView(kindLbl, kindLp);

        ImageView avatar = new ImageView(this);
        avatar.setImageResource(R.mipmap.ic_launcher);
        avatar.setScaleType(ImageView.ScaleType.CENTER_CROP);
        GradientDrawable avBg = new GradientDrawable();
        avBg.setShape(GradientDrawable.OVAL);
        avBg.setColor(Color.parseColor("#7B1620"));
        avBg.setStroke(dp(3), Color.parseColor("#F7DC8B"));
        avatar.setBackground(avBg);
        avatar.setPadding(dp(6), dp(6), dp(6), dp(6));
        LinearLayout.LayoutParams avLp = new LinearLayout.LayoutParams(dp(124), dp(124));
        avLp.topMargin = dp(38);
        root.addView(avatar, avLp);

        nameTv = new TextView(this);
        nameTv.setText(callerName);
        nameTv.setTextColor(Color.parseColor("#FFFDF7"));
        nameTv.setTextSize(28);
        nameTv.setTypeface(null, Typeface.BOLD);
        nameTv.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams nameLp = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT
        );
        nameLp.topMargin = dp(24);
        root.addView(nameTv, nameLp);

        TextView statusTv = new TextView(this);
        statusTv.setText("कॉल आ रही है… उठाने या काटने के लिए बटन दबाएँ");
        statusTv.setTextColor(Color.parseColor("#E5D5C3"));
        statusTv.setTextSize(14);
        statusTv.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams stLp = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT
        );
        stLp.topMargin = dp(10);
        root.addView(statusTv, stLp);

        View spacer = new View(this);
        LinearLayout.LayoutParams spLp = new LinearLayout.LayoutParams(1, 0, 1.0f);
        root.addView(spacer, spLp);

        LinearLayout btnRow = new LinearLayout(this);
        btnRow.setOrientation(LinearLayout.HORIZONTAL);
        btnRow.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams rowLp = new LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT
        );
        rowLp.bottomMargin = dp(16);

        Button declineBtn = new Button(this);
        declineBtn.setText("📵  काटें");
        declineBtn.setTextColor(Color.WHITE);
        declineBtn.setTextSize(16);
        declineBtn.setTypeface(null, Typeface.BOLD);
        declineBtn.setAllCaps(false);
        GradientDrawable redBg = new GradientDrawable();
        redBg.setColor(Color.parseColor("#DC2626"));
        redBg.setCornerRadius(dp(99));
        redBg.setStroke(dp(2), Color.parseColor("#FCA5A5"));
        declineBtn.setBackground(redBg);
        LinearLayout.LayoutParams decLp = new LinearLayout.LayoutParams(0, dp(58), 1.0f);
        decLp.rightMargin = dp(14);
        declineBtn.setOnClickListener(v -> {
            Intent dec = new Intent(IncomingCallActivity.this, KavyaCallActionReceiver.class);
            dec.setAction(KavyaCallActionReceiver.ACTION_DECLINE);
            dec.putExtra("roomId", roomId);
            dec.putExtra("callerEmail", callerEmail);
            dec.putExtra("declineSig", declineSig);
            dec.putExtra("callTs", callTs);
            sendBroadcast(dec);
            finish();
        });
        btnRow.addView(declineBtn, decLp);

        Button answerBtn = new Button(this);
        answerBtn.setText("📞  उठाएँ");
        answerBtn.setTextColor(Color.WHITE);
        answerBtn.setTextSize(16);
        answerBtn.setTypeface(null, Typeface.BOLD);
        answerBtn.setAllCaps(false);
        GradientDrawable greenBg = new GradientDrawable();
        greenBg.setColor(Color.parseColor("#16A34A"));
        greenBg.setCornerRadius(dp(99));
        greenBg.setStroke(dp(2), Color.parseColor("#86EFAC"));
        answerBtn.setBackground(greenBg);
        LinearLayout.LayoutParams ansLp = new LinearLayout.LayoutParams(0, dp(58), 1.0f);
        ansLp.leftMargin = dp(14);
        answerBtn.setOnClickListener(v -> {
            KavyaIncomingCallService.stopRinging(IncomingCallActivity.this);
            final Intent mainInt = new Intent(IncomingCallActivity.this, MainActivity.class);
            mainInt.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
            mainInt.putExtra("kc_action", "answer_call");
            mainInt.putExtra("kc_room_id", roomId);
            mainInt.putExtra("kc_call_type", callType);
            mainInt.putExtra("kc_caller_name", callerName);
            // [v206 LOCKSCREEN UNLOCK HANDOFF]: Wait for KeyguardDismissCallback before launching MainActivity + finish() when locked!
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
                try {
                    KeyguardManager kmAns = (KeyguardManager) getSystemService(Context.KEYGUARD_SERVICE);
                    if (kmAns != null && kmAns.isKeyguardLocked()) {
                        kmAns.requestDismissKeyguard(IncomingCallActivity.this, new KeyguardManager.KeyguardDismissCallback() {
                            @Override public void onDismissSucceeded() { try { startActivity(mainInt); } catch (Throwable ignoredS) {} finish(); }
                            @Override public void onDismissError() { try { startActivity(mainInt); } catch (Throwable ignoredE) {} finish(); }
                        });
                        return;
                    }
                } catch (Throwable ignoredKg) {}
            }
            startActivity(mainInt);
            finish();
        });
        btnRow.addView(answerBtn, ansLp);

        root.addView(btnRow, rowLp);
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
                v.setPadding(dp(24) + l, dp(40) + t, dp(24) + r, dp(28) + b);
            } catch (Throwable ignoredIn) {}
            return insets;
        });
        setContentView(root);

        try {
            IntentFilter flt = new IntentFilter(KavyaCallActionReceiver.ACTION_CLOSE_UI);
            if (Build.VERSION.SDK_INT >= 33) {
                registerReceiver(closeReceiver, flt, Context.RECEIVER_NOT_EXPORTED);
            } else {
                registerReceiver(closeReceiver, flt);
            }
            receiverBound = true;
        } catch (Throwable ignored) {}
        // [v192 STALE RING RACE GUARD]: If call already ended before IncomingCallActivity bound closeReceiver, finish immediately!
        String curActRoom = KavyaIncomingCallService.activeRingRoomId;
        if (roomId != null && !roomId.isEmpty() && (!KavyaIncomingCallService.isRingingNow || (curActRoom != null && !curActRoom.isEmpty() && !roomId.equals(curActRoom)))) {
            finish();
            return;
        }
        if (Build.VERSION.SDK_INT >= 33) {
            try {
                getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT,
                    () -> { try { moveTaskToBack(true); } catch (Throwable ignored2) {} }
                );
            } catch (Throwable ignored3) {}
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        if (intent != null) {
            if (intent.getStringExtra("roomId") != null) roomId = intent.getStringExtra("roomId");
            if (intent.getStringExtra("callerName") != null && intent.getStringExtra("callerName").trim().length() > 0) {
                callerName = intent.getStringExtra("callerName");
            }
            if (intent.getStringExtra("callType") != null) callType = intent.getStringExtra("callType");
            if (intent.getStringExtra("callerEmail") != null) callerEmail = intent.getStringExtra("callerEmail");
            if (intent.getStringExtra("declineSig") != null) declineSig = intent.getStringExtra("declineSig");
            if (intent.getStringExtra("callTs") != null) callTs = intent.getStringExtra("callTs");
            try {
                if (nameTv != null) nameTv.setText(callerName);
                if (kindLbl != null) kindLbl.setText("video".equalsIgnoreCase(callType) ? "📹 इनकमिंग वीडियो कॉल" : "📞 इनकमिंग ऑडियो कॉल");
            } catch (Throwable ignored) {}
        }
    }

    @Override
    public void onBackPressed() {
        try { moveTaskToBack(true); } catch (Throwable ex) { super.onBackPressed(); }
    }

    @Override
    protected void onDestroy() {
        if (receiverBound) {
            try { unregisterReceiver(closeReceiver); } catch (Throwable ignored) {}
            receiverBound = false;
        }
        super.onDestroy();
    }
}
