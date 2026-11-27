import { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/401", "/api/", "/utility-pages/chat-stats"],
    },
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
