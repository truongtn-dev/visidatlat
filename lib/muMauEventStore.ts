/**
 * TEMPORARY — sự kiện báo cáo: lobby → host Start → chơi 2 phút → kết quả.
 * Tích hợp Neon Postgres (Serverless DB) cho Realtime Multi-instance + Local Disk + Google Sheets archive.
 */

import fs from "fs";
import path from "path";
import { neon } from "@neondatabase/serverless";
import { fetchScoresFromGoogleSheets, sendToGoogleSheets } from "@/lib/webhook";

export type MuMauPhase = "lobby" | "playing" | "results";

export type MuMauParticipant = {
  id: string;
  name: string;
  deviceId: string;
  joinedAt: number;
  played: boolean;
  score: number;
  level: number;
  correct: number;
  finishedAt?: number;
};

type SessionState = {
  sessionId: string;
  phase: MuMauPhase;
  roundId: number;
  startedAt: number | null;
  endsAt: number | null;
  durationSec: number;
  participants: Map<string, MuMauParticipant>;
  playedDevices: Set<string>;
  rev: number;
};

type SessionSnapshot = {
  sessionId?: string;
  rev: number;
  phase: MuMauPhase;
  roundId: number;
  startedAt: number | null;
  endsAt: number | null;
  durationSec: number;
  participants: MuMauParticipant[];
  playedDevices: string[];
  savedAt: number;
};

const CATEGORY = "su-kien";
const SESSION_SOURCE = "mu-mau-event-session";
const SCORE_SOURCE = "minigame-score-ishihara-event";
const DEFAULT_DURATION = 120;
const HOST_PIN = process.env.MU_MAU_EVENT_HOST_PIN?.trim() || "ORCAX";

const PHASE_WEIGHT: Record<MuMauPhase, number> = {
  lobby: 0,
  playing: 1,
  results: 2,
};

function getNeonSql(): any {
  const url =
    process.env.DATABASE_URL?.trim() ||
    process.env.POSTGRES_URL?.trim() ||
    process.env.NEON_DATABASE_URL?.trim();
  if (!url) return null;
  try {
    return neon(url);
  } catch {
    return null;
  }
}

let dbInited = false;
async function ensureDbInited(sql: any) {
  if (dbInited) return;
  dbInited = true;
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS mu_mau_session (
        id INT PRIMARY KEY DEFAULT 1,
        round_id INT NOT NULL DEFAULT 1,
        phase TEXT NOT NULL DEFAULT 'lobby',
        started_at BIGINT,
        ends_at BIGINT,
        duration_sec INT DEFAULT 120,
        rev INT DEFAULT 1,
        updated_at BIGINT
      );
    `;
    await sql`
      INSERT INTO mu_mau_session (id, round_id, phase, duration_sec, rev, updated_at)
      VALUES (1, 1, 'lobby', 120, 1, ${Date.now()})
      ON CONFLICT (id) DO NOTHING;
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS mu_mau_participants (
        round_id INT NOT NULL,
        device_id TEXT NOT NULL,
        name TEXT NOT NULL,
        score INT DEFAULT 0,
        level INT DEFAULT 1,
        correct INT DEFAULT 0,
        played BOOLEAN DEFAULT false,
        joined_at BIGINT,
        finished_at BIGINT,
        PRIMARY KEY (round_id, device_id)
      );
    `;
  } catch (err) {
    console.error("Neon DB Init error:", err);
  }
}

declare global {
  // eslint-disable-next-line no-var
  var __orcaxMuMauEventSession: SessionState | undefined;
  // eslint-disable-next-line no-var
  var __orcaxMuMauLastDiskRead: number | undefined;
  // eslint-disable-next-line no-var
  var __orcaxMuMauHydrateAt: number | undefined;
  // eslint-disable-next-line no-var
  var __orcaxMuMauPersistQueue: Promise<void> | undefined;
  // eslint-disable-next-line no-var
  var __orcaxMuMauHydrateInFlight: Promise<void> | undefined;
  // eslint-disable-next-line no-var
  var __orcaxMuMauLeaderboardCache:
    | {
        at: number;
        roundKey: number;
        rows: {
          id: string;
          name: string;
          score: number;
          level: number;
          correct: number;
        }[];
      }
    | undefined;
  // eslint-disable-next-line no-var
  var __orcaxMuMauLeaderboardInFlight:
    | Promise<
        {
          id: string;
          name: string;
          score: number;
          level: number;
          correct: number;
        }[]
      >
    | undefined;
}

const HYDRATE_SOFT_MS = 6000;
const LEADERBOARD_CACHE_MS = 10000;

function generateSessionId(roundId: number): string {
  return `sess_r${roundId}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function getDiskCachePath(): string {
  try {
    return path.join(process.cwd(), ".mu-mau-session-cache.json");
  } catch {
    return "";
  }
}

function saveToDiskCache(s: SessionState) {
  try {
    const filePath = getDiskCachePath();
    if (!filePath) return;
    const snap = toSnapshot(s);
    fs.writeFileSync(filePath, JSON.stringify(snap), "utf-8");
  } catch {
    /* ignore disk write errors */
  }
}

function loadFromDiskCache(): boolean {
  try {
    const filePath = getDiskCachePath();
    if (!filePath || !fs.existsSync(filePath)) return false;
    const raw = fs.readFileSync(filePath, "utf-8");
    const snap = parseSnap(JSON.parse(raw));
    if (snap) {
      applySnapshot(snap);
      return true;
    }
  } catch {
    /* ignore disk read errors */
  }
  return false;
}

function blankSession(): SessionState {
  return {
    sessionId: generateSessionId(1),
    phase: "lobby",
    roundId: 1,
    startedAt: null,
    endsAt: null,
    durationSec: DEFAULT_DURATION,
    participants: new Map(),
    playedDevices: new Set(),
    rev: 1,
  };
}

function syncDiskCache() {
  try {
    const filePath = getDiskCachePath();
    if (!filePath || !fs.existsSync(filePath)) return;
    const stat = fs.statSync(filePath);
    const lastRead = globalThis.__orcaxMuMauLastDiskRead || 0;
    if (stat.mtimeMs <= lastRead) return;
    globalThis.__orcaxMuMauLastDiskRead = stat.mtimeMs;
    const raw = fs.readFileSync(filePath, "utf-8");
    const snap = parseSnap(JSON.parse(raw));
    if (snap) {
      mergeSnapshot(snap);
    }
  } catch {
    /* ignore disk read errors */
  }
}

function session(): SessionState {
  if (!globalThis.__orcaxMuMauEventSession) {
    globalThis.__orcaxMuMauEventSession = blankSession();
    loadFromDiskCache();
  }
  syncDiskCache();
  return globalThis.__orcaxMuMauEventSession;
}

function tickPhase(s: SessionState) {
  if (s.phase === "playing" && s.endsAt && Date.now() >= s.endsAt) {
    s.phase = "results";
    saveToDiskCache(s);
  }
}

function toSnapshot(s: SessionState): SessionSnapshot {
  return {
    sessionId: s.sessionId,
    rev: s.rev,
    phase: s.phase,
    roundId: s.roundId,
    startedAt: s.startedAt,
    endsAt: s.endsAt,
    durationSec: s.durationSec,
    participants: Array.from(s.participants.values()),
    playedDevices: Array.from(s.playedDevices),
    savedAt: Date.now(),
  };
}

function applySnapshot(snap: SessionSnapshot) {
  const s = session();
  s.sessionId = snap.sessionId || generateSessionId(snap.roundId);
  s.rev = snap.rev;
  s.phase = snap.phase;
  s.roundId = snap.roundId;
  s.startedAt = snap.startedAt;
  s.endsAt = snap.endsAt;
  s.durationSec = snap.durationSec || DEFAULT_DURATION;
  s.participants = new Map(
    (snap.participants || []).map((p) => [p.deviceId || p.id, { ...p, id: p.deviceId || p.id }]),
  );
  s.playedDevices = new Set(snap.playedDevices || []);
  saveToDiskCache(s);
}

function mergeSnapshot(snap: SessionSnapshot) {
  const s = session();

  if (snap.roundId < s.roundId) {
    return;
  }

  if (snap.roundId > s.roundId) {
    applySnapshot(snap);
    return;
  }

  s.rev = Math.max(s.rev, snap.rev);

  if (PHASE_WEIGHT[snap.phase] > PHASE_WEIGHT[s.phase]) {
    s.phase = snap.phase;
    s.startedAt = snap.startedAt ?? s.startedAt;
    s.endsAt = snap.endsAt ?? s.endsAt;
  }

  for (const p of snap.participants || []) {
    const key = p.deviceId || p.id;
    if (!key) continue;
    const existing = s.participants.get(key);
    if (!existing) {
      s.participants.set(key, { ...p, id: key });
    } else {
      existing.name = p.name || existing.name;
      existing.played = existing.played || p.played;
      if (p.score > existing.score) {
        existing.score = p.score;
        existing.level = p.level;
        existing.correct = p.correct;
      }
      if (p.finishedAt && (!existing.finishedAt || p.finishedAt < existing.finishedAt)) {
        existing.finishedAt = p.finishedAt;
      }
    }
  }

  for (const d of snap.playedDevices || []) {
    if (d) s.playedDevices.add(d);
  }

  saveToDiskCache(s);
}

function bump(s: SessionState) {
  s.rev += 1;
  saveToDiskCache(s);
}

function persistSoon() {
  void persistNow();
}

async function persistNow() {
  const snap = toSnapshot(session());
  const run = async () => {
    await sendToGoogleSheets({
      source: SESSION_SOURCE,
      name: "_session_",
      phone: "",
      score: snap.rev,
      category: CATEGORY,
      metadata: JSON.stringify(snap),
    });
  };
  const prev = globalThis.__orcaxMuMauPersistQueue || Promise.resolve();
  const next = prev.then(run).catch(() => undefined);
  globalThis.__orcaxMuMauPersistQueue = next;
  await next;
}

export async function flushMuMauSession() {
  await persistNow();
}

function parseSnap(row: Record<string, unknown>): SessionSnapshot | null {
  try {
    const raw = row.metadata ?? row.Metadata ?? row.raw;
    let meta: unknown = raw;
    if (typeof raw === "string") {
      meta = JSON.parse(raw);
    }
    if (!meta || typeof meta !== "object") return null;
    const m = meta as SessionSnapshot;
    if (!m.phase || typeof m.roundId !== "number") return null;
    return m;
  } catch {
    return null;
  }
}

export async function hydrateMuMauSession(force = false) {
  const now = Date.now();
  const last = globalThis.__orcaxMuMauHydrateAt || 0;
  if (!force && now - last < HYDRATE_SOFT_MS) return;
  if (globalThis.__orcaxMuMauHydrateInFlight) {
    return globalThis.__orcaxMuMauHydrateInFlight;
  }

  const run = (async () => {
    try {
      let scores = await fetchScoresFromGoogleSheets();
      if (!Array.isArray(scores)) scores = [];

      const snaps: SessionSnapshot[] = [];
      for (const row of scores) {
        if (!row || typeof row !== "object") continue;
        const r = row as Record<string, unknown>;
        const source = String(r.source || r.Source || "");
        const category = String(r.category || r.Category || "");
        if (source !== SESSION_SOURCE && category !== CATEGORY) continue;
        if (
          source === SESSION_SOURCE ||
          (typeof r.metadata === "string" && r.metadata.includes('"phase"'))
        ) {
          const snap = parseSnap(r);
          if (snap) snaps.push(snap);
        }
      }

      if (snaps.length === 0) return;

      const local = session();
      const maxRoundInSnaps = Math.max(...snaps.map((s) => s.roundId));
      const targetRoundId = Math.max(local.roundId, maxRoundInSnaps);

      const roundSnaps = snaps
        .filter((s) => s.roundId === targetRoundId)
        .sort((a, b) => a.rev - b.rev || (a.savedAt || 0) - (b.savedAt || 0));

      for (const snap of roundSnaps) {
        mergeSnapshot(snap);
      }
    } catch {
      /* keep local */
    } finally {
      globalThis.__orcaxMuMauHydrateAt = Date.now();
      globalThis.__orcaxMuMauHydrateInFlight = undefined;
    }
  })();

  globalThis.__orcaxMuMauHydrateInFlight = run;
  return run;
}

export function getMuMauEventCategory() {
  return CATEGORY;
}

export function hasLocalMuMauSession() {
  const s = session();
  return s.rev > 0 || s.participants.size > 0;
}

export function verifyHostPin(pin: string | undefined | null) {
  return (pin || "").trim() === HOST_PIN;
}

export function clearLeaderboardCache() {
  globalThis.__orcaxMuMauLeaderboardCache = undefined;
}

export async function getLeaderboardFromSheets(roundId?: number): Promise<
  { id: string; name: string; score: number; level: number; correct: number }[]
> {
  const cacheKey = typeof roundId === "number" ? roundId : -1;
  const cached = globalThis.__orcaxMuMauLeaderboardCache;
  if (
    cached &&
    cached.roundKey === cacheKey &&
    Date.now() - cached.at < LEADERBOARD_CACHE_MS
  ) {
    return cached.rows;
  }
  if (globalThis.__orcaxMuMauLeaderboardInFlight) {
    return globalThis.__orcaxMuMauLeaderboardInFlight;
  }

  const run = (async () => {
    try {
      const scores = await fetchScoresFromGoogleSheets();
      if (!Array.isArray(scores)) {
        const rows = cached?.roundKey === cacheKey ? cached.rows : [];
        globalThis.__orcaxMuMauLeaderboardCache = {
          at: Date.now(),
          roundKey: cacheKey,
          rows,
        };
        return rows;
      }

      const best = new Map<
        string,
        { id: string; name: string; score: number; level: number; correct: number }
      >();

      for (const row of scores) {
        if (!row || typeof row !== "object") continue;
        const r = row as Record<string, unknown>;
        const source = String(r.source || r.Source || "");
        const category = String(r.category || r.Category || "");
        if (source === SESSION_SOURCE) continue;
        if (category !== CATEGORY && source !== SCORE_SOURCE) continue;

        const name = String(r.name || r["Player Name"] || r.Name || "").trim();
        if (!name || name === "_session_") continue;
        const score = Number(r.score ?? r.Score ?? 0);
        if (!Number.isFinite(score) || score <= 0) continue;

        let level = 1;
        let correct = 0;
        let rowRound: number | null = null;
        try {
          const metaRaw = r.metadata ?? r.Metadata;
          const meta =
            typeof metaRaw === "string" ? JSON.parse(metaRaw) : metaRaw;
          if (meta && typeof meta === "object") {
            const m = meta as Record<string, unknown>;
            if (typeof m.level === "number") level = m.level;
            if (typeof m.correct === "number") correct = m.correct;
            if (typeof m.round === "number") rowRound = m.round;
          }
        } catch {
          /* */
        }

        if (typeof roundId === "number" && rowRound !== roundId) continue;

        const key = name.toLowerCase();
        const prev = best.get(key);
        if (!prev || score > prev.score) {
          best.set(key, {
            id: `sheet-${key}`,
            name,
            score,
            level,
            correct,
          });
        }
      }

      const rows = Array.from(best.values())
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);
      globalThis.__orcaxMuMauLeaderboardCache = {
        at: Date.now(),
        roundKey: cacheKey,
        rows,
      };
      return rows;
    } catch {
      const rows = cached?.roundKey === cacheKey ? cached.rows : [];
      globalThis.__orcaxMuMauLeaderboardCache = {
        at: Date.now(),
        roundKey: cacheKey,
        rows,
      };
      return rows;
    } finally {
      globalThis.__orcaxMuMauLeaderboardInFlight = undefined;
    }
  })();

  globalThis.__orcaxMuMauLeaderboardInFlight = run;
  return run;
}

export async function getPublicSession() {
  const sql = getNeonSql();
  if (sql) {
    await ensureDbInited(sql);
    const sessionRows = await sql`SELECT * FROM mu_mau_session WHERE id = 1 LIMIT 1;`;
    const dbSession = sessionRows[0] as Record<string, unknown> | undefined;
    if (dbSession) {
      const roundId = Number(dbSession.round_id || 1);
      let phase = String(dbSession.phase || "lobby") as MuMauPhase;
      const startedAt = dbSession.started_at ? Number(dbSession.started_at) : null;
      const endsAt = dbSession.ends_at ? Number(dbSession.ends_at) : null;
      const durationSec = Number(dbSession.duration_sec || 120);
      const now = Date.now();

      if (phase === "playing" && endsAt && now >= endsAt) {
        phase = "results";
        void sql`UPDATE mu_mau_session SET phase = 'results', updated_at = ${now} WHERE id = 1;`;
      }

      const participantsRows = (await sql`
        SELECT * FROM mu_mau_participants
        WHERE round_id = ${roundId}
        ORDER BY joined_at ASC;
      `) as Record<string, unknown>[];

      const list: MuMauParticipant[] = participantsRows.map((r) => ({
        id: String(r.device_id),
        name: String(r.name),
        deviceId: String(r.device_id),
        joinedAt: Number(r.joined_at || 0),
        played: Boolean(r.played),
        score: Number(r.score || 0),
        level: Number(r.level || 1),
        correct: Number(r.correct || 0),
        finishedAt: r.finished_at ? Number(r.finished_at) : undefined,
      }));

      const top = [...list]
        .filter((p) => p.score > 0)
        .sort((a, b) => b.score - a.score || (b.finishedAt || 0) - (a.finishedAt || 0))
        .slice(0, 5)
        .map((p) => ({
          id: p.id,
          name: p.name,
          score: p.score,
          level: p.level,
          correct: p.correct,
          live: !p.played,
        }));

      const remainingSec =
        phase === "playing" && endsAt ? Math.max(0, Math.ceil((endsAt - now) / 1000)) : 0;

      return {
        sessionId: `sess_r${roundId}`,
        phase,
        roundId,
        startedAt,
        endsAt,
        durationSec,
        remainingSec,
        participantCount: list.length,
        playedCount: list.filter((p) => p.played).length,
        participants: list.map((p) => ({
          id: p.id,
          name: p.name,
          joinedAt: p.joinedAt,
          played: p.played,
          score: p.score,
        })),
        top,
      };
    }
  }

  const s = session();
  tickPhase(s);
  const list = Array.from(s.participants.values()).sort(
    (a, b) => a.joinedAt - b.joinedAt,
  );
  const top = [...list]
    .filter((p) => p.score > 0)
    .sort((a, b) => b.score - a.score || (b.finishedAt || 0) - (a.finishedAt || 0))
    .slice(0, 5)
    .map((p) => ({
      id: p.id,
      name: p.name,
      score: p.score,
      level: p.level,
      correct: p.correct,
      live: !p.played,
    }));

  const now = Date.now();
  const remainingSec =
    s.phase === "playing" && s.endsAt
      ? Math.max(0, Math.ceil((s.endsAt - now) / 1000))
      : 0;

  return {
    sessionId: s.sessionId,
    phase: s.phase,
    roundId: s.roundId,
    startedAt: s.startedAt,
    endsAt: s.endsAt,
    durationSec: s.durationSec,
    remainingSec,
    participantCount: list.length,
    playedCount: list.filter((p) => p.played).length,
    participants: list.map((p) => ({
      id: p.id,
      name: p.name,
      joinedAt: p.joinedAt,
      played: p.played,
      score: p.score,
    })),
    top,
  };
}

export async function registerParticipant(input: {
  name: string;
  deviceId: string;
}): Promise<{ ok: true; participant: MuMauParticipant } | { ok: false; error: string }> {
  const name = input.name.trim();
  const deviceId = input.deviceId.trim();
  if (!name || !deviceId) {
    return { ok: false, error: "Thiếu tên hoặc thiết bị." };
  }

  const sql = getNeonSql();
  if (sql) {
    await ensureDbInited(sql);
    const sessionRows = await sql`SELECT * FROM mu_mau_session WHERE id = 1 LIMIT 1;`;
    const dbSession = sessionRows[0] as Record<string, unknown> | undefined;
    if (dbSession) {
      const phase = String(dbSession.phase || "lobby");
      if (phase === "playing") return { ok: false, error: "Vòng đang chơi — chờ hết giờ rồi đăng ký vòng sau." };
      if (phase === "results") return { ok: false, error: "Vòng đã kết thúc — chờ host mở lại lobby." };
      const roundId = Number(dbSession.round_id || 1);
      const now = Date.now();
      await sql`
        INSERT INTO mu_mau_participants (round_id, device_id, name, joined_at, played, score, level, correct)
        VALUES (${roundId}, ${deviceId}, ${name}, ${now}, false, 0, 1, 0)
        ON CONFLICT (round_id, device_id)
        DO UPDATE SET name = EXCLUDED.name;
      `;
      persistSoon();
      return {
        ok: true,
        participant: { id: deviceId, name, deviceId, joinedAt: now, played: false, score: 0, level: 1, correct: 0 },
      };
    }
  }

  const s = session();
  tickPhase(s);
  if (s.phase === "playing") {
    return { ok: false, error: "Vòng đang chơi — chờ hết giờ rồi đăng ký vòng sau." };
  }
  if (s.phase === "results") {
    return { ok: false, error: "Vòng đã kết thúc — chờ host mở lại lobby." };
  }

  const existing = s.participants.get(deviceId);
  if (existing) {
    existing.name = name;
    bump(s);
    persistSoon();
    return { ok: true, participant: existing };
  }

  const participant: MuMauParticipant = {
    id: deviceId,
    name,
    deviceId,
    joinedAt: Date.now(),
    played: false,
    score: 0,
    level: 1,
    correct: 0,
  };
  s.participants.set(deviceId, participant);
  bump(s);
  persistSoon();
  return { ok: true, participant };
}

export async function startRound(_pin?: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const sql = getNeonSql();
  if (sql) {
    await ensureDbInited(sql);
    const sessionRows = await sql`SELECT * FROM mu_mau_session WHERE id = 1 LIMIT 1;`;
    const dbSession = sessionRows[0] as Record<string, unknown> | undefined;
    if (dbSession) {
      if (dbSession.phase === "playing") return { ok: false, error: "Vòng đang chạy." };
      const roundId = Number(dbSession.round_id || 1);
      const countRows = (await sql`SELECT COUNT(*)::int as count FROM mu_mau_participants WHERE round_id = ${roundId};`) as Record<string, unknown>[];
      const count = Number(countRows[0]?.count || 0);
      if (count === 0) return { ok: false, error: "Chưa có ai đăng ký." };
      const now = Date.now();
      const duration = Number(dbSession.duration_sec || 120);
      const endsAt = now + duration * 1000;
      await sql`
        UPDATE mu_mau_session
        SET phase = 'playing', started_at = ${now}, ends_at = ${endsAt}, rev = rev + 1, updated_at = ${now}
        WHERE id = 1;
      `;
      await sql`
        UPDATE mu_mau_participants
        SET played = false, score = 0, level = 1, correct = 0, finished_at = NULL
        WHERE round_id = ${roundId};
      `;
      clearLeaderboardCache();
      persistSoon();
      return { ok: true };
    }
  }

  const s = session();
  tickPhase(s);
  if (s.phase === "playing") {
    return { ok: false, error: "Vòng đang chạy." };
  }
  if (s.participants.size === 0) {
    return {
      ok: false,
      error: "Chưa có ai đăng ký (hoặc chưa sync). Đợi 1–2 giây rồi bấm Bắt đầu lại.",
    };
  }

  const now = Date.now();
  s.phase = "playing";
  s.startedAt = now;
  s.endsAt = now + s.durationSec * 1000;
  s.playedDevices = new Set();
  for (const p of Array.from(s.participants.values())) {
    p.played = false;
    p.score = 0;
    p.level = 1;
    p.correct = 0;
    p.finishedAt = undefined;
  }
  clearLeaderboardCache();
  bump(s);
  persistSoon();
  return { ok: true };
}

export async function resetToLobby(_pin?: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const sql = getNeonSql();
  if (sql) {
    await ensureDbInited(sql);
    const now = Date.now();
    await sql`
      UPDATE mu_mau_session
      SET round_id = round_id + 1, phase = 'lobby', started_at = NULL, ends_at = NULL, rev = rev + 1, updated_at = ${now}
      WHERE id = 1;
    `;
    clearLeaderboardCache();
    persistSoon();
    return { ok: true };
  }

  const s = session();
  s.roundId += 1;
  s.sessionId = generateSessionId(s.roundId);
  s.phase = "lobby";
  s.startedAt = null;
  s.endsAt = null;
  s.participants = new Map();
  s.playedDevices = new Set();
  clearLeaderboardCache();
  bump(s);
  persistSoon();
  return { ok: true };
}

export async function forceResults(_pin?: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const sql = getNeonSql();
  if (sql) {
    await ensureDbInited(sql);
    const now = Date.now();
    await sql`
      UPDATE mu_mau_session
      SET phase = 'results', ends_at = ${now}, updated_at = ${now}
      WHERE id = 1;
    `;
    persistSoon();
    return { ok: true };
  }

  const s = session();
  s.phase = "results";
  s.endsAt = Date.now();
  bump(s);
  persistSoon();
  return { ok: true };
}

export async function updateLiveScore(input: {
  name: string;
  deviceId: string;
  score: number;
  level: number;
  correct: number;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const deviceId = input.deviceId.trim();
  if (!deviceId) return { ok: false, error: "Thiếu thiết bị." };
  const name = input.name.trim() || "Người chơi";

  const sql = getNeonSql();
  if (sql) {
    await ensureDbInited(sql);
    const sessionRows = await sql`SELECT * FROM mu_mau_session WHERE id = 1 LIMIT 1;`;
    const dbSession = sessionRows[0] as Record<string, unknown> | undefined;
    if (dbSession) {
      if (dbSession.phase !== "playing") return { ok: false, error: "Chưa tới lúc chơi." };
      const roundId = Number(dbSession.round_id || 1);
      await sql`
        INSERT INTO mu_mau_participants (round_id, device_id, name, score, level, correct, joined_at, played)
        VALUES (${roundId}, ${deviceId}, ${name}, ${input.score}, ${input.level}, ${input.correct}, ${Date.now()}, false)
        ON CONFLICT (round_id, device_id)
        DO UPDATE SET
          score = GREATEST(mu_mau_participants.score, EXCLUDED.score),
          level = GREATEST(mu_mau_participants.level, EXCLUDED.level),
          correct = GREATEST(mu_mau_participants.correct, EXCLUDED.correct),
          name = EXCLUDED.name;
      `;
      persistSoon();
      return { ok: true };
    }
  }

  const s = session();
  tickPhase(s);
  if (s.phase !== "playing") {
    return { ok: false, error: "Chưa tới lúc chơi." };
  }

  let p = s.participants.get(deviceId);
  if (!p) {
    const claimed = await claimSeat({
      name: input.name || "Người chơi",
      deviceId,
    });
    if (!claimed.ok) return claimed;
    p = claimed.participant;
  }
  if (p.played) return { ok: true };

  p.name = input.name.trim() || p.name;
  p.score = Math.max(0, Math.floor(input.score));
  p.level = Math.max(1, Math.floor(input.level));
  p.correct = Math.max(0, Math.floor(input.correct));
  bump(s);
  persistSoon();
  return { ok: true };
}

export async function submitScore(input: {
  name: string;
  deviceId: string;
  score: number;
  level: number;
  correct: number;
}): Promise<
  | {
      ok: true;
      participant: MuMauParticipant;
      top: MuMauParticipant[];
      rank: number;
      totalRanked: number;
    }
  | { ok: false; error: string }
> {
  const deviceId = input.deviceId.trim();
  const name = input.name.trim() || "Người chơi";
  const score = Math.max(0, Math.floor(input.score));
  const level = Math.max(1, Math.floor(input.level));
  const correct = Math.max(0, Math.floor(input.correct));

  const sql = getNeonSql();
  if (sql) {
    await ensureDbInited(sql);
    const sessionRows = await sql`SELECT * FROM mu_mau_session WHERE id = 1 LIMIT 1;`;
    const dbSession = sessionRows[0] as Record<string, unknown> | undefined;
    if (dbSession) {
      const roundId = Number(dbSession.round_id || 1);
      const now = Date.now();
      await sql`
        INSERT INTO mu_mau_participants (round_id, device_id, name, score, level, correct, joined_at, played, finished_at)
        VALUES (${roundId}, ${deviceId}, ${name}, ${score}, ${level}, ${correct}, ${now}, true, ${now})
        ON CONFLICT (round_id, device_id)
        DO UPDATE SET
          played = true,
          score = GREATEST(mu_mau_participants.score, EXCLUDED.score),
          level = GREATEST(mu_mau_participants.level, EXCLUDED.level),
          correct = GREATEST(mu_mau_participants.correct, EXCLUDED.correct),
          finished_at = COALESCE(mu_mau_participants.finished_at, ${now}),
          name = EXCLUDED.name;
      `;
      persistSoon();
      const publicData = await getPublicSession();
      const rank = Math.max(1, publicData.participants.findIndex((p) => p.id === deviceId) + 1);
      return {
        ok: true,
        participant: { id: deviceId, name, deviceId, joinedAt: now, played: true, score, level, correct, finishedAt: now },
        top: publicData.top as any,
        rank,
        totalRanked: publicData.participantCount,
      };
    }
  }

  const s = session();
  tickPhase(s);

  if (s.phase !== "playing" && s.phase !== "results") {
    return { ok: false, error: "Chưa tới lúc chơi hoặc vòng đã hết." };
  }

  let p = s.participants.get(deviceId);
  if (!p) {
    const claimed = await claimSeat({
      name: input.name || "Người chơi",
      deviceId,
    });
    if (!claimed.ok) {
      return { ok: false, error: "Bạn chưa đăng ký trong lobby." };
    }
    p = claimed.participant;
  }

  if (!p.played) {
    p.played = true;
    p.name = input.name.trim() || p.name;
    p.score = Math.max(0, Math.floor(input.score));
    p.level = Math.max(1, Math.floor(input.level));
    p.correct = Math.max(0, Math.floor(input.correct));
    p.finishedAt = Date.now();
    s.playedDevices.add(deviceId);
    bump(s);
    persistSoon();
  }

  const ranked = Array.from(s.participants.values())
    .filter((x) => x.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score || (a.finishedAt || 0) - (b.finishedAt || 0),
    );
  const rank = Math.max(1, ranked.findIndex((x) => x.id === deviceId) + 1);
  const top = ranked.slice(0, 5);

  return {
    ok: true,
    participant: p,
    top,
    rank,
    totalRanked: ranked.length,
  };
}

export async function claimSeat(input: {
  name: string;
  deviceId: string;
}): Promise<{ ok: true; participant: MuMauParticipant } | { ok: false; error: string }> {
  const name = input.name.trim();
  const deviceId = input.deviceId.trim();
  if (!name || !deviceId) {
    return { ok: false, error: "Thiếu tên hoặc thiết bị." };
  }

  const sql = getNeonSql();
  if (sql) {
    await ensureDbInited(sql);
    const sessionRows = await sql`SELECT * FROM mu_mau_session WHERE id = 1 LIMIT 1;`;
    const dbSession = sessionRows[0] as Record<string, unknown> | undefined;
    if (dbSession) {
      const roundId = Number(dbSession.round_id || 1);
      const phase = String(dbSession.phase || "lobby");
      if (phase === "results") return { ok: false, error: "Vòng đã kết thúc — chờ host mở lại lobby." };
      const now = Date.now();
      await sql`
        INSERT INTO mu_mau_participants (round_id, device_id, name, joined_at, played, score, level, correct)
        VALUES (${roundId}, ${deviceId}, ${name}, ${now}, false, 0, 1, 0)
        ON CONFLICT (round_id, device_id)
        DO UPDATE SET name = EXCLUDED.name;
      `;
      persistSoon();
      return {
        ok: true,
        participant: { id: deviceId, name, deviceId, joinedAt: now, played: false, score: 0, level: 1, correct: 0 },
      };
    }
  }

  const s = session();
  tickPhase(s);

  const existing = s.participants.get(deviceId);
  if (existing) {
    existing.name = name || existing.name;
    return { ok: true, participant: existing };
  }

  if (s.phase === "results") {
    return { ok: false, error: "Vòng đã kết thúc — chờ host mở lại lobby." };
  }

  if (s.phase === "playing") {
    const remainingSec = s.endsAt
      ? Math.max(0, Math.ceil((s.endsAt - Date.now()) / 1000))
      : 0;
    if (remainingSec < 15) {
      return { ok: false, error: "Sắp hết giờ — không vào thêm được." };
    }
  }

  const participant: MuMauParticipant = {
    id: deviceId,
    name,
    deviceId,
    joinedAt: Date.now(),
    played: false,
    score: 0,
    level: 1,
    correct: 0,
  };
  s.participants.set(deviceId, participant);
  bump(s);
  persistSoon();
  return { ok: true, participant };
}

export async function canDevicePlay(deviceId: string) {
  const id = deviceId.trim();

  const sql = getNeonSql();
  if (sql) {
    await ensureDbInited(sql);
    const sessionRows = await sql`SELECT * FROM mu_mau_session WHERE id = 1 LIMIT 1;`;
    const dbSession = sessionRows[0] as Record<string, unknown> | undefined;
    if (dbSession) {
      const phase = String(dbSession.phase || "lobby");
      if (phase !== "playing") {
        return { ok: false as const, error: "Chờ host bấm Bắt đầu trên màn hình lớn." };
      }
      const roundId = Number(dbSession.round_id || 1);
      const endsAt = dbSession.ends_at ? Number(dbSession.ends_at) : 0;
      const pRows = (await sql`
        SELECT * FROM mu_mau_participants
        WHERE round_id = ${roundId} AND device_id = ${id}
        LIMIT 1;
      `) as Record<string, unknown>[];

      const p = pRows[0];
      if (!p) return { ok: false as const, error: "Chưa đăng ký lobby." };
      if (Boolean(p.played)) return { ok: false as const, error: "Bạn đã chơi xong vòng này." };

      const remainingSec = endsAt ? Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)) : 0;
      if (remainingSec <= 0) return { ok: false as const, error: "Hết giờ." };
      return { ok: true as const, remainingSec, endsAt };
    }
  }

  const s = session();
  tickPhase(s);
  if (s.phase !== "playing") {
    return { ok: false as const, error: "Chờ host bấm Bắt đầu trên màn hình lớn." };
  }
  const p = s.participants.get(id);
  if (!p) return { ok: false as const, error: "Chưa đăng ký lobby." };
  if (p.played || s.playedDevices.has(id)) {
    return { ok: false as const, error: "Bạn đã chơi xong vòng này." };
  }
  const remainingSec = s.endsAt
    ? Math.max(0, Math.ceil((s.endsAt - Date.now()) / 1000))
    : 0;
  if (remainingSec <= 0) {
    return { ok: false as const, error: "Hết giờ." };
  }
  return { ok: true as const, remainingSec, endsAt: s.endsAt! };
}
