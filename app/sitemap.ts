import { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { getPublishedPosts } from "@/lib/postsStore";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE.url;
  const publishedPosts = getPublishedPosts();
  const minigameSlugs = [
    "test-loan-thi",
    "test-vien-thi",
    "test-mu-mau",
    "phan-xa-nhanh-mat-nhanh-tay",
  ];
  const experienceSlugs = [
    "nhan-dien-thuong-hieu",
    "ui-ux",
    "marketing-so",
    "thiet-ke-san-pham",
  ];
  const staticUrls: MetadataRoute.Sitemap = [
    {
      url: base,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${base}/gioi-thieu`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${base}/trai-nghiem`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${base}/ai-tam-soat`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${base}/ai-tam-soat/selfie-sang-loc`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${base}/ai-tam-soat/kiem-tra-thi-luc`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${base}/minigame`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${base}/hanh-trinh`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${base}/tin-tuc`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${base}/dat-lich`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${base}/lien-he`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}/dieu-khoan`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.6,
    },
    {
      url: `${base}/chinh-sach`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.6,
    },
    {
      url: `${base}/mien-tru-trach-nhiem`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.6,
    },
  ];

  const articleUrls: MetadataRoute.Sitemap = publishedPosts.map((article) => ({
    url: `${base}/tin-tuc/${article.slug}`,
    lastModified: new Date(article.updatedAt || article.publishedAt),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const minigameUrls: MetadataRoute.Sitemap = minigameSlugs.map((slug) => ({
    url: `${base}/minigame/${slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const experienceUrls: MetadataRoute.Sitemap = experienceSlugs.map((slug) => ({
    url: `${base}/trai-nghiem/${slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticUrls, ...articleUrls, ...minigameUrls, ...experienceUrls];
}
