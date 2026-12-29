package com.kavyachaupal.app;

/**
 * Kavya Chaupal — Google Play Store MainActivity (Zero-Duplication Subclass of BaseMainActivity)
 * Strictly 100% Play-Clean: zero APK sideloading, zero OTA dynamic code loading, official Google Play In-App Updates ONLY.
 */
public class MainActivity extends BaseMainActivity {
    private KavyaPlayUpdateHelper kcPlayUpdater;

    @Override
    protected boolean kcIsPlayStoreBuild() { return true; }

    @Override
    protected void kcRegisterExtraBridges() {
        if (kcPlayUpdater == null) kcPlayUpdater = new KavyaPlayUpdateHelper(this);
        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().addJavascriptInterface(kcPlayUpdater.createJsBridge(), "KCPlayUpdate");
        }
    }

    @Override
    protected void kcOnResumeExtra() {
        if (kcPlayUpdater != null) kcPlayUpdater.onResume();
    }

    @Override
    protected void kcOnDestroyExtra() {
        if (kcPlayUpdater != null) { kcPlayUpdater.onDestroy(); kcPlayUpdater = null; }
    }
}
