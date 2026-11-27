"use client";

import { useRef, useEffect, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { ArrowRight, Volume2, CalendarCheck, Focus, Play, Eye, Users } from "lucide-react";
import { SITE } from "@/lib/site";

export default function GioiThieuClient() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Background parallax
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);

  return (
    <div ref={containerRef} className="relative bg-[#f8fafc] overflow-hidden">
      {/* 
        =========================================================
        HERO SECTION
        =========================================================
      */}
      <section className="relative min-h-[100vh] pt-32 pb-20 px-4 md:px-8 xl:px-0 flex items-center overflow-hidden">
        {/* Animated Background Gradients & Parallax Image */}
        <motion.div style={{ y: bgY }} className="absolute inset-0 pointer-events-none z-0">
          <div className="absolute inset-0 bg-blue-50/60" />
          <img 
            src="/images/hero_3d_healthcare.png" 
            alt="3D Healthcare Environment" 
            className="w-full h-full object-cover opacity-15 mix-blend-multiply"
          />
        </motion.div>

        {/* Decorative Orbs */}
        <div className="absolute top-1/4 -right-1/4 w-[50vw] h-[50vw] bg-blue-400/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 -left-1/4 w-[40vw] h-[40vw] bg-purple-400/20 rounded-full blur-3xl pointer-events-none" />

        <div className="container mx-auto max-w-7xl relative z-10 grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex flex-col gap-6"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100/50 border border-blue-200 backdrop-blur-sm self-start">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
              </span>
              <span className="text-sm font-semibold text-blue-700 tracking-wide uppercase">Giới thiệu dự án</span>
            </div>
            
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
              Hành trình kiến tạo <br/>
              <span className="text-blue-600">
                trải nghiệm y tế số
              </span> <br/>
              chân thật và an tâm
            </h1>
            
            <p className="text-lg md:text-xl text-slate-600 leading-relaxed max-w-xl">
              Tại Tập đoàn Y khoa VISI, chúng tôi luôn trăn trở làm sao để người bệnh bước vào không gian y tế không còn cảm giác lạnh lẽo, mà thay vào đó là sự thấu hiểu, ấm áp và an tâm tuyệt đối.
            </p>

            <div className="flex flex-wrap items-center gap-4 mt-4">
              <Link href="/trai-nghiem" className="group relative inline-flex items-center justify-center -translate-y-0.5">
                <div className="absolute inset-0 bg-blue-500 rounded-full blur-md opacity-40 group-hover:opacity-60 transition duration-500"></div>
                <div className="relative inline-flex items-center gap-3 px-8 py-4 bg-blue-600 text-white rounded-full font-semibold text-lg hover:bg-blue-500 transition-all shadow-lg shadow-blue-500/30">
                  <Play className="w-5 h-5 fill-white" />
                  Xem trải nghiệm 360°
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 time-300" />
                </div>
              </Link>
              <Link href="/dat-lich" className="px-8 py-4 rounded-full font-semibold text-lg text-slate-700 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all shadow-sm">
                Đặt lịch tư vấn
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
            className="relative"
          >
            <div className="relative rounded-3xl overflow-hidden aspect-square md:aspect-[4/3] shadow-2xl shadow-blue-500/20 group">
              <img 
                src="/images/hero_3d_healthcare.png" 
                alt="3D Visualization" 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-slate-900/10" />
            </div>

            {/* Floating Glassmorphism Badge */}
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute -bottom-8 -left-8 md:-left-12 p-6 rounded-2xl bg-white/70 backdrop-blur-md border border-white/50 shadow-xl max-w-xs"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <Focus className="text-blue-600 w-6 h-6" />
                </div>
                <div>
                  <p className="font-bold text-slate-900 leading-tight">Giao diện trực quan</p>
                  <p className="text-sm text-slate-600 mt-1">Chuẩn UX hiện đại, tinh gọn</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* 
        =========================================================
        GIÁ TRỊ DỰ ÁN (Pillars)
        =========================================================
      */}
      <section className="py-24 relative bg-white">
        <div className="container mx-auto max-w-7xl px-4 md:px-8 xl:px-0">
          <div className="text-center mb-16">
            <span className="text-blue-600 font-bold uppercase tracking-wider text-sm">Giá trị dự án</span>
            <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mt-4 leading-tight">
              Trải nghiệm rõ ràng, ít lo lắng, <br className="hidden md:block"/> dễ hành động
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Eye className="w-8 h-8 text-blue-500" />}
              title="Không gian trực quan"
              label="360°"
              desc="Mang đến cái nhìn toàn cảnh chân thực về hệ thống cơ sở vật chất, giúp người bệnh làm quen không gian trước khi đến khám."
            />
            <FeatureCard 
              icon={<Volume2 className="w-8 h-8 text-purple-500" />}
              title="Hướng dẫn dễ hiểu"
              label="AUDIO"
              desc="Tích hợp giọng kể truyền cảm, giọng điệu ấm áp giúp loại bỏ lo âu, giải thích chi tiết quy trình khám bệnh rõ ràng."
            />
            <FeatureCard 
              icon={<CalendarCheck className="w-8 h-8 text-emerald-500" />}
              title="Đi thẳng tới đặt lịch"
              label="BOOK"
              desc="Hệ thống action mượt mà, chuyển đổi trơn tru từ trải nghiệm ảo sang hành động thực tế chỉ bằng một nút bấm."
            />
          </div>
        </div>
      </section>

      {/* 
        =========================================================
        METRICS & TIMELINE WITH 3D PATH
        =========================================================
      */}
      <section className="relative py-32 overflow-hidden bg-white text-slate-900">
        {/* Abstract Light 3D Image BG */}
        <div className="absolute inset-0 z-0 opacity-40">
          <img 
            src="/images/timeline_3d_path.png" 
            alt="3D Timeline Background" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-white/70 backdrop-blur-[2px]" />
        </div>

        <div className="container mx-auto max-w-7xl px-4 md:px-8 xl:px-0 relative z-10">
          
          {/* Metrics Row */}
          <div className="grid md:grid-cols-3 gap-8 mb-32">
            <MetricCard value="12" suffix="+" title="Điểm chạm trải nghiệm" desc="Bao gồm tiếp đón, đo khám, tư vấn và mô phỏng." />
            <MetricCard value="24" suffix="" title="Kịch bản audio guide" desc="Chuẩn hóa theo ngôn ngữ đời thường, dễ tiếp nhận." />
            <MetricCard value="1" suffix="s" title="Tốc độ tải mục tiêu" desc="Tối ưu hoạt động mượt mà trên desktop & di động." />
          </div>

          {/* Timeline Row */}
          <div className="text-center mb-16 px-4">
            <span className="text-blue-600 font-bold uppercase tracking-wider text-sm">Timeline phát triển</span>
            <h2 className="text-3xl md:text-5xl font-extrabold text-slate-900 mt-4 leading-tight">
              Lộ trình hoàn thiện trải nghiệm <br className="hidden md:block"/> từ nghiên cứu đến triển khai
            </h2>
          </div>

          <div className="relative mt-20">
            {/* The vertical tracking line */}
            <div className="absolute left-[28px] md:left-1/2 top-0 bottom-0 w-px bg-blue-200 transform -translate-x-1/2" />

            <div className="space-y-16">
              <TimelineStep 
                num="01" phase="Giai đoạn 01" align="left"
                title="Nghiên cứu tâm lý trước khám" 
                desc="Xác định các điểm gây lo lắng để ưu tiên nội dung cần giải thích bằng hình ảnh trực quan, thay vì chữ viết."
              />
              <TimelineStep 
                num="02" phase="Giai đoạn 02" align="right"
                title="Thiết kế bản đồ không gian" 
                desc="Dựng luồng tham quan 360 theo đúng hành trình thực tế của bệnh nhân tại bệnh viện, mô phỏng sinh động."
              />
              <TimelineStep 
                num="03" phase="Giai đoạn 03" align="left"
                title="Tối ưu nội dung và hiệu năng" 
                desc="Liên tục tinh chỉnh nhịp dẫn audio, bố cục thông tin và tốc độ tải để tăng mức độ an tâm cho người dùng."
              />
              <TimelineStep 
                num="04" phase="Giai đoạn 04" align="right"
                title="Mở rộng đa cơ sở" 
                desc="Chuẩn hóa hệ thống để có thể triển khai linh hoạt cho nhiều đơn vị y tế trong tương lai với kiến trúc mở."
              />
            </div>
          </div>
          
        </div>
      </section>

      {/* 
        =========================================================
        NỀN TẢNG ĐỊNH HƯỚNG
        =========================================================
      */}
      <section className="py-24 relative bg-slate-50 overflow-hidden">
        {/* Abstract Light Elements */}
        <div className="absolute inset-0 pointer-events-none opacity-40">
           <img 
            src="/images/vision_orb_3d.png" 
            alt="Vision Orb" 
            className="absolute top-1/2 left-1/2 min-w-full min-h-full object-cover transform -translate-x-1/2 -translate-y-1/2"
          />
          <div className="absolute inset-0 bg-white/70 backdrop-blur-2xl" />
        </div>

        <div className="container mx-auto max-w-7xl px-4 md:px-8 xl:px-0 relative z-10 text-center">
          <span className="text-blue-600 font-bold uppercase tracking-wider text-sm">Nền tảng định hướng</span>
          <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mt-4 leading-tight mb-16">
            Trục tư duy giúp OrcaX phát triển nhất quán
          </h2>

          <div className="grid md:grid-cols-2 gap-8 text-left">
            <motion.div 
              whileHover={{ y: -8 }}
              className="bg-white/80 backdrop-blur-xl border border-white p-10 rounded-3xl shadow-xl shadow-slate-200/50"
            >
              <div className="w-16 h-16 rounded-2xl bg-blue-100 flex items-center justify-center mb-6">
                <Users className="text-blue-600 w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-4">{SITE.about.mission}</h3>
              <p className="text-slate-600 leading-relaxed text-lg">
                Phổ cập trải nghiệm y tế thân thiện và nâng cao nhận thức bảo vệ sức khoẻ đôi mắt cho cộng đồng thông qua công nghệ kỹ thuật số trải nghiệm trực quan đỉnh cao.
              </p>
            </motion.div>

            <motion.div 
              whileHover={{ y: -8 }}
              className="bg-white/80 backdrop-blur-xl border border-white p-10 rounded-3xl shadow-xl shadow-slate-200/50"
            >
              <div className="w-16 h-16 rounded-2xl bg-cyan-100 flex items-center justify-center mb-6">
                <Focus className="text-cyan-600 w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-4">{SITE.about.vision}</h3>
              <p className="text-slate-600 leading-relaxed text-lg">
                Trở thành nền tảng y tế số tiên phong tại Việt Nam, kiến tạo sự kết nối liền mạch, an tâm và minh bạch tuyệt đối giữa người bệnh và bệnh viện thông qua ngôn ngữ hình ảnh.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Bottom (Giao diện Light, Glassmorphism, Premium) */}
      <section className="py-24 relative overflow-hidden bg-white">
        <div className="absolute inset-0 pointer-events-none z-0">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] md:w-[50vw] md:h-[50vw] bg-blue-50 rounded-full blur-3xl opacity-60 flex-shrink-0" />
        </div>
        
        <div className="container mx-auto max-w-4xl px-4 relative z-10 text-center bg-white/60 backdrop-blur-3xl border border-white/80 p-12 md:p-16 rounded-[3rem] shadow-2xl shadow-blue-900/5">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-blue-600 mb-8 shadow-lg shadow-blue-500/30">
            <ArrowRight className="text-white w-10 h-10" />
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-6 tracking-tight">
            Sẵn sàng bước vào <br className="hidden md:block"/> không gian số?
          </h2>
          <p className="text-lg text-slate-600 mb-10 max-w-xl mx-auto">
            Hãy bắt đầu hành trình trải nghiệm y tế hoàn toàn mới. Nơi sự thấu hiểu và công nghệ hòa quyện để mang lại sự an tâm tuyệt đối cho bạn.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/trai-nghiem" className="group relative inline-flex items-center justify-center">
              <div className="absolute inset-0 bg-blue-500 rounded-full blur-md opacity-40 group-hover:opacity-60 transition duration-500"></div>
              <div className="relative inline-flex items-center justify-center px-10 py-4 bg-blue-600 text-white rounded-full font-bold text-lg hover:bg-blue-500 transition-all shadow-xl w-full sm:w-auto">
                Khám phá tour 360°
              </div>
            </Link>
            <Link href="/dat-lich" className="px-10 py-4 bg-white text-slate-800 border border-slate-200 rounded-full font-bold text-lg hover:bg-slate-50 hover:border-slate-300 hover:shadow-lg transition-all w-full sm:w-auto">
              Đặt lịch tư vấn
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

// ------------------------------------------------------------------------------------------
// Helper Components
// ------------------------------------------------------------------------------------------

function FeatureCard({ icon, title, label, desc }: { icon: React.ReactNode, title: string, label: string, desc: string }) {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="bg-white rounded-3xl p-8 border border-slate-100 shadow-lg shadow-slate-200/40 relative overflow-hidden group"
    >
      <div className="flex justify-between items-start mb-6">
        <div className="p-3 bg-slate-50 rounded-2xl group-hover:bg-blue-50 transition-colors">
          {icon}
        </div>
        <span className="text-sm font-black text-slate-200 group-hover:text-slate-300 transition-colors pointer-events-none">{label}</span>
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
      <p className="text-slate-500 leading-relaxed text-sm md:text-base">
        {desc}
      </p>
    </motion.div>
  );
}

function MetricCard({ value, suffix, title, desc }: { value: string, suffix: string, title: string, desc: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      className="bg-white/80 backdrop-blur-xl rounded-2xl p-8 border border-white shadow-xl shadow-slate-200/50 text-center hover:-translate-y-2 transition-transform duration-500"
    >
      <div className="flex items-baseline justify-center gap-1 mb-4">
        <span className="text-6xl font-black text-blue-600 tracking-tighter">
          {value}
        </span>
        <span className="text-3xl font-bold text-cyan-500">{suffix}</span>
      </div>
      <h4 className="text-lg font-bold text-slate-900 mb-2">{title}</h4>
      <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
    </motion.div>
  );
}

function TimelineStep({ num, phase, title, desc, align }: { num: string, phase: string, title: string, desc: string, align: "left" | "right" }) {
  return (
    <div className="relative flex flex-col md:flex-row md:items-center w-full group">
      {/* Node Dot */}
      <div className="absolute left-[28px] md:left-1/2 w-4 h-4 rounded-full bg-blue-500 transform -translate-x-1/2 md:translate-x-[-50%] z-10 shadow-[0_0_15px_rgba(59,130,246,0.6)] group-hover:scale-150 transition-transform duration-300" />
      
      {/* Left side empty or content depending on align */}
      <div className={`md:w-1/2 w-full pl-20 md:pl-0 flex ${align === "left" ? "md:justify-end md:pr-12" : "md:justify-start md:pl-12 order-last"} `}>
        <motion.div 
          initial={{ opacity: 0, x: align === "left" ? -50 : 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          className="bg-white/80 backdrop-blur-xl border border-white rounded-2xl p-6 md:p-8 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-blue-200/60 transition-all w-full max-w-lg group-hover:-translate-y-1"
        >
          <div className="flex items-center gap-4 mb-3">
            <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-bold tracking-wider uppercase border border-blue-100">
              {phase}
            </span>
          </div>
          <h4 className="text-xl font-bold text-slate-900 mb-3 flex items-center gap-3">
            <span className="text-blue-400 font-mono text-sm">{num}.</span>
            {title}
          </h4>
          <p className="text-slate-600 leading-relaxed text-sm md:text-base">
            {desc}
          </p>
        </motion.div>
      </div>
      
      {/* Ghost spacer to keep layout balanced */}
      <div className="hidden md:block md:w-1/2" />
    </div>
  );
}
