import fs from "fs";
import path from "path";

/**
 * Ảnh mẫu few-shot cho /api/visi-eye-screen (minh họa giáo dục).
 * Khai báo trong public/eye-screening-fewshot/manifest.json (field `imageDir` trỏ thư mục con của public/, mặc định eye-screening-fewshot).
 * Đây không phải "train" trọng số mô hình — Gemini so sánh ảnh user với các mẫu bạn cung cấp.
 */

export type EyeScreenFewShotExample = {
  /** Tên file nằm cùng thư mục manifest (không có đường dẫn). Ví dụ: viem-ket-mac.jpg */
  file: string;
  /** Chú thích ngắn tiếng Việt (mô tả mẫu, không phải chẩn đoán bệnh nhân). */
  captionVi: string;
};

export type GeminiContentPart =
  | { text: string }
  | { inline_data: { mime_type: string; data: string } };

type Manifest = {
  /** Thư mục con trong `public/` chứa ảnh (vd: `images/benh-ly`). Mặc định: `eye-screening-fewshot`. */
  imageDir?: string;
  examples?: EyeScreenFewShotExample[];
};

const MANIFEST_PATH = path.join(
  process.cwd(),
  "public",
  "eye-screening-fewshot",
  "manifest.json",
);

function resolvePublicImageDir(imageDir?: string): string {
  const raw = (imageDir || "eye-screening-fewshot").trim().replace(/^[/\\]+|[/\\]+$/g, "");
  const segments = raw.split(/[/\\]+/).filter((s) => s && s !== "." && s !== "..");
  if (segments.length === 0) {
    return path.join(process.cwd(), "public", "eye-screening-fewshot");
  }
  const abs = path.join(process.cwd(), "public", ...segments);
  const pubRoot = path.join(process.cwd(), "public");
  const rel = path.relative(pubRoot, abs);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    return pubRoot;
  }
  return abs;
}

/** Tên file trong một thư mục — không đường dẫn, không `..`, đuôi ảnh hợp lệ. */
function isSafeImageBasename(name: string): boolean {
  const b = path.basename(name.trim());
  if (!b || b.includes("..") || b.includes("/") || b.includes("\\")) {
    return false;
  }
  return /\.(jpe?g|png|webp)$/i.test(b);
}

const MAX_FILE_BYTES = 3 * 1024 * 1024;

function mimeForFile(basename: string): string {
  const low = basename.toLowerCase();
  if (low.endsWith(".png")) return "image/png";
  if (low.endsWith(".webp")) return "image/webp";
  return "image/jpeg";
}

/**
 * Trả về các part (text + ảnh) để chèn sau prompt chính, trước ảnh user.
 * Rỗng nếu tắt env, không có manifest, hoặc không đọc được ảnh hợp lệ nào.
 */
export function buildEyeScreenFewShotParts(): GeminiContentPart[] {
  if (process.env.EYE_SCREEN_FEWSHOT === "0") {
    return [];
  }

  const maxN = Math.min(
    12,
    Math.max(0, Number.parseInt(process.env.EYE_SCREEN_FEWSHOT_MAX || "12", 10) || 12),
  );
  if (maxN === 0) {
    return [];
  }

  let manifest: Manifest = {};
  try {
    manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8")) as Manifest;
  } catch {
    return [];
  }

  const imageRoot = resolvePublicImageDir(manifest.imageDir);
  const examples = (manifest.examples || []).slice(0, maxN);
  const imageBlocks: GeminiContentPart[] = [];

  for (const ex of examples) {
    const base = path.basename(ex.file.trim());
    if (!isSafeImageBasename(base)) {
      continue;
    }
    const absolute = path.join(imageRoot, base);
    let buf: Buffer;
    try {
      buf = fs.readFileSync(absolute);
    } catch {
      continue;
    }
    if (buf.length === 0 || buf.length > MAX_FILE_BYTES) {
      continue;
    }
    const caption = (ex.captionVi || "").trim() || "Ảnh minh họa";
    imageBlocks.push({ text: `Ảnh minh họa tham chiếu: ${caption}` });
    imageBlocks.push({
      inline_data: {
        mime_type: mimeForFile(base),
        data: buf.toString("base64"),
      },
    });
  }

  if (imageBlocks.length === 0) {
    return [];
  }

  const intro: GeminiContentPart = {
    text: [
      "Phần dưới đây gồm một số ảnh MINH HỌA GIÁO DỤC (đã được phép đưa vào hệ thống). Dùng chúng chỉ để so sánh đặc điểm quan sát được trên ảnh, không suy ra danh tính hay chẩn đoán theo tên file.",
      "Sau tất cả ảnh minh họa sẽ là ảnh do người dùng gửi — phân tích ưu tiên ảnh người dùng.",
    ].join("\n"),
  };

  return [intro, ...imageBlocks];
}
