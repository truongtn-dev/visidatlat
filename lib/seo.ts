export type BreadcrumbEntry = {
  name: string;
  path: string;
};

export function buildBreadcrumbJsonLd(
  baseUrl: string,
  items: BreadcrumbEntry[],
) {
  const normalizedBase = baseUrl.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.path.startsWith("http")
        ? item.path
        : `${normalizedBase}${item.path.startsWith("/") ? item.path : `/${item.path}`}`,
    })),
  };
}
