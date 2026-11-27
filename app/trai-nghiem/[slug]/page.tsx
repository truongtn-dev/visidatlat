import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SITE } from "@/lib/site";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import { EXPERIENCE_360_MAP } from "@/lib/experience360";

const slugs = EXPERIENCE_360_MAP;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = slugs[slug];
  if (!item) return { title: "Trải nghiệm 360" };
  return {
    title: `${item.title} | Trải nghiệm 360`,
    description: item.desc,
    alternates: {
      canonical: `/trai-nghiem/${slug}`,
    },
    openGraph: {
      title: `${item.title} | OrcaX`,
      description: item.desc,
      url: `${SITE.url}/trai-nghiem/${slug}`,
      siteName: SITE.name,
      locale: "vi_VN",
      type: "article",
      images: [
        { url: SITE.ogImage, width: 1200, height: 630, alt: item.title },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${item.title} | OrcaX`,
      description: item.desc,
      images: [SITE.ogImage],
    },
  };
}

export default async function ExperienceSlugPage({ params }: Props) {
  const { slug } = await params;
  const item = slugs[slug];
  if (!item) notFound();

  const breadcrumbSchema = buildBreadcrumbJsonLd(SITE.url, [
    { name: "Trang chủ", path: "/" },
    { name: "Trải nghiệm", path: "/trai-nghiem" },
    { name: item.title, path: `/trai-nghiem/${slug}` },
  ]);

  return (
    <div className="pt-16 sm:pt-20 lg:pt-20 min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <section className="py-10 sm:py-16 lg:py-24 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-orcax-dark break-words">
            {item.title}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-gray-600 max-w-2xl">
            {item.desc}
          </p>
          <Link
            href="/dat-lich"
            className="mt-6 sm:mt-8 inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 bg-orcax-blue text-white rounded-full font-medium hover:bg-blue-600 transition text-sm sm:text-base"
          >
            {SITE.nav.contactNow}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
