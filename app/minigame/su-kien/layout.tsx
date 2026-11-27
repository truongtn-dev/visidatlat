/**
 * TEMPORARY — Metadata trang sự kiện mù màu (gỡ sau).
 */
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Thách thức sắc giác 2 phút (Sự kiện) | OrcaX",
  description:
    "Bản sự kiện tạm: chơi mù màu khó hơn trong 2 phút, bảng xếp hạng TOP 5 realtime.",
  robots: { index: false, follow: false },
};

export default function MuMauEventLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
