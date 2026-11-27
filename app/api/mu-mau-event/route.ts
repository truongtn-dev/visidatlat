/**
 * TEMPORARY — API sự kiện mù màu: lobby / start / score / reset.
 */
import { NextResponse } from "next/server";
import {
  canDevicePlay,
  claimSeat,
  flushMuMauSession,
  forceResults,
  getLeaderboardFromSheets,
  getMuMauEventCategory,
  getPublicSession,
  hasLocalMuMauSession,
  hydrateMuMauSession,
  registerParticipant,
  resetToLobby,
  startRound,
  submitScore,
  updateLiveScore,
  verifyHostPin,
} from "@/lib/muMauEventStore";
import { sendToGoogleSheets } from "@/lib/webhook";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Payload nhanh: TOP live từ memory; Sheet chỉ khi results + thiếu TOP (cùng round). */
async function publicPayload(opts?: { includeSheets?: boolean }) {
  const session = await getPublicSession();
  const includeSheets = opts?.includeSheets !== false;

  // Lobby / đang chơi: không kéo điểm Sheet vòng cũ → TOP trống sau "Vòng mới"
  if (
    !includeSheets ||
    session.phase === "lobby" ||
    session.phase === "playing" ||
    session.top.length > 0
  ) {
    return {
      ok: true as const,
      ...session,
      category: getMuMauEventCategory(),
      updatedAt: Date.now(),
    };
  }

  const sheetTop = await getLeaderboardFromSheets(session.roundId);
  if (sheetTop.length === 0) {
    return {
      ok: true as const,
      ...session,
      category: getMuMauEventCategory(),
      updatedAt: Date.now(),
    };
  }

  const byName = new Map<
    string,
    {
      id: string;
      name: string;
      score: number;
      level: number;
      correct: number;
      live?: boolean;
    }
  >();
  for (const row of [...sheetTop, ...session.top]) {
    const key = row.name.toLowerCase();
    const prev = byName.get(key);
    if (!prev || row.score > prev.score) {
      byName.set(key, {
        ...row,
        live:
          "live" in row
            ? Boolean((row as { live?: boolean }).live)
            : false,
      });
    }
  }
  const top = Array.from(byName.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
  return {
    ok: true as const,
    ...session,
    top,
    category: getMuMauEventCategory(),
    updatedAt: Date.now(),
  };
}

export async function GET() {
  // Poll nhanh: chỉ await hydrate khi instance lạnh; còn lại hydrate nền
  if (!hasLocalMuMauSession()) {
    await hydrateMuMauSession(true);
  } else {
    void hydrateMuMauSession(false);
  }
  return NextResponse.json(await publicPayload());
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      action?: string;
      name?: string;
      phone?: string;
      deviceId?: string;
      score?: number;
      level?: number;
      correct?: number;
      pin?: string;
    };

    const action = body.action || "score";

    // progress: chỉ cập nhật memory + persistSoon (không chờ Sheet)
    if (action === "progress") {
      const result = await updateLiveScore({
        name: body.name || "",
        deviceId: body.deviceId || "",
        score:
          typeof body.score === "number" ? body.score : Number(body.score) || 0,
        level: typeof body.level === "number" ? body.level : 1,
        correct: typeof body.correct === "number" ? body.correct : 0,
      });
      if (!result.ok) {
        return NextResponse.json(result, { status: 400 });
      }
      return NextResponse.json({ ok: true });
    }

    void hydrateMuMauSession(false);

    if (action === "verifyHost") {
      if (!verifyHostPin(body.pin)) {
        return NextResponse.json(
          { ok: false, error: "Sai mã host." },
          { status: 403 },
        );
      }
      return NextResponse.json({ ok: true });
    }

    if (action === "register") {
      const result = await registerParticipant({
        name: body.name || "",
        deviceId: body.deviceId || "",
      });
      if (!result.ok) {
        return NextResponse.json(result, { status: 400 });
      }
      void flushMuMauSession();
      return NextResponse.json({
        ok: true,
        participant: {
          id: result.participant.id,
          name: result.participant.name,
        },
        session: await publicPayload({ includeSheets: false }),
      });
    }

    if (action === "start") {
      let result = await startRound();
      if (!result.ok && result.error.includes("Chưa có ai")) {
        await hydrateMuMauSession(true);
        result = await startRound();
      }
      if (!result.ok) {
        return NextResponse.json(result, { status: 400 });
      }
      void flushMuMauSession();
      return NextResponse.json({
        ok: true,
        session: await publicPayload({ includeSheets: false }),
      });
    }

    if (action === "reset") {
      const result = await resetToLobby();
      if (!result.ok) {
        return NextResponse.json(result, { status: 400 });
      }
      void flushMuMauSession();
      return NextResponse.json({
        ok: true,
        session: await publicPayload({ includeSheets: false }),
      });
    }

    if (action === "finish") {
      const result = await forceResults();
      if (!result.ok) {
        return NextResponse.json(result, { status: 400 });
      }
      void flushMuMauSession();
      return NextResponse.json({
        ok: true,
        session: await publicPayload({ includeSheets: false }),
      });
    }

    if (action === "canPlay") {
      let result = await canDevicePlay(body.deviceId || "");
      if (!result.ok && result.error === "Chưa đăng ký lobby.") {
        if (body.name) {
          await claimSeat({ name: body.name, deviceId: body.deviceId || "" });
          void flushMuMauSession();
        }
        result = await canDevicePlay(body.deviceId || "");
      }
      return NextResponse.json({
        ...result,
        session: await publicPayload({ includeSheets: false }),
      });
    }

    if (action === "claimSeat") {
      const result = await claimSeat({
        name: body.name || "",
        deviceId: body.deviceId || "",
      });
      if (!result.ok) {
        return NextResponse.json(result, { status: 400 });
      }
      void flushMuMauSession();
      return NextResponse.json({
        ok: true,
        participant: {
          id: result.participant.id,
          name: result.participant.name,
        },
        session: await publicPayload({ includeSheets: false }),
      });
    }

    // default: submit score
    let result = await submitScore({
      name: body.name || "",
      deviceId: body.deviceId || "",
      score: typeof body.score === "number" ? body.score : Number(body.score),
      level: typeof body.level === "number" ? body.level : 1,
      correct: typeof body.correct === "number" ? body.correct : 0,
    });

    if (!result.ok && result.error.includes("chưa đăng ký")) {
      if (body.name) {
        await claimSeat({ name: body.name || "", deviceId: body.deviceId || "" });
      }
      result = await submitScore({
        name: body.name || "",
        deviceId: body.deviceId || "",
        score: typeof body.score === "number" ? body.score : Number(body.score),
        level: typeof body.level === "number" ? body.level : 1,
        correct: typeof body.correct === "number" ? body.correct : 0,
      });
    }

    if (!result.ok) {
      return NextResponse.json(result, { status: 400 });
    }

    await flushMuMauSession();

    void sendToGoogleSheets({
      source: "minigame-score-ishihara-event",
      name: result.participant.name,
      phone: "",
      score: result.participant.score,
      category: getMuMauEventCategory(),
      metadata: JSON.stringify({
        level: result.participant.level,
        correct: result.participant.correct,
        event: "bao-cao-2phut",
        round: (await getPublicSession()).roundId,
      }),
    });

    return NextResponse.json({
      ok: true,
      entry: result.participant,
      top: result.top,
      rank: result.rank,
      totalRanked: result.totalRanked,
      session: await publicPayload(),
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Bad request" }, { status: 400 });
  }
}
