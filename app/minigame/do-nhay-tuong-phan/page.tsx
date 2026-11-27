"use client";

import { ArrowLeft, Brain, Activity, Eye, ShieldCheck, Share2 } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";

const ContrastSensitivityTest = dynamic(() => import("@/components/ContrastSensitivityTest"), { ssr: false });
import { fetchScoresFromGoogleSheets } from "@/lib/webhook";

export default function ContrastSensitivityPage() {
  const [topScores, setTopScores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadScores = async () => {
      try {
        let scores = await fetchScoresFromGoogleSheets();
        if (!Array.isArray(scores)) scores = [];
        const filtered = scores.filter((s: any) => s && s.category === "do-nhay-tuong-phan");
        
        const topStatsMap: Record<string, any> = {};
        filtered.forEach((s: any) => {
          const phone = String(s.phone || "").trim();
          const score = Number(s.score || 0);
          if (!topStatsMap[phone] || score > topStatsMap[phone].score) {
            topStatsMap[phone] = { name: s.name || "Bệnh nhân OrcaX", score, phone };
          }
        });

        setTopScores(Object.values(topStatsMap).sort((a, b) => b.score - a.score).slice(0, 5));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadScores();
  }, []);

  return (
    <main className="min-h-screen bg-white text-slate-800 selection:bg-blue-100 font-display">
      <div className="h-40 lg:h-44" />

      <div className="container mx-auto px-4 max-w-5xl pb-20">
        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="space-y-6">
                <nav aria-label="Breadcrumb">
                  <Link href="/minigame" className="inline-flex items-center gap-2 text-slate-400 hover:text-blue-600 transition-all font-black text-[10px] uppercase tracking-[0.2em] group">
                    <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
                    Quay lại Hub Trò chơi
                  </Link>
                </nav>
                <div className="flex items-start gap-6">
                    <div className="w-16 h-16 bg-blue-600 text-white rounded-[22px] flex items-center justify-center shadow-xl shadow-blue-100 shrink-0">
                      <Brain className="w-9 h-9" />
                    </div>
                    <div>
                      <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-[0.85] mb-3">Chẩn đoán <br/><span className="text-blue-600">Độ nhạy Cảm</span></h1>
                      <div className="flex flex-wrap items-center gap-3">
                         <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100/50">Neural Contrast</span>
                         <span className="text-slate-300 font-light px-1">|</span>
                         <span className="text-slate-400 font-bold text-[10px] uppercase tracking-widest flex items-center gap-1.5">
                           <Activity className="w-3.5 h-3.5" /> Gabor Patch Protocol
                         </span>
                      </div>
                    </div>
                </div>
            </div>
            
            <div className="bg-blue-50/50 p-6 rounded-[32px] border border-blue-100/50 flex items-center gap-4">
               <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                  <Eye className="w-6 h-6 text-blue-600" />
               </div>
               <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Tiêu chuẩn chẩn đoán</p>
                  <p className="text-xl font-black text-blue-600">Premium Optometry</p>
               </div>
            </div>
        </header>

        {/* Diagnostic Basis Section */}
        <section className="mb-16 grid lg:grid-cols-2 gap-8 items-stretch">
          <article className="bg-[#fcfdff] rounded-[48px] p-8 md:p-12 border border-blue-50 shadow-sm relative overflow-hidden group hover:border-blue-200 transition-all">
             <div className="relative z-10 flex flex-col h-full justify-between">
                <div>
                  <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center text-blue-600 shadow-sm border border-blue-100 mb-8">
                    <ShieldCheck className="w-8 h-8" />
                  </div>
                  <h2 className="text-3xl font-black uppercase tracking-tighter text-slate-800 leading-none mb-4">Ý nghĩa <br/><span className="text-blue-600">Lâm sàng</span></h2>
                  <p className="text-slate-500 font-bold text-sm leading-relaxed mb-6">
                    Độ nhạy tương phản là khả năng phân biệt giữa vật thể và nền của nó. Giảm độ nhạy tương phản thường là dấu hiệu sớm của đục thủy tinh thể, tăng nhãn áp hoặc các bệnh lý võng mạc, ngay cả khi thị lực 20/20 vẫn bình thường.
                  </p>
                </div>
                <div className="flex gap-4">
                   <div className="px-4 py-2 bg-white rounded-full border border-blue-100 text-[10px] font-black text-blue-600 uppercase tracking-widest">Sớm hơn Snellen</div>
                   <div className="px-4 py-2 bg-white rounded-full border border-blue-100 text-[10px] font-black text-blue-600 uppercase tracking-widest">Độ chính xác cao</div>
                </div>
             </div>
             {/* Background Decoration */}
             <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50/20 rounded-full blur-3xl group-hover:bg-blue-100/30 transition-all" />
          </article>

          <article className="bg-blue-50/30 rounded-[48px] p-8 md:p-12 border border-blue-100/50 relative overflow-hidden group hover:border-blue-200 transition-all">
             <div className="relative z-10">
                <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center text-blue-600 mb-8 shadow-sm border border-blue-100">
                  <Activity className="w-8 h-8" />
                </div>
                <h2 className="text-3xl font-black uppercase tracking-tighter leading-none mb-4 text-slate-800">Giao thức <br/><span className="text-blue-600">Gabor Patch</span></h2>
                <div className="space-y-4">
                   {[
                     "Sử dụng biểu đồ tần số không gian chuẩn.",
                     "Đo lường từ mức tương phản 100% xuống 0.5%.",
                     "Phân tích phản hồi thần kinh thị giác thời gian thực."
                   ].map((t, i) => (
                     <div key={i} className="flex items-center gap-3">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                        <p className="text-xs font-bold text-slate-500">{t}</p>
                     </div>
                   ))}
                </div>
             </div>
             {/* Background pattern */}
             <div className="absolute inset-0 opacity-20 bg-[repeating-linear-gradient(45deg,transparent,transparent_20px,rgba(59,130,246,0.05)_20px,rgba(59,130,246,0.05)_40px)]" />
          </article>
        </section>

        {/* The Diagnostic Component */}
        <section className="mb-20">
           <ContrastSensitivityTest />
        </section>

        {/* Call to Action */}
        <section className="bg-blue-50/20 border border-blue-50 p-12 rounded-[60px] text-center mb-20 relative overflow-hidden">
           <div className="relative z-10">
              <h3 className="text-2xl font-black uppercase tracking-tighter mb-4 text-slate-800">Chia sẻ trải nghiệm chẩn đoán?</h3>
              <p className="text-slate-400 font-bold max-w-lg mx-auto mb-10 text-sm">Giúp bạn bè và người thân phát hiện sớm các vấn đề thị lực qua công nghệ AI tiên tiến của OrcaX.</p>
              <button className="inline-flex items-center gap-3 px-10 py-5 bg-white border-2 border-blue-100 rounded-full font-black uppercase tracking-widest text-xs hover:border-blue-600 transition-all group text-blue-600 shadow-sm">
                 <Share2 className="w-4 h-4" /> Chia sẻ kết quả ngay
              </button>
           </div>
           <div className="absolute top-0 right-0 w-64 h-64 bg-blue-100/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        </section>

        {/* Top Performers */}
        <section className="max-w-4xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
              <div className="space-y-1">
                <h2 className="text-3xl font-black uppercase tracking-tight">Thống kê Nhạy bén</h2>
                <p className="text-slate-400 font-medium text-xs">Phân tích dữ liệu ẩn danh từ cộng đồng OrcaX</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {loading ? (
                <div className="p-12 text-center text-slate-400 font-black uppercase tracking-widest animate-pulse bg-slate-50 rounded-[40px] border border-dashed border-slate-200">
                   Đang truy xuất dữ liệu AI Lab...
                </div>
              ) : topScores.length > 0 ? (
                topScores.map((s, i) => (
                  <div key={i} className="group bg-white border border-slate-100 p-6 rounded-[32px] flex items-center justify-between hover:border-blue-200 hover:shadow-lg hover:translate-y-[-2px] transition-all duration-300">
                    <div className="flex items-center gap-6">
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm border shadow-xs ${
                        i === 0 ? "bg-amber-500 border-amber-600 text-white" : 
                        i === 1 ? "bg-slate-300 border-slate-400 text-white" :
                        i === 2 ? "bg-orange-400 border-orange-500 text-white" :
                        "bg-slate-50 border-slate-100 text-slate-400"
                      }`}>
                        {i + 1}
                      </div>

                      <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center overflow-hidden border border-slate-100 group-hover:scale-105 transition-transform">
                        <Image 
                          src={`/images/NPC/${(i % 5) + 4}.png`} 
                          alt={s.name} 
                          width={45} 
                          height={45} 
                          className="object-contain"
                        />
                      </div>

                      <div className="space-y-0.5">
                        <p className="font-black text-slate-800 group-hover:text-blue-600 transition-colors flex items-center gap-2">
                          {s.name}
                          <span className="text-[10px] text-slate-400 font-medium">
                            (***{String(s.phone).slice(-3)})
                          </span>
                        </p>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic-none">
                          Độ nhạy: {s.score}/10
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-2xl font-black text-blue-600 tabular-nums tracking-tighter">
                        {s.score >= 9 ? "Tốt" : s.score >= 7 ? "Khá" : "TB"}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-12 text-center bg-slate-50 rounded-[40px] border border-dashed border-slate-200 text-slate-400 font-bold italic">
                   Chưa có dữ liệu chẩn đoán.
                </div>
              )}
            </div>
        </section>
      </div>
    </main>
  );
}
