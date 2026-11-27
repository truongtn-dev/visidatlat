import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import LegalLayout from "@/components/LegalLayout";
import Link from "next/link";

const sections = [
  {
    id: "du-lieu-thu-thap",
    title: "1. Dữ liệu được thu thập",
    short: "Thu thập",
    content:
      "Chúng tôi có thể thu thập dữ liệu cơ bản như họ tên, số điện thoại, email khi bạn chủ động gửi biểu mẫu liên hệ hoặc đặt lịch tư vấn.",
    icon: (
      <svg viewBox="0 0 64 64" aria-hidden="true" className="w-4.5 h-4.5">
        <rect x="12" y="14" width="40" height="36" rx="6" fill="none" stroke="currentColor" strokeWidth="3"></rect>
        <path d="M21 25h22M21 33h22M21 41h14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"></path>
      </svg>
    ),
  },
  {
    id: "muc-dich",
    title: "2. Mục đích sử dụng dữ liệu",
    short: "Mục đích",
    content:
      "Dữ liệu được sử dụng để phản hồi yêu cầu, cải thiện trải nghiệm người dùng, tối ưu chất lượng nội dung và duy trì tính ổn định của hệ thống.",
    icon: (
      <svg viewBox="0 0 64 64" aria-hidden="true" className="w-4.5 h-4.5">
        <circle cx="32" cy="32" r="19" fill="none" stroke="currentColor" strokeWidth="3"></circle>
        <circle cx="32" cy="32" r="7" fill="none" stroke="currentColor" strokeWidth="3"></circle>
        <path d="M32 13v9M32 42v9M13 32h9M42 32h9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"></path>
      </svg>
    ),
  },
  {
    id: "luu-tru",
    title: "3. Lưu trữ và bảo vệ",
    short: "Lưu trữ",
    content:
      "OrcaX áp dụng biện pháp kỹ thuật và quy trình nội bộ phù hợp nhằm hạn chế truy cập trái phép, mất mát hoặc lạm dụng thông tin cá nhân.",
    icon: (
      <svg viewBox="0 0 64 64" aria-hidden="true" className="w-4.5 h-4.5">
        <ellipse cx="32" cy="17" rx="17" ry="7" fill="none" stroke="currentColor" strokeWidth="3"></ellipse>
        <path d="M15 17v20c0 3.9 7.6 7 17 7s17-3.1 17-7V17" fill="none" stroke="currentColor" strokeWidth="3"></path>
      </svg>
    ),
  },
  {
    id: "chia-se",
    title: "4. Chia sẻ dữ liệu",
    short: "Chia sẻ",
    content:
      "Chúng tôi không kinh doanh dữ liệu người dùng. Việc chia sẻ thông tin chỉ thực hiện khi có yêu cầu pháp lý hoặc phục vụ trực tiếp cho nhu cầu hỗ trợ của bạn.",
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
    id: "cookie",
    title: "5. Cookie và phân tích hành vi",
    short: "Cookie",
    content:
      "Website có thể sử dụng cookie để ghi nhớ tùy chọn hiển thị và đo lường hiệu suất trải nghiệm. Bạn có thể quản lý cookie trong cài đặt trình duyệt.",
    icon: (
      <svg viewBox="0 0 64 64" aria-hidden="true" className="w-4.5 h-4.5">
        <circle cx="32" cy="32" r="20" fill="none" stroke="currentColor" strokeWidth="3"></circle>
        <circle cx="43" cy="22" r="3" fill="currentColor"></circle>
        <circle cx="25" cy="24" r="2.6" fill="currentColor"></circle>
        <circle cx="38" cy="34" r="2.8" fill="currentColor"></circle>
        <circle cx="24" cy="39" r="2.4" fill="currentColor"></circle>
      </svg>
    ),
  },
  {
    id: "quyen",
    title: "6. Quyền của người dùng",
    short: "Quyền",
    content:
      "Bạn có quyền yêu cầu xem, chỉnh sửa hoặc xóa dữ liệu cá nhân đã cung cấp. Vui lòng liên hệ OrcaX qua email để được xử lý trong thời gian phù hợp.",
    icon: (
      <svg viewBox="0 0 64 64" aria-hidden="true" className="w-4.5 h-4.5">
        <path d="M32 8l18 10v14c0 12-8.5 22.6-18 24-9.5-1.4-18-12-18-24V18L32 8z" fill="none" stroke="currentColor" strokeWidth="3"></path>
        <path d="M26 33l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"></path>
      </svg>
    ),
  },
] as const;

export const metadata: Metadata = {
  title: "Chính sách bảo mật",
  description: "Chính sách bảo mật OrcaX: cách thu thập, sử dụng và bảo vệ dữ liệu người dùng.",
  alternates: { canonical: "/chinh-sach" },
  openGraph: {
    title: "Chính sách bảo mật | OrcaX",
    description: "Thông tin về thảo luận bảo vệ dữ liệu tại OrcaX.",
    url: `${SITE.url}/chinh-sach`,
    siteName: SITE.name,
    locale: "vi_VN",
    type: "article",
    images: [{ url: SITE.ogImage, width: 1200, height: 630, alt: "Chính sách OrcaX" }],
  },
};

export default function PolicyPage() {
  return (
    <LegalLayout
      kicker="Bảo mật & quyền riêng tư"
      title="Chính Sách Bảo Mật"
      description="Chúng tôi tôn trọng dữ liệu cá nhân và cam kết xử lý minh bạch. Trang này mô tả cách OrcaX thu thập, sử dụng, lưu trữ và bảo vệ thông tin khi bạn sử dụng nền tảng."
      effectiveDate="08/03/2026"
      version="Privacy v1.0"
      pillExtra="Chuẩn quyền riêng tư"
      sections={sections}
      bottomActions={
        <>
          <Link href="/dieu-khoan" className="legalv3-link-solid">Xem điều khoản sử dụng</Link>
          <Link href="/mien-tru-trach-nhiem" className="legalv3-link-ghost">Xem miễn trừ trách nhiệm</Link>
          <Link href="/lien-he" className="legalv3-link-ghost">Liên hệ hỗ trợ</Link>
        </>
      }
    />
  );
}
