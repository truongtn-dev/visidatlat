/**
 * TEMPORARY — Trang chơi mù màu sự kiện báo cáo (gỡ sau).
 * Mobile-first: người chơi dùng điện thoại.
 */
"use client";

import Link from "next/link";
import { ArrowLeft, Flame } from "lucide-react";
import IshiharaEventChallenge from "@/components/IshiharaEventChallenge";

export default function MuMauEventPlayPage() {
  return (
    <main className="min-h-[100dvh] bg-gradient-to-b from-blue-50 via-white to-white text-slate-900">
      {/* Spacer navbar site — gọn trên mobile */}
      <div className="h-20 sm:h-28 lg:h-36" />
      <div className="mx-auto w-full max-w-5xl px-3 sm:px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div className="mb-4 sm:mb-6 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <Link
              href="/minigame"
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-blue-600 font-bold text-[10px] uppercase tracking-widest mb-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Hub
            </Link>
            <h1 className="text-xl sm:text-3xl font-black uppercase tracking-tighter flex items-center gap-2 truncate">
              <Flame className="w-5 h-5 sm:w-7 sm:h-7 text-blue-600 shrink-0" />
              <span className="truncate">Thách thức sắc giác</span>
            </h1>
          </div>
        </div>
        <IshiharaEventChallenge />
      </div>
    </main>
  );
}
