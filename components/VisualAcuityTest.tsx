"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";
import { 
  Sparkles, Monitor, Waves, Target, Droplets, Brain, MousePointer2, CheckCircle2, Download
} from "lucide-react";
import { sendToGoogleSheets } from "@/lib/webhook";

// --- COMPONENTS ---

const InteractiveIris = () => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  
  const springConfig = { damping: 20, stiffness: 100 };
  const eyeX = useSpring(mouseX, springConfig);
  const eyeY = useSpring(mouseY, springConfig);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const x = (clientX - window.innerWidth / 2) / 25;
      const y = (clientY - window.innerHeight / 2) / 25;
      mouseX.set(x);
      mouseY.set(y);
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <div className="relative w-64 h-64 md:w-80 md:h-80 flex items-center justify-center">
      {/* Sclera (White of the eye) */}
      <div className="absolute inset-0 bg-white rounded-full shadow-inner border border-slate-100 flex items-center justify-center overflow-hidden">
        {/* Veins / Texture */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,#3b82f6_0%,transparent_70%)]" />
        
        {/* Iris */}
        <motion.div 
          style={{ x: eyeX, y: eyeY }}
          className="relative w-48 h-48 md:w-60 md:h-60 rounded-full bg-[radial-gradient(circle_at_center,#1d4ed8_0%,#1e3a8a_40%,#0f172a_100%)] shadow-2xl border-4 border-white/20 flex items-center justify-center overflow-hidden"
        >
          {/* Iris Texture Patterns */}
          <div className="absolute inset-0 opacity-40 bg-[repeating-conic-gradient(from_0deg,#3b82f6_0deg_10deg,transparent_10deg_20deg)]" />
          <div className="absolute inset-0 opacity-30 bg-[repeating-conic-gradient(from_5deg,#60a5fa_0deg_15deg,transparent_15deg_30deg)]" />
          
          {/* Pupil */}
          <motion.div 
            animate={{ scale: [0.95, 1.05, 0.95] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="w-16 h-16 md:w-20 md:h-20 bg-slate-950 rounded-full shadow-[0_0_30px_rgba(0,0,0,0.8)] relative"
          >
             {/* Reflection */}
             <div className="absolute top-2 left-4 w-6 h-4 bg-white/30 rounded-full blur-[1px] rotate-45" />
          </motion.div>
        </motion.div>
      </div>
      
      {/* HUD Rings */}
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute inset-x-[-20%] inset-y-[-20%] border border-blue-500/10 rounded-full pointer-events-none"
      />
      <motion.div 
        animate={{ rotate: -360 }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        className="absolute inset-x-[-15%] inset-y-[-15%] border border-dashed border-blue-400/20 rounded-full pointer-events-none"
      />
    </div>
  );
};

// --- GENERATIVE VISION PASSPORT ---
const VisionPassportCanvas = ({ name, phone, moisture, neuralSync }: { name: string, phone: string, moisture: number, neuralSync: number }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 1200;
    const h = 1600;
    canvas.width = w;
    canvas.height = h;

    // 1. Background - Premium Medical Gradient
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#f8fafc");
    bg.addColorStop(1, "#f1f5f9");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // 2. Decorative Patterns
    ctx.strokeStyle = "rgba(59, 130, 246, 0.05)";
    ctx.lineWidth = 1;
    for (let i = 0; i < h; i += 40) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(w, i);
      ctx.stroke();
    }

    // 3. Central Eye Focus (Removed Headers)
    const eyeSize = 800;
    const eyeX = w/2;
    const eyeY = h/2;
    
    // Seed and Glow
    const seed = (name + phone).length;
    ctx.shadowBlur = 150;
    ctx.shadowColor = `rgba(59, 130, 246, ${neuralSync / 100})`;
    
    // Sclera
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, eyeSize/2, 0, Math.PI * 2);
    ctx.fillStyle = "white";
    ctx.fill();
    ctx.shadowBlur = 0;

    // Iris (Generative)
    const irisSize = eyeSize * 0.75;
    const irisGradient = ctx.createRadialGradient(eyeX, eyeY, 0, eyeX, eyeY, irisSize/2);
    irisGradient.addColorStop(0, "#2563eb");
    irisGradient.addColorStop(0.6, "#1d4ed8");
    irisGradient.addColorStop(1, "#1e3a8a");
    ctx.fillStyle = irisGradient;
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, irisSize/2, 0, Math.PI * 2);
    ctx.fill();

    // Iris Texture (Enhanced)
    ctx.globalAlpha = 0.4;
    for(let i=0; i<720; i+=1) {
      const angle = (i * Math.PI) / 360;
      const len = (irisSize/2) * (0.85 + Math.sin(i * seed * 0.1) * 0.15);
      ctx.beginPath();
      ctx.strokeStyle = i % 2 === 0 ? "white" : "#60a5fa";
      ctx.lineWidth = 1;
      ctx.moveTo(eyeX, eyeY);
      ctx.lineTo(eyeX + Math.cos(angle) * len, eyeY + Math.sin(angle) * len);
      ctx.stroke();
    }
    ctx.globalAlpha = 1.0;

    // Pupil
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, irisSize * 0.28, 0, Math.PI * 2);
    ctx.fillStyle = "#020617";
    ctx.fill();

    // Reflection
    ctx.beginPath();
    ctx.arc(eyeX - irisSize*0.1, eyeY - irisSize*0.1, 20, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
    ctx.fill();

    // 4. REMOVED DATA SECTION & STAMPS
    
  }, [name, phone, moisture, neuralSync]);

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `OrcaX_Vision_Passport_${name.replace(/\s/g, "_")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative w-64 h-[340px] md:w-72 md:h-[384px] bg-white rounded-[40px] overflow-hidden shadow-2xl border-4 border-white">
        <canvas ref={canvasRef} className="w-full h-full" />
      </div>
      <button 
        onClick={download}
        className="flex items-center gap-3 px-8 py-4 bg-white border border-slate-100 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-slate-50 transition-all text-slate-800 shadow-sm"
      >
        <Download className="w-4 h-4 text-emerald-500" /> Tải Hộ chiếu Thị giác (Digital ID)
      </button>
    </div>
  );
};

export default function VisualAcuityTest() {
  const [stage, setStage] = useState<"onboarding" | "calibration" | "therapyTransition" | "therapy" | "success">("onboarding");
  const [playerInfo, setPlayerInfo] = useState({ name: "", phone: "" });
  const [isPhoneValid, setIsPhoneValid] = useState(false);
  const [moisture, setMoisture] = useState(35);
  const [neuralSync, setNeuralSync] = useState(0);
  const [loading, setLoading] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [calibrationProgress, setCalibrationProgress] = useState(0);
  const [aiLog, setAiLog] = useState("Initializing Vision Lab...");

  useEffect(() => {
    const digits = playerInfo.phone.replace(/\D/g, "");
    setIsPhoneValid(digits.length >= 10 && digits.length <= 11);
  }, [playerInfo.phone]);

  // Logic: Calibration
  const startCalibration = async () => {
    if (!playerInfo.name || !isPhoneValid) return;
    setLoading(true);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
      setStream(mediaStream);
      setLoading(false);
      setStage("calibration");
      runAiSimulation();
    } catch (err) {
      console.error(err);
      alert("Cần quyền Camera để đo đạc thông số mắt.");
      setLoading(false);
    }
  };

  useEffect(() => {
    if (stream && videoRef.current && stage === "calibration") {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(console.error);
    }
  }, [stream, stage]);

  useEffect(() => {
    return () => stream?.getTracks().forEach(track => track.stop());
  }, [stream]);

  const runAiSimulation = () => {
    const logs = [
      "Quét bề mặt giác mạc...",
      "Phát hiện độ ẩm tự nhiên: 35%",
      "Bản đồ hóa mống mắt chuẩn xác...",
      "Định vị điểm hội tụ ánh sáng..."
    ];
    let i = 0;
    const interval = setInterval(() => {
      if (i < logs.length) {
        setAiLog(logs[i]);
        setCalibrationProgress(prev => prev + 25);
        i++;
      } else {
        clearInterval(interval);
        setAiLog("Xác thực hoàn tất. Sẵn sàng trị liệu.");
      }
    }, 1200);
  };

  const startTherapy = () => {
    setStage("therapy");
  };

  const addMoisture = () => {
    if (moisture < 100) setMoisture(prev => Math.min(100, prev + 15));
  };

  const handleSync = () => {
    if (neuralSync < 100) setNeuralSync(prev => Math.min(100, prev + 20));
  };

  useEffect(() => {
    if (moisture >= 90 && neuralSync >= 90 && stage === "therapy") {
      setTimeout(() => finishTest(), 1000);
    }
  }, [moisture, neuralSync, stage]);

  const finishTest = () => {
    setStage("success");
    sendToGoogleSheets({
      source: "minigame-score-vision",
      name: playerInfo.name,
      phone: playerInfo.phone,
      score: 100,
      category: "thi-giac-ai-wellness",
      metadata: JSON.stringify({ hydration: moisture, sync: neuralSync })
    });
  };

  return (
    <div className="w-full max-w-5xl mx-auto min-h-[700px] lg:min-h-[850px] bg-white rounded-[50px] shadow-4xl border border-blue-50 overflow-hidden relative font-display text-slate-900 touch-none">
      
      <AnimatePresence mode="wait">
        
        {/* --- STAGE: ONBOARDING --- */}
        {stage === "onboarding" && (
          <motion.div key="on" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center p-12 lg:p-20 text-center h-full">
            <div className="mb-10 relative">
               <motion.div animate={{ rotate: 360 }} transition={{ duration: 15, repeat: Infinity, ease: "linear" }} className="absolute inset-[-20%] border-2 border-dashed border-blue-100 rounded-full" />
               <div className="w-24 h-24 bg-blue-600 rounded-[35px] flex items-center justify-center text-white shadow-3xl shadow-blue-200 relative z-10">
                 <Sparkles className="w-12 h-12" />
               </div>
            </div>

            <h2 className="text-5xl font-black uppercase tracking-tighter mb-4 leading-none">AI <span className="text-blue-600">Vision Lab</span></h2>
            <p className="text-slate-400 font-bold max-w-lg mx-auto mb-12 text-lg">Trải nghiệm tương tác sâu sắc với đôi mắt qua công nghệ Phân tích Sinh trắc học & Trị liệu Ánh sáng.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16 w-full max-w-4xl text-left">
               {[
                 { icon: <Monitor />, title: "Quét Sinh Học", desc: "Xác định bản đồ mống mắt và độ ẩm bề mặt giác mạc." },
                 { icon: <Waves />, title: "Cân Bằng Độ Chế", desc: "Tương tác trực tiếp để kích hoạt tuyến lệ tự nhiên." },
                 { icon: <Target />, title: "Hội Tụ Thần Kinh", desc: "Tối ưu hóa khả năng tập trung qua bài tập ánh sáng." }
               ].map((item, i) => (
                 <div key={i} className="bg-slate-50/50 p-8 rounded-[40px] border border-slate-100 hover:border-blue-200 transition-all group">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-blue-600 mb-6 shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">
                      {item.icon}
                    </div>
                    <p className="text-sm font-black uppercase tracking-widest text-slate-900 mb-2">{item.title}</p>
                    <p className="text-xs font-bold text-slate-400 leading-relaxed">{item.desc}</p>
                 </div>
               ))}
            </div>

            <div className="w-full max-w-md space-y-4">
               <div className="flex gap-4">
                 <input type="text" placeholder="Họ và tên" className="flex-1 px-8 py-5 bg-slate-50 rounded-[24px] border-2 border-transparent focus:border-blue-600 outline-none font-black text-lg transition-all" value={playerInfo.name} onChange={e => setPlayerInfo({...playerInfo, name: e.target.value})} />
                 <div className="relative w-40">
                   <input 
                     type="tel" 
                     placeholder="SĐT" 
                     className={`w-full px-6 py-5 bg-slate-50 rounded-[24px] border-2 outline-none font-black text-lg transition-all ${playerInfo.phone ? (isPhoneValid ? 'border-emerald-200 focus:border-emerald-500' : 'border-red-100 focus:border-red-500') : 'border-transparent focus:border-blue-600'}`} 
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
                 disabled={!playerInfo.name || !isPhoneValid || loading}
                 onClick={startCalibration}
                 className="w-full py-6 bg-blue-600 hover:bg-blue-700 text-white rounded-[24px] font-black uppercase tracking-widest shadow-3xl shadow-blue-100 transition-all active:scale-95 disabled:opacity-40"
               >
                 {loading ? "Đang kết nối hệ thống..." : "Khởi động Lab Trải nghiệm"}
               </button>
            </div>
          </motion.div>
        )}

        {/* --- STAGE: CALIBRATION --- */}
        {stage === "calibration" && (
          <motion.div key="cal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center p-12 text-center h-full relative min-h-[700px]">
             <div className="max-w-2xl w-full flex flex-col items-center">
                <div className="w-full aspect-video bg-slate-950 rounded-[50px] overflow-hidden border-8 border-white shadow-4xl relative mb-12">
                   <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover opacity-60 grayscale scale-105" />
                   
                   {/* Scanning HUD */}
                   <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <div className="w-64 h-64 border-2 border-blue-500/30 rounded-full animate-spin-slow flex items-center justify-center">
                         <div className="w-56 h-56 border-2 border-dashed border-blue-500/20 rounded-full animate-pulse" />
                      </div>
                      
                      <div className="absolute top-10 left-10 flex flex-col items-start gap-2">
                         <div className="bg-blue-600 text-white px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest">Biometric Scan Active</div>
                         <motion.div 
                           animate={{ opacity: [0.4, 1, 0.4] }}
                           transition={{ duration: 1.5, repeat: Infinity }}
                           className="flex items-center gap-2"
                         >
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,1)]" />
                            <span className="text-white text-[9px] font-mono uppercase">Tracking Real-time Data</span>
                         </motion.div>
                      </div>

                      <div className="absolute bottom-10 inset-x-10">
                         <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden mb-3">
                            <motion.div initial={{ width: 0 }} animate={{ width: `${calibrationProgress}%` }} className="h-full bg-blue-500 shadow-[0_0_20px_rgba(59,130,246,1)]" />
                         </div>
                         <p className="text-white text-[11px] font-black uppercase tracking-[0.3em] font-mono">{aiLog}</p>
                      </div>
                   </div>
                </div>

                <h3 className="text-3xl font-black uppercase tracking-tighter mb-4">Nhận diện <span className="text-blue-600">Trạng thái Nhãn cầu</span></h3>
                <p className="text-slate-400 font-bold max-w-sm mb-12">Hệ thống đang đo đạc dữ liệu thực tế từ đôi mắt của bạn.</p>
                
                <button 
                  disabled={calibrationProgress < 100}
                  onClick={startTherapy} 
                  className="px-16 py-6 bg-blue-600 text-white rounded-[30px] font-black uppercase tracking-widest shadow-2xl transition-all active:scale-95 disabled:opacity-40 hover:bg-blue-700 hover:shadow-blue-200"
                >
                  {calibrationProgress < 100 ? "Phân tích..." : "Tiến vào Trị liệu"}
                </button>
             </div>
          </motion.div>
        )}

        {/* --- STAGE: THERAPY (DEEP INTERACTION) --- */}
        {stage === "therapy" && (
          <motion.div key="ther" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col lg:flex-row h-full min-h-[700px] p-8 lg:p-12 gap-12">
             
             {/* Left: Interaction Controls */}
             <div className="flex-1 flex flex-col justify-center space-y-8 z-10">
                <div className="space-y-2">
                   <h4 className="text-4xl font-black tracking-tighter uppercase leading-tight">Vision <br/> <span className="text-blue-600">Equilibrium</span></h4>
                   <p className="text-slate-400 font-bold text-sm">Tương tác trực tiếp để cân bằng lại thị giác của bạn.</p>
                </div>

                <div className="space-y-6">
                   {/* Moisture Card */}
                   <div className="bg-blue-50/50 p-8 rounded-[40px] border border-blue-100/50 relative overflow-hidden">
                      <div className="flex justify-between items-center mb-6">
                         <div className="flex items-center gap-3">
                            <Droplets className="w-6 h-6 text-blue-600" />
                            <p className="font-black text-slate-900 uppercase tracking-tight">Độ ẩm giác mạc</p>
                         </div>
                         <p className="font-black text-blue-600 text-2xl">{moisture}%</p>
                      </div>
                      <div className="w-full h-3 bg-white rounded-full overflow-hidden mb-6 border border-blue-100">
                         <motion.div animate={{ width: `${moisture}%` }} className="h-full bg-gradient-to-r from-blue-400 to-blue-600 shadow-lg" />
                      </div>
                      <button 
                        onClick={addMoisture}
                        className="w-full py-4 bg-white text-blue-600 rounded-2xl font-black uppercase tracking-widest text-xs border border-blue-200 hover:bg-blue-600 hover:text-white transition-all shadow-sm active:scale-95"
                      >
                        Kích hoạt bù ẩm
                      </button>
                   </div>

                   {/* Neural Sync Card */}
                   <div className="bg-indigo-50/50 p-8 rounded-[40px] border border-indigo-100/50 relative overflow-hidden">
                      <div className="flex justify-between items-center mb-6">
                         <div className="flex items-center gap-3">
                            <Brain className="w-6 h-6 text-indigo-600" />
                            <p className="font-black text-slate-900 uppercase tracking-tight">Đồng bộ hội tụ</p>
                         </div>
                         <p className="font-black text-indigo-600 text-2xl">{neuralSync}%</p>
                      </div>
                      <div className="w-full h-3 bg-white rounded-full overflow-hidden mb-6 border border-indigo-100">
                         <motion.div animate={{ width: `${neuralSync}%` }} className="h-full bg-gradient-to-r from-indigo-400 to-indigo-600 shadow-lg" />
                      </div>
                      <button 
                        onClick={handleSync}
                        className="w-full py-4 bg-white text-indigo-600 rounded-2xl font-black uppercase tracking-widest text-xs border border-indigo-200 hover:bg-indigo-600 hover:text-white transition-all shadow-sm active:scale-95"
                      >
                        Căn chỉnh điểm vàng
                      </button>
                   </div>
                </div>
             </div>

             {/* Right: The Interactive Digital Eye */}
             <div className="flex-[1.5] flex flex-col items-center justify-center relative bg-slate-50/30 rounded-[60px] border border-slate-100 shadow-inner p-12">
                <div className="absolute top-10 flex items-center gap-2 px-6 py-2 bg-white rounded-full border border-slate-100 shadow-sm">
                   <MousePointer2 className="w-4 h-4 text-blue-600" />
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Di chuột để mống mắt đuổi theo</p>
                </div>
                
                <InteractiveIris />

                <div className="absolute bottom-10 flex flex-col items-center">
                   <div className="flex gap-2 mb-4">
                      {[1,2,3,4,5].map(i => (
                        <motion.div 
                          key={i}
                          animate={{ opacity: [0.3, 1, 0.3], scale: [1, 1.2, 1] }} 
                          transition={{ duration: 2, delay: i * 0.4, repeat: Infinity }}
                          className="w-2 h-2 rounded-full bg-blue-600" 
                        />
                      ))}
                   </div>
                   <p className="text-blue-600 font-black text-xs uppercase tracking-[0.2em] animate-pulse">Neural Feedback Active</p>
                </div>
             </div>

          </motion.div>
        )}

        {/* --- STAGE: SUCCESS --- */}
        {stage === "success" && (
          <motion.div key="suc" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center p-12 lg:p-20 text-center h-full min-h-[700px]">
             <div className="w-32 h-32 bg-emerald-50 rounded-[45px] flex items-center justify-center text-emerald-500 mb-10 shadow-3xl border border-emerald-100 relative">
                <CheckCircle2 className="w-16 h-16" />
                <div className="absolute -top-4 -right-4 bg-blue-600 px-6 py-2 rounded-2xl text-white font-black text-sm shadow-xl">SUCCESS</div>
             </div>
             
             <h3 className="text-6xl font-black uppercase tracking-tighter mb-6 leading-none text-slate-900">Trị liệu <br/> <span className="text-blue-600">Thành công</span></h3>
             <p className="text-slate-400 font-bold max-w-sm mx-auto mb-12 text-xl">Hệ thống AI ghi nhận trạng thái thị lực của <span className="text-slate-900 underline">{playerInfo.name}</span> đã đạt ngưỡng cân bằng tối ưu.</p>
             
             <div className="mb-16">
                <VisionPassportCanvas 
                  name={playerInfo.name} 
                  phone={playerInfo.phone} 
                  moisture={moisture} 
                  neuralSync={neuralSync} 
                />
             </div>
             
             
             <div className="bg-slate-50 p-10 rounded-[50px] border border-slate-100 w-full max-w-lg mb-12 grid grid-cols-2 gap-8 shadow-sm">
                <div className="text-left border-r border-slate-100 pr-8">
                   <p className="text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Độ ẩm cuối</p>
                   <p className="text-4xl font-black text-blue-600">{moisture}%</p>
                </div>
                <div className="text-left pl-8">
                   <p className="text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Độ hội tụ</p>
                   <p className="text-4xl font-black text-indigo-600">{neuralSync}%</p>
                </div>
             </div>

             <div className="flex flex-col md:flex-row gap-6">
                <button onClick={() => window.location.reload()} className="px-16 py-6 bg-blue-600 text-white rounded-[30px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-3xl shadow-blue-100 active:scale-95 leading-none">Chăm sóc lại</button>
                <button onClick={() => window.location.href = "/minigame"} className="px-16 py-6 bg-white border-2 border-slate-100 text-slate-500 rounded-[30px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all leading-none focus:border-blue-600">Về Hub</button>
             </div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}


