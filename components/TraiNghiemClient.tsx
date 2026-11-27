"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Building2,
  Compass,
  Eye,
  Hand,
  Headphones,
  Languages,
  PlayCircle,
  Route,
  Stethoscope,
  ArrowRight,
  Info
} from "lucide-react";

export default function TraiNghiemClient() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);

  return (
    <div ref={containerRef} className="relative bg-[#f8fafc] overflow-hidden">
      {/* 
        =========================================================
        HERO SECTION
        =========================================================
      */}
      <section className="relative min-h-[100vh] pt-32 pb-20 px-4 md:px-8 xl:px-0 flex items-center overflow-hidden">
        {/* Animated Background Gradients & Parallax Pattern */}
        <motion.div style={{ y: bgY }} className="absolute inset-0 pointer-events-none z-0">
          <div className="absolute inset-0 bg-blue-50/70" />
          <div className="absolute top-0 right-0 w-[50vw] h-[50vw] bg-blue-100 rounded-full blur-[100px] opacity-60 translate-x-1/3 -translate-y-1/3" />
          <div className="absolute bottom-0 left-0 w-[40vw] h-[40vw] bg-cyan-100 rounded-full blur-[100px] opacity-60 -translate-x-1/3 translate-y-1/3" />
        </motion.div>

        <div className="container mx-auto max-w-7xl relative z-10 grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Layout (Title & CTA) */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="lg:col-span-7 flex flex-col gap-8"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-blue-100 shadow-sm self-start">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-600"></span>
              </span>
              <span className="text-sm font-bold text-blue-700 tracking-wide uppercase">Không gian số toàn cảnh</span>
            </div>
            
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
              Trải nghiệm bệnh viện <br className="hidden md:block"/>
              <span className="text-blue-600">
                trước khi bạn thật sự bước vào
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-slate-600 leading-relaxed max-w-2xl">
              Một bệnh viện thân thiện từ cái nhìn đầu tiên trên màn hình sẽ đem lại tâm lý vững vàng và sự an tâm tuyệt đối khi bạn đến trực tiếp cơ sở của VISI.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 mt-4 w-full sm:w-auto">
              {/* PRIMARY HUGE CTA BUTTON */}
              <Link href="/trai-nghiem/hanh-trinh" className="group relative w-full sm:w-auto">
                <div className="absolute inset-0 bg-blue-500 rounded-full blur-lg opacity-40 group-hover:opacity-70 transition duration-500"></div>
                <div className="relative flex items-center justify-center gap-3 px-6 sm:px-10 py-4 sm:py-5 bg-blue-600 text-white rounded-full font-bold text-lg sm:text-xl hover:bg-blue-500 transition-all shadow-2xl shadow-blue-500/30 w-full hover:-translate-y-1 text-center">
                  <PlayCircle className="w-6 h-6 sm:w-7 sm:h-7 shrink-0" />
                  <span>Bắt đầu hành trình</span>
                  <div className="hidden xs:flex w-8 h-8 rounded-full bg-white/20 items-center justify-center ml-2 group-hover:bg-white/30 transition-colors">
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-0.5 duration-300" />
                  </div>
                </div>
              </Link>
              
              <Link href="/dat-lich" className="flex items-center justify-center px-6 sm:px-10 py-4 sm:py-5 rounded-full font-bold text-base sm:text-lg text-slate-700 bg-white border-2 border-slate-200 hover:border-blue-200 hover:bg-blue-50 transition-all w-full sm:w-auto text-center">
                Đặt lịch tham vấn
              </Link>
            </div>

            <div className="flex items-center gap-4 text-xs sm:text-sm font-semibold text-slate-500 mt-4 bg-white/60 w-full sm:w-max px-5 py-3 rounded-2xl border border-slate-100 backdrop-blur-sm">
              <Info className="w-5 h-5 text-blue-500 shrink-0" />
              <span>Khuyến nghị xoay ngang màn hình (nếu dùng điện thoại)</span>
            </div>
          </motion.div>

          {/* Right Layout (Highlights Panel) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
            className="lg:col-span-5 relative w-full"
          >
            <div className="bg-white/80 backdrop-blur-3xl border border-white p-6 md:p-10 rounded-[2.5rem] shadow-2xl shadow-blue-900/5 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-full -z-10 group-hover:scale-110 transition-transform duration-500" />
             {/* Floating Glassmorphism Badge */}
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute -bottom-10 -left-6 md:-left-12 p-6 rounded-3xl bg-white/90 backdrop-blur-md border border-white shadow-2xl max-w-xs z-20"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/20">
                  <PlayCircle className="text-white w-6 h-6" />
                </div>
                <div>
                  <p className="font-bold text-slate-900 leading-tight text-lg">Trực quan hóa</p>
                  <p className="text-sm text-slate-500 mt-1">Góc nhìn 360 kỹ thuật số</p>
                </div>
              </div>
            </motion.div>
              
              <h2 className="text-2xl font-bold text-slate-900 mb-8 border-b border-slate-100 pb-4">Điểm nổi bật</h2>
              
              <ul className="space-y-8">
                <li className="flex items-start gap-5">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center flex-shrink-0 text-blue-600">
                    <Compass size={24} />
                  </div>
                  <div>
                    <strong className="block text-lg font-bold text-slate-900 mb-1">Không gian 360 trực quan</strong>
                    <span className="text-slate-600 leading-relaxed">Xem trước không gian phòng chờ, khu đo khám thật trước ngày tới.</span>
                  </div>
                </li>
                
                <li className="flex items-start gap-5">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-50 flex items-center justify-center flex-shrink-0 text-cyan-600">
                    <Headphones size={24} />
                  </div>
                  <div>
                    <strong className="block text-lg font-bold text-slate-900 mb-1">Audio Guide tự động</strong>
                    <span className="text-slate-600 leading-relaxed">Lắng nghe thuyết minh thân thiện, ngắn gọn và dễ hiểu theo từng khu vực.</span>
                  </div>
                </li>
                
                <li className="flex items-start gap-5">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center flex-shrink-0 text-indigo-600">
                    <Route size={24} />
                  </div>
                  <div>
                    <strong className="block text-lg font-bold text-slate-900 mb-1">Lộ trình liền mạch</strong>
                    <span className="text-slate-600 leading-relaxed">Từ phía ngoài trời, xuyên qua sảnh và đi sâu vào từng phòng chức năng.</span>
                  </div>
                </li>
              </ul>
            </div>
            
            {/* Visual Prop */}
            <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-gradient-to-tr from-blue-600 to-cyan-400 rounded-3xl -z-20 rotate-12 blur-sm opacity-60" />
          </motion.div>
        </div>
      </section>

      {/* 
        =========================================================
        QUICK PREPARATION
        =========================================================
      */}
      <section className="py-24 relative bg-white">
        <div className="container mx-auto max-w-7xl px-4 md:px-8 xl:px-0">
          <div className="text-center mb-12">
            <span className="text-blue-600 font-bold uppercase tracking-wider text-sm">Trước khi bắt đầu</span>
            <h2 className="text-3xl md:text-5xl font-extrabold text-slate-900 mt-4 leading-tight">
              Chuẩn bị nhanh trước khi vào <br className="hidden md:block"/> chế độ toàn màn hình
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-24">
            <PrepCard 
              icon={<Eye className="w-8 h-8 text-blue-500" />}
              title="Góc nhìn trực quan"
              desc="Thấy rõ bố cục không gian, ánh sáng, cảm nhận sự an tâm tuyệt đối trước khi đếm khám."
            />
            <PrepCard 
              icon={<Hand className="w-8 h-8 text-blue-500" />}
              title="Thao tác tự nhiên"
              desc="Chỉ cần vuốt, kéo trên điện thoại hoặc di chuột để quan sát xung quanh và chạm hotspot để đi tiếp."
            />
            <PrepCard 
              icon={<Languages className="w-8 h-8 text-blue-500" />}
              title="Audio đa ngôn ngữ"
              desc="Audio luôn theo sát lộ trình, cung cấp thông tin kịp thời để xóa bỏ mọi lo âu về quy trình."
            />
          </div>

          {/* Graphical Journey Map */}
          <div className="bg-slate-50 border border-slate-100 rounded-[2.5rem] md:rounded-[3rem] p-6 md:p-16 relative overflow-hidden">
            <div className="absolute inset-0 bg-blue-50/50 mix-blend-multiply pointer-events-none" />
            
            <div className="relative z-10 text-center mb-12">
               <h3 className="text-2xl font-bold text-slate-900">Luồng tham quan chính</h3>
            </div>

            <div className="relative h-24 flex items-center px-4 max-w-4xl mx-auto hidden md:flex">
              {/* Connecting Line */}
              <div className="absolute left-0 right-0 h-2 bg-slate-200 top-1/2 -translate-y-1/2 rounded-full z-0">
                 <motion.div 
                   initial={{ width: "0%" }}
                   whileInView={{ width: "100%" }}
                   viewport={{ once: true }}
                   transition={{ duration: 2, ease: "easeInOut" }}
                   className="h-full bg-blue-600 rounded-full"
                 />
              </div>

              {/* Stops */}
              <div className="w-full flex justify-between absolute left-0 pr-0 top-1/2 -translate-y-1/2 z-10 px-6">
                <StopPoint num="01" label="Ngoài trời" icon={<Compass className="w-5 h-5" />} />
                <StopPoint num="02" label="Khu sảnh" icon={<Building2 className="w-5 h-5" />} />
                <StopPoint num="03" label="Khu chức năng" icon={<Stethoscope className="w-5 h-5" />} />
              </div>
            </div>

            {/* Mobile View for Stops */}
            <div className="md:hidden flex flex-col gap-8 relative z-10 pl-4 border-l-2 border-blue-100 ml-4">
               <MobileStopPoint num="01" label="Ngoài trời" />
               <MobileStopPoint num="02" label="Khu sảnh" />
               <MobileStopPoint num="03" label="Khu chức năng" />
            </div>

          </div>
        </div>
      </section>

      {/* 
        =========================================================
        WHAT YOU WILL SEE
        =========================================================
      */}
      <section className="relative py-24 bg-[#f8fafc]">
        <div className="container mx-auto max-w-7xl px-4 md:px-8 xl:px-0">
          <div className="grid lg:grid-cols-2 gap-12 items-end mb-16">
            <div>
              <span className="text-blue-600 font-bold uppercase tracking-wider text-sm">Hành trình chi tiết</span>
              <h2 className="text-3xl md:text-5xl font-black text-slate-900 mt-4 leading-tight">
                Những gì bạn sẽ thấy <br/> trong hành trình 360
              </h2>
            </div>
            <div className="lg:pb-2">
              <p className="text-lg text-slate-600 leading-relaxed border-l-4 border-blue-500 pl-6">
                Toàn bộ nội dung được kết nối thành một mạch liên tục để mô phỏng đúng cảm giác di chuyển và tiếp nhận khi đến bệnh viện thực tế của VISI.
              </p>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <PhaseCard 
              num="01" 
              title="Điểm ngoài trời"
              desc="Bắt đầu từ không gian mở mặt tiền để định vị tổng thể công trình, kiến trúc biểu tượng và vị trí lối dẫn vào."
              image="/images/visidalat-hero.jpg"
            />
            <PhaseCard 
              num="02" 
              title="Khu sảnh tiếp đón"
              desc="Quan sát thực tế luồng check-in tiếp nhận khách, khu vực phòng chờ tiện nghi và các hướng di chuyển đến phòng chức năng bên trong."
              image="/images/exp-dalat-sanh.jpg"
            />
            <PhaseCard 
              num="03" 
              title="Khu đo khám và điều trị"
              desc="Theo từng điểm hiển thị (hotspot) để hiểu sâu vai trò mỗi thiết bị khu vực trong quy trình thăm khám trước khi đặt lịch."
              image="/images/exp-dalat-kham.jpg"
            />
          </div>

          {/* Bottom Massive CTA wrapper */}
          <div className="mt-20 text-center bg-white p-8 md:p-24 rounded-[3rem] md:rounded-[4rem] shadow-2xl shadow-blue-600/5 border border-slate-100 relative overflow-hidden">
             <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50/50 rounded-bl-full -z-10" />
             <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-50/50 rounded-tr-full -z-10" />
             
             <div className="inline-flex items-center justify-center w-20 h-20 md:w-24 md:h-24 rounded-full bg-blue-600 mb-8 border-8 border-blue-50 shadow-xl">
                <PlayCircle className="text-white w-10 h-10 md:w-12 md:h-12" />
             </div>
             <h3 className="text-2xl md:text-5xl font-black text-slate-900 mb-8 leading-tight">
                Mọi thứ đã sẵn sàng. <br/> Nhấn bắt đầu để bước vào không gian VISI
             </h3>
             <Link href="/trai-nghiem/hanh-trinh" className="group relative inline-flex items-center justify-center">
                <div className="absolute inset-0 bg-blue-600 rounded-full blur-xl opacity-30 group-hover:opacity-50 transition duration-500"></div>
                <div className="relative inline-flex items-center justify-center gap-4 px-8 md:px-12 py-4 md:py-6 bg-blue-600 text-white rounded-full font-bold text-lg md:text-2xl hover:bg-blue-700 transition-all shadow-xl hover:-translate-y-1">
                  Bắt đầu ngay
                  <ArrowRight className="w-5 h-5 md:w-6 md:h-6 group-hover:translate-x-2 duration-300" />
                </div>
             </Link>
             <p className="mt-8 text-center text-slate-500 text-sm max-w-xl mx-auto">
               Không gian 360° khác với{" "}
               <Link href="/hanh-trinh" className="text-blue-600 font-semibold hover:underline">
                 dấu ấn & cột mốc chặng đường dự án
               </Link>
               .
             </p>
          </div>
        </div>
      </section>

    </div>
  );
}

// ------------------------------------------------------------------------------------------
// Helper Components
// ------------------------------------------------------------------------------------------

function PrepCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <motion.div 
      whileHover={{ y: -8 }}
      className="bg-white rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-10 border border-slate-100 shadow-xl shadow-slate-200/40 hover:shadow-2xl hover:shadow-blue-200/50 transition-all duration-500"
    >
      <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center mb-8 shadow-lg shadow-blue-500/20">
        <div className="text-white">{icon}</div>
      </div>
      <h3 className="text-2xl font-bold text-slate-900 mb-4">{title}</h3>
      <p className="text-slate-600 leading-relaxed text-lg">
        {desc}
      </p>
    </motion.div>
  );
}

function StopPoint({ num, label, icon }: { num: string, label: string, icon: React.ReactNode }) {
  return (
    <motion.div 
      initial={{ scale: 0.8, opacity: 0 }}
      whileInView={{ scale: 1, opacity: 1 }}
      viewport={{ once: true }}
      transition={{ delay: 0.5 + parseInt(num) * 0.2 }}
      className="relative flex flex-col items-center group cursor-default"
    >
      <div className="w-16 h-16 rounded-full bg-white border-4 border-blue-100 flex items-center justify-center z-10 group-hover:border-blue-600 group-hover:shadow-2xl transition-all shadow-lg relative">
        <div className="text-blue-600 group-hover:scale-125 transition-transform duration-300">{icon}</div>
      </div>
      <div className="absolute -bottom-12 flex flex-col items-center">
        <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Điểm {num}</span>
        <span className="font-bold text-slate-800 whitespace-nowrap bg-white px-5 py-2 rounded-full border border-slate-100 shadow-md group-hover:-translate-y-1 transition-transform">{label}</span>
      </div>
    </motion.div>
  );
}

function MobileStopPoint({ num, label }: { num: string, label: string }) {
  return (
     <div className="relative">
        <div className="absolute -left-[25px] top-1/2 -translate-y-1/2 w-3 h-3 bg-blue-500 rounded-full outline outline-4 outline-blue-50" />
        <div className="bg-white px-6 py-4 rounded-2xl border border-slate-100 shadow-sm">
           <span className="text-sm font-bold text-blue-400 block mb-1">Điểm {num}</span>
           <span className="text-lg font-bold text-slate-900">{label}</span>
        </div>
     </div>
  );
}

function PhaseCard({ num, title, desc, image }: { num: string, title: string, desc: string, image: string }) {
  return (
    <div className="bg-white rounded-[2.5rem] p-4 border border-slate-100 shadow-lg shadow-slate-200/50 flex flex-col group overflow-hidden">
       {/* Image Header Slot (Using the timeline abstract image with a blue overlay) */}
       <div className="relative h-48 rounded-[2rem] overflow-hidden mb-6 bg-blue-50">
          <img src={image} alt={title} className="w-full h-full object-cover opacity-60 mix-blend-multiply group-hover:scale-110 transition-transform duration-700" />
          <div className="absolute inset-0 bg-blue-600/10" />
          <div className="absolute top-4 left-4 w-12 h-12 bg-white rounded-2xl shadow-md flex items-center justify-center text-xl font-black text-blue-600">
            {num}
          </div>
       </div>
       
       <div className="px-4 pb-6 flex flex-col flex-1">
          <h3 className="text-2xl font-bold text-slate-900 mb-3">{title}</h3>
          <p className="text-slate-600 leading-relaxed flex-1">
            {desc}
          </p>
       </div>
    </div>
  );
}
