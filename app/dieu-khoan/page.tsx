import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import LegalLayout from "@/components/LegalLayout";
import Link from "next/link";

const sections = [
  {
    id: "pham-vi",
    title: "1. Phạm vi áp dụng",
    short: "Phạm vi",
    content:
      "Điều khoản này áp dụng cho toàn bộ người dùng truy cập website và các tính năng liên quan đến trải nghiệm bệnh viện 360 độ của OrcaX.",
    icon: (
      <svg viewBox="0 0 64 64" aria-hidden="true" className="w-4.5 h-4.5">
        <path d="M32 58s18-14.9 18-31a18 18 0 1 0-36 0c0 16.1 18 31 18 31z" fill="none" stroke="currentColor" strokeWidth="3"></path>
        <circle cx="32" cy="27" r="7" fill="none" stroke="currentColor" strokeWidth="3"></circle>
      </svg>
    ),
  },
  {
    id: "muc-dich",
    title: "2. Mục đích sử dụng",
    short: "Mục đích",
    content:
      "Nền tảng được xây dựng nhằm cung cấp thông tin mô phỏng, trải nghiệm định hướng và nội dung truyền thông y tế. Các nội dung không thay thế chẩn đoán chuyên môn từ bác sĩ.",
    icon: (
      <svg viewBox="0 0 64 64" aria-hidden="true" className="w-4.5 h-4.5">
        <circle cx="32" cy="32" r="19" fill="none" stroke="currentColor" strokeWidth="3"></circle>
        <circle cx="32" cy="32" r="7" fill="none" stroke="currentColor" strokeWidth="3"></circle>
        <path d="M32 13v9M32 42v9M13 32h9M42 32h9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"></path>
      </svg>
    ),
  },
  {
    id: "tai-khoan",
    title: "3. Trách nhiệm người dùng",
    short: "Trách nhiệm",
    content:
      "Người dùng cam kết sử dụng thông tin đúng mục đích, không khai thác nội dung để xuyên tạc, gây hiểu nhầm hoặc xâm phạm quyền lợi của tổ chức, cá nhân liên quan.",
    icon: (
      <svg viewBox="0 0 64 64" aria-hidden="true" className="w-4.5 h-4.5">
        <circle cx="32" cy="23" r="9" fill="none" stroke="currentColor" strokeWidth="3"></circle>
        <path d="M14 50c2.5-8 9.3-13 18-13s15.5 5 18 13" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"></path>
      </svg>
    ),
  },
  {
    id: "so-huu",
    title: "4. Quyền sở hữu nội dung",
    short: "Sở hữu",
    content:
      "Nội dung hình ảnh, văn bản, giao diện và tài liệu trên nền tảng thuộc OrcaX hoặc đối tác hợp tác. Mọi hành vi sao chép, thương mại hóa cần có chấp thuận bằng văn bản.",
    icon: (
      <svg viewBox="0 0 64 64" aria-hidden="true" className="w-4.5 h-4.5">
        <rect x="14" y="14" width="36" height="36" rx="7" fill="none" stroke="currentColor" strokeWidth="3"></rect>
        <path d="M23 24h18M23 32h18M23 40h11" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"></path>
      </svg>
    ),
  },
  {
    id: "gioi-han",
    title: "5. Giới hạn trách nhiệm",
    short: "Giới hạn",
    content:
      "OrcaX nỗ lực đảm bảo tính chính xác của thông tin tại thời điểm công bố, tuy nhiên không cam kết tuyệt đối về mọi sai lệch phát sinh do thay đổi dữ liệu từ đơn vị liên kết.",
    icon: (
      <svg viewBox="0 0 64 64" aria-hidden="true" className="w-4.5 h-4.5">
        <path d="M32 8l18 10v14c0 12-8.5 22.6-18 24-9.5-1.4-18-12-18-24V18L32 8z" fill="none" stroke="currentColor" strokeWidth="3"></path>
        <path d="M26 33l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"></path>
      </svg>
    ),
  },
  {
    id: "cap-nhat",
    title: "6. Cập nhật điều khoản",
    short: "Cập nhật",
    content:
      "Điều khoản có thể được cập nhật để phản ánh quy trình vận hành mới. Phiên bản mới nhất sẽ được công bố trực tiếp tại trang này.",
    icon: (
      <svg viewBox="0 0 64 64" aria-hidden="true" className="w-4.5 h-4.5">
        <path d="M16 18h32v28H16z" fill="none" stroke="currentColor" strokeWidth="3"></path>
        <path d="M24 10v8M40 10v8M24 34h16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"></path>
      </svg>
    ),
  },
] as const;

export const metadata: Metadata = {
  title: "Điều khoản sử dụng",
  description: "Điều khoản sử dụng nền tảng OrcaX: phạm vi sử dụng, quyền và trách nhiệm của người dùng.",
  alternates: { canonical: "/dieu-khoan" },
  openGraph: {
    title: "Điều khoản sử dụng | OrcaX",
    description: "Thông tin điều khoản và quy định khi sử dụng nền tảng OrcaX.",
    url: `${SITE.url}/dieu-khoan`,
    siteName: SITE.name,
    locale: "vi_VN",
    type: "article",
    images: [{ url: SITE.ogImage, width: 1200, height: 630, alt: "Điều khoản OrcaX" }],
  },
};

export default function TermsPage() {
  return (
    <LegalLayout
      kicker="Khung pháp lý của nền tảng"
      title="Điều khoản sử dụng"
      description="Điều khoản này giúp bạn nắm rõ phạm vi sử dụng, quyền lợi và trách nhiệm khi tương tác với hệ sinh thái OrcaX. Chúng tôi trình bày rõ ràng để bạn dễ theo dõi và tra cứu."
      effectiveDate="08/03/2026"
      version="Terms v1.0"
      pillExtra="Áp dụng toàn nền tảng"
      sections={sections}
      bottomActions={
        <>
          <Link href="/chinh-sach" className="legalv3-link-solid">Xem chính sách bảo mật</Link>
          <Link href="/" className="legalv3-link-ghost">Về trang chủ</Link>
        </>
      }
    />
  );
}
