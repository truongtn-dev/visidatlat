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
      width: 4096,
      height: 2048,
      crop: "fill",
      quality: 100,
      format: "jpg",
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
