package com.kavyachaupal.app;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioDeviceInfo;
import android.media.AudioFormat;
import android.media.AudioManager;
import android.media.AudioTrack;
import android.os.Build;
import android.media.MediaCodec;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.ByteBuffer;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicBoolean;

public class KavyaBroadcastAudioMixer {

    private static final int TARGET_SR = 44100;
    private static final int RING_CAPACITY = 44100 * 4; // 4 seconds of 44.1kHz mono shorts

    private final Context appCtx;
    // [v192 THREAD-SAFE RING & ZERO-GC MONBUF]: Guard ring pointers with ringLock & reuse monBuf across audio frames!
    private final Object ringLock = new Object();
    private final short[] ring = new short[RING_CAPACITY];
    private int ringRead = 0;
    private int ringWrite = 0;
    private short[] reusableMonBuf = new short[2048];

    private final AtomicBoolean active = new AtomicBoolean(false);
    private volatile int decodeEpoch = 0;
    // [v284 STUDIO REBALANCED AUDIO MIXER]: 0.34f default music, 0.58f velvet ducking, 3 noise presets, voice-gated makeup, instant precache & audible preview!
    private volatile float musicVolume = 0.34f;
    private volatile boolean autoDuck = true;
    private volatile int audioPreset = 0; // 0=Indoor, 1=Outdoor (155Hz wind-cut), 2=Mehfil
    private final AtomicBoolean recordingActive = new AtomicBoolean(false);
    private final AtomicBoolean previewPaused = new AtomicBoolean(false);
    private final AtomicBoolean mixerReleased = new AtomicBoolean(false);
    private final ConcurrentHashMap<String, Object> dlLocks = new ConcurrentHashMap<>();
    private volatile float duckFactor = 1.0f;
    private volatile String activeTrackId = "";
    private volatile String activeTrackName = "";
    private volatile Thread decodeThread = null;
    private volatile Thread previewThread = null;
    private final Object monitorLock = new Object();
    private volatile AudioTrack monitorTrack = null;
    private volatile boolean headsetMonitorConnected = false;
    private volatile boolean prevMonitorActive = false;
    private volatile long lastHeadsetProbeMs = 0L;

    // [v210 STUDIO BROADCAST 44.1kHz REAL-TIME DSP ENGINE — ZERO GC ALLOCATIONS]:
    // Stage 1: 2nd-order Butterworth HPF @ 110Hz (Indoor/Mehfil: -27.8dB @ 50Hz) + 155Hz Wind-Cut HPF (Outdoor: -39.4dB @ 50Hz, -16.6dB @ 100Hz, 0dB @ 1kHz)
    private static final float HPF_B0 =  0.9889791f, HPF_B1 = -1.9779581f, HPF_B2 =  0.9889791f, HPF_A1 = -1.9778366f, HPF_A2 = 0.9780796f;
    private static final float HPFW_B0 = 0.9845057f, HPFW_B1 = -1.9690114f, HPFW_B2 = 0.9845057f, HPFW_A1 = -1.9687713f, HPFW_A2 = 0.9692515f;
    // Stage 2: 2nd-order Butterworth LPF @ 9.5kHz (Q=0.7071) -> strips high-freq mic hiss/static (-17.4dB @ 16kHz)
    private static final float LPF_B0 =  0.2320128f, LPF_B1 =  0.4640256f, LPF_B2 =  0.2320128f, LPF_A1 = -0.2550389f, LPF_A2 = 0.1830902f;
    // Stage 3: Vocal Presence Peak EQ (+2.2dB @ 2.8kHz, Q=1.0) -> crisp Hindi poetry articulation
    private static final float VPK_B0 =  1.0421170f, VPK_B1 = -1.5736733f, VPK_B2 =  0.6656572f, VPK_A1 = -1.5736733f, VPK_A2 = 0.7077742f;
    // Stage 4: Music Vocal-Pocket Dip EQ (-4.5dB @ 2.4kHz, Q=0.9) -> carves clean vocal pocket so music NEVER clashes with voice!
    private static final float MPK_B0 =  0.9213812f, MPK_B1 = -1.5178474f, MPK_B2 =  0.6897419f, MPK_A1 = -1.5178474f, MPK_A2 = 0.6111230f;

    // Biquad Transposed Direct Form II states (audio thread only — 4th-order cascaded 110Hz HPF = -27.8dB @ 50Hz fan hum!)
    private float hpf1Z1 = 0f, hpf1Z2 = 0f;
    private float hpf2Z1 = 0f, hpf2Z2 = 0f;
    private float lpfZ1 = 0f, lpfZ2 = 0f;
    private float vpkZ1 = 0f, vpkZ2 = 0f;
    private float mpkZ1 = 0f, mpkZ2 = 0f;
    // Minimum-Statistics Sliding-Window Noise-Floor Tracker (NEVER freezes below ceiling fan!) + Hysteresis Gate + Post-Gate Compressor
    private float adaptiveNoiseFloor = 0.020f;
    private float minStatCur = 1.0f;
    private float minStatPrev = 1.0f;
    private long minStatWinStartMs = 0L;
    private volatile int noiseCalibFrames = 0;
    private boolean gateSpeechOpen = false;
    private long lastVoiceSpeechMs = 0L;
    private float gateGainSmooth = 0.055f;
    private float compEnv = 0f;
    private float[] reusableFilteredVoice = new float[2048];

    private boolean probeHeadsetConnected(long nowMs) {
        if ((nowMs - lastHeadsetProbeMs) < 1200L) return headsetMonitorConnected;
        lastHeadsetProbeMs = nowMs;
        boolean found = false;
        try {
            AudioManager am = (AudioManager) appCtx.getSystemService(Context.AUDIO_SERVICE);
            if (am != null) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    AudioDeviceInfo[] outs = am.getDevices(AudioManager.GET_DEVICES_OUTPUTS);
                    if (outs != null) {
                        for (AudioDeviceInfo dev : outs) {
                            int t = dev.getType();
                            if (t == AudioDeviceInfo.TYPE_WIRED_HEADSET
                                || t == AudioDeviceInfo.TYPE_WIRED_HEADPHONES
                                || t == AudioDeviceInfo.TYPE_BLUETOOTH_A2DP
                                || t == AudioDeviceInfo.TYPE_BLUETOOTH_SCO
                                || t == AudioDeviceInfo.TYPE_USB_HEADSET
                                || (Build.VERSION.SDK_INT >= 31 && t == AudioDeviceInfo.TYPE_BLE_HEADSET)) {
                                found = true;
                                break;
                            }
                        }
                    }
                } else {
                    @SuppressWarnings("deprecation")
                    boolean legacy = am.isWiredHeadsetOn() || am.isBluetoothA2dpOn() || am.isBluetoothScoOn();
                    found = legacy;
                }
            }
        } catch (Throwable ignored) {}
        headsetMonitorConnected = found;
        return found;
    }

    public boolean isHeadsetMonitorActive() {
        return probeHeadsetConnected(System.currentTimeMillis());
    }

    public interface MusicStatusCb {
        void onMusicState(String trackId, String trackName, boolean playing, String msgHi);
    }

    private final MusicStatusCb statusCb;

    public KavyaBroadcastAudioMixer(Context ctx, MusicStatusCb cb) {
        this.appCtx = ctx.getApplicationContext();
        this.statusCb = cb;
    }

    public String getActiveTrackId() { return active.get() ? activeTrackId : ""; }
    public String getActiveTrackName() { return active.get() ? activeTrackName : ""; }
    public float getMusicVolume() { return musicVolume; }
    public boolean isAutoDuck() { return autoDuck; }
    public int getAudioPreset() { return audioPreset; }

    public void setAudioPreset(int preset) {
        audioPreset = Math.max(0, Math.min(2, preset));
        float cap = (audioPreset == 1) ? 0.068f : ((audioPreset == 2) ? 0.045f : 0.048f);
        if (adaptiveNoiseFloor > cap) adaptiveNoiseFloor = cap;
    }

    // [v289 ZERO-BACKGROUND-SPEAKER-LEAK] + [v292 ZERO-BLIP CAS]: Only interrupts/restarts previewThread on actual pause<->resume transition!
    public synchronized void setPreviewPaused(boolean paused) {
        if (mixerReleased.get() || recordingActive.get()) return;
        if (paused) {
            if (!previewPaused.compareAndSet(false, true)) return;
            Thread pt = previewThread;
            previewThread = null;
            if (pt != null) { try { pt.interrupt(); } catch (Throwable ignored) {} }
            synchronized (monitorLock) {
                if (monitorTrack != null) { try { monitorTrack.pause(); monitorTrack.flush(); } catch (Throwable ignored) {} }
            }
        } else {
            if (!previewPaused.compareAndSet(true, false)) return;
            if (active.get() && !activeTrackId.isEmpty()) {
                startPreviewMonitorLoop(decodeEpoch);
            }
        }
    }

    public void setRecordingActive(boolean on) {
        if (on) previewPaused.set(false);
        recordingActive.set(on);
        if (on) {
            Thread pt = previewThread;
            previewThread = null;
            if (pt != null) { try { pt.interrupt(); } catch (Throwable ignored) {} }
            if (!probeHeadsetConnected(System.currentTimeMillis())) {
                synchronized (monitorLock) {
                    if (monitorTrack != null) { try { monitorTrack.pause(); monitorTrack.flush(); } catch (Throwable ignored) {} }
                }
            }
            if (active.get() && !activeTrackName.isEmpty()) {
                boolean hsNow = probeHeadsetConnected(System.currentTimeMillis());
                notifyCb(activeTrackId, activeTrackName, true, (hsNow ? "🎵 🎧 चालू: " : "🎵 रिकॉर्डिंग में जुड़ रहा है: ") + activeTrackName);
            }
        }
    }

    public void precacheTracksInBackground(final java.util.List<String[]> tracks, final int maxCount) {
        precacheTracksInBackground(tracks, maxCount, null, null);
    }

    // [v287 PRIORITY PRECACHE]: Downloads user's selected track FIRST (zero bandwidth contention on slow networks!)
    public void precacheTracksInBackground(final java.util.List<String[]> tracks, final int maxCount, final String priorityId, final String priorityUrl) {
        final java.util.List<String[]> copy = new java.util.ArrayList<>();
        if (priorityUrl != null && priorityUrl.startsWith("http")) {
            copy.add(new String[]{ (priorityId != null ? priorityId : "init"), "init", priorityUrl.trim() });
        } else if (tracks != null && !tracks.isEmpty()) {
            for (int i = 0; i < Math.min(maxCount, tracks.size()); i++) {
                String[] t = tracks.get(i);
                if (t != null && t.length >= 3 && t[2] != null && t[2].startsWith("http")) copy.add(t);
            }
        }
        if (copy.isEmpty()) return;
        Thread pc = new Thread(() -> {
            for (String[] tr : copy) {
                if (mixerReleased.get()) break;
                try { downloadOrGetCached(tr[0], tr[2].trim(), -1); } catch (Throwable ignored) {}
            }
        }, "KavyaMusicPrecache");
        pc.setDaemon(true);
        pc.start();
    }

    public void setMusicVolume(float v) {
        musicVolume = Math.max(0.05f, Math.min(0.80f, v));
    }

    public void setAutoDuck(boolean enabled) {
        autoDuck = enabled;
    }

    public synchronized void startTrack(final String id, final String name, final String url) {
        if (mixerReleased.get()) return;
        if (url == null || url.trim().isEmpty()) {
            stopMusic();
            return;
        }
        final int myEpoch = ++decodeEpoch;
        Thread prevDt = decodeThread;
        decodeThread = null;
        if (prevDt != null) { try { prevDt.interrupt(); } catch (Throwable ignoredInt) {} }
        Thread prevPt = previewThread;
        previewThread = null;
        if (prevPt != null) { try { prevPt.interrupt(); } catch (Throwable ignoredPt) {} }
        active.set(true);
        final String reqId = id != null ? id : "";
        final String reqName = name != null ? name : "काव्य धुन";
        final String reqUrl = url.trim();
        activeTrackId = reqId;
        activeTrackName = reqName;
        synchronized (ringLock) { ringRead = 0; ringWrite = 0; mpkZ1 = 0f; mpkZ2 = 0f; }
        // [v291 INSTANT TRACK-SWITCH FLUSH]: Clears previous track's buffered AudioTrack tail immediately!
        synchronized (monitorLock) {
            if (monitorTrack != null) { try { monitorTrack.pause(); monitorTrack.flush(); } catch (Throwable ignoredFl) {} }
        }
        notifyCb(reqId, reqName, true, "⏳ धुन लोड हो रही है…");

        ensureMonitorTrack();

        decodeThread = new Thread(() -> {
            try {
                // [v288 IMMUTABLE EPOCH SNAPSHOT]: Uses final reqId/reqName/reqUrl so rapid track switches NEVER mismatch cache keys!
                File cached = downloadOrGetCached(reqId, reqUrl, myEpoch);
                if (mixerReleased.get() || myEpoch != decodeEpoch || !active.get()) return;
                if (cached == null || !cached.exists() || cached.length() < 1024L) {
                    notifyCb("", "", false, "⚠️ संगीत डाउनलोड नहीं हो सका");
                    if (myEpoch == decodeEpoch) stopMusic();
                    return;
                }
                boolean hsNow = probeHeadsetConnected(System.currentTimeMillis());
                boolean recNow = recordingActive.get();
                String statusPrefix = !recNow ? "🎵 प्रीव्यू चालू: " : (hsNow ? "🎵 🎧 चालू: " : "🎵 रिकॉर्डिंग में जुड़ रहा है: ");
                notifyCb(reqId, reqName, true, statusPrefix + reqName);
                if (!recNow && !previewPaused.get()) startPreviewMonitorLoop(myEpoch);
                while (active.get() && myEpoch == decodeEpoch) {
                    boolean decodedAny = decodeFileIntoRing(cached, myEpoch);
                    if (!decodedAny) {
                        if (myEpoch == decodeEpoch && active.get()) {
                            notifyCb("", "", false, "⚠️ ऑडियो फ़ाइल डिकोड नहीं हो सकी");
                            stopMusic();
                        }
                        break;
                    }
                }
            } catch (Throwable ex) {
                if (myEpoch == decodeEpoch) {
                    notifyCb("", "", false, "⚠️ धुन प्ले त्रुटि");
                    stopMusic();
                }
            }
        }, "KavyaMusicDec-" + myEpoch);
        decodeThread.setDaemon(true);
        decodeThread.start();
    }

    public synchronized void stopMusic() {
        decodeEpoch++;
        active.set(false);
        activeTrackId = "";
        activeTrackName = "";
        synchronized (ringLock) { ringRead = 0; ringWrite = 0; mpkZ1 = 0f; mpkZ2 = 0f; }
        synchronized (monitorLock) {
            if (monitorTrack != null) {
                try { monitorTrack.pause(); monitorTrack.flush(); } catch (Throwable ignored) {}
            }
        }
        Thread dt = decodeThread;
        decodeThread = null;
        if (dt != null) dt.interrupt();
        Thread pt = previewThread;
        previewThread = null;
        if (pt != null) pt.interrupt();
        notifyCb("", "", false, "संगीत बंद");
    }

    private void startPreviewMonitorLoop(final int myEpoch) {
        Thread oldPt = previewThread;
        previewThread = null;
        if (oldPt != null) { try { oldPt.interrupt(); } catch (Throwable ignored) {} }
        Thread pt = new Thread(() -> {
            final int chunk = 1024;
            final short[] buf = new short[chunk];
            while (active.get() && !recordingActive.get() && !previewPaused.get() && myEpoch == decodeEpoch && !Thread.currentThread().isInterrupted()) {
                int avail;
                synchronized (ringLock) {
                    avail = getAvailable();
                    if (avail >= chunk) {
                        float g = Math.min(0.85f, musicVolume * 0.92f);
                        for (int i = 0; i < chunk; i++) {
                            short s = ring[ringRead];
                            ringRead = (ringRead + 1) % RING_CAPACITY;
                            buf[i] = (short) Math.max(-32767, Math.min(32767, Math.round(s * g)));
                        }
                    }
                }
                if (avail >= chunk) {
                    // [v285 ZERO-STUTTER PACED PREVIEW LOOP] + [v287 ATOMIC MONITORLOCK WRITE]: Zero speaker restart race on Start & zero write-after-release!
                    int off = 0;
                    while (off < chunk && active.get() && !recordingActive.get() && !previewPaused.get() && !mixerReleased.get()
                            && myEpoch == decodeEpoch && !Thread.currentThread().isInterrupted()) {
                        int written = -1;
                        synchronized (monitorLock) {
                            if (recordingActive.get() || previewPaused.get() || mixerReleased.get() || !active.get() || myEpoch != decodeEpoch || monitorTrack == null) {
                                break;
                            }
                            try {
                                if (monitorTrack.getPlayState() != AudioTrack.PLAYSTATE_PLAYING) monitorTrack.play();
                                written = monitorTrack.write(buf, off, chunk - off, AudioTrack.WRITE_NON_BLOCKING);
                            } catch (Throwable ignoredW) { written = -1; }
                        }
                        if (written > 0) {
                            off += written;
                        } else if (written < 0) {
                            break;
                        } else {
                            try { Thread.sleep(6L); } catch (InterruptedException ie) { break; }
                        }
                    }
                } else {
                    try { Thread.sleep(15L); } catch (InterruptedException ie) { break; }
                }
            }
        }, "KavyaMusicPreview-" + myEpoch);
        pt.setDaemon(true);
        previewThread = pt;
        pt.start();
    }

    public void release() {
        mixerReleased.set(true);
        stopMusic();
        synchronized (monitorLock) {
            AudioTrack at = monitorTrack;
            monitorTrack = null;
            if (at != null) {
                try { at.pause(); at.flush(); at.release(); } catch (Throwable ignored) {}
            }
        }
    }

    private void notifyCb(String id, String name, boolean playing, String msg) {
        if (statusCb != null) {
            try { statusCb.onMusicState(id, name, playing, msg); } catch (Throwable ignored) {}
        }
    }

    private void ensureMonitorTrack() {
        if (mixerReleased.get()) return;
        synchronized (monitorLock) {
        if (mixerReleased.get()) return;
        if (monitorTrack != null) {
            try { if (monitorTrack.getPlayState() != AudioTrack.PLAYSTATE_PLAYING) monitorTrack.play(); } catch (Throwable ignored) {}
            return;
        }
        try {
            int minB = AudioTrack.getMinBufferSize(TARGET_SR, AudioFormat.CHANNEL_OUT_MONO, AudioFormat.ENCODING_PCM_16BIT);
            if (minB <= 0) minB = 4096;
            AudioTrack at = new AudioTrack.Builder()
                .setAudioAttributes(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                    .build())
                .setAudioFormat(new AudioFormat.Builder()
                    .setSampleRate(TARGET_SR)
                    .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                    .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                    .build())
                .setBufferSizeInBytes(Math.max(minB * 2, 8192))
                .setTransferMode(AudioTrack.MODE_STREAM)
                .build();
            at.play();
            monitorTrack = at;
        } catch (Throwable ignored) {
            monitorTrack = null;
        }
        }
    }

    private File downloadOrGetCached(String id, String urlStr, int myEpoch) {
        try {
            File dir = new File(appCtx.getCacheDir(), "kc_live_music");
            if (!dir.exists()) dir.mkdirs();
            // [v206 URL-HASHED 25MB AUDIO CACHE]: Include URL hash in filename, reject text/html & cap download at 25MB!
            String urlHash = Integer.toHexString(urlStr.hashCode());
            String baseId = (id != null && !id.isEmpty()) ? id : "trk";
            String safeName = (baseId + "_" + urlHash).replaceAll("[^a-zA-Z0-9_-]", "_");
            File target = new File(dir, safeName + ".m4a");
            if (target.exists() && target.length() > 4096L) return target;
            // [v285 ZERO-RACE PER-TRACK DOWNLOAD LOCK]: Serializes precache & startTrack on same track + unique per-thread .tmp!
            Object keyLock = dlLocks.computeIfAbsent(safeName, k -> new Object());
            synchronized (keyLock) {
                if (target.exists() && target.length() > 4096L) return target;
                if (mixerReleased.get()) return null;
                File tmp = new File(dir, safeName + "_" + Thread.currentThread().getId() + ".tmp");
                HttpURLConnection conn = (HttpURLConnection) new URL(urlStr).openConnection();
                conn.setInstanceFollowRedirects(true);
                conn.setConnectTimeout(10000);
                conn.setReadTimeout(20000);
                conn.setRequestProperty("User-Agent", "KavyaChaupal-Studio/1.0.4");
                if (conn.getResponseCode() != 200) {
                    conn.disconnect();
                    return null;
                }
                String cType = conn.getContentType();
                if (cType != null && cType.toLowerCase().contains("text/html")) {
                    conn.disconnect();
                    return null;
                }
                try (InputStream in = conn.getInputStream(); FileOutputStream fos = new FileOutputStream(tmp)) {
                    byte[] buf = new byte[16384];
                    long totalBytes = 0L;
                    final long MAX_AUDIO_BYTES = 25L * 1024L * 1024L;
                    int n;
                    while ((n = in.read(buf)) > 0) {
                        if (mixerReleased.get() || (myEpoch >= 0 && (myEpoch != decodeEpoch || !active.get()))) { tmp.delete(); return null; }
                        totalBytes += n;
                        if (totalBytes > MAX_AUDIO_BYTES) { tmp.delete(); return null; }
                        fos.write(buf, 0, n);
                    }
                } finally {
                    conn.disconnect();
                }
                if (tmp.length() > 2048L) {
                    if (target.exists()) target.delete();
                    if (tmp.renameTo(target)) return target;
                }
                tmp.delete();
            }
        } catch (Throwable ignored) {}
        return null;
    }

    private boolean decodeFileIntoRing(File file, int myEpoch) {
        MediaExtractor ex = null;
        MediaCodec dec = null;
        boolean decodedAnyFrame = false;
        try {
            ex = new MediaExtractor();
            ex.setDataSource(file.getAbsolutePath());
            int audioIdx = -1;
            MediaFormat fmt = null;
            for (int i = 0; i < ex.getTrackCount(); i++) {
                MediaFormat f = ex.getTrackFormat(i);
                String mime = f.getString(MediaFormat.KEY_MIME);
                if (mime != null && mime.startsWith("audio/")) {
                    audioIdx = i;
                    fmt = f;
                    break;
                }
            }
            if (audioIdx < 0 || fmt == null) return false;
            ex.selectTrack(audioIdx);
            int srcSr = fmt.containsKey(MediaFormat.KEY_SAMPLE_RATE) ? fmt.getInteger(MediaFormat.KEY_SAMPLE_RATE) : TARGET_SR;
            int srcCh = fmt.containsKey(MediaFormat.KEY_CHANNEL_COUNT) ? fmt.getInteger(MediaFormat.KEY_CHANNEL_COUNT) : 2;
            String mime = fmt.getString(MediaFormat.KEY_MIME);

            dec = MediaCodec.createDecoderByType(mime);
            dec.configure(fmt, null, null, 0);
            dec.start();

            MediaCodec.BufferInfo bi = new MediaCodec.BufferInfo();
            boolean sawInputEos = false;
            boolean sawOutputEos = false;
            int eosEmptyLoops = 0;

            while (!sawOutputEos && active.get() && myEpoch == decodeEpoch) {
                if (!sawInputEos) {
                    int inIdx = dec.dequeueInputBuffer(8000L);
                    if (inIdx >= 0) {
                        ByteBuffer inBuf = dec.getInputBuffer(inIdx);
                        if (inBuf != null) {
                            int sz = ex.readSampleData(inBuf, 0);
                            if (sz < 0) {
                                dec.queueInputBuffer(inIdx, 0, 0, 0L, MediaCodec.BUFFER_FLAG_END_OF_STREAM);
                                sawInputEos = true;
                            } else {
                                dec.queueInputBuffer(inIdx, 0, sz, ex.getSampleTime(), 0);
                                ex.advance();
                            }
                        }
                    }
                }
                int outIdx = dec.dequeueOutputBuffer(bi, 8000L);
                if (outIdx == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                    MediaFormat of = dec.getOutputFormat();
                    if (of.containsKey(MediaFormat.KEY_SAMPLE_RATE)) srcSr = of.getInteger(MediaFormat.KEY_SAMPLE_RATE);
                    if (of.containsKey(MediaFormat.KEY_CHANNEL_COUNT)) srcCh = of.getInteger(MediaFormat.KEY_CHANNEL_COUNT);
                } else if (outIdx >= 0) {
                    if ((bi.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0) sawOutputEos = true;
                    ByteBuffer outBuf = dec.getOutputBuffer(outIdx);
                    if (outBuf != null && bi.size > 0) {
                        outBuf.position(bi.offset);
                        outBuf.limit(bi.offset + bi.size);
                        int totalShorts = bi.size / 2;
                        short[] raw = new short[totalShorts];
                        outBuf.asShortBuffer().get(raw);
                        decodedAnyFrame = true;
                        pushResampledMono(raw, srcSr, Math.max(1, srcCh), myEpoch);
                    }
                    dec.releaseOutputBuffer(outIdx, false);
                    eosEmptyLoops = 0;
                } else if (sawInputEos && ++eosEmptyLoops >= 150) {
                    break;
                }
            }
        } catch (Throwable ignored) {
        } finally {
            if (dec != null) { try { dec.stop(); dec.release(); } catch (Throwable ignored) {} }
            if (ex != null) { try { ex.release(); } catch (Throwable ignored) {} }
        }
        return decodedAnyFrame;
    }

    // [v206 BATCHED 256-SAMPLE RING WRITE]: Cuts ringLock contention from ~88,200/s down to ~170/s!
    private void pushResampledMono(short[] raw, int srcSr, int srcCh, int myEpoch) {
        int frames = raw.length / srcCh;
        if (frames <= 0) return;
        double ratio = (double) srcSr / (double) TARGET_SR;
        int outFrames = Math.max(1, (int) Math.round(frames / ratio));
        short[] batch = new short[256];
        int bCount = 0;
        for (int i = 0; i < outFrames; i++) {
            if (!active.get() || myEpoch != decodeEpoch) return;
            int srcIdx = Math.min(frames - 1, (int) (i * ratio));
            int sum = 0;
            for (int c = 0; c < srcCh; c++) sum += raw[srcIdx * srcCh + c];
            batch[bCount++] = (short) (sum / srcCh);
            if (bCount == batch.length || i == outFrames - 1) {
                while (active.get() && myEpoch == decodeEpoch && getAvailable() >= RING_CAPACITY - 2048) {
                    try { Thread.sleep(15L); } catch (InterruptedException ie) { return; }
                }
                synchronized (ringLock) {
                    if (!active.get() || myEpoch != decodeEpoch) return;
                    for (int k = 0; k < bCount; k++) {
                        ring[ringWrite] = batch[k];
                        ringWrite = (ringWrite + 1) % RING_CAPACITY;
                    }
                }
                bCount = 0;
            }
        }
    }

    private int getAvailable() {
        synchronized (ringLock) {
            int diff = ringWrite - ringRead;
            return diff >= 0 ? diff : (diff + RING_CAPACITY);
        }
    }

    /**
     * [v210 STUDIO BROADCAST AUDIO MASTERING ENGINE]
     * Voice Bus: 110Hz HPF (fan/AC kill) -> 9.5kHz LPF (hiss kill) -> +2.2dB @ 2.8kHz Presence EQ
     *         -> Adaptive Noise-Floor Tracker + Smooth -24dB Noise Gate -> Post-Gate 3:1 Broadcast Compressor
     * Music Bus: -4.5dB @ 2.4kHz Vocal-Pocket EQ -> Speech-Triggered Velvet Auto-Ducking -> Earbuds-Only Anti-Bleed Monitor
     * Master Bus: Transparent tanh Soft-Saturation Brickwall Limiter (ZERO clipping, ZERO double-music echo!)
     */
    public float mixIntoMicPcm(byte[] micPcm, int byteLen, boolean micMuted) {
        int numSamples = byteLen / 2;
        if (numSamples <= 0) return 0f;
        if (reusableFilteredVoice.length < numSamples) reusableFilteredVoice = new float[numSamples];
        float[] vBuf = reusableFilteredVoice;
        long nowMs = System.currentTimeMillis();

        // 1. Run Voice Pre-Filtering (4th-order 110Hz HPF -> 9.5kHz LPF -> +2.2dB @ 2.8kHz Presence EQ) & measure speech-band RMS
        double sqSum = 0.0;
        if (!micMuted) {
            float h1z1 = hpf1Z1, h1z2 = hpf1Z2;
            float h2z1 = hpf2Z1, h2z2 = hpf2Z2;
            float lz1 = lpfZ1, lz2 = lpfZ2;
            float vz1 = vpkZ1, vz2 = vpkZ2;
            final boolean isOutdoorWind = (audioPreset == 1);
            final float hb0 = isOutdoorWind ? HPFW_B0 : HPF_B0;
            final float hb1 = isOutdoorWind ? HPFW_B1 : HPF_B1;
            final float hb2 = isOutdoorWind ? HPFW_B2 : HPF_B2;
            final float ha1 = isOutdoorWind ? HPFW_A1 : HPF_A1;
            final float ha2 = isOutdoorWind ? HPFW_A2 : HPF_A2;
            for (int i = 0; i < numSamples; i++) {
                short rawS = (short) ((micPcm[i * 2] & 0xFF) | (micPcm[i * 2 + 1] << 8));
                float x = rawS * (1.0f / 32768.0f);
                // Stage 1a + 1b: Cascaded 4th-order Butterworth HPF (110Hz Indoor / 155Hz Outdoor wind-cut -39.4dB @ 50Hz!)
                float y0 = hb0 * x + h1z1;
                h1z1 = hb1 * x - ha1 * y0 + h1z2;
                h1z2 = hb2 * x - ha2 * y0;
                float y1 = hb0 * y0 + h2z1;
                h2z1 = hb1 * y0 - ha1 * y1 + h2z2;
                h2z2 = hb2 * y0 - ha2 * y1;
                // Stage 2: 9.5kHz LPF
                float y2 = LPF_B0 * y1 + lz1;
                lz1 = LPF_B1 * y1 - LPF_A1 * y2 + lz2;
                lz2 = LPF_B2 * y1 - LPF_A2 * y2;
                // Stage 3: +2.2dB @ 2.8kHz Vocal Presence EQ
                float y3 = VPK_B0 * y2 + vz1;
                vz1 = VPK_B1 * y2 - VPK_A1 * y3 + vz2;
                vz2 = VPK_B2 * y2 - VPK_A2 * y3;
                vBuf[i] = y3;
                sqSum += (double) y3 * (double) y3;
            }
            hpf1Z1 = h1z1; hpf1Z2 = h1z2;
            hpf2Z1 = h2z1; hpf2Z2 = h2z2;
            lpfZ1 = lz1; lpfZ2 = lz2;
            vpkZ1 = vz1; vpkZ2 = vz2;
        }
        float rms = micMuted ? 0f : (float) Math.sqrt(sqSum / numSamples);

        // 2. Minimum-Statistics Sliding-Window Noise-Floor Tracker + Hysteresis Speech Detector (converges in <0.6s under loud fan!)
        boolean voiceOpenNow = false;
        boolean speechDuckNow = false;
        if (!micMuted) {
            // [v268 VOICE-SAFE SOFT EXPANDER] + [v284 3-MODE REAL NOISE SUPPRESSION]: Track fan/wind noise up to 0.068f in Outdoor mode without cutting soft vocals!
            // [v299 CLEAN-SILENCE PRESETS]: Slightly cleaner fan/wind tracking & pause floors without clipping soft poetry lines!
            final float noiseFloorCap = (audioPreset == 1) ? 0.072f : ((audioPreset == 2) ? 0.045f : 0.052f);
            final float openMult = (audioPreset == 1) ? 1.95f : 1.75f;
            if (noiseCalibFrames < 8) {
                noiseCalibFrames++;
                adaptiveNoiseFloor = (noiseCalibFrames == 1) ? rms : (adaptiveNoiseFloor * 0.70f + rms * 0.30f);
                adaptiveNoiseFloor = Math.max(0.0020f, Math.min(noiseFloorCap, adaptiveNoiseFloor));
                if (rms < minStatCur) minStatCur = rms;
                minStatPrev = adaptiveNoiseFloor;
                minStatWinStartMs = nowMs;
            } else {
                if (rms < minStatCur) minStatCur = rms;
                if ((nowMs - minStatWinStartMs) >= 650L) {
                    float winEst = (minStatPrev < 0.9f) ? Math.min(minStatCur, minStatPrev) : minStatCur;
                    winEst = Math.max(0.0020f, Math.min(noiseFloorCap, winEst));
                    adaptiveNoiseFloor = adaptiveNoiseFloor * 0.55f + winEst * 0.45f;
                    minStatPrev = minStatCur;
                    minStatCur = 1.0f;
                    minStatWinStartMs = nowMs;
                } else if (rms < adaptiveNoiseFloor) {
                    adaptiveNoiseFloor = Math.max(0.0020f, adaptiveNoiseFloor * 0.88f + rms * 0.12f);
                }
            }
            float openThresh = Math.max(0.007f, adaptiveNoiseFloor * openMult);
            float closeThresh = openThresh * 0.70f;
            if (!gateSpeechOpen) {
                if (rms > openThresh) { gateSpeechOpen = true; lastVoiceSpeechMs = nowMs; }
            } else {
                if (rms > closeThresh) { lastVoiceSpeechMs = nowMs; }
                else if ((nowMs - lastVoiceSpeechMs) >= 340L) { gateSpeechOpen = false; }
            }
            voiceOpenNow = gateSpeechOpen || (nowMs - lastVoiceSpeechMs) < 340L;
            speechDuckNow = gateSpeechOpen || (nowMs - lastVoiceSpeechMs) < 420L;
        } else {
            gateSpeechOpen = false;
        }

        // 3. Music Bus Speech-Triggered Velvet Auto-Ducking + Earbuds-Only Anti-Bleed Monitor Check
        boolean hasMusic = active.get() && getAvailable() >= numSamples;
        if (hasMusic) {
            // [v284 BALANCED VELVET AUTO-DUCKING]: -4.7dB (0.58f) during speech (-3.9dB in Mehfil) so music stays warmly audible!
            float duckFloor = (audioPreset == 2) ? 0.64f : 0.58f;
            float targetDuck = (autoDuck && speechDuckNow) ? duckFloor : 1.0f;
            float duckCoeff = (targetDuck < duckFactor) ? 0.25f : 0.045f;
            duckFactor += (targetDuck - duckFactor) * duckCoeff;
        } else {
            duckFactor = 1.0f;
        }
        boolean sendLocalMonitor = hasMusic && probeHeadsetConnected(nowMs);
        float effMusGain = hasMusic ? (musicVolume * duckFactor) : 0f;
        float monGain = sendLocalMonitor ? Math.min(0.65f, effMusGain * 0.90f) : 0f;
        short[] monBuf = null;
        if (sendLocalMonitor) {
            if (reusableMonBuf.length < numSamples) reusableMonBuf = new short[numSamples];
            monBuf = reusableMonBuf;
        }

        // Per-sample DSP smoothing constants at 44.1kHz (Indoor -15dB, Outdoor -20dB, Mehfil -13dB pause floor + voice-gated makeup!)
        final float pauseFloor = (audioPreset == 1) ? 0.08f : ((audioPreset == 2) ? 0.18f : 0.13f);
        final float gateTarget = micMuted ? 0f : (voiceOpenNow ? 1.0f : pauseFloor);
        final float gateStep = (gateTarget > gateGainSmooth) ? 0.0045f : 0.00018f;
        final float compThresh = 0.158f; // -16 dBFS
        final float compAtk = 0.0038f;
        final float compRel = 0.00017f;
        final float vocalMakeup = 1.45f; // Applied strictly proportionally to active voice (NEVER boosts pause noise!)
        final float invRange = 1.0f / Math.max(0.05f, 1.0f - pauseFloor);

        float gSmooth = gateGainSmooth;
        float cEnv = compEnv;
        float mz1 = mpkZ1, mz2 = mpkZ2;

        synchronized (ringLock) {
            if (hasMusic && getAvailable() < numSamples) { hasMusic = false; sendLocalMonitor = false; }
            for (int i = 0; i < numSamples; i++) {
                float voiceOut = 0f;
                if (!micMuted) {
                    gSmooth += (gateTarget - gSmooth) * gateStep;
                    float gated = vBuf[i] * gSmooth;
                    float absV = Math.abs(gated);
                    cEnv += (absV - cEnv) * (absV > cEnv ? compAtk : compRel);
                    float compGain = 1.0f;
                    if (cEnv > compThresh) {
                        float over = cEnv / compThresh;
                        compGain = (float) Math.pow(over, -0.6667);
                    }
                    float voiceAct = Math.max(0f, Math.min(1f, (gSmooth - pauseFloor) * invRange));
                    float effMakeup = 1.0f + (vocalMakeup - 1.0f) * voiceAct;
                    voiceOut = gated * compGain * effMakeup;
                }
                float musOut = 0f;
                if (hasMusic) {
                    short rawM = ring[ringRead];
                    ringRead = (ringRead + 1) % RING_CAPACITY;
                    float mx = rawM * (1.0f / 32768.0f);
                    // Stage 4: -4.5dB @ 2.4kHz Vocal-Pocket EQ on background music
                    float my = MPK_B0 * mx + mz1;
                    mz1 = MPK_B1 * mx - MPK_A1 * my + mz2;
                    mz2 = MPK_B2 * mx - MPK_A2 * my;
                    musOut = my * effMusGain;
                    if (sendLocalMonitor && monBuf != null) {
                        monBuf[i] = (short) Math.max(-32767, Math.min(32767, Math.round(rawM * monGain)));
                    }
                }
                float mixF = voiceOut + musOut;
                // Master Bus Transparent tanh Soft-Saturation Brickwall Limiter (zero harsh clipping!)
                if (mixF > 0.86f) {
                    mixF = 0.86f + 0.13f * (float) Math.tanh((mixF - 0.86f) / 0.13f);
                } else if (mixF < -0.86f) {
                    mixF = -0.86f + 0.13f * (float) Math.tanh((mixF + 0.86f) / 0.13f);
                }
                int clamped = Math.max(-32767, Math.min(32767, Math.round(mixF * 32767.0f)));
                micPcm[i * 2] = (byte) (clamped & 0xFF);
                micPcm[i * 2 + 1] = (byte) ((clamped >>> 8) & 0xFF);
            }
        }

        gateGainSmooth = gSmooth;
        compEnv = cEnv;
        mpkZ1 = mz1; mpkZ2 = mz2;

        if (sendLocalMonitor && monBuf != null) {
            synchronized (monitorLock) {
                if (monitorTrack != null) {
                    try {
                        if (!prevMonitorActive && monitorTrack.getPlayState() != AudioTrack.PLAYSTATE_PLAYING) monitorTrack.play();
                        monitorTrack.write(monBuf, 0, numSamples, AudioTrack.WRITE_NON_BLOCKING);
                    } catch (Throwable ignored) {}
                }
            }
            prevMonitorActive = true;
        } else if (prevMonitorActive) {
            // [v211 INSTANT UNPLUG FLUSH]: Flush buffered monitor audio immediately when earbuds unplug mid-recording!
            prevMonitorActive = false;
            synchronized (monitorLock) {
                if (monitorTrack != null) {
                    try { monitorTrack.pause(); monitorTrack.flush(); } catch (Throwable ignored) {}
                }
            }
        }
        return Math.min(1f, rms * 5.0f);
    }
}
