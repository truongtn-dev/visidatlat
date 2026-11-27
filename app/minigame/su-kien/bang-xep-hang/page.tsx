/**
 * TEMPORARY — Màn hình host sáng: danh sách → Bắt đầu → TOP 5 → Kết quả.
 */
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Crown,
  Flame,
  Medal,
  Play,
  Radio,
  RotateCcw,
  Square,
  Trophy,
  Users,
} from "lucide-react";

type Participant = {
  id: string;
  name: string;
  joinedAt: number;
  played: boolean;
  score: number;
};

type TopRow = {
  id: string;
  name: string;
  score: number;
  level: number;
  correct: number;
};

type Session = {
  phase: "lobby" | "playing" | "results";
  roundId: number;
  remainingSec: number;
  durationSec: number;
  participantCount: number;
  playedCount: number;
  participants: Participant[];
  top: TopRow[];
};

function HookScore({ value }: { value: number }) {
  const text = value.toLocaleString("vi-VN");
  return (
    <span className="inline-flex tabular-nums font-black tracking-tighter">
      {text.split("").map((ch, i) =>
        /\d/.test(ch) ? (
          <motion.span
            key={`${i}-${ch}-${value}`}
            initial={{ y: -18, opacity: 0.2 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            className="inline-block w-[0.58em]"
          >
            {ch}
          </motion.span>
        ) : (
          <span key={`${i}-${ch}`}>{ch}</span>
        ),
      )}
    </span>
  );
}

function RankIcon({ rank, filled }: { rank: number; filled: boolean }) {
  if (!filled) {
    return (
      <span className="text-2xl md:text-3xl font-black text-slate-300">{rank}</span>
    );
  }
  if (rank === 1) return <Crown className="w-7 h-7 md:w-8 md:h-8 text-white" />;
  if (rank === 2) return <Medal className="w-7 h-7 text-slate-600" />;
  if (rank === 3) return <Medal className="w-7 h-7 text-blue-600" />;
  return (
    <span className="text-2xl md:text-3xl font-black text-blue-700">{rank}</span>
  );
}

export default function MuMauEventHostBoard() {
  const [unlocked, setUnlocked] = useState(false);
  const [gatePin, setGatePin] = useState("");
  const [gateErr, setGateErr] = useState("");
  const [gateBusy, setGateBusy] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [err, setErr] = useState("");
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("orcax-mu-mau-host-ok") === "1") {
        setUnlocked(true);
      }
    } catch {
      /* */
    }
  }, []);

  const unlockHost = async () => {
    setGateErr("");
    setGateBusy(true);
    try {
      const res = await fetch("/api/mu-mau-event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verifyHost", pin: gatePin }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!data.ok) {
        setGateErr(data.error || "Sai mã.");
        return;
      }
      try {
        sessionStorage.setItem("orcax-mu-mau-host-ok", "1");
      } catch {
        /* */
      }
      setUnlocked(true);
    } catch {
      setGateErr("Không kết nối được.");
    } finally {
      setGateBusy(false);
    }
  };

  const load = useCallback(async () => {
    if (!unlocked) return;
    try {
      const res = await fetch("/api/mu-mau-event", { cache: "no-store" });
      const data = (await res.json()) as Session & { ok?: boolean };
      if (data.ok) setSession(data);
    } catch {
      /* */
    }
  }, [unlocked]);

  useEffect(() => {
    if (!unlocked) return;
    let inFlight = false;
    const tick = async () => {
      if (inFlight) return;
      inFlight = true;
      try {
        await load();
      } finally {
        inFlight = false;
      }
    };
    void tick();
    const poll = window.setInterval(() => void tick(), 1000);
    return () => window.clearInterval(poll);
  }, [load, unlocked]);

  const hostAction = async (action: "start" | "reset" | "finish") => {
    setErr("");
    if (action === "start") setStarting(true);
    try {
      const run = async () => {
        const res = await fetch("/api/mu-mau-event", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action }),
        });
        return (await res.json()) as {
          ok?: boolean;
          error?: string;
          session?: Session;
        };
      };

      let data = await run();
      if (
        action === "start" &&
        !data.ok &&
        (data.error || "").includes("Chưa có ai")
      ) {
        await load();
        await new Promise((r) => window.setTimeout(r, 1200));
        data = await run();
      }

      if (!data.ok) {
        setErr(data.error || "Lỗi");
        return;
      }
      if (data.session) setSession(data.session);
      else void load();
    } finally {
      setStarting(false);
    }
  };

  const phase = session?.phase ?? "lobby";
  const mm = String(Math.floor((session?.remainingSec ?? 0) / 60));
  const ss = String((session?.remainingSec ?? 0) % 60).padStart(2, "0");

  const topPad = [...(session?.top ?? [])];
  while (topPad.length < 5) {
    topPad.push({
      id: `e-${topPad.length}`,
      name: "Đang chờ…",
      score: 0,
      level: 0,
      correct: 0,
    });
  }

  const phaseLabel =
    phase === "lobby"
      ? "Đang nhận đăng ký"
      : phase === "playing"
        ? "Đang chơi"
        : "Kết quả";

  if (!unlocked) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-slate-50 text-slate-900 flex items-center justify-center px-4 pt-20 pb-10">
        <div className="w-full max-w-md rounded-3xl border border-blue-100 bg-white shadow-xl p-6 sm:p-8 text-center">
          <div className="mx-auto mb-5 w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-200">
            <Trophy className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black uppercase tracking-tighter mb-2">
            Màn hình host
          </h1>
          <p className="text-slate-500 text-sm font-bold mb-6">
            Chỉ dành cho ban tổ chức. Người chơi vào{" "}
            <Link href="/minigame/su-kien" className="text-blue-600 underline">
              /minigame/su-kien
            </Link>
            .
          </p>
          <input
            type="password"
            placeholder="Mã host"
            value={gatePin}
            onChange={(e) => setGatePin(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") void unlockHost();
            }}
            className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-bold outline-none focus:border-blue-600 mb-3"
          />
          {gateErr && (
            <p className="text-rose-600 text-xs font-bold mb-3">{gateErr}</p>
          )}
          <button
            type="button"
            disabled={!gatePin.trim() || gateBusy}
            onClick={() => void unlockHost()}
            className="w-full py-3.5 rounded-2xl bg-blue-600 text-white font-black uppercase tracking-widest text-sm disabled:opacity-40"
          >
            {gateBusy ? "Đang mở…" : "Vào bảng host"}
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen relative bg-gradient-to-b from-blue-50 via-white to-slate-50 text-slate-900 overflow-x-hidden">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="absolute -top-24 left-0 w-[280px] h-[280px] rounded-full bg-blue-400/15 blur-[80px]" />
        <div className="absolute top-1/3 right-0 w-[280px] h-[280px] rounded-full bg-sky-300/20 blur-[80px]" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 pb-8 md:pb-10">
        {/* Thanh host — trong flow, không fixed (tránh bị cắt lệch layout site) */}
        <div className="mb-8 rounded-3xl border border-blue-100 bg-white/95 backdrop-blur-xl shadow-[0_8px_30px_rgba(37,99,235,0.08)] px-4 sm:px-6 py-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-blue-600 text-[10px] font-black uppercase tracking-[0.28em] flex items-center gap-2 mb-1.5">
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600" />
                </span>
                <Radio className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{phaseLabel}</span>
              </p>
              <h1 className="text-lg sm:text-2xl md:text-3xl lg:text-4xl font-black uppercase tracking-tight flex items-center gap-2 sm:gap-3 shrink-0">
                <span className="inline-flex shrink-0 items-center justify-center w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-200">
                  <Trophy className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
                </span>
                <span className="leading-none whitespace-nowrap">Thách thức sắc giác</span>
              </h1>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 shrink-0">
              {phase === "playing" && (
                <div className="bg-gradient-to-br from-rose-500 to-rose-600 text-white rounded-2xl px-5 py-2.5 text-center shadow-lg shadow-rose-200 sm:mr-1">
                  <p className="text-[9px] font-black uppercase opacity-90">Thời gian</p>
                  <p className="text-3xl font-black tabular-nums leading-none tracking-tight">
                    {mm}:{ss}
                  </p>
                </div>
              )}
              {phase !== "playing" ? (
                <button
                  type="button"
                  disabled={starting}
                  onClick={() => void hostAction("start")}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-blue-600 text-white font-black uppercase tracking-widest text-sm shadow-xl shadow-blue-300/60 hover:bg-blue-700 active:scale-[0.98] transition disabled:opacity-60"
                >
                  <Play className="w-5 h-5 fill-current" />
                  {starting ? "Đang bắt đầu…" : "Bắt đầu"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void hostAction("finish")}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-slate-100 text-slate-800 font-black uppercase text-sm border border-slate-200"
                >
                  <Square className="w-4 h-4" /> Kết thúc
                </button>
              )}
              <button
                type="button"
                onClick={() => void hostAction("reset")}
                className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-slate-900 text-white font-black uppercase text-xs"
              >
                <RotateCcw className="w-4 h-4" /> Vòng mới
              </button>
            </div>
          </div>
          {err && (
            <p className="mt-3 text-center text-rose-600 text-xs font-bold">{err}</p>
          )}
        </div>

        <section className="mb-10">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2 text-slate-700 text-xs font-black uppercase tracking-widest">
              <Users className="w-4 h-4 text-blue-600" />
              Tham gia
              <span className="inline-flex items-center justify-center min-w-7 h-7 px-2 rounded-full bg-blue-600 text-white text-sm">
                {session?.participantCount ?? 0}
              </span>
              <span className="text-slate-300">·</span>
              Đã nộp
              <span className="inline-flex items-center justify-center min-w-7 h-7 px-2 rounded-full bg-emerald-500 text-white text-sm">
                {session?.playedCount ?? 0}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5 min-h-[48px]">
            <AnimatePresence mode="popLayout">
              {(session?.participants ?? []).map((p) => (
                <motion.div
                  key={p.id}
                  layout
                  initial={{ scale: 0.85, opacity: 0, y: 8 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  className={`px-5 py-2.5 rounded-full text-sm font-black shadow-sm ${
                    p.played
                      ? "bg-emerald-500 text-white"
                      : p.score > 0
                        ? "bg-blue-600 text-white"
                        : "bg-white text-slate-800 border border-blue-100"
                  }`}
                >
                  {p.name}
                  {p.score > 0 && (
                    <span className="ml-2 tabular-nums opacity-90">
                      {p.score.toLocaleString()}
                    </span>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
            {(session?.participants.length ?? 0) === 0 && (
              <p className="text-slate-400 text-sm font-bold py-2">
                Chờ người đăng ký…
              </p>
            )}
          </div>
        </section>

        <section>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-blue-600 text-[11px] font-black uppercase tracking-[0.4em] mb-2">
                Live ranking
              </p>
              <h2 className="flex items-center gap-3 text-5xl md:text-7xl font-black tracking-tighter leading-none">
                <span className="bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 bg-clip-text text-transparent">
                  TOP 5
                </span>
                <Trophy className="w-10 h-10 md:w-14 md:h-14 text-blue-500 drop-shadow-sm" />
              </h2>
            </div>
          </div>

          <div className="space-y-3 md:space-y-4">
            {topPad.map((row, i) => {
              const empty = row.id.startsWith("e-");
              const rank = i + 1;
              const first = !empty && rank === 1;
              const second = !empty && rank === 2;
              const third = !empty && rank === 3;

              let shell =
                "bg-white/90 border border-slate-100 shadow-[0_10px_40px_rgba(15,23,42,0.04)]";
              let nameClass = "text-slate-900";
              let metaClass = "text-slate-400";
              let scoreClass = "text-blue-600";
              let badge =
                "bg-slate-50 border border-slate-100 text-slate-500";

              if (empty) {
                shell =
                  "bg-white/50 border border-slate-100/80 shadow-none";
                nameClass = "text-slate-300";
                scoreClass = "text-slate-200";
                badge = "bg-slate-50 text-slate-300 border border-slate-100";
              } else if (first) {
                shell =
                  "bg-gradient-to-r from-blue-600 via-blue-600 to-sky-500 border-0 text-white shadow-[0_20px_50px_rgba(37,99,235,0.35)] scale-[1.01]";
                nameClass = "text-white";
                metaClass = "text-blue-100";
                scoreClass = "text-white";
                badge = "bg-white/20 text-white border border-white/20";
              } else if (second) {
                shell =
                  "bg-gradient-to-r from-slate-100 to-white border border-slate-200 shadow-md";
                badge = "bg-slate-200 text-slate-700 border-0";
              } else if (third) {
                shell =
                  "bg-gradient-to-r from-blue-50 to-white border border-blue-100 shadow-md";
                badge = "bg-blue-100 text-blue-700 border-0";
              }

              return (
                <motion.div
                  key={row.id}
                  layout
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className={`rounded-[28px] ${shell} px-4 md:px-7 ${
                    first ? "py-5 md:py-7" : "py-4 md:py-5"
                  } flex items-center gap-4 md:gap-6`}
                >
                  <div
                    className={`w-14 h-14 md:w-16 md:h-16 rounded-2xl flex items-center justify-center shrink-0 ${badge}`}
                  >
                    <RankIcon rank={rank} filled={!empty} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`${
                        first ? "text-2xl md:text-4xl" : "text-xl md:text-3xl"
                      } font-black truncate tracking-tight ${
                        empty ? "normal-case" : "uppercase"
                      } ${nameClass}`}
                    >
                      {row.name}
                    </p>
                    {!empty && (
                      <p
                        className={`mt-1 text-[11px] font-black uppercase tracking-widest ${metaClass}`}
                      >
                        Level {row.level} · Đúng {row.correct} câu
                      </p>
                    )}
                  </div>

                  <div
                    className={`${
                      first ? "text-4xl md:text-6xl" : "text-3xl md:text-5xl"
                    } shrink-0 ${scoreClass}`}
                  >
                    {empty ? <span className="font-black">—</span> : <HookScore value={row.score} />}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {phase === "results" && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="mt-10 relative overflow-hidden rounded-[32px] bg-gradient-to-br from-blue-700 via-blue-600 to-sky-400 px-6 py-10 md:py-12 text-center shadow-[0_24px_60px_rgba(37,99,235,0.35)]"
          >
            <div className="pointer-events-none absolute -top-16 -right-10 w-56 h-56 rounded-full bg-white/15 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-10 w-64 h-64 rounded-full bg-sky-200/20 blur-3xl" />

            <div className="relative z-10">
              <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.35em] text-white/90 ring-1 ring-white/25 backdrop-blur-sm">
                <Flame className="w-3.5 h-3.5 text-amber-200" />
                Hết giờ
              </p>

              {session?.top[0] ? (
                <>
                  <div className="mx-auto mt-6 mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-amber-200 ring-1 ring-white/30 shadow-lg backdrop-blur-sm">
                    <Crown className="h-8 w-8" />
                  </div>
                  <p className="text-sm font-black uppercase tracking-[0.3em] text-blue-100">
                    Quán quân
                  </p>
                  <p className="mt-2 text-3xl md:text-5xl font-black uppercase tracking-tight text-white drop-shadow-sm">
                    {session.top[0].name}
                  </p>
                  <p className="mt-4 inline-flex items-baseline gap-2 rounded-2xl bg-white px-6 py-3 text-blue-700 shadow-lg">
                    <span className="text-3xl md:text-5xl font-black tabular-nums tracking-tighter">
                      {session.top[0].score.toLocaleString("vi-VN")}
                    </span>
                    <span className="text-xs font-black uppercase tracking-widest text-blue-500">
                      điểm
                    </span>
                  </p>
                </>
              ) : (
                <p className="mt-6 text-xl font-black text-white">
                  Chưa có điểm xếp hạng
                </p>
              )}
            </div>
          </motion.div>
        )}

        <div className="mt-10 text-center">
          <Link
            href="/minigame/su-kien"
            className="inline-flex text-sm font-black text-blue-600 hover:text-blue-700 uppercase tracking-widest"
          >
            Màn hình chơi →
          </Link>
        </div>
      </div>
    </main>
  );
}
