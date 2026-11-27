import type { Metadata } from "next";
import { Gamepad2, Sparkles, ArrowLeft, Info, Trophy, ChevronRight, Activity, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { SITE } from "@/lib/site";
import EyeFoodGame from "@/components/EyeFoodGame";

export const metadata: Metadata = {
  title: "Nhanh mắt nhanh tay | Game phản xạ nhãn khoa",
  description: "Trò chơi luyện tập phản xạ và nhận diện dinh dưỡng có lợi cho mắt. Thử thách 90 giây để bảo vệ thị lực của bạn.",
  alternates: { canonical: "/trai-nghiem/phan-xa-nhanh-mat-nhanh-tay" },
};

export default function EyeFoodGamePage() {
  return (
    <main className="min-h-screen bg-white">
      {/* Spacer for Header */}
      <div className="h-16 lg:h-20" />

      <div className="container mx-auto px-4 max-w-6xl py-12 lg:py-20">
        {/* Navigation & Header */}
        <div className="mb-12 space-y-8">
            <Link href="/trai-nghiem" className="inline-flex items-center gap-2 text-slate-400 hover:text-blue-600 transition-colors font-bold text-sm uppercase tracking-widest">
              <ArrowLeft className="w-4 h-4" /> Hub Trải nghiệm
            </Link>
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-amber-500 text-white rounded-3xl flex items-center justify-center shadow-lg shadow-amber-200">
                      <Gamepad2 className="w-8 h-8" />
                    </div>
                    <div>
                      <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight uppercase leading-none mb-2">Nhanh mắt nhanh tay</h1>
                      <div className="flex items-center gap-3">
                         <span className="px-3 py-1 bg-amber-100 text-amber-700 text-[10px] font-black uppercase rounded-full tracking-widest">Phản xạ</span>
                         <span className="text-slate-400 font-bold text-xs uppercase tracking-widest">Stage 1: Dinh dưỡng</span>
                      </div>
                    </div>
                </div>

                <div className="hidden md:flex gap-4">
                   <div className="bg-slate-50 p-5 rounded-[28px] border border-slate-100 flex items-center gap-4 pr-10">
                      <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center">
                         <Trophy className="w-6 h-6 text-amber-500" />
                      </div>
                      <div>
                         <p className="text-[10px] font-black text-slate-400 uppercase">Kỷ lục tuần</p>
                         <p className="text-xl font-black text-slate-900">2,450</p>
                      </div>
                   </div>
                </div>
            </div>
        </div>

        {/* Game Area Wrapper - Clean & Professional */}
        <div className="relative group rounded-[56px] overflow-hidden bg-slate-900 shadow-2xl p-4 md:p-10 border-8 border-slate-50">
           <EyeFoodGame />
        </div>

        {/* Information Grid */}
        <div className="mt-24 grid lg:grid-cols-2 gap-12">
           <div className="space-y-10">
              <div className="space-y-6">
                 <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-3">
                    <Activity className="w-6 h-6 text-blue-600" />
                    Tác dụng đối với thị lực
                 </h2>
                 <p className="text-slate-600 font-bold leading-relaxed text-lg">
                    Trò chơi này được thiết kế để rèn luyện khả năng tập trung vào các điểm ảnh di động, giúp cơ mắt linh hoạt hơn và xử lý hình ảnh nhanh chóng.
                 </p>
              </div>
              
              <div className="grid sm:grid-cols-2 gap-6">
                 {[
                   { icon: ShieldCheck, title: "An toàn tuyệt đối", desc: "Không yêu cầu truy cập thông tin nhạy cảm." },
                   { icon: Sparkles, title: "Vừa chơi vừa học", desc: "Nhận diện thực phẩm tốt cho mắt ngay lập tức." },
                 ].map((card, i) => (
                   <div key={i} className="bg-slate-50 p-6 rounded-[32px] space-y-3">
                      <card.icon className="w-6 h-6 text-blue-600" />
                      <h4 className="font-black text-slate-900 uppercase text-xs">{card.title}</h4>
                      <p className="text-slate-500 text-sm font-medium leading-relaxed">{card.desc}</p>
                   </div>
                 ))}
              </div>
           </div>

           <div className="bg-blue-600 p-10 md:p-14 rounded-[56px] text-white space-y-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-[80px] rounded-full -mr-32 -mt-32" />
              <div className="relative z-10 space-y-6">
                 <h3 className="text-3xl font-black uppercase tracking-tighter">Bảo vệ đôi mắt <br /> sau phẫu thuật</h3>
                 <p className="text-blue-100 font-medium leading-relaxed mb-8">
                    Chế độ ăn chiếm 80% tốc độ lành của các mô mắt. Hãy lắng nghe bác sĩ và tuân thủ các chỉ dẫn về dinh dưỡng.
                 </p>
                 <Link href="/tin-tuc/cam-nang-dinh-duong-sau-mo-mat-kieng-an-gi-va-nen-an-gi-de-phuc-hoi-1010" className="inline-flex items-center gap-4 bg-white text-blue-600 px-8 py-4 rounded-2xl font-black text-sm uppercase hover:bg-slate-100 transition-all group">
                    Xem cẩm nang chi tiết
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                 </Link>
              </div>
           </div>
        </div>
      </div>
    </main>
  );
}
