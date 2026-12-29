package com.kavyachaupal.app;

import android.app.Activity;
import android.content.pm.PackageInfo;
import android.os.Build;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import com.google.android.play.core.appupdate.AppUpdateInfo;
import com.google.android.play.core.appupdate.AppUpdateManager;
import com.google.android.play.core.appupdate.AppUpdateManagerFactory;
import com.google.android.play.core.appupdate.AppUpdateOptions;
import com.google.android.play.core.install.InstallStateUpdatedListener;
import com.google.android.play.core.install.model.AppUpdateType;
import com.google.android.play.core.install.model.InstallStatus;
import com.google.android.play.core.install.model.UpdateAvailability;
import org.json.JSONObject;

/**
 * Kavya Chaupal — Official Google Play In-App Updates Helper (v227, Play Store AAB ONLY)
 * Uses com.google.android.play:app-update:2.1.0 (100% Google Play Policy Compliant).
 * Supports both Flexible (background download + 1-tap restart) & Immediate (mandatory) flows.
 */
public class KavyaPlayUpdateHelper {
    private final BaseMainActivity activity;
    private AppUpdateManager appUpdateManager;
    private boolean listenerBound = false;
    private volatile boolean flowLaunched = false;

    private final InstallStateUpdatedListener installListener = state -> {
        try {
            int st = state.installStatus();
            if (st == InstallStatus.DOWNLOADING) {
                long done = state.bytesDownloaded();
                long tot = Math.max(1L, state.totalBytesToDownload());
                int pct = (int) Math.min(100L, (done * 100L) / tot);
                notifyWeb("downloading", pct, 0, "डाउनलोड हो रहा है (" + pct + "%)");
            } else if (st == InstallStatus.DOWNLOADED) {
                notifyWeb("downloaded", 100, 0, "नया Google Play अपडेट तैयार है — लागू करने हेतु रीस्टार्ट करें");
            } else if (st == InstallStatus.FAILED || st == InstallStatus.CANCELED) {
                flowLaunched = false;
                notifyWeb("idle", 0, 0, "");
            }
        } catch (Throwable ignored) {}
    };

    public KavyaPlayUpdateHelper(BaseMainActivity act) {
        this.activity = act;
        try {
            this.appUpdateManager = AppUpdateManagerFactory.create(act);
            this.appUpdateManager.registerListener(installListener);
            this.listenerBound = true;
        } catch (Throwable ignored) {
            this.appUpdateManager = null;
        }
    }

    public Object createJsBridge() {
        return new KcPlayUpdateBridge();
    }

    public long getInstalledVersionCode() {
        try {
            PackageInfo pi = activity.getPackageManager().getPackageInfo(activity.getPackageName(), 0);
            if (Build.VERSION.SDK_INT >= 28) return pi.getLongVersionCode();
            return pi.versionCode;
        } catch (Throwable ignored) {
            return 0L;
        }
    }

    public void onResume() {
        if (appUpdateManager == null) return;
        try {
            appUpdateManager.getAppUpdateInfo().addOnSuccessListener(info -> {
                if (info == null) return;
                if (info.installStatus() == InstallStatus.DOWNLOADED) {
                    notifyWeb("downloaded", 100, info.availableVersionCode(), "नया Google Play अपडेट तैयार है — लागू करने हेतु रीस्टार्ट करें");
                    return;
                }
                if (info.updateAvailability() == UpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS) {
                    try {
                        appUpdateManager.startUpdateFlow(info, activity, AppUpdateOptions.newBuilder(AppUpdateType.IMMEDIATE).build());
                    } catch (Throwable ignored) {}
                }
            });
        } catch (Throwable ignored) {}
    }

    public void onDestroy() {
        if (appUpdateManager != null && listenerBound) {
            try { appUpdateManager.unregisterListener(installListener); } catch (Throwable ignored) {}
            listenerBound = false;
        }
    }

    private void notifyWeb(final String status, final int progress, final int availCode, final String msg) {
        activity.runOnUiThread(() -> {
            try {
                if (activity.getBridge() == null || activity.getBridge().getWebView() == null) return;
                WebView wv = activity.getBridge().getWebView();
                JSONObject j = new JSONObject();
                j.put("status", status);
                j.put("progress", progress);
                j.put("availableVersionCode", availCode);
                j.put("installedVersionCode", getInstalledVersionCode());
                j.put("message", msg != null ? msg : "");
                wv.evaluateJavascript("if(window.kcOnPlayUpdateState)window.kcOnPlayUpdateState(" + JSONObject.quote(j.toString()) + ");", null);
            } catch (Throwable ignored) {}
        });
    }

    private void startCheck(final boolean preferImmediate, final int minRequiredVersionCode) {
        if (appUpdateManager == null) {
            notifyWeb("unavailable", 0, 0, "Play Store सेवा अनुपलब्ध");
            return;
        }
        try {
            appUpdateManager.getAppUpdateInfo().addOnSuccessListener(info -> {
                if (info == null) {
                    notifyWeb("uptodate", 0, 0, "ऐप नवीनतम संस्करण पर है");
                    return;
                }
                if (info.installStatus() == InstallStatus.DOWNLOADED) {
                    notifyWeb("downloaded", 100, info.availableVersionCode(), "नया Google Play अपडेट तैयार है — लागू करने हेतु रीस्टार्ट करें");
                    return;
                }
                int avail = info.updateAvailability();
                if (avail != UpdateAvailability.UPDATE_AVAILABLE && avail != UpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS) {
                    notifyWeb("uptodate", 0, info.availableVersionCode(), "आपका ऐप नवीनतम Google Play संस्करण पर है");
                    return;
                }
                long installedCode = getInstalledVersionCode();
                boolean forceImmediate = preferImmediate || (minRequiredVersionCode > 0 && installedCode > 0 && installedCode < minRequiredVersionCode);
                int chosenType = -1;
                if (forceImmediate && info.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE)) {
                    chosenType = AppUpdateType.IMMEDIATE;
                } else if (info.isUpdateTypeAllowed(AppUpdateType.FLEXIBLE)) {
                    chosenType = AppUpdateType.FLEXIBLE;
                } else if (info.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE)) {
                    chosenType = AppUpdateType.IMMEDIATE;
                }
                if (chosenType == -1) {
                    notifyWeb("available", 0, info.availableVersionCode(), "Google Play पर नया संस्करण उपलब्ध है");
                    return;
                }
                if (flowLaunched && avail != UpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS) {
                    notifyWeb("available", 0, info.availableVersionCode(), "Google Play अपडेट प्रगति पर है");
                    return;
                }
                flowLaunched = true;
                notifyWeb(chosenType == AppUpdateType.IMMEDIATE ? "immediate_starting" : "flexible_starting", 0, info.availableVersionCode(), "Google Play अपडेट शुरू हो रहा है…");
                final int finalType = chosenType;
                activity.runOnUiThread(() -> {
                    try {
                        appUpdateManager.startUpdateFlow(info, activity, AppUpdateOptions.newBuilder(finalType).build())
                            .addOnSuccessListener(resCode -> {
                                if (resCode == null || resCode != Activity.RESULT_OK) {
                                    flowLaunched = false;
                                    notifyWeb("cancelled", 0, info.availableVersionCode(), "अपडेट अभी टाला गया — आप कभी भी परिचय से अपडेट कर सकते हैं");
                                }
                            })
                            .addOnFailureListener(err -> {
                                flowLaunched = false;
                                notifyWeb("fallback_store", 0, info.availableVersionCode(), "कृपया Google Play Store से अपडेट करें");
                            });
                    } catch (Throwable ex) {
                        flowLaunched = false;
                        notifyWeb("fallback_store", 0, info.availableVersionCode(), "कृपया Google Play Store से अपडेट करें");
                    }
                });
            }).addOnFailureListener(err -> notifyWeb("unavailable", 0, 0, ""));
        } catch (Throwable ex) {
            notifyWeb("unavailable", 0, 0, "");
        }
    }

    public class KcPlayUpdateBridge {
        @JavascriptInterface
        public boolean isAvailable() {
            return appUpdateManager != null;
        }

        @JavascriptInterface
        public long getVersionCode() {
            return getInstalledVersionCode();
        }

        @JavascriptInterface
        public void checkForUpdate(final boolean preferImmediate, final int minRequiredVersionCode) {
            startCheck(preferImmediate, minRequiredVersionCode);
        }

        @JavascriptInterface
        public void completeFlexibleUpdate() {
            if (appUpdateManager == null) return;
            activity.runOnUiThread(() -> {
                try { appUpdateManager.completeUpdate(); } catch (Throwable ignored) {}
            });
        }
    }
}
