import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Hướng dẫn phong cách",
  description: "Style guide và quy tắc giao diện Orcax.",
  alternates: {
    canonical: "/utility-pages/style-guide",
  },
  openGraph: {
    title: "Hướng dẫn phong cách | OrcaX",
    description:
      "Quy chuẩn typography, màu sắc và hệ thành phần giao diện của OrcaX.",
    url: `${SITE.url}/utility-pages/style-guide`,
    siteName: SITE.name,
    type: "website",
    locale: "vi_VN",
    images: [
      { url: SITE.ogImage, width: 1200, height: 630, alt: "Style guide OrcaX" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hướng dẫn phong cách | OrcaX",
    description: "Bộ quy chuẩn giao diện và phong cách trình bày của OrcaX.",
    images: [SITE.ogImage],
  },
};

export default function StyleGuidePage() {
  return (
    <div className="pt-16 lg:pt-20">
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <h1 className="font-display text-3xl font-bold text-orcax-dark">
            Hướng dẫn phong cách
          </h1>
          <p className="mt-4 text-gray-600">
            Typography, màu sắc và component dùng cho website Orcax.
          </p>
        </div>
      </section>
    </div>
  );
}
