import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import { getPublishedPosts } from "@/lib/postsStore";
import NewsClient from "@/components/NewsClient";

export const metadata: Metadata = {
  title: "Tin tức & Kiến thức",
  description: "Cập nhật những thông tin mới nhất về nhãn khoa, câu chuyện dự án và cẩm nang chăm sóc mắt từ đội ngũ OrcaX.",
  alternates: {
    canonical: "/tin-tuc",
  },
  openGraph: {
    title: "Tin tức & Kiến thức | OrcaX",
    description: "Cẩm nang nhãn khoa và tin tức dự án OrcaX.",
    url: `${SITE.url}/tin-tuc`,
    siteName: SITE.name,
    locale: "vi_VN",
    type: "website",
    images: [{ url: SITE.ogImage, width: 1200, height: 630, alt: "Tin tức OrcaX" }],
  },
};

export default function NewsPage() {
  const allArticles = getPublishedPosts();
  const categories = Array.from(new Set(allArticles.map((article) => article.category)));

  return <NewsClient allArticles={allArticles} categories={categories} />;
}
