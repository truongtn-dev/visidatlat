"use client";

import Link from "next/link";
import { Phone, Mail, MapPin, Clock, Brain, Sparkles, ShieldCheck } from "lucide-react";
import { SITE } from "@/lib/site";
import ContactForm from "@/components/ContactForm";
import { motion } from "framer-motion";

export default function BookingClient() {
  return (
    <div className="min-h-screen bg-slate-50/50 pt-32 pb-32">
      <div className="absolute inset-0 pointer-events-none overflow-hidden h-[120vh]">
        <div className="absolute top-0 right-[-10%] w-[60%] h-[60%] bg-blue-50/30 blur-[120px] rounded-full" />
        <div className="absolute top-[20%] left-[-15%] w-[50%] h-[50%] bg-indigo-50/20 blur-[120px] rounded-full" />
      </div>

      <div className="container mx-auto px-6 lg:px-8 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-12 lg:gap-20 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="flex flex-col justify-center"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-blue-50 shadow-sm mb-8 w-fit">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-700">Booking Experience</span>
              </div>

              <h1 className="text-4xl lg:text-5xl font-black text-slate-900 leading-tight mb-8 uppercase tracking-tighter">
                Kết Nối & <br />
                <span className="text-blue-600">Trải Nghiệm</span>
              </h1>

              <p className="text-base text-slate-500 leading-relaxed font-medium mb-12 max-w-md">
                Hãy để lại thông tin, đội ngũ OrcaX sẽ liên hệ và tư vấn trải nghiệm không gian số nhãn khoa phù hợp nhất với nhu cầu của bạn.
              </p>

              <div className="grid sm:grid-cols-1 gap-4 mb-12">
                {[
                  { icon: Phone, label: "Hotline", value: SITE.phone, href: `tel:${SITE.phone}` },
                  { icon: Mail, label: "Email", value: SITE.email, href: `mailto:${SITE.email}` },
                  { icon: MapPin, label: "Văn phòng", value: SITE.address, href: "#" },
                ].map((item, i) => (
                  <div key={i} className="group p-5 rounded-2xl bg-white border border-slate-100 hover:border-blue-100 transition-all flex items-center gap-5 shadow-sm shadow-blue-900/5">
                    <div className="w-11 h-11 shrink-0 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                      <item.icon className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-[0.15em] text-slate-400 mb-0.5">{item.label}</p>
                      <p className="text-sm font-bold text-slate-900">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-6 rounded-2xl bg-white border border-slate-50 shadow-sm shadow-blue-900/5">
                  <ShieldCheck className="w-6 h-6 text-blue-500 mb-4" />
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-900 mb-1">Bảo mật dữ liệu</h4>
                  <p className="text-[11px] text-slate-400 font-medium">Mã hóa chuẩn y tế 1:1</p>
                </div>
                <div className="p-6 rounded-2xl bg-white border border-slate-50 shadow-sm shadow-blue-900/5">
                  <Brain className="w-6 h-6 text-indigo-500 mb-4" />
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-900 mb-1">Cố vấn chuyên gia</h4>
                  <p className="text-[11px] text-slate-400 font-medium">Hỗ trợ từ đội ngũ VISI</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <div className="p-8 lg:p-12 rounded-[2.5rem] bg-white border border-slate-100 shadow-[0_32px_64px_-16px_rgba(30,64,175,0.08)] relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-full blur-3xl -mr-16 -mt-16" />
                
                <div className="mb-8">
                  <div className="w-8 h-1 bg-blue-600 rounded-full mb-4" />
                  <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter leading-tight">
                    Thông Tin Đăng Ký
                  </h2>
                </div>
                
                <ContactForm />
                
                <div className="mt-8 pt-8 border-t border-slate-50 text-center">
                  <p className="text-[10px] text-slate-400 font-medium">
                    Bằng cách nhấn đăng ký, bạn đồng ý với <Link href="/dieu-khoan" className="text-blue-600 hover:semibold">Điều khoản</Link> & <Link href="/chinh-sach" className="text-blue-600 hover:semibold">Chính sách</Link> bảo mật của OrcaX.
                  </p>
                </div>
              </div>
              
              <div className="mt-6 flex items-center justify-center gap-3">
                <Clock className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">Phản hồi trong 2 giờ làm việc</span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
