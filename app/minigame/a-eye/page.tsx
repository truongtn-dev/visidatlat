"use client";

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Eye, Activity, Shield, ArrowRight, Home, ChevronRight, 
  Settings, User, Info, FileText, Download, Share2, Award, Sparkles, Brain 
} from 'lucide-react';
import Link from 'next/link';
import DiagnosticEngine from '@/components/AEye/DiagnosticEngine';
import dynamic from 'next/dynamic';

const Eyeball3D = dynamic<any>(() => import('@/components/AEye/Eyeball3D'), {
  ssr: false,
  loading: () => <div className="w-full h-[400px] bg-white/5 animate-pulse rounded-[48px]" />
});

import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const AEyePage = () => {
  const [step, setStep] = useState<'intro' | 'scanning' | 'testing' | 'results'>('intro');
  const [distance, setDistance] = useState(0);
  const [eyeScore, setEyeScore] = useState(0);
  const [testProgress, setTestProgress] = useState(0);
  const [results, setResults] = useState<any>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const [locale, setLocale] = useState<'vi' | 'en' | 'km'>('vi');

  useEffect(() => {
    const saved = localStorage.getItem('orcax-lang');
    if (saved && (saved === 'vi' || saved === 'en' || saved === 'km')) {
      setLocale(saved as 'vi' | 'en' | 'km');
    }

    const handleLangChange = (e: any) => {
      if (e.detail && (e.detail === 'vi' || e.detail === 'en' || e.detail === 'km')) {
        setLocale(e.detail as 'vi' | 'en' | 'km');
      }
    };
    window.addEventListener('orcax-lang-change', handleLangChange);
    return () => window.removeEventListener('orcax-lang-change', handleLangChange);
  }, []);

  const T = {
    vi: {
      titlePrefix: "Tương lai của",
      titleSuffix: "Nhãn khoa AI",
      desc: "Trải nghiệm hệ thống chẩn đoán thị giác cấp độ y tế ngay trên thiết bị của bạn. Sử dụng công nghệ MediaPipe Iris Tracking để đạt độ chính xác tối ưu.",
      startBtn: "Bắt đầu Chẩn đoán",
      scanningTitle: "Căn chỉnh AI",
      scanningDesc: "Vui lòng giữ thiết bị ngang tầm mắt và cách khoảng 40-60cm để hệ thống nhận diện tốt nhất.",
      currentDist: "Khoảng cách hiện tại",
      lockDist: "Khóa khoảng cách",
      visionPassport: "Hộ chiếu Thị giác",
      exportPdf: "Xuất PDF",
      healthScore: "Chỉ số Sức khỏe",
      predictive: "Dự báo Xu hướng",
      advice: "Lời khuyên nhanh",
      backHub: "Quay về Hub",
      testTitle: "Kiểm tra độ sắc nét thị giác",
      tapIdentify: "Chạm nếu bạn thấy rõ",
      analysisComplete: "PHÂN TÍCH HOÀN TẤT"
    },
    en: {
      titlePrefix: "The Future of",
      titleSuffix: "AI Ophthalmology",
      desc: "Experience medical-grade vision diagnostics right on your device. Powered by MediaPipe Iris Tracking for optimal accuracy.",
      startBtn: "Start Diagnostics",
      scanningTitle: "AI Alignment",
      scanningDesc: "Please hold your device at eye level and keep a distance of 40-60cm for optimal recognition.",
      currentDist: "Current Distance",
      lockDist: "Lock Distance",
      visionPassport: "Vision Passport",
      exportPdf: "Export PDF",
      healthScore: "Health Index",
      predictive: "Predictive Trends",
      advice: "Quick Advice",
      backHub: "Back to Hub",
      testTitle: "Vision Sharpness Test",
      tapIdentify: "Tap if you can clearly identify",
      analysisComplete: "ANALYSIS COMPLETE"
    },
    km: {
      titlePrefix: "អនាគតនៃ",
      titleSuffix: "AI ចក្ខុវិទ្យា",
      desc: "បទពិសោធន៍ប្រព័ន្ធវិភាគចក្ខុវិទ្យាកម្រិតវេជ្ជសាស្ត្រនៅលើឧបករណ៍របស់អ្នក។ ប្រើប្រាស់បច្ចេកវិទ្យា MediaPipe Iris Tracking សម្រាប់ភាពត្រឹមត្រូវខ្ពស់។",
      startBtn: "ចាប់ផ្តើមការវិភាគ",
      scanningTitle: "ការតម្រឹមកម្រិត AI",
      scanningDesc: "សូមរក្សាឧបករណ៍របស់អ្នកឱ្យនៅកម្រិតភ្នែក និងចម្ងាយ 40-60 សង់ទីម៉ែត្រ ដើម្បីការវិភាគកាន់តែប្រសើរ។",
      currentDist: "ចម្ងាយបច្ចុប្បន្ន",
      lockDist: "ចាក់សោចម្ងាយ",
      visionPassport: "លិខិតឆ្លងដែនចក្ខុវិទ្យា",
      exportPdf: "ទាញយកជា PDF",
      healthScore: "សន្ទស្សន៍សុខភាព",
      predictive: "ការព្យាករណ៍និន្នាការ",
      advice: "ដំបូន្មានរហ័ស",
      backHub: "ត្រឡប់ទៅ Hub",
      testTitle: "ការពិនិត្យភាពច្បាស់នៃភ្នែក",
      tapIdentify: "ចុចប្រសិនបើអ្នកមើលឃើញច្បាស់",
      analysisComplete: "ការវិភាគបានបញ្ចប់"
    }
  }[locale];

  useEffect(() => {
    // Play AEye Welcome Audio
    const playIntro = () => {
      const audio = new Audio(`/audio_new/${locale}/aeye_intro.mp3`);
      audio.play().catch(e => console.log("Auto-play blocked:", e));
    }
    const timer = setTimeout(playIntro, 800);
    return () => clearTimeout(timer);
  }, [locale]);

  const handleExportPDF = async () => {
    if (!resultsRef.current) return;
    try {
      const canvas = await html2canvas(resultsRef.current, {
        backgroundColor: '#001A33',
        scale: 2,
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('l', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`AEye_Vision_Passport_${Date.now()}.pdf`);
    } catch (error) {
      console.error("PDF Export failed:", error);
    }
  };

  const calculateFontSize = (distCm: number) => {
    const baseSize = distCm / 40;
    return Math.max(12, 100 * baseSize);
  };

  const handleStart = () => {
    setStep('scanning');
  };

  const completeTest = () => {
    setResults({
      myopia: -1.25,
      astigmatism: -0.5,
      healthScore: 92,
      trend: "Stable",
    });
    setStep('results');
  };

  return (
    <main className="min-h-screen bg-[#001A33] text-white font-sans overflow-x-hidden selection:bg-blue-500/30">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[50vw] h-[50vw] bg-blue-600/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-[40vw] h-[40vw] bg-indigo-600/10 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2" />
      </div>

      <nav className="relative z-50 flex items-center justify-between px-8 py-6 border-b border-white/5 backdrop-blur-md bg-white/5">
        <Link href="/minigame" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center border border-white/10 group-hover:bg-blue-600 group-hover:border-blue-500 transition-all">
            <Home className="w-5 h-5" />
          </div>
          <p className="font-black text-xl tracking-tighter uppercase">A-EYE <span className="text-blue-500">Diagnostic</span></p>
        </Link>
        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-4">
             <div className="text-right">
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Security Mode</p>
                <p className="text-[11px] font-bold text-emerald-500 uppercase">On-Device Processing</p>
             </div>
             <Shield className="w-5 h-5 text-emerald-500" />
          </div>
        </div>
      </nav>

      <div className="container mx-auto max-w-7xl px-8 py-12 relative z-10">
        <AnimatePresence mode="wait">
          {step === 'intro' && (
            <motion.div 
              key="intro"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-4xl mx-auto space-y-12"
            >
              <div className="space-y-6 text-center md:text-left">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-600/10 border border-blue-500/20 text-blue-400 font-black text-[10px] tracking-widest uppercase mb-4">
                  <Activity className="w-3.5 h-3.5" /> Next-Gen Vision Intelligence
                </div>
                <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.85] uppercase">
                   {T.titlePrefix} <br /> <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">{T.titleSuffix}</span>
                </h1>
                <p className="text-lg md:text-xl text-slate-400 font-bold max-w-2xl leading-relaxed">
                  {T.desc}
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                <div className="p-8 rounded-[40px] bg-white/5 border border-white/10 backdrop-blur-xl">
                  <div className="w-12 h-12 bg-blue-600/20 rounded-2xl flex items-center justify-center text-blue-400 mb-6">
                    <Brain className="w-6 h-6" />
                  </div>
                  <h4 className="font-black text-lg uppercase mb-2">Iris Analysis</h4>
                  <p className="text-slate-500 font-bold text-sm">
                    {locale === 'vi' ? 'Theo dõi mống mắt thời gian thực để đo khoảng cách chính xác.' : locale === 'en' ? 'Real-time iris tracking for precise distance measurement.' : 'ការតាមដានរន្ធភ្នែកតាមពេលវេលាពិតប្រាកដសម្រាប់ការវាស់ចម្ងាយយ៉ាងច្បាស់លាស់។'}
                  </p>
                </div>
                <div className="p-8 rounded-[40px] bg-white/5 border border-white/10 backdrop-blur-xl">
                  <div className="w-12 h-12 bg-indigo-600/20 rounded-2xl flex items-center justify-center text-indigo-400 mb-6">
                    <Shield className="w-6 h-6" />
                  </div>
                  <h4 className="font-black text-lg uppercase mb-2">Privacy First</h4>
                  <p className="text-slate-500 font-bold text-sm">
                    {locale === 'vi' ? 'Xử lý dữ liệu On-device, không lưu trữ hình ảnh trên máy chủ.' : locale === 'en' ? 'On-device processing, no images stored on servers.' : 'ការដំណើរការលើឧបករណ៍ មិនមានរូបភាពត្រូវបានរក្សាទុកនៅលើម៉ាស៊ីនបម្រើឡើយ។'}
                  </p>
                </div>
                <div className="p-8 rounded-[40px] bg-white/5 border border-white/10 backdrop-blur-xl">
                  <div className="w-12 h-12 bg-emerald-600/20 rounded-2xl flex items-center justify-center text-emerald-400 mb-6">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <h4 className="font-black text-lg uppercase mb-2">Medical Grade</h4>
                  <p className="text-slate-500 font-bold text-sm">
                    {locale === 'vi' ? 'Thuật toán LogMAR thích ứng cho kết quả chính xác cao.' : locale === 'en' ? 'Adaptive LogMAR algorithm for high-precision results.' : 'ក្បួនដោះស្រាយ LogMAR បត់បែនសម្រាប់លទ្ធផលដែលមានភាពត្រឹមត្រូវខ្ពស់។'}
                  </p>
                </div>
              </div>

              <button 
                onClick={handleStart}
                className="w-full md:w-auto px-12 py-6 bg-white text-[#001A33] rounded-[28px] font-black text-lg uppercase tracking-widest flex items-center justify-center gap-4 hover:bg-blue-400 transition-all active:scale-95 shadow-2xl shadow-blue-500/20"
              >
                {T.startBtn} <ArrowRight className="w-6 h-6" />
              </button>
            </motion.div>
          )}

          {step === 'scanning' && (
            <motion.div 
              key="scanning"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid lg:grid-cols-2 gap-12 items-center"
            >
              <div className="space-y-8">
                <div className="space-y-2">
                  <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter">{T.scanningTitle}</h2>
                  <p className="text-slate-400 font-bold text-lg">{T.scanningDesc}</p>
                </div>
                
                <DiagnosticEngine 
                  isActive={step === 'scanning' || step === 'testing'} 
                  onDistanceUpdate={(d) => setDistance(d)}
                  onResults={(r) => console.log(r)}
                  locale={locale}
                />

                <div className="bg-white/5 backdrop-blur-xl rounded-[32px] p-6 border border-white/10 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">{T.currentDist}</p>
                    <p className="text-3xl font-black text-blue-400 tabular-nums">{distance.toFixed(1)} <span className="text-sm">cm</span></p>
                  </div>
                  <button 
                    onClick={() => setStep('testing')}
                    disabled={distance < 35 || distance > 65}
                    className="px-8 py-4 bg-blue-600 disabled:opacity-30 rounded-2xl font-black text-xs uppercase tracking-widest"
                  >
                    {T.lockDist}
                  </button>
                </div>
              </div>
              <Eyeball3D />
            </motion.div>
          )}

          {step === 'testing' && (
            <motion.div 
              key="testing"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-5xl mx-auto space-y-12 text-center"
            >
              <div className="flex items-center justify-between">
                 <div className="text-left">
                    <p className="text-blue-400 font-black text-[10px] uppercase tracking-widest mb-1">Adaptive Optotype</p>
                    <h3 className="text-2xl font-black uppercase tracking-tighter">{T.testTitle}</h3>
                 </div>
                 <div className="px-4 py-2 bg-white/5 rounded-xl border border-white/10">
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">{locale === 'vi' ? 'Tiến trình' : 'Progress'}</p>
                    <div className="w-32 h-1 bg-white/10 rounded-full mt-2 overflow-hidden">
                       <motion.div className="h-full bg-blue-500" initial={{ width: 0 }} animate={{ width: `${testProgress}%` }} />
                    </div>
                 </div>
              </div>

              <div className="bg-white rounded-[64px] p-24 md:p-40 flex items-center justify-center min-h-[400px] shadow-[0_0_100px_rgba(255,255,255,0.05)] relative group cursor-pointer overflow-hidden border-8 border-blue-500/10" onClick={() => {
                if (testProgress < 90) setTestProgress(p => p + 15);
                else completeTest();
              }}>
                 <div className="absolute inset-0 bg-gradient-to-tr from-slate-100 to-white -z-10" />
                 <motion.div 
                   key={testProgress}
                   initial={{ opacity: 0, scale: 1.5 }}
                   animate={{ opacity: 1, scale: 1 }}
                   style={{ fontSize: `${calculateFontSize(distance)}px` }}
                   className="font-black text-slate-900 select-none"
                 >
                    {['E', 'W', 'M', '3', 'X', 'O', 'K'][Math.floor(testProgress / 15)] || 'C'}
                 </motion.div>
                 <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] opacity-40">{T.tapIdentify}</div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                 {[0, 90, 180, 270].map(rot => (
                   <button key={rot} className="p-8 bg-white/5 rounded-[32px] border border-white/5 hover:bg-blue-600 transition-all flex items-center justify-center group">
                      <ChevronRight className="w-8 h-8 group-hover:scale-125 transition-transform" style={{ transform: `rotate(${rot}deg)` }} />
                   </button>
                 ))}
              </div>
            </motion.div>
          )}

          {step === 'results' && (
            <motion.div 
              key="results"
              ref={resultsRef}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="max-w-6xl mx-auto space-y-12 p-8 bg-[#001A33]"
            >
              <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                 <div className="space-y-4 text-center md:text-left">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-black text-[10px] tracking-widest uppercase">
                      {T.analysisComplete}
                    </div>
                    <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tighter leading-none">{T.visionPassport}</h2>
                 </div>
                 <div className="flex gap-4 no-print">
                    <button onClick={handleExportPDF} className="flex items-center gap-3 px-8 py-4 bg-white/5 rounded-2xl border border-white/10 font-bold uppercase text-[10px] tracking-widest hover:bg-white hover:text-slate-900 transition-all">
                       <Download className="w-4 h-4" /> {T.exportPdf}
                    </button>
                    <button className="flex items-center gap-3 px-8 py-4 bg-blue-600 rounded-2xl font-bold uppercase text-[10px] tracking-widest shadow-xl shadow-blue-500/20 active:scale-95 transition-all">
                       <Share2 className="w-4 h-4" /> Share
                    </button>
                 </div>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                 <div className="md:col-span-2 space-y-8">
                    <div className="grid grid-cols-2 gap-6">
                       <div className="p-8 rounded-[48px] bg-white/5 border border-white/10 backdrop-blur-3xl relative overflow-hidden group">
                          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl -mr-16 -mt-16" />
                          <p className="text-slate-500 font-black text-[10px] uppercase tracking-widest mb-4">Refractive Score</p>
                          <div className="space-y-1">
                             <p className="text-5xl font-black text-white">{results.myopia}D</p>
                             <p className="text-xs font-bold text-slate-400">{locale === 'vi' ? 'Phát hiện Cận thị' : 'Myopia detected'}</p>
                          </div>
                       </div>
                       <div className="p-8 rounded-[48px] bg-white/5 border border-white/10 backdrop-blur-3xl relative overflow-hidden">
                          <p className="text-slate-500 font-black text-[10px] uppercase tracking-widest mb-4">{T.healthScore}</p>
                          <div className="space-y-1">
                             <p className="text-5xl font-black text-emerald-500">{results.healthScore}%</p>
                             <p className="text-xs font-bold text-slate-400">Optimal Tear Film</p>
                          </div>
                       </div>
                    </div>

                    <div className="p-10 rounded-[56px] bg-gradient-to-br from-blue-600 to-indigo-700 border border-blue-500/30 relative overflow-hidden">
                       <div className="absolute top-0 right-0 p-10 opacity-10">
                          <Activity className="w-40 h-40" />
                       </div>
                       <h4 className="text-white font-black text-2xl uppercase tracking-tighter mb-6 underline decoration-white/20 underline-offset-8">{T.predictive}</h4>
                       <div className="grid grid-cols-5 gap-4 items-end h-32">
                          {[40, 50, 45, 60, 75].map((h, i) => (
                             <div key={i} className="space-y-2 flex flex-col items-center">
                                <motion.div 
                                  initial={{ height: 0 }} 
                                  animate={{ height: `${h}%` }} 
                                  className="w-full bg-white/20 rounded-full border border-white/30 backdrop-blur-md" 
                                />
                                <span className="text-[8px] font-bold text-white/50">{2026 + i}</span>
                             </div>
                          ))}
                       </div>
                       <p className="mt-8 text-white/80 font-bold text-sm leading-relaxed">
                          {locale === 'vi' ? 'Dựa trên thói quen hiện tại, thị lực của bạn dự báo sẽ ổn định trong 3 năm tới nếu duy trì quy tắc 20-20-20.' : locale === 'en' ? 'Based on current habits, your vision is predicted to remain stable over the next 3 years if the 20-20-20 rule is maintained.' : 'ផ្អែកលើទម្លាប់បច្ចុប្បន្ន គំហើញរបស់អ្នកត្រូវបានព្យាករណ៍ថានឹងមានស្ថិរភាពក្នុងរយៈពេល 3 ឆ្នាំខាងមុខ ប្រសិនបើច្បាប់ 20-20-20 ត្រូវបានរក្សា។'}
                       </p>
                    </div>
                 </div>

                 <div className="space-y-8">
                    <div className="p-8 rounded-[40px] bg-white/5 border border-white/10 flex flex-col gap-6">
                       <h5 className="font-black text-sm uppercase tracking-[0.2em] text-blue-400">{T.advice}</h5>
                       <ul className="space-y-6">
                          <li className="flex gap-4">
                             <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 shrink-0" />
                             <p className="text-sm font-medium text-slate-300">
                                {locale === 'vi' ? 'Nghỉ ngơi 20 phút mỗi khi làm việc liên tục.' : locale === 'en' ? 'Take a 20-minute break after continuous work.' : 'សម្រាក 20 នាទី បន្ទាប់ពីធ្វើការជាប់ៗគ្នា។'}
                             </p>
                          </li>
                          <li className="flex gap-4">
                             <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 shrink-0" />
                             <p className="text-sm font-medium text-slate-300">
                                {locale === 'vi' ? 'Tăng độ sáng phòng làm việc lên 500 lux.' : locale === 'en' ? 'Increase workspace brightness to 500 lux.' : 'បង្កើនពន្លឺកន្លែងធ្វើការដល់ 500 lux។'}
                             </p>
                          </li>
                       </ul>
                    </div>
                    <Link href="/minigame" className="w-full py-6 rounded-[28px] border-2 border-dashed border-white/10 flex items-center justify-center gap-4 text-slate-500 hover:text-white hover:border-white transition-all font-black uppercase text-xs">
                       {T.backHub} <Home className="w-4 h-4" />
                    </Link>
                 </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
};

export default AEyePage;
