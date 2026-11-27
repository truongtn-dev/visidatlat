"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Camera, Zap, Activity, ShieldCheck, 
  CheckCircle2, 
  Eye, Droplets, Cpu
} from "lucide-react";
import { sendToGoogleSheets } from "@/lib/webhook";
import { FaceLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";

export default function BlinkChallengeGame() {
  const [stage, setStage] = useState<"onboarding" | "permission" | "measuring" | "challenge" | "success">("onboarding");
  const [moisture, setMoisture] = useState(45);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [playerInfo, setPlayerInfo] = useState({ name: "", phone: "" });
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const [feedback, setFeedback] = useState("Sẵn sàng quét...");
  const [isPhoneValid, setIsPhoneValid] = useState(false);
  const [faceLandmarker, setFaceLandmarker] = useState<FaceLandmarker | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>();
  const lastBlinkTime = useRef<number>(0);

  useEffect(() => {
    // Relaxed phone validation: at least 10 digits
    const digits = playerInfo.phone.replace(/\D/g, "");
    setIsPhoneValid(digits.length >= 10 && digits.length <= 11);
  }, [playerInfo.phone]);

  // Load AI Model
  useEffect(() => {
    const initAI = async () => {
      try {
        const filesetResolver = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
        );
        const landmarker = await FaceLandmarker.createFromOptions(filesetResolver, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
            delegate: "GPU"
          },
          outputFaceBlendshapes: true,
          runningMode: "VIDEO",
          numFaces: 1
        });
        setFaceLandmarker(landmarker);
        console.log("AI Vision Model Loaded");
      } catch (err) {
        console.error("AI Model failed to load:", err);
      }
    };
    initAI();
  }, []);

  // Attachment Logic
  useEffect(() => {
    if (stream && videoRef.current && (stage === "measuring" || stage === "challenge")) {
      videoRef.current.srcObject = stream;
      videoRef.current.onloadedmetadata = () => {
        videoRef.current?.play().catch(e => console.error("Autoplay failed:", e));
      };
    }
  }, [stream, stage]);

  // Start Camera
  const startCamera = async () => {
    try {
      if (!faceLandmarker) {
        alert("Đang khởi tạo AI... Vui lòng đợi vài giây.");
        return;
      }
      const userStream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: "user",
          width: { min: 640, ideal: 1280 },
          height: { min: 480, ideal: 720 }
        } 
      });
      
      setStream(userStream);
      setCameraActive(true);
      setStage("measuring");
      
      setTimeout(() => {
        setFeedback("AI Vision đã sẵn sàng!");
        setTimeout(() => {
          setFeedback("Đang theo dõi giác mạc...");
          setStage("challenge");
        }, 2000);
      }, 1500);
    } catch (err) {
      console.error("Camera access error:", err);
      alert("Lỗi kết nối Camera: " + (err instanceof Error ? err.message : "Vui lòng kiểm tra quyền truy cập."));
    }
  };

  // AI Detection Loop
  useEffect(() => {
    if (stage !== "challenge" || !faceLandmarker || !videoRef.current) return;

    const detect = () => {
      if (videoRef.current && videoRef.current.readyState >= 2) {
        const results = faceLandmarker.detectForVideo(videoRef.current, performance.now());
        
        const ctx = canvasRef.current?.getContext("2d");
        if (ctx && canvasRef.current) {
          ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
          
          if (results.faceLandmarks && results.faceLandmarks.length > 0) {
            const landmarks = results.faceLandmarks[0];
            const eyeLandmarks = [33, 160, 158, 133, 153, 144, 362, 385, 387, 263, 373, 380];
            ctx.fillStyle = "#3b82f6";
            eyeLandmarks.forEach(idx => {
              const pt = landmarks[idx];
              ctx.beginPath();
              ctx.arc(pt.x * canvasRef.current!.width, pt.y * canvasRef.current!.height, 2, 0, Math.PI * 2);
              ctx.fill();
            });

            if (results.faceBlendshapes && results.faceBlendshapes.length > 0) {
              const shapes = results.faceBlendshapes[0].categories;
              const eyeBlinkLeft = shapes.find(s => s.categoryName === "eyeBlinkLeft")?.score || 0;
              const eyeBlinkRight = shapes.find(s => s.categoryName === "eyeBlinkRight")?.score || 0;
              
              if (eyeBlinkLeft > 0.6 && eyeBlinkRight > 0.6) {
                const now = Date.now();
                if (now - lastBlinkTime.current > 300) {
                  handleBlinkAction();
                  lastBlinkTime.current = now;
                }
              }
            }
          }
        }
      }
      requestRef.current = requestAnimationFrame(detect);
    };

    requestRef.current = requestAnimationFrame(detect);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [stage, faceLandmarker]);

  // Cleanup stream
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  // Game Logic
  useEffect(() => {
    let timer: any;
    if (stage === "challenge" && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (timeLeft === 0 && stage === "challenge") {
      finishGame();
    }
    return () => { if (timer) clearInterval(timer); };
  }, [stage, timeLeft]);

  const handleBlinkAction = () => {
    if (stage !== "challenge") return;
    setIsBlinking(true);
    const isPulseTime = Date.now() % 3000 < 800;
    if (isPulseTime) {
      setScore(s => s + 150);
      setMoisture(m => Math.min(100, m + 5));
      setFeedback("Phục hồi độ ẩm tốt!");
    } else {
      setScore(s => s + 50);
      setMoisture(m => Math.min(100, m + 2));
      setFeedback("Chớp mắt duy trì...");
    }
    setTimeout(() => setIsBlinking(false), 300);
  };

  const finishGame = () => {
    setStage("success");
    sendToGoogleSheets({
      source: "minigame-score-blink",
      name: playerInfo.name,
      phone: playerInfo.phone,
      score: Math.min(100, moisture),
      category: "thu-thach-chop-mat",
      metadata: JSON.stringify({ rawScore: score, moistureStatus: moisture > 90 ? "Hoàn hảo" : "Tốt" })
    });
  };

  const getAIRank = () => {
    if (score < 500) return { title: "Beginner", color: "text-slate-400" };
    if (score < 1500) return { title: "Specialist", color: "text-blue-500" };
    if (score < 3000) return { title: "Expert", color: "text-emerald-500" };
    return { title: "Master", color: "text-amber-500" };
  };

  return (
    <div className="w-full max-w-4xl mx-auto min-h-[500px] sm:min-h-[600px] lg:min-h-[700px] bg-white rounded-[40px] sm:rounded-[50px] shadow-3xl border border-blue-50 overflow-hidden relative font-display touch-none">
      <div className="absolute top-0 left-0 w-full h-2 bg-slate-100" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(37,99,235,0.02)_0%,transparent_70%)] pointer-events-none" />

      <AnimatePresence mode="wait">
        {stage === "onboarding" && (
          <motion.div key="on" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-col items-center p-8 md:p-12 text-center h-full min-h-[650px]">
            <div className="w-20 h-20 bg-blue-600 rounded-[30px] flex items-center justify-center text-white mb-8 shadow-2xl shadow-blue-100 animate-pulse">
              <Cpu className="w-10 h-10" />
            </div>
            <div className="max-w-xl">
              <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter mb-4 text-slate-900 leading-none">AI <span className="text-blue-600">Blink Monitor</span></h2>
              <p className="text-slate-400 font-bold mb-8 text-base px-4">Công nghệ AI Vision chẩn đoán thói quen chớp mắt và phục hồi độ ẩm giác mạc.</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10 text-left">
                 {[
                   { icon: <Camera className="w-5 h-5" />, title: "Bước 1", desc: "Cấp quyền truy cập Camera AI." },
                   { icon: <Zap className="w-5 h-5" />, title: "Bước 2", desc: "Theo dõi nhịp xung (Pulse) của AI." },
                   { icon: <Droplets className="w-5 h-5" />, title: "Bước 3", desc: "Chớp mắt (hoặc Chạm) khi AI phát tín hiệu." }
                 ].map((item, i) => (
                   <div key={i} className="bg-slate-50 p-5 rounded-[24px] border border-slate-100">
                      <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-blue-600 shadow-sm mb-3">
                         {item.icon}
                      </div>
                      <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">{item.title}</p>
                      <p className="text-[11px] font-bold text-slate-500 leading-snug">{item.desc}</p>
                   </div>
                 ))}
              </div>
            </div>
            <div className="w-full max-w-sm space-y-4">
               <div className="flex gap-3">
                  <input type="text" placeholder="Họ và tên" className="w-full px-6 py-4 bg-slate-50 rounded-[20px] border-2 border-transparent focus:border-blue-600 outline-none font-bold text-sm transition-all" value={playerInfo.name} onChange={e => setPlayerInfo({...playerInfo, name: e.target.value})} />
                  <div className="relative w-32">
                    <input 
                      type="tel" 
                      placeholder="SĐT" 
                      className={`w-full px-6 py-4 bg-slate-50 rounded-[20px] border-2 outline-none font-bold text-sm transition-all ${playerInfo.phone ? (isPhoneValid ? 'border-emerald-200 focus:border-emerald-500' : 'border-red-100 focus:border-red-500') : 'border-transparent focus:border-blue-600'}`} 
                      value={playerInfo.phone} 
                      onChange={e => setPlayerInfo({...playerInfo, phone: e.target.value})} 
                    />
                    {playerInfo.phone && (
                      <span className={`absolute -top-4 right-1 text-[7px] font-black uppercase tracking-widest ${isPhoneValid ? 'text-emerald-500' : 'text-red-500'}`}>
                        {isPhoneValid ? 'Hợp lệ' : 'Sai'}
                      </span>
                    )}
                  </div>
               </div>
               <button 
                 disabled={!playerInfo.name || !isPhoneValid}
                 onClick={() => setStage("permission")}
                 className="w-full py-5 bg-blue-600 hover:bg-blue-700 text-white rounded-[24px] font-black uppercase tracking-widest shadow-2xl shadow-blue-200 transition-all active:scale-95 disabled:opacity-40"
               >
                 Bắt đầu Trải nghiệm AI
               </button>
            </div>
          </motion.div>
        )}

        {stage === "permission" && (
          <motion.div key="perm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center p-12 text-center h-full min-h-[600px]">
             <div className="w-64 h-64 rounded-full border-4 border-dashed border-blue-200 flex items-center justify-center mb-8 relative">
                <Camera className="w-20 h-20 text-blue-600" />
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 10, repeat: Infinity, ease: "linear" }} className="absolute inset-0 border-4 border-t-blue-600 border-transparent rounded-full" />
             </div>
             <h3 className="text-2xl font-black text-slate-900 mb-4">Cấp quyền Truy cập</h3>
             <p className="text-slate-400 font-bold max-w-sm mb-10">Hệ thống cần Camera để phân tích chuyển động mắt của bạn cục bộ bằng AI Vision.</p>
             <button onClick={startCamera} className="px-12 py-5 bg-blue-600 text-white rounded-[24px] font-black uppercase tracking-widest shadow-xl">Kích hoạt ngay</button>
          </motion.div>
        )}

        {(stage === "measuring" || stage === "challenge") && (
          <motion.div key="game" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col h-full min-h-[600px] relative">
            <div className="absolute inset-0 z-0" onClick={handleBlinkAction} onTouchStart={(e) => { e.preventDefault(); handleBlinkAction(); }}>
               <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover grayscale opacity-60" />
               <canvas ref={canvasRef} className="absolute inset-0 w-full h-full object-cover pointer-events-none z-10" width={1280} height={720} />
               <div className="absolute inset-0 bg-blue-900/5 mix-blend-overlay" />
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 md:w-80 md:h-80 border border-blue-400/30 rounded-full">
                  <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity }} className="absolute inset-0 border-2 border-blue-500/50 rounded-full" />
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-blue-600 text-[10px] font-black text-white px-3 py-1 rounded-full uppercase tracking-widest shadow-lg shadow-blue-200">
                    {stage === "challenge" ? "AI Active Analysis" : "Calibrating..."}
                  </div>
               </div>
               {stage === "challenge" && (
                 <div className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full border border-white/30 text-[9px] font-black text-white uppercase tracking-widest animate-bounce">
                   Mẹo: Có thể Chạm vào màn hình để chớp mắt
                 </div>
               )}
            </div>

            <div className="relative z-10 flex flex-col h-full p-10 justify-between">
               <div className="flex justify-between items-start">
                  <div className="space-y-4">
                     <div className="bg-white/90 backdrop-blur-md px-6 py-4 rounded-3xl border border-blue-100 text-slate-900 shadow-xl">
                        <div className="flex items-center gap-3 mb-2">
                           <Activity className="w-4 h-4 text-blue-600" />
                           <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 leading-none">Cornea Moisture</p>
                        </div>
                        <div className="flex items-end gap-2">
                           <p className="text-3xl font-black leading-none text-blue-600">{moisture}%</p>
                           <p className={`text-[10px] font-bold ${moisture < 50 ? 'text-rose-500' : 'text-emerald-500'}`}>
                             {moisture < 50 ? 'Critical' : 'Healthy'}
                           </p>
                        </div>
                        <div className="w-32 h-1.5 bg-slate-100 rounded-full mt-4 overflow-hidden">
                           <motion.div animate={{ width: `${moisture}%` }} className={`h-full ${moisture < 50 ? 'bg-rose-500' : 'bg-emerald-500'} transition-all`} />
                        </div>
                     </div>
                  </div>
                  <div className="text-right space-y-4">
                    <div className="bg-white/90 backdrop-blur-md px-6 py-4 rounded-3xl border border-blue-50 shadow-xl inline-block text-right">
                       <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Session Time</p>
                       <p className="text-3xl font-black text-blue-600 tabular-nums leading-none">{timeLeft}s</p>
                    </div>
                  </div>
               </div>

               <div className="flex flex-col items-center">
                  <motion.div key={feedback} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="bg-blue-600/90 backdrop-blur-md text-white px-8 py-3 rounded-2xl font-black uppercase tracking-[0.2em] text-xs shadow-2xl shadow-blue-300 mb-8 flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    {feedback}
                  </motion.div>
                  {stage === "challenge" && (
                    <div className="flex flex-col items-center gap-4">
                       <div className="w-20 h-20 bg-white/10 rounded-full border border-white/20 flex items-center justify-center backdrop-blur-sm">
                          <Eye className="w-10 h-10 text-blue-500 animate-pulse" />
                       </div>
                       <div className="bg-blue-900/60 backdrop-blur-md px-4 py-1.5 rounded-full text-[9px] font-black text-white uppercase tracking-widest animate-bounce">
                         Chớp mắt thật để AI ghi nhận
                       </div>
                    </div>
                  )}
               </div>

               <div className="bg-white/90 backdrop-blur-md p-6 rounded-[30px] border border-blue-50 flex items-center justify-between shadow-xl">
                  <div className="flex gap-8">
                     <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">AI Rank</p>
                        <p className={`text-xl font-black transition-all ${getAIRank().color}`}>{getAIRank().title}</p>
                     </div>
                     <div className="w-[1px] h-10 bg-slate-100" />
                     <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Moist Recovery</p>
                        <div className="flex items-center gap-1">
                           <p className="text-xl font-black text-emerald-500">+{score}</p>
                           <motion.div animate={{ opacity: [0, 1, 0] }} transition={{ duration: 1, repeat: Infinity }} className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        </div>
                     </div>
                  </div>
                  <div className="flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-2xl border border-slate-100">
                     <div className="relative">
                        <ShieldCheck className="w-5 h-5 text-blue-600" />
                        <motion.div animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }} transition={{ duration: 2, repeat: Infinity }} className="absolute inset-0 bg-blue-400 rounded-full -z-10" />
                     </div>
                     <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-tight">
                       Clinical Data <br/> 
                       <span className="text-emerald-500 flex items-center gap-1">
                         <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                         Live Syncing
                       </span>
                     </p>
                  </div>
               </div>
            </div>
          </motion.div>
        )}

        {stage === "success" && (
          <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center p-12 text-center h-full min-h-[600px]">
             <div className="w-32 h-32 bg-blue-50 rounded-[45px] flex items-center justify-center text-blue-600 mb-8 shadow-3xl border border-blue-100 relative">
                <CheckCircle2 className="w-16 h-16 text-blue-600" />
                <div className="absolute -top-4 -right-4 bg-emerald-500 px-4 py-1.5 rounded-xl font-black text-sm text-white">{Math.min(100, moisture)} pt</div>
             </div>
             <h3 className="text-5xl font-black uppercase tracking-tighter mb-4 text-slate-900 leading-none">Trị liệu <br/> <span className="text-blue-600">Thành công</span></h3>
             <p className="text-slate-400 font-bold max-w-sm mx-auto mb-12 text-lg">Hệ thống AI ghi nhận độ ẩm giác mạc của <span className="text-slate-900 underline">{playerInfo.name}</span> đã được khôi phục về mức tối ưu.</p>
             <div className="grid grid-cols-2 gap-6 w-full max-w-sm mb-12">
                <div className="bg-slate-50 p-8 rounded-[40px] border border-slate-100">
                   <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Độ ẩm đạt</p>
                   <p className="text-4xl font-black text-blue-600">{Math.min(100, moisture)}%</p>
                </div>
                <div className="bg-blue-600 p-8 rounded-[40px] text-white shadow-xl shadow-blue-100">
                   <p className="text-[10px] font-black text-blue-200 uppercase mb-2">Đánh giá AI</p>
                   <p className="text-4xl font-black text-white">{moisture > 90 ? 'S' : 'A'}</p>
                </div>
             </div>
             <div className="flex gap-4">
                <button onClick={() => { setStage("challenge"); setTimeLeft(20); setMoisture(45); setScore(0); }} className="px-12 py-6 bg-blue-600 text-white rounded-[24px] font-black uppercase tracking-widest hover:bg-blue-700 shadow-xl shadow-blue-100 transition-all active:scale-95">Luyện tập lại</button>
                <button onClick={() => window.location.href = "/minigame"} className="px-12 py-6 bg-white border-2 border-slate-100 text-slate-500 rounded-[24px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all">Trở về Hub</button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
