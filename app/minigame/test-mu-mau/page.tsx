"use client";

import { ArrowLeft, ShieldCheck, Target, Info, Activity, Check, Beaker, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import IshiharaTest from "@/components/IshiharaTest";
import { fetchScoresFromGoogleSheets } from "@/lib/webhook";

export default function ColorBlindTestPage() {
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

        // Filter for color blind test category
        const filtered = processedScores.filter((s: any) => s && s.category === "test-mu-mau");
        
        const topStatsMap: Record<string, { name: string; score: number; phone: string }> = {};
        filtered.forEach((s: any) => {
          const phone = String(s.phone || s["Phone Number"] || "").trim();
          const score = Number(s.score || s.Score || 0);
          if (!topStatsMap[phone] || score > topStatsMap[phone].score) {
            topStatsMap[phone] = {
              name: s.name || s["Player Name"] || "Bệnh nhân OrcaX",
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

  const diagnosticSchema = {
    "@context": "https://schema.org",
    "@type": "DiagnosticProcedure",
    "name": "Kiểm tra Sắc giác (Mù màu) Ishihara",
    "description": "Bài kiểm tra mù màu Ishihara trực tuyến giúp chẩn đoán sơ bộ khả năng nhận diện màu sắc.",
    "author": {
      "@type": "Organization",
      "name": "OrcaX Team - FPT Cần Thơ"
    },
    "provider": {
      "@type": "Organization",
      "name": "Bệnh viện mắt VISI Đà Lạt"
    },
    "url": "https://visi.orcax.vn/minigame/test-mu-mau",
    "image": "https://visi.orcax.vn/images/journey/step3.png"
  };

  return (
    <main className="min-h-screen bg-white text-slate-900 selection:bg-blue-100 italic-none">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(diagnosticSchema) }}
      />
      {/* Spacer for Header - Increased to accommodate fixed navbar */}
      <div className="h-40 lg:h-44" />

      <div className="container mx-auto px-4 max-w-5xl pb-20">
        {/* Header Section */}
        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-8 animate-in fade-in slide-in-from-top-4 duration-700">
            <div className="space-y-6">
                <nav aria-label="Breadcrumb">
                  <Link href="/minigame" className="inline-flex items-center gap-2 text-slate-400 hover:text-blue-600 transition-all font-bold text-[10px] uppercase tracking-[0.2em] group">
                    <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
                    Quay lại Hub Nhãn khoa
                  </Link>
                </nav>
                <div className="flex items-start gap-6">
                    <div className="w-16 h-16 bg-blue-600 text-white rounded-[22px] flex items-center justify-center shadow-xl shadow-blue-100 shrink-0">
                      <Target className="w-9 h-9" />
                    </div>
                    <div>
                      <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-[0.85] mb-3">Kiểm tra <br/><span className="text-blue-600">Mù màu & Sắc giác</span></h1>
                      <div className="flex flex-wrap items-center gap-3">
                         <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100/50">Y khoa Chẩn đoán</span>
                         <span className="text-slate-300 font-light px-1">|</span>
                         <span className="text-slate-400 font-bold text-[10px] uppercase tracking-widest flex items-center gap-1.5">
                           <ShieldCheck className="w-3.5 h-3.5" /> Thống kê từ VISI Hospital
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
                     <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Hồ sơ đã kiểm tra</p>
                     <p className="text-2xl font-black tabular-nums">{loading ? "..." : totalEntries.toLocaleString()}</p>
                  </div>
               </div>
            </div>
        </header>

        {/* Info Section */}
        <section className="mb-16 grid lg:grid-cols-2 gap-8 items-stretch">
          <article className="bg-white rounded-[40px] p-8 md:p-10 border border-slate-100 shadow-sm hover:border-blue-100 transition-all group overflow-hidden relative">
            <div className="flex flex-col gap-4 mb-10">
              <div className="w-14 h-14 bg-blue-50 rounded-[24px] flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500 shadow-sm border border-blue-100/30">
                <Info className="w-7 h-7" />
              </div>
              <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tighter leading-[1.1] text-slate-900">
                Tầm quan trọng <br/> <span className="text-blue-600">Của chẩn đoán</span>
              </h2>
            </div>
            <p className="text-slate-500 font-bold text-sm leading-relaxed mb-6">Mù màu có thể ảnh hưởng đến học tập, định hướng nghề nghiệp và an toàn giao thông. Việc phát hiện sớm giúp chúng ta chủ động điều chỉnh lối sống.</p>
            <div className="flex flex-wrap gap-2">
               {["Hàng không", "Thiết kế", "Y tế", "Quân đội"].map(t => (
                 <span key={t} className="px-3 py-1.5 bg-slate-50 rounded-xl text-[10px] font-black border border-slate-100 text-slate-600 uppercase italic-none">{t}</span>
               ))}
            </div>
          </article>

          <article className="bg-[#F8FAFF] rounded-[40px] p-8 md:p-10 border border-blue-50/50 shadow-sm flex flex-col justify-between overflow-hidden relative">
            <div className="space-y-8 relative z-10">
              <div className="flex flex-col gap-4">
                <div className="w-14 h-14 bg-white rounded-[24px] flex items-center justify-center text-blue-600 shadow-sm border border-blue-100/50">
                  <Activity className="w-7 h-7" />
                </div>
                <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tighter leading-[1.1] text-slate-900">
                  Y khoa <span className="text-blue-600">& Logic</span>
                </h2>
              </div>
              
              <div className="space-y-3">
                {[
                  { icon: <Check className="w-4 h-4 text-emerald-500" />, title: "Phương pháp Ishihara", desc: "Sử dụng các hệ đĩa màu đa sắc chuẩn lâm sàng." },
                  { icon: <Beaker className="w-4 h-4 text-blue-600" />, title: "Chẩn đoán tự động", desc: "AI phân tích sự sai lệch giữa các đĩa màu." },
                  { icon: <ShieldCheck className="w-4 h-4 text-blue-600" />, title: "Độ tin cậy", desc: "Được cố vấn chuyên môn bởi các bác sĩ VISI." }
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

        {/* Diagnostic Component */}
        <section className="relative mb-16 animate-in zoom-in-95 duration-700">
           <IshiharaTest />
        </section>

        {/* Global Stats */}
        <section className="max-w-4xl mx-auto">
           <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
              <div className="space-y-1">
                <h2 className="text-3xl font-black uppercase tracking-tight">Thống kê Sắc giác</h2>
                <p className="text-slate-400 font-medium text-xs">Phân tích dữ liệu ẩn danh từ cộng đồng OrcaX</p>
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
                         {!loading && <Image src={`/images/NPC/${4 + (i % 3)}.png`} alt={`Bệnh nhân ${i + 1} OrcaX`} width={45} height={45} className="object-contain" />}
                         {loading && <div className="w-full h-full bg-slate-100" />}
                      </div>
                      <div className="space-y-0.5">
                        <p className="font-black text-slate-900 group-hover:text-blue-600 transition-colors flex items-center gap-2">
                          {loading ? "Ghi danh dữ liệu..." : (player.name || "Bệnh nhân ẩn danh")}
                          {!loading && player.phone && (
                            <span className="text-[10px] text-slate-400 font-medium">
                              (***{player.phone.slice(-3)})
                            </span>
                          )}
                        </p>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic-none">
                          {!loading && player.score ? `Độ chính xác: ${player.score}%` : "Đang chờ dữ liệu"}
                        </p>
                      </div>
                   </div>
                   <div className="text-right">
                      <p className="text-2xl font-black text-blue-600 tabular-nums tracking-tighter">
                        {loading ? "---" : (player.score >= 90 ? "Tốt" : "Cần lưu ý")}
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
