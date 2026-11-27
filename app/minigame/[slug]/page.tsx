import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SITE } from "@/lib/site";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

const slugs: Record<string, { name: string; category: string; desc: string }> =
  {
    "test-loan-thi": {
      name: "Test loan thi",
      category: "Minigame nhan khoa",
      desc: "Bai test banh xe truc loan thi giup nhan biet huong tia dam/nhat.",
    },
    "test-vien-thi": {
      name: "Test vien (lay net gan)",
      category: "Minigame nhan khoa",
      desc: "Mo phong kha nang lay net voi chu gan trong cac vong ngan.",
    },
    "test-mu-mau": {
      name: "Test mu mau",
      category: "Minigame nhan khoa",
      desc: "Tim o mau khac biet trong luoi mau voi do kho tang dan.",
    },
    "nhanh-mat": {
      name: "Nhanh mat - nhanh tay",
      category: "Minigame nhan khoa",
      desc: "Game phan xa 20 giay de luyen tap kha nang nhin va xu ly nhanh.",
    },
  };

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return Object.keys(slugs).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = slugs[slug];
  if (!item) return { title: "Minigame" };
  return {
    title: `${item.name} | Minigame Nhãn Khoa`,
    description: item.desc,
    alternates: {
      canonical: `/minigame/${slug}`,
    },
    openGraph: {
      title: `${item.name} | OrcaX`,
      description: item.desc,
      url: `${SITE.url}/minigame/${slug}`,
      siteName: SITE.name,
      locale: "vi_VN",
      type: "article",
      images: [{ url: SITE.ogImage, width: 1200, height: 630, alt: item.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${item.name} | OrcaX`,
      description: item.desc,
      images: [SITE.ogImage],
    },
  };
}

export default async function MinigameSlugPage({ params }: Props) {
  const { slug } = await params;
  const item = slugs[slug];
  if (!item) notFound();

  const breadcrumbSchema = buildBreadcrumbJsonLd(SITE.url, [
    { name: "Trang chủ", path: "/" },
    { name: "Minigame", path: "/minigame" },
    { name: item.name, path: `/minigame/${slug}` },
  ]);

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f8fbff_0%,#ffffff_100%)] pt-16 sm:pt-20 lg:pt-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <section className="py-10 sm:py-16 lg:py-24">
        <div className="container mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-blue-700">
            {item.category}
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl lg:text-4xl">
            {item.name}
          </h1>
          <p className="mt-3 text-slate-600">{item.desc}</p>
          <Link
            href="/minigame"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 sm:mt-8"
          >
            Quay lai khu mini game
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
