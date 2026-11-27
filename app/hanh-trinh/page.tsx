import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import HanhTrinhClient from "@/components/HanhTrinhClient";

export const metadata: Metadata = {
  title: "Hành trình phát triển",
  description: "Khám phá hành trình hình thành và phát triển của dự án OrcaX - từ ý tưởng sinh viên đến giải pháp y tế số chuyên nghiệp.",
  alternates: {
    canonical: "/hanh-trinh",
  },
  openGraph: {
    title: "Hành trình phát triển | OrcaX",
    description: "Câu chuyện hành trình kiến tạo giải pháp y tế số của đội ngũ OrcaX.",
    url: `${SITE.url}/hanh-trinh`,
    siteName: SITE.name,
    locale: "vi_VN",
    type: "website",
    images: [{ url: SITE.ogImage, width: 1200, height: 630, alt: "Hành trình OrcaX" }],
  },
};

export default function JourneyPage() {
  return <HanhTrinhClient />;
}
