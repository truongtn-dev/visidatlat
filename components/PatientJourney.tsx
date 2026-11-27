"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Plus,
  ArrowRight,
  ChevronRight,
  GitBranch,
  Info,
  Clock,
  CheckCircle2,
  MoveRight,
  Sparkles,
  MousePointer2
} from "lucide-react";
import RevealOnScroll from "./RevealOnScroll";

const LINEAR_STEPS = [
  {
    id: "01",
    title: "Đo mắt",
    image: "/images/journey/step1.png",
    color: "#2563eb",
    bg: "bg-blue-50/50",
    border: "border-blue-100",
    desc: "Bước đầu tiên: Kiểm tra độ mắt"
  },
  {
    id: "02",
    title: "Thử kính",
    image: "/images/journey/step2.png",
    color: "#0891b2",
    bg: "bg-cyan-50/50",
    border: "border-cyan-100",
    desc: "Bước 2: Chọn kính phù hợp"
  },
  {
    id: "03",
    title: "Bác sĩ khám",
    image: "/images/journey/step3.png",
    color: "#3b82f6",
    bg: "bg-blue-100/30",
    border: "border-blue-200",
    desc: "Bước 3: Gặp bác sĩ chuyên khoa"
  },
  {
    id: "04",
    title: "Xét nghiệm",
    image: "/images/journey/step4.png",
    color: "#0284c7",
    bg: "bg-sky-50/50",
    border: "border-sky-100",
    desc: "Bước 4: Kiểm tra chuyên sâu"
  },
  {
    id: "05",
    title: "Kết quả",
    image: "/images/journey/step5.png",
    color: "#1d4ed8",
    bg: "bg-indigo-50/30",
    border: "border-indigo-100",
    desc: "Bước 5: Nghe bác sĩ chẩn đoán"
  }
];

const SURGERY_FLOW = [
  {
    id: "06",
    title: "Phẫu thuật mắt",
    image: "/images/journey/step6b.png",
    color: "#2563eb",
    bg: "bg-blue-50",
    desc: "Chỉ định phẫu thuật"
  },
  {
    id: "07",
    title: "Đặt lịch",
    image: "/images/journey/step7.png",
    color: "#0891b2",
    bg: "bg-cyan-50",
    desc: "Hẹn ngày giờ phẫu thuật"
  },
  {
    id: "08",
    title: "Thủ tục",
    image: "/images/journey/step8.png",
    color: "#475569",
    bg: "bg-slate-50",
    desc: "Hoàn tất giấy tờ"
  }
];

export default function PatientJourney() {
  return (
    <section className="section patient-journey-v5 bg-[#f8fafc] py-24 px-4 overflow-hidden relative font-sans">
      {/* Soft Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-40">
        <div className="absolute top-[5%] right-[10%] w-[30%] h-[30%] bg-blue-100 rounded-full blur-[120px]" />
        <div className="absolute bottom-[20%] left-[5%] w-[40%] h-[40%] bg-cyan-100 rounded-full blur-[140px]" />
        <div className="absolute top-[40%] left-[20%] w-[20%] h-[20%] bg-blue-50 rounded-full blur-[100px]" />
      </div>

      <div className="container mx-auto relative z-10">
        {/* Header - Very Clean & Friendly */}
        <div className="text-center mb-24 max-w-4xl mx-auto">
          <RevealOnScroll>
            <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-white text-blue-600 border border-blue-200 mb-8 shadow-sm">
              <Sparkles className="w-4 h-4 text-blue-500 animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">Quy trình chuẩn nhãn khoa</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-black text-slate-800 leading-[1.1] mb-6 tracking-tight">
              Sơ Đồ <span className="text-blue-600">5 Bước Đơn Giản</span> <br />
              <span className="text-slate-800">Cho Cả Gia Đình</span>
            </h2>
            <p className="text-lg md:text-xl text-slate-500/80 font-medium max-w-xl mx-auto leading-relaxed">
              Bạn chỉ cần đi theo các hình ảnh 3D dưới đây. <br />
              Mọi thứ đều rõ ràng, không cần đọc chữ vẫn hiểu!
            </p>
          </RevealOnScroll>
        </div>

        {/* Phase 1: 5 First Steps */}
        <div className="max-w-7xl mx-auto mb-20">
          <div className="relative grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {/* Animated Connector Path */}
            <div className="absolute top-[40%] left-0 w-full h-2 hidden lg:block opacity-20">
              <div className="w-full h-full bg-blue-200 rounded-full" />
            </div>

            {LINEAR_STEPS.map((step, idx) => (
              <RevealOnScroll key={step.id} style={{ transitionDelay: `${idx * 150}ms` }}>
                <div className="group relative bg-white border border-slate-100 rounded-[3rem] p-6 h-full transition-all duration-700 hover:shadow-[0_40px_80px_-20px_rgba(15,23,42,0.1)] hover:-translate-y-4 text-center">

                  {/* Step ID Bubble */}
                  <div className={`w-14 h-14 rounded-[1.5rem] ${step.bg} ${step.border} border-2 flex items-center justify-center text-xl font-black mx-auto mb-8 shadow-inner`} style={{ color: step.color }}>
                    {step.id}
                  </div>

                  {/* 3D friendly Asset */}
                  <div className="relative w-40 h-40 mx-auto mb-10 group-hover:scale-125 group-hover:rotate-6 transition-transform duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)]">
                    <div className="absolute inset-0 bg-gradient-to-br from-white to-slate-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity blur-2xl" />
                    <Image
                      src={step.image}
                      alt={step.title}
                      fill
                      sizes="(max-width: 768px) 80vw, (max-width: 1024px) 30vw, 18vw"
                      className="object-contain relative z-10"
                    />
                  </div>

                  <h3 className="text-2xl font-black text-slate-800 mb-2 uppercase tracking-tighter">{step.title}</h3>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{step.desc}</div>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>

        {/* Path Split Divider */}
        <div className="flex flex-col items-center justify-center mb-20">
          <div className="h-20 w-[2px] bg-gradient-to-b from-slate-200 to-blue-400 mb-6" />
          <div className="px-8 py-3 bg-blue-600 text-white rounded-full text-xs font-black uppercase tracking-[0.3em] shadow-xl shadow-blue-500/20">
            Lựa chọn lối đi
          </div>
        </div>

        {/* Phase 2: Branching */}
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_2.5fr] gap-8">

          {/* Lựa chọn 1: Ngoại trú */}
          <RevealOnScroll>
            <div className="group relative bg-white border-4 border-blue-100 rounded-[3.5rem] p-10 h-full overflow-hidden transition-all duration-500 hover:border-blue-400/30 hover:shadow-2xl">
              <div className="absolute top-0 right-0 p-6 opacity-10">
                <CheckCircle2 className="w-32 h-32 text-blue-500" />
              </div>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest mb-10">
                Lối đi 1: Ngoại trú
              </div>
              <div className="relative w-48 h-48 mx-auto mb-10 group-hover:translate-x-4 transition-transform duration-700">
                <Image
                  src="/images/journey/step6a.png"
                  alt="Prescription"
                  fill
                  sizes="(max-width: 768px) 80vw, (max-width: 1024px) 35vw, 25vw"
                  className="object-contain"
                />
              </div>
              <h3 className="text-3xl font-black text-slate-800 uppercase mb-4 leading-none">Chăm sóc tại nhà</h3>
              <p className="text-slate-500 font-bold text-sm leading-relaxed mb-10">Bạn nhận toa thuốc và về nhà nghỉ ngơi theo hướng dẫn của bác sĩ.</p>

              <div className="flex items-center gap-3 text-blue-600 font-black text-xs uppercase tracking-widest border-t border-blue-50 pt-8">
                <MousePointer2 className="w-4 h-4 animate-bounce" />
                <span>Hoàn tất tại đây</span>
              </div>
            </div>
          </RevealOnScroll>

          {/* Lựa chọn 2: Phẫu thuật */}
          <RevealOnScroll>
            <div className="bg-white border border-slate-200 rounded-[3.5rem] p-10 relative shadow-sm">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest mb-10">
                Lối đi 2: Phẫu thuật
              </div>

              <div className="flex flex-col md:flex-row items-center justify-between mb-16 px-4">
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 rounded-[2rem] bg-blue-100 flex items-center justify-center text-blue-600 shadow-inner">
                    <GitBranch className="w-10 h-10" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-black text-slate-800 uppercase leading-none mb-2">Quy trình điều trị</h3>
                    <div className="flex items-center gap-2 text-slate-400 font-black text-xs uppercase">
                      <Clock className="w-4 h-4" />
                      <span>Hoàn tất ngay trong ngày</span>
                    </div>
                  </div>
                </div>
                <div className="hidden md:block">
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 text-slate-400 flex items-center gap-3">
                    <Info className="w-5 h-5 text-blue-500" />
                    <span className="text-[10px] font-bold uppercase">An toàn - Hiện đại</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {SURGERY_FLOW.map((step, idx) => (
                  <div key={step.id} className="group bg-slate-50/50 rounded-[2.5rem] p-8 text-center border border-white hover:bg-white hover:shadow-xl transition-all duration-500">
                    <div className="relative w-28 h-28 mx-auto mb-8 group-hover:scale-110 transition-transform">
                      <Image
                        src={step.image}
                        alt={step.title}
                        fill
                        sizes="(max-width: 768px) 70vw, (max-width: 1024px) 28vw, 18vw"
                        className="object-contain"
                      />
                    </div>
                    <h4 className="text-xl font-black text-slate-800 uppercase mb-2">{step.title}</h4>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{step.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </RevealOnScroll>
        </div>

        {/* Global Footer Area - LIGHT MODE VERSION */}
        <RevealOnScroll className="mt-24">
          <div className="max-w-7xl mx-auto rounded-[4rem] bg-white border border-slate-100 shadow-[0_50px_120px_-30px_rgba(15,23,42,0.1)] p-10 md:p-16 relative overflow-hidden">
            {/* Decorative blob */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl opacity-50" />

            <div className="flex flex-col lg:flex-row items-center justify-between gap-12 relative z-10">
              <div className="flex items-center gap-10 text-center md:text-left">
                <div className="w-24 h-24 rounded-[2.5rem] bg-blue-600 flex items-center justify-center text-white shrink-0 shadow-2xl shadow-blue-500/40">
                  <Info className="w-10 h-10" />
                </div>
                <div>
                  <h3 className="text-4xl font-black text-slate-800 uppercase tracking-tighter mb-4 leading-none">Thông Tin Quan Trọng</h3>
                  <p className="text-slate-500 font-bold text-lg leading-relaxed max-w-xl italic">
                    Quy trình nội trú được xuất viện trước <span className="text-blue-600 font-black">18:00</span> trong ngày. <br />
                    Mọi thắc mắc hãy yêu cầu nhân viên hỗ trợ ngay.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
                <Link href="/dat-lich" className="group bg-blue-600 text-white px-12 py-6 rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-blue-500/40 hover:bg-blue-700 transition-all flex items-center justify-center gap-3">
                  <span>Đặt lịch ngay</span>
                  <MoveRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
                </Link>
                <Link href="/lien-he" className="bg-slate-50 text-slate-800 px-12 py-6 rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] border border-slate-200 hover:bg-white hover:shadow-lg transition-all text-center">
                  Gọi tư vấn
                </Link>
              </div>
            </div>
          </div>
        </RevealOnScroll>
      </div>

      <style jsx>{`
        .patient-journey-v5 {
          font-family: var(--font-google-sans);
        }
        @keyframes friendlyFloat {
           0%, 100% { transform: translateY(0) rotate(0); }
           50% { transform: translateY(-10px) rotate(2deg); }
        }
        .group:hover img {
           animation: friendlyFloat 4s ease-in-out infinite;
        }
      `}</style>
    </section>
  );
}
