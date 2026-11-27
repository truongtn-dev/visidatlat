"use client";

import { Gamepad2, ArrowLeft, Trophy, Activity, ShieldCheck, Heart, Zap, Medal, Monitor, Smartphone, ArrowRight, Target, Star, User, CheckCircle2, MousePointer2 } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { fetchScoresFromGoogleSheets } from "@/lib/webhook";

const NutritionMatchGame = dynamic(() => import("@/components/NutritionMatchGame"), { ssr: false });

export default function NutritionMatchPage() {
  const [topScores, setTopScores] = useState<any[]>([]);
  const [totalEntries, setTotalEntries] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadScores = async () => {
      try {
        let scores = await fetchScoresFromGoogleSheets();
        if (!Array.isArray(scores)) scores = [];

        const processedScores = scores.filter((s: any) => s && s.category === "dinh-duong-match-3");
        
        const topStatsMap: Record<string, any> = {};
        processedScores.forEach((s: any) => {
          const phone = String(s.phone || "").trim();
          const score = Number(s.score || 0);
          if (!topStatsMap[phone] || score > topStatsMap[phone].score) {
            topStatsMap[phone] = { name: s.name || "Chiến binh OrcaX", score, phone };
          }
        });

        const sorted = Object.values(topStatsMap)
          .sort((a, b) => b.score - a.score)
          .slice(0, 5);
          
        setTopScores(sorted);
        setTotalEntries(Object.keys(topStatsMap).length);
      } catch (e) {
        console.error("Leaderboard error:", e);
      } finally {
        setLoading(false);
      }
    };
    loadScores();
  }, []);

  const gameSchema = {
    "@context": "https://schema.org",
    "@type": "VideoGame",
    "name": "Dinh dưỡng Ghép đôi - OrcaX Candy Dash",
    "description": "Trò chơi ghép 3 thực phẩm bổ dưỡng giúp rèn luyện trí nhớ và nhận diện dinh dưỡng tốt cho mắt.",
    "genre": ["Educational", "Puzzle"],
    "author": {
      "@type": "Organization",
      "name": "OrcaX Team"
    },
    "provider": {
      "@type": "Organization",
      "name": "Bệnh viện mắt VISI"
    },
    "url": "https://visi.orcax.vn/minigame/dinh-duong-ghep-doi",
    "image": "https://visi.orcax.vn/images/journey/step1.png",
    "applicationCategory": "EducationalGame",
    "operatingSystem": "Web browser"
  };

  return (
    <main className="min-h-screen bg-white text-slate-900 selection:bg-blue-100 italic-none">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(gameSchema) }}
      />
      <div className="h-40 lg:h-44" />

      <div className="container mx-auto px-4 max-w-5xl pb-24">
        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-8 animate-in fade-in slide-in-from-top-4 duration-700">
            <div className="space-y-6">
                <nav>
                  <Link href="/minigame" className="inline-flex items-center gap-2 text-slate-400 hover:text-blue-600 transition-all font-black text-[10px] uppercase tracking-[0.2em] group">
                    <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1" /> Quay lại Hub Trò chơi
                  </Link>
                </nav>
                <div className="flex items-start gap-4 md:gap-6">
                    <div className="w-14 h-14 md:w-16 md:h-16 bg-blue-600 text-white rounded-2xl md:rounded-[22px] flex items-center justify-center shadow-xl shadow-blue-100 shrink-0">
                      <Target className="w-8 h-8 md:w-9 md:h-9" />
                    </div>
                    <div>
                      <h1 className="text-3xl md:text-5xl font-black tracking-tighter uppercase leading-[0.85] mb-3">Dinh dưỡng <br/><span className="text-blue-600">Ghép đôi</span></h1>
                      <div className="flex flex-wrap items-center gap-2 md:gap-3">
                         <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-widest border border-blue-100/50">Candy Dash</span>
                         <span className="text-slate-200 font-light px-1 hidden sm:inline">|</span>
                         <span className="text-slate-400 font-bold text-[9px] md:text-[10px] uppercase tracking-widest flex items-center gap-1.5">
                           <Activity className="w-3 h-3 md:w-3.5 md:h-3.5" /> Logic Thị giác
                         </span>
                      </div>
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap gap-3 md:gap-4">
               <div className="flex-1 bg-white p-4 md:p-5 rounded-[24px] md:rounded-[28px] border border-slate-100 shadow-sm flex items-center gap-4 md:gap-5 pr-6 md:pr-8 min-w-[140px]">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-amber-50 flex items-center justify-center">
                     <Trophy className="w-5 h-5 md:w-6 md:h-6 text-amber-500" />
                  </div>
                  <div>
                     <p className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Kỷ lục</p>
                     <p className="text-lg md:text-2xl font-black tabular-nums">{loading ? "..." : (topScores[0]?.score || "0")}</p>
                  </div>
               </div>
               
               <div className="flex-1 bg-white p-4 md:p-5 rounded-[24px] md:rounded-[28px] border border-slate-100 shadow-sm flex items-center gap-4 md:gap-5 pr-6 md:pr-8 min-w-[140px]">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-blue-50 flex items-center justify-center">
                     <User className="w-5 h-5 md:w-6 md:h-6 text-blue-600" />
                  </div>
                  <div>
                     <p className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Người tham gia</p>
                     <p className="text-lg md:text-2xl font-black tabular-nums">{loading ? "..." : totalEntries.toLocaleString()}</p>
                  </div>
               </div>
            </div>
        </header>

        <section className="mb-12 grid lg:grid-cols-2 gap-6 md:gap-8 items-stretch animate-in fade-in slide-in-from-bottom-4 duration-700">
          <article className="bg-[#F8FAFF] rounded-[32px] md:rounded-[40px] p-6 md:p-10 border border-blue-50/50 shadow-sm flex flex-col justify-between overflow-hidden relative">
            <div className="space-y-6 md:space-y-8 relative z-10">
              <div className="flex flex-col gap-3 md:gap-4">
                <div className="w-12 h-12 md:w-14 md:h-14 bg-white rounded-xl md:rounded-[24px] flex items-center justify-center text-blue-600 shadow-sm border border-blue-100/50">
                  <Zap className="w-6 h-6 md:w-7 md:h-7" />
                </div>
                <h2 className="text-xl md:text-3xl font-black uppercase tracking-tighter leading-[1.1] text-slate-900">
                  Cách <span className="text-blue-600">ghi điểm</span>
                </h2>
              </div>
              
              <div className="grid gap-4">
                <div className="flex items-center gap-4 bg-white/60 backdrop-blur-sm p-4 rounded-2xl border border-white">
                  <div className="w-10 h-10 rounded-xl bg-blue-600 flex shrink-0 items-center justify-center shadow-sm text-white">
                    <MousePointer2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase text-blue-600 tracking-wider mb-0.5">Cách chơi</p>
                    <p className="text-[11px] font-bold text-slate-600 leading-tight">Nhấn vào 1 món, sau đó nhấn món bên cạnh để hoán đổi & tạo chuỗi 3.</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 bg-white/60 backdrop-blur-sm p-4 rounded-2xl border border-white">
                  <div className="w-10 h-10 rounded-xl bg-white flex shrink-0 items-center justify-center shadow-xs border border-slate-50 text-emerald-500">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase text-blue-600 tracking-wider mb-0.5">Ghép Đồ Ngon</p>
                    <p className="text-[11px] font-bold text-slate-500 leading-tight">Nhóm &quot;Nên ăn&quot; mang lại +150 điểm cho mỗi bộ 3.</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 bg-white/60 backdrop-blur-sm p-4 rounded-2xl border border-white">
                  <div className="w-10 h-10 rounded-xl bg-white flex shrink-0 items-center justify-center shadow-xs border border-slate-50 text-amber-500">
                    <Activity className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase text-blue-600 tracking-wider mb-0.5">Ghép Đồ Hạn Chế</p>
                    <p className="text-[11px] font-bold text-slate-500 leading-tight">Nhóm &quot;Cần tránh&quot; chỉ mang lại +50 điểm.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-100/10 blur-[60px] rounded-full -mr-16 -mt-16" />
          </article>

          <article className="group relative bg-white rounded-[40px] p-8 md:p-10 border border-slate-100 shadow-xl shadow-blue-500/5 hover:shadow-2xl transition-all duration-500 overflow-hidden flex flex-col justify-between">
            {/* Background Texture Decorations */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50/50 rounded-full blur-3xl -mr-32 -mt-32 transition-transform group-hover:scale-110 duration-700" />
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-indigo-50/30 rounded-full blur-2xl" />
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#3b82f6 1px, transparent 1px)', backgroundSize: '24px 24px' }} />

            <div className="relative z-10 space-y-8">
              <div className="flex items-center gap-5">
                <div className="relative">
                  <div className="w-16 h-16 bg-blue-600 rounded-3xl flex items-center justify-center text-white shadow-lg shadow-blue-200 group-hover:rotate-12 transition-transform duration-500">
                    <ShieldCheck className="w-8 h-8" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 border-4 border-white rounded-full" />
                </div>
                <div>
                  <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight leading-none text-slate-900">
                    CHINH PHỤC <br />
                    <span className="text-blue-600">10 CỘT MỐC</span>
                  </h2>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Hành trình huyền thoại</p>
                </div>
              </div>

              <div className="space-y-6">
                <p className="text-sm font-bold text-slate-500 leading-relaxed italic border-l-4 border-blue-100 pl-4">
                  Càng lên cao, mục tiêu điểm càng lớn và số lượt đi càng hạn hẹp. Bạn có đủ khả năng để lọt vào &quot;Đền thờ Huyền thoại&quot; tại Màn 10?
                </p>

                <div className="relative py-4 px-2 bg-slate-50/50 rounded-3xl border border-slate-100/50">
                  <div className="flex items-center justify-between relative">
                    <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-blue-100 rounded-full" />
                    {[1, 5, 10].map((level, i) => (
                      <div key={i} className="relative z-10 flex flex-col items-center">
                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-xs border-4 border-white shadow-sm transition-all ${
                          level === 10 ? 'bg-amber-500 text-white scale-125 shadow-amber-200' : 'bg-white text-blue-600'
                        }`}>
                          {level}
                        </div>
                        <span className="text-[8px] font-black text-slate-400 uppercase mt-2 tracking-tighter">LV.{level}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-8 flex items-center gap-2 text-blue-600">
              <span className="h-px flex-1 bg-gradient-to-r from-blue-600/20 to-transparent" />
              <Star className="w-4 h-4 fill-blue-600" />
              <Star className="w-4 h-4 fill-blue-600" />
              <Star className="w-4 h-4 fill-blue-600" />
              <span className="h-px flex-1 bg-gradient-to-l from-blue-600/20 to-transparent" />
            </div>
          </article>
        </section>

        <section className="relative mb-20 animate-in zoom-in-95 duration-1000">
           <NutritionMatchGame />
        </section>

        {/* Global Leaderboard - Refined style */}
        <section className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-1000">
           <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
              <div className="space-y-1">
                <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight">Bảng Vàng Dinh dưỡng</h2>
                <p className="text-slate-400 font-medium text-[10px] md:text-xs">Dữ liệu được xác thực và cập nhật thời gian thực</p>
              </div>
              <div className="bg-slate-100 px-4 py-2 rounded-2xl flex items-center gap-2 self-start md:self-center">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[8px] md:text-[9px] font-black text-slate-500 uppercase tracking-widest">Live Syncing</span>
              </div>
           </div>

           <div className="grid grid-cols-1 gap-4">
              {(loading ? Array(5).fill({}) : (topScores.length > 0 ? topScores : Array(2).fill({}))).map((player: any, i) => (
                <div key={i} className={`group bg-white border border-slate-100 p-5 md:p-6 rounded-[24px] md:rounded-[32px] flex items-center justify-between hover:border-blue-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300`}>
                   <div className="flex items-center gap-4 md:gap-6">
                      <div className={`w-8 h-8 md:w-10 md:h-10 rounded-xl md:rounded-2xl flex items-center justify-center font-black text-xs md:text-sm border shadow-xs ${
                        i === 0 ? 'bg-amber-500 border-amber-600 text-white' : 
                        i === 1 ? 'bg-slate-200 border-slate-300 text-slate-600' :
                        i === 2 ? 'bg-orange-100 border-orange-200 text-orange-700' :
                        'bg-slate-50 border-slate-100 text-slate-400'
                      }`}>
                        {i + 1}
                      </div>
                      <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-slate-50 flex items-center justify-center overflow-hidden border border-slate-100 group-hover:scale-105 transition-transform">
                         {!loading && <Image src={`/images/NPC/${4 + (i % 3)}.png`} alt="NPC Chiến binh OrcaX" width={45} height={45} className="object-contain" />}
                         {loading && <div className="w-full h-full bg-slate-100" />}
                      </div>
                      <div className="space-y-0.5">
                        <p className="font-black text-slate-900 group-hover:text-blue-600 transition-colors flex items-center gap-2 text-sm md:text-base">
                          {loading ? "Đang truy xuất..." : (player.name || "Sứ giả OrcaX")}
                          {!loading && player.phone && (
                            <span className="hidden sm:inline text-[9px] md:text-[10px] text-slate-300 font-medium">
                              (***{player.phone.slice(-3)})
                            </span>
                          )}
                        </p>
                        <p className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-widest italic">
                          {!loading && player.score ? `Huyền thoại Match-3` : "Đang chờ ghi danh"}
                        </p>
                      </div>
                   </div>
                   <div className="text-right">
                      <p className="text-2xl md:text-3xl font-black text-blue-600 tabular-nums tracking-tighter">
                        {loading ? "---" : (Number(player.score) || 0).toLocaleString()}
                      </p>
                      <p className="text-[8px] md:text-[9px] font-black text-emerald-500 uppercase tracking-widest flex items-center justify-end gap-1">
                        <ShieldCheck className="w-2.5 h-2.5" /> Verified
                      </p>
                   </div>
                </div>
              ))}
           </div>
        </section>
      </div>
    </main>
  );
}
