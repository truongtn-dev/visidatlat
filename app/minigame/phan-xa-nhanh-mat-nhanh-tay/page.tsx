"use client";

import { Gamepad2, ArrowLeft, Trophy, Activity, ShieldCheck, Heart, Zap, Medal, Monitor, Smartphone, ArrowRight, Target, Star, User, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";

const EyeFoodGame = dynamic(() => import("@/components/EyeFoodGame"), { ssr: false });
import { fetchScoresFromGoogleSheets } from "@/lib/webhook";

export default function EyeFoodGamePage() {
  const [topScores, setTopScores] = useState<any[]>([]);
  const [totalEntries, setTotalEntries] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadScores = async () => {
      try {
        let scores = await fetchScoresFromGoogleSheets();
        if (!Array.isArray(scores)) {
          console.log("No top scores found or invalid format");
          scores = [];
        }

        const processedScores = scores.map((s: any) => {
          if (s.raw) {
            try { return JSON.parse(s.raw); } catch (e) { return s; }
          }
          return s;
        });

        const filtered = processedScores.filter((s: any) => s && s.category === "phan-xa-nhanh-mat-nhanh-tay");
        
        const topStatsMap: Record<string, { name: string; score: number; phone: string }> = {};
        filtered.forEach((s: any) => {
          const phone = String(s.phone || s["Phone Number"] || "").trim();
          const score = Number(s.score || s.Score || 0);
          if (!topStatsMap[phone] || score > topStatsMap[phone].score) {
            topStatsMap[phone] = {
              name: s.name || s["Player Name"] || "Chiến binh OrcaX",
              score: score,
              phone: phone
            };
          }
        });

        const sorted = Object.values(topStatsMap)
          .sort((a, b) => b.score - a.score)
          .slice(0, 5);
          
        const uniqueParticipantsCount = Object.keys(topStatsMap).length;
        setTopScores(sorted);
        setTotalEntries(uniqueParticipantsCount);
      } catch (e) {
        console.error("Leaderboard load error:", e);
      } finally {
        setLoading(false);
      }
    };
    loadScores();
  }, []);

  const gameSchema = {
    "@context": "https://schema.org",
    "@type": "VideoGame",
    "name": "Nhanh mắt Nhanh tay",
    "description": "Trò chơi phản xạ nhãn khoa giúp nhận diện dinh dưỡng có lợi cho mắt.",
    "genre": ["Educational", "Training"],
    "author": {
      "@type": "Organization",
      "name": "OrcaX Team - FPT Cần Thơ"
    },
    "provider": {
      "@type": "Organization",
      "name": "Bệnh viện mắt VISI Đà Lạt"
    },
    "url": "https://visi.orcax.vn/minigame/phan-xa-nhanh-mat-nhanh-tay",
    "image": "https://visi.orcax.vn/images/journey/step6b.png",
    "applicationCategory": "EducationalGame",
    "operatingSystem": "Web browser"
  };

  return (
    <main className="min-h-screen bg-white text-slate-900 selection:bg-blue-100 italic-none">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(gameSchema) }}
      />
      {/* Spacer for Header - Ensuring no overlap with fixed navbar */}
      <div className="h-40 lg:h-44" />

      <div className="container mx-auto px-4 max-w-5xl pb-20">
        {/* Header Section - Modern & SEO Optimized */}
        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-8 animate-in fade-in slide-in-from-top-4 duration-700">
            <div className="space-y-6">
                <nav aria-label="Breadcrumb">
                  <Link href="/minigame" className="inline-flex items-center gap-2 text-slate-400 hover:text-blue-600 transition-all font-bold text-[10px] uppercase tracking-[0.2em] group">
                    <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
                    Quay lại Hub Trò chơi
                  </Link>
                </nav>
                <div className="flex items-start gap-6">
                    <div className="w-16 h-16 bg-blue-600 text-white rounded-[22px] flex items-center justify-center shadow-xl shadow-blue-100 shrink-0">
                      <Gamepad2 className="w-9 h-9" />
                    </div>
                    <div>
                      <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-[0.85] mb-3">Nhanh mắt <br/><span className="text-blue-600">Nhanh tay</span></h1>
                      <div className="flex flex-wrap items-center gap-3">
                         <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100/50">Phản xạ Y khoa</span>
                         <span className="text-slate-300 font-light px-1">|</span>
                         <span className="text-slate-400 font-bold text-[10px] uppercase tracking-widest flex items-center gap-1.5">
                           <ShieldCheck className="w-3.5 h-3.5" /> Chăm sóc mắt sau mổ
                         </span>
                      </div>
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap gap-4">
               <div className="bg-white p-5 rounded-[28px] border border-slate-100 shadow-sm flex items-center gap-5 pr-8 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center">
                     <Trophy className="w-6 h-6 text-amber-500" />
                  </div>
                  <div>
                     <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Kỷ lục tuần</p>
                     <p className="text-2xl font-black tabular-nums">{loading ? "..." : (topScores[0]?.score || "0")}</p>
                  </div>
               </div>
               
               <div className="bg-white p-5 rounded-[28px] border border-slate-100 shadow-sm flex items-center gap-5 pr-8 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center">
                     <User className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                     <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Người tham gia</p>
                     <p className="text-2xl font-black tabular-nums">{loading ? "..." : totalEntries.toLocaleString()}</p>
                  </div>
               </div>
            </div>
        </header>

        {/* --- REFINED INFOGRAPHIC SECTION --- */}
        <section className="mb-16 grid lg:grid-cols-2 gap-8 items-stretch">
          {/* Card 1: Medical Food Groups */}
          <article className="bg-white rounded-[40px] p-8 md:p-10 border border-slate-100 shadow-sm hover:border-blue-100 transition-all group overflow-hidden relative">
            <div className="flex flex-col gap-4 mb-10">
              <div className="w-14 h-14 bg-blue-50 rounded-[24px] flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500 shadow-sm border border-blue-100/30">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tighter leading-[1.1] text-slate-900">
                Dinh dưỡng <span className="text-blue-600">Phục hồi</span>
              </h2>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="bg-emerald-50/40 p-6 rounded-[32px] border border-emerald-100/30 flex flex-col justify-between">
                <div>
                   <p className="text-emerald-700 text-[10px] font-black uppercase mb-4 flex items-center gap-2">
                     <CheckCircle2 className="w-3.5 h-3.5" /> Nên Hứng
                   </p>
                   <div className="flex flex-wrap gap-2 mb-4">
                     {["Cá hồi", "Cà rốt", "Hoa quả"].map(t => (
                       <span key={t} className="px-3 py-1.5 bg-white rounded-xl text-[10px] font-black border border-emerald-100 text-emerald-700 uppercase shadow-xs">{t}</span>
                     ))}
                   </div>
                </div>
                <p className="text-[10px] text-slate-500 font-bold leading-relaxed">Giàu Vitamin A giúp giác mạc hồi phục.</p>
              </div>

              <div className="bg-red-50/40 p-6 rounded-[32px] border border-red-100/30 flex flex-col justify-between">
                <div>
                   <p className="text-red-700 text-[10px] font-black uppercase mb-4 flex items-center gap-2">
                     <Activity className="w-3.5 h-3.5" /> Cần Tránh
                   </p>
                   <div className="flex flex-wrap gap-2 mb-4">
                     {["Thịt bò", "Rau muống", "Đồ nếp"].map(t => (
                       <span key={t} className="px-3 py-1.5 bg-white rounded-xl text-[10px] font-black border border-red-100 text-red-700 uppercase shadow-xs">{t}</span>
                     ))}
                   </div>
                </div>
                <p className="text-[10px] text-slate-500 font-bold leading-relaxed">Dễ gây sẹo lồi hoặc kích ứng vết mổ.</p>
              </div>
            </div>
          </article>

          <article className="bg-[#F8FAFF] rounded-[40px] p-8 md:p-10 border border-blue-50/50 shadow-sm flex flex-col justify-between overflow-hidden relative">
            <div className="space-y-8 relative z-10">
              <div className="flex flex-col gap-4">
                <div className="w-14 h-14 bg-white rounded-[24px] flex items-center justify-center text-blue-600 shadow-sm border border-blue-100/50">
                  <Target className="w-7 h-7" />
                </div>
                <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tighter leading-[1.1] text-slate-900">
                  Quy tắc <span className="text-blue-600">& Mục tiêu</span>
                </h2>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-5 bg-white/60 backdrop-blur-sm p-4 rounded-2xl border border-white">
                  <div className="w-10 h-10 rounded-xl bg-white flex shrink-0 items-center justify-center shadow-xs border border-slate-50">
                    <Zap className="w-4 h-4 text-amber-500" />
                  </div>
                  <div>
                    <p className="text-[9px] font-black uppercase text-blue-600 tracking-wider mb-0.5">Điểm thưởng</p>
                    <p className="text-[10px] font-bold text-slate-500 leading-none">Mỗi vật phẩm tốt +100 điểm. Bỏ lỡ sẽ bị trừ -50 điểm.</p>
                  </div>
                </div>
                <div className="flex items-center gap-5 bg-white/60 backdrop-blur-sm p-4 rounded-2xl border border-white">
                  <div className="w-10 h-10 rounded-xl bg-white flex shrink-0 items-center justify-center shadow-xs border border-slate-50">
                    <Heart className="w-4 h-4 text-red-500" />
                  </div>
                  <div>
                    <p className="text-[9px] font-black uppercase text-blue-600 tracking-wider mb-0.5">Sinh lực</p>
                    <p className="text-[10px] font-bold text-slate-500 leading-none">Mỗi màn hồi 3 mạng. Hãy nỗ lực nạp đầy điểm mục tiêu!</p>
                  </div>
                </div>
                <div className="flex items-center gap-5 bg-white/60 backdrop-blur-sm p-4 rounded-2xl border border-white">
                  <div className="w-10 h-10 rounded-xl bg-white flex shrink-0 items-center justify-center shadow-xs border border-slate-50">
                    <Medal className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-[9px] font-black uppercase text-blue-600 tracking-wider mb-0.5">Vinh Quang</p>
                    <p className="text-[10px] font-bold text-slate-500 leading-none">Vượt qua kỷ lục người dẫn đầu để chiếm lĩnh VỊ TRÍ TOP 1.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-40 h-40 bg-blue-100/20 blur-[100px] rounded-full -mr-20 -mt-20"></div>
          </article>
        </section>

        {/* Game Area Wrapper - SEO Friendly & Responsive */}
        <div className="relative mb-16 animate-in zoom-in-95 duration-700">
           <EyeFoodGame />
        </div>

        {/* Device Controls - Compact Row */}
        <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
          <div className="p-6 bg-white border border-slate-100 rounded-3xl flex items-center gap-5 group hover:bg-blue-50/30 transition-colors">
             <div className="w-12 h-12 bg-slate-50 group-hover:bg-white rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-blue-500 transition-all"><Monitor className="w-6 h-6" /></div>
             <div className="space-y-0.5">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Máy tính</p>
                <div className="flex items-center gap-1.5 text-xs font-black text-slate-800">
                  Sử dụng <ArrowLeft className="w-3 h-3 text-blue-600" /><ArrowRight className="w-3 h-3 text-blue-600" /> hoặc Chuột
                </div>
             </div>
          </div>
          <div className="p-6 bg-white border border-slate-100 rounded-3xl flex items-center gap-5 group hover:bg-blue-50/30 transition-colors">
             <div className="w-12 h-12 bg-slate-50 group-hover:bg-white rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-blue-500 transition-all"><Smartphone className="w-6 h-6" /></div>
             <div className="space-y-0.5">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Di động</p>
                <p className="text-xs font-black text-slate-800 uppercase">Chạm và Vuốt điều khiển</p>
             </div>
          </div>
          <div className="p-6 bg-white border border-slate-100 rounded-3xl flex items-center gap-5 group hover:bg-blue-50/30 transition-colors sm:col-span-2 lg:col-span-1">
             <div className="w-12 h-12 bg-blue-50 group-hover:bg-blue-600 rounded-2xl flex items-center justify-center text-blue-600 group-hover:text-white transition-all"><Star className="w-6 h-6" /></div>
             <div className="space-y-0.5">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Thử thách</p>
                <p className="text-xs font-black text-slate-800 uppercase">Ghi tên vào <span className="text-blue-600">Bảng Vàng OrcaX</span></p>
             </div>
          </div>
        </section>

        {/* Global Leaderboard - Clean List Style */}
        <section className="max-w-4xl mx-auto">
           <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
              <div className="space-y-1">
                <h2 className="text-3xl font-black uppercase tracking-tight">Xếp hạng toàn cầu</h2>
                <p className="text-slate-400 font-medium text-xs">Cập nhật thời gian thực từ hệ thống kho dữ liệu OrcaX</p>
              </div>
              <div className="bg-slate-100 px-4 py-2 rounded-2xl flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Live Syncing</span>
              </div>
           </div>

           <div className="grid grid-cols-1 gap-4">
              {(loading ? Array(5).fill({}) : (topScores.length > 0 ? topScores : Array(2).fill({}))).map((player: any, i) => (
                <div key={i} className={`group bg-white border border-slate-100 p-6 rounded-[32px] flex items-center justify-between hover:border-blue-200 hover:shadow-lg hover:translate-y-[-2px] transition-all duration-300`}>
                   <div className="flex items-center gap-6">
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm border shadow-xs ${
                        i === 0 ? 'bg-amber-500 border-amber-600 text-white' : 
                        i === 1 ? 'bg-slate-200 border-slate-300 text-slate-600' :
                        i === 2 ? 'bg-orange-100 border-orange-200 text-orange-700' :
                        'bg-slate-50 border-slate-100 text-slate-400'
                      }`}>
                        {i + 1}
                      </div>
                      <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center overflow-hidden border border-slate-100 group-hover:scale-105 transition-transform">
                         {!loading && <Image src={`/images/NPC/${4 + (i % 3)}.png`} alt="" width={45} height={45} className="object-contain" />}
                         {loading && <div className="w-full h-full bg-slate-100" />}
                      </div>
                      <div className="space-y-0.5">
                        <p className="font-black text-slate-900 group-hover:text-blue-600 transition-colors flex items-center gap-2">
                          {loading ? "Ghi danh dữ liệu..." : (player.name || "OrcaX Challenger")}
                          {!loading && player.phone && (
                            <span className="text-[10px] text-slate-400 font-medium">
                              (***{player.phone.slice(-3)})
                            </span>
                          )}
                        </p>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                          {!loading && player.score ? `Vượt mốc: ${Math.floor(Number(player.score) / 100)} vật phẩm` : "Đang chờ dữ liệu"}
                        </p>
                      </div>
                   </div>
                   <div className="text-right">
                      <p className="text-3xl font-black text-blue-600 tabular-nums tracking-tighter">
                        {loading ? "---" : (Number(player.score) || 0).toLocaleString()}
                      </p>
                      <p className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Verified</p>
                   </div>
                </div>
              ))}
           </div>
        </section>
      </div>
    </main>
  );
}
