import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import TraiNghiemClient from "@/components/TraiNghiemClient";

export const metadata: Metadata = {
  title: "Trải nghiệm 360°",
  description:
    "Khởi động hành trình 360 tại khu vực ngoài trời bệnh viện VISI với chế độ full màn hình tương tác.",
  alternates: {
    canonical: "/trai-nghiem",
  },
  openGraph: {
    title: "Trải nghiệm 360° | OrcaX",
    description:
      "Bắt đầu trải nghiệm ngoài trời với chế độ immersive toàn màn hình, sau đó di chuyển theo một luồng liền mạch.",
    url: `${SITE.url}/trai-nghiem`,
    siteName: SITE.name,
    locale: "vi_VN",
    type: "website",
    images: [
      { url: SITE.ogImage, width: 1200, height: 630, alt: "Trải nghiệm 360°" },
    ],
  },
};

export default function ExperiencePage() {
  const breadcrumbSchema = buildBreadcrumbJsonLd(SITE.url, [
    { name: "Trang chủ", path: "/" },
    { name: "Trải nghiệm", path: "/trai-nghiem" },
  ]);

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Trải nghiệm 360°",
    url: `${SITE.url}/trai-nghiem`,
    description:
      "Trang định hướng hành trình trải nghiệm bệnh viện mắt VISI dưới định dạng không gian số 360.",
    inLanguage: "vi-VN",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          url: `${SITE.url}/trai-nghiem/hanh-trinh`,
          name: "Hành trình 360 liền mạch từ ngoài trời vào bên trong",
        },
      ],
    },
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />

      {/* Modern Premium UI/UX for Experience Orientation */}
      <TraiNghiemClient />
    </main>
  );
}
