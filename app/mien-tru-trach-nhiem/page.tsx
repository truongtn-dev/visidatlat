import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import LegalLayout from "@/components/LegalLayout";
import Link from "next/link";

const sections = [
  {
    id: "mo-phong",
    title: "1. Tính chất mô phỏng thông tin",
    short: "Mô phỏng",
    content:
      "Một phần nội dung trên OrcaX được trình bày dưới dạng mô phỏng trải nghiệm, phục vụ mục tiêu truyền thông và định hướng nhận thức trước thăm khám.",
    icon: (
      <svg viewBox="0 0 64 64" aria-hidden="true" className="w-4.5 h-4.5">
        <circle cx="32" cy="32" r="19" fill="none" stroke="currentColor" strokeWidth="3"></circle>
        <circle cx="32" cy="32" r="7" fill="none" stroke="currentColor" strokeWidth="3"></circle>
      </svg>
    ),
  },
  {
    id: "khong-thay-the",
    title: "2. Không thay thế tư vấn y khoa",
    short: "Y khoa",
    content:
      "Thông tin trên nền tảng không thay thế chẩn đoán, chỉ định và phác đồ điều trị từ bác sĩ chuyên môn tại cơ sở y tế.",
    icon: (
      <svg viewBox="0 0 64 64" aria-hidden="true" className="w-4.5 h-4.5">
        <path d="M32 8l18 10v14c0 12-8.5 22.6-18 24-9.5-1.4-18-12-18-24V18L32 8z" fill="none" stroke="currentColor" strokeWidth="3"></path>
        <path d="M26 33l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"></path>
      </svg>
    ),
  },
  {
    id: "do-chinh-xac",
    title: "3. Giới hạn về độ chính xác",
    short: "Độ chính xác",
    content:
      "OrcaX nỗ lực cập nhật nội dung theo dữ liệu đáng tin cậy, tuy nhiên không cam kết tuyệt đối trước mọi thay đổi phát sinh theo thời gian.",
    icon: (
      <svg viewBox="0 0 64 64" aria-hidden="true" className="w-4.5 h-4.5">
        <circle cx="32" cy="32" r="19" fill="none" stroke="currentColor" strokeWidth="3"></circle>
        <circle cx="32" cy="32" r="7" fill="none" stroke="currentColor" strokeWidth="3"></circle>
        <path d="M32 13v9M32 42v9M13 32h9M42 32h9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"></path>
      </svg>
    ),
  },
  {
    id: "ben-thu-ba",
    title: "4. Liên kết và bên thứ ba",
    short: "Bên thứ ba",
    content:
      "Liên kết đến website hoặc dịch vụ bên thứ ba được cung cấp để tham khảo; OrcaX không chịu trách nhiệm trực tiếp với nội dung hoặc chính sách của các bên này.",
    icon: (
      <svg viewBox="0 0 64 64" aria-hidden="true" className="w-4.5 h-4.5">
        <circle cx="16" cy="32" r="6" fill="none" stroke="currentColor" strokeWidth="3"></circle>
        <circle cx="48" cy="18" r="6" fill="none" stroke="currentColor" strokeWidth="3"></circle>
        <circle cx="48" cy="46" r="6" fill="none" stroke="currentColor" strokeWidth="3"></circle>
        <path d="M21 30l21-10M21 34l21 10" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"></path>
      </svg>
    ),
  },
  {
    id: "nguoi-dung",
    title: "5. Trách nhiệm người dùng",
    short: "Người dùng",
    content:
      "Người dùng tự chịu trách nhiệm khi áp dụng thông tin vào quyết định cá nhân và cần tham khảo chuyên gia y tế trước các quyết định quan trọng.",
    icon: (
      <svg viewBox="0 0 64 64" aria-hidden="true" className="w-4.5 h-4.5">
        <circle cx="32" cy="23" r="9" fill="none" stroke="currentColor" strokeWidth="3"></circle>
        <path d="M14 50c2.5-8 9.3-13 18-13s15.5 5 18 13" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"></path>
      </svg>
    ),
  },
  {
    id: "dieu-chinh",
    title: "6. Điều chỉnh tuyên bố",
    short: "Điều chỉnh",
    content:
      "Tuyên bố miễn trừ có thể được cập nhật để phù hợp thực tiễn vận hành. Phiên bản mới nhất luôn được công bố tại trang này.",
    icon: (
      <svg viewBox="0 0 64 64" aria-hidden="true" className="w-4.5 h-4.5">
        <rect x="14" y="14" width="36" height="36" rx="7" fill="none" stroke="currentColor" strokeWidth="3"></rect>
        <path d="M23 24h18M23 32h18M23 40h11" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"></path>
      </svg>
    ),
  },
] as const;

export const metadata: Metadata = {
  title: "Miễn trừ trách nhiệm",
  description: "Tuyên bố miễn trừ trách nhiệm của OrcaX về phạm vi thông tin và giới hạn tư vấn y khoa.",
  alternates: { canonical: "/mien-tru-trach-nhiem" },
  openGraph: {
    title: "Miễn trừ trách nhiệm | OrcaX",
    description: "Thông tin về phạm vi và giới hạn trách nhiệm của nền tảng OrcaX.",
    url: `${SITE.url}/mien-tru-trach-nhiem`,
    siteName: SITE.name,
    locale: "vi_VN",
    type: "article",
    images: [{ url: SITE.ogImage, width: 1200, height: 630, alt: "Miễn trừ trách nhiệm OrcaX" }],
  },
};

export default function DisclaimerPage() {
  return (
    <LegalLayout
      kicker="Thông báo pháp lý"
      title="Miễn Trừ Trách Nhiệm"
      description="Tuyên bố này làm rõ phạm vi thông tin và giới hạn trách nhiệm của OrcaX nhằm đảm bảo người dùng hiểu đúng bản chất nền tảng."
      effectiveDate="08/03/2026"
      version="Disclaimer v1.0"
      pillExtra="Thông tin định hướng"
      sections={sections}
      bottomActions={
        <>
          <Link href="/dieu-khoan" className="legalv3-link-solid">Xem điều khoản sử dụng</Link>
          <Link href="/chinh-sach" className="legalv3-link-ghost">Xem chính sách bảo mật</Link>
          <Link href="/" className="legalv3-link-ghost">Về trang chủ</Link>
        </>
      }
    />
  );
}
