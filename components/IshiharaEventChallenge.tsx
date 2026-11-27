/**
 * TEMPORARY — Minigame mù màu sự kiện: đăng ký lobby → chờ host Start → 2 phút (1 máy 1 lần).
 */
"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, Timer, Trophy, Users } from "lucide-react";

const VISION_PALETTES = [
  // Đỏ / lục (Ishihara cổ điển)
  {
    target: ["#E53935", "#EF5350", "#C62828", "#FF7043"],
    bg: ["#2E7D32", "#43A047", "#1B5E20", "#66BB6A"],
  },
  // Lục / đỏ
  {
    target: ["#43A047", "#66BB6A", "#2E7D32", "#81C784"],
    bg: ["#C62828", "#E53935", "#B71C1C", "#EF5350"],
  },
  // Vàng / xanh dương
  {
    target: ["#FFD600", "#FFEA00", "#FBC02D", "#FFC107"],
    bg: ["#1565C0", "#1E88E5", "#0D47A1", "#42A5F5"],
  },
  // Xanh dương / cam
  {
    target: ["#1E88E5", "#42A5F5", "#1565C0", "#64B5F6"],
    bg: ["#EF6C00", "#FB8C00", "#E65100", "#FFA726"],
  },
  // Hồng / lục lam
  {
    target: ["#EC407A", "#F06292", "#D81B60", "#F48FB1"],
    bg: ["#00897B", "#26A69A", "#00695C", "#4DB6AC"],
  },
  // Tím / vàng chanh
  {
    target: ["#8E24AA", "#AB47BC", "#6A1B9A", "#CE93D8"],
    bg: ["#C0CA33", "#D4E157", "#9E9D24", "#EEFF41"],
  },
  // Cam / xanh ngọc
  {
    target: ["#FF7043", "#FF5722", "#F4511E", "#FFAB91"],
    bg: ["#00838F", "#00ACC1", "#006064", "#4DD0E1"],
  },
  // Nâu / xanh lá nhạt
  {
    target: ["#6D4C41", "#8D6E63", "#5D4037", "#A1887F"],
    bg: ["#7CB342", "#9CCC65", "#558B2F", "#AED581"],
  },
  // Đỏ thẫm / xanh biển
  {
    target: ["#B71C1C", "#D32F2F", "#C62828", "#E57373"],
    bg: ["#0277BD", "#0288D1", "#01579B", "#4FC3F7"],
  },
  // Magenta / xanh lục
  {
    target: ["#C2185B", "#E91E63", "#AD1457", "#F48FB1"],
    bg: ["#388E3C", "#4CAF50", "#1B5E20", "#81C784"],
  },
  // Xanh navy / vàng cam
  {
    target: ["#283593", "#3949AB", "#1A237E", "#5C6BC0"],
    bg: ["#FFB300", "#FFA000", "#FF6F00", "#FFD54F"],
  },
  // Xanh cốm / đỏ hồng
  {
    target: ["#558B2F", "#689F38", "#33691E", "#8BC34A"],
    bg: ["#D81B60", "#EC407A", "#AD1457", "#F06292"],
  },
];

function getDeviceId() {
  if (typeof window === "undefined") return "";
  const key = "orcax-mu-mau-event-device";
  let id = localStorage.getItem(key);
  if (!id) {
    id =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `dev-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem(key, id);
  }
  return id;
}

function HardIshiharaPlate({
  number,
  level,
  size = 320,
}: {
  number: number;
  level: number;
  size?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const drawPlate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const difficulty = Math.min(0.55 + level / 25, 0.97);
    const dotCount = 2400 + level * 40;
    const minR = Math.max(1.4, 5 - level * 0.12);
    const maxR = Math.max(2.8, 11 - level * 0.22);

    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, size, size);

    const mCanvas = document.createElement("canvas");
    mCanvas.width = size;
    mCanvas.height = size;
    const mCtx = mCanvas.getContext("2d");
    if (!mCtx) return;

    mCtx.fillStyle = "black";
    mCtx.font = `900 ${size * 0.58}px "Google Sans", "Arial Black", sans-serif`;
    mCtx.textAlign = "center";
    mCtx.textBaseline = "middle";
    mCtx.fillText(number.toString(), size / 2, size / 2 + size * 0.04);
    const maskData = mCtx.getImageData(0, 0, size, size).data;
    const palette =
      VISION_PALETTES[
        Math.abs(level * 11 + number * 3) % VISION_PALETTES.length
      ];

    const getColor = (isTarget: boolean) => {
      const colors = isTarget ? palette.target : palette.bg;
      const hex = colors[Math.floor(Math.random() * colors.length)];
      let r = parseInt(hex.slice(1, 3), 16);
      let g = parseInt(hex.slice(3, 5), 16);
      let b = parseInt(hex.slice(5, 7), 16);
      const mixFactor = difficulty * 0.9;
      const neutral = [135, 128, 118];
      r = Math.round(
        r * (1 - mixFactor) + neutral[0] * mixFactor + (Math.random() - 0.5) * 22,
      );
      g = Math.round(
        g * (1 - mixFactor) + neutral[1] * mixFactor + (Math.random() - 0.5) * 22,
      );
      b = Math.round(
        b * (1 - mixFactor) + neutral[2] * mixFactor + (Math.random() - 0.5) * 22,
      );
      return `rgb(${r},${g},${b})`;
    };

    const dots: { x: number; y: number; r: number }[] = [];
    const cx = size / 2;
    const cy = size / 2;
    const pr = size * 0.46;
    let attempts = 0;
    while (dots.length < dotCount && attempts < 18000) {
      attempts++;
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = Math.random() * (maxR - minR) + minR;
      const d = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
      if (d > pr - r) continue;
      let collision = false;
      for (const dot of dots) {
        if (Math.sqrt((x - dot.x) ** 2 + (y - dot.y) ** 2) < r + dot.r + 0.5) {
          collision = true;
          break;
        }
      }
      if (collision) continue;
      const idx = (Math.floor(y) * size + Math.floor(x)) * 4;
      const inside = maskData[idx + 3] > 120;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = getColor(inside);
      ctx.fill();
      dots.push({ x, y, r });
    }
  }, [number, level, size]);

  useEffect(() => {
    drawPlate();
  }, [drawPlate]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      className="relative z-10 rounded-full border-8 sm:border-[12px] border-white shadow-xl max-w-full h-auto"
      style={{ width: size, height: size }}
    />
  );
}

type Phase = "lobby" | "playing" | "results";

type SessionSnap = {
  phase: Phase;
  remainingSec: number;
  endsAt?: number | null;
  participantCount: number;
  roundId: number;
};

export default function IshiharaEventChallenge() {
  const [ui, setUi] = useState<
    "register" | "waiting" | "joining" | "play" | "results" | "blocked"
  >("register");
  const [level, setLevel] = useState(6);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [streak, setStreak] = useState(0);
  const [targetNum, setTargetNum] = useState(12);
  const [options, setOptions] = useState<number[]>([]);
  const [playerName, setPlayerName] = useState("");
  const [eventLeft, setEventLeft] = useState(120);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [status, setStatus] = useState<"idle" | "correct" | "wrong">("idle");
  const [busy, setBusy] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [msg, setMsg] = useState("");
  const [myRank, setMyRank] = useState<number | null>(null);
  const [totalRanked, setTotalRanked] = useState(0);
  const [session, setSession] = useState<SessionSnap | null>(null);
  const [deviceId, setDeviceId] = useState("");
  const [plateSize, setPlateSize] = useState(280);
  const currentRoundRef = useRef<number | null>(null);
  const submittedRef = useRef(false);
  const joiningRef = useRef(false);

  const scoreRef = useRef(0);
  const levelRef = useRef(6);
  const correctRef = useRef(0);

  useEffect(() => {
    setDeviceId(getDeviceId());
    try {
      const savedName = localStorage.getItem("orcax-mu-mau-event-name");
      if (savedName) setPlayerName(savedName);
    } catch {
      /* */
    }
  }, []);
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w < 380) setPlateSize(220);
      else if (w < 640) setPlateSize(260);
      else if (w < 1024) setPlateSize(300);
      else setPlateSize(320);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  useEffect(() => {
    scoreRef.current = score;
  }, [score]);
  useEffect(() => {
    levelRef.current = level;
  }, [level]);
  useEffect(() => {
    correctRef.current = correct;
  }, [correct]);

  const generateRound = useCallback((lvl: number) => {
    const newTarget = Math.floor(Math.random() * 90) + 10;
    setTargetNum(newTarget);
    const opts = new Set<number>();
    opts.add(newTarget);
    while (opts.size < 4) {
      const rnd = Math.floor(Math.random() * 90) + 10;
      if (rnd !== newTarget) opts.add(rnd);
    }
    setOptions(Array.from(opts).sort(() => Math.random() - 0.5));
    setStatus("idle");
    // Khóa input ngắn — tránh ngón tay còn chạm khi đĩa mới mount (mobile)
    setBusy(true);
    window.setTimeout(() => setBusy(false), 450);
  }, []);

  const submitFinal = useCallback(async () => {
    if (submittedRef.current || !deviceId) return;
    submittedRef.current = true;
    setUi("results");
    try {
      const res = await fetch("/api/mu-mau-event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "score",
          name: playerName,
          deviceId,
          score: scoreRef.current,
          level: levelRef.current,
          correct: correctRef.current,
        }),
        keepalive: true,
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        rank?: number;
        totalRanked?: number;
      };
      if (!data.ok) {
        setMsg(data.error || "Không gửi được điểm.");
        return;
      }
      if (typeof data.rank === "number" && data.rank > 0) {
        setMyRank(data.rank);
        setTotalRanked(data.totalRanked || 0);
      }
    } catch {
      setMsg("Lỗi mạng khi gửi điểm.");
    }
  }, [deviceId, playerName]);

  const enterPlay = useCallback(
    (remainingSec: number, serverEndsAt?: number | null) => {
      const end =
        typeof serverEndsAt === "number" && serverEndsAt > 0
          ? serverEndsAt
          : Date.now() + Math.max(1, remainingSec) * 1000;
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      submittedRef.current = false;
      joiningRef.current = false;
      setEndsAt(end);
      setEventLeft(left);
      setLevel(6);
      setScore(0);
      setCorrect(0);
      setStreak(0);
      scoreRef.current = 0;
      levelRef.current = 6;
      correctRef.current = 0;
      setUi("play");
      generateRound(6);
    },
    [generateRound],
  );

  const pushProgress = useCallback(async () => {
    if (!deviceId || submittedRef.current) return;
    try {
      await fetch("/api/mu-mau-event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "progress",
          name: playerName,
          deviceId,
          score: scoreRef.current,
          level: levelRef.current,
          correct: correctRef.current,
        }),
        keepalive: true,
      });
    } catch {
      /* */
    }
  }, [deviceId, playerName]);

  /** Poll session liên tục để nhận diện trạng thái & vòng mới */
  useEffect(() => {
    let stop = false;
    let inFlight = false;

    const poll = async () => {
      if (inFlight) return;
      inFlight = true;
      try {
        const res = await fetch("/api/mu-mau-event", { cache: "no-store" });
        const data = (await res.json()) as SessionSnap & {
          ok?: boolean;
          endsAt?: number | null;
        };
        if (stop || !data.ok) return;
        setSession(data);

        // Tự động nhận diện khi Host bấm "Vòng mới"
        if (
          typeof data.roundId === "number" &&
          currentRoundRef.current !== null &&
          data.roundId > currentRoundRef.current
        ) {
          currentRoundRef.current = data.roundId;
          submittedRef.current = false;
          joiningRef.current = false;
          setMyRank(null);
          setMsg("");

          if (playerName.trim() && deviceId) {
            setUi("waiting");
            void fetch("/api/mu-mau-event", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                action: "register",
                name: playerName,
                deviceId,
              }),
            });
          } else {
            setUi("register");
          }
          return;
        }

        if (currentRoundRef.current === null && typeof data.roundId === "number") {
          currentRoundRef.current = data.roundId;
        }

        if (
          (ui === "waiting" || ui === "joining") &&
          data.phase === "playing" &&
          !joiningRef.current
        ) {
          joiningRef.current = true;
          enterPlay(
            data.remainingSec ?? 120,
            data.endsAt,
          );

          void fetch("/api/mu-mau-event", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "canPlay",
              deviceId,
              name: playerName,
            }),
          })
            .then((r) => r.json())
            .then((res: { ok?: boolean; error?: string }) => {
              if (stop) return;
              if (res && !res.ok && res.error && res.error.includes("chơi xong")) {
                joiningRef.current = false;
                setMsg(res.error);
                setUi("blocked");
              }
            })
            .catch(() => {})
            .finally(() => {
              joiningRef.current = false;
            });
        }

        if (ui === "play") {
          if (typeof data.endsAt === "number" && data.endsAt > 0) {
            setEndsAt(data.endsAt);
            setEventLeft(
              Math.max(0, Math.ceil((data.endsAt - Date.now()) / 1000)),
            );
          } else if (typeof data.remainingSec === "number") {
            setEventLeft(data.remainingSec);
          }
        }

        if (ui === "play" && data.phase === "results") {
          void submitFinal();
        }

        if (
          (ui === "waiting" || ui === "joining") &&
          data.phase === "results"
        ) {
          setMsg("Vòng đã kết thúc — chờ host mở lại.");
          setUi("blocked");
        }
      } catch {
        /* keep */
      } finally {
        inFlight = false;
      }
    };

    void poll();
    const id = window.setInterval(() => void poll(), 1500);
    return () => {
      stop = true;
      window.clearInterval(id);
    };
  }, [ui, deviceId, playerName, enterPlay, submitFinal]);

  /** Đồng hồ theo endsAt server — khớp host */
  useEffect(() => {
    if (ui !== "play" || !endsAt) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setEventLeft(left);
      if (left <= 0) void submitFinal();
    };
    tick();
    const id = window.setInterval(tick, 200);
    return () => window.clearInterval(id);
  }, [ui, endsAt, submitFinal]);

  /** Đẩy điểm live lên bảng host khi đang chơi */
  useEffect(() => {
    if (ui !== "play") return;
    void pushProgress();
    const id = window.setInterval(() => void pushProgress(), 2000);
    return () => window.clearInterval(id);
  }, [ui, pushProgress, score, level, correct]);

  const handleSelect = (n: number) => {
    if (busy || ui !== "play") return;
    setBusy(true);
    if (n === targetNum) {
      setStatus("correct");
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      const gain = 400 + level * 80 + nextStreak * 50;
      const nextScore = score + gain;
      const nextCorrect = correct + 1;
      const nextLevel = level + 1;
      setScore(nextScore);
      setCorrect(nextCorrect);
      scoreRef.current = nextScore;
      correctRef.current = nextCorrect;
      levelRef.current = nextLevel;
      void pushProgress();
      window.setTimeout(() => {
        setLevel(nextLevel);
        generateRound(nextLevel);
        void pushProgress();
      }, 320);
    } else {
      setStatus("wrong");
      setStreak(0);
      const nextScore = Math.max(0, score - 150);
      setScore(nextScore);
      scoreRef.current = nextScore;
      window.setTimeout(() => {
        generateRound(level);
        void pushProgress();
      }, 400);
    }
  };

  const register = async () => {
    setMsg("");
    setRegistering(true);
    try {
      const res = await fetch("/api/mu-mau-event", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "register",
          name: playerName,
          deviceId,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!data.ok) {
        setMsg(data.error || "Đăng ký thất bại.");
        return;
      }
      try {
        localStorage.setItem("orcax-mu-mau-event-name", playerName.trim());
      } catch {
        /* */
      }
      setUi("waiting");
    } finally {
      setRegistering(false);
    }
  };

  /** Sau khi nộp — cập nhật lại hạng nếu người khác cũng vừa nộp */
  useEffect(() => {
    if (ui !== "results" || !deviceId) return;
    let stop = false;
    const refreshRank = async () => {
      try {
        const res = await fetch("/api/mu-mau-event", { cache: "no-store" });
        const data = (await res.json()) as {
          ok?: boolean;
          top?: { id: string; name: string; score: number }[];
          participants?: { id: string; name: string; score: number }[];
        };
        if (stop || !data.ok) return;
        const ranked = [...(data.participants || [])]
          .filter((p) => p.score > 0)
          .sort((a, b) => b.score - a.score);
        const idx = ranked.findIndex((p) => p.id === deviceId);
        if (idx >= 0) {
          setMyRank(idx + 1);
          setTotalRanked(ranked.length);
        }
      } catch {
        /* */
      }
    };
    void refreshRank();
    const id = window.setInterval(() => void refreshRank(), 2000);
    return () => {
      stop = true;
      window.clearInterval(id);
    };
  }, [ui, deviceId]);

  const mm = String(Math.floor(eventLeft / 60));
  const ss = String(eventLeft % 60).padStart(2, "0");

  return (
    <div className="w-full max-w-5xl mx-auto min-h-[min(720px,calc(100dvh-7rem))] sm:min-h-[720px] bg-white rounded-[24px] sm:rounded-[40px] shadow-xl sm:shadow-2xl border border-blue-50/50 flex flex-col overflow-hidden touch-manipulation">
      <div className="bg-blue-600 px-4 py-2.5 sm:px-5 sm:py-3 text-white text-center text-[10px] sm:text-[11px] font-black uppercase tracking-widest">
        Thách thức sắc giác · 2 phút
      </div>

      <AnimatePresence mode="wait">
        {ui === "register" && (
          <motion.div
            key="reg"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col items-center justify-center p-5 sm:p-8 text-center"
          >
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-blue-600 rounded-[22px] sm:rounded-[28px] flex items-center justify-center text-white mb-6 sm:mb-8 shadow-xl shadow-blue-200">
              <Flame className="w-8 h-8 sm:w-10 sm:h-10" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tighter mb-2 sm:mb-3">
              Đăng ký <span className="text-blue-600">tham gia</span>
            </h2>
            <p className="text-slate-500 font-bold max-w-md mb-5 sm:mb-6 text-sm px-1">
              Điền tên để vào danh sách. Khi vòng bắt đầu, game sẽ tự mở.
            </p>
            <div className="w-full max-w-sm space-y-3">
              <input
                type="text"
                placeholder="Họ và tên"
                autoComplete="name"
                enterKeyHint="done"
                className="w-full px-5 sm:px-6 py-4 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-blue-600 outline-none font-bold text-base"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
              />
              {msg && (
                <p className="text-rose-600 text-xs font-bold">{msg}</p>
              )}
              <button
                type="button"
                disabled={!playerName.trim() || !deviceId || registering}
                onClick={() => void register()}
                className="w-full py-4 sm:py-5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-blue-200 disabled:opacity-40 text-sm"
              >
                {registering ? "Đang đăng ký…" : "Vào hàng chờ"}
              </button>
            </div>
          </motion.div>
        )}

        {ui === "waiting" && (
          <motion.div
            key="wait"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex-1 flex flex-col items-center justify-center p-5 sm:p-8 text-center"
          >
            <Users className="w-12 h-12 sm:w-14 sm:h-14 text-blue-600 mb-4 animate-pulse" />
            <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-tighter mb-2">
              Đã vào danh sách
            </h3>
            <p className="text-slate-600 font-bold mb-2">{playerName}</p>
            <p className="text-slate-500 text-sm font-bold max-w-sm mb-2">
              Đang chờ host bấm <span className="text-blue-600">Bắt đầu</span>
            </p>
            <p className="text-slate-400 text-xs font-bold mb-6">
              Giữ màn hình này — game sẽ tự mở
            </p>
            <div className="bg-slate-50 rounded-2xl px-5 py-4 text-sm font-bold text-slate-600 w-full max-w-sm">
              Đang chờ:{" "}
              <span className="text-blue-600 text-lg">
                {session?.participantCount ?? "…"}
              </span>{" "}
              người · Vòng #{session?.roundId ?? "—"}
            </div>
          </motion.div>
        )}

        {ui === "joining" && (
          <motion.div
            key="join"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex-1 flex flex-col items-center justify-center p-5 sm:p-8 text-center"
          >
            <div className="w-14 h-14 rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin mb-5" />
            <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-tighter mb-2">
              Đang vào game…
            </h3>
            <p className="text-slate-500 text-sm font-bold max-w-sm">
              Đồng bộ thời gian với màn hình lớn — chờ trong giây lát
            </p>
          </motion.div>
        )}

        {ui === "play" && (
          <motion.div
            key="play"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex-1 flex flex-col p-3 sm:p-5 md:p-8"
          >
            {/* HUD gọn trên điện thoại */}
            <div className="flex items-stretch justify-between gap-2 mb-4 sm:mb-6">
              <div className="flex gap-1.5 sm:gap-2 min-w-0">
                <div className="bg-slate-900 text-white px-2.5 sm:px-4 py-2 sm:py-3 rounded-xl sm:rounded-2xl">
                  <p className="text-[8px] sm:text-[9px] uppercase text-slate-400 font-black">Lv</p>
                  <p className="text-base sm:text-xl font-black tabular-nums">{level}</p>
                </div>
                <div className="bg-emerald-50 text-emerald-700 px-2.5 sm:px-4 py-2 sm:py-3 rounded-xl sm:rounded-2xl border border-emerald-100 min-w-0">
                  <p className="text-[8px] sm:text-[9px] uppercase font-black opacity-70">Điểm</p>
                  <p className="text-base sm:text-xl font-black tabular-nums truncate">
                    {score.toLocaleString()}
                  </p>
                </div>
                <div className="hidden sm:block bg-blue-50 text-blue-800 px-2.5 sm:px-4 py-2 sm:py-3 rounded-xl sm:rounded-2xl border border-blue-100">
                  <p className="text-[8px] sm:text-[9px] uppercase font-black opacity-70">Combo</p>
                  <p className="text-base sm:text-xl font-black">×{streak}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 sm:gap-4 shrink-0">
                <div className="bg-rose-600 text-white px-3 sm:px-5 py-2 sm:py-3 rounded-xl sm:rounded-2xl min-w-[72px] sm:min-w-[110px] text-center">
                  <p className="text-[8px] sm:text-[9px] font-black uppercase opacity-80 flex items-center justify-center gap-1">
                    <Timer className="w-3 h-3" /> Còn
                  </p>
                  <p className="text-2xl sm:text-3xl font-black tabular-nums leading-none mt-0.5 sm:mt-1">
                    {mm}:{ss}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-1 flex flex-col lg:grid lg:grid-cols-2 gap-4 sm:gap-8 items-center">
              <div className="flex justify-center w-full">
                <div
                  className={
                    status === "wrong"
                      ? "grayscale brightness-75"
                      : status === "correct"
                        ? "ring-4 ring-emerald-400 rounded-full"
                        : ""
                  }
                >
                  <HardIshiharaPlate
                    number={targetNum}
                    level={level}
                    size={plateSize}
                  />
                </div>
              </div>
              <div className="bg-slate-50 p-3 sm:p-5 md:p-8 rounded-2xl sm:rounded-[32px] w-full">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center mb-3 sm:mb-4">
                  Số bạn nhìn thấy?
                </h4>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                  {options.map((opt) => (
                    <button
                      key={`${targetNum}-${opt}`}
                      type="button"
                      disabled={busy}
                      onPointerUp={(e) => {
                        e.preventDefault();
                        if (e.pointerType === "mouse" && e.button !== 0) return;
                        handleSelect(opt);
                      }}
                      className="min-h-[56px] sm:min-h-0 py-4 sm:py-5 md:py-8 bg-white active:bg-blue-600 active:text-white hover:bg-blue-600 hover:text-white rounded-2xl text-2xl sm:text-3xl font-black border border-slate-100 disabled:opacity-50 touch-manipulation select-none pointer-events-auto disabled:pointer-events-none"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {(ui === "results" || ui === "blocked") && (
          <motion.div
            key="res"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex-1 flex flex-col items-center justify-center p-5 sm:p-8 text-center"
          >
            <Trophy className="w-12 h-12 sm:w-14 sm:h-14 text-blue-600 mb-4" />
            <h3 className="text-3xl sm:text-4xl font-black uppercase tracking-tighter mb-2">
              {ui === "results" ? "Hết giờ!" : "Không chơi được"}
            </h3>
            {msg && <p className="text-rose-600 font-bold text-sm mb-4">{msg}</p>}
            {ui === "results" && (
              <>
                {myRank != null && myRank > 0 && (
                  <div className="mb-5 w-full max-w-md rounded-3xl bg-gradient-to-r from-blue-600 to-sky-500 px-6 py-5 text-white shadow-xl shadow-blue-200">
                    <p className="text-[10px] font-black uppercase tracking-[0.25em] text-blue-100">
                      Xếp hạng của bạn
                    </p>
                    <p className="mt-1 text-4xl font-black tracking-tighter">
                      TOP {myRank}
                      {totalRanked > 0 && (
                        <span className="text-lg font-bold text-blue-100">
                          {" "}
                          / {totalRanked}
                        </span>
                      )}
                    </p>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-3 sm:gap-4 w-full max-w-md mb-6 sm:mb-8">
                  <div className="bg-white border border-slate-100 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm">
                    <p className="text-[10px] font-black uppercase text-slate-400">Điểm</p>
                    <p className="text-3xl sm:text-4xl font-black text-blue-600 tabular-nums">
                      {score.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-slate-900 text-white rounded-2xl sm:rounded-3xl p-4 sm:p-6">
                    <p className="text-[10px] font-black uppercase text-slate-400">Đúng</p>
                    <p className="text-3xl sm:text-4xl font-black">{correct}</p>
                  </div>
                </div>
              </>
            )}
            <p className="text-slate-500 text-sm font-bold mb-2 max-w-sm">
              Cảm ơn bạn đã tham gia.
            </p>
            <p className="text-slate-400 text-xs font-bold">
              Xem TOP 5 trên màn hình lớn
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
