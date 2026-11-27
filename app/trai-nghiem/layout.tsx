import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Trải Nghiệm Toàn Cảnh 360° | Bệnh Viện Mắt VISI Đà Lạt",
  description: "Khám phá không gian bệnh viện mắt VISI Đà Lạt qua công nghệ Virtual Tour 360°. Trải nghiệm thực tế ảo kết hợp Audio Guide giúp xóa bỏ lo âu trước khi thăm khám.",
  alternates: {
    canonical: "/trai-nghiem",
  },
  openGraph: {
    title: "Trải Nghiệm Toàn Cảnh 360° | Bệnh Viện Mắt VISI Đà Lạt | OrcaX",
    description: "Khám phá không gian bệnh viện mắt VISI Đà Lạt qua công nghệ Virtual Tour 360°. Trải nghiệm thực tế ảo kết hợp Audio Guide giúp xóa bỏ lo âu trước khi thăm khám.",
    url: `${SITE.url}/trai-nghiem`,
    siteName: SITE.name,
    locale: "vi_VN",
    type: "website",
    images: [
      {
        url: SITE.ogImage,
        width: 1200,
        height: 630,
        alt: "Trải nghiệm 360° OrcaX",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Trải Nghiệm Toàn Cảnh 360° | Bệnh Viện Mắt VISI Đà Lạt | OrcaX",
    description: "Khám phá không gian bệnh viện mắt VISI Đà Lạt qua công nghệ Virtual Tour 360°.",
    images: [SITE.ogImage],
  },
};

export default function ExperienceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
