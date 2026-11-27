import { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI kiểm tra thị lực | OrcaX",
  description:
    "Kiểm tra thị lực AI tại OrcaX: camera định vị khoảng cách, bài test thị giác số. Kết quả mang tính sàng lọc, không thay thế khám bác sĩ.",
  keywords: [
    "kiểm tra thị lực AI",
    "sàng lọc thị lực",
    "Landolt C",
    "OrcaX",
    "VISI",
  ],
  openGraph: {
    title: "AI kiểm tra thị lực | OrcaX",
    description: "Sàng lọc thị lực bằng camera và bài test thị giác số.",
    images: ["/images/minigame-og/minigame-og-kiem-tra-nhan-khoa.png"],
  },
};

export default function KiemTraThiLucLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
