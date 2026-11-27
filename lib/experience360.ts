import { SITE } from "@/lib/site";

export type Experience360Item = {
  title: string;
  desc: string;
  slug: string;
  label: string;
  media: string;
  cloudinaryPublicId?: string;
  stat: string;
  accent: string;
};

export const EXPERIENCE_360_ITEMS: Experience360Item[] = [
  {
    title: "Lối vào từ đường chính",
    desc: "Cảnh mở đầu hành trình 360° tại Bệnh viện Mắt VISI Đà Lạt — từ lối vào trên đường Bùi Thị Xuân nhìn vào hiên và sảnh đón tiếp.",
    slug: "loi-vao-tu-duong-chinh",
    label: "Điểm chạm 01",
    media: "/images/visidalat-hero.jpg",
    cloudinaryPublicId: "visi-dalat/f1-01-loi-vao-tu-duong-chinh",
    stat: "Ngoài trời - Lối vào chính",
    accent: "#1a73e8",
  },
];

export const EXPERIENCE_360_MAP = Object.fromEntries(
  EXPERIENCE_360_ITEMS.map((item) => [item.slug, item]),
);
