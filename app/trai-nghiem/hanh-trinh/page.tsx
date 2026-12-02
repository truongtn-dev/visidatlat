import type { Metadata } from "next";
import { Suspense } from "react";
import { SITE } from "@/lib/site";
import { EXPERIENCE_360_ITEMS } from "@/lib/experience360";
import { resolveExperienceImage } from "@/lib/cloudinary";
import dynamic from "next/dynamic";

const HanhTrinhExperience = dynamic(() => import("./HanhTrinhExperience"), { ssr: false });

const outdoor = EXPERIENCE_360_ITEMS[0];
const USE_LOCAL_TEST_IMAGE = false;
const LOCAL_TEST_IMAGE = "/images/visidalat-hero.jpg";

/** Ảnh share SEO — cần có file `public/images/og-hanh-trinh-dalat.jpg` trên server (commit + deploy). */
const HANH_TRINH_OG_IMAGE = `${SITE.url}/images/og-hanh-trinh-dalat.jpg`;

export const metadata: Metadata = {
  title: "Hành trình 360 tại Bệnh viện Mắt VISI Đà Lạt",
  description:
    "Trải nghiệm toàn màn hình, tự do kéo và khám phá khu vực ngoài và trong bệnh viện mắt VISI Đà Lạt.",
  robots: {
    index: false,
    follow: true,
  },
  alternates: {
    canonical: "/trai-nghiem/hanh-trinh",
  },
  openGraph: {
    title: "Hành trình 360 tại Bệnh viện Mắt VISI Đà Lạt",
    description:
      "Trải nghiệm toàn màn hình, tự do kéo và khám phá khu vực ngoài và trong bệnh viện mắt VISI Đà Lạt.",
    url: `${SITE.url}/trai-nghiem/hanh-trinh`,
    siteName: SITE.name,
    locale: "vi_VN",
    type: "website",
    images: [
      {
        url: HANH_TRINH_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Lối vào — Bệnh viện Mắt VISI Đà Lạt · Hành trình 360°",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hành trình 360 tại Bệnh viện Mắt VISI Đà Lạt",
    description:
      "Trải nghiệm toàn màn hình, tự do kéo và khám phá khu vực ngoài và trong bệnh viện mắt VISI Đà Lạt.",
    images: [HANH_TRINH_OG_IMAGE],
  },
};

export default function ExperienceImmersivePage() {
  const cloudinaryImage = resolveExperienceImage(
    outdoor.cloudinaryPublicId,
    outdoor.media,
    {
      /**
       * Ảnh mở đầu tour: giữ đúng độ phân giải gốc 5760×2880 + để Cloudinary
       * tự chọn định dạng/nén (`f_auto,q_auto`). Cấu hình cũ ép 4096×2048 q_100
       * jpg vừa mất 29% điểm ảnh vừa phình file (đo thực tế tới 4.2MB).
       */
      width: 5760,
      height: 2880,
      crop: "fill",
      quality: "auto",
      format: "auto",
    },
  );

  const imageSrc = USE_LOCAL_TEST_IMAGE ? LOCAL_TEST_IMAGE : cloudinaryImage;

  return (
    <Suspense fallback={null}>
      <HanhTrinhExperience
        imageSrc={imageSrc}
        fallbackSrc={LOCAL_TEST_IMAGE}
        imageAlt={outdoor.title}
      />
    </Suspense>
  );
}
