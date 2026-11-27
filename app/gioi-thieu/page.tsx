import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import GioiThieuClient from "@/components/GioiThieuClient";

export const metadata: Metadata = {
  title: "Giới thiệu dự án OrcaX",
  description:
    "Khám phá câu chuyện, sứ mệnh, đội ngũ và định hướng phát triển của OrcaX trong hành trình số hóa trải nghiệm y tế 360 độ.",
  keywords: [
    "gioi thieu OrcaX",
    "du an OrcaX",
    "VISI Da Lat",
    "trai nghiem y te so",
    "tour benh vien 360",
  ],
  alternates: {
    canonical: "/gioi-thieu",
  },
  openGraph: {
    title: "Giới thiệu dự án OrcaX",
    description:
      "Hành trình xây dựng trải nghiệm bệnh viện mắt 360 độ kết hợp Audio Guide bởi đội ngũ OrcaX.",
    url: `${SITE.url}/gioi-thieu`,
    siteName: SITE.name,
    locale: "vi_VN",
    type: "website",
    images: [
      {
        url: SITE.ogImage,
        width: 1200,
        height: 630,
        alt: "Giới thiệu OrcaX",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Giới thiệu dự án OrcaX",
    description:
      "Tìm hiểu mục tiêu và giá trị cốt lõi phía sau hệ sinh thái trải nghiệm y tế số OrcaX.",
    images: [SITE.ogImage],
  },
};

export default function AboutPage() {
  const breadcrumbSchema = buildBreadcrumbJsonLd(SITE.url, [
    { name: "Trang chủ", path: "/" },
    { name: "Giới thiệu", path: "/gioi-thieu" },
  ]);

  const ldJson = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "Giới thiệu dự án OrcaX",
    url: `${SITE.url}/gioi-thieu`,
    description:
      "Thông tin tổng quan về dự án OrcaX, đội ngũ thực hiện và định hướng phát triển trải nghiệm y tế số.",
    inLanguage: "vi-VN",
    publisher: {
      "@type": "Organization",
      name: SITE.name,
      url: SITE.url,
    },
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ldJson) }}
      />

      {/* Modern UI/UX Interactive Component */}
      <GioiThieuClient />
    </main>
  );
}
