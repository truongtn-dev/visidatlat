import Link from "next/link";
import { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import AiSelfieScreeningPanel from "@/components/AEye/AiSelfieScreeningPanel";

export const metadata: Metadata = {
  title: "AI Selfie sàng lọc mắt | OrcaX",
  description:
    "AI Selfie sàng lọc vùng mắt tại OrcaX: tải/chụp ảnh cận mắt để nhận gợi ý loại trừ theo nhóm bệnh thường gặp.",
  keywords: ["AI selfie sàng lọc mắt", "phan tich anh mat", "sang loc benh mat", "OrcaX", "VISI"],
};

export default function AiSelfieScreeningPage() {
  return (
    <main className="min-h-screen bg-white pt-32 pb-16">
      <section className="container mx-auto max-w-7xl px-4">
        <header className="mb-6">
          <nav aria-label="Breadcrumb" className="mb-4">
            <Link
              href="/ai-tam-soat"
              className="group inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 transition-all hover:text-blue-600"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
              Quay lại AI tầm soát
            </Link>
          </nav>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 md:text-4xl">AI Selfie sàng lọc</h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 md:text-base">
            Chụp hoặc tải ảnh cận vùng mắt để AI phân tích theo hướng sàng lọc và gợi ý loại trừ. Kết quả không thay thế thăm khám bác sĩ.
          </p>
        </header>
        <AiSelfieScreeningPanel />
      </section>
    </main>
  );
}
