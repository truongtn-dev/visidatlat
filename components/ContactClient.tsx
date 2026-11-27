"use client";

import { Handshake, MessageSquareMore, TimerReset, Phone, Mail, MapPin, Send } from "lucide-react";
import { SITE } from "@/lib/site";
import GeneralContactForm from "@/components/GeneralContactForm";
import { motion } from "framer-motion";

export default function ContactClient() {
  return (
    <main className="min-h-screen bg-slate-50/50 pt-32 pb-32 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-[-10%] w-[60%] h-[60%] bg-blue-50/30 blur-[120px] rounded-full" />
        <div className="absolute top-[20%] right-[-15%] w-[50%] h-[50%] bg-indigo-50/20 blur-[120px] rounded-full" />
      </div>

      <div className="container mx-auto px-6 lg:px-8 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-12 lg:gap-24 items-start mb-24">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-blue-50 shadow-sm mb-8">
                <Send className="w-3.5 h-3.5 text-blue-600" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-700">Contact OrcaX</span>
              </div>

              <h1 className="text-4xl lg:text-5xl font-black text-slate-900 leading-tight mb-8 uppercase tracking-tighter">
                Hợp Tác & <br />
                <span className="text-blue-600">Phản Hồi</span>
              </h1>

              <p className="text-base text-slate-500 leading-relaxed font-medium mb-12 max-w-md">
                Chúng tôi luôn sẵn sàng lắng nghe các đề xuất hợp tác, ý kiến đóng góp và phản hồi về trải nghiệm dịch vụ.
              </p>

              <div className="space-y-3">
                {[
                  { icon: Handshake, text: "Đề xuất hợp tác truyền thông và cộng đồng.", color: "blue" },
                  { icon: MessageSquareMore, text: "Góp ý trải nghiệm và cải tiến quy trình.", color: "indigo" },
                  { icon: TimerReset, text: "Thời gian phản hồi cam kết trong 24-48h.", color: "emerald" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-slate-100 shadow-sm shadow-blue-900/5">
                    <div className={`w-9 h-9 shrink-0 rounded-lg bg-${item.color}-50 flex items-center justify-center text-${item.color}-600`}>
                      <item.icon className="w-4.5 h-4.5" />
                    </div>
                    <p className="text-[11px] font-bold text-slate-600 leading-snug">{item.text}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1 }}
              className="relative"
            >
              <div className="p-8 lg:p-12 rounded-[2.5rem] bg-white border border-slate-100 shadow-[0_32px_64px_-16px_rgba(30,64,175,0.08)] relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-full blur-3xl -mr-16 -mt-16" />
                
                <div className="mb-8">
                  <div className="w-8 h-1 bg-blue-600 rounded-full mb-4" />
                  <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter leading-tight">
                    Gửi Yêu Cầu Liên Hệ
                  </h2>
                </div>
                <GeneralContactForm />
              </div>
            </motion.div>
          </div>

          <section className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Phone, title: "Đường dây nóng", value: SITE.phone },
              { icon: Mail, title: "Hòm thư điện tử", value: SITE.email },
              { icon: MapPin, title: "Địa điểm kết nối", value: SITE.address },
            ].map((info, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-8 rounded-[2rem] bg-white border border-slate-50 shadow-sm shadow-blue-900/5 flex flex-col items-center text-center group hover:-translate-y-1 transition-all duration-500"
              >
                <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-blue-600 mb-6 group-hover:bg-blue-600 group-hover:text-white transition-all">
                  <info.icon className="w-5 h-5" />
                </div>
                <h4 className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">{info.title}</h4>
                <p className="text-base font-bold text-slate-900 break-words w-full">{info.value}</p>
              </motion.div>
            ))}
          </section>
        </div>
      </div>
    </main>
  );
}
