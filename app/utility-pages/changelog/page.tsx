import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Nhật ký thay đổi",
  description: "Lịch sử cập nhật website Orcax.",
  alternates: {
    canonical: "/utility-pages/changelog",
  },
  openGraph: {
    title: "Nhật ký thay đổi | OrcaX",
    description: "Lịch sử cập nhật và thay đổi quan trọng của website OrcaX.",
    url: `${SITE.url}/utility-pages/changelog`,
    siteName: SITE.name,
    type: "website",
    locale: "vi_VN",
    images: [
      {
        url: SITE.ogImage,
        width: 1200,
        height: 630,
        alt: "Nhật ký thay đổi OrcaX",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nhật ký thay đổi | OrcaX",
    description: "Cập nhật các phiên bản và thay đổi mới trên nền tảng OrcaX.",
    images: [SITE.ogImage],
  },
};

export default function ChangelogPage() {
  return (
    <div className="pt-16 lg:pt-20">
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <h1 className="font-display text-3xl font-bold text-orcax-dark">
            Nhật ký thay đổi
          </h1>
          <p className="mt-4 text-gray-600">
            Phiên bản Next.js — chuyển từ HTML tĩnh sang Next.js, chuẩn SEO, nội
            dung tiếng Việt, thương hiệu Orcax.
          </p>
        </div>
      </section>
    </div>
  );
}
