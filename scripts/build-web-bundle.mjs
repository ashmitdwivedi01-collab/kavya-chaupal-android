#!/usr/bin/env node
/**
 * Kavya Chaupal — Modern esbuild Web Verifier & Production Bundler (Clean Architecture Phase 4)
 * Usage:
 *   node scripts/build-web-bundle.mjs --check   # Fast ES2020/Chrome88 syntax & transform check on all 24 JS, 5 CSS, Worker & Cloud Function
 *   node scripts/build-web-bundle.mjs           # Generates minified dist/web-bundle/{kc-app.min.js,kc-app.min.css,index.html} + sourcemaps
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const WWW = path.join(ROOT, "www");
const CHECK_ONLY = process.argv.includes("--check");

let esbuild = null;
try {
  esbuild = await import("esbuild");
} catch (err) {
  console.error("ERROR: esbuild is not installed. Run `npm install` first.");
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/module-manifest.json"), "utf8"));
const jsList = manifest.js.map((x) => x.path);
const cssList = manifest.css.map((x) => x.path);

const TARGET = ["es2020", "chrome88"];
const t0 = Date.now();

// 1. Validate EVERY JS module individually with esbuild (exact per-file line diagnostics + ES2020 target check!)
let rawJsBytes = 0;
const jsParts = [];
for (const rel of jsList) {
  const full = path.join(WWW, rel);
  const src = fs.readFileSync(full, "utf8");
  rawJsBytes += Buffer.byteLength(src, "utf8");
  await esbuild.transform(src, {
    loader: "js",
    target: TARGET,
    sourcefile: `www/${rel}`,
    minify: false
  });
  jsParts.push(`/* === ${rel} === */\n${src}`);
}

// 2. Validate Worker (ESM) & Firebase Cloud Function (CJS)
const wrkPath = path.join(ROOT, "cloudflare-worker/worker.js");
await esbuild.transform(fs.readFileSync(wrkPath, "utf8"), {
  loader: "js",
  format: "esm",
  target: ["es2022"],
  sourcefile: "cloudflare-worker/worker.js"
});
const fcfPath = path.join(ROOT, "firebase-cloud-function/index.js");
await esbuild.transform(fs.readFileSync(fcfPath, "utf8"), {
  loader: "js",
  format: "cjs",
  target: ["node22"],
  sourcefile: "firebase-cloud-function/index.js"
});

// 3. Validate EVERY CSS module with esbuild CSS parser
let rawCssBytes = 0;
const cssParts = [];
for (const rel of cssList) {
  const full = path.join(WWW, rel);
  const src = fs.readFileSync(full, "utf8");
  rawCssBytes += Buffer.byteLength(src, "utf8");
  await esbuild.transform(src, {
    loader: "css",
    target: TARGET,
    sourcefile: `www/${rel}`,
    minify: false
  });
  cssParts.push(`/* === ${rel} === */\n${src}`);
}

if (CHECK_ONLY) {
  console.log(
    `✅ esbuild --check PASSED in ${Date.now() - t0}ms! ` +
    `(${jsList.length} JS + ${cssList.length} CSS + worker.js ESM + firebase-cloud-function CJS | target=${TARGET.join(",")})`
  );
  process.exit(0);
}

// 4. Production Minified Build (dist/web-bundle/)
const outDir = path.join(ROOT, "dist/web-bundle");
fs.mkdirSync(outDir, { recursive: true });

const minJs = await esbuild.transform(jsParts.join("\n;\n"), {
  loader: "js",
  target: TARGET,
  minify: true,
  sourcemap: "external",
  sourcefile: "kc-app.js",
  legalComments: "none"
});
fs.writeFileSync(path.join(outDir, "kc-app.min.js"), minJs.code + "\n//# sourceMappingURL=kc-app.min.js.map\n", "utf8");
fs.writeFileSync(path.join(outDir, "kc-app.min.js.map"), minJs.map, "utf8");

const minCss = await esbuild.transform(cssParts.join("\n"), {
  loader: "css",
  target: TARGET,
  minify: true,
  sourcemap: "external",
  sourcefile: "kc-app.css",
  legalComments: "none"
});
fs.writeFileSync(path.join(outDir, "kc-app.min.css"), minCss.code + "\n/*# sourceMappingURL=kc-app.min.css.map */\n", "utf8");
fs.writeFileSync(path.join(outDir, "kc-app.min.css.map"), minCss.map, "utf8");

// Generate bundled index.html pointing to single minified JS & CSS
let html = fs.readFileSync(path.join(WWW, "index.html"), "utf8");
let cssInserted = false;
html = html.replace(/<link\b(?=[^>]*\brel=["']stylesheet["'])[^>]*\bhref=["']\.\/css\/[^"']+["'][^>]*\/?>/gi, () => {
  if (!cssInserted) { cssInserted = true; return '<link rel="stylesheet" href="./kc-app.min.css" />'; }
  return "";
});
let jsInserted = false;
html = html.replace(/<script\b[^>]*\bsrc=["']\.\/js\/[^"']+["'][^>]*>\s*<\/script>/gi, () => {
  if (!jsInserted) { jsInserted = true; return '<script defer src="./kc-app.min.js"></script>'; }
  return "";
});
fs.writeFileSync(path.join(outDir, "index.html"), html, "utf8");

const outJsBytes = Buffer.byteLength(minJs.code, "utf8");
const outCssBytes = Buffer.byteLength(minCss.code, "utf8");
const jsPct = Math.round((1 - outJsBytes / Math.max(1, rawJsBytes)) * 100);
const cssPct = Math.round((1 - outCssBytes / Math.max(1, rawCssBytes)) * 100);
console.log(
  `✅ esbuild production bundle built in ${Date.now() - t0}ms -> dist/web-bundle/\n` +
  `   JS : ${(rawJsBytes / 1024).toFixed(0)} KB -> ${(outJsBytes / 1024).toFixed(0)} KB (-${jsPct}%)\n` +
  `   CSS: ${(rawCssBytes / 1024).toFixed(0)} KB -> ${(outCssBytes / 1024).toFixed(0)} KB (-${cssPct}%)`
);
