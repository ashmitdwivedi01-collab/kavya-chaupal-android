package com.kavyachaupal.app;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffXfermode;
import android.graphics.Rect;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.text.Layout;
import android.text.StaticLayout;
import android.text.TextPaint;

public class KavyaBroadcastOverlayRenderer {

    public static class OverlayState {
        public String frameId = "royal_gold";
        public boolean showLogo = false; // [v222 OPTIONAL LOGO]: Clean video by default; user toggles Kavya Chaupal logo ON/OFF anytime!
        public boolean showLiveBug = true;
        public boolean showLowerThird = true;
        public String lowerThirdStyle = "royal"; // "royal" | "tv"
        public String poetName = "काव्य चौपाल";
        public String city = "";
        public String poemTitle = "सजीव काव्य प्रसारण";
        public boolean showStagePoem = false;
        public String stagePoemTitle = "";
        public String stagePoemText = "";
        public String daadText = "";
        public long daadUntilMs = 0L;
        // [v273 OPTIONAL ZERO-QUOTA ACTIVE-STANZA CAPTION BAR (OFF BY DEFAULT)]
        public boolean showCaptionBar = false;
        public String captionText = "";
    }

    private final Object logoLock = new Object();
    private Bitmap logoBitmap;

    public KavyaBroadcastOverlayRenderer(Context ctx) {
        Bitmap bmp = null;
        try {
            bmp = BitmapFactory.decodeResource(ctx.getResources(), R.mipmap.ic_launcher);
        } catch (Throwable ignored) {}
        this.logoBitmap = bmp;
    }

    public Bitmap render(int w, int h, OverlayState st) {
        int bw = Math.max(360, Math.min(1280, w));
        int bh = Math.max(360, Math.min(1280, h));
        // Keep exact aspect ratio of broadcast output so text/circles are never distorted!
        if (w > 0 && h > 0) {
            float scale = Math.min(1f, 1080f / Math.max(w, h));
            bw = Math.max(360, Math.round(w * scale));
            bh = Math.max(360, Math.round(h * scale));
        }
        Bitmap out = Bitmap.createBitmap(bw, bh, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(out);
        c.drawColor(Color.TRANSPARENT, PorterDuff.Mode.CLEAR);
        if (st == null) return out;

        float u = Math.min(bw, bh) / 720f; // normalized scale unit (1.0 at 720p short side)

        // 1. Frame Border & Ornamental Corners
        drawFrame(c, bw, bh, u, st.frameId != null ? st.frameId : "royal_gold");

        // 2. Top-Right Official Kavya Chaupal Logo Watermark + LIVE TV Bug
        if (st.showLogo) {
            drawBrandWatermark(c, bw, bh, u, st.showLiveBug);
        }

        // 3. Stage Poem Card (Upper-Right or Center-Right floating royal card)
        if (st.showStagePoem && st.stagePoemText != null && !st.stagePoemText.trim().isEmpty()) {
            drawStagePoemCard(c, bw, bh, u, st.stagePoemTitle, st.stagePoemText);
        }

        // 4. Live Daad Floating Pill (temporary 3.5s applause badge)
        if (st.daadText != null && !st.daadText.isEmpty() && System.currentTimeMillis() < st.daadUntilMs) {
            drawDaadBadge(c, bw, bh, u, st.daadText);
        }

        // 5. TV Broadcast Lower-Third Nameplate (नाम-पट्टी)
        boolean hasLt = st.showLowerThird && ((st.poetName != null && !st.poetName.trim().isEmpty()) || (st.poemTitle != null && !st.poemTitle.trim().isEmpty()));
        if (hasLt) {
            drawLowerThird(c, bw, bh, u, st);
        }

        // 6. Optional Active-Stanza Cinema Caption Bar (strictly OFF by default; cleanly positioned above lower-third!)
        if (st.showCaptionBar && st.captionText != null && !st.captionText.trim().isEmpty()) {
            drawCaptionBar(c, bw, bh, u, st.captionText, hasLt, "cinema_bars".equals(st.frameId));
        }

        return out;
    }

    private void drawFrame(Canvas c, int w, int h, float u, String fid) {
        if ("clean".equals(fid)) return;

        if ("cinema_bars".equals(fid)) {
            Paint barP = new Paint(Paint.ANTI_ALIAS_FLAG);
            barP.setColor(Color.BLACK);
            float bh = h * 0.105f;
            c.drawRect(0, 0, w, bh, barP);
            c.drawRect(0, h - bh, w, h, barP);
            Paint lineP = new Paint(Paint.ANTI_ALIAS_FLAG);
            lineP.setColor(Color.parseColor("#88F3D47E"));
            lineP.setStrokeWidth(Math.max(1.5f, 1.5f * u));
            c.drawLine(0, bh, w, bh, lineP);
            c.drawLine(0, h - bh, w, h - bh, lineP);
            return;
        }

        int c1 = Color.parseColor("#F7DC8B");
        int c2 = Color.parseColor("#C6922C");
        int innerCol = Color.parseColor("#77FFF0B8");
        String badge = "";

        if ("royal_gold".equals(fid)) {
            badge = "👑 काव्य चौपाल मंच";
        } else if ("deepotsav".equals(fid)) {
            c1 = Color.parseColor("#FDE047"); c2 = Color.parseColor("#EA580C");
            badge = "🪔 दीपोत्सव काव्य संध्या";
        } else if ("tv_news".equals(fid)) {
            c1 = Color.parseColor("#EF4444"); c2 = Color.parseColor("#991B1B");
            innerCol = Color.parseColor("#AAF7DC8B");
            badge = "📺 काव्य चौपाल LIVE TV";
        } else if ("kavi_sammelan".equals(fid)) {
            c1 = Color.parseColor("#F5CA63"); c2 = Color.parseColor("#7B1620");
            badge = "🏛️ अखिल भारतीय कवि सम्मेलन";
        } else if ("manuscript".equals(fid)) {
            c1 = Color.parseColor("#F5E2B8"); c2 = Color.parseColor("#B47926");
            badge = "📜 साहित्यिक पांडुलिपि";
        } else if ("mehfil_night".equals(fid)) {
            c1 = Color.parseColor("#C4B5FD"); c2 = Color.parseColor("#6D28D9");
            innerCol = Color.parseColor("#99F7DC8B");
            badge = "🌙 शब-ए-ग़ज़ल महफ़िल";
        } else if ("lotus_grace".equals(fid)) {
            c1 = Color.parseColor("#FBCFE8"); c2 = Color.parseColor("#BE185D");
            badge = "🪷 काव्य चौपाल साहित्य";
        } else if ("tiranga_pride".equals(fid)) {
            Paint tr = new Paint(Paint.ANTI_ALIAS_FLAG);
            float pad = 12f * u;
            float th = 6f * u;
            tr.setColor(Color.parseColor("#FF9933"));
            c.drawRect(pad, pad, w - pad, pad + th, tr);
            tr.setColor(Color.WHITE);
            c.drawRect(pad, pad + th, w - pad, pad + th * 2f, tr);
            tr.setColor(Color.parseColor("#138808"));
            c.drawRect(pad, h - pad - th, w - pad, h - pad, tr);
            // [v222 ZERO-THEME-TAG]: Never burn frame theme name into recorded video!
            return;
        }

        // Subtle studio vignette along top/bottom edges for TV polish
        Paint vig = new Paint(Paint.ANTI_ALIAS_FLAG);
        vig.setShader(new LinearGradient(0, 0, 0, h * 0.14f, Color.parseColor("#66000000"), Color.TRANSPARENT, Shader.TileMode.CLAMP));
        c.drawRect(0, 0, w, h * 0.14f, vig);
        vig.setShader(new LinearGradient(0, h * 0.80f, 0, h, Color.TRANSPARENT, Color.parseColor("#88000000"), Shader.TileMode.CLAMP));
        c.drawRect(0, h * 0.80f, w, h, vig);

        // Outer metallic frame border
        float pad = 16f * u;
        Paint outerP = new Paint(Paint.ANTI_ALIAS_FLAG);
        outerP.setStyle(Paint.Style.STROKE);
        outerP.setStrokeWidth(Math.max(3f, 4.5f * u));
        outerP.setShader(new LinearGradient(0, 0, w, h, c1, c2, Shader.TileMode.CLAMP));
        c.drawRoundRect(new RectF(pad, pad, w - pad, h - pad), 22f * u, 22f * u, outerP);

        // Inner hairline accent
        float pad2 = pad + 8f * u;
        Paint innerP = new Paint(Paint.ANTI_ALIAS_FLAG);
        innerP.setStyle(Paint.Style.STROKE);
        innerP.setStrokeWidth(Math.max(1.2f, 1.6f * u));
        innerP.setColor(innerCol);
        c.drawRoundRect(new RectF(pad2, pad2, w - pad2, h - pad2), 16f * u, 16f * u, innerP);

        // Royal Corner Brackets (TL, TR, BL, BR)
        Paint corP = new Paint(Paint.ANTI_ALIAS_FLAG);
        corP.setStyle(Paint.Style.STROKE);
        corP.setStrokeCap(Paint.Cap.ROUND);
        corP.setStrokeWidth(Math.max(4f, 6f * u));
        corP.setColor(c1);
        float cl = 34f * u;
        float cp = pad + 2f * u;
        c.drawLine(cp, cp + cl, cp, cp, corP); c.drawLine(cp, cp, cp + cl, cp, corP);
        c.drawLine(w - cp - cl, cp, w - cp, cp, corP); c.drawLine(w - cp, cp, w - cp, cp + cl, corP);
        c.drawLine(cp, h - cp - cl, cp, h - cp, corP); c.drawLine(cp, h - cp, cp + cl, h - cp, corP);
        c.drawLine(w - cp - cl, h - cp, w - cp, h - cp, corP); c.drawLine(w - cp, h - cp - cl, w - cp, h - cp, corP);

        // [v222 ZERO-THEME-TAG]: Frame theme name is shown only in selector UI/toast — NEVER permanently burned into recorded video!
    }

    private void drawTopCenterBadge(Canvas c, int w, float u, String text, int bgCol, int strokeCol) {
        Paint tp = new Paint(Paint.ANTI_ALIAS_FLAG);
        tp.setColor(Color.parseColor("#FFF9EC"));
        tp.setTextSize(18f * u);
        tp.setTypeface(Typeface.create(Typeface.SERIF, Typeface.BOLD));
        float tw = tp.measureText(text);
        float px = 18f * u;
        float ph = 34f * u;
        float bx = (w - tw - px * 2f) / 2f;
        float by = 24f * u;
        RectF r = new RectF(bx, by, bx + tw + px * 2f, by + ph);

        Paint bp = new Paint(Paint.ANTI_ALIAS_FLAG);
        bp.setColor(bgCol);
        c.drawRoundRect(r, ph / 2f, ph / 2f, bp);
        Paint sp = new Paint(Paint.ANTI_ALIAS_FLAG);
        sp.setStyle(Paint.Style.STROKE);
        sp.setStrokeWidth(Math.max(1.5f, 1.8f * u));
        sp.setColor(strokeCol);
        c.drawRoundRect(r, ph / 2f, ph / 2f, sp);

        tp.setTextAlign(Paint.Align.CENTER);
        Paint.FontMetrics fm = tp.getFontMetrics();
        float ty = r.centerY() - (fm.ascent + fm.descent) / 2f;
        c.drawText(text, r.centerX(), ty, tp);
    }

    private void drawBrandWatermark(Canvas c, int w, int h, float u, boolean showLive) {
        float pad = 32f * u;
        float boxH = 54f * u;
        float logoR = 22f * u;

        Paint titleP = new Paint(Paint.ANTI_ALIAS_FLAG);
        titleP.setColor(Color.parseColor("#FEF08A"));
        titleP.setTextSize(19f * u);
        titleP.setTypeface(Typeface.create(Typeface.SERIF, Typeface.BOLD));
        String brandTxt = "काव्य चौपाल";
        float bwTxt = titleP.measureText(brandTxt);

        float pillW = logoR * 2f + bwTxt + (showLive ? 78f * u : 24f * u);
        float rx = w - pad - pillW;
        float ry = 70f * u;
        RectF pill = new RectF(rx, ry, rx + pillW, ry + boxH);

        Paint bgP = new Paint(Paint.ANTI_ALIAS_FLAG);
        bgP.setShader(new LinearGradient(pill.left, pill.top, pill.right, pill.bottom,
            Color.parseColor("#D94A0B12"), Color.parseColor("#CC1F0508"), Shader.TileMode.CLAMP));
        c.drawRoundRect(pill, boxH / 2f, boxH / 2f, bgP);

        Paint stP = new Paint(Paint.ANTI_ALIAS_FLAG);
        stP.setStyle(Paint.Style.STROKE);
        stP.setStrokeWidth(Math.max(1.5f, 2f * u));
        stP.setColor(Color.parseColor("#E8C068"));
        c.drawRoundRect(pill, boxH / 2f, boxH / 2f, stP);

        // Circular Logo Seal
        float cx = pill.left + boxH / 2f;
        float cy = pill.centerY();
        Paint wCircle = new Paint(Paint.ANTI_ALIAS_FLAG);
        wCircle.setColor(Color.WHITE);
        c.drawCircle(cx, cy, logoR, wCircle);
        synchronized (logoLock) {
            if (logoBitmap != null && !logoBitmap.isRecycled()) {
                c.save();
                Path clip = new Path();
                clip.addCircle(cx, cy, logoR - 1.5f * u, Path.Direction.CW);
                c.clipPath(clip);
                RectF dst = new RectF(cx - logoR, cy - logoR, cx + logoR, cy + logoR);
                c.drawBitmap(logoBitmap, null, dst, new Paint(Paint.FILTER_BITMAP_FLAG | Paint.ANTI_ALIAS_FLAG));
                c.restore();
            }
        }
        Paint ringP = new Paint(Paint.ANTI_ALIAS_FLAG);
        ringP.setStyle(Paint.Style.STROKE);
        ringP.setStrokeWidth(2f * u);
        ringP.setColor(Color.parseColor("#F7DC8B"));
        c.drawCircle(cx, cy, logoR, ringP);

        // Brand Name
        Paint.FontMetrics fm = titleP.getFontMetrics();
        float textY = pill.centerY() - (fm.ascent + fm.descent) / 2f;
        c.drawText(brandTxt, cx + logoR + 9f * u, textY, titleP);

        // TV Red LIVE Pill
        if (showLive) {
            float lx = cx + logoR + 15f * u + bwTxt;
            RectF liveR = new RectF(lx, pill.centerY() - 12f * u, pill.right - 8f * u, pill.centerY() + 12f * u);
            Paint lBg = new Paint(Paint.ANTI_ALIAS_FLAG);
            lBg.setColor(Color.parseColor("#DC2626"));
            c.drawRoundRect(liveR, 12f * u, 12f * u, lBg);
            Paint lTxt = new Paint(Paint.ANTI_ALIAS_FLAG);
            lTxt.setColor(Color.WHITE);
            lTxt.setTextSize(12.5f * u);
            lTxt.setTypeface(Typeface.DEFAULT_BOLD);
            lTxt.setTextAlign(Paint.Align.CENTER);
            Paint.FontMetrics lfm = lTxt.getFontMetrics();
            c.drawText("● LIVE", liveR.centerX(), liveR.centerY() - (lfm.ascent + lfm.descent) / 2f, lTxt);
        }
    }

    private void drawLowerThird(Canvas c, int w, int h, float u, OverlayState st) {
        boolean isTv = "tv".equalsIgnoreCase(st.lowerThirdStyle);
        boolean isLand = (w > h);
        float marginX = (isLand ? 28f : 26f) * u;
        float barH = (isLand ? 70f : 78f) * u;
        float barW = Math.min(w - marginX * 2f, w * (isLand ? 0.44f : 0.72f));
        float bx = marginX;
        float by = h - (isLand ? 34f : 86f) * u - barH;
        RectF box = new RectF(bx, by, bx + barW, by + barH);

        Paint bgP = new Paint(Paint.ANTI_ALIAS_FLAG);
        if (isTv) {
            bgP.setShader(new LinearGradient(box.left, box.top, box.right, box.top,
                Color.parseColor("#E6991B1B"), Color.parseColor("#DD1E1B4B"), Shader.TileMode.CLAMP));
        } else {
            bgP.setShader(new LinearGradient(box.left, box.top, box.right, box.bottom,
                Color.parseColor("#EB5B1118"), Color.parseColor("#E024060B"), Shader.TileMode.CLAMP));
        }
        c.drawRoundRect(box, 16f * u, 16f * u, bgP);

        // Left vertical golden accent bar
        Paint accP = new Paint(Paint.ANTI_ALIAS_FLAG);
        accP.setShader(new LinearGradient(box.left, box.top, box.left, box.bottom,
            Color.parseColor("#FFF2B2"), Color.parseColor("#D2820D"), Shader.TileMode.CLAMP));
        c.drawRoundRect(new RectF(box.left, box.top, box.left + 9f * u, box.bottom), 6f * u, 6f * u, accP);

        Paint borderP = new Paint(Paint.ANTI_ALIAS_FLAG);
        borderP.setStyle(Paint.Style.STROKE);
        borderP.setStrokeWidth(Math.max(1.6f, 2.2f * u));
        borderP.setColor(isTv ? Color.parseColor("#FCA5A5") : Color.parseColor("#F3D47E"));
        c.drawRoundRect(box, 16f * u, 16f * u, borderP);

        // [v192 CLEAN LOWER-THIRD SEPARATOR]: Never prepend orphan " • " when poetName is empty!
        String poetClean = (st.poetName != null ? st.poetName.trim() : "");
        String cityClean = (st.city != null ? st.city.trim() : "");
        String line1 = poetClean;
        if (!cityClean.isEmpty()) {
            line1 = line1.isEmpty() ? cityClean : (line1 + "  •  " + cityClean);
        }
        String line2 = (st.poemTitle != null ? st.poemTitle.trim() : "");

        Paint p1 = new Paint(Paint.ANTI_ALIAS_FLAG);
        p1.setColor(Color.parseColor("#FEF08A"));
        p1.setTextSize(25f * u);
        p1.setTypeface(Typeface.create(Typeface.SERIF, Typeface.BOLD));
        p1.setShadowLayer(4f * u, 0f, 2f * u, Color.parseColor("#AA000000"));

        Paint p2 = new Paint(Paint.ANTI_ALIAS_FLAG);
        p2.setColor(Color.parseColor("#FFFDF7"));
        p2.setTextSize(18f * u);
        p2.setTypeface(Typeface.DEFAULT_BOLD);

        float textLeft = box.left + 22f * u;
        float maxW = box.width() - 34f * u;
        c.drawText(ellipsize(line1, p1, maxW), textLeft, box.top + (isLand ? 31f : 35f) * u, p1);
        if (!line2.isEmpty()) {
            c.drawText(ellipsize(line2, p2, maxW), textLeft, box.top + (isLand ? 56f : 63f) * u, p2);
        }
    }

    private void drawStagePoemCard(Canvas c, int w, int h, float u, String title, String body) {
        float cardW = Math.min(w * 0.56f, 440f * u);
        float pad = 16f * u;
        TextPaint bodyP = new TextPaint(Paint.ANTI_ALIAS_FLAG);
        bodyP.setColor(Color.parseColor("#FFFDF7"));
        bodyP.setTextSize(17.5f * u);
        bodyP.setTypeface(Typeface.SERIF);

        String clipped = body.trim();
        String[] lines = clipped.split("\\n+");
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < Math.min(lines.length, 6); i++) {
            if (i > 0) sb.append("\n");
            sb.append(lines[i].trim());
        }
        int innerW = Math.max(100, Math.round(cardW - pad * 2f));
        StaticLayout sl = StaticLayout.Builder.obtain(sb.toString(), 0, sb.length(), bodyP, innerW)
            .setAlignment(Layout.Alignment.ALIGN_CENTER)
            .setLineSpacing(4f * u, 1.15f)
            .setMaxLines(8)
            .build();

        float hdrH = (title != null && !title.trim().isEmpty()) ? 32f * u : 0f;
        float cardH = pad * 2f + hdrH + sl.getHeight();
        float cx = 30f * u;
        float cy = 142f * u;
        RectF r = new RectF(cx, cy, cx + cardW, cy + cardH);

        Paint bg = new Paint(Paint.ANTI_ALIAS_FLAG);
        bg.setColor(Color.parseColor("#CC26070D"));
        c.drawRoundRect(r, 18f * u, 18f * u, bg);

        Paint brd = new Paint(Paint.ANTI_ALIAS_FLAG);
        brd.setStyle(Paint.Style.STROKE);
        brd.setStrokeWidth(2f * u);
        brd.setColor(Color.parseColor("#DDF3D47E"));
        c.drawRoundRect(r, 18f * u, 18f * u, brd);

        if (hdrH > 0f) {
            Paint tp = new Paint(Paint.ANTI_ALIAS_FLAG);
            tp.setColor(Color.parseColor("#F7DC8B"));
            tp.setTextSize(18f * u);
            tp.setTypeface(Typeface.create(Typeface.SERIF, Typeface.BOLD));
            tp.setTextAlign(Paint.Align.CENTER);
            c.drawText("✦ " + ellipsize(title.trim(), tp, innerW - 10f * u) + " ✦", r.centerX(), cy + pad + 16f * u, tp);
        }

        c.save();
        c.translate(cx + pad, cy + pad + hdrH);
        sl.draw(c);
        c.restore();
    }

    private void drawCaptionBar(Canvas c, int w, int h, float u, String rawCap, boolean hasLowerThird, boolean hasCinemaBars) {
        String[] rawLines = rawCap.trim().split("\\n+");
        StringBuilder sb = new StringBuilder();
        int count = 0;
        for (String ln : rawLines) {
            String t = ln.trim();
            if (t.isEmpty()) continue;
            if (count > 0) sb.append("\n");
            sb.append(t);
            count++;
            if (count >= 2) break;
        }
        if (count == 0) return;

        boolean isLand = (w > h);
        float padX = 24f * u;
        float padY = 14f * u;
        float maxBoxW = w * (isLand ? 0.78f : 0.88f);
        TextPaint tp = new TextPaint(Paint.ANTI_ALIAS_FLAG);
        tp.setColor(Color.parseColor("#FFFDF7"));
        tp.setTextSize((isLand ? 24f : 23f) * u);
        tp.setTypeface(Typeface.create(Typeface.SERIF, Typeface.BOLD));
        tp.setShadowLayer(4f * u, 0f, 1.5f * u, Color.parseColor("#CC000000"));

        float maxTextW = 0f;
        for (String ln : sb.toString().split("\\n")) {
            maxTextW = Math.max(maxTextW, tp.measureText(ln));
        }
        float boxW = Math.min(maxBoxW, Math.max(260f * u, maxTextW + padX * 2f));
        int innerW = Math.max(120, Math.round(boxW - padX * 2f));
        StaticLayout sl = StaticLayout.Builder.obtain(sb.toString(), 0, sb.length(), tp, innerW)
            .setAlignment(Layout.Alignment.ALIGN_CENTER)
            .setLineSpacing(4f * u, 1.18f)
            .setMaxLines(3)
            .build();

        float boxH = sl.getHeight() + padY * 2f;
        // [v274 EXACT ZERO-OVERLAP CLEARANCE]: drawLowerThird top sits at h - (isLand ? 104u : 164u); guarantee 16u crisp gap above it!
        float cinemaFloor = hasCinemaBars ? (h * 0.115f + 12f * u) : (isLand ? 34f * u : 86f * u);
        float ltTopFromBottom = hasLowerThird ? ((isLand ? 104f : 164f) * u + 16f * u) : 0f;
        float baseBot = Math.max(cinemaFloor, ltTopFromBottom);
        float left = (w - boxW) / 2f;
        float top = Math.max(110f * u, h - boxH - baseBot);
        RectF r = new RectF(left, top, left + boxW, top + boxH);

        Paint bg = new Paint(Paint.ANTI_ALIAS_FLAG);
        bg.setColor(Color.parseColor("#D614040A"));
        c.drawRoundRect(r, 16f * u, 16f * u, bg);

        Paint brd = new Paint(Paint.ANTI_ALIAS_FLAG);
        brd.setStyle(Paint.Style.STROKE);
        brd.setStrokeWidth(2f * u);
        brd.setColor(Color.parseColor("#D9F7DC8B"));
        c.drawRoundRect(r, 16f * u, 16f * u, brd);

        c.save();
        c.translate(left + padX, top + padY);
        sl.draw(c);
        c.restore();
    }

    private void drawDaadBadge(Canvas c, int w, int h, float u, String daad) {
        Paint tp = new Paint(Paint.ANTI_ALIAS_FLAG);
        tp.setColor(Color.parseColor("#FFFDF7"));
        tp.setTextSize(24f * u);
        tp.setTypeface(Typeface.create(Typeface.SERIF, Typeface.BOLD));
        // [v206 SAFE DAAD ELLIPSIZE & CLAMP]: Never clip long Daad badges off the left edge!
        String safeDaad = ellipsize(daad, tp, Math.min(w * 0.65f, 460f * u));
        float tw = tp.measureText(safeDaad);
        float px = 22f * u;
        float ph = 48f * u;
        float rx = Math.max(24f * u, w - 34f * u - (tw + px * 2f));
        // [v104] Upper-right clean broadcast slot (right below logo — 100% visible even while Studio Drawer is open!)
        float ry = (w > h) ? (122f * u) : (148f * u);
        RectF pill = new RectF(rx, ry, rx + tw + px * 2f, ry + ph);

        Paint bg = new Paint(Paint.ANTI_ALIAS_FLAG);
        bg.setShader(new LinearGradient(pill.left, pill.top, pill.right, pill.bottom,
            Color.parseColor("#E67B1620"), Color.parseColor("#E6C68216"), Shader.TileMode.CLAMP));
        c.drawRoundRect(pill, ph / 2f, ph / 2f, bg);

        Paint brd = new Paint(Paint.ANTI_ALIAS_FLAG);
        brd.setStyle(Paint.Style.STROKE);
        brd.setStrokeWidth(2.2f * u);
        brd.setColor(Color.parseColor("#FEF08A"));
        c.drawRoundRect(pill, ph / 2f, ph / 2f, brd);

        tp.setTextAlign(Paint.Align.CENTER);
        Paint.FontMetrics fm = tp.getFontMetrics();
        c.drawText(safeDaad, pill.centerX(), pill.centerY() - (fm.ascent + fm.descent) / 2f, tp);
    }

    // [v192 GRAPHEME-SAFE ELLIPSIZE & BITMAP RELEASE]: Uses TextUtils.ellipsize so Devanagari conjuncts & emojis never split mid-glyph!
    private String ellipsize(String s, Paint p, float maxW) {
        if (s == null || s.isEmpty()) return "";
        if (p.measureText(s) <= maxW) return s;
        try {
            CharSequence res = android.text.TextUtils.ellipsize(s, new TextPaint(p), Math.max(1f, maxW), android.text.TextUtils.TruncateAt.END);
            return res != null ? res.toString() : s;
        } catch (Throwable ignored) {
            return s;
        }
    }

    public void release() {
        synchronized (logoLock) {
            Bitmap b = logoBitmap;
            logoBitmap = null;
            if (b != null && !b.isRecycled()) {
                try { b.recycle(); } catch (Throwable ignored) {}
            }
        }
    }
}
