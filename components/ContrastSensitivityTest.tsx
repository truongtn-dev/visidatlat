"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Brain, Target, ShieldCheck, Activity, Info, ChevronRight, ChevronUp, CheckCircle2, Download
} from "lucide-react";
import { sendToGoogleSheets } from "@/lib/webhook";

// --- CONSTANTS ---
const CONTRAST_LEVELS = [
  { label: "100%", opacity: 1.0, score: 1 },
  { label: "50%", opacity: 0.5, score: 2 },
  { label: "25%", opacity: 0.25, score: 4 },
  { label: "10%", opacity: 0.1, score: 6 },
  { label: "5%", opacity: 0.05, score: 8 },
  { label: "2%", opacity: 0.02, score: 9 },
  { label: "0.5%", opacity: 0.005, score: 10 },
];

const ORIENTATIONS = ["horizontal", "vertical", "diagonal-left", "diagonal-right"];

// --- SUB-COMPONENTS ---

const GaborPatch = ({ orientation, opacity }: { orientation: string, opacity: number }) => {
  // Use CSS repeating linear gradients to simulate a Gabor patch
  const getGradient = () => {
    const color = `rgba(30, 58, 138, ${opacity})`; // Deep clinical blue instead of black
    const size = "12px";
    if (orientation === "horizontal") return `repeating-linear-gradient(0deg, ${color}, ${color} 2px, transparent 2px, transparent ${size})`;
    if (orientation === "vertical") return `repeating-linear-gradient(90deg, ${color}, ${color} 2px, transparent 2px, transparent ${size})`;
    if (orientation === "diagonal-left") return `repeating-linear-gradient(45deg, ${color}, ${color} 2px, transparent 2px, transparent ${size})`;
    if (orientation === "diagonal-right") return `repeating-linear-gradient(-45deg, ${color}, ${color} 2px, transparent 2px, transparent ${size})`;
    return "";
  };

  return (
    <div className="relative w-48 h-48 md:w-64 md:h-64 rounded-full bg-white flex items-center justify-center overflow-hidden shadow-inner border border-slate-100">
      {/* The pattern */}
      <motion.div 
        key={orientation + opacity}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute inset-0"
        style={{ backgroundImage: getGradient() }}
      />
      
      {/* Gaussian Blur edge for realism (Gaussian envelope) */}
      <div className="absolute inset-0 border-[24px] border-white blur-md rounded-full pointer-events-none" />
      
      {/* Center crosshair for focus */}
      <div className="absolute w-1 h-1 bg-red-400 rounded-full opacity-20" />
    </div>
  );
};

// --- GENERATIVE SOUVENIR COMPONENT ---
const NeuralMapCanvas = ({ name, phone, score, contrastLabel }: { name: string, phone: string, score: number, contrastLabel: string }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set dimensions for High-Res export (4K-ish)
    const w = 2000;
    const h = 2000;
    canvas.width = w;
    canvas.height = h;

    // 1. Background - Deep Clinical Blue Gradient
    const gradient = ctx.createRadialGradient(w/2, h/2, 0, w/2, h/2, w);
    gradient.addColorStop(0, "#1e3a8a");
    gradient.addColorStop(1, "#0f172a");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    // 2. Hash seed from user data
    const seed = (name + phone).split("").reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    
    const random = (s: number) => {
      const x = Math.sin(s) * 10000;
      return x - Math.floor(x);
    };

    // 3. Draw Generative Neural Pathways
    ctx.globalCompositeOperation = "screen";
    const lineCount = 100 + (score * 10);
    for (let i = 0; i < lineCount; i++) {
      ctx.beginPath();
      ctx.strokeStyle = `rgba(59, 130, 246, ${0.1 + random(seed + i) * 0.3})`;
      ctx.lineWidth = 1 + random(seed - i) * 3;
      
      let x = w / 2;
      let y = h / 2;
      ctx.moveTo(x, y);

      for (let j = 0; j < 30; j++) {
        const ang = random(seed + i + j) * Math.PI * 2;
        const len = (w * 0.4) / 30 * (score / 5);
        x += Math.cos(ang) * len;
        y += Math.sin(ang) * len;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // 4. Draw Central Iris / Neural Core
    ctx.shadowBlur = 50;
    ctx.shadowColor = "#3b82f6";
    ctx.beginPath();
    ctx.arc(w/2, h/2, w * 0.15, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#3b82f6";
    ctx.stroke();

    // 5. REMOVED TEXT OVERLAYS - Pure Art Focus
    // (Removed all ctx.fillText calls to make the image a pure souvenir)
    
  }, [name, phone, score, contrastLabel]);

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `OrcaX_NeuralMap_${name.replace(/\s/g, "_")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative w-64 h-64 md:w-80 md:h-80 rounded-[40px] overflow-hidden shadow-2xl border-4 border-white">
        <canvas ref={canvasRef} className="w-full h-full" />
        <div className="absolute inset-x-0 bottom-4 flex justify-center">
           <div className="bg-black/50 backdrop-blur-md px-4 py-1.5 rounded-full text-[8px] font-black text-white uppercase tracking-widest">Digital Passport Preview</div>
        </div>
      </div>
      <button 
        onClick={download}
        className="flex items-center gap-3 px-8 py-4 bg-white border border-slate-100 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-slate-50 transition-all text-slate-800 shadow-sm"
      >
        <Download className="w-4 h-4 text-blue-600" /> Tải về Kỷ niệm Độc bản (4K)
      </button>
    </div>
  );
};


export default function ContrastSensitivityTest() {
  const [stage, setStage] = useState<"intro" | "setup" | "test" | "result">("intro");
  const [playerInfo, setPlayerInfo] = useState({ name: "", phone: "" });
  const [isPhoneValid, setIsPhoneValid] = useState(false);
  const [currentLevel, setCurrentLevel] = useState(0);
  const [orientation, setOrientation] = useState("vertical");
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);

  useEffect(() => {
    // Relaxed phone validation: at least 10 digits
    const digits = playerInfo.phone.replace(/\D/g, "");
    setIsPhoneValid(digits.length >= 10); // Relaxed validation
  }, [playerInfo.phone]);

  const startSetup = () => {
    if (!playerInfo.name || !isPhoneValid) return;
    setStage("setup");
  };

  const startTest = () => {
    setStage("test");
    generateChallenge();
  };

  const generateChallenge = () => {
    const nextIdx = Math.floor(Math.random() * ORIENTATIONS.length);
    setOrientation(ORIENTATIONS[nextIdx]);
  };

  const handleResponse = (selected: string) => {
    if (selected === orientation) {
      if (currentLevel < CONTRAST_LEVELS.length - 1) {
        setCurrentLevel(prev => prev + 1);
        setScore(CONTRAST_LEVELS[currentLevel + 1].score);
        generateChallenge();
      } else {
        finishTest(10);
      }
    } else {
      const newMistakes = mistakes + 1;
      setMistakes(newMistakes);
      if (newMistakes >= 2) {
        finishTest(CONTRAST_LEVELS[currentLevel].score);
      } else {
        generateChallenge();
      }
    }
  };

  const finishTest = (finalScore: number) => {
    setStage("result");
    sendToGoogleSheets({
      source: "minigame-score-contrast",
      name: playerInfo.name,
      phone: playerInfo.phone,
      score: finalScore,
      category: "do-nhay-tuong-phan",
      metadata: JSON.stringify({ level: CONTRAST_LEVELS[currentLevel].label })
    });
  };

  return (
    <div className="w-full max-w-4xl mx-auto min-h-[500px] sm:min-h-[700px] lg:min-h-[800px] bg-white rounded-[40px] sm:rounded-[50px] shadow-3xl border border-blue-50 overflow-hidden relative font-display touch-none text-slate-800">
      
      <AnimatePresence mode="wait">
        
        {/* --- STAGE: INTRO --- */}
        {stage === "intro" && (
          <motion.div key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center p-12 lg:p-20 text-center">
            <div className="w-24 h-24 bg-blue-600 rounded-[35px] flex items-center justify-center text-white shadow-3xl shadow-blue-100 mb-10">
               <Brain className="w-12 h-12" />
            </div>
            <h2 className="text-5xl font-black uppercase tracking-tighter mb-4 leading-none">AI Neural <br/> <span className="text-blue-600">Contrast Diagnostic</span></h2>
            <p className="text-slate-400 font-bold max-w-xl mx-auto mb-16 text-lg">Phân tích khả năng phân tách hình ảnh của võng mạc qua các dải tương phản cực thấp - Một chỉ số y khoa quan trọng hơn cả Snellen.</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16 w-full max-w-4xl text-left">
               {[
                 { icon: <Target />, title: "Pattern Recognition", desc: "Xác định các dải sóng Gabor mờ ảo trên nền trắng." },
                 { icon: <ShieldCheck />, title: "Medical Sensitivity", desc: "Phát hiện sớm các dấu hiệu về Glaucoma và mỏi mắt kỹ thuật số." },
                 { icon: <Activity />, title: "Neural Map", desc: "Xây dựng biểu đồ nhạy bén thần kinh thị giác cá nhân." }
               ].map((item, i) => (
                 <div key={i} className="bg-slate-50/50 p-8 rounded-[40px] border border-slate-100 group">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-blue-600 mb-6 shadow-sm group-hover:scale-110 transition-transform">
                      {item.icon}
                    </div>
                    <p className="text-sm font-black uppercase tracking-widest text-slate-800 mb-2">{item.title}</p>
                    <p className="text-xs font-bold text-slate-400 leading-relaxed">{item.desc}</p>
                 </div>
               ))}
            </div>

            <div className="w-full max-w-md space-y-4">
               <div className="flex gap-4">
                 <input type="text" placeholder="Họ và tên" className="flex-1 px-8 py-5 bg-slate-50 rounded-[28px] border-2 border-transparent focus:border-blue-600 outline-none font-black transition-all" value={playerInfo.name} onChange={e => setPlayerInfo({...playerInfo, name: e.target.value})} />
                 <div className="relative w-40">
                   <input 
                     type="tel" 
                     placeholder="SĐT" 
                     className={`w-full px-6 py-5 bg-slate-50 rounded-[28px] border-2 outline-none font-black transition-all ${playerInfo.phone ? (isPhoneValid ? 'border-emerald-200 focus:border-emerald-500' : 'border-red-100 focus:border-red-500') : 'border-transparent focus:border-blue-600'}`} 
                     value={playerInfo.phone} 
                     onChange={e => setPlayerInfo({...playerInfo, phone: e.target.value})} 
                   />
                   {playerInfo.phone && (
                     <span className={`absolute -top-6 right-2 text-[8px] font-black uppercase tracking-widest ${isPhoneValid ? 'text-emerald-500' : 'text-red-500'}`}>
                       {isPhoneValid ? 'Hợp lệ' : 'Sai định dạng'}
                     </span>
                   )}
                 </div>
               </div>
               <button 
                 disabled={!playerInfo.name || !isPhoneValid}
                 onClick={startSetup}
                 className="w-full py-6 bg-blue-600 hover:bg-blue-700 text-white rounded-[28px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-blue-500/20 transition-all active:scale-95 disabled:opacity-40"
               >
                 Bắt đầu Chẩn đoán
               </button>
            </div>
          </motion.div>
        )}

        {/* --- STAGE: SETUP (Instruction) --- */}
        {stage === "setup" && (
          <motion.div key="setup" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center p-12 lg:p-20 text-center h-full min-h-[700px]">
             <div className="max-w-xl w-full">
                <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-8 mx-auto">
                   <Info className="w-8 h-8" />
                </div>
                <h3 className="text-3xl font-black uppercase tracking-tighter mb-4 text-slate-800">Chuẩn bị <span className="text-blue-600">Phòng Lab</span></h3>
                <p className="text-slate-400 font-bold mb-12">Hãy ngồi thẳng, cách màn hình khoảng 40-50cm. Tập trung vào điểm trung tâm của hình tròn. Xác định hướng của các đường kẻ mờ.</p>
                
                <div className="grid grid-cols-2 gap-4 mb-12">
                   {[
                     { label: "Ngang", icon: <ChevronRight className="rotate-0" /> },
                     { label: "Dọc", icon: <ChevronUp className="rotate-0" /> },
                     { label: "Chéo Trái", icon: <ChevronRight className="-rotate-45" /> },
                     { label: "Chéo Phải", icon: <ChevronRight className="rotate-45" /> }
                   ].map((item, i) => (
                     <div key={i} className="bg-white border border-slate-100 p-6 rounded-[32px] flex items-center gap-4 shadow-sm">
                        <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">{item.icon}</div>
                        <p className="text-[10px] font-black uppercase tracking-widest">{item.label}</p>
                     </div>
                   ))}
                </div>

                <button onClick={startTest} className="px-16 py-6 bg-blue-600 text-white rounded-[30px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-blue-500/20 hover:bg-blue-700 transition-all active:scale-95 leading-none">Đã sẵn sàng</button>
             </div>
          </motion.div>
        )}

        {/* --- STAGE: TEST --- */}
        {stage === "test" && (
          <motion.div key="test" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center h-full min-h-[700px] p-12">
             <div className="w-full flex justify-between items-center mb-16">
                <div className="bg-slate-50 px-8 py-4 rounded-[28px] border border-slate-100">
                   <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Độ nhạy (Contrast)</p>
                   <p className="text-xl font-black text-blue-600">{CONTRAST_LEVELS[currentLevel].label}</p>
                </div>
                <div className="bg-blue-50 px-8 py-4 rounded-[28px] border border-blue-100 text-right">
                   <p className="text-[10px] font-black uppercase tracking-widest text-blue-400 mb-1">Mức sóng Thần kinh</p>
                   <p className="text-xl font-black text-blue-600">Level {currentLevel + 1}</p>
                </div>
             </div>

             <div className="flex-1 flex flex-col items-center justify-center py-10">
                <div className="text-center mb-12">
                   <h4 className="text-2xl font-black uppercase tracking-tighter text-slate-800 mb-1">Xác định hướng vân</h4>
                   <p className="text-slate-400 font-bold text-sm">Tập trung tối đa vào mảng Gabor dưới đây.</p>
                </div>

                <div className="relative">
                   <div className="absolute inset-[-40px] border border-dashed border-blue-100 rounded-full animate-spin-slow opacity-40" />
                   <GaborPatch orientation={orientation} opacity={CONTRAST_LEVELS[currentLevel].opacity} />
                </div>
             </div>

             <div className="w-full max-w-2xl mt-12">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                   {[
                     { id: "horizontal", label: "Ngang", icon: <ChevronRight /> },
                     { id: "vertical", label: "Dọc", icon: <ChevronUp /> },
                     { id: "diagonal-left", label: "Chéo Trái", icon: <ChevronRight className="-rotate-45" /> },
                     { id: "diagonal-right", label: "Chéo Phải", icon: <ChevronRight className="rotate-45" /> }
                   ].map((btn) => (
                     <button 
                       key={btn.id}
                       onClick={() => handleResponse(btn.id)}
                       className="group flex flex-col items-center gap-3 p-8 bg-white hover:bg-blue-600 border border-slate-100 rounded-[35px] transition-all active:scale-90 shadow-sm hover:shadow-2xl hover:shadow-blue-200 touch-manipulation"
                     >
                        <div className="w-12 h-12 bg-slate-50 group-hover:bg-white/20 rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-white transition-colors">
                           {btn.icon}
                        </div>
                        <span className="text-[10px] font-black uppercase group-hover:text-white transition-colors tracking-widest">{btn.label}</span>
                     </button>
                   ))}
                </div>
             </div>
          </motion.div>
        )}

        {/* --- STAGE: RESULT --- */}
        {stage === "result" && (
          <motion.div key="res" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center p-12 lg:p-20 text-center h-full min-h-[700px]">
             <div className="w-32 h-32 bg-emerald-50 rounded-[45px] flex items-center justify-center text-emerald-500 mb-10 shadow-3xl border border-emerald-100">
                <CheckCircle2 className="w-16 h-16" />
             </div>
             
             <h3 className="text-6xl font-black uppercase tracking-tighter mb-4 leading-none text-slate-800">Neural <br/> <span className="text-blue-600">Diagnostic Pass</span></h3>
             <p className="text-slate-400 font-bold max-w-md mx-auto mb-12 text-lg">Hệ thống đã hoàn tất bản đồ nhạy bén tương phản của bạn. Bạn có khả năng phân tách chi tiết rất tốt.</p>
             
             <div className="mb-16">
                <NeuralMapCanvas 
                  name={playerInfo.name} 
                  phone={playerInfo.phone} 
                  score={score} 
                  contrastLabel={CONTRAST_LEVELS[currentLevel].label} 
                />
             </div>
             
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-3xl mb-16">
                <div className="bg-slate-50 p-10 rounded-[50px] border border-slate-100 text-left shadow-sm">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Contrast Threshold</p>
                   <p className="text-5xl font-black text-blue-600">{CONTRAST_LEVELS[currentLevel].label}</p>
                   <p className="mt-4 text-xs font-bold text-slate-500 uppercase tracking-tight">Ngưỡng tương phản thấp nhất</p>
                </div>
                <div className="bg-blue-50 p-10 rounded-[50px] border border-blue-100 text-left shadow-sm">
                   <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-2">Neural Sharpness</p>
                   <p className="text-5xl font-black text-blue-600">{score}/10</p>
                   <p className="mt-4 text-xs font-bold text-blue-400 uppercase tracking-tight">Điểm nhạy cảm thần kinh</p>
                </div>
             </div>

             <div className="flex flex-col md:flex-row gap-6">
                <button onClick={() => window.location.reload()} className="px-16 py-6 bg-blue-600 text-white rounded-[32px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-blue-500/20 transition-all active:scale-95 leading-none hover:bg-blue-700">Chẩn đoán lại</button>
                <button onClick={() => window.location.href = "/minigame"} className="px-16 py-6 bg-white border-2 border-slate-100 text-slate-500 rounded-[32px] font-black uppercase tracking-[0.2em] transition-all leading-none focus:border-blue-600 hover:bg-slate-50">Về Hub</button>
             </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
