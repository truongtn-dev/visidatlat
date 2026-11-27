import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import ContactClient from "@/components/ContactClient";

export const metadata: Metadata = {
  title: "Liên hệ hợp tác",
  description: "Kết nối với đội ngũ OrcaX để thảo luận về các cơ hội hợp tác, góp ý dịch vụ hoặc tìm hiểu thêm về các giải pháp y tế số của chúng tôi.",
  alternates: {
    canonical: "/lien-he",
  },
  openGraph: {
    title: "Liên hệ hợp tác | OrcaX",
    description: "Liên hệ và phản hồi cho dự án OrcaX.",
    url: `${SITE.url}/lien-he`,
    siteName: SITE.name,
    locale: "vi_VN",
    type: "website",
    images: [{ url: SITE.ogImage, width: 1200, height: 630, alt: "Liên hệ OrcaX" }],
  },
};

export default function ContactPage() {
  return <ContactClient />;
}
