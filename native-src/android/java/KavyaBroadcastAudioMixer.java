package com.kavyachaupal.app;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioManager;
import android.media.AudioTrack;
import android.media.MediaCodec;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.ByteBuffer;
import java.util.concurrent.atomic.AtomicBoolean;

public class KavyaBroadcastAudioMixer {

    private static final int TARGET_SR = 44100;
    private static final int RING_CAPACITY = 44100 * 4; // 4 seconds of 44.1kHz mono shorts

    private final Context appCtx;
    private final short[] ring = new short[RING_CAPACITY];
    private volatile int ringRead = 0;
    private volatile int ringWrite = 0;

    private final AtomicBoolean active = new AtomicBoolean(false);
    private volatile int decodeEpoch = 0;
    private volatile float musicVolume = 0.20f;
    private volatile boolean autoDuck = true;
    private volatile float duckFactor = 1.0f;
    private volatile String activeTrackId = "";
    private volatile String activeTrackName = "";
    private volatile Thread decodeThread = null;
    private volatile AudioTrack monitorTrack = null;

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

    public void setMusicVolume(float v) {
        musicVolume = Math.max(0.03f, Math.min(0.65f, v));
    }

    public void setAutoDuck(boolean enabled) {
        autoDuck = enabled;
    }

    public synchronized void startTrack(final String id, final String name, final String url) {
        if (url == null || url.trim().isEmpty()) {
            stopMusic();
            return;
        }
        final int myEpoch = ++decodeEpoch;
        active.set(true);
        activeTrackId = id != null ? id : "";
        activeTrackName = name != null ? name : "काव्य धुन";
        ringRead = 0;
        ringWrite = 0;
        notifyCb(activeTrackId, activeTrackName, true, "⏳ धुन लोड हो रही है…");

        ensureMonitorTrack();

        decodeThread = new Thread(() -> {
            try {
                File cached = downloadOrGetCached(activeTrackId, url.trim());
                if (myEpoch != decodeEpoch || !active.get()) return;
                if (cached == null || !cached.exists() || cached.length() < 1024L) {
                    notifyCb("", "", false, "⚠️ संगीत डाउनलोड नहीं हो सका");
                    if (myEpoch == decodeEpoch) stopMusic();
                    return;
                }
                notifyCb(activeTrackId, activeTrackName, true, "🎵 चालू: " + activeTrackName);
                while (active.get() && myEpoch == decodeEpoch) {
                    decodeFileIntoRing(cached, myEpoch);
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
        ringRead = 0;
        ringWrite = 0;
        Thread dt = decodeThread;
        decodeThread = null;
        if (dt != null) dt.interrupt();
        notifyCb("", "", false, "संगीत बंद");
    }

    public void release() {
        stopMusic();
        AudioTrack at = monitorTrack;
        monitorTrack = null;
        if (at != null) {
            try { at.pause(); at.flush(); at.release(); } catch (Throwable ignored) {}
        }
    }

    private void notifyCb(String id, String name, boolean playing, String msg) {
        if (statusCb != null) {
            try { statusCb.onMusicState(id, name, playing, msg); } catch (Throwable ignored) {}
        }
    }

    private void ensureMonitorTrack() {
        if (monitorTrack != null) return;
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

    private File downloadOrGetCached(String id, String urlStr) {
        try {
            File dir = new File(appCtx.getCacheDir(), "kc_live_music");
            if (!dir.exists()) dir.mkdirs();
            String safeName = (id != null && !id.isEmpty() ? id : ("trk_" + Math.abs(urlStr.hashCode()))).replaceAll("[^a-zA-Z0-9_-]", "_");
            File target = new File(dir, safeName + ".m4a");
            if (target.exists() && target.length() > 4096L) return target;

            File tmp = new File(dir, safeName + ".tmp");
            HttpURLConnection conn = (HttpURLConnection) new URL(urlStr).openConnection();
            conn.setInstanceFollowRedirects(true);
            conn.setConnectTimeout(10000);
            conn.setReadTimeout(20000);
            conn.setRequestProperty("User-Agent", "KavyaChaupal-Studio/1.0.1");
            if (conn.getResponseCode() != 200) {
                conn.disconnect();
                return null;
            }
            try (InputStream in = conn.getInputStream(); FileOutputStream fos = new FileOutputStream(tmp)) {
                byte[] buf = new byte[16384];
                int n;
                while ((n = in.read(buf)) > 0) {
                    fos.write(buf, 0, n);
                }
            } finally {
                conn.disconnect();
            }
            if (tmp.length() > 2048L) {
                if (target.exists()) target.delete();
                tmp.renameTo(target);
                return target;
            }
            tmp.delete();
        } catch (Throwable ignored) {}
        return null;
    }

    private void decodeFileIntoRing(File file, int myEpoch) {
        MediaExtractor ex = null;
        MediaCodec dec = null;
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
            if (audioIdx < 0 || fmt == null) return;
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
                        pushResampledMono(raw, srcSr, Math.max(1, srcCh), myEpoch);
                    }
                    dec.releaseOutputBuffer(outIdx, false);
                }
            }
        } catch (Throwable ignored) {
        } finally {
            if (dec != null) { try { dec.stop(); dec.release(); } catch (Throwable ignored) {} }
            if (ex != null) { try { ex.release(); } catch (Throwable ignored) {} }
        }
    }

    private void pushResampledMono(short[] raw, int srcSr, int srcCh, int myEpoch) {
        int frames = raw.length / srcCh;
        if (frames <= 0) return;
        double ratio = (double) srcSr / (double) TARGET_SR;
        int outFrames = Math.max(1, (int) Math.round(frames / ratio));
        for (int i = 0; i < outFrames; i++) {
            if (!active.get() || myEpoch != decodeEpoch) return;
            int srcIdx = Math.min(frames - 1, (int) (i * ratio));
            int sum = 0;
            for (int c = 0; c < srcCh; c++) sum += raw[srcIdx * srcCh + c];
            short sample = (short) (sum / srcCh);
            // Wait gently if ring buffer is full (>3s buffered)
            while (active.get() && myEpoch == decodeEpoch && getAvailable() >= RING_CAPACITY - 2048) {
                try { Thread.sleep(15L); } catch (InterruptedException ie) { return; }
            }
            ring[ringWrite] = sample;
            ringWrite = (ringWrite + 1) % RING_CAPACITY;
        }
    }

    private int getAvailable() {
        int diff = ringWrite - ringRead;
        return diff >= 0 ? diff : (diff + RING_CAPACITY);
    }

    /**
     * Mixes Mic PCM (in-place little-endian 16-bit mono) with Background Music + Voice Boost + Auto-Ducking + Soft Limiter!
     * Returns normalized mic RMS level (0.0 - 1.0) for the live VU meter!
     */
    public float mixIntoMicPcm(byte[] micPcm, int byteLen, boolean micMuted) {
        int numSamples = byteLen / 2;
        if (numSamples <= 0) return 0f;

        // 1. Measure live Mic RMS for VU bar & smooth Voice Auto-Ducking
        double sqSum = 0.0;
        if (!micMuted) {
            for (int i = 0; i < numSamples; i++) {
                short m = (short) ((micPcm[i * 2] & 0xFF) | (micPcm[i * 2 + 1] << 8));
                double norm = m / 32768.0;
                sqSum += norm * norm;
            }
        }
        float rms = micMuted ? 0f : (float) Math.sqrt(sqSum / numSamples);

        boolean hasMusic = active.get() && getAvailable() >= numSamples;
        if (hasMusic) {
            float targetDuck = (autoDuck && !micMuted && rms > 0.022f) ? 0.42f : 1.0f;
            float coeff = (targetDuck < duckFactor) ? 0.25f : 0.04f; // fast attack, smooth release!
            duckFactor += (targetDuck - duckFactor) * coeff;
        } else {
            duckFactor = 1.0f;
        }

        float effMusGain = hasMusic ? (musicVolume * duckFactor) : 0f;
        float micGain = micMuted ? 0f : 1.38f; // Studio vocal presence boost (+2.8dB)
        short[] monBuf = hasMusic ? new short[numSamples] : null;

        for (int i = 0; i < numSamples; i++) {
            short micS = micMuted ? 0 : (short) ((micPcm[i * 2] & 0xFF) | (micPcm[i * 2 + 1] << 8));
            short musS = 0;
            if (hasMusic) {
                musS = ring[ringRead];
                ringRead = (ringRead + 1) % RING_CAPACITY;
                // Gentle local monitor so host hears the melody without overpowering mic AEC!
                monBuf[i] = (short) (musS * Math.min(0.32f, effMusGain * 0.72f));
            }
            float mixed = micS * micGain + musS * effMusGain;
            // Smooth broadcast soft-limiter (prevents harsh digital clipping!)
            if (mixed > 32000f) mixed = 32000f + (mixed - 32000f) * 0.15f;
            else if (mixed < -32000f) mixed = -32000f + (mixed + 32000f) * 0.15f;
            int clamped = Math.max(-32767, Math.min(32767, Math.round(mixed)));
            micPcm[i * 2] = (byte) (clamped & 0xFF);
            micPcm[i * 2 + 1] = (byte) ((clamped >>> 8) & 0xFF);
        }

        if (monBuf != null && monitorTrack != null) {
            try { monitorTrack.write(monBuf, 0, monBuf.length, AudioTrack.WRITE_NON_BLOCKING); } catch (Throwable ignored) {}
        }
        return Math.min(1f, rms * 5.0f);
    }
}
