import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

/**
 * Toạ độ & liên kết điểm chạm canh tay cho tour 360.
 * GET  — trả về `{ overrides, exits }` (dùng cả ở production để áp toạ độ đã canh).
 * POST — ghi thêm/sửa một điểm, hoặc đổi danh sách đích của một cảnh qua
 *        `{ action: "setExits", sceneId, targets }` (chỉ cho phép khi chạy `npm run dev`).
 * DELETE — xoá một override toạ độ để quay lại toạ độ mặc định (chỉ dev).
 *
 * File lưu tại `data/tour-hotspot-overrides.json` và được commit lên git,
 * nhờ đó toạ độ canh tay sống sót qua deploy.
 */

const FILE_PATH = path.join(process.cwd(), "data", "tour-hotspot-overrides.json");

type OverrideEntry = { yaw: number; pitch: number };
type Overrides = Record<string, OverrideEntry>;
type ExitsMap = Record<string, string[]>;

function readOverrides(): { meta: Record<string, unknown>; data: Overrides; exits: ExitsMap } {
  try {
    const raw = fs.readFileSync(FILE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const data: Overrides = {};
    const meta: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (key.startsWith("_")) {
        meta[key] = value;
        continue;
      }
      const v = value as Partial<OverrideEntry> | null;
      if (
        v &&
        typeof v.yaw === "number" &&
        Number.isFinite(v.yaw) &&
        typeof v.pitch === "number" &&
        Number.isFinite(v.pitch)
      ) {
        data[key] = { yaw: v.yaw, pitch: v.pitch };
      }
    }
    const exitsRaw = meta._exits;
    const exits: ExitsMap = {};
    if (exitsRaw && typeof exitsRaw === "object") {
      for (const [sceneId, targets] of Object.entries(exitsRaw as Record<string, unknown>)) {
        if (
          Array.isArray(targets) &&
          targets.every((t) => typeof t === "string" && /^[A-Za-z][A-Za-z0-9]{0,63}$/.test(t))
        ) {
          exits[sceneId] = targets as string[];
        }
      }
    }
    return { meta, data, exits };
  } catch {
    return { meta: {}, data: {}, exits: {} };
  }
}

function writeOverrides(overrides: Overrides, meta: Record<string, unknown> = {}) {
  fs.writeFileSync(
    FILE_PATH,
    `${JSON.stringify({ ...meta, ...overrides }, null, 2)}\n`,
    "utf8",
  );
}

function isSafeKeyPart(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z][A-Za-z0-9]{0,63}$/.test(value);
}

/**
 * Khoá phần thứ hai: sceneId thường, hoặc `m:<machineId>` cho chấm mô tả máy.
 * Chấm máy dùng chung file override để `?edit=1` chỉnh tay được.
 */
function isSafeTargetPart(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (value.startsWith("m:")) return isSafeKeyPart(value.slice(2));
  return isSafeKeyPart(value);
}

export async function GET() {
  const { data, exits } = readOverrides();
  return NextResponse.json({ overrides: data, exits });
}

export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "Chỉ cho phép ghi toạ độ khi chạy npm run dev." },
      { status: 403 },
    );
  }

  let body: {
    action?: unknown;
    sceneId?: unknown;
    to?: unknown;
    yaw?: unknown;
    pitch?: unknown;
    targets?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body không phải JSON." }, { status: 400 });
  }

  const { meta, data, exits } = readOverrides();

  /** Đổi danh sách đích của một cảnh: `{ action: "setExits", sceneId, targets: [...] }` */
  if (body.action === "setExits") {
    const { sceneId } = body;
    if (!isSafeKeyPart(sceneId)) {
      return NextResponse.json({ error: "sceneId không hợp lệ." }, { status: 400 });
    }
    const targets = body.targets;
    /**
     * Cho phép 2 chấm trỏ CÙNG một đích (phòng có 2 cửa sang cùng phòng là hợp lệ)
     * và cho phép MẢNG RỖNG (xoá hết chấm của một cảnh) — chỉ kiểm hình thức.
     */
    if (
      !Array.isArray(targets) ||
      targets.length > 24 ||
      !targets.every((t) => typeof t === "string" && /^[A-Za-z][A-Za-z0-9]{0,63}$/.test(t))
    ) {
      return NextResponse.json(
        { error: "targets phải là mảng sceneId hợp lệ (có thể rỗng), tối đa 24." },
        { status: 400 },
      );
    }
    exits[sceneId] = targets as string[];
    writeOverrides(data, { ...meta, _exits: exits });
    return NextResponse.json({ ok: true, overrides: data, exits });
  }

  const { sceneId, to } = body;
  const yaw = Number(body.yaw);
  const pitch = Number(body.pitch);
  if (!isSafeKeyPart(sceneId) || !isSafeTargetPart(to)) {
    return NextResponse.json(
      { error: "sceneId/to không hợp lệ." },
      { status: 400 },
    );
  }
  if (!Number.isFinite(yaw) || !Number.isFinite(pitch)) {
    return NextResponse.json({ error: "yaw/pitch phải là số." }, { status: 400 });
  }

  data[`${sceneId}|${to}`] = {
    yaw: +Math.max(-180, Math.min(360, yaw)).toFixed(2),
    pitch: +Math.max(-90, Math.min(90, pitch)).toFixed(2),
  };
  writeOverrides(data, { ...meta, _exits: exits });
  return NextResponse.json({ ok: true, overrides: data, exits });
}

export async function DELETE(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Chỉ dùng trong dev." }, { status: 403 });
  }

  let body: { sceneId?: unknown; to?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body không phải JSON." }, { status: 400 });
  }

  const { sceneId, to } = body;
  if (!isSafeKeyPart(sceneId) || !isSafeTargetPart(to)) {
    return NextResponse.json({ error: "sceneId/to không hợp lệ." }, { status: 400 });
  }

  const { meta, data, exits } = readOverrides();
  delete data[`${sceneId}|${to}`];
  writeOverrides(data, { ...meta, _exits: exits });
  return NextResponse.json({ ok: true, overrides: data, exits });
}
