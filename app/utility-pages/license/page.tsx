import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Giấy phép",
  description: "Thông tin giấy phép sử dụng template Orcax.",
  alternates: {
    canonical: "/utility-pages/license",
  },
  openGraph: {
    title: "Giấy phép | OrcaX",
    description:
      "Thông tin giấy phép và quyền sử dụng nội dung trên website OrcaX.",
    url: `${SITE.url}/utility-pages/license`,
    siteName: SITE.name,
    type: "website",
    locale: "vi_VN",
    images: [
      { url: SITE.ogImage, width: 1200, height: 630, alt: "Giấy phép OrcaX" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Giấy phép | OrcaX",
    description: "Chi tiết giấy phép và điều kiện sử dụng nội dung OrcaX.",
    images: [SITE.ogImage],
  },
};

export default function LicensePage() {
  return (
    <div className="pt-16 lg:pt-20">
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <h1 className="font-display text-3xl font-bold text-orcax-dark">
            Giấy phép
          </h1>
        </div>
      </section>
    </div>
  );
}
