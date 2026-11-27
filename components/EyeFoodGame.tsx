"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart, Trophy, Timer, Play, RotateCcw,
  ChevronRight, Maximize, Minimize,
  Rocket, Medal, ArrowLeft, Gamepad2, ShieldCheck, Download, User, Phone, Zap
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { sendToGoogleSheets, fetchScoresFromGoogleSheets } from "@/lib/webhook";

// --- Constants & Types ---
const INITIAL_LIVES = 3;
const ITEM_SIZE = 110; // Increased for better visibility
const PLAYER_WIDTH = 120; // Restored for better catch area
const PLAYER_HEIGHT = 140; 
const NPC_SIZE = 110; // NPC size for calculation

interface LevelConfig {
  id: number;
  name: string;
  duration: number;
  spawnRate: [number, number];
  speed: [number, number];
  npc: string;
  bgGradient: string;
  badFoodProb: number;
  targetScore: number;
}

const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: "MÀN 1: KHỞI ĐỘNG CƠ BẢN",
    duration: 35,
    spawnRate: [1600, 1000], 
    speed: [3.0, 4.5],
    npc: "/images/NPC/4.png",
    bgGradient: "bg-gradient-to-b from-blue-50 to-white",
    badFoodProb: 0.2, 
    targetScore: 1000,
  },
  {
    id: 2,
    name: "MÀN 2: THỬ THÁCH PHẢN XẠ",
    duration: 50,
    spawnRate: [1000, 650],
    speed: [5.0, 7.5],
    npc: "/images/NPC/5.png",
    bgGradient: "bg-gradient-to-b from-indigo-50 to-white",
    badFoodProb: 0.35,
    targetScore: 4000, // Total score to pass Level 2
  },
  {
    id: 3,
    name: "MÀN 3: ĐƯỜNG ĐUA HUYỀN THOẠI",
    duration: 999, // Infinite phase for high score
    spawnRate: [700, 400],
    speed: [7.5, 11.5], // Slightly more balanced progression
    npc: "/images/NPC/6.png",
    bgGradient: "bg-gradient-to-b from-cyan-50 to-white",
    badFoodProb: 0.5,
    targetScore: 8000, 
  }
];

type ItemType = "good" | "bad" | "heart";

interface FoodItem {
  id: number;
  type: ItemType;
  x: number;
  y: number;
  speed: number;
  image: string;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
}

const GOOD_FOOD_IMAGES = Array.from({ length: 30 }, (_, i) => `/images/Nên ăn/${i + 1}.png`);
const BAD_FOOD_IMAGES = Array.from({ length: 24 }, (_, i) => `/images/hạn chế ăn/${i + 1}.png`);
const PLAYER_IMAGE = "/images/player/visey.png";

// --- GENERATIVE REFLEX RECORD ---
const ReflexRecordCanvas = ({ name, phone, score, rank }: { name: string, phone: string, score: number, rank: string }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 1200;
    const h = 1200;
    canvas.width = w;
    canvas.height = h;

    // 1. Background - Cyber Blue
    ctx.fillStyle = "#1e40af";
    ctx.fillRect(0, 0, w, h);

    // 2. Hash seed
    const seed = (name + phone).length;
    const random = (s: number) => Math.abs(Math.sin(s) * 10000) % 1;

    // 3. Draw Starburst Rays (Generative)
    ctx.translate(w/2, h/2);
    const rayCount = 200 + (score / 10);
    for (let i = 0; i < rayCount; i++) {
       const ang = (i / rayCount) * Math.PI * 2;
       const len = (w * 0.45) * (0.8 + random(seed + i) * 0.2);
       const opacity = 0.1 + random(seed - i) * 0.5;
       
       ctx.beginPath();
       ctx.strokeStyle = `rgba(186, 230, 253, ${opacity})`;
       ctx.lineWidth = 1 + random(seed * i) * 5;
       ctx.moveTo(0, 0);
       ctx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len);
       ctx.stroke();
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    // 4. REMOVED TEXT OVERLAYS & SCORE DISC - Pure Art Focus
    
  }, [name, phone, score, rank]);

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `OrcaX_ReflexRecord_${name}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-40 h-40 md:w-56 md:h-56 rounded-[40px] overflow-hidden shadow-2xl border-4 border-white">
        <canvas ref={canvasRef} className="w-full h-full" />
      </div>
      <button 
        onClick={download}
        className="flex items-center gap-2 px-6 py-3 bg-white hover:bg-slate-50 border border-slate-100 rounded-xl font-black uppercase tracking-widest text-[9px] transition-all text-slate-800 shadow-sm"
      >
        <Download className="w-3.5 h-3.5 text-blue-600" /> Tải Kỷ lục Phản xạ
      </button>
    </div>
  );
};

const EyeFoodGame: React.FC = () => {
  const [gameState, setGameState] = useState<"register" | "idle" | "countdown" | "playing" | "levelTransition" | "gameOver" | "won" | "submitting">("register");
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [npcPosition, setNpcPosition] = useState(50);
  const npcXRef = useRef(50);
  const npcDirectionRef = useRef(1); // 1 for right, -1 for left
  const npcTargetXRef = useRef(50);
  const [npcIsThrowing, setNpcIsThrowing] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(INITIAL_LIVES);
  const [timeLeft, setTimeLeft] = useState(LEVELS[0].duration);
  const [items, setItems] = useState<FoodItem[]>([]);
  const itemsRef = useRef<FoodItem[]>([]);
  const scoreRef = useRef(0);
  const playerPositionRef = useRef(50);
  const playerDivRef = useRef<HTMLDivElement>(null);
  const npcDivRef = useRef<HTMLDivElement>(null);
  const lastTimeRef = useRef<number>(0);
  const [playerInfo, setPlayerInfo] = useState({ name: "", phone: "" });
  const [isPhoneValid, setIsPhoneValid] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [ranking, setRanking] = useState<{ rank: number; topScore: number; diff: number } | null>(null);
  const finalStateRef = useRef<"won" | "gameOver" | null>(null);
  const itemDivRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  useEffect(() => {
    const digits = playerInfo.phone.replace(/\D/g, "");
    setIsPhoneValid(digits.length >= 10 && digits.length <= 11);
  }, [playerInfo.phone]);

  /** Tránh spawn vật rồi mới tải PNG (54 ảnh + NPC + player) → trông như không rơi / trễ khung hình */
  useEffect(() => {
    const urls = [
      ...GOOD_FOOD_IMAGES,
      ...BAD_FOOD_IMAGES,
      ...LEVELS.map((l) => l.npc),
      PLAYER_IMAGE,
    ];
    const seen = new Set<string>();
    for (const src of urls) {
      if (seen.has(src)) continue;
      seen.add(src);
      const im = new window.Image();
      im.decoding = "async";
      im.src = encodeURI(src);
    }
  }, []);

  const gameContainerRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number>();
  const lastSpawnTime = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const currentLevel = LEVELS[currentLevelIdx];

  const toggleFullscreen = useCallback(() => {
    if (!gameContainerRef.current) return;
    const container = gameContainerRef.current as any;
    if (!document.fullscreenElement) {
      const requestMethod = container.requestFullscreen || container.webkitRequestFullscreen || container.mozRequestFullScreen || container.msRequestFullscreen;
      if (requestMethod) {
        requestMethod.call(container).catch(() => { });
      }
    } else {
      const exitMethod = document.exitFullscreen || (document as any).webkitExitFullscreen || (document as any).mozCancelFullScreen || (document as any).msExitFullscreen;
      if (exitMethod) {
        exitMethod.call(document);
      }
    }
  }, []);

  useEffect(() => {
    const handleFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  // Smoothly move NPC in each frame
  const moveNpc = useCallback((dt: number) => {
    // Current difficulty speed
    const baseSpeed = (0.5 + (currentLevelIdx * 0.25)) * dt;
    
    if (Math.abs(npcXRef.current - npcTargetXRef.current) < 2) {
      npcTargetXRef.current = 15 + Math.random() * 70;
    }
    
    const dx = npcTargetXRef.current - npcXRef.current;
    npcXRef.current += (dx > 0 ? 1 : -1) * baseSpeed;
    
    npcXRef.current = Math.max(10, Math.min(90, npcXRef.current));
    
    // Direct DOM update for performance
    if (npcDivRef.current) {
      npcDivRef.current.style.left = `${npcXRef.current}%`;
    }
  }, [currentLevelIdx]);

  const spawnItem = useCallback((currentTime: number) => {
    const elapsed = (currentTime - startTimeRef.current) / 1000;
    const progress = Math.min(elapsed / currentLevel.duration, 1);
    const spawnRate = currentLevel.spawnRate[0] - progress * (currentLevel.spawnRate[0] - currentLevel.spawnRate[1]);

    if (currentTime - lastSpawnTime.current > spawnRate) {
        setNpcIsThrowing(true);
        setTimeout(() => setNpcIsThrowing(false), 260);

        const type: ItemType = Math.random() > currentLevel.badFoodProb ? "good" : "bad";
        const image = (type === "good" ? GOOD_FOOD_IMAGES : BAD_FOOD_IMAGES)[Math.floor(Math.random() * (type === "good" ? 30 : 24))];

        const newItem: FoodItem = {
          id: Date.now() + Math.random(),
          type,
          x: npcXRef.current,
          y: 10, // Spawn exactly from NPC height (top: 8)
          speed: currentLevel.speed[0] + progress * (currentLevel.speed[1] - currentLevel.speed[0]),
          image
        };
        
        itemsRef.current = [...itemsRef.current, newItem];
        setItems(itemsRef.current); // Use setItems sparingly - only on spawn/despawn
        lastSpawnTime.current = currentTime;
    }
  }, [currentLevel, lives]);

  const createParticles = (x: number, y: number, type: ItemType) => {
    // Particles disabled for performance on weak devices
  };

  const updateGame = useCallback((time: number) => {
    if (gameState !== "playing") return;
    if (!startTimeRef.current) startTimeRef.current = time;
    if (!lastTimeRef.current) lastTimeRef.current = time;
    
    // Calculate Delta Time (dt) normalized to 60fps (16.67ms per frame)
    const dt = (time - lastTimeRef.current) / 16.67;
    lastTimeRef.current = time;

    const elapsed = Math.floor((time - startTimeRef.current) / 1000);
    const remaining = Math.max(currentLevel.duration - elapsed, 0);

    if (remaining !== timeLeft) {
      setTimeLeft(remaining);
      if (remaining <= 0) {
        // PROGRESSION LOGIC: Must reach target score to move on
        if (scoreRef.current >= currentLevel.targetScore) {
          if (currentLevelIdx < LEVELS.length - 1) {
            setCurrentLevelIdx(prev => prev + 1);
            setGameState("levelTransition");
          } else {
            setGameState("won"); // Reached target of final level
          }
        } else {
          setGameState("gameOver");
        }
        return;
      }
    }

    // NPC continuous movement with Delta Time
    moveNpc(dt);
    
    // Spawning logic
    spawnItem(time);

    // Physics update
    const prevItems = itemsRef.current;
    const updated: FoodItem[] = [];
    let collisionLives = 0;
    let collisionScore = 0;
    let listChanged = false;

    // Movement scale based on Delta Time
    const fallDensity = 0.16 * dt;

    for (const item of prevItems) {
      const nextY = item.y + item.speed * fallDensity;
      
      const playerX = playerPositionRef.current;
      
      // TIGHT HITBOX: Narrow ranges for more precise "catch"
      const collisionRangeY = [86, 94]; 
      const collisionRangeX = 8; // 8% total (4% each side) - Much more precise

      if (nextY > collisionRangeY[0] && nextY < collisionRangeY[1] && Math.abs(item.x - playerX) < collisionRangeX) {
        if (item.type === "good") { 
          collisionScore += 100; 
          createParticles(item.x, item.y, "good"); 
        } else { 
          collisionLives += 1; 
          createParticles(item.x, item.y, "bad"); 
        }
        listChanged = true;
        continue;
      }

      if (nextY < 105) {
        updated.push({ ...item, y: nextY });
        // Direct DOM update handled below
      } else {
        // PENALTY: Missing good food subtracts points
        if (item.type === "good") {
          scoreRef.current = Math.max(0, scoreRef.current - 50);
          setScore(scoreRef.current);
          createParticles(item.x, 100, "bad"); // Show feedback at bottom? (Optional)
        }
        listChanged = true; // Fell off
      }
    }

    // Only update list if items were removed due to collision or falling off
    if (listChanged) {
      itemsRef.current = updated;
      setItems([...updated]);
    } else {
      // Direct DOM update for movement (zero lag)
      for (const item of updated) {
        const div = itemDivRefs.current.get(item.id);
        if (div) {
          div.style.top = `${item.y}%`;
        }
      }
      itemsRef.current = updated;
    }

    if (collisionScore > 0) {
      scoreRef.current += collisionScore;
      setScore(scoreRef.current);
      // Removed auto-win at 5000 to allow infinite play
    }
    
    if (collisionLives > 0) {
      setLives(l => {
        const next = l - collisionLives;
        if (next <= 0) {
          // If in Level 3, losing lives triggers the final submission
          if (currentLevelIdx === LEVELS.length - 1) {
            setGameState("won");
          } else {
            setGameState("gameOver");
          }
          return 0;
        }
        return next;
      });
    }

    requestRef.current = requestAnimationFrame(updateGame);
  }, [gameState, spawnItem, moveNpc, timeLeft, currentLevelIdx, currentLevel.duration]);


  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (gameState !== "playing") return;
      let newPos = playerPositionRef.current;
      if (e.key === "ArrowLeft" || e.key === "a") newPos = Math.max(5, newPos - 10);
      if (e.key === "ArrowRight" || e.key === "d") newPos = Math.min(95, newPos + 10);

      playerPositionRef.current = newPos;
      if (playerDivRef.current) playerDivRef.current.style.left = `${newPos}%`;
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [gameState]);

  useEffect(() => {
    if (gameState === "playing") requestRef.current = requestAnimationFrame(updateGame);
    else if (requestRef.current) cancelAnimationFrame(requestRef.current);
    return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current); };
  }, [gameState, updateGame]);

  const handleInput = useCallback((clientX: number) => {
    if (gameState !== "playing" || !gameContainerRef.current) return;
    const rect = gameContainerRef.current.getBoundingClientRect();
    const newPos = Math.max(5, Math.min(95, ((clientX - rect.left) / rect.width) * 100));
    playerPositionRef.current = newPos;
    if (playerDivRef.current) {
      playerDivRef.current.style.left = `${newPos}%`;
    }
  }, [gameState]);

  useEffect(() => {
    const container = gameContainerRef.current;
    if (!container) return;

    const onTouch = (e: TouchEvent) => {
      if (gameState === "playing") {
        e.preventDefault();
        handleInput(e.touches[0].clientX);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      if (gameState === "playing") {
        handleInput(e.clientX);
      }
    };

    container.addEventListener("touchstart", onTouch, { passive: false });
    container.addEventListener("touchmove", onTouch, { passive: false });
    container.addEventListener("mousemove", onMouseMove);

    return () => {
      container.removeEventListener("touchstart", onTouch);
      container.removeEventListener("touchmove", onTouch);
      container.removeEventListener("mousemove", onMouseMove);
    };
  }, [gameState, handleInput]);

  const startLevel = (idx: number) => {
    setCurrentLevelIdx(idx);
    setLives(INITIAL_LIVES); // Restoring 3 hearts to ensure they are "trọn vẹn" for each level
    setTimeLeft(LEVELS[idx].duration);
    setItems([]);
    itemsRef.current = [];
    lastTimeRef.current = 0; // Reset timer
    playerPositionRef.current = 50; // Reset position
    if (playerDivRef.current) playerDivRef.current.style.left = "50%";
    if (npcDivRef.current) npcDivRef.current.style.left = "50%";
    npcXRef.current = 50;
    setGameState("countdown");
    setCountdown(3);
  };

  const resetGame = () => {
    setScore(0);
    scoreRef.current = 0;
    setLives(INITIAL_LIVES);
    setCurrentLevelIdx(0);
    setTimeLeft(LEVELS[0].duration);
    setItems([]);
    itemsRef.current = [];
    lastTimeRef.current = 0;
    setIsSubmitted(false);
    setGameState("levelTransition"); // Show Level 1 Intro
  };

  const submitScore = useCallback(async (finalScore: number) => {
    if (isSubmitted || !playerInfo.name) return;
    setIsSubmitted(true);
    
    // We don't set gameState to "submitting" to avoid flipping the UI
    // Instead, we just show a loader indicator inside the existing modal if needed
    
    await sendToGoogleSheets({
      source: "minigame-score",
      name: String(playerInfo.name),
      phone: String(playerInfo.phone),
      score: Number(finalScore),
      category: "phan-xa-nhanh-mat-nhanh-tay",
      metadata: JSON.stringify({ levelReached: currentLevelIdx + 1, status: "completed" })
    });

    try {
      const allScores = await fetchScoresFromGoogleSheets();
      if (Array.isArray(allScores)) {
        const gameScores = allScores
          .filter(s => s.category === "phan-xa-nhanh-mat-nhanh-tay")
          .map(s => ({ ...s, score: Number(s.score) || 0 }))
          .sort((a, b) => b.score - a.score);

        const currentRank = gameScores.findIndex(s => s.name === playerInfo.name && s.score === finalScore) + 1;
        const topScore = gameScores[0]?.score || 0;
        
        setRanking({
          rank: currentRank > 0 ? currentRank : gameScores.length + 1,
          topScore: topScore,
          diff: topScore - finalScore > 0 ? topScore - finalScore : 0
        });
      }
    } catch (e) {
      console.error("Ranking error:", e);
    }
  }, [playerInfo.name, playerInfo.phone, isSubmitted, currentLevelIdx]);

  useEffect(() => {
    if (gameState === "won" || gameState === "gameOver") {
      finalStateRef.current = gameState;
      if (!isSubmitted) {
        submitScore(scoreRef.current);
      }
    }
  }, [gameState, isSubmitted, submitScore]);

  const handleExit = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isSubmitted && (gameState === "playing" || gameState === "won" || gameState === "gameOver")) {
      console.log("Submitting final score before exit:", score);
      submitScore(score);
    }
    // Give a small delay for the request to be dispatched before redirecting
    setTimeout(() => {
      window.location.href = "/minigame";
    }, 300);
  };

  useEffect(() => {
    if ((gameState === "won" || gameState === "gameOver") && !isSubmitted) {
      submitScore(score);
    }
  }, [gameState, score, isSubmitted, submitScore]);

  useEffect(() => {
    if (gameState === "countdown") {
      if (countdown > 0) {
        const t = setTimeout(() => setCountdown(countdown - 1), 1000);
        return () => clearTimeout(t);
      } else {
        setGameState("playing");
        startTimeRef.current = 0;
        lastSpawnTime.current = 0;
      }
    }
  }, [gameState, countdown]);

  const getCertificate = () => {
    if (score >= LEVELS[2].targetScore) return { title: "CHUYÊN GIA CAO CẤP", class: "text-amber-600", bg: "bg-amber-100", rank: "Hạng S" };
    if (score >= LEVELS[1].targetScore) return { title: "NGƯỜI BẢO VỆ MẮT", class: "text-blue-600", bg: "bg-blue-100", rank: "Hạng A" };
    return { title: "CHIẾN BINH TẬP SỰ", class: "text-slate-500", bg: "bg-slate-100", rank: "Hạng B" };
  };

  return (
    <div
      ref={gameContainerRef}
      className={`relative w-full max-w-6xl mx-auto overflow-hidden flex items-center justify-center ${isFullscreen ? 'h-screen w-screen' : 'aspect-[4/5] lg:aspect-video min-h-[500px] sm:min-h-0 rounded-[32px] sm:rounded-[48px] shadow-2xl'}`}
    >
      <div className={`absolute inset-0 z-0 ${currentLevel.bgGradient}`} />

      {/* Mesh Background for Menus - Mofter and subtler */}
      {(gameState === "register" || gameState === "idle" || gameState === "levelTransition") && (
        <div className="absolute inset-0 z-10 opacity-20 pointer-events-none select-none">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-100 blur-[100px] rounded-full animate-pulse" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-100 blur-[80px] rounded-full animate-pulse delay-700" />
        </div>
      )}

      <div className="relative w-full h-full z-10 flex flex-col justify-end">
        {/* Top Header Controls */}
        {/* Note: Control buttons moved inside HUD for better alignment */}

        {/* NPC */}
        <motion.div 
          ref={npcDivRef}
          className="absolute top-8 z-20" 
          animate={{ 
            scale: npcIsThrowing ? 1.2 : 1,
            rotate: npcIsThrowing ? [0, -10, 10, 0] : 0
          }} 
          transition={{ 
            scale: { type: "spring", stiffness: 200, damping: 15 },
            rotate: { type: "tween", duration: 0.26, ease: "easeInOut" }
          }} 
          style={{ width: NPC_SIZE, height: NPC_SIZE, left: '50%', x: "-50%" }}
        >
          <motion.img 
            src={currentLevel.npc} 
            className="w-full h-full object-contain drop-shadow-lg" 
            animate={{ y: [0, -5, 0] }} 
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }} 
          />
        </motion.div>

        {/* Items - Added pointer-events-none to prevent movement blockage */}
        <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
          {items.map(item => (
            <div 
              key={item.id} 
              ref={el => { 
                if (el) itemDivRefs.current.set(item.id, el); 
                else itemDivRefs.current.delete(item.id); 
              }}
              className="absolute pointer-events-none" 
              style={{ 
                left: `${item.x}%`, 
                top: `${item.y}%`, 
                width: ITEM_SIZE, 
                height: ITEM_SIZE, 
                transform: 'translate(-50%, -50%)',
                willChange: 'top'
              }}
            >
              <div className="w-full h-full p-1 sm:p-2">
                <img 
                  src={item.image} 
                  alt="" 
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  className="drop-shadow-lg" 
                />
              </div>
            </div>
          ))}
        </div>

        {/* Particles Removed for performance */}

        {/* Player - Direct DOM updates for zero lag - Transition removed for instant response */}
        <div
          ref={playerDivRef}
          className="absolute bottom-10 z-20"
          style={{ width: PLAYER_WIDTH, height: PLAYER_HEIGHT, left: `${playerPositionRef.current}%`, transform: 'translateX(-50%)', pointerEvents: 'none' }}
        >
          <div className="w-full h-full relative">
            <Image 
              src={PLAYER_IMAGE} 
              alt="visey" 
              fill 
              priority 
              sizes="(max-width: 768px) 100px, 120px"
              className="object-contain drop-shadow-2xl" 
            />
          </div>
        </div>

        {/* HUD */}
        <div className="absolute top-0 left-0 right-0 p-4 sm:p-8 flex justify-between items-start pointer-events-none z-50">
          <div className="space-y-3 sm:space-y-4 pointer-events-auto">
            <div className="flex gap-2 sm:gap-4">
              <div className="bg-white/90 backdrop-blur-2xl border border-slate-100 px-4 sm:px-8 py-2 sm:py-3 rounded-[16px] sm:rounded-[24px] flex items-center gap-2 sm:gap-4 shadow-xl shadow-slate-200/50">
                <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500" />
                <span className="text-xl sm:text-3xl font-black text-slate-800 tabular-nums tracking-tighter">{score}</span>
              </div>
              <div className="bg-blue-600 border border-blue-400 px-3 sm:px-6 py-2 sm:py-3 rounded-[16px] sm:rounded-[24px] flex items-center gap-2 sm:gap-3 shadow-xl">
                <Gamepad2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                <span className="text-[10px] sm:text-base font-black text-white uppercase tracking-wider">MÀN {currentLevelIdx + 1}/3</span>
              </div>
            </div>
            <div className="flex gap-1.5 sm:gap-2.5 px-1 sm:px-3">
              {Array.from({ length: INITIAL_LIVES }).map((_, i) => (
                <Heart key={i} className={`w-5 h-5 sm:w-7 sm:h-7 ${i < lives ? "text-red-500 fill-red-500 drop-shadow-md" : "text-slate-200"}`} />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 pointer-events-auto">
            <div className="bg-white/90 backdrop-blur-2xl border border-slate-100 px-4 sm:px-8 py-2 sm:py-3 rounded-[16px] sm:rounded-[24px] flex items-center gap-2 sm:gap-4 shadow-xl shadow-slate-200/50 text-slate-800">
              <Timer className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500" />
              <span className="text-xl sm:text-3xl font-black tabular-nums tracking-tighter">{timeLeft}s</span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                onClick={toggleFullscreen}
                className="p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl bg-white/90 backdrop-blur-2xl border border-slate-100 text-slate-400 hover:text-blue-600 hover:bg-white transition-all shadow-xl shadow-slate-200/30"
              >
                {isFullscreen ? <Minimize className="w-4 h-4 sm:w-5 sm:h-5" /> : <Maximize className="w-4 h-4 sm:w-5 sm:h-5" />}
              </button>
              <button
                onClick={handleExit}
                className="p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl bg-white/90 backdrop-blur-2xl border border-slate-100 text-slate-400 hover:text-red-500 hover:bg-white transition-all shadow-xl shadow-slate-200/30"
              >
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {gameState === "register" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-[140] flex items-center justify-center bg-white/20 backdrop-blur-xl p-4">
            <div className="w-full max-w-[340px] md:max-w-md bg-white border border-slate-50 rounded-[32px] md:rounded-[48px] p-6 md:p-10 space-y-5 md:space-y-8 text-center shadow-2xl relative overflow-hidden max-h-[85vh] overflow-y-auto custom-scrollbar">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-400 via-indigo-400 to-blue-400" />
              <div className="space-y-2">
                <div className="w-12 h-12 md:w-14 md:h-14 bg-blue-50 rounded-[18px] md:rounded-[22px] mx-auto flex items-center justify-center text-blue-600 mb-1">
                  <Gamepad2 className="w-7 h-7 md:w-8 md:h-8" />
                </div>
                <h2 className="text-xl md:text-3xl font-black tracking-tighter uppercase leading-none">Ghi Danh <br /> <span className="text-blue-600">OrcaX Gaming</span></h2>
              </div>
              <div className="space-y-4 text-left">
                <div className="space-y-1.5">
                  <label className="text-[10px] md:text-[11px] font-black text-blue-600 uppercase tracking-widest flex items-center gap-2">
                    <User className="w-3.5 h-3.5" /> Họ và tên người chơi
                  </label>
                  <input
                    value={playerInfo.name}
                    onChange={e => setPlayerInfo(p => ({ ...p, name: e.target.value }))}
                    placeholder="VD: OrcaX"
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl md:rounded-2xl py-3.5 md:py-4 px-5 md:px-6 text-base md:text-lg font-bold text-slate-800 focus:bg-white focus:ring-4 focus:ring-blue-50 outline-none transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] md:text-[11px] font-black text-blue-600 uppercase tracking-widest flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5" /> Số điện thoại
                    </label>
                    {playerInfo.phone && (
                      <span className={`text-[9px] md:text-[10px] font-black uppercase ${isPhoneValid ? 'text-emerald-500' : 'text-red-500'}`}>
                        {isPhoneValid ? 'Hợp lệ' : 'Sai định dạng'}
                      </span>
                    )}
                  </div>
                  <input
                    type="tel"
                    value={playerInfo.phone}
                    onChange={e => setPlayerInfo(p => ({ ...p, phone: e.target.value }))}
                    placeholder="09xx xxx xxx"
                    className={`w-full bg-slate-50 border rounded-xl md:rounded-2xl py-3.5 md:py-4 px-5 md:px-6 text-base md:text-lg font-bold text-slate-800 focus:bg-white focus:ring-4 outline-none transition-all ${playerInfo.phone ? (isPhoneValid ? 'border-emerald-200 focus:ring-emerald-50' : 'border-red-100 focus:ring-red-50') : 'border-slate-100 focus:ring-blue-50'
                      }`}
                  />
                </div>
              </div>
              <button
                disabled={!playerInfo.name || !isPhoneValid}
                onClick={() => setGameState("idle")}
                className="group w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-30 text-white font-black py-4 md:py-5 rounded-[20px] md:rounded-[24px] text-xs md:text-sm uppercase tracking-[0.2em] transition-all shadow-xl shadow-blue-200 flex items-center justify-center gap-3 active:scale-95"
              >
                Tiếp tục <ChevronRight className="w-5 h-5 md:w-6 md:h-6 group-hover:translate-x-1" />
              </button>
            </div>
          </motion.div>
        )}

        {gameState === "idle" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 z-[110] flex items-center justify-center bg-white/20 backdrop-blur-3xl p-4">
            <div className="w-full max-w-[360px] md:max-w-md bg-white border border-slate-50 rounded-[32px] md:rounded-[48px] p-8 md:p-12 text-center space-y-8 md:space-y-10 shadow-2xl relative overflow-hidden max-h-[90vh] overflow-y-auto custom-scrollbar">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-400 to-indigo-400" />
              <div className="w-20 h-20 md:w-24 md:h-24 bg-blue-50 rounded-[28px] md:rounded-[36px] mx-auto flex items-center justify-center text-blue-600 shadow-inner">
                <Medal className="w-10 h-10 md:w-12 md:h-12" />
              </div>
              <div className="space-y-2 md:space-y-3">
                <p className="text-[10px] md:text-[11px] text-blue-600 font-bold uppercase tracking-[0.3em]">Chào mừng Chiến binh {playerInfo.name}</p>
                <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tighter leading-none text-slate-900">Sẵn sàng?</h1>
              </div>
              <button
                onClick={() => {
                  toggleFullscreen();
                  resetGame();
                }}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-5 md:py-6 rounded-[24px] md:rounded-[32px] text-xs md:text-sm uppercase tracking-[0.2em] shadow-2xl shadow-blue-500/20 transition-all flex items-center justify-center gap-3 md:gap-4 active:scale-95"
              >
                <Play className="w-5 h-5 md:w-6 md:h-6 fill-white" /> BẮT ĐẦU CHINH PHỤC
              </button>
            </div>
          </motion.div>
        )}

        {gameState === "levelTransition" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-[120] flex items-center justify-center bg-white/30 backdrop-blur-xl p-4">
            <div className="w-full max-w-[360px] md:max-w-md bg-white border border-slate-50 rounded-[32px] md:rounded-[56px] p-6 md:p-12 text-center space-y-4 md:space-y-8 shadow-2xl relative overflow-hidden max-h-[90vh] overflow-y-auto custom-scrollbar">
              <div className="absolute top-0 left-0 right-0 h-1.5 md:h-2 bg-gradient-to-r from-blue-600 to-indigo-600" />
              <div className="space-y-4">
                <div className="w-20 h-20 md:w-24 md:h-24 bg-blue-50 rounded-[24px] md:rounded-[32px] mx-auto flex items-center justify-center text-blue-600 shadow-inner">
                  <Rocket className="w-10 h-10 md:w-12 md:h-12 animate-pulse" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-black text-blue-600 uppercase tracking-[0.3em]">BẮT ĐẦU MÀN {currentLevelIdx + 1}</p>
                  <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter text-slate-900 leading-none">
                    {LEVELS[currentLevelIdx].name}
                  </h2>
                </div>
              </div>
              <p className="text-[10px] md:text-xs text-slate-400 font-bold uppercase tracking-widest px-4 md:px-8">Hãy chuẩn bị tập trung cao độ. <br /> Độ khó sẽ tăng dần!</p>
              <button
                onClick={() => startLevel(currentLevelIdx)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-5 md:py-6 rounded-[24px] md:rounded-[28px] text-sm md:text-base uppercase tracking-[0.2em] shadow-2xl shadow-blue-500/20 transition-all flex items-center justify-center gap-3 group active:scale-95"
              >
                SẴN SÀNG CHIẾN <ChevronRight className="w-5 h-5 md:w-6 md:h-6 group-hover:translate-x-1" />
              </button>
            </div>
          </motion.div>
        )}

        {gameState === "countdown" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-[120] flex items-center justify-center bg-white/40 backdrop-blur-3xl flex-col gap-8">
            <div className="text-center space-y-2">
              <p className="text-xl font-black text-blue-600 uppercase tracking-[0.4em] drop-shadow-sm">MÀN {currentLevelIdx + 1}</p>
              <h3 className="text-4xl font-black text-slate-800 uppercase tracking-tighter">{LEVELS[currentLevelIdx].name}</h3>
            </div>
            <motion.span key={countdown} initial={{ scale: 0.5, opacity: 0, rotate: -20 }} animate={{ scale: 1.2, opacity: 1, rotate: 0 }} className="text-[8rem] sm:text-[12rem] font-black text-blue-600 drop-shadow-2xl leading-none">{countdown > 0 ? countdown : "GO!"}</motion.span>
          </motion.div>
        )}

        {(gameState === "won" || gameState === "submitting" || gameState === "gameOver") && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 z-[130] flex items-center justify-center bg-white/40 backdrop-blur-2xl p-4 md:p-6">
            <div className="w-full max-w-[380px] md:max-w-md bg-white border border-slate-50 rounded-[36px] md:rounded-[56px] p-8 md:p-12 space-y-8 md:space-y-10 shadow-2xl relative overflow-hidden max-h-[90vh] overflow-y-auto custom-scrollbar">
              <div className="absolute top-0 left-0 w-full h-1.5 md:h-2 bg-gradient-to-r from-blue-500 via-indigo-500 to-blue-500" />

              <div className="text-center space-y-4">
                <div className={`w-20 h-20 md:w-24 md:h-24 ${gameState === 'gameOver' ? 'bg-red-50 text-red-500' : 'bg-amber-50 text-amber-500'} rounded-[28px] md:rounded-[36px] mx-auto flex items-center justify-center shadow-inner`}>
                  {gameState === 'gameOver' ? <ShieldCheck className="w-10 h-10 md:w-12 md:h-12" /> : <Medal className="w-10 h-10 md:w-12 md:h-12" />}
                </div>
                <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter">
                  {gameState === 'won' ? 'CHIẾN THẮNG!' : 'CHƯA HOÀN THÀNH'}
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-3 md:gap-4">
                <div className="bg-slate-50/70 p-4 md:p-6 rounded-[24px] md:rounded-[32px] text-center border border-slate-100 flex flex-col justify-center">
                  <p className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Tổng điểm</p>
                  <p className="text-3xl md:text-4xl font-black text-slate-900 tracking-tighter">{score}</p>
                </div>
                <div className="bg-blue-600 text-white p-4 md:p-6 rounded-[24px] md:rounded-[32px] text-center border border-blue-500 shadow-xl shadow-blue-100 flex flex-col justify-center">
                  <p className="text-[8px] md:text-[9px] font-black opacity-70 uppercase tracking-widest mb-1">Thứ hạng</p>
                  <p className="text-2xl md:text-3xl font-black tracking-tighter">{ranking ? `#${ranking.rank}` : "..."}</p>
                </div>
              </div>

              {ranking && (
                <div className={`p-4 rounded-2xl border text-center ${ranking.rank === 1 ? 'bg-amber-50 border-amber-200' : 'bg-slate-50 border-slate-100'}`}>
                  {ranking.rank === 1 ? (
                    <div className="space-y-1">
                      <p className="text-xs font-black text-amber-600 uppercase tracking-widest">🏆 CHIẾN THẦN ORCAX</p>
                      <p className="text-sm font-bold text-slate-800">Chúc mừng! Bạn đang thống trị Bảng Xếp Hạng với vị trí số 1!</p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <p className="text-xs font-black text-blue-600 uppercase tracking-widest">Hạng {ranking.rank}</p>
                      <p className="text-sm font-bold text-slate-700 leading-relaxed">
                        Cần thêm <span className="text-blue-600">{(ranking.diff + 100).toLocaleString()}</span> điểm nữa để chiếm lĩnh <span className="font-black">VỊ TRÍ TOP 1</span>!
                      </p>
                    </div>
                  )}
                </div>
              )}

              {gameState === 'won' && (
                <div className="pb-2">
                   <ReflexRecordCanvas 
                      name={playerInfo.name} 
                      phone={playerInfo.phone} 
                      score={score} 
                      rank={getCertificate().title} 
                   />
                </div>
              )}

              {gameState === 'gameOver' && (
                <div className="p-5 rounded-2xl bg-indigo-50 border border-indigo-100 space-y-3">
                  <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">💡 Kiến thức hữu ích</p>
                  <p className="text-xs font-bold text-slate-700 leading-relaxed">Đừng buồn! Hãy trang bị thêm kiến thức dinh dưỡng để bảo vệ đôi mắt khỏe mạnh mỗi ngày.</p>
                  <Link 
                    href="/tin-tuc/cam-nang-dinh-duong-sau-mo-mat-kieng-an-gi-va-nen-an-gi-de-phuc-hoi-1010"
                    className="flex items-center justify-between gap-2 px-4 py-3 bg-white hover:bg-indigo-600 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest text-indigo-600 transition-all border border-indigo-200 shadow-sm"
                  >
                    Xem Cẩm nang dinh dưỡng <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}


              <div className="flex flex-col sm:flex-row gap-3 md:gap-4 pt-2">
                <button onClick={resetGame} className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-black py-4 md:py-5 rounded-[18px] md:rounded-[22px] uppercase text-[9px] md:text-[10px] tracking-widest transition-all flex items-center justify-center gap-2 border border-blue-100">
                  <RotateCcw className="w-3.5 h-3.5 md:w-4 md:h-4" /> CHƠI LẠI
                </button>
                <button
                  onClick={handleExit}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-black py-4 md:py-5 rounded-[18px] md:rounded-[22px] text-center uppercase text-[9px] md:text-[10px] tracking-widest transition-all flex items-center justify-center gap-2 shadow-xl shadow-blue-200"
                >
                  <ArrowLeft className="w-3.5 h-3.5 md:w-4 md:h-4" /> THOÁT RA
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EyeFoodGame;
