package com.kavyachaupal.app;

import android.content.ComponentName;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import androidx.core.content.FileProvider;
import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Kavya Chaupal — Direct-APK MainActivity (Zero-Duplication Subclass of BaseMainActivity)
 * Contains ONLY Direct-APK features: Hybrid OTA/APK KCAppUpdater, OEM autostart & battery-unrestricted helpers.
 */
public class MainActivity extends BaseMainActivity {
    private boolean kcLivePathApplied = false;
    private static final long KC_APK_BUILD_EPOCH = 1801400000216L;
    private static final int KC_NATIVE_REV = 100;
    private volatile boolean kcApkDownloading = false;
    private volatile boolean kcOtaDownloading = false;
    private File kcPendingInstallApkFile = null;

    @Override
    protected boolean kcIsPlayStoreBuild() {
        return false;
    }

    @Override
    protected boolean kcIsBatteryUnrestricted() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            try {
                PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
                return (pm == null) || pm.isIgnoringBatteryOptimizations(getPackageName());
            } catch (Throwable ignored) {}
        }
        return true;
    }

    @Override
    protected void kcOpenAutostartSettingsImpl() {
        runOnUiThread(() -> {
            String[][] cands = new String[][]{
                {"com.miui.securitycenter", "com.miui.permcenter.autostart.AutoStartManagementActivity"},
                {"com.coloros.safecenter", "com.coloros.safecenter.permission.startup.StartupAppListActivity"},
                {"com.oplus.safecenter", "com.oplus.safecenter.permission.startup.StartupAppListActivity"},
                {"com.vivo.permissionmanager", "com.vivo.permissionmanager.activity.BgStartUpManagerActivity"},
                {"com.iqoo.secure", "com.iqoo.secure.ui.phoneoptimize.AddWhiteListActivity"}
            };
            for (String[] pair : cands) {
                try {
                    Intent i = new Intent();
                    i.setComponent(new ComponentName(pair[0], pair[1]));
                    startActivity(i);
                    return;
                } catch (Throwable ignored) {}
            }
            super.kcOpenAutostartSettingsImpl();
        });
    }

    @Override
    protected Object kcCreateNotifyBridge() {
        return new KcDirectNotifyBridge();
    }

    protected class KcDirectNotifyBridge extends KcBaseNotifyBridge {
        @JavascriptInterface
        public void requestBatteryUnrestricted() {
            runOnUiThread(() -> {
                try {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                        Intent i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);
                        i.setData(Uri.parse("package:" + getPackageName()));
                        startActivity(i);
                        return;
                    }
                } catch (Throwable ignored) {}
                try {
                    Intent i2 = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
                    startActivity(i2);
                } catch (Throwable ignored) {}
            });
        }
    }

    @Override
    protected void kcRegisterExtraBridges() {
        getBridge().getWebView().addJavascriptInterface(new Object() {
            @JavascriptInterface
            public String getInstalledInfo() {
                try {
                    SharedPreferences sp = getSharedPreferences("kc_live_updater", MODE_PRIVATE);
                    long liveEp = sp.getLong("live_epoch", 0L);
                    String liveVer = sp.getString("live_ver", "");
                    boolean canInst = (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) || getPackageManager().canRequestPackageInstalls();
                    JSONObject j = new JSONObject();
                    j.put("apkEpoch", KC_APK_BUILD_EPOCH);
                    j.put("nativeRev", KC_NATIVE_REV);
                    j.put("liveEpoch", liveEp);
                    j.put("liveVer", liveVer != null ? liveVer : "");
                    j.put("canInstallApk", canInst);
                    j.put("supportsInAppApk", true);
                    return j.toString();
                } catch (Throwable e) { return "{}"; }
            }

            @JavascriptInterface
            public void openInstallPermissionSettings() {
                runOnUiThread(() -> {
                    try {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                            Intent i = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName()));
                            startActivity(i);
                        }
                    } catch (Throwable ignored) {}
                });
            }

            @JavascriptInterface
            public String downloadAndInstallApk(final String apkUrl, final String verStr) {
                try {
                    if (!kcIsAllowedUpdateUrl(apkUrl)) return "ERR:bad_url";
                    if (kcApkDownloading) return "BUSY";
                    kcApkDownloading = true;
                    new Thread(new Runnable() {
                        @Override
                        public void run() {
                            HttpURLConnection conn = null;
                            InputStream is = null;
                            FileOutputStream fos = null;
                            java.io.FileInputStream fisCheck = null;
                            File tmpApk = null;
                            boolean renamedOk = false;
                            try {
                                kcEmitApkProgress("downloading", 2, "अपडेट पैकेज सर्वर से जुड़ रहा है…");
                                String curUrl = apkUrl + (apkUrl.contains("?") ? "&t=" : "?t=") + System.currentTimeMillis();
                                int code = 0;
                                for (int hop = 0; hop < 7; hop++) {
                                    URL u = new URL(curUrl);
                                    conn = (HttpURLConnection) u.openConnection();
                                    conn.setInstanceFollowRedirects(false);
                                    conn.setConnectTimeout(20000);
                                    conn.setReadTimeout(60000);
                                    conn.setRequestProperty("User-Agent", "KavyaChaupal-Android-Updater/1.0.0");
                                    conn.setRequestProperty("Cache-Control", "no-cache");
                                    code = conn.getResponseCode();
                                    if (code == 301 || code == 302 || code == 303 || code == 307 || code == 308) {
                                        String loc = conn.getHeaderField("Location");
                                        conn.disconnect(); conn = null;
                                        if (loc == null || loc.length() == 0) throw new Exception("Redirect location missing");
                                        curUrl = new URL(u, loc).toString();
                                        if (!kcIsAllowedUpdateUrl(curUrl)) throw new Exception("untrusted_redirect_host");
                                        continue;
                                    }
                                    break;
                                }
                                if (code < 200 || code >= 300) throw new Exception("HTTP " + code);
                                long totalLen = (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) ? conn.getContentLengthLong() : (long) conn.getContentLength();
                                File updDir = new File(getCacheDir(), "kc_apk_updates");
                                if (!updDir.exists()) updDir.mkdirs();
                                tmpApk = new File(updDir, "KavyaChaupal-update.apk.tmp");
                                File finalApk = new File(updDir, "KavyaChaupal-update.apk");
                                is = conn.getInputStream();
                                fos = new FileOutputStream(tmpApk);
                                byte[] buf = new byte[32768];
                                long done = 0;
                                int r;
                                int lastPct = 2;
                                long lastUiTs = 0;
                                while ((r = is.read(buf)) != -1) {
                                    fos.write(buf, 0, r);
                                    done += r;
                                    long nowTs = System.currentTimeMillis();
                                    if (totalLen > 0) {
                                        int pct = (int) Math.min(98, Math.max(3, (done * 98L) / totalLen));
                                        if (pct >= lastPct + 2 || (nowTs - lastUiTs) > 350L) {
                                            lastPct = pct;
                                            lastUiTs = nowTs;
                                            String mbTxt = String.format("%.1f / %.1f MB", done / 1048576.0, totalLen / 1048576.0);
                                            kcEmitApkProgress("downloading", pct, "डाउनलोड हो रहा है: " + pct + "% (" + mbTxt + ")");
                                        }
                                    } else if ((nowTs - lastUiTs) > 450L) {
                                        lastUiTs = nowTs;
                                        String mbTxt = String.format("%.1f MB", done / 1048576.0);
                                        kcEmitApkProgress("downloading", 50, "डाउनलोड हो रहा है: " + mbTxt);
                                    }
                                }
                                fos.flush();
                                fos.close(); fos = null;
                                is.close(); is = null;
                                if (done < 1500000L) throw new Exception("APK फ़ाइल अधूरी है (" + done + " bytes)");
                                fisCheck = new java.io.FileInputStream(tmpApk);
                                byte[] hdr = new byte[4];
                                int hr = fisCheck.read(hdr);
                                fisCheck.close(); fisCheck = null;
                                if (hr < 4 || hdr[0] != 0x50 || hdr[1] != 0x4B) throw new Exception("अमान्य APK पैकेज");
                                if (finalApk.exists()) finalApk.delete();
                                if (!tmpApk.renameTo(finalApk)) throw new Exception("फ़ाइल सुरक्षित करने में त्रुटि");
                                renamedOk = true;
                                kcEmitApkProgress("verifying", 99, "पैकेज सत्यापित ✓ — इंस्टॉलर खुल रहा है…");
                                kcLaunchApkInstaller(finalApk);
                            } catch (final Throwable ex) {
                                kcEmitApkProgress("error", 0, (ex.getMessage() != null ? ex.getMessage() : "डाउनलोड विफल"));
                            } finally {
                                if (fisCheck != null) { try { fisCheck.close(); } catch (Throwable ignored) {} }
                                if (fos != null) { try { fos.close(); } catch (Throwable ignored) {} }
                                if (is != null) { try { is.close(); } catch (Throwable ignored) {} }
                                if (!renamedOk && tmpApk != null && tmpApk.exists()) { try { tmpApk.delete(); } catch (Throwable ignored) {} }
                                kcApkDownloading = false;
                                if (conn != null) { try { conn.disconnect(); } catch (Throwable ignored) {} }
                            }
                        }
                    }).start();
                    return "STARTED";
                } catch (Throwable ex) {
                    kcApkDownloading = false;
                    return "ERR:" + ex.getMessage();
                }
            }

            @JavascriptInterface
            public String installUpdateFromUrl(final String downloadUrl, final String epochStr, final String verStr) {
                try {
                    final long newEp = Long.parseLong(epochStr);
                    if (!kcIsAllowedUpdateUrl(downloadUrl)) return "ERR:bad_url";
                    if (kcOtaDownloading) return "BUSY";
                    kcOtaDownloading = true;
                    new Thread(new Runnable() {
                        @Override
                        public void run() {
                            HttpURLConnection conn = null;
                            InputStream is = null;
                            FileOutputStream fos = null;
                            File tmpFile = null;
                            boolean renamedOk = false;
                            try {
                                String curOtaUrl = downloadUrl;
                                int code = 0;
                                for (int hop = 0; hop < 7; hop++) {
                                    URL u = new URL(curOtaUrl);
                                    conn = (HttpURLConnection) u.openConnection();
                                    conn.setInstanceFollowRedirects(false);
                                    conn.setConnectTimeout(15000);
                                    conn.setReadTimeout(30000);
                                    conn.setRequestProperty("Cache-Control", "no-cache");
                                    code = conn.getResponseCode();
                                    if (code == 301 || code == 302 || code == 303 || code == 307 || code == 308) {
                                        String loc = conn.getHeaderField("Location");
                                        conn.disconnect(); conn = null;
                                        if (loc == null || loc.length() == 0) throw new Exception("redirect_missing");
                                        curOtaUrl = new URL(u, loc).toString();
                                        if (!kcIsAllowedUpdateUrl(curOtaUrl)) throw new Exception("untrusted_redirect_host");
                                        continue;
                                    }
                                    break;
                                }
                                if (code < 200 || code >= 300) throw new Exception("HTTP " + code);
                                is = conn.getInputStream();
                                ByteArrayOutputStream baos = new ByteArrayOutputStream();
                                byte[] buf = new byte[16384];
                                int r;
                                while ((r = is.read(buf)) != -1) { if (baos.size() + r > 15 * 1024 * 1024) throw new Exception("ota_too_large"); baos.write(buf, 0, r); }
                                is.close(); is = null;
                                byte[] htmlBytes = baos.toByteArray();
                                if (htmlBytes.length < 300000) throw new Exception("file_too_small");
                                String headCheck = new String(htmlBytes, 0, Math.min(htmlBytes.length, 4096), "UTF-8");
                                int tailStart = Math.max(0, htmlBytes.length - 4096);
                                String tailCheck = new String(htmlBytes, tailStart, htmlBytes.length - tailStart, "UTF-8");
                                if (!headCheck.contains("<!DOCTYPE html>") || !headCheck.contains("KC_BUILD_EPOCH") || !tailCheck.toLowerCase().contains("</html>")) throw new Exception("invalid_or_truncated_html");
                                final File liveDir = new File(getFilesDir(), "kc_live_www");
                                if (!liveDir.exists()) liveDir.mkdirs();
                                tmpFile = new File(liveDir, "index.html.tmp");
                                File finalFile = new File(liveDir, "index.html");
                                fos = new FileOutputStream(tmpFile);
                                fos.write(htmlBytes);
                                fos.flush();
                                fos.close(); fos = null;
                                if (finalFile.exists()) finalFile.delete();
                                if (!tmpFile.renameTo(finalFile)) throw new Exception("rename_failed");
                                renamedOk = true;
                                String[] staticAssets = new String[]{"manifest.json", "icon-512.png", "vendor/firebase-app-compat.js", "vendor/firebase-firestore-compat.js", "vendor/firebase-auth-compat.js", "vendor/firebase-storage-compat.js", "vendor/firebase-messaging-compat.js", "vendor/pdf.min.js", "vendor/pdf.worker.min.js", "vendor/lame.min.js"};
                                for (String assetName : staticAssets) {
                                    File dstAsset = new File(liveDir, assetName);
                                    if (dstAsset.getParentFile() != null && !dstAsset.getParentFile().exists()) dstAsset.getParentFile().mkdirs();
                                    if (!dstAsset.exists() || dstAsset.length() == 0) {
                                        InputStream ais = null; FileOutputStream aos = null;
                                        try {
                                            ais = getAssets().open("public/" + assetName);
                                            aos = new FileOutputStream(dstAsset);
                                            byte[] ab = new byte[8192]; int ar;
                                            while ((ar = ais.read(ab)) != -1) aos.write(ab, 0, ar);
                                            aos.flush();
                                        } catch (Throwable ignoredAsset) {} finally {
                                            if (aos != null) { try { aos.close(); } catch (Throwable ignored2) {} }
                                            if (ais != null) { try { ais.close(); } catch (Throwable ignored2) {} }
                                        }
                                    }
                                }
                                SharedPreferences sp = getSharedPreferences("kc_live_updater", MODE_PRIVATE);
                                sp.edit().putLong("live_epoch", newEp).putString("live_ver", verStr != null ? verStr : "").apply();
                                kcLivePathApplied = true;
                                runOnUiThread(new Runnable() {
                                    @Override
                                    public void run() {
                                        try {
                                            getBridge().setServerBasePath(liveDir.getAbsolutePath());
                                        } catch (Throwable ignored) {}
                                    }
                                });
                            } catch (final Throwable ex) {
                                runOnUiThread(new Runnable() {
                                    @Override
                                    public void run() {
                                        try {
                                            String em = (ex.getMessage() != null ? ex.getMessage() : "error").replace("\\", "\\\\").replace("'", "\\'").replace("\r", " ").replace("\n", " ");
                                            getBridge().getWebView().evaluateJavascript("if(window.__kcOnNativeUpdateStatus)window.__kcOnNativeUpdateStatus('error','" + em + "');", null);
                                        } catch (Throwable ignored) {}
                                    }
                                });
                            } finally {
                                if (fos != null) { try { fos.close(); } catch (Throwable ignored) {} }
                                if (is != null) { try { is.close(); } catch (Throwable ignored) {} }
                                if (!renamedOk && tmpFile != null && tmpFile.exists()) { try { tmpFile.delete(); } catch (Throwable ignored) {} }
                                kcOtaDownloading = false;
                                if (conn != null) { try { conn.disconnect(); } catch (Throwable ignored) {} }
                            }
                        }
                    }).start();
                    return "STARTED";
                } catch (Throwable ex) {
                    kcOtaDownloading = false;
                    return "ERR:" + ex.getMessage();
                }
            }

            @JavascriptInterface
            public void applyStagedLiveNow() {
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        try {
                            File liveDir = new File(getFilesDir(), "kc_live_www");
                            File liveIdx = new File(liveDir, "index.html");
                            if (kcIsLiveHtmlValid(liveIdx)) {
                                kcLivePathApplied = true;
                                getBridge().setServerBasePath(liveDir.getAbsolutePath());
                            }
                        } catch (Throwable ignored) {}
                    }
                });
            }

            @JavascriptInterface
            public String stageUpdateSilently(final String downloadUrl, final String epochStr, final String verStr) {
                try {
                    final long newEp = Long.parseLong(epochStr);
                    if (!kcIsAllowedUpdateUrl(downloadUrl)) return "ERR:bad_url";
                    if (kcOtaDownloading) return "BUSY";
                    kcOtaDownloading = true;
                    new Thread(new Runnable() {
                        @Override
                        public void run() {
                            HttpURLConnection conn = null;
                            InputStream is = null;
                            FileOutputStream fos = null;
                            File tmpFile = null;
                            boolean renamedOk = false;
                            try {
                                String curOtaUrl = downloadUrl;
                                int code = 0;
                                for (int hop = 0; hop < 7; hop++) {
                                    URL u = new URL(curOtaUrl);
                                    conn = (HttpURLConnection) u.openConnection();
                                    conn.setInstanceFollowRedirects(false);
                                    conn.setConnectTimeout(15000);
                                    conn.setReadTimeout(35000);
                                    conn.setRequestProperty("Cache-Control", "no-cache");
                                    conn.setRequestProperty("User-Agent", "KavyaChaupal-Android-OTA/1.0.0");
                                    code = conn.getResponseCode();
                                    if (code == 301 || code == 302 || code == 303 || code == 307 || code == 308) {
                                        String loc = conn.getHeaderField("Location");
                                        conn.disconnect(); conn = null;
                                        if (loc == null || loc.length() == 0) throw new Exception("redirect_missing");
                                        curOtaUrl = new URL(u, loc).toString();
                                        if (!kcIsAllowedUpdateUrl(curOtaUrl)) throw new Exception("untrusted_redirect_host");
                                        continue;
                                    }
                                    break;
                                }
                                if (code < 200 || code >= 300) throw new Exception("HTTP " + code);
                                is = conn.getInputStream();
                                java.io.ByteArrayOutputStream baos = new java.io.ByteArrayOutputStream();
                                byte[] buf = new byte[16384];
                                int n;
                                while ((n = is.read(buf)) != -1) { if (baos.size() + n > 15 * 1024 * 1024) throw new Exception("ota_too_large"); baos.write(buf, 0, n); }
                                byte[] htmlBytes = baos.toByteArray();
                                if (htmlBytes.length < 300000) throw new Exception("file_too_small");
                                String headCheck = new String(htmlBytes, 0, Math.min(htmlBytes.length, 4096), "UTF-8");
                                int tailStart = Math.max(0, htmlBytes.length - 4096);
                                String tailCheck = new String(htmlBytes, tailStart, htmlBytes.length - tailStart, "UTF-8");
                                if (!headCheck.contains("<!DOCTYPE html>") || !headCheck.contains("KC_BUILD_EPOCH") || !tailCheck.toLowerCase().contains("</html>")) throw new Exception("invalid_or_truncated_html");
                                File liveDir = new File(getFilesDir(), "kc_live_www");
                                if (!liveDir.exists()) liveDir.mkdirs();
                                tmpFile = new File(liveDir, "index.html.tmp");
                                File finalFile = new File(liveDir, "index.html");
                                fos = new FileOutputStream(tmpFile);
                                fos.write(htmlBytes);
                                fos.flush();
                                fos.close(); fos = null;
                                if (finalFile.exists()) finalFile.delete();
                                if (!tmpFile.renameTo(finalFile)) throw new Exception("rename_failed");
                                renamedOk = true;
                                String[] staticAssets = new String[]{"manifest.json", "icon-512.png", "vendor/firebase-app-compat.js", "vendor/firebase-firestore-compat.js", "vendor/firebase-auth-compat.js", "vendor/firebase-storage-compat.js", "vendor/firebase-messaging-compat.js", "vendor/pdf.min.js", "vendor/pdf.worker.min.js", "vendor/lame.min.js"};
                                for (String assetName : staticAssets) {
                                    File dstAsset = new File(liveDir, assetName);
                                    if (dstAsset.getParentFile() != null && !dstAsset.getParentFile().exists()) dstAsset.getParentFile().mkdirs();
                                    if (!dstAsset.exists() || dstAsset.length() == 0) {
                                        InputStream ais = null; FileOutputStream aos = null;
                                        try {
                                            ais = getAssets().open("public/" + assetName);
                                            aos = new FileOutputStream(dstAsset);
                                            byte[] ab = new byte[8192]; int ar;
                                            while ((ar = ais.read(ab)) != -1) aos.write(ab, 0, ar);
                                            aos.flush();
                                        } catch (Throwable ignoredAsset) {} finally {
                                            if (aos != null) { try { aos.close(); } catch (Throwable ignored2) {} }
                                            if (ais != null) { try { ais.close(); } catch (Throwable ignored2) {} }
                                        }
                                    }
                                }
                                SharedPreferences sp = getSharedPreferences("kc_live_updater", MODE_PRIVATE);
                                sp.edit().putLong("live_epoch", newEp).putString("live_ver", verStr != null ? verStr : "").apply();
                                final String safeV = (verStr != null ? verStr : "").replace("'", "");
                                runOnUiThread(new Runnable() {
                                    @Override
                                    public void run() {
                                        try {
                                            getBridge().getWebView().evaluateJavascript("if(window.__kcOnNativeOtaStaged)window.__kcOnNativeOtaStaged('" + safeV + "','" + newEp + "');", null);
                                        } catch (Throwable ignored) {}
                                    }
                                });
                            } catch (Throwable ignoredSilent) {
                            } finally {
                                if (fos != null) { try { fos.close(); } catch (Throwable ignored) {} }
                                if (is != null) { try { is.close(); } catch (Throwable ignored) {} }
                                if (!renamedOk && tmpFile != null && tmpFile.exists()) { try { tmpFile.delete(); } catch (Throwable ignored) {} }
                                kcOtaDownloading = false;
                                if (conn != null) { try { conn.disconnect(); } catch (Throwable ignored) {} }
                            }
                        }
                    }).start();
                    return "STARTED";
                } catch (Throwable ex) {
                    kcOtaDownloading = false;
                    return "ERR:" + ex.getMessage();
                }
            }
        }, "KCAppUpdater");
    }

    @Override
    protected void kcOnResumeExtra() {
        try {
            if (kcPendingInstallApkFile != null && kcPendingInstallApkFile.exists()) {
                if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O || getPackageManager().canRequestPackageInstalls()) {
                    File readyApk = kcPendingInstallApkFile;
                    kcPendingInstallApkFile = null;
                    kcLaunchApkInstaller(readyApk);
                }
            }
        } catch (Throwable ignored) {}
    }

    @Override
    protected void kcOnStartExtra() {
        if (getBridge() != null && getBridge().getWebView() != null && !kcLivePathApplied) {
            kcLivePathApplied = true;
            try {
                SharedPreferences spBoot = getSharedPreferences("kc_live_updater", MODE_PRIVATE);
                long savedEp = spBoot.getLong("live_epoch", 0L);
                File liveDirBoot = new File(getFilesDir(), "kc_live_www");
                File liveIdx = new File(liveDirBoot, "index.html");
                if (savedEp > KC_APK_BUILD_EPOCH && kcIsLiveHtmlValid(liveIdx)) {
                    getBridge().setServerBasePath(liveDirBoot.getAbsolutePath());
                } else if (savedEp > 0L) {
                    if (liveIdx.exists()) liveIdx.delete();
                    spBoot.edit().clear().apply();
                }
            } catch (Throwable ignored) {}
        }
    }

    // [v197 UPDATE REDIRECT HOST ALLOWLIST]: Enforce https:// + trusted GitHub/Workers hosts on initial URL AND every redirect hop!
    private static boolean kcIsAllowedUpdateUrl(String rawUrl) {
        if (rawUrl == null || !rawUrl.startsWith("https://")) return false;
        try {
            URL u = new URL(rawUrl);
            if (!"https".equalsIgnoreCase(u.getProtocol())) return false;
            String h = u.getHost() != null ? u.getHost().toLowerCase() : "";
            return "github.com".equals(h) || h.endsWith(".github.com") || "objects.githubusercontent.com".equals(h) || "release-assets.githubusercontent.com".equals(h) || "raw.githubusercontent.com".equals(h) || h.endsWith(".workers.dev");
        } catch (Throwable ignored) { return false; }
    }

    private void kcEmitApkProgress(final String status, final int pct, final String msg) {
        try {
            if (getBridge() == null || getBridge().getWebView() == null) return;
            final String safeSt = (status != null ? status : "").replace("'", "");
            final String safeMsg = (msg != null ? msg : "").replace("\\", "\\\\").replace("'", "\\'").replace("\r", " ").replace("\n", " ");
            final String js = "if(window.__kcOnNativeApkProgress){window.__kcOnNativeApkProgress('" + safeSt + "'," + pct + ",'" + safeMsg + "');}";
            runOnUiThread(() -> {
                try { getBridge().getWebView().evaluateJavascript(js, null); } catch (Throwable ignored) {}
            });
        } catch (Throwable ignored) {}
    }

    private void kcLaunchApkInstaller(final File apkFile) {
        if (apkFile == null || !apkFile.exists()) return;
        runOnUiThread(() -> {
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !getPackageManager().canRequestPackageInstalls()) {
                    kcPendingInstallApkFile = apkFile;
                    kcEmitApkProgress("need_perm", 100, "एक बार 'Allow from this source' अनुमति चालू करें, वापस आते ही इंस्टॉल शुरू होगा।");
                    Intent permIntent = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName()));
                    startActivity(permIntent);
                    return;
                }
                kcPendingInstallApkFile = null;
                kcEmitApkProgress("installing", 100, "अपडेट तैयार है — कृपया 'Update / इंस्टॉल करें' दबाएँ");
                Uri apkUri;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                    apkUri = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".fileprovider", apkFile);
                } else {
                    apkUri = Uri.fromFile(apkFile);
                }
                Intent installIntent = new Intent(Intent.ACTION_VIEW);
                installIntent.setDataAndType(apkUri, "application/vnd.android.package-archive");
                installIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                startActivity(installIntent);
            } catch (Throwable ex) {
                kcEmitApkProgress("error", 0, "इंस्टॉलर खोलने में त्रुटि: " + ex.getMessage());
            }
        });
    }

    private boolean kcIsLiveHtmlValid(File f) {
        if (f == null || !f.exists()) return false;
        long len = f.length();
        if (len < 300000L) return false;
        java.io.RandomAccessFile raf = null;
        try {
            raf = new java.io.RandomAccessFile(f, "r");
            int headLen = (int) Math.min(4096L, len);
            byte[] headBuf = new byte[headLen];
            raf.seek(0L);
            raf.readFully(headBuf);
            String head = new String(headBuf, "UTF-8");
            if (!head.contains("<!DOCTYPE html>") || !head.contains("KC_BUILD_EPOCH")) return false;
            int tailLen = (int) Math.min(4096L, len);
            byte[] tailBuf = new byte[tailLen];
            raf.seek(Math.max(0L, len - tailLen));
            raf.readFully(tailBuf);
            String tail = new String(tailBuf, "UTF-8").toLowerCase();
            return tail.contains("</html>");
        } catch (Throwable ex) {
            return false;
        } finally {
            if (raf != null) { try { raf.close(); } catch (Throwable ignored) {} }
        }
    }
}
