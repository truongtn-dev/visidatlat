import Link from "next/link";
import { Metadata } from "next";
import { ScanLine, ArrowRight, ShieldCheck, Brain, Activity, CircleAlert, CheckCircle2 } from "lucide-react";
import { SITE } from "@/lib/site";

const pageUrl = `${SITE.url}/ai-tam-soat`;

export const metadata: Metadata = {
  title: "AI tầm soát mắt | OrcaX",
  description:
    "Trung tâm công cụ AI nhãn khoa OrcaX — sàng lọc & gợi ý, không thay thế khám bác sĩ. Mỗi chức năng có trang riêng, dễ mở rộng.",
  keywords: [
    "AI tầm soát mắt",
    "trung tâm AI nhãn khoa",
    "AI screening hub",
    "kiểm tra thị lực AI",
    "AI selfie sàng lọc mắt",
    "sàng lọc bệnh mắt",
    "OrcaX",
    "VISI",
  ],
  authors: [{ name: "OrcaX Team - FPT Cần Thơ", url: SITE.url }],
  creator: "OrcaX",
  publisher: "OrcaX",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  alternates: {
    canonical: "/ai-tam-soat",
  },
  openGraph: {
    title: "AI tầm soát mắt | OrcaX",
    description:
      "Công cụ AI nhãn khoa — sàng lọc & gợi ý, không thay thế khám bác sĩ.",
    url: pageUrl,
    siteName: SITE.name,
    locale: "vi_VN",
    type: "website",
    images: [
      {
        url: "/images/ai-tam-soat-thumbnail.png",
        width: 1200,
        height: 630,
        alt: "AI tầm soát mắt — OrcaX",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI tầm soát mắt | OrcaX",
    description:
      "Công cụ AI nhãn khoa — sàng lọc & gợi ý, không thay thế khám bác sĩ.",
    images: ["/images/ai-tam-soat-thumbnail.png"],
  },
};

const aiTools = [
  {
    title: "AI kiểm tra thị lực",
    description: "Camera định vị khoảng cách và bài test thị giác số theo quy trình sàng lọc.",
    href: "/ai-tam-soat/kiem-tra-thi-luc",
    tag: "Đang hoạt động",
  },
  {
    title: "AI Selfie sàng lọc",
    description: "Chụp cận vùng mắt để AI phân tích và đưa gợi ý loại trừ các nhóm bệnh thường gặp.",
    href: "/ai-tam-soat/selfie-sang-loc",
    tag: "Đang hoạt động",
  },
  {
    title: "AI hỏi đáp nhãn khoa",
    description: "Hỏi đáp theo tình huống triệu chứng với định hướng sàng lọc và khuyến nghị đi khám.",
    href: "#",
    tag: "Sắp ra mắt",
  },
  {
    title: "AI theo dõi tiến triển",
    description: "Theo dõi thay đổi theo mốc thời gian để hỗ trợ nhận diện dấu hiệu cần tái khám sớm.",
    href: "#",
    tag: "Sắp ra mắt",
  },
] as const;

function AiTamSoatJsonLd() {
  const graph = [
    {
      "@type": "WebPage",
      "@id": `${pageUrl}#webpage`,
      url: pageUrl,
      name: "AI tầm soát mắt | OrcaX",
      description:
        "Trung tâm công cụ AI nhãn khoa OrcaX — sàng lọc & gợi ý, không thay thế khám bác sĩ.",
      isPartOf: {
        "@type": "WebSite",
        "@id": `${SITE.url}/#website`,
        name: SITE.name,
        url: SITE.url,
      },
      inLanguage: "vi-VN",
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Trang chủ", item: SITE.url },
        { "@type": "ListItem", position: 2, name: "AI tầm soát mắt", item: pageUrl },
      ],
    },
    {
      "@type": "ItemList",
      name: "Danh mục công cụ AI nhãn khoa",
      numberOfItems: aiTools.length,
      itemListElement: aiTools.map((tool, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: tool.title,
        description: tool.description,
        ...(tool.href !== "#" ? { url: `${SITE.url}${tool.href}` } : {}),
      })),
    },
  ];
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }) }}
    />
  );
}

export default function AiTamSoatPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-white pt-32 pb-16 selection:bg-blue-100">
      <section className="relative px-4">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-20 right-0 h-[34rem] w-[34rem] rounded-full bg-blue-100/70 blur-[120px]" />
          <div className="absolute -bottom-20 left-0 h-[28rem] w-[28rem] rounded-full bg-indigo-100/60 blur-[120px]" />
        </div>
        <div className="container relative z-10 mx-auto max-w-7xl">
          <div className="grid items-start gap-6 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/90 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-blue-700 shadow-sm">
                <ScanLine className="h-3.5 w-3.5" />
                AI Screening Hub
              </p>
              <h1 className="text-4xl font-black tracking-tight text-slate-900 md:text-6xl">AI tầm soát mắt</h1>
              <p className="mt-4 max-w-4xl text-base leading-relaxed text-slate-600">
                Trung tâm AI theo mô hình danh mục: mỗi chức năng có trang riêng để mở rộng lâu dài, quản trị nội dung dễ hơn và SEO rõ ràng hơn.
                Mọi kết quả đều theo hướng <strong>sàng lọc & gợi ý loại trừ</strong>, <strong>không thay thế chẩn đoán bác sĩ</strong>.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" /> Định hướng an toàn y khoa
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm">
                  <Brain className="h-4 w-4 text-blue-600" /> Kiến trúc sẵn sàng 10+ công cụ AI
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm">
                  <Activity className="h-4 w-4 text-indigo-600" /> Theo dõi thống kê sử dụng theo từng module
                </span>
              </div>
            </div>

            <div className="relative hidden lg:block">
              <div className="absolute -top-5 -left-4 h-24 w-24 rounded-full bg-blue-200/60 blur-2xl" />
              <div className="absolute -right-2 bottom-8 h-20 w-20 rounded-full bg-indigo-200/70 blur-2xl" />
              <div className="relative rounded-[28px] border border-white/90 bg-white/85 p-6 shadow-[0_30px_80px_-24px_rgba(37,99,235,0.28)] backdrop-blur">
                <div className="mb-5 flex items-center justify-between">
                  <p className="text-xs font-black uppercase tracking-wider text-blue-700">Bắt đầu nhanh</p>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-black text-emerald-700">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                    Live
                  </span>
                </div>
                <div className="space-y-3">
                  <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
                    <p className="text-xs font-bold text-blue-700">Luồng đề xuất</p>
                    <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-slate-700">
                      <li>
                        Chụp ảnh bằng <strong>AI Selfie sàng lọc</strong>.
                      </li>
                      <li>Hỏi follow-up trong cùng phiên.</li>
                      <li>Nếu có cờ đỏ, đặt lịch khám ngay.</li>
                    </ol>
                  </div>
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3">
                    <p className="flex items-start gap-2 text-xs font-semibold leading-relaxed text-amber-900">
                      <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                      Đi khám khẩn nếu đau nhức tăng nhanh, nhìn mờ đột ngột, sợ sáng nhiều, chảy mủ hoặc chấn thương mắt.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3">
                    <p className="flex items-start gap-2 text-xs font-semibold leading-relaxed text-emerald-900">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                      Mẹo trước khi chụp: tháo kính, nhìn thẳng camera, giữ mắt mở tự nhiên trong vùng đủ sáng.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto mt-10 max-w-7xl px-4">
        <div className="mb-6">
          <h2 className="text-3xl font-black tracking-tight text-slate-900 md:text-4xl">Danh mục công cụ AI</h2>
          <p className="mt-2 text-sm font-medium text-slate-500 md:text-base">
            Chọn công cụ phù hợp theo nhu cầu sàng lọc và tiếp tục theo dõi trong cùng hành trình.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {aiTools.map((tool) => {
            const isAvailable = tool.href !== "#";
            const cardClassName =
              "group rounded-[28px] border border-white/80 bg-white/80 p-6 shadow-[0_25px_60px_-20px_rgba(37,99,235,0.18)] backdrop-blur transition";
            const cardBody = (
              <>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 className="text-lg font-black text-slate-900">{tool.title}</h3>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wide ${
                      isAvailable ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {tool.tag}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-slate-600">{tool.description}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-black text-blue-700">
                  {isAvailable ? "Mở chức năng" : "Đang chuẩn bị"}
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                </span>
              </>
            );

            if (!isAvailable) {
              return (
                <div key={tool.title} className={cardClassName}>
                  {cardBody}
                </div>
              );
            }

            return (
              <Link key={tool.title} href={tool.href} className={`${cardClassName} hover:-translate-y-0.5`}>
                {cardBody}
              </Link>
            );
          })}
        </div>

        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
          Tuyên bố y khoa: Các module AI chỉ hỗ trợ sàng lọc, gợi ý loại trừ và định hướng đi khám. Không dùng để tự chẩn đoán hoặc thay thế bác sĩ.
        </div>
      </section>
      <AiTamSoatJsonLd />
    </main>
  );
}
