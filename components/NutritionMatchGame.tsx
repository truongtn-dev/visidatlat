"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Heart, Trophy, Timer, Play, RotateCcw, 
  ChevronRight, ArrowLeft, Star, Target,
  Zap, Info, Share2, Award, Medal, MousePointer2, Clock, Flame, 
  Sparkles, TrendingUp
} from "lucide-react";
import Link from "next/link";
import { sendToGoogleSheets } from "@/lib/webhook";

// --- Constants & Config ---
const GRID_SIZE = 7;
const MATCH_MIN = 3;

interface FoodItem {
  id: string;
  type: number;
  image: string;
  isGood: boolean;
  x: number;
  y: number;
  specialType?: number; // 0: none, 1: bomb (3x3), 2: blaster (row+col)
}

interface LevelConfig {
  id: number;
  targetScore: number;
  moves: number;
  timeLimit: number; // Seconds
  title: string;
}

const LEVELS: LevelConfig[] = [
  { id: 1, targetScore: 3500, moves: 12, timeLimit: 40, title: "Lính mới Dinh dưỡng" },
  { id: 2, targetScore: 7000, moves: 15, timeLimit: 45, title: "Phản xạ Tinh anh" },
  { id: 3, targetScore: 12000, moves: 18, timeLimit: 50, title: "Tăng tốc Phục hồi" },
  { id: 4, targetScore: 18000, moves: 20, timeLimit: 55, title: "Chuyên gia Thị giác" },
  { id: 5, targetScore: 25000, moves: 22, timeLimit: 60, title: "Bậc thầy OrcaX" },
  { id: 6, targetScore: 35000, moves: 25, timeLimit: 70, title: "Đường đua Vitamin" },
  { id: 7, targetScore: 48000, moves: 28, timeLimit: 80, title: "Đôi mắt Kim cương" },
  { id: 8, targetScore: 65000, moves: 30, timeLimit: 90, title: "Vượt ngưỡng Giới hạn" },
  { id: 9, targetScore: 85000, moves: 35, timeLimit: 100, title: "Thế giới Đa sắc" },
  { id: 10, targetScore: 110000, moves: 40, timeLimit: 120, title: "Huyền thoại Ánh sáng" },
];

const FUNNY_MESSAGES = [
  "Mắt rực lửa! 🔥", "Vitamin A++++", "Siêu cấp Vip Pro 🚀", 
  "Dư đạm rồi nha! 🥩", "Rau xanh là chân ái 🥬", "Phản xạ thần thánh ⚡", 
  "Mắt sáng như gương 💎", "Combo hủy diệt 💥", "Ngon bá cháy!", "Oạp oạp! 😋"
];

const GAME_ITEMS = [
  { type: 0, image: "/images/Nên ăn/1.png", isGood: true },
  { type: 1, image: "/images/Nên ăn/5.png", isGood: true },
  { type: 2, image: "/images/Nên ăn/10.png", isGood: true },
  { type: 3, image: "/images/Nên ăn/15.png", isGood: true },
  { type: 4, image: "/images/hạn chế ăn/1.png", isGood: false },
  { type: 5, image: "/images/hạn chế ăn/5.png", isGood: false },
];

const NutritionMatchGame: React.FC = () => {
  const [gameState, setGameState] = useState<"register" | "idle" | "playing" | "levelTransition" | "won" | "gameOver">("register");
  const [grid, setGrid] = useState<FoodItem[][]>([]);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
  const [selectedItem, setSelectedItem] = useState<{ r: number; c: number } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [playerInfo, setPlayerInfo] = useState({ name: "", phone: "" });
  const [funMsgs, setFunMsgs] = useState<{ id: number; text: string; x: number; y: number; isSpecial?: boolean }[]>([]);
  const [gridShake, setGridShake] = useState(false);
  const [comboFlash, setComboFlash] = useState(false);

  const scoreRef = useRef(0);
  const [frenzyMeter, setFrenzyMeter] = useState(0);
  const [isFrenzy, setIsFrenzy] = useState(false);
  const frenzyRef = useRef<NodeJS.Timeout | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const currentLevel = LEVELS[currentLevelIdx];

  // --- Core Game Logic ---
  const getRandomItem = useCallback((r: number, c: number): FoodItem => {
    const itemTemplate = GAME_ITEMS[Math.floor(Math.random() * GAME_ITEMS.length)];
    return {
      id: `${Math.random()}-${Date.now()}`,
      type: itemTemplate.type,
      image: itemTemplate.image,
      isGood: itemTemplate.isGood,
      x: c,
      y: r
    };
  }, []);

  const initializeGrid = useCallback(() => {
    let newGrid: FoodItem[][] = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      newGrid[r] = [];
      for (let c = 0; c < GRID_SIZE; c++) {
        let item = getRandomItem(r, c);
        while (
          (c >= 2 && newGrid[r][c - 1]?.type === item.type && newGrid[r][c - 2]?.type === item.type) ||
          (r >= 2 && newGrid[r - 1]?.[c]?.type === item.type && newGrid[r - 2]?.[c]?.type === item.type)
        ) {
          item = getRandomItem(r, c);
        }
        newGrid[r][c] = item;
      }
    }
    setGrid(newGrid);
  }, [getRandomItem]);

  const saveScoreToSheet = async (status: string) => {
    try {
      await sendToGoogleSheets({
        source: "minigame-score",
        name: playerInfo.name,
        phone: playerInfo.phone,
        score: scoreRef.current,
        category: "dinh-duong-match-3",
        metadata: JSON.stringify({ 
          levelReached: currentLevelIdx + 1, 
          status,
          timeSpent: currentLevel.timeLimit - timeLeft 
        })
      });
    } catch (e) {
      console.error("Failed to save score:", e);
    }
  };

  const triggerFunMsg = (text: string, x: number, y: number, isSpecial = false) => {
    const id = Date.now() + Math.random();
    setFunMsgs(prev => [...prev, { id, text, x, y, isSpecial }]);
    setTimeout(() => {
      setFunMsgs(prev => prev.filter(m => m.id !== id));
    }, 1500);
  };

  useEffect(() => {
    if (frenzyMeter >= 100 && !isFrenzy) {
      setIsFrenzy(true);
      setFrenzyMeter(100);
      if (frenzyRef.current) clearTimeout(frenzyRef.current);
      frenzyRef.current = setTimeout(() => {
        setIsFrenzy(false);
        setFrenzyMeter(0);
      }, 8000);
    }
  }, [frenzyMeter, isFrenzy]);

  const startLevel = (idx: number) => {
    if (timerRef.current) clearInterval(timerRef.current);
    
    setCurrentLevelIdx(idx);
    setMoves(LEVELS[idx].moves);
    setTimeLeft(LEVELS[idx].timeLimit);
    
    if (idx === 0) {
      setScore(0);
      scoreRef.current = 0;
    }
    
    initializeGrid();
    setGameState("playing");

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          checkLevelEnd(true); // End via time
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const findMatches = (currentGrid: FoodItem[][]) => {
    let matches: { r: number; c: number }[] = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      let matchLen = 1;
      for (let c = 0; c < GRID_SIZE; c++) {
        if (c < GRID_SIZE - 1 && currentGrid[r][c] && currentGrid[r][c+1] && currentGrid[r][c].type === currentGrid[r][c + 1].type) {
          matchLen++;
        } else {
          if (matchLen >= MATCH_MIN) {
            for (let i = 0; i < matchLen; i++) matches.push({ r, c: c - i });
          }
          matchLen = 1;
        }
      }
    }
    for (let c = 0; c < GRID_SIZE; c++) {
      let matchLen = 1;
      for (let r = 0; r < GRID_SIZE; r++) {
        if (r < GRID_SIZE - 1 && currentGrid[r][c] && currentGrid[r+1][c] && currentGrid[r][c].type === currentGrid[r + 1][c].type) {
          matchLen++;
        } else {
          if (matchLen >= MATCH_MIN) {
            for (let i = 0; i < matchLen; i++) matches.push({ r: r - i, c });
          }
          matchLen = 1;
        }
      }
    }
    return matches;
  };

  const checkLevelEnd = (timeOut = false) => {
    const isTargetMet = scoreRef.current >= currentLevel.targetScore;
    
    if (isTargetMet) {
      if (timerRef.current) clearInterval(timerRef.current);
      if (currentLevelIdx < LEVELS.length - 1) {
        setGameState("levelTransition");
        saveScoreToSheet("level_completed");
      } else {
        setGameState("won");
        saveScoreToSheet("final_win");
      }
    } else if (moves <= 0 || timeOut) {
      if (timerRef.current) clearInterval(timerRef.current);
      setGameState("gameOver");
      saveScoreToSheet("game_over");
    }
  };

  const processGrid = async (currentGrid: FoodItem[][]) => {
    setIsProcessing(true);
    let matches = findMatches(currentGrid);
    
    if (matches.length === 0) {
      setIsProcessing(false);
      checkLevelEnd();
      return;
    }

    const uniqueMatchObjects = Array.from(new Set(matches.map(m => `${m.r}-${m.c}`)))
      .map(str => {
        const [r, c] = str.split("-").map(Number);
        return { r, c, item: currentGrid[r][c] };
      });

    // Special Item Creation Logic
    let specialToCreate: { r: number, c: number, type: number } | null = null;
    if (uniqueMatchObjects.length === 4) {
      specialToCreate = { ...uniqueMatchObjects[0], type: 1 }; // Bomb
    } else if (uniqueMatchObjects.length >= 5) {
      specialToCreate = { ...uniqueMatchObjects[0], type: 2 }; // Blaster
    }

    // Effect logic for existing special items in the match
    let tilesToClear = new Set(uniqueMatchObjects.map(m => `${m.r}-${m.c}`));
    uniqueMatchObjects.forEach(m => {
      if (m.item.specialType === 1) { // Bomb effect
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = m.r + dr, nc = m.c + dc;
            if (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE) tilesToClear.add(`${nr}-${nc}`);
          }
        }
      } else if (m.item.specialType === 2) { // Blaster effect
        for (let i = 0; i < GRID_SIZE; i++) {
          tilesToClear.add(`${m.r}-${i}`);
          tilesToClear.add(`${i}-${m.c}`);
        }
      }
    });

    const finalClearList = Array.from(tilesToClear).map(s => {
      const [r, c] = s.split("-").map(Number);
      return { r, c, item: currentGrid[r][c] };
    });

    // Calculate score
    let baseAddedScore = 0;
    finalClearList.forEach(m => {
      baseAddedScore += m.item.isGood ? 150 : 50;
    });

    let multiplier = isFrenzy ? 3.0 : 1.0;
    if (uniqueMatchObjects.length === 4) multiplier += 0.5;
    if (uniqueMatchObjects.length >= 5) multiplier += 1.0;
    
    const totalAdded = Math.floor(baseAddedScore * multiplier);
    scoreRef.current += totalAdded;
    setScore(scoreRef.current);

    // Update Frenzy Meter
    setFrenzyMeter(prev => Math.min(prev + (uniqueMatchObjects.length * 2), 100));

    // Effects
    setGridShake(true);
    setTimeout(() => setGridShake(false), 300);

    if (uniqueMatchObjects.length >= 4) {
      const isMega = uniqueMatchObjects.length >= 5;
      setComboFlash(true);
      setTimeout(() => setComboFlash(false), 400);
      triggerFunMsg(isMega ? "SIÊU LIỀU VITAMIN! 🚀" : "BÙM CHÍU! 💣", uniqueMatchObjects[0].c, uniqueMatchObjects[0].r, true);
    }

    let nextGrid = [...currentGrid.map(row => [...row])];
    finalClearList.forEach(m => {
      nextGrid[m.r][m.c].type = -1;
    });

    // Actually create the special item if needed
    if (specialToCreate) {
      const { r, c, type } = specialToCreate;
      nextGrid[r][c] = getRandomItem(r, c);
      nextGrid[r][c].specialType = type;
    }

    setGrid(nextGrid);
    await new Promise(resolve => setTimeout(resolve, 500));

    const newGrid = [...nextGrid.map(row => [...row])];
    for (let c = 0; c < GRID_SIZE; c++) {
      const remainingItems: FoodItem[] = [];
      for (let r = GRID_SIZE - 1; r >= 0; r--) {
        if (newGrid[r][c].type !== -1) remainingItems.push(newGrid[r][c]);
      }
      let rIdx = GRID_SIZE - 1;
      for (let i = 0; i < remainingItems.length; i++) {
        newGrid[rIdx][c] = remainingItems[i];
        rIdx--;
      }
      while (rIdx >= 0) {
        newGrid[rIdx][c] = getRandomItem(rIdx, c);
        rIdx--;
      }
    }

    setGrid(newGrid);
    setTimeout(() => processGrid(newGrid), 350);
  };

  const handleSwap = async (r1: number, c1: number, r2: number, c2: number) => {
    if (isProcessing) return;
    let nextGrid = [...grid.map(row => [...row])];
    const temp = nextGrid[r1][c1];
    nextGrid[r1][c1] = nextGrid[r2][c2];
    nextGrid[r2][c2] = temp;

    const matches = findMatches(nextGrid);
    if (matches.length > 0) {
      setMoves(prev => prev - 1);
      setGrid(nextGrid);
      processGrid(nextGrid);
    }
  };

  const handleItemClick = (r: number, c: number) => {
    if (isProcessing) return;
    if (!selectedItem) {
      setSelectedItem({ r, c });
    } else {
      const dr = Math.abs(r - selectedItem.r);
      const dc = Math.abs(c - selectedItem.c);
      if ((dr === 1 && dc === 0) || (dr === 0 && dc === 1)) {
        handleSwap(selectedItem.r, selectedItem.c, r, c);
      }
      setSelectedItem(null);
    }
  };

  useEffect(() => {
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  return (
    <div className="relative w-full max-w-6xl mx-auto min-h-[600px] md:min-h-[850px] bg-white rounded-[40px] overflow-hidden shadow-2xl border-4 border-white flex flex-col font-sans" style={{ fontFamily: '"Inter", "Google Sans", sans-serif' }}>
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap');
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        * { font-family: 'Inter', 'Google Sans', sans-serif !important; }
        
        @keyframes aura-pulse {
          0% { box-shadow: 0 0 0 0 rgba(37, 99, 235, 0.7); }
          70% { box-shadow: 0 0 0 30px rgba(37, 99, 235, 0); }
          100% { box-shadow: 0 0 0 0 rgba(37, 99, 235, 0); }
        }
        .combo-aura {
          animation: aura-pulse 0.8s infinite;
        }
      `}</style>
      
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0 opacity-40 pointer-events-none">
         <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-100/40 via-transparent to-transparent" />
         <div className="absolute top-1/4 right-0 w-64 h-64 bg-indigo-200/20 blur-[100px] rounded-full" />
         <div className="absolute bottom-1/4 left-0 w-64 h-64 bg-pink-200/20 blur-[100px] rounded-full" />
      </div>

      <AnimatePresence mode="wait">
        {gameState === "register" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-[200] flex items-center justify-center bg-slate-50/90 backdrop-blur-md p-4 no-scrollbar">
            <div className="w-full max-w-md bg-white rounded-[40px] p-8 md:p-12 space-y-6 md:space-y-8 text-center shadow-2xl border border-slate-100 relative my-auto">
              <div className="absolute top-0 left-0 w-full h-2 bg-blue-600 rounded-t-[40px]" />
              <div className="w-16 h-16 md:w-20 md:h-20 bg-blue-600 rounded-3xl mx-auto flex items-center justify-center text-white shadow-xl shadow-blue-200">
                <Target className="w-8 h-8 md:w-10 md:h-10" />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-black uppercase tracking-tighter text-slate-900">Chiến dịch Dinh dưỡng</h2>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">Đăng ký để lưu giữ chiến tích</p>
              </div>
              <div className="space-y-4 text-left">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-blue-600 uppercase tracking-widest px-1">Họ & Tên</label>
                  <input type="text" value={playerInfo.name} onChange={e => setPlayerInfo(p => ({ ...p, name: e.target.value }))} className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold outline-none focus:ring-4 focus:ring-blue-100 transition-all" placeholder="Tên chiến binh..." />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-blue-600 uppercase tracking-widest px-1">Số điện thoại</label>
                  <input type="tel" value={playerInfo.phone} onChange={e => setPlayerInfo(p => ({ ...p, phone: e.target.value }))} className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold outline-none focus:ring-4 focus:ring-blue-100 transition-all" placeholder="09xx..." />
                </div>
              </div>
              <button 
                onClick={() => setGameState("idle")}
                disabled={!playerInfo.name || playerInfo.phone.length < 10}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-black py-5 rounded-[28px] uppercase tracking-[0.2em] shadow-xl shadow-blue-200 transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                Vào cuộc đua <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        )}

        {gameState === "idle" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-[200] flex items-center justify-center bg-blue-50/40 backdrop-blur-xl p-4 overflow-y-auto no-scrollbar">
            <div className="w-full max-w-sm md:max-w-md bg-white rounded-[40px] md:rounded-[48px] p-6 md:p-10 text-center space-y-6 md:space-y-8 shadow-2xl relative border border-slate-100 my-auto overflow-y-auto no-scrollbar max-h-[90vh]">
              <div className="absolute top-0 left-0 w-full h-2 bg-blue-600" />
              <div className="space-y-4 md:space-y-6">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-blue-50 rounded-[32px] mx-auto flex items-center justify-center text-blue-600 shadow-inner">
                  <Medal className="w-10 h-10 md:w-12 md:h-12" />
                </div>
                <div className="space-y-4">
                  <p className="text-blue-600 font-black text-[10px] uppercase tracking-[0.3em]">Game Tutorial</p>
                  <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-slate-900 leading-none">Vượt Ải <br/>Dinh Dưỡng</h1>
                  
                  <div className="grid grid-cols-1 gap-3 text-left mt-4 md:mt-6">
                    <div className="bg-slate-50 p-3 md:p-4 rounded-2xl border border-slate-100">
                      <p className="text-[10px] font-black text-blue-600 uppercase mb-1 tracking-widest">Cách chơi</p>
                      <p className="text-xs font-bold text-slate-600">Nhấn vào 1 món, sau đó nhấn món bên cạnh để hoán đổi & tạo chuỗi 3.</p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-emerald-50/50 p-3 md:p-4 rounded-2xl border border-emerald-100/50">
                        <div className="flex items-center gap-2 mb-1">
                          <Heart className="w-3 h-3 text-emerald-500 fill-emerald-500" />
                          <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Đồ Ngon</p>
                        </div>
                        <p className="text-[10px] font-bold text-emerald-700">Nhóm &quot;Nên ăn&quot; mang lại <span className="text-emerald-600 font-black">+150đ</span></p>
                      </div>
                      
                      <div className="bg-amber-50/50 p-3 md:p-4 rounded-2xl border border-amber-100/50">
                        <div className="flex items-center gap-2 mb-1">
                          <Zap className="w-3 h-3 text-amber-500 fill-amber-500" />
                          <p className="text-[9px] font-black text-amber-600 uppercase tracking-widest">Hạn Chế</p>
                        </div>
                        <p className="text-[10px] font-bold text-amber-700">Nhóm &quot;Cần tránh&quot; mang lại <span className="text-amber-600 font-black">+50đ</span></p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <button onClick={() => startLevel(0)} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-4 md:py-6 rounded-[28px] md:rounded-[32px] uppercase shadow-2xl shadow-blue-500/30 active:scale-95 transition-all flex items-center justify-center gap-4 text-base md:text-lg">
                <Play className="w-5 h-5 md:w-6 md:h-6 fill-white" /> BẮT ĐẦU CHINH PHỤC
              </button>
            </div>
          </motion.div>
        )}
        {gameState === "playing" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 flex flex-col items-center justify-center h-full w-full p-6 md:p-10 relative z-10">
            
            {/* Main Game Interface */}
            <div className="w-full max-w-4xl flex flex-col gap-8">
              {/* Header Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-100 rounded-[28px] p-4 shadow-sm border-b-4 border-b-blue-50">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Cấp độ</p>
                    <p className="text-2xl font-black text-slate-900 leading-none">{currentLevelIdx + 1}</p>
                </div>
                <div className="bg-blue-600 rounded-[28px] p-4 shadow-xl shadow-blue-100 relative overflow-hidden">
                    <p className="text-[9px] font-black text-blue-100 uppercase tracking-widest mb-1">Mục tiêu</p>
                    <p className="text-xl font-black text-white tabular-nums leading-none mb-2">{score.toLocaleString()}<span className="text-blue-300 text-xs ml-1">/{currentLevel.targetScore.toLocaleString()}</span></p>
                    <div className="w-full bg-blue-500/40 h-1.5 rounded-full overflow-hidden">
                        <motion.div className="h-full bg-white shadow-[0_0_8px_white]" animate={{ width: `${Math.min((score / currentLevel.targetScore) * 100, 100)}%` }} />
                    </div>
                </div>
                
                {/* Frenzy Meter */}
                <div className={`rounded-[28px] p-4 shadow-xl relative overflow-hidden transition-all duration-500 ${isFrenzy ? 'bg-orange-500 shadow-orange-200' : 'bg-white border border-slate-100'}`}>
                    <p className={`text-[9px] font-black uppercase tracking-widest mb-1 ${isFrenzy ? 'text-white' : 'text-slate-400'}`}>
                      {isFrenzy ? '🔥 FRENZY MODE' : 'Frenzy Meter'}
                    </p>
                    <div className="flex items-end gap-2">
                       <p className={`text-xl font-black leading-none ${isFrenzy ? 'text-white' : 'text-slate-900'}`}>{frenzyMeter}%</p>
                       <div className="flex-1 bg-slate-100 h-1.5 rounded-full mb-1 overflow-hidden">
                          <motion.div 
                            className={`h-full ${isFrenzy ? 'bg-white shadow-[0_0_10px_white]' : 'bg-blue-600'}`} 
                            animate={{ width: `${frenzyMeter}%` }}
                          />
                       </div>
                    </div>
                </div>
                <div className={`rounded-[28px] p-4 shadow-sm transition-colors ${timeLeft < 10 ? 'bg-red-50 border-2 border-red-200' : 'bg-slate-50 border border-slate-100'}`}>
                    <p className={`text-[9px] font-black uppercase tracking-widest mb-1 ${timeLeft < 10 ? 'text-red-500' : 'text-slate-400'}`}>Thời gian</p>
                    <p className={`text-2xl font-black tabular-nums leading-none ${timeLeft < 10 ? 'text-red-600 animate-pulse' : 'text-slate-900'}`}>{timeLeft}s</p>
                </div>
                <div className="bg-amber-50 border border-amber-100 rounded-[28px] p-4 shadow-sm border-b-4 border-b-amber-200">
                    <p className="text-[9px] font-black text-amber-600 uppercase tracking-widest mb-1">Lượt đi</p>
                    <p className="text-2xl font-black text-slate-900 leading-none tabular-nums">{moves}</p>
                </div>
              </div>

              {/* Grid Wrapper */}
              <div className="flex-1 flex items-center justify-center p-2 relative">
                <motion.div 
                  animate={gridShake ? { x: [-5, 5, -5, 5, 0], y: [-2, 2, -2, 2, 0] } : {}}
                  className="bg-slate-50/50 rounded-[40px] md:rounded-[56px] p-3 md:p-6 border border-slate-100 w-full max-w-[500px] aspect-square grid grid-cols-7 gap-1.5 md:gap-3 shadow-inner relative"
                >
                  <AnimatePresence>
                    {grid.map((row, r) => row.map((item, c) => (
                      <motion.div
                        key={item.id}
                        layout="position"
                        transition={{ 
                          layout: { type: "spring", stiffness: 350, damping: 30, mass: 0.8 },
                          opacity: { duration: 0.15 },
                          scale: { duration: 0.15 }
                        }}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ 
                          opacity: 0, 
                          scale: 0.5,
                          rotate: 45,
                          transition: { duration: 0.3 }
                        }}
                        whileTap={isProcessing ? undefined : { scale: 0.9 }}
                        onClick={() => !isProcessing && handleItemClick(r, c)}
                        className={`relative w-full h-full rounded-xl md:rounded-3xl cursor-pointer flex items-center justify-center p-1.5 md:p-3 transition-all duration-300 will-change-transform ${
                          selectedItem?.r === r && selectedItem?.c === c 
                            ? 'bg-blue-600 scale-105 shadow-xl z-20 ring-4 ring-blue-100' 
                            : 'bg-white border border-slate-100 shadow-sm hover:border-blue-400'
                        } ${item.type === -1 ? 'invisible pointer-events-none' : ''} ${item.specialType ? 'ring-2 ring-orange-400 shadow-[0_0_15px_rgba(251,146,60,0.5)]' : ''}`}
                      >
                        {item.type !== -1 && (
                          <div className="relative w-full h-full">
                            <motion.img 
                              src={item.image} alt="" className="w-full h-full object-contain pointer-events-none drop-shadow-sm" 
                              animate={selectedItem?.r === r && selectedItem?.c === c ? { scale: [1, 1.15, 1], rotate: [0, 5, -5, 0] } : (item.specialType ? { scale: [1, 1.1, 1] } : {})}
                              transition={{ repeat: Infinity, duration: 1 }}
                            />
                            {item.specialType === 1 && <div className="absolute inset-0 border-4 border-orange-400 rounded-full animate-ping opacity-20 pointer-events-none" />}
                            {item.specialType === 2 && (
                              <div className="absolute inset-0 flex items-center justify-center">
                                <Zap className="w-4 h-4 text-orange-500 fill-orange-500 animate-pulse" />
                              </div>
                            )}
                          </div>
                        )}
                      </motion.div>
                    )))}
                  </AnimatePresence>

                  {/* Floating fun messages */}
                  <AnimatePresence>
                    {funMsgs.map(msg => (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 0, scale: 0.5, rotate: msg.isSpecial ? -10 : 0 }}
                        animate={{ opacity: 1, y: -120, scale: msg.isSpecial ? 1.8 : 1.2, rotate: msg.isSpecial ? 10 : 0 }}
                        exit={{ opacity: 0, scale: 2.5 }}
                        style={{
                          position: 'absolute',
                          left: `${(msg.x / GRID_SIZE) * 100}%`,
                          top: `${(msg.y / GRID_SIZE) * 100}%`,
                          zIndex: 100,
                          pointerEvents: 'none',
                        }}
                        className={`absolute font-black text-xs md:text-sm whitespace-nowrap px-4 py-2 rounded-full shadow-2xl pointer-events-none flex flex-col items-center justify-center ${
                          msg.isSpecial 
                            ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-2 border-white combo-aura' 
                            : 'bg-white/90 text-blue-600 border-2 border-blue-100'
                        }`}
                      >
                        {msg.isSpecial && (
                          <motion.div 
                            animate={{ scale: [1, 1.5, 1], rotate: 360 }}
                            transition={{ repeat: Infinity, duration: 2 }}
                            className="absolute -inset-4 bg-white/20 blur-xl rounded-full -z-10"
                          />
                        )}
                        <span className="relative z-10">{msg.text}</span>
                        {msg.isSpecial && <Sparkles className="w-4 h-4 mt-1 animate-bounce" />}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  
                  {/* Screen Flash Overlay */}
                  <AnimatePresence>
                    {comboFlash && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0, 0.4, 0] }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-[50] bg-white pointer-events-none mix-blend-overlay rounded-[40px] md:rounded-[56px]"
                      />
                    )}
                  </AnimatePresence>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}

        {(gameState === "levelTransition" || gameState === "won" || gameState === "gameOver") && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="absolute inset-0 z-[300] flex items-center justify-center bg-white/80 backdrop-blur-3xl p-4 md:p-10 overflow-y-auto no-scrollbar"
          >
            <div className="w-full max-w-sm md:max-w-md bg-white rounded-[40px] md:rounded-[56px] p-8 md:p-14 text-center space-y-8 md:space-y-10 shadow-2xl relative border border-slate-100 my-auto">
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-t-[40px] md:rounded-t-[56px]" />
              
              <div className="space-y-4">
                <div className={`w-20 h-20 md:w-24 md:h-24 mx-auto rounded-[32px] flex items-center justify-center shadow-lg transform rotate-3 ${gameState === 'gameOver' ? 'bg-red-50 text-red-500' : 'bg-emerald-50 text-emerald-500'}`}>
                  {gameState === 'gameOver' ? <Zap className="w-10 h-10 md:w-12 md:h-12" /> : <Award className="w-10 h-10 md:w-12 md:h-12" />}
                </div>
                <div className="space-y-1">
                   <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-slate-900 leading-none">
                     {gameState === "gameOver" ? "Gãy Cánh rồi! 🤪" : (gameState === "won" ? "HUYỀN THOẠI ORCAX 🏆" : "BỨT PHÁ! 🚀")}
                   </h2>
                   <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] leading-relaxed">
                     {gameState === "gameOver" ? "Chưa đủ Vitamin rồi, tập trung vèo vèo đi!" : (gameState === "won" ? "Mắt bạn sáng như đèn pha vậy!" : "Tiến gần hơn tới ngôi vị số 1")}
                   </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 md:gap-4">
                 <div className="bg-slate-50 p-4 md:p-6 rounded-[28px] md:rounded-[32px] border border-slate-100 flex flex-col justify-center">
                    <p className="text-[8px] md:text-[9px] font-black uppercase text-slate-400 tracking-widest mb-1">Điểm của bạn</p>
                    <p className="text-2xl md:text-3xl font-black text-slate-900 tabular-nums leading-none">{score.toLocaleString()}</p>
                 </div>
                 <div className="bg-blue-600 p-4 md:p-6 rounded-[28px] md:rounded-[32px] text-white shadow-xl shadow-blue-100 overflow-hidden relative group flex flex-col justify-center">
                    <p className="text-[8px] md:text-[9px] font-black uppercase text-blue-100 tracking-widest mb-1 relative z-10">LEVEL ĐẠT</p>
                    <p className="text-2xl md:text-3xl font-black relative z-10 leading-none">{currentLevelIdx + 1}</p>
                    <Sparkles className="absolute -right-2 -bottom-2 w-10 h-10 text-white/10 group-hover:scale-125 transition-transform" />
                 </div>
              </div>

              <div className="flex flex-col gap-3 md:gap-4 pt-2">
                <button 
                  onClick={() => startLevel(gameState === "levelTransition" ? currentLevelIdx + 1 : 0)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-5 md:py-6 rounded-[24px] md:rounded-[32px] uppercase tracking-[0.1em] shadow-xl shadow-blue-200 active:scale-95 transition-all text-sm md:text-base"
                >
                  {gameState === "levelTransition" ? "TIẾP TỤC ĐUA TOP" : "CHINH PHỤC LẠI"}
                </button>
                <Link href="/minigame" className="w-full bg-slate-50 hover:bg-slate-100 text-slate-500 font-black py-5 md:py-6 rounded-[24px] md:rounded-[32px] uppercase border border-slate-100 flex items-center justify-center gap-2 transition-all text-sm md:text-base">
                  <ArrowLeft className="w-4 h-4" /> VỀ TRANG CHỦ
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NutritionMatchGame;
