import { mkdirSync, writeFileSync } from "fs";
import { basename, extname, join } from "path";
import { NextResponse } from "next/server";
import { isAuthorizedAdminRequest } from "@/lib/adminGuard";

export const runtime = "nodejs";

const MAX_IMAGE_SIZE = 8 * 1024 * 1024;

function toSafeFilenamePreserveName(originalName: string, fallbackExt: string) {
  const raw = basename(originalName || "").trim();
  const normalized = raw
    // Keep original name as much as possible, only replace filesystem-invalid chars.
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "-")
    .replace(/\s+/g, " ")
    .trim();

  if (!normalized) {
    return `image${fallbackExt || ".jpg"}`;
  }

  const ext = extname(normalized);
  if (ext) return normalized;
  return `${normalized}${fallbackExt || ".jpg"}`;
}

function unauthorized() {
  return NextResponse.json(
    { ok: false, error: "Unauthorized" },
    { status: 401 },
  );
}

export async function POST(req: Request) {
  if (!isAuthorizedAdminRequest(req)) return unauthorized();

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "Missing file field" },
        { status: 400 },
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { ok: false, error: "Only image files are allowed" },
        { status: 400 },
      );
    }

    if (file.size > MAX_IMAGE_SIZE) {
      return NextResponse.json(
        { ok: false, error: "Image too large (max 8MB)" },
        { status: 400 },
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const ext = extname(file.name || "").toLowerCase() || ".jpg";
    const filename = toSafeFilenamePreserveName(file.name, ext);

    const diskDir = join(process.cwd(), "public", "uploads", "news");
    mkdirSync(diskDir, { recursive: true });

    const diskPath = join(diskDir, filename);
    writeFileSync(diskPath, buffer);

    const publicUrl = `/uploads/news/${encodeURIComponent(filename)}`;
    return NextResponse.json({ ok: true, url: publicUrl });
  } catch (error) {
    console.error("Upload failed", error);
    return NextResponse.json(
      { ok: false, error: "Upload failed" },
      { status: 500 },
    );
  }
}
