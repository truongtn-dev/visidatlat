import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dinh dưỡng Ghép đôi | Trò chơi Trí tuệ & Dinh dưỡng Mắt",
  description: "Tham gia thử thách ghép 3 thực phẩm bổ mắt 'Dinh dưỡng Ghép đôi' tại OrcaX. Khám phá 10 cấp độ thú vị và nhận diện các loại vitamin tốt cho thị giác của bạn.",
  keywords: ["dinh dưỡng mắt", "game ghép 3", "candy crush nhãn khoa", "OrcaX game", "luyện mắt trực tuyến", "vitamin cho mắt"],
  openGraph: {
    title: "Dinh dưỡng Ghép đôi | Game Trí tuệ Dinh dưỡng Mắt",
    description: "Ghép 3 thực phẩm tốt cho mắt để ghi điểm và leo hạng Bảng Vàng OrcaX.",
    images: ["/images/minigame-og/minigame-og-dinh-duong-ghep-doi.png"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dinh dưỡng Ghép đôi | OrcaX Minigame",
    description: "Trò chơi giáo dục về dinh dưỡng nhãn khoa phiên bản Candy Dash.",
    images: ["/images/minigame-og/minigame-og-dinh-duong-ghep-doi.png"],
  }
};

export default function NutritionMatchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
