"use client";

import Link from "next/link";
import { 
  CalendarDays, 
  UsersRound, 
  Search, 
  Handshake, 
  Rocket, 
  Flag, 
  Lightbulb, 
  ArrowRight 
} from "lucide-react";
import { motion } from "framer-motion";

export default function HanhTrinhClient() {
  return (
    <main id="main-content" tabIndex={-1}>
      <div className="min-h-screen bg-slate-100 pt-16 sm:pt-20 lg:pt-20">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-blue-100 bg-[radial-gradient(circle_at_12%_18%,#dbeafe_0%,transparent_34%),radial-gradient(circle_at_90%_78%,#bae6fd_0%,transparent_38%),linear-gradient(130deg,#f7fbff_0%,#edf4ff_45%,#e7f0ff_100%)] py-14 sm:py-20 lg:py-24">
          <svg 
            viewBox="0 0 1200 240" 
            className="pointer-events-none absolute bottom-0 left-0 h-28 w-full text-blue-200/70 sm:h-36" 
            aria-hidden="true"
          >
            <path d="M0,170 C140,120 280,210 420,170 C560,128 700,80 840,118 C980,154 1120,212 1200,170 L1200,240 L0,240 Z" fill="currentColor"></path>
          </svg>
          
          <div className="pointer-events-none absolute left-8 top-10 h-20 w-20 animate-pulse rounded-full border-4 border-blue-300/60" />
          <div className="pointer-events-none absolute right-10 top-24 h-14 w-14 animate-bounce rounded-full bg-cyan-200/60" />
          
          <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-start gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-8">
              <div>
                <p className="inline-flex rounded-full border border-blue-300/70 bg-white/75 px-4 py-1 text-xs font-extrabold uppercase tracking-[0.16em] text-blue-700">Dấu ấn & Cột mốc</p>
                <h1 className="mt-4 max-w-4xl text-3xl font-extrabold leading-tight text-slate-900 sm:text-5xl lg:text-6xl uppercase tracking-tighter">Chặng Đường Hình Thành Dự Án</h1>
                <p className="mt-5 max-w-3xl text-base leading-relaxed text-slate-600 sm:text-lg">Nhìn lại hành trình hiện thực hóa ý tưởng khởi nghiệp y khoa số của nhóm sinh viên ĐH FPT. Từ ngày thành lập team 05/01/2026, tìm bài toán phù hợp, liên hệ hỗ trợ kết nối đến mục tiêu triển lãm tháng 04/2026.</p>
              </div>
              
              <aside className="relative min-h-[320px] overflow-hidden rounded-3xl border border-blue-200/80 bg-white/90 p-4 shadow-[0_18px_45px_rgba(30,64,175,0.14)] sm:p-5">
                <div className="pointer-events-none absolute -right-6 -top-10 h-32 w-32 rounded-full bg-blue-200/45 blur-2xl" />
                <div className="pointer-events-none absolute -bottom-8 left-0 h-24 w-24 rounded-full bg-cyan-200/55 blur-2xl" />
                
                <div className="mb-3 flex items-center justify-between">
                  <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-blue-700">
                    <CalendarDays className="h-4 w-4" />
                    Snapshot 2026
                  </p>
                  <span className="rounded-full bg-blue-50 px-2 py-1 text-[11px] font-bold text-blue-700 animate-pulse">Đang cập nhật</span>
                </div>
                
                <svg viewBox="0 0 380 120" className="mb-3 h-16 w-full text-blue-400/75" aria-hidden="true">
                  <path d="M6 88 C66 34, 112 104, 172 64 C228 28, 274 88, 374 32" stroke="currentColor" strokeWidth="3" fill="none" strokeDasharray="8 7"></path>
                  <circle cx="6" cy="88" r="5" fill="#2563eb">
                    <animate attributeName="r" values="5;6;5" dur="2s" repeatCount="indefinite"></animate>
                  </circle>
                  <circle cx="172" cy="64" r="5" fill="#0ea5e9">
                    <animate attributeName="r" values="5;7;5" dur="2.2s" repeatCount="indefinite"></animate>
                  </circle>
                  <circle cx="374" cy="32" r="5" fill="#1d4ed8">
                    <animate attributeName="r" values="5;6.5;5" dur="1.8s" repeatCount="indefinite"></animate>
                  </circle>
                </svg>
                
                <div className="space-y-2">
                  {[
                    { date: "05/01/2026", title: "Thành lập team", icon: UsersRound },
                    { date: "01/2026", title: "Tìm bài toán dự án", icon: Search },
                    { date: "02/2026", title: "Liên hệ hỗ trợ", icon: Handshake }
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-3 rounded-xl border border-blue-50 bg-white/90 px-3 py-2 transition-all hover:border-blue-200 hover:shadow-sm">
                      <span className="mt-0.5 inline-flex h-8 w-8 flex-none items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                        <item.icon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-wide text-blue-700">{item.date}</p>
                        <p className="text-sm font-bold text-slate-800">{item.title}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </aside>
            </div>

            {/* Current Status Row */}
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                { 
                  label: "Ngày hiện tại", 
                  value: "09/03/2026", 
                  desc: "Hoàn thiện câu chuyện dự án, trải nghiệm demo.",
                  icon: CalendarDays,
                  color: "blue",
                  tag: "Live"
                },
                { 
                  label: "Mục tiêu gần nhất", 
                  value: "Triển lãm 04/2026", 
                  desc: "Hoàn chỉnh demo, cải thiện thông điệp dự án.",
                  icon: Rocket,
                  color: "cyan",
                  tag: "Sprint"
                },
                { 
                  label: "Ghi chú mở", 
                  value: "Sẽ cập nhật thêm", 
                  desc: "Các hoạt động mới sẽ được bổ sung liên tục.",
                  icon: Flag,
                  color: "indigo",
                  tag: "Update"
                },
              ].map((card, i) => (
                <div key={i} className={`group relative overflow-hidden rounded-2xl border border-${card.color}-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md`}>
                  <div className={`pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-${card.color}-100/50 blur-2xl`} />
                  <div className="relative z-10 flex items-center justify-between gap-2 mb-3">
                    <p className={`text-xs font-black uppercase tracking-wider text-${card.color}-700`}>{card.label}</p>
                    <span className={`inline-flex items-center gap-1 rounded-full border border-${card.color}-200 bg-${card.color}-50 px-2 py-1 text-[10px] font-black uppercase tracking-wide text-${card.color}-700`}>
                      <card.icon className="h-3 w-3" />
                      {card.tag}
                    </span>
                  </div>
                  <p className="relative z-10 text-xl font-black text-slate-900 uppercase tracking-tight">{card.value}</p>
                  <p className="relative z-10 mt-2 text-sm font-medium text-slate-600 line-clamp-2">{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Timeline Details */}
        <section className="py-12 sm:py-16 lg:py-20">
          <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 grid items-start gap-6 lg:grid-cols-[1.15fr_0.85fr]">
              <div>
                <p className="text-sm font-black uppercase tracking-widest text-blue-600 mb-2">Timeline phát triển</p>
                <h2 className="text-3xl font-black text-slate-900 sm:text-4xl uppercase tracking-tighter">Hành trình gặp nhau & Kiến tạo</h2>
                <p className="mt-4 text-slate-600 font-medium">Mỗi cột mốc là một bước tiến quan trọng về sản phẩm, định hướng và giá trị cộng đồng mà OrcaX hướng tới.</p>
              </div>
              
              <aside className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
                <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-700 mb-4">Tổng quan nhanh</p>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { val: "6", label: "Cột mốc", color: "blue" },
                    { val: "2026", label: "Giai đoạn", color: "cyan" },
                    { val: "04", label: "Mục tiêu", color: "indigo" }
                  ].map((stat, i) => (
                    <div key={i} className={`rounded-xl border border-${stat.color}-100 bg-${stat.color}-50/50 px-2 py-3 text-center`}>
                      <p className={`text-xl font-black text-${stat.color}-700`}>{stat.val}</p>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </aside>
            </div>

            <div className="relative">
              {/* Vertical Line */}
              <div className="absolute left-4 top-0 hidden h-full w-px bg-gradient-to-b from-blue-300 via-cyan-300 to-blue-200 lg:block" />
              <div className="absolute left-[9px] top-6 hidden h-3 w-3 animate-pulse rounded-full bg-blue-500 lg:block" />
              
              <div className="space-y-4 sm:space-y-5">
              {[
                { tag: "Khởi tạo", date: "05/01/2026", title: "Thành lập team nòng cốt", desc: "Nhóm chính thức thành lập với định hướng xây sản phẩm y khoa số gần gũi cho người trẻ, bắt đầu từ nhu cầu chăm sóc thị lực hằng ngày.", icon: UsersRound },
                { tag: "Định hướng", date: "01/2026", title: "Tìm bài toán dự án", desc: "Team rà soát nhiều hướng đi khác nhau và chọn trọng tâm vào trải nghiệm giáo dục sức khỏe mắt có tính tương tác, dễ tiếp cận.", icon: Search },
                { tag: "Kết nối", date: "02/2026", title: "Liên hệ hỗ trợ kết nối", desc: "Nhóm chủ động kết nối mentor, thầy cô và các đối tác hỗ trợ để hoàn thiện góc nhìn sản phẩm, chuyên môn và truyền thông.", icon: Handshake },
                { tag: "Phát triển", date: "02-03/2026", title: "Lên concept và nguyên mẫu", desc: "Dựng phiên bản đầu của website, hệ nội dung và các trải nghiệm tương tác để kiểm thử cách người dùng tiếp cận dự án.", icon: Lightbulb },
                { tag: "Hiện tại", date: "09/03/2026", title: "Dấu mốc hiện tại", desc: "Nhóm đang hoàn thiện nhận diện thương hiệu, nâng chất lượng trải nghiệm và chuẩn hóa thông điệp để sẵn sàng bước vào giai đoạn công bố rộng hơn.", icon: Flag },
                { tag: "Mục tiêu", date: "04/2026", title: "Mục tiêu: triển lãm dự án", desc: "Mục tiêu gần nhất là tham gia triển lãm tháng 04/2026. Trong quá trình chuẩn bị, nhóm sẽ tiếp tục cập nhật thêm các hoạt động và cột mốc mới.", icon: Rocket }
              ].map((item, i) => (
                <motion.article 
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  className={`group relative grid gap-6 rounded-2xl border border-blue-100 bg-white p-5 shadow-[0_10px_30px_rgba(30,64,175,0.08)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(30,64,175,0.16)] sm:p-6 lg:grid-cols-[180px_1fr] lg:gap-8 ${i % 2 === 0 ? 'lg:ml-12' : 'lg:mr-12'}`}
                >
                  <div className="flex flex-row lg:flex-col items-center lg:items-start gap-4 lg:gap-3">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-700 transition group-hover:scale-105 group-hover:bg-blue-100">
                      <item.icon className="h-5.5 w-5.5" />
                    </span>
                    <div className="flex flex-col gap-1 lg:mt-1">
                      <span className="inline-flex w-fit rounded-full border border-blue-200 bg-blue-50 px-3 py-0.5 text-[10px] font-black uppercase tracking-wide text-blue-800">
                        {item.tag}
                      </span>
                      <p className="text-xs font-black text-slate-400 group-hover:text-slate-900 transition-colors uppercase tracking-widest">{item.date}</p>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-extrabold text-slate-900">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">{item.desc}</p>
                  </div>
                </motion.article>
              ))}
            </div>
            </div>

            {/* Bottom CTA Card */}
            <div className="relative mt-10 overflow-hidden rounded-3xl border border-blue-200 bg-[linear-gradient(145deg,#f8fbff_0%,#edf4ff_100%)] p-6 shadow-[0_18px_45px_rgba(30,64,175,0.1)] sm:p-8">
              <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-blue-200/45 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-14 left-20 h-40 w-40 rounded-full bg-cyan-200/45 blur-3xl" />
              
              <div className="relative z-10 mb-3 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-blue-700">
                  <CalendarDays className="h-3.5 w-3.5" />
                  Roadmap ngắn hạn
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-cyan-700">
                  <Flag className="h-3.5 w-3.5" />
                  Mục tiêu 04/2026
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-indigo-700">Đang tăng tốc</span>
              </div>
              
              <h3 className="mt-2 text-2xl font-extrabold text-slate-900 uppercase tracking-tight">Đích đến tháng 04/2026: Sẵn sàng cho triển lãm</h3>
              <p className="mt-3 max-w-4xl text-sm leading-relaxed text-slate-700 font-medium sm:text-base">Team còn mới thành lập nên ưu tiên hiện tại là hoàn thiện bản trình diễn ổn định, tài liệu giới thiệu rõ ràng và câu chuyện dự án thuyết phục. Trong giai đoạn này, nhóm sẽ tiếp tục cập nhật thêm các mốc mới về kết nối hỗ trợ và tiến độ chuẩn bị triển lãm.</p>
              
              <div className="relative z-10 mt-6">
                <div className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  <span>Tiến độ chuẩn bị</span>
                  <span>Giai đoạn 1/3</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-blue-100">
                  <div className="h-full w-[36%] animate-pulse rounded-full bg-[linear-gradient(90deg,#2563eb,#06b6d4)]" />
                </div>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                {[
                  { title: "Công việc 1", icon: Rocket, desc: "Chốt phiên bản demo ổn định để trình diễn trực tiếp.", color: "blue" },
                  { title: "Công việc 2", icon: Lightbulb, desc: "Bổ sung nội dung story dự án, mục tiêu và tác động xã hội.", color: "cyan" },
                  { title: "Công việc 3", icon: Handshake, desc: "Tiếp tục liên hệ hỗ trợ kết nối để mở rộng cơ hội hợp tác.", color: "indigo" }
                ].map((task, i) => (
                  <div key={i} className="group relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                    <div className={`pointer-events-none absolute bottom-0 right-0 h-12 w-12 rounded-tl-2xl bg-${task.color}-50/50`} />
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className={`inline-flex items-center gap-1 rounded-full border border-${task.color}-100 bg-${task.color}-50 px-2 py-1 text-[10px] font-black uppercase tracking-wide text-${task.color}-700`}>{task.title}</span>
                      <span className={`relative z-10 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-${task.color}-50 text-${task.color}-600 group-hover:bg-${task.color}-600 group-hover:text-white transition-colors`}>
                        <task.icon className="h-4 w-4" />
                      </span>
                    </div>
                    <p className="text-sm font-semibold leading-relaxed text-slate-600">{task.desc}</p>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link 
                  href="/minigame"
                  className="inline-flex items-center gap-3 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-4 text-xs font-black uppercase tracking-widest text-white transition hover:brightness-110 shadow-lg active:scale-95"
                >
                  Xem trải nghiệm dự án
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link 
                  href="/lien-he"
                  className="inline-flex items-center gap-3 rounded-2xl border-2 border-slate-100 bg-white px-8 py-4 text-xs font-black uppercase tracking-widest text-slate-900 transition hover:bg-slate-50 active:scale-95"
                >
                  Kết nối cùng nhóm
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
