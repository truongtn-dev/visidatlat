import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Chẩn đoán Độ nhạy Tương phản AI | Vision Lab",
  description: "Kiểm tra khả năng phân tách hình ảnh của võng mạc qua công nghệ Gabor Patch AI. Phát hiện sớm các vấn đề thị lực tiềm ẩn ngay tại nhà và nhận chứng chỉ thị lực độc bản.",
  keywords: ["contrast sensitivity", "độ nhạy tương phản", "kiểm tra mắt", "thị lực AI", "Gabor patch", "OrcaX"],
  openGraph: {
    title: "Chẩn đoán Độ nhạy Tương phản AI | OrcaX",
    description: "Công nghệ chẩn đoán thị lực tiên tiến từ OrcaX Vision Lab.",
    images: ["/images/minigame-og/minigame-og-do-nhay-tuong-phan.png"],
  },
};

export default function ContrastSensitivityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
