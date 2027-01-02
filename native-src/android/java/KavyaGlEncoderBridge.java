package com.kavyachaupal.app;

import android.graphics.Bitmap;
import android.graphics.SurfaceTexture;
import android.opengl.EGL14;
import android.opengl.EGLConfig;
import android.opengl.EGLContext;
import android.opengl.EGLDisplay;
import android.opengl.EGLExt;
import android.opengl.EGLSurface;
import android.opengl.GLES11Ext;
import android.opengl.GLES20;
import android.opengl.GLUtils;
import android.opengl.Matrix;
import android.os.Handler;
import android.os.HandlerThread;
import android.view.Surface;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.FloatBuffer;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

public class KavyaGlEncoderBridge {

    private static final int EGL_RECORDABLE_ANDROID = 0x3142;

    // Camera OES shader with Broadcast TV Studio Color Grading (Contrast + Saturation + Subtle Warm Glow!)
    private static final String CAM_VERT_SHADER =
        "uniform mat4 uMvpMatrix;\n" +
        "uniform mat4 uUprightMvp;\n" +
        "uniform mat4 uTexMatrix;\n" +
        "attribute vec4 aPosition;\n" +
        "attribute vec4 aTexCoord;\n" +
        "varying vec2 vTexCoord;\n" +
        "varying vec2 vScreenUv;\n" +
        "void main() {\n" +
        "  gl_Position = uMvpMatrix * aPosition;\n" +
        "  vTexCoord = (uTexMatrix * aTexCoord).xy;\n" +
        "  vec4 upPos = uUprightMvp * aPosition;\n" +
        "  vScreenUv = vec2(upPos.x * 0.5 + 0.5, 0.5 - upPos.y * 0.5);\n" +
        "}\n";

    private static final String CAM_FRAG_SHADER =
        "#extension GL_OES_EGL_image_external : require\n" +
        "#ifdef GL_FRAGMENT_PRECISION_HIGH\n" +
        "precision highp float;\n" +
        "#else\n" +
        "precision mediump float;\n" +
        "#endif\n" +
        "varying vec2 vTexCoord;\n" +
        "varying vec2 vScreenUv;\n" +
        "uniform samplerExternalOES sTexture;\n" +
        "uniform int uFilterMode;\n" + // 0=Reels Natural HD, 1=Soft Glow, 2=Royal Cinema, 3=Pure Stock Camera
        "uniform vec2 uTexelSize;\n" +
        "uniform float uSharpStrength;\n" +
        "uniform float uBeautyLevel;\n" +
        "uniform int uAutoLight;\n" +
        "uniform int uIsUltraRes;\n" +
        "uniform int uResTier;\n" +       // [v299 4-TIER SHADER]: 0=<=720p, 1=1080p/20:9, 2=2K/1440p, 3=4K/8K
        "uniform float uSceneBright;\n" +  // [v299 PHYSICAL EV BRIGHTNESS]: 0=dark high-ISO room, 1=bright indoor/daylight
        "uniform int uIsPreview;\n" +     // [v295 ZERO-STUTTER 30FPS DUAL-SURFACE BUDGET]: Encoder gets 100% max quality; preview while recording uses half taps!
        "uniform float uDehazeLevel;\n" + // [v284 SUNLIGHT ANTI-GLARE & VEILING-HAZE REMOVAL]
        "uniform float uBokehLevel;\n" +  // [v284 CINEMA PORTRAIT BOKEH (12-TAP VOGEL DISC)]
        "uniform vec4 uFaceRect;\n" +     // (cx, cy, rw, rh) smoothed upright face box
        "void main() {\n" +
        "  vec3 c = texture2D(sTexture, vTexCoord).rgb;\n" +
        "  if (uFilterMode == 3 && uBeautyLevel <= 0.05 && uAutoLight == 0 && uSharpStrength <= 0.01) { if (uDehazeLevel <= 0.02 && uBokehLevel <= 0.02) { gl_FragColor = vec4(c, 1.0); return; } }\n" +
        "  vec3 col = c;\n" +
        "  vec3 lumaW = vec3(0.299, 0.587, 0.114);\n" +
        "  // [v288 IMMUTABLE RAW LUMA]: Keeps raw sensor luma separate from dehazed luma so sharpening & bokeh edge-protection have ZERO flat-surface bias!\n" +
        "  float rawLc = dot(c, lumaW);\n" +
        "  // [v295 EARLY-BRANCH BOKEH MASK]: Computes fgMask BEFORE Denoise/Beauty/Sharpen so pure background skips 16-20 wasted OES texture fetches!\n" +
        "  float fgMask = 1.0;\n" +
        "  float bgAmt = 0.0;\n" +
        "  if (uBokehLevel > 0.02) {\n" +
        "    vec2 dh = (vScreenUv - uFaceRect.xy) / vec2(max(0.08, uFaceRect.z * 1.32), max(0.08, uFaceRect.w * 1.48));\n" +
        "    float headMask = 1.0 - smoothstep(0.76, 1.38, length(dh));\n" +
        "    vec2 bodyCtr = vec2(uFaceRect.x, uFaceRect.y + uFaceRect.w * 2.15);\n" +
        "    vec2 db = (vScreenUv - bodyCtr) / vec2(max(0.14, uFaceRect.z * 2.48), max(0.14, uFaceRect.w * 2.40));\n" +
        "    float bodyMask = 1.0 - smoothstep(0.72, 1.32, length(db));\n" +
        "    fgMask = clamp(max(headMask, bodyMask), 0.0, 1.0);\n" +
        "    bgAmt = (1.0 - fgMask) * uBokehLevel;\n" +
        "  }\n" +
        "  bool pureBokehBg = (uBokehLevel > 0.02 && fgMask < 0.05 && bgAmt > 0.84);\n" +
        "  float savedAmbLuma = rawLc;\n" +
        "  if (!pureBokehBg) {\n" +
        "    // [v101] Calibrated Indoor LED + Daylight Indian Skin-Tone Mask (rejects white walls, blue/green clothes & dark hair!)\n" +
        "    float isSkin = smoothstep(0.005, 0.052, c.r - c.g) * smoothstep(0.008, 0.082, c.r - c.b) * smoothstep(0.10, 0.24, rawLc) * (1.0 - smoothstep(0.86, 0.97, rawLc));\n" +
        "    // [v294 GPU SHADOW-ADAPTIVE EDGE-PRESERVING DENOISER] + [v296 SMOOTH-SKIN-FEATHER] + [v299 PER-TIER EV DENOISE]: Strong in dim high-ISO rooms, light in crisp daylight!\n" +
        "    if (uIsUltraRes == 0 && uIsPreview == 0) {\n" +
        "      float dnHi = (uResTier == 2) ? 0.52 : 0.66;\n" +
        "      float dnEvScale = 1.0 - (0.45 * uSceneBright);\n" +
        "      float darkNoiseW = (1.0 - smoothstep(0.24, dnHi, rawLc)) * (1.0 - smoothstep(0.20, 0.65, isSkin * uBeautyLevel)) * dnEvScale;\n" +
        "      if (darkNoiseW > 0.03) {\n" +
        "        vec2 dnStep = uTexelSize * 1.35;\n" +
        "        vec3 dn1 = texture2D(sTexture, vTexCoord + vec2(0.0, dnStep.y)).rgb;\n" +
        "        vec3 dn2 = texture2D(sTexture, vTexCoord - vec2(0.0, dnStep.y)).rgb;\n" +
        "        vec3 dn3 = texture2D(sTexture, vTexCoord + vec2(dnStep.x, 0.0)).rgb;\n" +
        "        vec3 dn4 = texture2D(sTexture, vTexCoord - vec2(dnStep.x, 0.0)).rgb;\n" +
        "        float wdn1 = 1.0 - smoothstep(0.022, 0.095, length(c - dn1));\n" +
        "        float wdn2 = 1.0 - smoothstep(0.022, 0.095, length(c - dn2));\n" +
        "        float wdn3 = 1.0 - smoothstep(0.022, 0.095, length(c - dn3));\n" +
        "        float wdn4 = 1.0 - smoothstep(0.022, 0.095, length(c - dn4));\n" +
        "        vec3 dnAvg = (c + dn1 * wdn1 + dn2 * wdn2 + dn3 * wdn3 + dn4 * wdn4) / (1.0 + wdn1 + wdn2 + wdn3 + wdn4);\n" +
        "        col = mix(col, dnAvg, darkNoiseW * 0.78);\n" +
        "      }\n" +
        "    }\n" +
        "    // [v289 BEAUTY-BEFORE-DEHAZE PIPELINE]: Smooths raw skin FIRST so Beauty NEVER overwrites Sunlight Anti-Glare on face!\n" +
        "    if (uBeautyLevel > 0.05 && isSkin > 0.03) {\n" +
        "      float bRad = (uIsUltraRes == 1 ? 3.8 : 2.0);\n" +
        "      if (uResTier == 2) bRad = 2.8;\n" +
        "      vec2 step1 = uTexelSize * bRad * 1.25;\n" +
        "      vec3 n1 = texture2D(sTexture, vTexCoord + vec2(0.0, step1.y)).rgb;\n" +
        "      vec3 s1 = texture2D(sTexture, vTexCoord - vec2(0.0, step1.y)).rgb;\n" +
        "      vec3 e1 = texture2D(sTexture, vTexCoord + vec2(step1.x, 0.0)).rgb;\n" +
        "      vec3 w1 = texture2D(sTexture, vTexCoord - vec2(step1.x, 0.0)).rgb;\n" +
        "      float wn1 = 1.0 - smoothstep(0.04, 0.19, abs(dot(c - n1, lumaW)));\n" +
        "      float ws1 = 1.0 - smoothstep(0.04, 0.19, abs(dot(c - s1, lumaW)));\n" +
        "      float we1 = 1.0 - smoothstep(0.04, 0.19, abs(dot(c - e1, lumaW)));\n" +
        "      float ww1 = 1.0 - smoothstep(0.04, 0.19, abs(dot(c - w1, lumaW)));\n" +
        "      float wSum = 1.0 + wn1 + ws1 + we1 + ww1;\n" +
        "      vec3 bAcc = c + n1 * wn1 + s1 * ws1 + e1 * we1 + w1 * ww1;\n" +
        "      if (uResTier <= 1 && uIsPreview == 0) {\n" +
        "        vec2 step2 = uTexelSize * 3.2;\n" +
        "        vec3 d1 = texture2D(sTexture, vTexCoord + vec2(step2.x, step2.y)).rgb;\n" +
        "        vec3 d2 = texture2D(sTexture, vTexCoord + vec2(-step2.x, step2.y)).rgb;\n" +
        "        vec3 d3 = texture2D(sTexture, vTexCoord + vec2(step2.x, -step2.y)).rgb;\n" +
        "        vec3 d4 = texture2D(sTexture, vTexCoord + vec2(-step2.x, -step2.y)).rgb;\n" +
        "        float wd1 = (1.0 - smoothstep(0.04, 0.18, abs(dot(c - d1, lumaW)))) * 0.85;\n" +
        "        float wd2 = (1.0 - smoothstep(0.04, 0.18, abs(dot(c - d2, lumaW)))) * 0.85;\n" +
        "        float wd3 = (1.0 - smoothstep(0.04, 0.18, abs(dot(c - d3, lumaW)))) * 0.85;\n" +
        "        float wd4 = (1.0 - smoothstep(0.04, 0.18, abs(dot(c - d4, lumaW)))) * 0.85;\n" +
        "        wSum += wd1 + wd2 + wd3 + wd4;\n" +
        "        bAcc += d1 * wd1 + d2 * wd2 + d3 * wd3 + d4 * wd4;\n" +
        "      }\n" +
        "      vec3 bAvg = bAcc / wSum;\n" +
        "      col = mix(col, bAvg, clamp(isSkin * uBeautyLevel * 0.94, 0.0, 0.92));\n" +
        "      col += vec3(0.055, 0.042, 0.030) * isSkin * uBeautyLevel * (1.0 - rawLc * 0.65);\n" +
        "      col = mix(col, col * vec3(1.022, 1.006, 0.992), isSkin * uBeautyLevel * 0.35);\n" +
        "    }\n" +
        "    // Skin-Masked Micro-Sharpening (pure rawLc vs raw neighbors -> zero flat-surface halo!)\n" +
        "    if (uIsUltraRes == 0 && uSharpStrength > 0.01) {\n" +
        "      vec2 sStep = uTexelSize * 1.15;\n" +
        "      vec3 sn = texture2D(sTexture, vTexCoord + vec2(0.0, sStep.y)).rgb;\n" +
        "      vec3 ss = texture2D(sTexture, vTexCoord - vec2(0.0, sStep.y)).rgb;\n" +
        "      vec3 se = texture2D(sTexture, vTexCoord + vec2(sStep.x, 0.0)).rgb;\n" +
        "      vec3 sw = texture2D(sTexture, vTexCoord - vec2(sStep.x, 0.0)).rgb;\n" +
        "      vec3 avg4 = (sn + ss + se + sw) * 0.25;\n" +
        "      float detail = rawLc - dot(avg4, lumaW);\n" +
        "      float nonSkinMask = 1.0 - (isSkin * 0.88);\n" +
        "      // [v294 NOISE-PROOF SHARPENING] + [v299 EV-GATED CRISP CLARITY]: Sharp eyes/beard in good light, calm in dark high-ISO rooms!\n" +
        "      float brightGate = smoothstep(0.14, 0.36, rawLc) * (0.35 + 0.65 * uSceneBright);\n" +
        "      float delta = sign(detail) * max(0.0, abs(detail) - 0.024) * uSharpStrength * nonSkinMask * brightGate * 0.92;\n" +
        "      col = clamp(col + vec3(delta), 0.0, 1.0);\n" +
        "    }\n" +
        "    // [v284 SUNLIGHT ANTI-GLARE & BACKLIT VEIL DE-HAZE]: Uniformly dehazes smoothed skin, hair & background!\n" +
        "    if (uDehazeLevel > 0.02) {\n" +
        "      vec2 dStp = uTexelSize * (uIsUltraRes == 1 ? 14.0 : 8.5);\n" +
        "      vec3 g1 = texture2D(sTexture, vTexCoord + vec2( dStp.x,  dStp.y)).rgb;\n" +
        "      vec3 g2 = texture2D(sTexture, vTexCoord + vec2(-dStp.x,  dStp.y)).rgb;\n" +
        "      vec3 g3 = texture2D(sTexture, vTexCoord + vec2( dStp.x, -dStp.y)).rgb;\n" +
        "      vec3 g4 = texture2D(sTexture, vTexCoord + vec2(-dStp.x, -dStp.y)).rgb;\n" +
        "      savedAmbLuma = dot((g1 + g2 + g3 + g4) * 0.25, lumaW);\n" +
        "      // [v299 EV-AWARE DARK-CHANNEL VEIL & RICH-BLACK RESTORATION]: Clears milky haze in sunlit & indoor glare while preserving dim-room brightness!\n" +
        "      float minCh = min(col.r, min(col.g, col.b));\n" +
        "      float sunGate = smoothstep(0.32, 0.72, savedAmbLuma);\n" +
        "      float wallProt = 1.0 - smoothstep(0.64, 0.90, minCh) * 0.62;\n" +
        "      float veilSub = clamp(smoothstep(0.055, 0.24, minCh) * wallProt * (0.115 + 0.095 * sunGate) * uSceneBright * uDehazeLevel, 0.0, 0.21);\n" +
        "      if (veilSub > 0.004 || sunGate > 0.02) {\n" +
        "        col = max(vec3(0.0), (col - vec3(veilSub)) / max(0.74, 1.0 - veilSub));\n" +
        "        float dlum = dot(col, lumaW);\n" +
        "        float hazeAct = smoothstep(0.015, 0.085, veilSub);\n" +
        "        col = mix(col, col * col * (3.0 - 2.0 * col), 0.16 * hazeAct);\n" +
        "        vec3 aces = clamp((col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14), 0.0, 1.0);\n" +
        "        float hiMask = smoothstep(0.70, 0.96, dlum) * sunGate;\n" +
        "        col = mix(col, aces, hiMask * 0.34 * uDehazeLevel);\n" +
        "        float mxC = max(col.r, max(col.g, col.b));\n" +
        "        float mnC = min(col.r, min(col.g, col.b));\n" +
        "        float satNow = mxC - mnC;\n" +
        "        float vibGain = 1.0 + (1.0 - clamp(satNow * 2.0, 0.0, 1.0)) * (0.08 + 0.10 * hazeAct) * uSceneBright * uDehazeLevel;\n" +
        "        col = mix(vec3(dot(col, lumaW)), col, vibGain);\n" +
        "      }\n" +
        "    }\n" +
        "    // Adaptive Low-Light Face Lift (works in ALL modes including Stock when user toggles Auto-Light ON!)\n" +
        "    if (uAutoLight == 1) {\n" +
        "      float lum = dot(col, lumaW);\n" +
        "      float shadowMask = 1.0 - smoothstep(0.16, 0.62, lum);\n" +
        "      col = col + (col - col * col) * (0.28 * shadowMask);\n" +
        "    }\n" +
        "    // Filmic Soft-Knee Highlight Protection above 0.76 (zero blown white lights!)\n" +
        "    if (uFilterMode != 3 || uAutoLight == 1 || uBeautyLevel > 0.05) {\n" +
        "      vec3 hiOver = max(vec3(0.0), col - vec3(0.76));\n" +
        "      col = col - hiOver + (hiOver / (vec3(1.0) + hiOver * 1.45));\n" +
        "    }\n" +
        "    if (uFilterMode == 0) {\n" +
        "      col = mix(col, col * col * (3.0 - 2.0 * col), 0.12);\n" +
        "      float l = dot(col, lumaW);\n" +
        "      col = mix(vec3(l), col, 1.08);\n" +
        "      col.r *= 1.015;\n" +
        "    } else if (uFilterMode == 1) {\n" +
        "      col = col + (col - col * col) * 0.16;\n" +
        "      float l = dot(col, lumaW);\n" +
        "      col = mix(vec3(l), col, 1.09);\n" +
        "      col.r *= 1.032; col.g *= 1.010; col.b *= 0.985;\n" +
        "    } else if (uFilterMode == 2) {\n" +
        "      col = mix(col, col * col * (3.0 - 2.0 * col), 0.22);\n" +
        "      float l = dot(col, lumaW);\n" +
        "      col = mix(vec3(l), col, 1.12);\n" +
        "      col.r *= 1.035; col.b *= 0.945;\n" +
        "    }\n" +
        "  }\n" +
        "  // [v284 TRUE CINEMA PORTRAIT BOKEH] + [v289 TONE-MATCHED BOKEH]: Encoder gets full 12-tap Vogel disc; active-rec preview uses fast 6-tap!\n" +
        "  if (uBokehLevel > 0.02 && fgMask < 0.96) {\n" +
        "    float maxRad = (uIsUltraRes == 1 ? 15.0 : 10.5) * bgAmt;\n" +
        "    vec3 bSum = c;\n" +
        "    float wTot = 1.0;\n" +
        "    // [v291 4K-30FPS ADAPTIVE BOKEH TAPS] + [v299 4-TIER]: Enc 12/10/8-tap, active-rec preview 6/5/4-tap!\n" +
        "    int bMax = (uIsPreview == 1) ? ((uResTier >= 3) ? 4 : ((uResTier == 2) ? 5 : 6)) : ((uResTier >= 3) ? 8 : ((uResTier == 2) ? 10 : 12));\n" +
        "    float bDen = float(bMax);\n" +
        "    for (int bi = 1; bi <= 12; bi++) {\n" +
        "      if (bi > bMax) break;\n" +
        "      float fk = float(bi);\n" +
        "      float ang = fk * 2.3999632;\n" +
        "      float rk = sqrt(fk / bDen) * maxRad;\n" +
        "      vec2 off = vec2(cos(ang), sin(ang)) * rk * uTexelSize;\n" +
        "      vec3 smp = texture2D(sTexture, vTexCoord + off).rgb;\n" +
        "      float sLum = dot(smp, lumaW);\n" +
        "      float orbW = 1.0 + 0.50 * pow(max(0.001, clamp(sLum, 0.0, 1.0)), 2.4);\n" +
        "      float edgeW = (fgMask > 0.18) ? (1.0 - 0.55 * smoothstep(0.28, 0.65, abs(sLum - rawLc))) : 1.0;\n" +
        "      float w = orbW * edgeW;\n" +
        "      bSum += smp * w;\n" +
        "      wTot += w;\n" +
        "    }\n" +
        "    vec3 bokehCol = bSum / wTot;\n" +
        "    float bkAmb = pureBokehBg ? dot(bokehCol, lumaW) : savedAmbLuma;\n" +
        "    if (uDehazeLevel > 0.02) {\n" +
        "      float bMin = min(bokehCol.r, min(bokehCol.g, bokehCol.b));\n" +
        "      float bSun = smoothstep(0.32, 0.72, bkAmb);\n" +
        "      float bWall = 1.0 - smoothstep(0.64, 0.90, bMin) * 0.62;\n" +
        "      float bVeil = clamp(smoothstep(0.055, 0.24, bMin) * bWall * (0.115 + 0.095 * bSun) * uSceneBright * uDehazeLevel, 0.0, 0.21);\n" +
        "      if (bVeil > 0.004 || bSun > 0.02) {\n" +
        "        bokehCol = max(vec3(0.0), (bokehCol - vec3(bVeil)) / max(0.74, 1.0 - bVeil));\n" +
        "        float bdl = dot(bokehCol, lumaW);\n" +
        "        float bHazeAct = smoothstep(0.015, 0.085, bVeil);\n" +
        "        bokehCol = mix(bokehCol, bokehCol * bokehCol * (3.0 - 2.0 * bokehCol), 0.16 * bHazeAct);\n" +
        "        vec3 bAces = clamp((bokehCol * (2.51 * bokehCol + 0.03)) / (bokehCol * (2.43 * bokehCol + 0.59) + 0.14), 0.0, 1.0);\n" +
        "        bokehCol = mix(bokehCol, bAces, smoothstep(0.70, 0.96, bdl) * 0.34 * bSun * uDehazeLevel);\n" +
        "        float bMx = max(bokehCol.r, max(bokehCol.g, bokehCol.b));\n" +
        "        float bMn = min(bokehCol.r, min(bokehCol.g, bokehCol.b));\n" +
        "        float bVib = 1.0 + (1.0 - clamp((bMx - bMn) * 2.0, 0.0, 1.0)) * (0.08 + 0.10 * bHazeAct) * uSceneBright * uDehazeLevel;\n" +
        "        bokehCol = mix(vec3(dot(bokehCol, lumaW)), bokehCol, bVib);\n" +
        "      }\n" +
        "    }\n" +
        "    if (uAutoLight == 1) {\n" +
        "      float bLum = dot(bokehCol, lumaW);\n" +
        "      bokehCol += (bokehCol - bokehCol * bokehCol) * (0.24 * (1.0 - smoothstep(0.16, 0.62, bLum)));\n" +
        "    }\n" +
        "    if (uFilterMode == 0) {\n" +
        "      bokehCol = mix(bokehCol, bokehCol * bokehCol * (3.0 - 2.0 * bokehCol), 0.12);\n" +
        "      bokehCol = mix(vec3(dot(bokehCol, lumaW)), bokehCol, 1.08); bokehCol.r *= 1.015;\n" +
        "    } else if (uFilterMode == 1) {\n" +
        "      bokehCol += (bokehCol - bokehCol * bokehCol) * 0.16;\n" +
        "      bokehCol = mix(vec3(dot(bokehCol, lumaW)), bokehCol, 1.09); bokehCol.r *= 1.032; bokehCol.g *= 1.010; bokehCol.b *= 0.985;\n" +
        "    } else if (uFilterMode == 2) {\n" +
        "      bokehCol = mix(bokehCol, bokehCol * bokehCol * (3.0 - 2.0 * bokehCol), 0.22);\n" +
        "      bokehCol = mix(vec3(dot(bokehCol, lumaW)), bokehCol, 1.12); bokehCol.r *= 1.035; bokehCol.b *= 0.945;\n" +
        "    }\n" +
        "    col = pureBokehBg ? bokehCol : mix(col, bokehCol, smoothstep(0.02, 0.85, bgAmt));\n" +
        "    col *= (1.0 - 0.13 * bgAmt);\n" +
        "  }\n" +
        "  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);\n" +
        "}\n";

    // Overlay 2D alpha-blended broadcast graphics shader (flip Y so Android Canvas top-down maps upright!)
    private static final String OVL_VERT_SHADER =
        "uniform mat4 uOvlMvpMatrix;\n" +
        "attribute vec4 aPosition;\n" +
        "attribute vec2 aTexCoord;\n" +
        "varying vec2 vTexCoord;\n" +
        "void main() {\n" +
        "  gl_Position = uOvlMvpMatrix * aPosition;\n" +
        "  vTexCoord = vec2(aTexCoord.x, 1.0 - aTexCoord.y);\n" +
        "}\n";

    private static final String OVL_FRAG_SHADER =
        "precision mediump float;\n" +
        "varying vec2 vTexCoord;\n" +
        "uniform sampler2D sOverlay;\n" +
        "void main() {\n" +
        "  gl_FragColor = texture2D(sOverlay, vTexCoord);\n" +
        "}\n";

    private static final float[] QUAD_POS = new float[]{
        -1f, -1f,  1f, -1f,  -1f,  1f,  1f,  1f
    };
    private static final float[] QUAD_TEX = new float[]{
        0f, 0f,  1f, 0f,  0f, 1f,  1f, 1f
    };

    private HandlerThread glThread;
    // [v283 THREAD-SAFE GL HANDLER]: volatile + local snapshot prevents UI-thread NPE when async stopThread calls release()!
    private volatile Handler glHandler;
    private EGLDisplay eglDisplay = EGL14.EGL_NO_DISPLAY;
    private EGLContext eglContext = EGL14.EGL_NO_CONTEXT;
    private EGLConfig eglConfig = null;
    private EGLSurface previewEglSurface = EGL14.EGL_NO_SURFACE;
    private EGLSurface encoderEglSurface = EGL14.EGL_NO_SURFACE;

    private int camProgram = 0;
    private int aPosLoc = -1, aTexLoc = -1, uMvpLoc = -1, uUprightMvpLoc = -1, uTexLoc = -1, uFilterLoc = -1, uTexelSizeLoc = -1, uSharpLoc = -1, uBeautyLoc = -1, uAutoLightLoc = -1, uIsUltraResLoc = -1, uResTierLoc = -1, uSceneBrightLoc = -1, uIsPreviewLoc = -1, uDehazeLoc = -1, uBokehLoc = -1, uFaceRectLoc = -1;
    private int oesTexId = 0;

    private int ovlProgram = 0;
    private int oPosLoc = -1, oTexLoc = -1, oMvpLoc = -1;
    private final float[] ovlMvpMatrix = new float[16];
    private int ovlTexId = 0;
    private volatile boolean hasOverlayTex = false;
    private volatile Bitmap pendingOverlayBmp = null;

    private FloatBuffer posBuf;
    private FloatBuffer texBuf;
    private final float[] stMatrix = new float[16];
    private final float[] mvpMatrix = new float[16];
    private final float[] uprightMvpMatrix = new float[16];

    private SurfaceTexture cameraSurfaceTexture;
    private Surface cameraInputSurface;
    private volatile int previewW = 720;
    private volatile int previewH = 1280;
    private volatile int encoderW = 720;
    private volatile int encoderH = 1280;
    private volatile int camBufW = 1920;
    private volatile int camBufH = 1080;
    private volatile boolean isFrontCam = true;
    private volatile boolean mirrorBroadcastOverride = true;
    private volatile boolean encoderPortraitRotate90 = false;
    private volatile int displayRotationDeg = 0;
    private volatile int extraRotationDeg = 0;
    private volatile int filterMode = 3; // 0=Reels HD, 1=Soft Glow, 2=Royal Cinema, 3=Pure Stock Camera
    private volatile int sharpnessLevel = 1; // 0=off, 1=denoised crisp(0.26 / 2K:0.20), 2=high crisp(0.45 / 2K:0.36)
    private volatile float beautyLevel = 0.0f; // 0.0=off (Pure Stock), 0.50=natural, 0.85=glow
    private volatile boolean autoLightEnabled = false;
    private volatile float dehazeLevel = 0.78f; // [v284 + v299] Default ON EV-aware anti-haze & rich-black protection!
    private volatile float sceneBright = 0.78f; // [v299] Physical EV brightness smoothed EMA (0=dark room, 1=bright/sunlit)
    private volatile float bokehLevel = 0.0f;   // 0.0=off, 0.55=soft cinema, 1.0=deep cinema portrait bokeh
    private volatile float faceCx = 0.50f, faceCy = 0.42f, faceRw = 0.17f, faceRh = 0.16f;
    private final Object overlayLock = new Object();
    private volatile boolean encodingActive = false;
    private volatile long streamStartNs = 0L;
    private volatile boolean released = false;

    public interface ReadyCallback {
        void onReady(Surface cameraSurface);
        void onError(String msg);
    }

    public void init(Surface previewSurface, int prevW, int prevH, int camW, int camH, ReadyCallback cb) {
        this.previewW = Math.max(2, prevW);
        this.previewH = Math.max(2, prevH);
        this.camBufW = Math.max(2, camW);
        this.camBufH = Math.max(2, camH);
        glThread = new HandlerThread("KavyaGlThread");
        glThread.start();
        glHandler = new Handler(glThread.getLooper());
        glHandler.post(() -> {
            try {
                setupEglAndShaders(previewSurface);
                if (cb != null) cb.onReady(cameraInputSurface);
            } catch (Throwable ex) {
                if (cb != null) cb.onError(ex.getMessage() != null ? ex.getMessage() : "GL प्रारंभ त्रुटि");
            }
        });
    }

    public void setCameraParams(int camW, int camH, boolean front, int displayDeg) {
        setCameraParamsSync(camW, camH, front, displayDeg, 0L);
    }

    // [v284 SYNC CAMERA BUFFER SIZE]: Guarantees SurfaceTexture buffer matches Camera2 size BEFORE createCaptureSession (zero HAL fallback blur!)
    public void setCameraParamsSync(int camW, int camH, boolean front, int displayDeg, long timeoutMs) {
        final int w = Math.max(2, camW);
        final int h = Math.max(2, camH);
        this.camBufW = w;
        this.camBufH = h;
        this.isFrontCam = front;
        this.displayRotationDeg = displayDeg;
        final Handler hGl = glHandler;
        if (hGl != null && !released) {
            if (timeoutMs > 0L && Thread.currentThread() != glThread) {
                final CountDownLatch latch = new CountDownLatch(1);
                hGl.post(() -> {
                    try {
                        if (cameraSurfaceTexture != null) cameraSurfaceTexture.setDefaultBufferSize(w, h);
                    } catch (Throwable ignored) {
                    } finally {
                        latch.countDown();
                    }
                });
                try { latch.await(timeoutMs, TimeUnit.MILLISECONDS); } catch (Throwable ignoredW) {}
            } else {
                hGl.post(() -> {
                    try {
                        if (cameraSurfaceTexture != null) cameraSurfaceTexture.setDefaultBufferSize(w, h);
                    } catch (Throwable ignored) {}
                });
            }
        }
    }

    public void setOverlayBitmap(Bitmap bmp) {
        Bitmap toDrop = null;
        synchronized (overlayLock) {
            if (this.pendingOverlayBmp != null && this.pendingOverlayBmp != bmp) {
                toDrop = this.pendingOverlayBmp;
            }
            this.pendingOverlayBmp = bmp;
        }
        // Only safe to recycle superseded pending bitmap that GL thread never took ownership of!
        if (toDrop != null && !toDrop.isRecycled()) {
            try { toDrop.recycle(); } catch (Throwable ignored) {}
        }
    }

    public void setFilterMode(int mode) { this.filterMode = Math.max(0, Math.min(3, mode)); }
    public int getFilterMode() { return this.filterMode; }
    public void setSharpnessLevel(int lvl) { this.sharpnessLevel = Math.max(0, Math.min(2, lvl)); }
    public int getSharpnessLevel() { return this.sharpnessLevel; }
    public void setBeautyLevel(float v) { this.beautyLevel = Math.max(0f, Math.min(1f, v)); }
    public float getBeautyLevel() { return this.beautyLevel; }
    public void setAutoLightEnabled(boolean on) { this.autoLightEnabled = on; }
    public boolean isAutoLightEnabled() { return this.autoLightEnabled; }
    public void setDehazeLevel(float v) { this.dehazeLevel = Math.max(0f, Math.min(1f, v)); }
    public float getDehazeLevel() { return this.dehazeLevel; }
    public void setBokehLevel(float v) { this.bokehLevel = Math.max(0f, Math.min(1f, v)); }
    public void updateSceneBrightSmooth(float raw) { float c = Math.max(0f, Math.min(1f, raw)); this.sceneBright = this.sceneBright * 0.88f + c * 0.12f; }
    public float getBokehLevel() { return this.bokehLevel; }
    public void updateFaceBoxSmooth(float cx, float cy, float rw, float rh) {
        float cxc = Math.max(0.18f, Math.min(0.82f, cx));
        float cyc = Math.max(0.16f, Math.min(0.76f, cy));
        float rwc = Math.max(0.11f, Math.min(0.32f, rw));
        float rhc = Math.max(0.11f, Math.min(0.32f, rh));
        this.faceCx = this.faceCx * 0.84f + cxc * 0.16f;
        this.faceCy = this.faceCy * 0.84f + cyc * 0.16f;
        this.faceRw = this.faceRw * 0.86f + rwc * 0.14f;
        this.faceRh = this.faceRh * 0.86f + rhc * 0.14f;
    }
    public void resetFaceBoxCenter() {
        this.faceCx = 0.50f; this.faceCy = 0.42f; this.faceRw = 0.17f; this.faceRh = 0.16f;
    }
    public void updateDisplayRotation(int displayDeg) { this.displayRotationDeg = displayDeg; }
    public void toggleMirrorOverride() { mirrorBroadcastOverride = !mirrorBroadcastOverride; }
    public void setMirrorBroadcastOverride(boolean val) { this.mirrorBroadcastOverride = val; }
    public void setEncoderPortraitRotate90(boolean on) { this.encoderPortraitRotate90 = on; }
    public boolean isMirrorOverrideActive() { return mirrorBroadcastOverride; }
    public void cycleExtraRotation() { extraRotationDeg = (extraRotationDeg + 90) % 360; }
    public int getExtraRotation() { return extraRotationDeg; }
    public void updatePreviewSize(int w, int h) { this.previewW = Math.max(2, w); this.previewH = Math.max(2, h); }

    public void attachEncoderSurface(Surface encSurface, int encW, int encH, long baseNs) {
        this.encoderW = Math.max(2, encW);
        this.encoderH = Math.max(2, encH);
        this.streamStartNs = baseNs;
        final Handler h = glHandler;
        if (h == null || released) return;
        h.post(() -> {
            try {
                detachEncoderSurfaceInternal();
                if (encSurface != null && eglDisplay != EGL14.EGL_NO_DISPLAY && eglConfig != null) {
                    encoderEglSurface = EGL14.eglCreateWindowSurface(eglDisplay, eglConfig, encSurface, new int[]{EGL14.EGL_NONE}, 0);
                    encodingActive = (encoderEglSurface != EGL14.EGL_NO_SURFACE);
                }
            } catch (Throwable ignored) { encodingActive = false; }
        });
    }

    public void detachEncoderSurface() {
        encodingActive = false;
        final Handler h = glHandler;
        if (h == null || released) return;
        h.post(this::detachEncoderSurfaceInternal);
    }

    // [v206 SYNC ENCODER SURFACE DETACH]: Guarantees GL unbinds & destroys encoderEglSurface before MediaCodec.signalEndOfInputStream()!
    public void detachEncoderSurfaceSync(long timeoutMs) {
        encodingActive = false;
        Handler h = glHandler;
        if (h == null || released) return;
        if (Thread.currentThread() == glThread) {
            detachEncoderSurfaceInternal();
            return;
        }
        final CountDownLatch latch = new CountDownLatch(1);
        h.post(() -> {
            try { detachEncoderSurfaceInternal(); } finally { latch.countDown(); }
        });
        try { latch.await(Math.max(50L, timeoutMs), TimeUnit.MILLISECONDS); } catch (InterruptedException ignored) {}
    }

    private void detachEncoderSurfaceInternal() {
        encodingActive = false;
        if (encoderEglSurface != EGL14.EGL_NO_SURFACE && eglDisplay != EGL14.EGL_NO_DISPLAY) {
            try {
                if (previewEglSurface != EGL14.EGL_NO_SURFACE && eglContext != EGL14.EGL_NO_CONTEXT) {
                    EGL14.eglMakeCurrent(eglDisplay, previewEglSurface, previewEglSurface, eglContext);
                } else {
                    EGL14.eglMakeCurrent(eglDisplay, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_CONTEXT);
                }
            } catch (Throwable ignoredMc) {}
            try { EGL14.eglDestroySurface(eglDisplay, encoderEglSurface); } catch (Throwable ignored) {}
            encoderEglSurface = EGL14.EGL_NO_SURFACE;
        }
    }

    public void replacePreviewSurface(Surface newPreview, int w, int h) {
        this.previewW = Math.max(2, w);
        this.previewH = Math.max(2, h);
        final Handler hGl = glHandler;
        if (hGl == null || released) return;
        hGl.post(() -> {
            if (eglDisplay == EGL14.EGL_NO_DISPLAY || eglConfig == null) return;
            try {
                if (previewEglSurface != EGL14.EGL_NO_SURFACE) {
                    EGL14.eglMakeCurrent(eglDisplay, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_CONTEXT);
                    EGL14.eglDestroySurface(eglDisplay, previewEglSurface);
                    previewEglSurface = EGL14.EGL_NO_SURFACE;
                }
                if (newPreview != null && newPreview.isValid()) {
                    previewEglSurface = EGL14.eglCreateWindowSurface(eglDisplay, eglConfig, newPreview, new int[]{EGL14.EGL_NONE}, 0);
                }
            } catch (Throwable ignored) {}
        });
    }

    private void setupEglAndShaders(Surface previewSurface) {
        eglDisplay = EGL14.eglGetDisplay(EGL14.EGL_DEFAULT_DISPLAY);
        if (eglDisplay == EGL14.EGL_NO_DISPLAY) throw new RuntimeException("EGL display नहीं मिला");
        int[] vers = new int[2];
        if (!EGL14.eglInitialize(eglDisplay, vers, 0, vers, 1)) throw new RuntimeException("EGL initialize विफल");

        int[] attribList = new int[]{
            EGL14.EGL_RED_SIZE, 8, EGL14.EGL_GREEN_SIZE, 8, EGL14.EGL_BLUE_SIZE, 8, EGL14.EGL_ALPHA_SIZE, 8,
            EGL14.EGL_RENDERABLE_TYPE, EGL14.EGL_OPENGL_ES2_BIT,
            EGL_RECORDABLE_ANDROID, 1,
            EGL14.EGL_NONE
        };
        EGLConfig[] configs = new EGLConfig[1];
        int[] numConfigs = new int[1];
        if (!EGL14.eglChooseConfig(eglDisplay, attribList, 0, configs, 0, 1, numConfigs, 0) || numConfigs[0] <= 0) {
            throw new RuntimeException("EGL config उपलब्ध नहीं");
        }
        eglConfig = configs[0];
        eglContext = EGL14.eglCreateContext(eglDisplay, eglConfig, EGL14.EGL_NO_CONTEXT, new int[]{EGL14.EGL_CONTEXT_CLIENT_VERSION, 2, EGL14.EGL_NONE}, 0);
        if (eglContext == EGL14.EGL_NO_CONTEXT) throw new RuntimeException("EGL context विफल");

        previewEglSurface = EGL14.eglCreateWindowSurface(eglDisplay, eglConfig, previewSurface, new int[]{EGL14.EGL_NONE}, 0);
        if (previewEglSurface == EGL14.EGL_NO_SURFACE) throw new RuntimeException("EGL preview surface विफल");
        if (!EGL14.eglMakeCurrent(eglDisplay, previewEglSurface, previewEglSurface, eglContext)) {
            throw new RuntimeException("eglMakeCurrent विफल");
        }

        posBuf = ByteBuffer.allocateDirect(QUAD_POS.length * 4).order(ByteOrder.nativeOrder()).asFloatBuffer();
        posBuf.put(QUAD_POS).position(0);
        texBuf = ByteBuffer.allocateDirect(QUAD_TEX.length * 4).order(ByteOrder.nativeOrder()).asFloatBuffer();
        texBuf.put(QUAD_TEX).position(0);

        // [v192 SHADER PASSTHROUGH FALLBACK]: Never leave a black screen if advanced fragment shader fails on budget/legacy GPUs!
        camProgram = linkProgram(CAM_VERT_SHADER, CAM_FRAG_SHADER);
        if (camProgram == 0) {
            camProgram = linkProgram(CAM_VERT_SHADER, CAM_FRAG_SHADER_PASSTHROUGH);
        }
        aPosLoc = GLES20.glGetAttribLocation(camProgram, "aPosition");
        aTexLoc = GLES20.glGetAttribLocation(camProgram, "aTexCoord");
        uMvpLoc = GLES20.glGetUniformLocation(camProgram, "uMvpMatrix");
        uUprightMvpLoc = GLES20.glGetUniformLocation(camProgram, "uUprightMvp");
        uTexLoc = GLES20.glGetUniformLocation(camProgram, "uTexMatrix");
        uFilterLoc = GLES20.glGetUniformLocation(camProgram, "uFilterMode");
        uTexelSizeLoc = GLES20.glGetUniformLocation(camProgram, "uTexelSize");
        uSharpLoc = GLES20.glGetUniformLocation(camProgram, "uSharpStrength");
        uBeautyLoc = GLES20.glGetUniformLocation(camProgram, "uBeautyLevel");
        uAutoLightLoc = GLES20.glGetUniformLocation(camProgram, "uAutoLight");
        uIsUltraResLoc = GLES20.glGetUniformLocation(camProgram, "uIsUltraRes");
        uResTierLoc = GLES20.glGetUniformLocation(camProgram, "uResTier");
        uSceneBrightLoc = GLES20.glGetUniformLocation(camProgram, "uSceneBright");
        uIsPreviewLoc = GLES20.glGetUniformLocation(camProgram, "uIsPreview");
        uDehazeLoc = GLES20.glGetUniformLocation(camProgram, "uDehazeLevel");
        uBokehLoc = GLES20.glGetUniformLocation(camProgram, "uBokehLevel");
        uFaceRectLoc = GLES20.glGetUniformLocation(camProgram, "uFaceRect");

        ovlProgram = linkProgram(OVL_VERT_SHADER, OVL_FRAG_SHADER);
        oPosLoc = GLES20.glGetAttribLocation(ovlProgram, "aPosition");
        oTexLoc = GLES20.glGetAttribLocation(ovlProgram, "aTexCoord");
        oMvpLoc = GLES20.glGetUniformLocation(ovlProgram, "uOvlMvpMatrix");

        int[] texIds = new int[2];
        GLES20.glGenTextures(2, texIds, 0);
        oesTexId = texIds[0];
        ovlTexId = texIds[1];

        GLES20.glBindTexture(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, oesTexId);
        GLES20.glTexParameteri(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, GLES20.GL_TEXTURE_MIN_FILTER, GLES20.GL_LINEAR);
        GLES20.glTexParameteri(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, GLES20.GL_TEXTURE_MAG_FILTER, GLES20.GL_LINEAR);
        GLES20.glTexParameteri(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, GLES20.GL_TEXTURE_WRAP_S, GLES20.GL_CLAMP_TO_EDGE);
        GLES20.glTexParameteri(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, GLES20.GL_TEXTURE_WRAP_T, GLES20.GL_CLAMP_TO_EDGE);

        GLES20.glBindTexture(GLES20.GL_TEXTURE_2D, ovlTexId);
        GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_MIN_FILTER, GLES20.GL_LINEAR);
        GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_MAG_FILTER, GLES20.GL_LINEAR);
        GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_WRAP_S, GLES20.GL_CLAMP_TO_EDGE);
        GLES20.glTexParameteri(GLES20.GL_TEXTURE_2D, GLES20.GL_TEXTURE_WRAP_T, GLES20.GL_CLAMP_TO_EDGE);

        cameraSurfaceTexture = new SurfaceTexture(oesTexId);
        cameraSurfaceTexture.setDefaultBufferSize(camBufW, camBufH);
        cameraSurfaceTexture.setOnFrameAvailableListener(st -> drawFrame(), glHandler);
        cameraInputSurface = new Surface(cameraSurfaceTexture);
    }

    private static final String CAM_FRAG_SHADER_PASSTHROUGH =
        "#extension GL_OES_EGL_image_external : require\n" +
        "precision mediump float;\n" +
        "varying vec2 vTexCoord;\n" +
        "uniform samplerExternalOES sTexture;\n" +
        "void main() {\n" +
        "  gl_FragColor = texture2D(sTexture, vTexCoord);\n" +
        "}\n";

    // [v192 GL SHADER STATUS CHECK & CLEANUP]: Verify GL_COMPILE_STATUS & GL_LINK_STATUS and always glDeleteShader(vs/fs)!
    private int linkProgram(String vSrc, String fSrc) {
        int vs = GLES20.glCreateShader(GLES20.GL_VERTEX_SHADER);
        GLES20.glShaderSource(vs, vSrc);
        GLES20.glCompileShader(vs);
        int[] status = new int[1];
        GLES20.glGetShaderiv(vs, GLES20.GL_COMPILE_STATUS, status, 0);
        if (status[0] == 0) {
            GLES20.glDeleteShader(vs);
            return 0;
        }
        int fs = GLES20.glCreateShader(GLES20.GL_FRAGMENT_SHADER);
        GLES20.glShaderSource(fs, fSrc);
        GLES20.glCompileShader(fs);
        GLES20.glGetShaderiv(fs, GLES20.GL_COMPILE_STATUS, status, 0);
        if (status[0] == 0) {
            GLES20.glDeleteShader(vs);
            GLES20.glDeleteShader(fs);
            return 0;
        }
        int p = GLES20.glCreateProgram();
        GLES20.glAttachShader(p, vs);
        GLES20.glAttachShader(p, fs);
        GLES20.glLinkProgram(p);
        GLES20.glGetProgramiv(p, GLES20.GL_LINK_STATUS, status, 0);
        GLES20.glDeleteShader(vs);
        GLES20.glDeleteShader(fs);
        if (status[0] == 0) {
            GLES20.glDeleteProgram(p);
            return 0;
        }
        return p;
    }

    private void uploadPendingOverlayIfAny() {
        Bitmap bmp = null;
        synchronized (overlayLock) {
            bmp = this.pendingOverlayBmp;
            this.pendingOverlayBmp = null;
        }
        if (bmp != null) {
            try {
                if (!bmp.isRecycled()) {
                    GLES20.glActiveTexture(GLES20.GL_TEXTURE0);
                    GLES20.glBindTexture(GLES20.GL_TEXTURE_2D, ovlTexId);
                    GLUtils.texImage2D(GLES20.GL_TEXTURE_2D, 0, bmp, 0);
                    hasOverlayTex = true;
                }
            } catch (Throwable ignored) {
            } finally {
                try { if (!bmp.isRecycled()) bmp.recycle(); } catch (Throwable ignored2) {}
            }
        }
    }

    private void drawFrame() {
        if (released || cameraSurfaceTexture == null || eglDisplay == EGL14.EGL_NO_DISPLAY) return;
        try {
            if (previewEglSurface != EGL14.EGL_NO_SURFACE) {
                EGL14.eglMakeCurrent(eglDisplay, previewEglSurface, previewEglSurface, eglContext);
            } else if (encoderEglSurface != EGL14.EGL_NO_SURFACE) {
                EGL14.eglMakeCurrent(eglDisplay, encoderEglSurface, encoderEglSurface, eglContext);
            } else return;

            cameraSurfaceTexture.updateTexImage();
            cameraSurfaceTexture.getTransformMatrix(stMatrix);
            uploadPendingOverlayIfAny();

            if (previewEglSurface != EGL14.EGL_NO_SURFACE) {
                renderScene(previewW, previewH, false, false, encodingActive);
                EGL14.eglSwapBuffers(eglDisplay, previewEglSurface);
            }

            if (encodingActive && encoderEglSurface != EGL14.EGL_NO_SURFACE) {
                EGL14.eglMakeCurrent(eglDisplay, encoderEglSurface, encoderEglSurface, eglContext);
                renderScene(encoderW, encoderH, isFrontCam && mirrorBroadcastOverride, encoderPortraitRotate90, false);
                long ptsNs = Math.max(0L, System.nanoTime() - streamStartNs);
                EGLExt.eglPresentationTimeANDROID(eglDisplay, encoderEglSurface, ptsNs);
                EGL14.eglSwapBuffers(eglDisplay, encoderEglSurface);
            }
        } catch (Throwable ignored) {}
    }

    private void renderScene(int targetW, int targetH, boolean flipHorizontal, boolean rotate90LandscapeEnc, boolean isLightPreview) {
        GLES20.glViewport(0, 0, targetW, targetH);
        GLES20.glClearColor(0f, 0f, 0f, 1f);
        GLES20.glClear(GLES20.GL_COLOR_BUFFER_BIT);
        GLES20.glDisable(GLES20.GL_BLEND);

        if (camProgram == 0 || aPosLoc < 0 || aTexLoc < 0) return;
        // Pass 1: Camera with TV Studio Color Grading
        GLES20.glUseProgram(camProgram);
        int rotDeg = ((displayRotationDeg + extraRotationDeg) % 360 + 360) % 360;
        boolean swapDim = (rotDeg == 90 || rotDeg == 270);
        float natW = Math.min(camBufW, camBufH);
        float natH = Math.max(camBufW, camBufH);
        float srcW = swapDim ? natH : natW;
        float srcH = swapDim ? natW : natH;
        float srcAspect = srcW / Math.max(1f, srcH);
        // When storing portrait inside a hardware landscape buffer (e.g. 3840x2160 + MediaMuxer orientationHint=90),
        // logical destination aspect is portrait (targetH / targetW), then rotated +90 deg CCW!
        float dstAspect = rotate90LandscapeEnc
            ? ((float) targetH / Math.max(1f, (float) targetW))
            : ((float) targetW / Math.max(1f, (float) targetH));
        float scaleX = 1f, scaleY = 1f;
        if (srcAspect > dstAspect) scaleX = srcAspect / dstAspect;
        else scaleY = dstAspect / srcAspect;

        // [v285 EXACT PORTRAIT/LANDSCAPE/4K BOKEH COORD MATRIX] + [v286 PURE-ROTATION 20:9 LOCK]: Pure sensor-space upright rotation (no viewport aspect-crop drift on 20:9 screens!)
        Matrix.setIdentityM(uprightMvpMatrix, 0);
        if (rotDeg != 0) Matrix.rotateM(uprightMvpMatrix, 0, rotDeg, 0f, 0f, 1f);

        Matrix.setIdentityM(mvpMatrix, 0);
        if (rotate90LandscapeEnc) Matrix.rotateM(mvpMatrix, 0, 90f, 0f, 0f, 1f);
        if (flipHorizontal) scaleX = -scaleX;
        Matrix.scaleM(mvpMatrix, 0, scaleX, scaleY, 1f);
        if (rotDeg != 0) Matrix.rotateM(mvpMatrix, 0, rotDeg, 0f, 0f, 1f);

        GLES20.glUniformMatrix4fv(uMvpLoc, 1, false, mvpMatrix, 0);
        if (uUprightMvpLoc >= 0) GLES20.glUniformMatrix4fv(uUprightMvpLoc, 1, false, uprightMvpMatrix, 0);
        GLES20.glUniformMatrix4fv(uTexLoc, 1, false, stMatrix, 0);
        GLES20.glUniform1i(uFilterLoc, filterMode);
        if (uTexelSizeLoc >= 0) GLES20.glUniform2f(uTexelSizeLoc, 1.0f / Math.max(320f, (float) camBufW), 1.0f / Math.max(320f, (float) camBufH));
        // [v299 20:9 FULL-HD FIX & 4-TIER SHADER]: 1080x2400 (2.59M px) stays Tier 1 (full quality); 2K=Tier 2; true 4K/8K (>5.5M px)=Tier 3!
        long outPx = (long) targetW * (long) targetH;
        int resTier = (outPx > 5500000L) ? 3 : ((outPx > 3000000L) ? 2 : ((outPx > 1200000L) ? 1 : 0));
        if (uSharpLoc >= 0) {
            float sAmt = (resTier >= 3) ? 0.0f : ((resTier == 2) ? (sharpnessLevel == 2 ? 0.36f : (sharpnessLevel == 1 ? 0.20f : 0.0f)) : (sharpnessLevel == 2 ? 0.45f : (sharpnessLevel == 1 ? 0.26f : 0.0f)));
            GLES20.glUniform1f(uSharpLoc, sAmt);
        }
        if (uBeautyLoc >= 0) GLES20.glUniform1f(uBeautyLoc, beautyLevel);
        if (uAutoLightLoc >= 0) GLES20.glUniform1i(uAutoLightLoc, autoLightEnabled ? 1 : 0);
        if (uIsUltraResLoc >= 0) GLES20.glUniform1i(uIsUltraResLoc, (resTier >= 3) ? 1 : 0);
        if (uResTierLoc >= 0) GLES20.glUniform1i(uResTierLoc, resTier);
        if (uSceneBrightLoc >= 0) GLES20.glUniform1f(uSceneBrightLoc, sceneBright);
        if (uIsPreviewLoc >= 0) GLES20.glUniform1i(uIsPreviewLoc, isLightPreview ? 1 : 0);
        if (uDehazeLoc >= 0) GLES20.glUniform1f(uDehazeLoc, dehazeLevel);
        if (uBokehLoc >= 0) GLES20.glUniform1f(uBokehLoc, bokehLevel);
        if (uFaceRectLoc >= 0) GLES20.glUniform4f(uFaceRectLoc, faceCx, faceCy, faceRw, faceRh);

        posBuf.position(0);
        GLES20.glEnableVertexAttribArray(aPosLoc);
        GLES20.glVertexAttribPointer(aPosLoc, 2, GLES20.GL_FLOAT, false, 0, posBuf);
        texBuf.position(0);
        GLES20.glEnableVertexAttribArray(aTexLoc);
        GLES20.glVertexAttribPointer(aTexLoc, 2, GLES20.GL_FLOAT, false, 0, texBuf);

        GLES20.glActiveTexture(GLES20.GL_TEXTURE0);
        GLES20.glBindTexture(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, oesTexId);
        GLES20.glDrawArrays(GLES20.GL_TRIANGLE_STRIP, 0, 4);

        // Pass 2: Alpha-Blended TV Broadcast Graphics Overlay (Frames, Logo, Lower-Third, Poem Card, Daad!)
        if (hasOverlayTex && ovlProgram != 0 && oPosLoc >= 0 && oTexLoc >= 0) {
            GLES20.glEnable(GLES20.GL_BLEND);
            GLES20.glBlendFunc(GLES20.GL_SRC_ALPHA, GLES20.GL_ONE_MINUS_SRC_ALPHA);
            GLES20.glUseProgram(ovlProgram);
            Matrix.setIdentityM(ovlMvpMatrix, 0);
            if (rotate90LandscapeEnc) Matrix.rotateM(ovlMvpMatrix, 0, 90f, 0f, 0f, 1f);
            if (oMvpLoc >= 0) GLES20.glUniformMatrix4fv(oMvpLoc, 1, false, ovlMvpMatrix, 0);
            posBuf.position(0);
            GLES20.glEnableVertexAttribArray(oPosLoc);
            GLES20.glVertexAttribPointer(oPosLoc, 2, GLES20.GL_FLOAT, false, 0, posBuf);
            texBuf.position(0);
            GLES20.glEnableVertexAttribArray(oTexLoc);
            GLES20.glVertexAttribPointer(oTexLoc, 2, GLES20.GL_FLOAT, false, 0, texBuf);
            GLES20.glActiveTexture(GLES20.GL_TEXTURE0);
            GLES20.glBindTexture(GLES20.GL_TEXTURE_2D, ovlTexId);
            GLES20.glDrawArrays(GLES20.GL_TRIANGLE_STRIP, 0, 4);
            GLES20.glDisable(GLES20.GL_BLEND);
        }
    }

    public void release() {
        releaseSync(0L);
    }

    // [v295 ZERO-REOPEN-RACE SYNC EGL TEARDOWN]: Background stopThread waits cleanly (up to timeoutMs) for EGL destroy before Activity finish()!
    public void releaseSync(long timeoutMs) {
        released = true;
        encodingActive = false;
        Bitmap pb = null;
        synchronized (overlayLock) {
            pb = pendingOverlayBmp;
            pendingOverlayBmp = null;
        }
        if (pb != null && !pb.isRecycled()) { try { pb.recycle(); } catch (Throwable ignored) {} }
        Handler h = glHandler;
        HandlerThread ht = glThread;
        glHandler = null;
        glThread = null;
        if (h != null) {
            final CountDownLatch relLatch = (timeoutMs > 0L && Thread.currentThread() != ht) ? new CountDownLatch(1) : null;
            h.post(() -> {
                try {
                    if (cameraInputSurface != null) { cameraInputSurface.release(); cameraInputSurface = null; }
                    if (cameraSurfaceTexture != null) { cameraSurfaceTexture.release(); cameraSurfaceTexture = null; }
                    detachEncoderSurfaceInternal();
                    if (eglDisplay != EGL14.EGL_NO_DISPLAY) {
                        try { EGL14.eglMakeCurrent(eglDisplay, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_CONTEXT); } catch (Throwable ignoredMcRel) {}
                    }
                    if (previewEglSurface != EGL14.EGL_NO_SURFACE && eglDisplay != EGL14.EGL_NO_DISPLAY) {
                        EGL14.eglDestroySurface(eglDisplay, previewEglSurface);
                        previewEglSurface = EGL14.EGL_NO_SURFACE;
                    }
                    if (eglContext != EGL14.EGL_NO_CONTEXT && eglDisplay != EGL14.EGL_NO_DISPLAY) {
                        EGL14.eglDestroyContext(eglDisplay, eglContext);
                        eglContext = EGL14.EGL_NO_CONTEXT;
                    }
                    if (eglDisplay != EGL14.EGL_NO_DISPLAY) {
                        EGL14.eglTerminate(eglDisplay);
                        eglDisplay = EGL14.EGL_NO_DISPLAY;
                    }
                } catch (Throwable ignored) {
                } finally {
                    if (ht != null) { try { ht.quitSafely(); } catch (Throwable ignoredQ) {} }
                    if (relLatch != null) relLatch.countDown();
                }
            });
            if (relLatch != null) {
                try { relLatch.await(timeoutMs, TimeUnit.MILLISECONDS); } catch (Throwable ignoredW) {}
            }
        }
    }
}
