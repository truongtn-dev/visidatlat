import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import BookingClient from "@/components/BookingClient";

export const metadata: Metadata = {
  title: "Đặt lịch trải nghiệm",
  description: "Đăng ký trải nghiệm không gian y tế số 360 độ và nhận tư vấn nhãn khoa từ đội ngũ chuyên gia OrcaX.",
  alternates: {
    canonical: "/dat-lich",
  },
  openGraph: {
    title: "Đặt lịch trải nghiệm | OrcaX",
    description: "Đăng ký tư vấn và trải nghiệm công nghệ OrcaX.",
    url: `${SITE.url}/dat-lich`,
    siteName: SITE.name,
    locale: "vi_VN",
    type: "website",
    images: [{ url: SITE.ogImage, width: 1200, height: 630, alt: "Đặt lịch OrcaX" }],
  },
};

export default function BookingPage() {
  return <BookingClient />;
}
