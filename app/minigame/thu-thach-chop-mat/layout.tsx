import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Thử Thách Chớp Mắt AI | Trị Liệu & Duy Trì Độ Ẩm Mắt - OrcaX",
  description: "Tham gia thử thách chớp mắt cùng AI để rèn luyện thói quen duy trì độ ẩm tự nhiên cho giác mạc, giúp giảm khô mắt và mỏi mắt khi làm việc với máy tính.",
  keywords: ["chớp mắt", "khô mắt", "mỏi mắt", "bài tập mắt", "AI health", "OrcaX", "VISI Đà Lạt"],
  openGraph: {
    title: "Thử Thách Chớp Mắt AI | Trị Liệu & Duy Trì Độ Ẩm Mắt - OrcaX",
    description: "Rèn luyện đôi mắt khỏe mạnh cùng trợ lý AI OrcaX qua thử thách chớp mắt thông minh.",
    images: ["/images/minigame-og/minigame-og-thu-thach-chop-mat.png"],
    type: "website",
  },
};

export default function BlinkChallengeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children};</>;
}
