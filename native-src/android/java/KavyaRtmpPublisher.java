package com.kavyachaupal.app;

import java.io.ByteArrayOutputStream;
import java.io.EOFException;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicLong;
import android.os.Build;
import java.util.concurrent.locks.ReentrantLock;
import javax.net.ssl.HttpsURLConnection;
import javax.net.ssl.SNIHostName;
import javax.net.ssl.SSLParameters;
import javax.net.ssl.SSLPeerUnverifiedException;
import javax.net.ssl.SSLSocket;
import javax.net.ssl.SSLSocketFactory;

public class KavyaRtmpPublisher {

    public interface StatusListener {
        void onStatus(String targetId, String state, String detailHi, long bytesSent, int kbps, long dropped);
        void onNeedKeyframe(String targetId);
    }

    public static class FlvPacket {
        public final int type; // 8=audio, 9=video
        public final long tsMs;
        public final byte[] data;
        public final boolean isKeyOrSeq;

        public FlvPacket(int type, long tsMs, byte[] data, boolean isKeyOrSeq) {
            this.type = type;
            this.tsMs = tsMs;
            this.data = data;
            this.isKeyOrSeq = isKeyOrSeq;
        }
    }

    private static class ChunkState {
        long timestamp = 0L;
        long delta = 0L;
        boolean lastWasExt = false;
        int length = 0;
        int typeId = 0;
        int streamId = 0;
        byte[] buf = null;
        int offset = 0;
    }

    private static class RtmpMsg {
        int csid;
        long timestamp;
        int typeId;
        int streamId;
        byte[] payload;
    }

    private static class ParsedUrl {
        boolean tls;
        String host;
        int port;
        String app;
        String streamKey;
        String tcUrl;
    }

    private static final int OUT_CHUNK_SIZE = 4096;
    private static final int MAX_QUEUE_SIZE = 180;
    private static final int MAX_RECONNECT_ATTEMPTS = 12;

    public final String id;
    public final String label;
    private final String rawServerUrl;
    private final String rawStreamKey;
    private volatile String effectiveStreamKey = "";
    private final int width;
    private final int height;
    private final int videoBitrateKbps;
    private final int fps;
    private final int audioBitrateKbps;
    private final int audioSampleRate;
    private final StatusListener listener;

    private final AtomicBoolean running = new AtomicBoolean(false);
    private final AtomicBoolean isLiveNow = new AtomicBoolean(false);
    private final AtomicBoolean fatalAuthError = new AtomicBoolean(false);
    private final AtomicBoolean stoppedEmitted = new AtomicBoolean(false);
    private final AtomicLong totalBytesSent = new AtomicLong(0L);
    private final AtomicLong windowBytesSent = new AtomicLong(0L);
    private final AtomicLong droppedVideoFrames = new AtomicLong(0L);
    private final LinkedBlockingQueue<FlvPacket> queue = new LinkedBlockingQueue<>(MAX_QUEUE_SIZE);
    // [v193 DEADLOCK-FREE WRITELOCK & STALLED-WRITE WATCHDOG]: ReentrantLock allows bounded 400ms tryLock in stop()!
    private final ReentrantLock writeLock = new ReentrantLock();
    private volatile long writeStartedAtMs = 0L;
    private volatile Thread writeWatchdogThread = null;

    private volatile byte[] cachedAvcSeqHeader = null;
    private volatile byte[] cachedAacSeqHeader = null;
    private volatile Socket socket = null;
    private volatile InputStream inStream = null;
    private volatile OutputStream outStream = null;
    private volatile int inChunkSize = 128;
    private volatile int windowAckSize = 2500000;
    private volatile long bytesReceivedTotal = 0L;
    private volatile long bytesReceivedLastAck = 0L;
    private volatile int publishStreamId = 1;
    private volatile int lastKbps = 0;
    private volatile String lastStatus = "idle";
    private volatile String lastDetail = "";
    private volatile Thread workerThread = null;
    private volatile Thread readerThread = null;
    private volatile boolean waitingForKeyAfterConnect = true;
    private volatile long lastMediaTsMs = 0L;
    private volatile long lastKbpsCalcMs = 0L;

    private final Map<Integer, ChunkState> inChunkStates = new HashMap<>();

    public KavyaRtmpPublisher(
        String id,
        String label,
        String serverUrl,
        String streamKey,
        int width,
        int height,
        int videoBitrateKbps,
        int fps,
        int audioBitrateKbps,
        int audioSampleRate,
        StatusListener listener
    ) {
        this.id = id;
        this.label = label;
        this.rawServerUrl = serverUrl != null ? serverUrl.trim() : "";
        this.rawStreamKey = streamKey != null ? streamKey.trim() : "";
        this.effectiveStreamKey = this.rawStreamKey;
        this.width = width;
        this.height = height;
        this.videoBitrateKbps = videoBitrateKbps;
        this.fps = fps;
        this.audioBitrateKbps = audioBitrateKbps;
        this.audioSampleRate = audioSampleRate;
        this.listener = listener;
    }

    public boolean isLive() { return isLiveNow.get(); }
    public long getBytesSent() { return totalBytesSent.get(); }
    public int getKbps() { return lastKbps; }
    public long getDroppedFrames() { return droppedVideoFrames.get(); }
    public String getLastStatus() { return lastStatus; }
    public String getLastDetail() { return lastDetail; }

    public void setAvcSequenceHeader(byte[] seqHeader) {
        if (seqHeader != null && seqHeader.length > 5) this.cachedAvcSeqHeader = seqHeader;
    }

    public void setAacSequenceHeader(byte[] seqHeader) {
        if (seqHeader != null && seqHeader.length > 2) this.cachedAacSeqHeader = seqHeader;
    }

    // [v193 SMART LATEST-GOP CONGESTION DROP]: Keeps audio + ONLY latest keyframe GOP; if none exists, drops old video & requests clean keyframe!
    public void enqueueMedia(FlvPacket pkt) {
        if (!running.get() || !isLiveNow.get() || pkt == null || pkt.data == null) return;
        if (queue.size() >= MAX_QUEUE_SIZE - 4) {
            List<FlvPacket> drain = new ArrayList<>();
            queue.drainTo(drain);
            int lastKeyIdx = -1;
            for (int i = drain.size() - 1; i >= 0; i--) {
                FlvPacket p = drain.get(i);
                if (p != null && p.type == 9 && p.isKeyOrSeq) {
                    lastKeyIdx = i;
                    break;
                }
            }
            if (lastKeyIdx > 0) {
                for (int i = 0; i < drain.size(); i++) {
                    FlvPacket p = drain.get(i);
                    if (p == null) continue;
                    if (p.type == 8 || i >= lastKeyIdx) {
                        queue.offer(p);
                    } else {
                        droppedVideoFrames.incrementAndGet();
                    }
                }
            } else {
                long newestAudioTs = -1L;
                for (int i = drain.size() - 1; i >= 0; i--) {
                    FlvPacket p = drain.get(i);
                    if (p != null && p.type == 8) { newestAudioTs = p.timestampMs; break; }
                }
                for (int i = 0; i < drain.size(); i++) {
                    FlvPacket p = drain.get(i);
                    if (p == null) continue;
                    if (p.type == 8) {
                        if (newestAudioTs < 0L || (newestAudioTs - p.timestampMs) <= 1500L) queue.offer(p);
                    } else {
                        droppedVideoFrames.incrementAndGet();
                    }
                }
                waitingForKeyAfterConnect = true;
                if (listener != null) {
                    try { listener.onNeedKeyframe(id); } catch (Throwable ignored) {}
                }
            }
        }
        if (pkt.type == 9 && !pkt.isKeyOrSeq && waitingForKeyAfterConnect) {
            droppedVideoFrames.incrementAndGet();
            return;
        }
        // [v207 INSTANT KEYFRAME UNBLOCK]: Clear waitingForKeyAfterConnect immediately once keyframe enters queue!
        if (queue.offer(pkt)) {
            if (pkt.type == 9 && pkt.isKeyOrSeq && waitingForKeyAfterConnect) {
                waitingForKeyAfterConnect = false;
            }
        } else if (pkt.type == 9) {
            droppedVideoFrames.incrementAndGet();
        }
    }

    public void start() {
        if (running.getAndSet(true)) return;
        fatalAuthError.set(false);
        stoppedEmitted.set(false);
        workerThread = new Thread(this::runLifecycleLoop, "KavyaRtmp-" + id);
        workerThread.setDaemon(true);
        workerThread.start();
    }

    public void stop() {
        if (!running.getAndSet(false) && socket == null) {
            isLiveNow.set(false);
            queue.clear();
            return;
        }
        isLiveNow.set(false);
        if (stoppedEmitted.compareAndSet(false, true)) emitStatus("stopped", "बंद");
        final Thread wt = workerThread;
        final Socket sRef = socket;
        final OutputStream outRef = outStream;
        final int sidRef = publishStreamId;
        final String keyRef = effectiveStreamKey;
        socket = null;
        inStream = null;
        outStream = null;
        queue.clear();
        if (wt != null) wt.interrupt();
        stopWriteWatchdog();
        // [v193 ZERO-DEADLOCK STOP]: Bound writeLock wait to 400ms & ALWAYS close socket even if worker write is stalled!
        Thread closer = new Thread(() -> {
            if (sRef != null) {
                try { sRef.setSoTimeout(1500); } catch (Throwable ignored) {}
            }
            if (outRef != null && keyRef != null && !keyRef.isEmpty()) {
                boolean gotLock = false;
                try {
                    gotLock = writeLock.tryLock(400L, TimeUnit.MILLISECONDS);
                    if (gotLock) {
                        ByteArrayOutputStream amf = new ByteArrayOutputStream();
                        amfWriteString(amf, "FCUnpublish");
                        amfWriteNumber(amf, 0.0);
                        amfWriteNull(amf);
                        amfWriteString(amf, keyRef);
                        sendChunkedOn(outRef, 3, 0L, 20, 0, amf.toByteArray());
                        amf.reset();
                        amfWriteString(amf, "deleteStream");
                        amfWriteNumber(amf, 0.0);
                        amfWriteNull(amf);
                        amfWriteNumber(amf, (double) sidRef);
                        sendChunkedOn(outRef, 3, 0L, 20, 0, amf.toByteArray());
                    }
                } catch (Throwable ignored) {
                } finally {
                    if (gotLock) { try { writeLock.unlock(); } catch (Throwable ignored) {} }
                }
            }
            if (sRef != null) {
                try { sRef.close(); } catch (Throwable ignored) {}
            }
        }, "KavyaRtmpClose-" + id);
        closer.setDaemon(true);
        closer.start();
    }

    private void emitStatus(String state, String detailHi) {
        lastStatus = state;
        lastDetail = detailHi != null ? detailHi : "";
        if (listener != null) {
            try {
                listener.onStatus(id, state, lastDetail, totalBytesSent.get(), lastKbps, droppedVideoFrames.get());
            } catch (Throwable ignored) {}
        }
    }

    private ParsedUrl parseRtmpUrl(String server, String key) throws IOException {
        if (server == null || server.isEmpty()) throw new IOException("RTMP सर्वर पता रिक्त है।");
        String s = server.trim();
        String sLow = s.toLowerCase(Locale.ROOT);
        if (!sLow.startsWith("rtmp://") && !sLow.startsWith("rtmps://")) {
            throw new IOException("पता rtmp:// या rtmps:// से शुरू होना चाहिए।");
        }
        URI uri;
        try {
            uri = URI.create(s);
        } catch (Exception ex) {
            throw new IOException("RTMP URL प्रारूप अमान्य है।");
        }
        ParsedUrl p = new ParsedUrl();
        p.tls = "rtmps".equalsIgnoreCase(uri.getScheme());
        p.host = uri.getHost();
        if (p.host == null || p.host.isEmpty()) throw new IOException("RTMP होस्टनाम अमान्य है।");
        int uPort = uri.getPort();
        p.port = (uPort > 0) ? uPort : (p.tls ? 443 : 1935);
        String rawPath = uri.getRawPath();
        if (rawPath == null) rawPath = "";
        while (rawPath.startsWith("/")) rawPath = rawPath.substring(1);
        while (rawPath.endsWith("/")) rawPath = rawPath.substring(0, rawPath.length() - 1);
        String rawQuery = uri.getRawQuery();
        boolean hasQuery = rawQuery != null && !rawQuery.isEmpty();

        // [v193 QUERY-SAFE & DEDUPED RTMP URL PARSER]: Preserve ?query in app/tcUrl & never duplicate streamKey if already in server path!
        String kTrim = (key != null) ? key.trim() : "";
        if (!kTrim.isEmpty()) {
            if (rawPath.endsWith("/" + kTrim)) {
                rawPath = rawPath.substring(0, rawPath.length() - (kTrim.length() + 1));
            }
            p.app = rawPath + (hasQuery ? ("?" + rawQuery) : "");
            p.streamKey = kTrim;
        } else {
            int slash = rawPath.indexOf('/');
            if (slash < 0) throw new IOException("स्ट्रीम की (Stream Key) दर्ज करें।");
            p.app = rawPath.substring(0, slash);
            p.streamKey = rawPath.substring(slash + 1) + (hasQuery ? ("?" + rawQuery) : "");
        }
        if (p.app.isEmpty() || p.streamKey.isEmpty()) throw new IOException("App नाम या Stream Key अधूरा है।");
        String portPart = (uPort > 0) ? (":" + uPort) : "";
        p.tcUrl = (p.tls ? "rtmps://" : "rtmp://") + p.host + portPart + "/" + p.app;
        return p;
    }

    private void runLifecycleLoop() {
        ParsedUrl parsed;
        try {
            parsed = parseRtmpUrl(rawServerUrl, rawStreamKey);
            effectiveStreamKey = parsed.streamKey;
        } catch (IOException ex) {
            emitStatus("error", ex.getMessage());
            running.set(false);
            return;
        }

        int attempt = 0;
        while (running.get() && !fatalAuthError.get()) {
            try {
                emitStatus(attempt == 0 ? "connecting" : "reconnecting", attempt == 0 ? "जुड़ रहा है…" : ("पुनः जुड़ रहा है (" + attempt + ")…"));
                connectAndPublish(parsed);
                attempt = 0;
                queue.clear();
                waitingForKeyAfterConnect = true;
                isLiveNow.set(true);
                lastMediaTsMs = 0L;
                lastKbpsCalcMs = System.currentTimeMillis();
                windowBytesSent.set(0L);
                emitStatus("live", "लाइव ✓");
                if (listener != null) {
                    try { listener.onNeedKeyframe(id); } catch (Throwable ignored) {}
                }

                startReaderThread();
                startWriteWatchdog();

                boolean sentAvcSeq = false;
                boolean sentAacSeq = false;
                // [v193 PER-CONNECTION TIMESTAMP REBASE]: First packet after every reconnect starts cleanly at 0ms!
                long connBaseTsMs = -1L;
                while (running.get() && isLiveNow.get()) {
                    if (!sentAvcSeq && cachedAvcSeqHeader != null) {
                        sendChunked(6, 0L, 9, publishStreamId, cachedAvcSeqHeader);
                        sentAvcSeq = true;
                    }
                    if (!sentAacSeq && cachedAacSeqHeader != null) {
                        sendChunked(5, 0L, 8, publishStreamId, cachedAacSeqHeader);
                        sentAacSeq = true;
                    }

                    FlvPacket pkt = queue.poll(500L, TimeUnit.MILLISECONDS);
                    long nowMs = System.currentTimeMillis();
                    if ((nowMs - lastKbpsCalcMs) >= 1500L) {
                        long wb = windowBytesSent.getAndSet(0L);
                        lastKbps = (int) Math.round((wb * 8.0) / Math.max(1L, nowMs - lastKbpsCalcMs));
                        lastKbpsCalcMs = nowMs;
                        emitStatus("live", "लाइव ✓");
                    }
                    if (pkt == null) continue;

                    if (pkt.type == 9) {
                        if (!sentAvcSeq) {
                            if (cachedAvcSeqHeader != null) {
                                sendChunked(6, 0L, 9, publishStreamId, cachedAvcSeqHeader);
                                sentAvcSeq = true;
                            } else continue;
                        }
                        if (waitingForKeyAfterConnect) {
                            if (!pkt.isKeyOrSeq) continue;
                            waitingForKeyAfterConnect = false;
                        }
                    } else if (pkt.type == 8) {
                        if (!sentAacSeq) {
                            if (cachedAacSeqHeader != null) {
                                sendChunked(5, 0L, 8, publishStreamId, cachedAacSeqHeader);
                                sentAacSeq = true;
                            } else continue;
                        }
                    }

                    if (connBaseTsMs < 0L) connBaseTsMs = Math.max(0L, pkt.tsMs);
                    long ts = Math.max(0L, pkt.tsMs - connBaseTsMs);
                    if (ts < lastMediaTsMs) ts = lastMediaTsMs;
                    lastMediaTsMs = ts;
                    int csid = (pkt.type == 8) ? 5 : 6;
                    sendChunked(csid, ts, pkt.type, publishStreamId, pkt.data);
                }
                // [v193 ZERO-0MS-RECONNECT-LOOP GUARD]: Force catch/backoff/cleanup whenever server drops connection while running!
                if (running.get() && !isLiveNow.get()) {
                    throw new IOException("सर्वर ने कनेक्शन बंद किया");
                }
            } catch (InterruptedException ie) {
                break;
            } catch (Exception ex) {
                isLiveNow.set(false);
                stopWriteWatchdog();
                stopReaderThread();
                closeSocketLocalOnly();
                if (!running.get()) break;
                if (fatalAuthError.get()) {
                    emitStatus("error", lastDetail.isEmpty() ? "अमान्य स्ट्रीम की या अनुमति नहीं।" : lastDetail);
                    break;
                }
                attempt++;
                if (attempt > MAX_RECONNECT_ATTEMPTS) {
                    emitStatus("error", "नेटवर्क टूटा — पुनः प्रयास समाप्त (" + safeMsg(ex) + ")");
                    break;
                }
                long backoffMs = Math.min(10000L, 1500L * (1L << Math.min(attempt - 1, 3)));
                queue.clear();
                emitStatus("reconnecting", "कनेक्शन टूटा, " + (backoffMs / 1000L) + "s में पुनः प्रयास…");
                try { Thread.sleep(backoffMs); } catch (InterruptedException ie2) { break; }
            }
        }
        isLiveNow.set(false);
        stopWriteWatchdog();
        stopReaderThread();
        closeSocketLocalOnly();
        lastKbps = 0;
        if (!fatalAuthError.get() && stoppedEmitted.compareAndSet(false, true)) emitStatus("stopped", "समाप्त");
    }

    private String safeMsg(Throwable t) {
        if (t == null || t.getMessage() == null || t.getMessage().isEmpty()) return "कनेक्शन त्रुटि";
        String m = t.getMessage();
        return m.length() > 70 ? m.substring(0, 70) : m;
    }

    private void connectAndPublish(ParsedUrl p) throws IOException {
        inChunkStates.clear();
        inChunkSize = 128;
        bytesReceivedTotal = 0L;
        bytesReceivedLastAck = 0L;

        // [v193 RTMPS TLS HOSTNAME VERIFICATION & ZERO-LEAK HANDSHAKE]: Verify HTTPS identity & close raw socket on any failure!
        Socket raw = new Socket();
        Socket activeSock = raw;
        try {
            raw.setTcpNoDelay(true);
            raw.setKeepAlive(true);
            raw.setSendBufferSize(256 * 1024);
            raw.connect(new InetSocketAddress(p.host, p.port), 10000);
            raw.setSoTimeout(12000);

            if (p.tls) {
                SSLSocketFactory sf = (SSLSocketFactory) SSLSocketFactory.getDefault();
                SSLSocket ssl = (SSLSocket) sf.createSocket(raw, p.host, p.port, true);
                activeSock = ssl;
                try {
                    SSLParameters params = ssl.getSSLParameters();
                    params.setServerNames(Collections.singletonList(new SNIHostName(p.host)));
                    if (Build.VERSION.SDK_INT >= 24) {
                        params.setEndpointIdentificationAlgorithm("HTTPS");
                    }
                    ssl.setSSLParameters(params);
                } catch (Throwable ignored) {}
                ssl.setSoTimeout(12000);
                ssl.startHandshake();
                if (!HttpsURLConnection.getDefaultHostnameVerifier().verify(p.host, ssl.getSession())) {
                    throw new SSLPeerUnverifiedException("RTMPS TLS होस्टनाम सत्यापन विफल: " + p.host);
                }
            }
        } catch (IOException | RuntimeException exConn) {
            try { if (activeSock != null) activeSock.close(); } catch (Throwable ignoredA) {}
            try { raw.close(); } catch (Throwable ignoredR) {}
            throw exConn;
        }
        this.socket = activeSock;
        if (!running.get()) { closeSocketLocalOnly(); throw new IOException("stopped"); }
        this.inStream = activeSock.getInputStream();
        this.outStream = activeSock.getOutputStream();

        performSimpleHandshake();
        sendControlSetChunkSize(OUT_CHUNK_SIZE);

        ByteArrayOutputStream amf = new ByteArrayOutputStream();
        amfWriteString(amf, "connect");
        amfWriteNumber(amf, 1.0);
        Map<String, Object> props = new HashMap<>();
        props.put("app", p.app);
        props.put("type", "nonprivate");
        props.put("flashVer", "FMLE/3.0 (compatible; KavyaChaupal/1.0)");
        props.put("tcUrl", p.tcUrl);
        props.put("fpad", Boolean.FALSE);
        props.put("capabilities", 15.0);
        props.put("audioCodecs", 3191.0);
        props.put("videoCodecs", 252.0);
        props.put("videoFunction", 1.0);
        amfWriteObject(amf, props);
        sendChunked(3, 0L, 20, 0, amf.toByteArray());
        waitForConnectResult(1.0);

        amf.reset();
        amfWriteString(amf, "releaseStream");
        amfWriteNumber(amf, 2.0);
        amfWriteNull(amf);
        amfWriteString(amf, p.streamKey);
        sendChunked(3, 0L, 20, 0, amf.toByteArray());

        amf.reset();
        amfWriteString(amf, "FCPublish");
        amfWriteNumber(amf, 3.0);
        amfWriteNull(amf);
        amfWriteString(amf, p.streamKey);
        sendChunked(3, 0L, 20, 0, amf.toByteArray());

        amf.reset();
        amfWriteString(amf, "createStream");
        amfWriteNumber(amf, 4.0);
        amfWriteNull(amf);
        sendChunked(3, 0L, 20, 0, amf.toByteArray());
        publishStreamId = waitForCreateStreamResult(4.0);

        if (!running.get()) { closeSocketLocalOnly(); throw new IOException("stopped"); }
        amf.reset();
        amfWriteString(amf, "publish");
        amfWriteNumber(amf, 5.0);
        amfWriteNull(amf);
        amfWriteString(amf, p.streamKey);
        amfWriteString(amf, "live");
        sendChunked(8, 0L, 20, publishStreamId, amf.toByteArray());
        waitForPublishStart();

        ByteArrayOutputStream meta = new ByteArrayOutputStream();
        amfWriteString(meta, "@setDataFrame");
        amfWriteString(meta, "onMetaData");
        Map<String, Object> md = new HashMap<>();
        md.put("duration", 0.0);
        md.put("width", (double) width);
        md.put("height", (double) height);
        md.put("videodatarate", (double) videoBitrateKbps);
        md.put("framerate", (double) fps);
        md.put("videocodecid", 7.0);
        md.put("audiodatarate", (double) audioBitrateKbps);
        md.put("audiosamplerate", (double) audioSampleRate);
        md.put("audiosamplesize", 16.0);
        md.put("stereo", Boolean.FALSE);
        md.put("audiocodecid", 10.0);
        md.put("encoder", "KavyaChaupal-RTMP/1.0");
        amfWriteEcmaArray(meta, md);
        sendChunked(4, 0L, 18, publishStreamId, meta.toByteArray());

        activeSock.setSoTimeout(0);
    }

    private void performSimpleHandshake() throws IOException {
        byte[] c0c1 = new byte[1537];
        new SecureRandom().nextBytes(c0c1);
        c0c1[0] = 0x03;
        c0c1[1] = 0; c0c1[2] = 0; c0c1[3] = 0; c0c1[4] = 0;
        c0c1[5] = 0; c0c1[6] = 0; c0c1[7] = 0; c0c1[8] = 0;
        writeLock.lock();
        try {
            writeStartedAtMs = System.currentTimeMillis();
            outStream.write(c0c1);
            outStream.flush();
        } finally {
            writeStartedAtMs = 0L;
            writeLock.unlock();
        }
        int s0 = inStream.read();
        if (s0 != 3) throw new IOException("RTMP हैंडशेक अस्वीकृत (S0=" + s0 + ")");
        byte[] s1 = new byte[1536];
        byte[] s2 = new byte[1536];
        readFully(inStream, s1, 0, 1536);
        readFully(inStream, s2, 0, 1536);
        byte[] c2 = new byte[1536];
        System.arraycopy(s1, 0, c2, 0, 4);
        c2[4] = 0; c2[5] = 0; c2[6] = 0; c2[7] = 0;
        System.arraycopy(s1, 8, c2, 8, 1528);
        writeLock.lock();
        try {
            writeStartedAtMs = System.currentTimeMillis();
            outStream.write(c2);
            outStream.flush();
        } finally {
            writeStartedAtMs = 0L;
            writeLock.unlock();
        }
    }

    private void waitForConnectResult(double expectedTx) throws IOException {
        long deadline = System.currentTimeMillis() + 10000L;
        while (running.get() && System.currentTimeMillis() < deadline) {
            RtmpMsg msg = readNextMessage();
            if (msg == null) continue;
            if (handleControlMessage(msg)) continue;
            if (msg.typeId == 20 || msg.typeId == 17) {
                List<Object> vals = decodeAmfCommand(msg);
                if (vals.isEmpty()) continue;
                String cmd = String.valueOf(vals.get(0));
                double tx = (vals.size() > 1 && vals.get(1) instanceof Number) ? ((Number) vals.get(1)).doubleValue() : -1.0;
                if ("_error".equals(cmd)) {
                    // [v207 AUTH VS TRANSIENT RTMP ERROR]: Only halt reconnect on explicit auth/key/app rejections!
                    String errTxt = String.valueOf(vals);
                    String errLow = errTxt.toLowerCase(Locale.ROOT);
                    boolean isAuthRej = errLow.contains("rejected") || errLow.contains("badname") || errLow.contains("unauthorized") || errLow.contains("invalid") || errLow.contains("auth") || errLow.contains("forbidden");
                    if (isAuthRej) {
                        fatalAuthError.set(true);
                        lastDetail = "सर्वर ने कनेक्शन अस्वीकार किया (URL/की जाँचें)";
                    } else {
                        lastDetail = "अस्थायी सर्वर त्रुटि — पुनः प्रयास जारी";
                    }
                    throw new IOException(lastDetail);
                }
                if ("_result".equals(cmd) && Math.abs(tx - expectedTx) < 0.01) return;
            }
        }
        throw new IOException("connect प्रतिक्रिया समय-सीमा समाप्त");
    }

    private int waitForCreateStreamResult(double expectedTx) throws IOException {
        long deadline = System.currentTimeMillis() + 10000L;
        while (running.get() && System.currentTimeMillis() < deadline) {
            RtmpMsg msg = readNextMessage();
            if (msg == null) continue;
            if (handleControlMessage(msg)) continue;
            if (msg.typeId == 20 || msg.typeId == 17) {
                List<Object> vals = decodeAmfCommand(msg);
                if (vals.isEmpty()) continue;
                String cmd = String.valueOf(vals.get(0));
                double tx = (vals.size() > 1 && vals.get(1) instanceof Number) ? ((Number) vals.get(1)).doubleValue() : -1.0;
                if ("_error".equals(cmd)) throw new IOException("createStream अस्वीकृत");
                if ("_result".equals(cmd) && Math.abs(tx - expectedTx) < 0.01) {
                    if (vals.size() >= 4 && vals.get(3) instanceof Number) {
                        int sid = ((Number) vals.get(3)).intValue();
                        return sid > 0 ? sid : 1;
                    }
                    return 1;
                }
            }
        }
        throw new IOException("createStream समय-सीमा समाप्त");
    }

    private void waitForPublishStart() throws IOException {
        long deadline = System.currentTimeMillis() + 12000L;
        while (running.get() && System.currentTimeMillis() < deadline) {
            RtmpMsg msg = readNextMessage();
            if (msg == null) continue;
            if (handleControlMessage(msg)) continue;
            if (msg.typeId == 20 || msg.typeId == 17) {
                List<Object> vals = decodeAmfCommand(msg);
                if (vals.isEmpty()) continue;
                String cmd = String.valueOf(vals.get(0));
                if (("onStatus".equals(cmd) || "onFCPublish".equals(cmd)) && vals.size() >= 4 && vals.get(3) instanceof Map) {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> info = (Map<String, Object>) vals.get(3);
                    String code = String.valueOf(info.get("code"));
                    if ("onStatus".equals(cmd) && "NetStream.Publish.Start".equals(code)) return;
                    if (code.contains("BadName") || code.contains("Failed") || code.contains("Rejected") || code.contains("Unauthorized") || code.contains("Denied")) {
                        fatalAuthError.set(true);
                        lastDetail = "अमान्य स्ट्रीम की (YouTube/FB की जाँचें)";
                        throw new IOException(lastDetail);
                    }
                } else if ("_error".equals(cmd)) {
                    fatalAuthError.set(true);
                    lastDetail = "पब्लिश अस्वीकृत (स्ट्रीम की जाँचें)";
                    throw new IOException(lastDetail);
                }
            }
        }
        throw new IOException("publish प्रारंभ समय-सीमा समाप्त");
    }

    private boolean handleControlMessage(RtmpMsg msg) throws IOException {
        if (msg.typeId == 1 && msg.payload.length >= 4) {
            int newSz = readInt32BE(msg.payload, 0);
            if (newSz >= 1 && newSz <= 65536) inChunkSize = newSz;
            return true;
        }
        if (msg.typeId == 5 && msg.payload.length >= 4) {
            int win = readInt32BE(msg.payload, 0);
            if (win > 0) windowAckSize = win;
            return true;
        }
        if (msg.typeId == 4 && msg.payload.length >= 6) {
            int evType = ((msg.payload[0] & 0xFF) << 8) | (msg.payload[1] & 0xFF);
            if (evType == 6) {
                byte[] pong = new byte[6];
                pong[0] = 0x00; pong[1] = 0x07;
                pong[2] = msg.payload[2]; pong[3] = msg.payload[3];
                pong[4] = msg.payload[4]; pong[5] = msg.payload[5];
                sendChunked(2, 0L, 4, 0, pong);
            }
            return true;
        }
        return msg.typeId == 2 || msg.typeId == 3 || msg.typeId == 6;
    }

    private void startReaderThread() {
        stopReaderThread();
        readerThread = new Thread(() -> {
            try {
                while (running.get() && isLiveNow.get()) {
                    RtmpMsg msg = readNextMessage();
                    if (msg == null) continue;
                    handleControlMessage(msg);
                    if (msg.typeId == 20 || msg.typeId == 17) {
                        List<Object> vals = decodeAmfCommand(msg);
                        if (!vals.isEmpty() && "onStatus".equals(String.valueOf(vals.get(0))) && vals.size() >= 4 && vals.get(3) instanceof Map) {
                            @SuppressWarnings("unchecked")
                            Map<String, Object> info = (Map<String, Object>) vals.get(3);
                            String code = String.valueOf(info.get("code"));
                            if (code.contains("BadName") || code.contains("Rejected") || code.contains("Unauthorized")) {
                                fatalAuthError.set(true);
                                lastDetail = "स्ट्रीम की अस्वीकृत (" + code + ")";
                                isLiveNow.set(false);
                                break;
                            }
                            if (code.contains("Unpublish") || code.contains("Failed")) {
                                isLiveNow.set(false);
                                break;
                            }
                        }
                    }
                }
            } catch (Throwable ignored) {
                isLiveNow.set(false);
            }
        }, "KavyaRtmpReader-" + id);
        readerThread.setDaemon(true);
        readerThread.start();
    }

    private void stopReaderThread() {
        Thread rt = readerThread;
        readerThread = null;
        if (rt != null) rt.interrupt();
    }

    // [v193 12s STALLED-WRITE WATCHDOG]: Unblocks stalled TCP socket write after >12s so worker reconnects cleanly!
    private void startWriteWatchdog() {
        stopWriteWatchdog();
        writeWatchdogThread = new Thread(() -> {
            while (running.get() && isLiveNow.get()) {
                try { Thread.sleep(2000L); } catch (InterruptedException ie) { return; }
                long wStart = writeStartedAtMs;
                if (wStart > 0L && (System.currentTimeMillis() - wStart) > 12000L) {
                    isLiveNow.set(false);
                    closeSocketLocalOnly();
                    return;
                }
            }
        }, "KavyaRtmpWatch-" + id);
        writeWatchdogThread.setDaemon(true);
        writeWatchdogThread.start();
    }

    private void stopWriteWatchdog() {
        Thread wd = writeWatchdogThread;
        writeWatchdogThread = null;
        if (wd != null) wd.interrupt();
    }

    private void sendControlSetChunkSize(int size) throws IOException {
        byte[] p = new byte[4];
        writeInt32BE(p, 0, size);
        sendChunked(2, 0L, 1, 0, p);
    }

    private void sendChunked(int csid, long tsMs, int typeId, int streamId, byte[] payload) throws IOException {
        OutputStream out = this.outStream;
        if (out == null) throw new IOException("सॉकेट बंद है");
        sendChunkedOn(out, csid, tsMs, typeId, streamId, payload);
    }

    private void sendChunkedOn(OutputStream out, int csid, long tsMs, int typeId, int streamId, byte[] payload) throws IOException {
        long clampedTs = Math.max(0L, tsMs);
        boolean extTs = clampedTs >= 0x00FFFFFFL;
        int hdrTs = extTs ? 0x00FFFFFF : (int) clampedTs;
        int totalLen = payload.length;

        writeLock.lock();
        try {
            writeStartedAtMs = System.currentTimeMillis();
            ByteArrayOutputStream hdr = new ByteArrayOutputStream(16);
            hdr.write(csid & 0x3F);
            hdr.write((hdrTs >>> 16) & 0xFF);
            hdr.write((hdrTs >>> 8) & 0xFF);
            hdr.write(hdrTs & 0xFF);
            hdr.write((totalLen >>> 16) & 0xFF);
            hdr.write((totalLen >>> 8) & 0xFF);
            hdr.write(totalLen & 0xFF);
            hdr.write(typeId & 0xFF);
            hdr.write(streamId & 0xFF);
            hdr.write((streamId >>> 8) & 0xFF);
            hdr.write((streamId >>> 16) & 0xFF);
            hdr.write((streamId >>> 24) & 0xFF);
            if (extTs) {
                hdr.write((int) ((clampedTs >>> 24) & 0xFF));
                hdr.write((int) ((clampedTs >>> 16) & 0xFF));
                hdr.write((int) ((clampedTs >>> 8) & 0xFF));
                hdr.write((int) (clampedTs & 0xFF));
            }
            out.write(hdr.toByteArray());
            int sent = 0;
            while (sent < totalLen) {
                int toWrite = Math.min(OUT_CHUNK_SIZE, totalLen - sent);
                out.write(payload, sent, toWrite);
                sent += toWrite;
                if (sent < totalLen) {
                    out.write(0xC0 | (csid & 0x3F));
                    if (extTs) {
                        out.write((int) ((clampedTs >>> 24) & 0xFF));
                        out.write((int) ((clampedTs >>> 16) & 0xFF));
                        out.write((int) ((clampedTs >>> 8) & 0xFF));
                        out.write((int) (clampedTs & 0xFF));
                    }
                }
            }
            out.flush();
            totalBytesSent.addAndGet(totalLen);
            windowBytesSent.addAndGet(totalLen);
        } finally {
            writeStartedAtMs = 0L;
            writeLock.unlock();
        }
    }

    private RtmpMsg readNextMessage() throws IOException {
        InputStream in = this.inStream;
        if (in == null) throw new EOFException("closed");
        while (true) {
            int bh = readByteTracked(in);
            int fmt = (bh >>> 6) & 0x03;
            int csid = bh & 0x3F;
            if (csid == 0) csid = readByteTracked(in) + 64;
            else if (csid == 1) {
                int b1 = readByteTracked(in);
                int b2 = readByteTracked(in);
                csid = (b2 << 8) + b1 + 64;
            }
            ChunkState cs = inChunkStates.get(csid);
            if (cs == null) {
                cs = new ChunkState();
                inChunkStates.put(csid, cs);
            }
            long rawTs = 0L;
            if (fmt == 0) {
                byte[] h = new byte[11];
                readFullyTracked(in, h, 0, 11);
                rawTs = readInt24BE(h, 0);
                cs.length = readInt24BE(h, 3);
                cs.typeId = h[6] & 0xFF;
                cs.streamId = readInt32LE(h, 7);
                cs.timestamp = rawTs;
                cs.delta = 0L;
                cs.lastWasExt = (rawTs == 0x00FFFFFFL);
            } else if (fmt == 1) {
                byte[] h = new byte[7];
                readFullyTracked(in, h, 0, 7);
                rawTs = readInt24BE(h, 0);
                cs.length = readInt24BE(h, 3);
                cs.typeId = h[6] & 0xFF;
                cs.delta = rawTs;
                cs.timestamp += cs.delta;
                cs.lastWasExt = (rawTs == 0x00FFFFFFL);
            } else if (fmt == 2) {
                byte[] h = new byte[3];
                readFullyTracked(in, h, 0, 3);
                rawTs = readInt24BE(h, 0);
                cs.delta = rawTs;
                cs.timestamp += cs.delta;
                cs.lastWasExt = (rawTs == 0x00FFFFFFL);
            } else if (fmt == 3 && cs.offset == 0) {
                // [v193 RTMP TYPE-3 NEW MESSAGE DELTA]: Advance timestamp by cs.delta on new message start!
                cs.timestamp += cs.delta;
            }
            if ((fmt < 3 && rawTs == 0x00FFFFFFL) || (fmt == 3 && cs.lastWasExt)) {
                byte[] ex = new byte[4];
                readFullyTracked(in, ex, 0, 4);
                long ext = readUInt32BE(ex, 0);
                if (fmt == 0) cs.timestamp = ext;
                else if (fmt < 3) { cs.delta = ext; cs.timestamp = (cs.timestamp - 0x00FFFFFFL) + ext; }
                else if (fmt == 3 && cs.offset == 0) {
                    if (cs.delta == 0L) cs.timestamp = ext;
                    else { cs.timestamp = (cs.timestamp - cs.delta) + ext; cs.delta = ext; }
                }
            }
            if (cs.buf == null || cs.offset == 0) {
                if (cs.length < 0 || cs.length > 4 * 1024 * 1024) {
                    throw new IOException("अमान्य RTMP पैकेट आकार: " + cs.length);
                }
                cs.buf = new byte[cs.length];
                cs.offset = 0;
            }
            int remain = cs.length - cs.offset;
            int toRead = Math.min(inChunkSize, remain);
            if (toRead > 0) {
                readFullyTracked(in, cs.buf, cs.offset, toRead);
                cs.offset += toRead;
            }
            if (cs.offset >= cs.length) {
                RtmpMsg m = new RtmpMsg();
                m.csid = csid;
                m.timestamp = cs.timestamp;
                m.typeId = cs.typeId;
                m.streamId = cs.streamId;
                m.payload = cs.buf;
                cs.buf = null;
                cs.offset = 0;
                return m;
            }
        }
    }

    private int readByteTracked(InputStream in) throws IOException {
        int b = in.read();
        if (b < 0) throw new EOFException("RTMP कनेक्शन बंद हुआ");
        bytesReceivedTotal++;
        maybeSendAck();
        return b;
    }

    private void readFullyTracked(InputStream in, byte[] buf, int off, int len) throws IOException {
        readFully(in, buf, off, len);
        bytesReceivedTotal += len;
        maybeSendAck();
    }

    private void maybeSendAck() {
        long halfWin = Math.max(250000L, windowAckSize / 2L);
        if ((bytesReceivedTotal - bytesReceivedLastAck) >= halfWin) {
            bytesReceivedLastAck = bytesReceivedTotal;
            try {
                byte[] ack = new byte[4];
                writeInt32BE(ack, 0, (int) (bytesReceivedTotal & 0xFFFFFFFFL));
                sendChunked(2, 0L, 3, 0, ack);
            } catch (Throwable ignored) {}
        }
    }

    private void closeSocketLocalOnly() {
        Socket s = this.socket;
        this.socket = null;
        this.inStream = null;
        this.outStream = null;
        if (s != null) {
            try { s.close(); } catch (Throwable ignored) {}
        }
    }

    private static void readFully(InputStream in, byte[] buf, int off, int len) throws IOException {
        int got = 0;
        while (got < len) {
            int n = in.read(buf, off + got, len - got);
            if (n < 0) throw new EOFException("अपूर्ण RTMP डेटा");
            got += n;
        }
    }

    private static int readInt24BE(byte[] b, int o) {
        return ((b[o] & 0xFF) << 16) | ((b[o + 1] & 0xFF) << 8) | (b[o + 2] & 0xFF);
    }

    private static int readInt32BE(byte[] b, int o) {
        return ((b[o] & 0xFF) << 24) | ((b[o + 1] & 0xFF) << 16) | ((b[o + 2] & 0xFF) << 8) | (b[o + 3] & 0xFF);
    }

    private static long readUInt32BE(byte[] b, int o) {
        return ((long) (b[o] & 0xFF) << 24) | ((long) (b[o + 1] & 0xFF) << 16) | ((long) (b[o + 2] & 0xFF) << 8) | (b[o + 3] & 0xFF);
    }

    private static int readInt32LE(byte[] b, int o) {
        return (b[o] & 0xFF) | ((b[o + 1] & 0xFF) << 8) | ((b[o + 2] & 0xFF) << 16) | ((b[o + 3] & 0xFF) << 24);
    }

    private static void writeInt32BE(byte[] b, int o, int v) {
        b[o] = (byte) ((v >>> 24) & 0xFF);
        b[o + 1] = (byte) ((v >>> 16) & 0xFF);
        b[o + 2] = (byte) ((v >>> 8) & 0xFF);
        b[o + 3] = (byte) (v & 0xFF);
    }

    private static void amfWriteNumber(ByteArrayOutputStream out, double val) {
        out.write(0x00);
        long bits = Double.doubleToRawLongBits(val);
        for (int i = 56; i >= 0; i -= 8) out.write((int) ((bits >>> i) & 0xFF));
    }

    private static void amfWriteBool(ByteArrayOutputStream out, boolean val) {
        out.write(0x01);
        out.write(val ? 0x01 : 0x00);
    }

    private static void amfWriteString(ByteArrayOutputStream out, String s) {
        byte[] b = (s != null ? s : "").getBytes(StandardCharsets.UTF_8);
        out.write(0x02);
        out.write((b.length >>> 8) & 0xFF);
        out.write(b.length & 0xFF);
        out.write(b, 0, b.length);
    }

    private static void amfWriteKey(ByteArrayOutputStream out, String k) {
        byte[] b = k.getBytes(StandardCharsets.UTF_8);
        out.write((b.length >>> 8) & 0xFF);
        out.write(b.length & 0xFF);
        out.write(b, 0, b.length);
    }

    private static void amfWriteNull(ByteArrayOutputStream out) { out.write(0x05); }

    private static void amfWriteValue(ByteArrayOutputStream out, Object v) {
        if (v == null) amfWriteNull(out);
        else if (v instanceof Number) amfWriteNumber(out, ((Number) v).doubleValue());
        else if (v instanceof Boolean) amfWriteBool(out, (Boolean) v);
        else amfWriteString(out, String.valueOf(v));
    }

    private static void amfWriteObject(ByteArrayOutputStream out, Map<String, Object> map) {
        out.write(0x03);
        for (Map.Entry<String, Object> e : map.entrySet()) {
            amfWriteKey(out, e.getKey());
            amfWriteValue(out, e.getValue());
        }
        out.write(0x00); out.write(0x00); out.write(0x09);
    }

    private static void amfWriteEcmaArray(ByteArrayOutputStream out, Map<String, Object> map) {
        out.write(0x08);
        int sz = map.size();
        out.write((sz >>> 24) & 0xFF);
        out.write((sz >>> 16) & 0xFF);
        out.write((sz >>> 8) & 0xFF);
        out.write(sz & 0xFF);
        for (Map.Entry<String, Object> e : map.entrySet()) {
            amfWriteKey(out, e.getKey());
            amfWriteValue(out, e.getValue());
        }
        out.write(0x00); out.write(0x00); out.write(0x09);
    }

    private static List<Object> decodeAmfCommand(RtmpMsg msg) {
        List<Object> res = new ArrayList<>();
        if (msg.payload == null || msg.payload.length == 0) return res;
        int[] pos = new int[]{ msg.typeId == 17 ? 1 : 0 };
        while (pos[0] < msg.payload.length) {
            try { res.add(readAmfValue(msg.payload, pos)); } catch (Throwable ignored) { break; }
        }
        return res;
    }

    private static Object readAmfValue(byte[] d, int[] pos) {
        if (pos[0] >= d.length) return null;
        int t = d[pos[0]++] & 0xFF;
        if (t == 0x00 && pos[0] + 8 <= d.length) {
            long bits = 0L;
            for (int i = 0; i < 8; i++) bits = (bits << 8) | (d[pos[0]++] & 0xFF);
            return Double.longBitsToDouble(bits);
        }
        if (t == 0x01 && pos[0] < d.length) return (d[pos[0]++] & 0xFF) != 0;
        if (t == 0x02 && pos[0] + 2 <= d.length) {
            int len = ((d[pos[0]] & 0xFF) << 8) | (d[pos[0] + 1] & 0xFF);
            pos[0] += 2;
            if (pos[0] + len > d.length) return "";
            String s = new String(d, pos[0], len, StandardCharsets.UTF_8);
            pos[0] += len;
            return s;
        }
        if (t == 0x03 || t == 0x08) {
            if (t == 0x08 && pos[0] + 4 <= d.length) pos[0] += 4;
            Map<String, Object> m = new HashMap<>();
            while (pos[0] + 3 <= d.length) {
                int kl = ((d[pos[0]] & 0xFF) << 8) | (d[pos[0] + 1] & 0xFF);
                if (kl == 0 && (d[pos[0] + 2] & 0xFF) == 0x09) { pos[0] += 3; break; }
                pos[0] += 2;
                if (pos[0] + kl > d.length) break;
                String k = new String(d, pos[0], kl, StandardCharsets.UTF_8);
                pos[0] += kl;
                m.put(k, readAmfValue(d, pos));
            }
            return m;
        }
        if (t == 0x05 || t == 0x06) return null;
        if (t == 0x0A && pos[0] + 4 <= d.length) {
            int cnt = readInt32BE(d, pos[0]); pos[0] += 4;
            List<Object> arr = new ArrayList<>();
            for (int i = 0; i < cnt && pos[0] < d.length; i++) arr.add(readAmfValue(d, pos));
            return arr;
        }
        if (t == 0x0C && pos[0] + 4 <= d.length) {
            int len = readInt32BE(d, pos[0]); pos[0] += 4;
            if (pos[0] + len > d.length) return "";
            String s = new String(d, pos[0], len, StandardCharsets.UTF_8);
            pos[0] += len;
            return s;
        }
        return null;
    }

    public static List<byte[]> splitAnnexBNals(byte[] data) {
        List<byte[]> nals = new ArrayList<>();
        if (data == null || data.length < 4) return nals;
        int n = data.length, i = 0, start = -1;
        while (i < n - 2) {
            int scLen = 0;
            if (i + 3 < n && data[i] == 0 && data[i + 1] == 0 && data[i + 2] == 0 && data[i + 3] == 1) scLen = 4;
            else if (data[i] == 0 && data[i + 1] == 0 && data[i + 2] == 1) scLen = 3;
            if (scLen > 0) {
                if (start >= 0 && i > start) {
                    byte[] nal = new byte[i - start];
                    System.arraycopy(data, start, nal, 0, nal.length);
                    nals.add(nal);
                }
                i += scLen;
                start = i;
            } else {
                i++;
            }
        }
        if (start >= 0 && start < n) {
            byte[] nal = new byte[n - start];
            System.arraycopy(data, start, nal, 0, nal.length);
            nals.add(nal);
        } else if (nals.isEmpty() && n > 0) {
            nals.add(data);
        }
        return nals;
    }

    public static byte[] buildAvcSequenceHeader(byte[] sps, byte[] pps) {
        if (sps == null || pps == null || sps.length < 4 || pps.length < 1) return null;
        ByteArrayOutputStream out = new ByteArrayOutputStream(16 + sps.length + pps.length);
        out.write(0x17); out.write(0x00);
        out.write(0x00); out.write(0x00); out.write(0x00);
        out.write(0x01);
        out.write(sps[1] & 0xFF);
        out.write(sps[2] & 0xFF);
        out.write(sps[3] & 0xFF);
        out.write(0xFF);
        out.write(0xE1);
        out.write((sps.length >>> 8) & 0xFF);
        out.write(sps.length & 0xFF);
        out.write(sps, 0, sps.length);
        out.write(0x01);
        out.write((pps.length >>> 8) & 0xFF);
        out.write(pps.length & 0xFF);
        out.write(pps, 0, pps.length);
        return out.toByteArray();
    }

    public static byte[] buildFlvVideoPacket(List<byte[]> mediaNals, boolean isKey) {
        if (mediaNals == null || mediaNals.isEmpty()) return null;
        ByteArrayOutputStream out = new ByteArrayOutputStream(1024);
        out.write(isKey ? 0x17 : 0x27);
        out.write(0x01);
        out.write(0x00); out.write(0x00); out.write(0x00);
        for (byte[] nal : mediaNals) {
            int l = nal.length;
            out.write((l >>> 24) & 0xFF);
            out.write((l >>> 16) & 0xFF);
            out.write((l >>> 8) & 0xFF);
            out.write(l & 0xFF);
            out.write(nal, 0, l);
        }
        return out.toByteArray();
    }

    public static byte[] buildAacSequenceHeader(byte[] asc) {
        if (asc == null || asc.length < 2) asc = new byte[]{0x12, 0x08};
        byte[] out = new byte[2 + asc.length];
        out[0] = (byte) 0xAF;
        out[1] = 0x00;
        System.arraycopy(asc, 0, out, 2, asc.length);
        return out;
    }

    public static byte[] buildFlvAudioPacket(byte[] aacRaw) {
        if (aacRaw == null || aacRaw.length == 0) return null;
        byte[] out = new byte[2 + aacRaw.length];
        out[0] = (byte) 0xAF;
        out[1] = 0x01;
        System.arraycopy(aacRaw, 0, out, 2, aacRaw.length);
        return out;
    }
}
