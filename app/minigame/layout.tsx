import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hub Mini-Game Nhãn Khoa | Trò chơi luyện mắt - OrcaX",
  description: "Trung tâm mini-game nhãn khoa của OrcaX: mù màu, phản xạ mắt, chớp mắt và các thử thách thị giác tương tác dành cho mọi lứa tuổi.",
  keywords: ["game nhãn khoa", "trò chơi luyện mắt", "phản xạ mắt", "mù màu", "OrcaX", "Bệnh viện mắt VISI"],
};

export default function MinigameLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
