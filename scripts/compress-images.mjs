#!/usr/bin/env node
/**
 * Nén ảnh trong public (PNG/JPEG/WebP) — resize nếu quá rộng, giữ nguyên định dạng & đường dẫn.
 *
 * Chạy:  npm run compress:images
 * Khô:   npm run compress:images -- --dry-run
 * Thư mục khác: npm run compress:images -- --dir public/some-folder
 *
 * Nên commit git hoặc backup trước khi ghi đè.
 */

import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const EXT = new Set([".png", ".jpg", ".jpeg", ".webp"]);

function parseArgs(argv) {
  let root = path.join(process.cwd(), "public", "images");
  let dryRun = false;
  let maxWidth = 2560;
  let pngEffort = 10;
  let jpegQuality = 82;
  let webpQuality = 80;
  let minSavingRatio = 0.02;
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dry-run") dryRun = true;
    else if (a === "--dir" && argv[i + 1]) {
      root = path.resolve(process.cwd(), argv[++i]);
    } else if (a === "--max-width" && argv[i + 1]) {
      maxWidth = Math.max(320, parseInt(argv[++i], 10) || 2560);
    } else if (a === "--jpeg-quality" && argv[i + 1]) {
      jpegQuality = Math.min(100, Math.max(40, parseInt(argv[++i], 10) || 82));
    } else if (a === "--png-effort" && argv[i + 1]) {
      pngEffort = Math.min(10, Math.max(1, parseInt(argv[++i], 10) || 10));
    }
  }
  return { root, dryRun, maxWidth, pngEffort, jpegQuality, webpQuality, minSavingRatio };
}

async function* walkFiles(dir) {
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walkFiles(p);
    else yield p;
  }
}

async function compressOne(filePath, opts) {
  const ext = path.extname(filePath).toLowerCase();
  if (!EXT.has(ext)) return null;

  const before = await fs.readFile(filePath);
  const beforeSize = before.length;
  if (beforeSize < 512) return null;

  const meta = await sharp(before).metadata();
  let pipeline = sharp(before);

  if (meta.width && meta.width > opts.maxWidth) {
    pipeline = pipeline.resize(opts.maxWidth, null, {
      withoutEnlargement: true,
      fit: "inside",
    });
  }

  let out;
  if (ext === ".png") {
    out = await pipeline
      .png({
        compressionLevel: 9,
        effort: opts.pngEffort,
        adaptiveFiltering: true,
      })
      .toBuffer();
  } else if (ext === ".jpg" || ext === ".jpeg") {
    out = await pipeline.jpeg({ quality: opts.jpegQuality, mozjpeg: true }).toBuffer();
  } else if (ext === ".webp") {
    out = await pipeline.webp({ quality: opts.webpQuality, effort: 6 }).toBuffer();
  } else {
    return null;
  }

  const afterSize = out.length;
  const saving = beforeSize - afterSize;
  const ratio = saving / beforeSize;

  if (afterSize >= beforeSize * (1 - opts.minSavingRatio)) {
    return {
      filePath,
      skipped: true,
      beforeSize,
      afterSize,
      reason: "already small enough",
    };
  }

  if (!opts.dryRun) {
    await fs.writeFile(filePath, out);
  }

  return {
    filePath,
    skipped: false,
    beforeSize,
    afterSize,
    saving,
    ratio,
    dryRun: opts.dryRun,
  };
}

async function main() {
  const opts = parseArgs(process.argv);
  const exists = await fs.stat(opts.root).catch(() => null);
  if (!exists?.isDirectory()) {
    console.error("Thư mục không tồn tại:", opts.root);
    process.exit(1);
  }

  console.log(
    `Nén ảnh: ${opts.root}\n  maxWidth=${opts.maxWidth}  pngEffort=${opts.pngEffort}  jpegQ=${opts.jpegQuality}  webpQ=${opts.webpQuality}${opts.dryRun ? "  [DRY-RUN]" : ""}\n`,
  );

  let processed = 0;
  let skipped = 0;
  let savedBytes = 0;

  for await (const filePath of walkFiles(opts.root)) {
    const r = await compressOne(filePath, opts).catch((err) => {
      console.warn("Lỗi:", path.relative(process.cwd(), filePath), err.message);
      return null;
    });
    if (!r) continue;
    if (r.skipped) {
      skipped++;
      continue;
    }
    processed++;
    savedBytes += r.saving;
    const rel = path.relative(process.cwd(), r.filePath);
    const pct = ((r.ratio) * 100).toFixed(1);
    console.log(
      `${rel}: ${(r.beforeSize / 1024).toFixed(1)} KB → ${(r.afterSize / 1024).toFixed(1)} KB (−${pct}%)${r.dryRun ? " [chưa ghi]" : ""}`,
    );
  }

  console.log(
    `\nXong: ${processed} file đã tối ưu, ${skipped} bỏ qua (ít lợi / nhỏ). Tiết kiệm ~${(savedBytes / 1024 / 1024).toFixed(2)} MB${opts.dryRun ? " (ước lượng)" : ""}.`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
