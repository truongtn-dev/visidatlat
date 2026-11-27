"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Brain,
  Target,
  ArrowRight,
  ShieldCheck,
  Trophy,
  Scan, Fingerprint,
  ClipboardCheck, Info, Star
} from "lucide-react";
import { motion, useScroll, useTransform, useSpring, useMotionValue } from "framer-motion";
import { fetchScoresFromGoogleSheets } from "@/lib/webhook";

const CATEGORIES = [
  {
    id: "kiem-tra",
    title: "Chẩn đoán Thị giác",
    description: "Các thuật toán chẩn đoán sơ bộ dựa trên tiêu chuẩn quốc tế",
    icon: Scan,
    color: "from-blue-500 to-indigo-600",
    items: [
      { id: "do-nhay-tuong-phan", title: "Độ nhạy Tương phản", desc: "Chẩn đoán khả năng phân tách hình ảnh chi tiết", type: "Diagnostic", image: "/images/do-nhay-tuong-phan.png", active: true },
      { id: "test-mu-mau", title: "Sắc giác (Mù màu)", desc: "Kiểm tra tế bào nón vùng võng mạc", type: "Diagnostic", image: "/images/mu-mau.png", active: true },
      /** TEMPORARY sự kiện báo cáo — gỡ sau */
      { id: "su-kien", title: "⚡ Thách thức 2 phút (Sự kiện)", desc: "Khó hơn · TOP 5 realtime · Có quà — bản tạm", type: "Event", image: "/images/mu-mau.png", active: true },
    ]
  },
  {
    id: "game-dao-tao",
    title: "Trị liệu & Phản xạ",
    description: "Bài tập mô phỏng giúp rèn luyện cơ mắt và hệ thần kinh thị giác",
    icon: Brain,
    color: "from-blue-600 to-cyan-500",
    items: [
      { id: "phan-xa-nhanh-mat-nhanh-tay", title: "Nhanh mắt - nhanh tay", desc: "Tối ưu phản xạ thần kinh & xử lý hình ảnh", type: "Training", image: "/images/nhanh-tay-nhanh-mat.png", active: true },
      { id: "dinh-duong-ghep-doi", title: "Dinh dưỡng Ghép đôi", desc: "Cải thiện trí nhớ & nhận diện dinh dưỡng cho mắt", type: "Training", image: "/images/dinh-duong-ghep-doi.png", active: true },
      { id: "thu-thach-chop-mat", title: "Thử thách chớp mắt", desc: "Duy trì độ ẩm tự nhiên cho giác mạc", type: "Health", image: "/images/thu-thach-chop-mat.png", active: true },
    ]
  },
];

function FloatingElement({ children, className, delay = 0, duration = 6, range = 25 }: { children: React.ReactNode, className?: string, delay?: number, duration?: number, range?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ y: 0 }}
      animate={{ y: [0, -range, 0], rotate: [0, 5, 0] }}
      transition={{ duration, repeat: Infinity, ease: "easeInOut", delay }}
    >
      {children}
    </motion.div>
  );
}

function ExperienceCard({ item }: { item: any }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-100, 100], [12, -12]), { damping: 25, stiffness: 350 });
  const rotateY = useSpring(useTransform(x, [-100, 100], [-12, 12]), { damping: 25, stiffness: 350 });

  function handleMouseMove(event: React.MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    x.set(event.clientX - (rect.left + rect.width / 2));
    y.set(event.clientY - (rect.top + rect.height / 2));
  }

  return (
    <motion.div
      style={{ perspective: 1000, rotateX, rotateY }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => { x.set(0); y.set(0); }}
      className="h-full"
    >
      <Link
        href={item.active ? `/minigame/${item.id}` : "#"}
        className={`relative flex flex-col h-full bg-white/70 backdrop-blur-md rounded-[32px] border border-white/80 p-8 transition-all duration-500 overflow-hidden ${item.active
          ? "hover:border-blue-300 group hover:shadow-[0_40px_80px_-20px_rgba(37,99,235,0.1)] cursor-pointer"
          : "opacity-60 grayscale cursor-not-allowed"
          }`}
      >
        <div className="flex justify-between items-start mb-8">
          <div className="relative w-24 h-24 rounded-2xl overflow-hidden shadow-sm border border-slate-100 flex-shrink-0 bg-[#f8fafc]">
            {item.image ? (
              <Image src={item.image} alt={item.title} fill className="object-cover group-hover:scale-110 transition-transform duration-700" />
            ) : (
              <div className={`w-full h-full flex items-center justify-center transition-all duration-500 ${item.active
                ? "bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white"
                : "bg-slate-100 text-slate-400"
                }`}>
                {item.icon && <item.icon className="w-8 h-8" />}
              </div>
            )}
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border ${item.active ? "border-blue-100 text-blue-600 bg-blue-100/30" : "border-slate-200 text-slate-400 bg-slate-100/50"
              }`}>
              {item.type}
            </span>
          </div>
        </div>

        <div className="mt-auto relative z-10">
          <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors">
            {item.title}
          </h3>
          <p className="text-slate-500 text-sm font-medium leading-relaxed">
            {item.desc}
          </p>
        </div>

        {/* Shine effect */}
        {item.active && (
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-100/30 to-transparent -mr-16 -mt-16 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
        )}
      </Link>
    </motion.div>
  );
}

export default function MinigameHubPage() {
  const [totalRecords, setTotalRecords] = useState<number | null>(null);
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  React.useEffect(() => {
    const loadTotal = async () => {
      try {
        const scores = await fetchScoresFromGoogleSheets();
        if (Array.isArray(scores)) setTotalRecords(scores.length);
      } catch (e) {
        console.error(e);
      }
    };
    loadTotal();
  }, []);

  const opacityHero = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const scaleHero = useTransform(scrollYProgress, [0, 0.2], [1, 0.95]);

  return (
    <main ref={containerRef} className="min-h-screen bg-white selection:bg-blue-100 selection:text-blue-700">
      {/* Space for Header - Reduced to push content up */}
      <div className="h-16 lg:h-20" />

      {/* Premium Hero - Unique Minigame Colors */}
      <section className="relative min-h-[85vh] pt-12 pb-16 px-4 md:px-8 xl:px-0 flex items-center overflow-hidden">
        {/* Immersive Background Orbs - Indigo/Purple tone */}
        <div className="absolute inset-0 pointer-events-none z-0">
          <div className="absolute inset-0 bg-slate-50/80" />
          <div className="absolute top-0 right-0 w-[60vw] h-[60vw] bg-indigo-100/60 rounded-full blur-[120px] opacity-70 translate-x-1/3 -translate-y-1/3" />
          <div className="absolute bottom-0 left-0 w-[50vw] h-[50vw] bg-purple-100/50 rounded-full blur-[100px] opacity-60 -translate-x-1/3 translate-y-1/3" />
        </div>

        <div className="container mx-auto max-w-7xl relative z-10 grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-7 flex flex-col gap-8"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-blue-100 shadow-sm self-start">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-600"></span>
              </span>
              <span className="text-sm font-bold text-blue-700 tracking-wide uppercase">Vision Game Hub</span>
            </div>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
              Trung tâm <br className="hidden md:block" />
              <span className="text-blue-600">tương tác nhãn khoa số</span>
            </h1>

            <p className="text-lg md:text-xl text-slate-600 leading-relaxed max-w-2xl">
              Nâng cao sức khỏe đôi mắt thông qua các bài thử thách tương tác đỉnh cao, tập trung rèn phản xạ và thị giác mỗi ngày.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 mt-2 w-full sm:w-auto">
              <Link href="#game-dao-tao" className="group relative w-full sm:w-auto">
                <div className="absolute inset-0 bg-indigo-500 rounded-full blur-lg opacity-40 group-hover:opacity-70 transition duration-500"></div>
                <div className="relative flex items-center justify-center gap-3 px-6 sm:px-10 py-4 sm:py-5 bg-indigo-600 text-white rounded-full font-bold text-lg sm:text-xl hover:bg-indigo-500 transition-all shadow-2xl shadow-indigo-500/30 w-full hover:-translate-y-1 text-center">
                  <span>Bắt đầu ngay</span>
                  <div className="hidden xs:flex w-8 h-8 rounded-full bg-white/20 items-center justify-center ml-2 group-hover:bg-white/30 transition-colors">
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-0.5 duration-300" />
                  </div>
                </div>
              </Link>
              <Link href="/trai-nghiem" className="flex items-center justify-center px-6 sm:px-10 py-4 sm:py-5 rounded-full font-bold text-base sm:text-lg text-slate-700 bg-white border-2 border-slate-200 hover:border-indigo-200 hover:bg-indigo-50/50 transition-all w-full sm:w-auto text-center">
                Tìm hiểu thêm
              </Link>
            </div>

            <div className="flex items-center gap-4 text-xs sm:text-sm font-semibold text-slate-500 mt-4 bg-white/60 w-full sm:w-max px-5 py-3 rounded-2xl border border-slate-100 backdrop-blur-sm">
              <Info className="w-5 h-5 text-blue-500 shrink-0" />
              <span>Khuyến nghị sử dụng trên Desktop để có độ chính xác cao nhất</span>
            </div>
          </motion.div>

          {/* Right Content: The Vision Scanner (Unique to Minigame) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 relative flex items-center justify-center min-h-[500px]"
          >
            {/* Rotating Tech Rings (Digital Scan Effect) */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="w-[80%] aspect-square border-2 border-dashed border-blue-200/50 rounded-full"
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                className="w-[100%] aspect-square border border-blue-100/30 rounded-full scale-110"
              />
            </div>

            {/* Central 3D Asset */}
            <motion.div
              animate={{ y: [0, -20, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="relative z-10 w-full max-w-[400px] aspect-square"
            >
              <Image
                src="/crystal_vision.png"
                alt="3D Crystal Iris"
                fill
                className="object-contain filter drop-shadow-[0_40px_80px_rgba(37,99,235,0.2)]"
              />
            </motion.div>

            {/* Floating Data Badges (Replacing the static list) */}
            <motion.div
              style={{ y: useTransform(scrollYProgress, [0, 0.3], [0, -100]) }}
              className="absolute top-0 right-0 bg-white/80 backdrop-blur-xl border border-blue-50 p-6 rounded-3xl shadow-xl shadow-blue-900/5 z-20 max-w-[200px]"
            >
              <div className="flex items-center gap-3 mb-2">
                <Target className="w-5 h-5 text-blue-600" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-900">Digital Records</span>
              </div>
              <p className="text-xl font-black text-blue-600 tracking-tighter">{totalRecords !== null ? `${totalRecords}+` : "..."}</p>
            </motion.div>

            <motion.div
              style={{ y: useTransform(scrollYProgress, [0, 0.3], [0, 50]) }}
              className="absolute bottom-10 left-0 bg-white/80 backdrop-blur-xl border border-blue-50 p-6 rounded-3xl shadow-xl shadow-blue-900/5 z-20 max-w-[200px]"
            >
              <div className="flex items-center gap-3 mb-2">
                <Fingerprint className="w-5 h-5 text-cyan-500" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-900">Bio Tracking</span>
              </div>
              <p className="text-xl font-black text-cyan-600 tracking-tighter">LIVE 120Hz</p>
            </motion.div>

            <motion.div
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 1 }}
              className="absolute bottom-20 right-[-20px] bg-blue-600 p-5 rounded-2xl shadow-2xl shadow-blue-500/30 z-30"
            >
              <ShieldCheck className="w-6 h-6 text-white" />
            </motion.div>
          </motion.div>
          {/* Decoraive background element */}
          <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-gradient-to-tr from-blue-600 to-cyan-400 rounded-3xl -z-20 rotate-12 blur-sm opacity-60"></div>
        </div>
      </section>

      {/* Feature Bento Section - Light Edition */}
      <section className="pb-32 -mt-16 relative z-10">
        <div className="container mx-auto max-w-7xl px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div
              whileHover={{ y: -10 }}
              className="bg-white rounded-[32px] md:rounded-[40px] p-8 md:p-10 flex flex-col gap-6 md:gap-8 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.05)] border border-white/80"
            >
              <div className="w-14 h-14 md:w-16 md:h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
                <ClipboardCheck className="w-7 h-7 md:w-8 md:h-8" />
              </div>
              <div className="space-y-3">
                <h4 className="font-black text-slate-900 text-lg md:text-xl uppercase tracking-tight">Y khoa chuẩn hóa</h4>
                <p className="text-slate-500 font-bold text-sm leading-relaxed">Thuật toán chẩn đoán dựa trên các bài test Snellen và Ishihara chuẩn lâm sàng quốc tế.</p>
              </div>
            </motion.div>

            {/* Featured 3D Section */}
            <motion.div
              whileHover={{ y: -10 }}
              className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[32px] md:rounded-[40px] p-8 md:p-10 flex flex-col justify-center gap-5 md:gap-6 shadow-[0_30px_60px_-15px_rgba(37,99,235,0.3)] relative overflow-hidden group"
            >
              <div className="relative z-10 space-y-4 text-left">
                <div className="inline-flex px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-[10px] font-black text-white uppercase tracking-widest mb-2">Security Space</div>
                <h4 className="font-black text-white text-xl md:text-2xl uppercase leading-none">Mã hóa <br /> Dữ liệu Nhãn khoa</h4>
                <p className="text-white font-bold text-sm opacity-100 leading-relaxed">Đảm bảo quyền riêng tư tuyệt đối cho mọi kết quả chẩn đoán và rèn luyện.</p>
              </div>

              <div className="absolute bottom-[-10%] right-[-10%] w-[150px] md:w-[200px] h-[150px] md:h-[200px] opacity-40 group-hover:scale-110 transition-transform duration-700 pointer-events-none">
                <Image
                  src="/medical_ai_shield_3d_1773460633272.png"
                  alt="3D Medical AI Shield"
                  fill
                  className="object-contain"
                />
              </div>
            </motion.div>

            <motion.div
              whileHover={{ y: -10 }}
              className="bg-white rounded-[32px] md:rounded-[40px] p-8 md:p-10 flex flex-col gap-6 md:gap-8 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.05)] border border-white/80 relative overflow-hidden group"
            >
              <div className="w-14 h-14 md:w-16 md:h-16 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 relative z-10">
                <Target className="w-7 h-7 md:w-8 md:h-8" />
              </div>
              <div className="space-y-3 relative z-10">
                <h4 className="font-black text-slate-900 text-lg md:text-xl uppercase tracking-tight">Cá nhân hóa AI</h4>
                <p className="text-slate-500 font-bold text-sm leading-relaxed">Tự động điều chỉnh các bài tập tương tác dựa trên tình trạng thị lực thực tế của từng cá nhân.</p>
              </div>

              <div className="absolute -bottom-10 -right-10 w-40 h-40 opacity-5 group-hover:opacity-10 transition-opacity">
                <Image src="/vision_lab_3d_eye_1773460618752.png" alt="AI Vision Eye" fill className="object-contain" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-24 bg-white">
        <div className="container mx-auto max-w-7xl px-6">
          <div className="space-y-48">
            {CATEGORIES.map((cat, idx) => (
              <div key={cat.id} id={cat.id} className="scroll-mt-32">
                <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-8 md:gap-12 mb-12 md:mb-20 px-0 md:px-4">
                  <div className="space-y-4 md:space-y-6 max-w-2xl text-left">
                    <div className={`inline-flex items-center gap-3 px-6 py-2 rounded-full bg-gradient-to-r ${cat.color} text-white font-black text-[10px] tracking-widest uppercase shadow-xl shadow-blue-500/10`}>
                      <cat.icon className="w-4 h-4" />
                      Section 0{idx + 1}
                    </div>
                    <h2 className="text-4xl md:text-7xl font-black text-slate-900 tracking-tighter uppercase leading-none">
                      {cat.title}
                    </h2>
                    <p className="text-lg md:text-xl text-slate-500 font-bold leading-relaxed">
                      {cat.description}
                    </p>
                  </div>

                  <div className="hidden lg:flex items-center gap-4 bg-slate-50 p-2 rounded-full border border-slate-100">
                    <button className="px-8 py-3 bg-white rounded-full shadow-sm text-[10px] font-black text-blue-600 uppercase tracking-widest transition-all">Tất cả Modules</button>
                    <button className="px-8 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Nổi bật nhất</button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                  {cat.items.map((item, i) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: i * 0.1 }}
                    >
                      <ExperienceCard item={item} />
                    </motion.div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Premium Light Achievement CTA */}
      <section className="py-24 md:py-32 px-6 bg-[#F8FAFC] relative overflow-hidden">
        {/* Artistic Background - Minimal Soft Blobs */}
        <div className="absolute top-0 right-0 w-[40vw] h-[40vw] bg-blue-100/40 rounded-full blur-[120px] translate-x-1/4 -translate-y-1/4 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[30vw] h-[30vw] bg-indigo-100/30 rounded-full blur-[100px] -translate-x-1/4 translate-y-1/4 pointer-events-none" />

        <div className="container mx-auto max-w-6xl relative z-10">
          <div className="bg-white rounded-[40px] md:rounded-[56px] p-8 md:p-16 lg:p-20 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.04)] border border-white relative overflow-hidden flex flex-col lg:flex-row items-center gap-12 lg:gap-20">

            {/* Side Content: Text & CTA */}
            <div className="flex-1 text-center lg:text-left space-y-8 relative z-10">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-600 font-black text-[10px] tracking-widest uppercase mb-2">
                <Trophy className="w-3.5 h-3.5" /> Bảng vàng danh dự
              </div>

              <div className="space-y-4">
                <h2 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tighter uppercase leading-[0.95]">
                  Chinh phục <br className="hidden md:block" />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Đỉnh cao OrcaX</span>
                </h2>
                <p className="text-slate-500 font-bold text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed">
                  Lưu lại mọi cột mốc phát triển thị giác và so tài quyết liệt cùng cộng đồng chuyên gia trên toàn cầu.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-5 pt-2">
                <Link
                  href="#game-dao-tao"
                  className="w-full sm:w-auto px-10 py-5 bg-blue-600 hover:bg-blue-700 text-white rounded-[24px] font-black text-sm uppercase tracking-widest shadow-xl shadow-blue-200 transition-all flex items-center justify-center gap-3 active:scale-95 group"
                >
                  Tham gia ngay <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <div className="flex flex-col items-center lg:items-start gap-1 px-4">
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-400">
                        {String.fromCharCode(64 + i)}
                      </div>
                    ))}
                    <div className="w-8 h-8 rounded-full border-2 border-white bg-blue-100 flex items-center justify-center text-[10px] font-black text-blue-600">
                      +{totalRecords || '0'}
                    </div>
                  </div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Tham gia tích cực</p>
                </div>
              </div>
            </div>

            {/* Visual Part: Compact SVG Feature Grid */}
            <div className="flex-1 w-full max-w-sm lg:max-w-none grid grid-cols-2 gap-4">
              <motion.div whileHover={{ y: -5 }} className="bg-slate-50/50 rounded-3xl p-6 border border-slate-100 flex flex-col items-center text-center gap-3 group hover:bg-white hover:shadow-xl transition-all">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-blue-600 shadow-sm border border-slate-100 group-hover:border-blue-200">
                  <Brain className="w-6 h-6" />
                </div>
                <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-tight">Trí tuệ</h4>
              </motion.div>

              <motion.div whileHover={{ y: -5 }} className="bg-blue-50/30 rounded-3xl p-6 border border-blue-50 flex flex-col items-center text-center gap-3 group hover:bg-white hover:shadow-xl transition-all">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm border border-slate-100 group-hover:border-indigo-200">
                  <Target className="w-6 h-6" />
                </div>
                <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-tight">Phản xạ</h4>
              </motion.div>

              <motion.div whileHover={{ y: -5 }} className="bg-emerald-50/30 rounded-3xl p-6 border border-emerald-50 flex flex-col items-center text-center gap-3 group hover:bg-white hover:shadow-xl transition-all">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-emerald-500 shadow-sm border border-slate-100 group-hover:border-emerald-200">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-tight">Sức khỏe</h4>
              </motion.div>

              <motion.div whileHover={{ y: -5 }} className="bg-amber-50/30 rounded-3xl p-6 border border-amber-50 flex flex-col items-center text-center gap-3 group hover:bg-white hover:shadow-xl transition-all">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-amber-500 shadow-sm border border-slate-100 group-hover:border-amber-200">
                  <Star className="w-6 h-6" />
                </div>
                <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-tight">Danh hiệu</h4>
              </motion.div>
            </div>

          </div>
        </div>
      </section>

      {/* Clean Footer Removed as requested */}
    </main>
  );
}
