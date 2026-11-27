"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Zap, TrendingUp, Medal, Download
} from "lucide-react";
import Link from "next/link";
import { sendToGoogleSheets } from "@/lib/webhook";

// --- Medical Vision Matrix (Standard confusion lines) ---
const VISION_PALETTES = [
  {
    name: "Tiêu chuẩn Đỏ-Xanh",
    target: ["#FF3B3B", "#FF5E5E", "#E62E2E"], 
    bg: ["#2E7D32", "#388E3C", "#1B5E20"]     
  },
  {
    name: "Chẩn đoán Xanh-Đỏ",
    target: ["#4CAF50", "#66BB6A", "#338A3E"], 
    bg: ["#D32F2F", "#C62828", "#B71C1C"]     
  },
  {
    name: "Vàng-Xanh dương",
    target: ["#FFD600", "#FFEA00", "#FFC400"], 
    bg: ["#1A237E", "#283593", "#303F9F"]     
  }
];

const DynamicIshiharaPlate = ({ 
  number, 
  level, 
  size = 360 
}: { 
  number: number, 
  level: number, 
  size?: number 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const drawPlate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const difficulty = Math.min(level / 18, 0.96); 
    const dotCount = 2000 + (level * 30);
    const minR = Math.max(1.8, 6 - (level * 0.1));
    const maxR = Math.max(3.5, 13 - (level * 0.2));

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
    mCtx.fillText(number.toString(), size / 2, size / 2 + (size * 0.04));
    const maskData = mCtx.getImageData(0, 0, size, size).data;

    const palette = VISION_PALETTES[level % VISION_PALETTES.length];
    
    const getColor = (isTarget: boolean) => {
      const colors = isTarget ? palette.target : palette.bg;
      const hex = colors[Math.floor(Math.random() * colors.length)];
      
      let r = parseInt(hex.slice(1, 3), 16);
      let g = parseInt(hex.slice(3, 5), 16);
      let b = parseInt(hex.slice(5, 7), 16);
      
      const mixFactor = difficulty * 0.85; 
      const neutral = [140, 130, 110]; 
      
      r = Math.round(r * (1 - mixFactor) + neutral[0] * mixFactor + (Math.random() - 0.5) * 15);
      g = Math.round(g * (1 - mixFactor) + neutral[1] * mixFactor + (Math.random() - 0.5) * 15);
      b = Math.round(b * (1 - mixFactor) + neutral[2] * mixFactor + (Math.random() - 0.5) * 15);
      
      return `rgb(${r},${g},${b})`;
    };

    const dots: {x: number, y: number, r: number}[] = [];
    const cx = size / 2;
    const cy = size / 2;
    const pr = size * 0.46;

    let attempts = 0;
    while (dots.length < dotCount && attempts < 15000) {
      attempts++;
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = Math.random() * (maxR - minR) + minR;

      const d = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
      if (d > pr - r) continue;

      let collision = false;
      for (const dot of dots) {
        const dist = Math.sqrt((x - dot.x) ** 2 + (y - dot.y) ** 2);
        if (dist < r + dot.r + 0.6) { collision = true; break; }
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

  useEffect(() => { drawPlate(); }, [drawPlate]);

  return (
    <div className="relative p-2">
      <div className="absolute inset-0 bg-blue-600/5 blur-[80px] rounded-full scale-90" />
      <canvas ref={canvasRef} width={size} height={size} className="relative z-10 rounded-full border-[15px] border-white shadow-[0_45px_120px_rgba(0,0,0,0.12)] active:scale-95 transition-transform" />
    </div>
  );
};

// --- GENERATIVE CHROMATIC MAP ---
const ChromaticMapCanvas = ({ name, phone, score, total }: { name: string, phone: string, score: number, total: number }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 2000;
    const h = 2000;
    canvas.width = w;
    canvas.height = h;

    // 1. Background - Soft Medical Cream
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, w, h);

    // 2. Hash seed
    const seed = (name + phone).split("").reduce((a, b) => a + b.charCodeAt(0), 0);
    const random = (s: number) => {
       const x = Math.sin(s) * 10000;
       return x - Math.floor(x);
    };

    // 3. Draw dot matrix pattern (Ishihara style)
    const centerX = w/2;
    const centerY = h/2;
    const outerRadius = w * 0.4;

    for (let i = 0; i < 4000; i++) {
       const angle = random(seed + i) * Math.PI * 2;
       const r = Math.sqrt(random(seed - i)) * outerRadius;
       const x = centerX + Math.cos(angle) * r;
       const y = centerY + Math.sin(angle) * r;
       
       const dotSize = 10 + random(seed * i) * 30;
       
       // Color logic: Based on score. Higher score = more vibrant greens/pinks
       let color;
       const p = random(seed + i * 2);
       if (p > 0.7) {
          // Primary color (The hidden number style)
          color = score > 10 ? `hsl(${140 + p * 40}, 70%, 60%)` : `hsl(${10 + p * 30}, 60%, 50%)`;
       } else {
          // Background dots
          color = `hsl(${20 + p * 30}, 20%, 80%)`;
       }

       ctx.beginPath();
       ctx.arc(x, y, dotSize, 0, Math.PI * 2);
       ctx.fillStyle = color;
       ctx.fill();
    }

    // 4. REMOVED TEXT OVERLAYS & SCORE CIRCLE - Pure Art Focus
    
  }, [name, phone, score, total]);

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `OrcaX_ChromaticMap_${name}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="relative w-72 h-72 md:w-96 md:h-96 rounded-full overflow-hidden shadow-2xl border-[12px] border-white ring-1 ring-slate-100">
        <canvas ref={canvasRef} className="w-full h-full" />
      </div>
      <button 
        onClick={download}
        className="flex items-center gap-3 px-8 py-4 bg-white border border-slate-100 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-slate-50 transition-all text-slate-800 shadow-sm"
      >
        <Download className="w-4 h-4 text-orange-500" /> Tải về Bản đồ Sắc giác (4K)
      </button>
    </div>
  );
};


export default function IshiharaTest() {
  const [gameState, setGameState] = useState<"register" | "tutorial" | "play" | "results">("register");
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [targetNum, setTargetNum] = useState(12);
  const [options, setOptions] = useState<number[]>([]);
  const [playerInfo, setPlayerInfo] = useState({ name: "", phone: "" });
  const [isPhoneValid, setIsPhoneValid] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15);
  const [status, setStatus] = useState<"idle" | "correct" | "wrong">("idle");

  useEffect(() => {
    const digits = playerInfo.phone.replace(/\D/g, "");
    setIsPhoneValid(digits.length >= 10 && digits.length <= 11);
  }, [playerInfo.phone]);

  const generateRound = useCallback((lvl: number) => {
    // 0-99 Logic
    const newTarget = lvl === 1 ? 12 : Math.floor(Math.random() * 90) + 10;
    setTargetNum(newTarget);
    
    const opts = new Set<number>();
    opts.add(newTarget);
    while (opts.size < 4) {
      const rnd = Math.floor(Math.random() * 90) + 10;
      if (rnd !== newTarget) opts.add(rnd);
    }
    setOptions(Array.from(opts).sort(() => Math.random() - 0.5));
    setTimeLeft(Math.max(4, 15 - Math.floor(lvl / 3)));
    setStatus("idle");
  }, []);

  useEffect(() => {
    let t: any;
    if (gameState === "play" && timeLeft > 0) {
      t = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (timeLeft === 0 && gameState === "play") {
      endGame();
    }
    return () => { if (t) clearInterval(t); };
  }, [gameState, timeLeft]);

  const handleSelect = (n: number) => {
    if (n === targetNum) {
      setStatus("correct");
      setScore(s => s + (level * 250));
      setTimeout(() => {
        const next = level + 1;
        setLevel(next);
        generateRound(next);
      }, 400);
    } else {
      setStatus("wrong");
      setTimeout(() => endGame(), 600);
    }
  };

  const endGame = () => {
    setGameState("results");
    // Standardized for Universal Apps Script
    sendToGoogleSheets({
      source: "minigame-score-ishihara", // Key to trigger 'BangXepHang' tab
      name: playerInfo.name,
      phone: playerInfo.phone,
      score: score,
      category: "test-mu-mau", // Unique ID for this game
      metadata: JSON.stringify({ level, diagnosis: level > 10 ? "Tốt" : "Cần lưu ý" })
    });
  };

  return (
    <div className="w-full max-w-5xl mx-auto min-h-[780px] lg:min-h-[850px] bg-white rounded-[60px] shadow-3xl border border-blue-50/50 flex flex-col relative overflow-hidden italic-none font-display touch-none">
      <AnimatePresence mode="wait">
        
        {/* --- REGISTER --- */}
        {gameState === "register" && (
          <motion.div key="reg" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-gradient-to-b from-blue-50/20 to-transparent">
            <div className="w-24 h-24 bg-blue-600 rounded-[40px] flex items-center justify-center text-white mb-10 shadow-3xl shadow-blue-200">
               <Zap className="w-12 h-12" />
            </div>
            <h2 className="text-5xl font-black uppercase tracking-tighter mb-4 text-slate-900 leading-none">Auto <span className="text-blue-600">Ishihara AI</span></h2>
            <p className="text-slate-400 font-bold max-w-md mx-auto mb-10 text-lg">Chẩn đoán thị giác thông minh. Hệ thống tự động thiết lập đĩa màu để kiểm tra giới hạn sắc giác của bạn.</p>
            
            <div className="w-full max-w-sm space-y-4">
              <input 
                type="text" 
                placeholder="Nhập họ và tên" 
                className="w-full px-8 py-6 bg-slate-50 rounded-[30px] border-2 border-transparent focus:border-blue-600 outline-none font-black text-lg shadow-sm focus:bg-white transition-all" 
                value={playerInfo.name} 
                onChange={e => setPlayerInfo({...playerInfo, name: e.target.value})} 
              />
              <div className="relative">
                <input 
                  type="tel" 
                  placeholder="Số điện thoại" 
                  className={`w-full px-8 py-6 bg-slate-50 rounded-[30px] border-2 outline-none font-black text-lg shadow-sm transition-all ${playerInfo.phone ? (isPhoneValid ? 'border-emerald-200 focus:bg-white focus:border-emerald-500' : 'border-red-100 focus:bg-white focus:border-red-500') : 'border-transparent focus:border-blue-600 focus:bg-white'}`} 
                  value={playerInfo.phone} 
                  onChange={e => setPlayerInfo({...playerInfo, phone: e.target.value})} 
                />
                {playerInfo.phone && (
                  <span className={`absolute -top-6 right-4 text-[9px] font-black uppercase tracking-widest ${isPhoneValid ? 'text-emerald-500' : 'text-red-500'}`}>
                    {isPhoneValid ? 'Hợp lệ' : 'Sai định dạng'}
                  </span>
                )}
              </div>
              <button 
                disabled={!playerInfo.name || !isPhoneValid} 
                onClick={() => { setGameState("play"); generateRound(1); }} 
                className="w-full py-6 bg-blue-600 hover:bg-blue-700 text-white rounded-[30px] font-black uppercase tracking-widest shadow-2xl shadow-blue-200 transition-all active:scale-95 disabled:opacity-40"
              >
                Bắt đầu chẩn đoán
              </button>
            </div>
          </motion.div>
        )}

        {/* --- PLAY --- */}
        {gameState === "play" && (
          <motion.div key="play" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 flex flex-col p-6 md:p-12">
            <div className="flex items-center justify-between gap-6 mb-12">
              <div className="flex gap-4">
                <div className="bg-slate-900 px-7 py-5 rounded-3xl flex items-center gap-5 text-white shadow-2xl">
                   <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                   <div>
                      <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest leading-none mb-1">Cấp độ</p>
                      <p className="text-2xl font-black leading-none">{level}</p>
                   </div>
                </div>
                <div className="bg-white px-7 py-5 rounded-3xl border border-slate-100 flex items-center gap-5 shadow-sm">
                   <TrendingUp className="w-6 h-6 text-emerald-500" />
                   <div>
                      <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest leading-none mb-1">Điểm AI</p>
                      <p className="text-2xl font-black leading-none text-emerald-600">{score.toLocaleString()}</p>
                   </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black uppercase text-slate-400 mb-1 tracking-widest">Thời gian</p>
                <p className={`text-4xl font-black ${timeLeft < 5 ? 'text-rose-600' : 'text-blue-600'} tabular-nums`}>{timeLeft}s</p>
              </div>
            </div>

            <div className="flex-1 flex flex-col lg:grid lg:grid-cols-2 gap-10 md:gap-20 items-center">
              <div className="flex justify-center relative w-full max-w-[300px] md:max-w-none mx-auto">
                <AnimatePresence mode="wait">
                  <motion.div 
                    key={targetNum} 
                    initial={{ scale: 0.8, opacity: 0, rotate: -20 }} 
                    animate={{ scale: 1, opacity: 1, rotate: 0 }} 
                    exit={{ scale: 1.2, opacity: 0, rotate: 20 }}
                    transition={{ type: "spring", damping: 15 }}
                    className={`w-full ${status === 'wrong' ? 'grayscale brightness-50 contrast-[1.5]' : ''}`}
                  >
                    <DynamicIshiharaPlate number={targetNum} level={level} size={typeof window !== 'undefined' && window.innerWidth < 768 ? 280 : 360} />
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="bg-slate-50/50 p-6 md:p-14 rounded-[40px] md:rounded-[60px] border border-white shadow-3xl backdrop-blur-md w-full">
                <h4 className="text-[10px] md:text-xs font-black text-slate-400 uppercase tracking-[0.3em] text-center mb-6 md:mb-10">Con số bạn nhìn thấy là:</h4>
                <div className="grid grid-cols-2 gap-4 md:gap-8">
                  {options.map((opt, i) => (
                    <button 
                      key={i} 
                      onClick={() => handleSelect(opt)} 
                      className="py-6 md:py-12 bg-white hover:bg-blue-600 hover:text-white rounded-[24px] md:rounded-[45px] text-3xl md:text-5xl font-black text-slate-900 border-2 border-slate-100 shadow-sm transition-all hover:scale-105 active:scale-95 hover:shadow-2xl touch-manipulation"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* --- RESULTS --- */}
        {gameState === "results" && (
          <motion.div key="res" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex-1 flex flex-col items-center justify-center text-center p-12 min-h-[800px]">
            <div className="w-32 h-32 bg-emerald-50 rounded-[40px] flex items-center justify-center text-emerald-500 mb-10 shadow-sm border border-emerald-100">
              <Medal className="w-14 h-14" />
            </div>
            <h3 className="text-5xl font-black uppercase tracking-tighter mb-4 text-slate-900">Báo cáo <span className="text-blue-600">Sắc giác Độc bản</span></h3>
            <p className="text-slate-400 font-bold max-w-md mx-auto mb-16 text-lg">Hệ thống đã tạo ra bản đồ sắc giác duy nhất dành cho <span className="text-slate-900 underline">{playerInfo.name}</span>.</p>
            
            <div className="mb-20">
              <ChromaticMapCanvas 
                name={playerInfo.name} 
                phone={playerInfo.phone} 
                score={score} 
                total={10} 
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-xl mb-16">
               <div className="bg-white p-12 rounded-[50px] border border-slate-100 shadow-2xl">
                  <p className="text-xs font-black text-slate-400 uppercase mb-3 text-center">Tổng điểm (Score)</p>
                  <p className="text-6xl font-black text-blue-600 text-center">{score.toLocaleString()}</p>
               </div>
               <div className="bg-slate-900 p-12 rounded-[50px] text-white">
                  <p className="text-xs font-black text-slate-400 uppercase mb-3 text-center">Cấp độ (Level)</p>
                  <p className="text-6xl font-black text-white text-center">{level}</p>
               </div>
            </div>

            <div className="flex gap-6">
              <button onClick={() => { setLevel(1); setScore(0); generateRound(1); setGameState("play"); }} className="px-16 py-8 bg-blue-600 text-white rounded-[35px] font-black uppercase tracking-widest hover:bg-blue-700 shadow-3xl shadow-blue-200 transition-all">Tái chẩn đoán</button>
              <Link href="/minigame" className="px-16 py-8 bg-white border-2 border-slate-100 text-slate-500 rounded-[35px] font-black uppercase tracking-widest hover:bg-slate-50 shadow-sm transition-all">Thoát Hub</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
