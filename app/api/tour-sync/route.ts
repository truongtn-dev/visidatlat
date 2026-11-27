import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";

type RoomData = {
  sceneId: string;
  updatedAt: number;
};

// Global in-memory cache for ultra-fast response (<10ms)
const localCache = new Map<string, RoomData>();

function getSql() {
  const dbUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!dbUrl) return null;
  try {
    return neon(dbUrl);
  } catch (err) {
    console.error("[tour-sync] Neon DB init error:", err);
    return null;
  }
}

let tableEnsured = false;
async function ensureTable(sql: any) {
  if (tableEnsured || !sql) return;
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS tour_sync_rooms (
        room VARCHAR(16) PRIMARY KEY,
        scene_id VARCHAR(255) NOT NULL,
        updated_at BIGINT NOT NULL
      );
    `;
    tableEnsured = true;
  } catch (err) {
    console.error("[tour-sync] ensureTable error:", err);
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const room = searchParams.get("room")?.replace(/\D/g, "").slice(0, 6);

  if (!room || room.length !== 6) {
    return NextResponse.json({ ok: false, error: "Invalid room code" }, { status: 400 });
  }

  // 1. Check local cache first
  const cached = localCache.get(room);
  const sql = getSql();

  if (cached) {
    return NextResponse.json({
      ok: true,
      active: true,
      sceneId: cached.sceneId,
      updatedAt: cached.updatedAt,
    });
  }

  // 2. Query Neon Postgres fallback
  if (sql) {
    try {
      await ensureTable(sql);
      const rows = await sql`
        SELECT scene_id, updated_at FROM tour_sync_rooms WHERE room = ${room} LIMIT 1;
      `;
      if (rows && rows.length > 0) {
        const row = rows[0] as { scene_id: string; updated_at: string | number };
        const data: RoomData = {
          sceneId: String(row.scene_id),
          updatedAt: Number(row.updated_at),
        };
        localCache.set(room, data);
        return NextResponse.json({
          ok: true,
          active: true,
          sceneId: data.sceneId,
          updatedAt: data.updatedAt,
        });
      }
    } catch (err) {
      console.error("[tour-sync] DB GET error:", err);
    }
  }

  return NextResponse.json({ ok: true, active: false });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const room = String(body.room || "").replace(/\D/g, "").slice(0, 6);
    const sceneId = String(body.sceneId || "").trim();

    if (!room || room.length !== 6 || !sceneId) {
      return NextResponse.json({ ok: false, error: "Missing room or sceneId" }, { status: 400 });
    }

    const now = Date.now();
    const data: RoomData = { sceneId, updatedAt: now };

    // 1. Update local cache immediately
    localCache.set(room, data);

    // 2. Upsert in Neon Postgres asynchronously
    const sql = getSql();
    if (sql) {
      void (async () => {
        try {
          await ensureTable(sql);
          await sql`
            INSERT INTO tour_sync_rooms (room, scene_id, updated_at)
            VALUES (${room}, ${sceneId}, ${now})
            ON CONFLICT (room) DO UPDATE SET
              scene_id = EXCLUDED.scene_id,
              updated_at = EXCLUDED.updated_at;
          `;
        } catch (err) {
          console.error("[tour-sync] DB POST error:", err);
        }
      })();
    }

    return NextResponse.json({ ok: true, room, sceneId, updatedAt: now });
  } catch (err) {
    console.error("[tour-sync] POST handler error:", err);
    return NextResponse.json({ ok: false, error: "Server error" }, { status: 500 });
  }
}
