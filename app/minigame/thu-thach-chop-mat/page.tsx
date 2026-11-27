"use client";

import { ArrowLeft, ShieldCheck, Activity, Target, CheckCircle2, Droplets, Brain, Zap } from "lucide-react";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";

const BlinkChallengeGame = dynamic(() => import("@/components/BlinkChallenge"), { ssr: false });
import { fetchScoresFromGoogleSheets } from "@/lib/webhook";

export default function BlinkChallengePage() {
  const [topScores, setTopScores] = useState<any[]>([]);
  const [totalEntries, setTotalEntries] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadScores = async () => {
      try {
        let scores = await fetchScoresFromGoogleSheets();
        if (!Array.isArray(scores)) {
          scores = [];
        }

        const processedScores = scores.map((s: any) => {
          if (s.raw) {
            try { return JSON.parse(s.raw); } catch (e) { return s; }
          }
          return s;
        });

        const filtered = processedScores.filter((s: any) => s && s.category === "thu-thach-chop-mat");
        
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
          
        setTopScores(sorted);
        setTotalEntries(filtered.length);
      } catch (e) {
        console.error("Leaderboard load error:", e);
      } finally {
        setLoading(false);
      }
    };
    loadScores();
  }, []);

  const healthSchema = {
    "@context": "https://schema.org",
    "@type": "HealthTopicContent",
    "name": "Thử thách Chớp mắt AI - Duy trì độ ẩm giác mạc",
    "description": "Bài tập chớp mắt thông minh giúp bảo vệ đôi mắt khỏi tình trạng khô và mỏi mắt do sử dụng thiết bị điện tử.",
    "publisher": {
      "@type": "Organization",
      "name": "OrcaX - VISI Đà Lạt"
    }
  };

  return (
    <main className="min-h-screen bg-white text-slate-900 selection:bg-blue-100 font-display">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(healthSchema) }}
      />
      
      {/* Spacer for Header */}
      <div className="h-40 lg:h-44" />

      <div className="container mx-auto px-4 max-w-5xl pb-20">
        {/* Header Section */}
        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-8 animate-in fade-in slide-in-from-top-4 duration-700">
            <div className="space-y-6">
                <nav aria-label="Breadcrumb">
                  <Link href="/minigame" className="inline-flex items-center gap-2 text-slate-400 hover:text-blue-600 transition-all font-black text-[10px] uppercase tracking-[0.2em] group">
                    <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
                    Quay lại Hub Trò chơi
                  </Link>
                </nav>
                <div className="flex items-start gap-6">
                    <div className="w-16 h-16 bg-blue-600 text-white rounded-[22px] flex items-center justify-center shadow-xl shadow-blue-100 shrink-0">
                      <Droplets className="w-9 h-9" />
                    </div>
                    <div>
                      <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-[0.85] mb-3">Thử thách <br/><span className="text-blue-600">Chớp mắt AI</span></h1>
                      <div className="flex flex-wrap items-center gap-3">
                         <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100/50">Trị liệu & Phục hồi</span>
                         <span className="text-slate-300 font-light px-1">|</span>
                         <span className="text-slate-400 font-bold text-[10px] uppercase tracking-widest flex items-center gap-1.5">
                           <ShieldCheck className="w-3.5 h-3.5" /> Công nghệ AI Lab
                         </span>
                      </div>
                    </div>
                </div>
            </div>

            <div className="flex gap-4">
               <div className="bg-white p-5 rounded-[28px] border border-slate-100 shadow-sm flex items-center gap-5 pr-10 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center">
                     <CheckCircle2 className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                     <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Người tham gia</p>
                     <p className="text-2xl font-black tabular-nums">{loading ? "..." : totalEntries.toLocaleString()}</p>
                  </div>
               </div>
            </div>
        </header>

        {/* Info Cards */}
        <section className="mb-16 grid lg:grid-cols-2 gap-8 items-stretch">
          <article className="bg-white rounded-[40px] p-8 md:p-10 border border-slate-100 shadow-sm hover:border-blue-100 transition-all group overflow-hidden relative">
            <div className="flex flex-col gap-4 mb-10">
              <div className="w-14 h-14 bg-blue-50 rounded-[24px] flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500 shadow-sm border border-blue-100/30">
                <Brain className="w-7 h-7" />
              </div>
              <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tighter leading-[1.1] text-slate-900">
                Cơ sở <br/> <span className="text-blue-600">Khoa học</span>
              </h2>
            </div>
            <div className="space-y-4">
               <p className="text-slate-500 font-bold text-sm leading-relaxed">
                  Theo Hiệp hội Nhãn khoa Hoa Kỳ (AAO), tần suất chớp mắt bình thường của con người là <span className="text-blue-600">15-20 lần/phút</span>. Tuy nhiên, khi tập trung vào màn hình, con số này giảm xuống còn <span className="text-rose-500">5-7 lần</span>.
               </p>
               <div className="p-5 bg-slate-50 rounded-[28px] border border-slate-100 italic-none">
                  <p className="text-[11px] font-bold text-slate-600 leading-relaxed">
                     Hành động chớp mắt giúp tuyến Meibomian tiết ra lớp lipid bảo vệ, ngăn chặn tình trạng màng nước mắt bị bay hơi - nguyên nhân chính gây ra <span className="text-blue-600">Hội chứng Thị giác màn hình (CVS)</span>.
                  </p>
               </div>
            </div>
          </article>

          <article className="bg-[#F8FAFF] rounded-[40px] p-8 md:p-10 border border-blue-50/50 shadow-sm flex flex-col justify-between overflow-hidden relative">
            <div className="space-y-8 relative z-10">
              <div className="flex flex-col gap-4">
                <div className="w-14 h-14 bg-white rounded-[24px] flex items-center justify-center text-blue-600 shadow-sm border border-blue-100/50">
                  <Activity className="w-7 h-7" />
                </div>
                <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tighter leading-[1.1] text-slate-900">
                  Trị liệu <span className="text-blue-600">AI Monitor</span>
                </h2>
              </div>
              
              <div className="space-y-3">
                {[
                  { icon: <Zap className="w-4 h-4 text-emerald-500" />, title: "Quét giác mạc", desc: "Giám sát màng nước mắt qua Camera." },
                  { icon: <Target className="w-4 h-4 text-blue-600" />, title: "Blinking Therapy", desc: "Tập trung phục hồi nhịp chớp mắt sinh học." },
                  { icon: <ShieldCheck className="w-4 h-4 text-blue-600" />, title: "Cố vấn y khoa", desc: "Dựa trên phác đồ của các bác sĩ nhãn khoa." }
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-5 bg-white/60 backdrop-blur-sm p-4 rounded-2xl border border-white">
                    <div className="w-10 h-10 rounded-xl bg-white flex shrink-0 items-center justify-center shadow-xs border border-slate-50">
                      {item.icon}
                    </div>
                    <div>
                      <p className="text-[9px] font-black uppercase text-blue-600 tracking-wider mb-0.5">{item.title}</p>
                      <p className="text-[10px] font-bold text-slate-500 leading-none italic-none">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </article>
        </section>

        {/* Game Component */}
        <section className="relative mb-16 animate-in zoom-in-95 duration-700">
           <BlinkChallengeGame />
        </section>

        {/* Global Stats */}
        <section className="max-w-4xl mx-auto">
           <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
              <div className="space-y-1">
                <h2 className="text-3xl font-black uppercase tracking-tight">Xếp hạng &quot;Mắt khỏe&quot;</h2>
                <p className="text-slate-400 font-medium text-xs">Thành tích nuôi dưỡng độ ẩm mắt của cộng đồng OrcaX</p>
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
                         {!loading && <Image src={`/images/NPC/${7 + (i % 3)}.png`} alt={`Chiến binh ${i + 1} OrcaX`} width={45} height={45} className="object-contain" />}
                         {loading && <div className="w-full h-full bg-slate-100" />}
                      </div>
                      <div className="space-y-0.5">
                        <p className="font-black text-slate-900 group-hover:text-blue-600 transition-colors flex items-center gap-2">
                          {loading ? "Đang quét dữ liệu..." : (player.name || "Bệnh nhân ẩn danh")}
                          {!loading && player.phone && (
                            <span className="text-[10px] text-slate-400 font-medium">
                              (***{player.phone.slice(-3)})
                            </span>
                          )}
                        </p>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic-none">
                          {!loading && player.score ? `Độ ẩm bảo vệ: ${player.score}%` : "Chờ nhận diện"}
                        </p>
                      </div>
                   </div>
                   <div className="text-right">
                      <p className="text-2xl font-black text-blue-600 tabular-nums tracking-tighter text-right">
                        {loading ? "---" : (player.score >= 90 ? "Perfect" : "Good")}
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
