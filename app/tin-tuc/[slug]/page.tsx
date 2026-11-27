import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, Clock3, Home, Tag } from "lucide-react";
import { SITE } from "@/lib/site";
import { getPublishedPostBySlug } from "@/lib/postsStore";
import MarkdownArticleRenderer from "@/components/MarkdownArticleRenderer";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

type FaqPair = {
  question: string;
  answer: string;
};

function formatDate(dateText: string) {
  const date = new Date(dateText);
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function stripMarkdownForSchema(input: string) {
  return input
    .replace(/!\[[^\]]*\]\([^\)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^\)]*\)/g, "$1")
    .replace(/[`*_>#-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractFaqPairs(content: string): FaqPair[] {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const result: FaqPair[] = [];

  let i = 0;
  while (i < lines.length) {
    const raw = lines[i].trim();
    const qMatch = raw.match(/^(?:Q:|Hỏi:|\*\*Hỏi:\*\*)\s*(.+)$/i);

    if (!qMatch) {
      i += 1;
      continue;
    }

    const question = stripMarkdownForSchema(qMatch[1]);
    i += 1;

    const answerParts: string[] = [];
    while (i < lines.length) {
      const line = lines[i].trim();
      if (!line) {
        if (answerParts.length > 0) break;
        i += 1;
        continue;
      }
      if (/^(?:Q:|Hỏi:|\*\*Hỏi:\*\*)\s*/i.test(line)) {
        break;
      }

      const answerText = line.replace(/^(?:A:|Đáp:|\*\*Đáp:\*\*)\s*/i, "");
      answerParts.push(stripMarkdownForSchema(answerText));
      i += 1;
    }

    const answer = answerParts.join(" ").trim();
    if (question && answer) {
      result.push({ question, answer });
    }
  }

  return result.slice(0, 8);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = getPublishedPostBySlug(slug);
  if (!article) return { title: "Tin tức không tồn tại | Orcax" };

  const canonical = `${SITE.url}/tin-tuc/${article.slug}`;

  return {
    title: `${article.title} | Orcax`,
    description: article.excerpt,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
      },
    },
    alternates: { canonical },
    openGraph: {
      title: `${article.title} | Orcax`,
      description: article.excerpt,
      url: canonical,
      type: "article",
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      images: [{ url: article.heroImage, alt: article.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${article.title} | Orcax`,
      description: article.excerpt,
      images: [article.heroImage],
    },
    keywords: article.tags,
  };
}

export default async function NewsDetailPage({ params }: Props) {
  const { slug } = await params;
  const article = getPublishedPostBySlug(slug);
  if (!article) notFound();

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    image: [`${SITE.url}${article.heroImage}`],
    author: {
      "@type": "Organization",
      name: article.author,
    },
    publisher: {
      "@type": "Organization",
      name: SITE.name,
      logo: {
        "@type": "ImageObject",
        url: `${SITE.url}/images/banner-bg.jpg`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE.url}/tin-tuc/${article.slug}`,
    },
    articleSection: article.category,
    keywords: article.tags.join(", "),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Trang chủ",
        item: SITE.url,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Tin tức",
        item: `${SITE.url}/tin-tuc`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: article.title,
        item: `${SITE.url}/tin-tuc/${article.slug}`,
      },
    ],
  };

  const faqPairs = extractFaqPairs(article.content);
  const faqSchema =
    faqPairs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqPairs.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.answer,
            },
          })),
        }
      : null;

  return (
    <div className="min-h-screen bg-slate-100 pt-16 sm:pt-20 lg:pt-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {faqSchema ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      ) : null}

      <section className="border-b border-blue-100 bg-[linear-gradient(130deg,#f7fbff_0%,#edf4ff_45%,#e7f0ff_100%)] py-10 sm:py-14 lg:py-16">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <nav className="mb-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
            <Link
              href="/"
              className="inline-flex items-center gap-1 hover:text-blue-700"
            >
              <Home className="h-3.5 w-3.5" />
              Trang chủ
            </Link>
            <span>/</span>
            <Link href="/tin-tuc" className="hover:text-blue-700">
              Tin tức
            </Link>
            <span>/</span>
            <span className="line-clamp-1 text-slate-700">{article.title}</span>
          </nav>

          <p className="inline-flex rounded-full border border-blue-200 bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-blue-700">
            {article.category}
          </p>
          <h1 className="mt-3 text-2xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
            {article.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            {article.excerpt}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500 sm:text-sm">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              Đăng: {formatDate(article.publishedAt)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              Cập nhật: {formatDate(article.updatedAt)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock3 className="h-3.5 w-3.5" />
              {article.readTime}
            </span>
            {article.clinicalReviewer ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-emerald-700">
                {article.clinicalReviewer}
              </span>
            ) : null}
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-white px-3 py-1 text-[11px] font-semibold text-blue-700"
              >
                <Tag className="h-3 w-3" />
                {tag}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-12">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <article className="rounded-3xl border border-blue-100 bg-white p-5 shadow-[0_12px_32px_rgba(30,64,175,0.08)] sm:p-8">
            <MarkdownArticleRenderer content={article.content} />
          </article>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/tin-tuc"
              className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2 text-sm font-bold text-blue-700 hover:bg-blue-50"
            >
              <ArrowLeft className="h-4 w-4" />
              Quay lại danh sách tin tức
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
