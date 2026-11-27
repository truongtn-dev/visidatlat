import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kiểm tra Mù màu (Ishihara) Chuẩn Y khoa",
  description: "Xác định các rối loạn sắc giác (đỏ-xanh, vàng-xanh) qua bài kiểm tra Ishihara được chuẩn hóa bằng thuật toán AI. Nhận bản đồ sắc giác (Chromatic Map) độc bản.",
  keywords: ["mù màu", "ishihara test", "kiểm tra sắc giác", "mắt", "OrcaX", "color blind test"],
  openGraph: {
    title: "Kiểm tra Mù màu AI | OrcaX",
    description: "Công nghệ phân tích sắc giác chuẩn y khoa.",
    images: ["/images/minigame-og/minigame-og-mu-mau.png"],
  },
};

export default function IshiharaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
