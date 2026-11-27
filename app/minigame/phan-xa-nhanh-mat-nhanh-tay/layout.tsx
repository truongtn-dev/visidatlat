import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Nhanh mắt Nhanh tay | Rèn luyện Phản xạ Thị giác AI",
  description: "Trò chơi rèn luyện khả năng quan sát và phản xạ tay - mắt tinh anh. Phân tích tốc độ xử lý hình ảnh của não bộ. Nhận ngay huy hiệu kỉ lục (Reflex Record) độc bản.",
  keywords: ["phản xạ mắt", "nhanh mắt nhanh tay", "eye training", "phản xạ AI", "OrcaX", "game thị lực"],
  openGraph: {
    title: "Nhanh mắt Nhanh tay AI | OrcaX",
    description: "Rèn luyện phản xạ đôi mắt cùng công nghệ AI.",
    images: ["/images/minigame-og/minigame-og-nhanh-tay-nhanh-mat.png"],
  },
};

export default function EyeFoodLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
