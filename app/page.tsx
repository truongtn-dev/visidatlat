import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { SITE } from "@/lib/site";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import BannerOvalScrollFix from "@/components/BannerOvalScrollFix";
import AboutUsAnimated from "@/components/AboutUsAnimated";
import FAQSection from "@/components/FAQSection";
import RevealOnScroll from "@/components/RevealOnScroll";
import PatientJourney from "@/components/PatientJourney";
import VisiEcosystemInteractive from "@/components/VisiEcosystemInteractive";
import VisiDoctorsSlider from "@/components/VisiDoctorsSlider";
import { getPublishedPosts, type Post } from "@/lib/postsStore";
import {
  HomeBannerBottomInner,
  HomeHeroBannerInner,
  HomeHeroTicker,
  HomeSplitGameColumn,
  HomeSplitTourColumn,
} from "@/components/home/HomeLandingTranslatable";

export const dynamic = "force-dynamic";

function isEmergencyRelated(post: Post) {
  const category = post.category.toLowerCase();
  const tags = post.tags.join(" ").toLowerCase();
  const title = post.title.toLowerCase();
  const excerpt = post.excerpt.toLowerCase();
  const haystack = `${category} ${tags} ${title} ${excerpt}`;

  return (
    haystack.includes("cấp cứu") ||
    haystack.includes("chan thuong") ||
    haystack.includes("chấn thương") ||
    haystack.includes("tai nạn") ||
    haystack.includes("khung giờ vàng")
  );
}

export const metadata: Metadata = {
  title: "Trải Nghiệm Nhãn Khoa 360°",
  description: SITE.description,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Trải Nghiệm Nhãn Khoa 360° | OrcaX",
    description: SITE.description,
    url: SITE.url,
    siteName: SITE.name,
    locale: "vi_VN",
    type: "website",
    images: [
      {
        url: SITE.ogImage,
        width: 1200,
        height: 630,
        alt: `${SITE.name} trang chủ`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Trải Nghiệm Nhãn Khoa 360° | OrcaX",
    description: SITE.description,
    images: [SITE.ogImage],
  },
};

export default function HomePage() {
  const breadcrumbSchema = buildBreadcrumbJsonLd(SITE.url, [
    { name: "Trang chủ", path: "/" },
  ]);

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": SITE.name,
    "url": SITE.url,
    "logo": "https://visi.orcax.vn/favicon.svg",
    "description": SITE.description,
    "sameAs": [
      SITE.social.facebook,
      SITE.social.twitter,
      SITE.social.instagram,
      SITE.social.youtube,
      SITE.social.tiktok
    ]
  };

  const hospitalSchema = {
    "@context": "https://schema.org",
    "@graph": SITE.hospitals.map((h) => ({
      "@type": "MedicalOrganization",
      name: h.name,
      description:
        "Trung tâm nhãn khoa trong hệ thống Tập đoàn Y khoa VISI — ứng dụng công nghệ số và trải nghiệm thực tế ảo 360° cho bệnh nhân.",
      address: {
        "@type": "PostalAddress",
        streetAddress: h.address,
        addressLocality: h.addressLocality,
        ...(h.addressRegion ? { addressRegion: h.addressRegion } : {}),
        addressCountry: "VN",
      },
      telephone: h.phone,
      ...(h.email ? { email: h.email } : {}),
      url: h.website ?? SITE.url,
      image: "https://visi.orcax.vn/images/banner-bg.jpg",
    })),
  };

  const publishedPosts = getPublishedPosts();
  const emergencyPosts = publishedPosts.filter(isEmergencyRelated);
  const emergencyCaseLibrary = (
    emergencyPosts.length > 0 ? emergencyPosts : publishedPosts
  )
    .slice(0, 4)
    .map((post) => ({
      title: post.title,
      hospital: post.author || "Nhóm VISI",
      image: post.heroImage || "/images/visidalat.jpg",
      topic: post.category,
      internalHref: `/tin-tuc/${post.slug}`,
    }));

  const emergencyHeroImage =
    emergencyCaseLibrary[0]?.image || "/images/visidalat.jpg";
  const emergencyHeroTitle =
    emergencyCaseLibrary[0]?.title ||
    "Ekip VISI thực hiện tiếp nhận và xử trí cấp cứu nhãn khoa";

  const emergencyFocusPoints = [
    "Nhiều ca chấn thương mắt cần xử trí trong khung giờ vàng để giữ thị lực.",
    "Không phải cơ sở nào cũng đủ ekip, trang thiết bị và quy trình để làm cấp cứu nhãn khoa.",
    "Các ca cấp cứu thường tốn nhiều công sức chuyên môn nhưng hiệu quả điều trị phụ thuộc rất lớn vào tốc độ can thiệp.",
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(hospitalSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <BannerOvalScrollFix />
      <AboutUsAnimated />

      {/* Banner */}
      <section className="banner-section banner-vh-wrap">
        <div className="banner-sticky-wrap">
          <div className="banner-wrapper">
            <div className="banner-letters-wrap">
              <div className="banner-letters-row">
                <div className="banner-letters-flex">
                  {/* O = khối giữa (after-banner-wrapper) */}
                  <div className="after-banner-wrapper">
                    <div className="after-banner-inner">
                      <div id="orcax-oval-wrap" className="after-banner-wrap">
                        <div className="container navbar-container">
                          <HomeHeroBannerInner />
                        </div>
                        <div className="banner-bg-wrap relative">
                          <Image
                            src="/images/banner-bg.jpg"
                            alt="Banner trang chu OrcaX"
                            fill
                            priority
                            fetchPriority="high"
                            quality={65}
                            sizes="100vw"
                            className="banner-bg-image"
                          />
                          <div className="banner-bg-shape" />
                        </div>
                      </div>
                    </div>
                    <div className="banner-letter-o" />
                  </div>

                  {/* R, C, A, X */}
                  <div className="single-banner-letter _02">
                    <span
                      className="banner-letter banner-letter-text"
                      aria-hidden="true"
                    >
                      R
                    </span>
                  </div>
                  <div className="single-banner-letter _03">
                    <span
                      className="banner-letter banner-letter-text"
                      aria-hidden="true"
                    >
                      C
                    </span>
                  </div>
                  <div className="single-banner-letter _04">
                    <span
                      className="banner-letter banner-letter-text"
                      aria-hidden="true"
                    >
                      A
                    </span>
                  </div>
                  <div className="single-banner-letter _05">
                    <span
                      className="banner-letter banner-letter-text"
                      aria-hidden="true"
                    >
                      X
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Ticker — bản dịch tĩnh, không Google */}
            <HomeHeroTicker />

            <div className="banner-borders-wrapper">
              <div className="banner-borders-flex">
                <div className="banner-border-line" />
                <div className="banner-border-line" />
                <div className="banner-border-line" />
              </div>
            </div>

            {/* Banner Bottom Content */}
            <div className="container banner-container">
              <div className="banner-content-wrapper">
                <HomeBannerBottomInner />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Us - ảnh grid trái + content phải */}
      <section className="section about-us about-us-premium">
        <div className="container">
          <div className="about-us-title-wrapper">
            <div className="about-us-title-flex about-us-layout-images">
              <div className="about-us-images-wrap">
                {/* Hero + bottom facilities: keep VISI experience separate on top */}
                <div className="about-us-hero-single about-us-reveal-img">
                  <span className="about-us-image-frame" />
                  <Image
                    src="/images/trainghiem.jpg"
                    alt="Trải nghiệm nhãn khoa 360"
                    width={960}
                    height={720}
                    sizes="(max-width: 768px) 100vw, 66vw"
                    quality={70}
                    className="about-us-image"
                  />
                </div>

                <div className="about-us-bottom-images-grid">
                  <div className="about-us-tile about-us-reveal-img">
                    <span className="about-us-image-frame" />
                    <Image
                      src="/images/benhvienmatvisihcm.jpg"
                      alt="Bệnh viện Mắt VISI TP. Hồ Chí Minh"
                      width={960}
                      height={720}
                      sizes="(max-width: 768px) 100vw, 33vw"
                      quality={68}
                      className="about-us-image"
                    />
                  </div>
                  <div className="about-us-tile about-us-reveal-img">
                    <span className="about-us-image-frame" />
                    <Image
                      src="/images/visidalat.jpg"
                      alt="Bệnh viện mắt VISI Đà Lạt"
                      width={960}
                      height={720}
                      sizes="(max-width: 768px) 100vw, 33vw"
                      quality={68}
                      className="about-us-image"
                    />
                  </div>
                </div>

                {/* Extra VISI facilities thumbnails (clean + premium) */}
                <div className="about-us-extra-images-grid about-us-reveal-img">
                  <div className="about-us-extra-image-item">
                    <span className="about-us-image-frame" />
                    <Image
                      src="/images/visihoalu.jpg"
                      alt="Bệnh viện Mắt Hoa Lư"
                      width={960}
                      height={720}
                      sizes="(max-width: 768px) 100vw, 33vw"
                      quality={66}
                      className="about-us-image"
                    />
                  </div>
                  <div className="about-us-extra-image-item">
                    <span className="about-us-image-frame" />
                    <Image
                      src="/images/visidalat.jpg"
                      alt="Bệnh viện Mắt Sài Gòn Đà Lạt"
                      width={960}
                      height={720}
                      sizes="(max-width: 768px) 100vw, 33vw"
                      quality={66}
                      className="about-us-image"
                    />
                  </div>
                  <div className="about-us-extra-image-item">
                    <span className="about-us-image-frame" />
                    <Image
                      src="/images/visibentre.jpg"
                      alt="Bệnh viện Mắt Sông Tiền - Bến Tre"
                      width={960}
                      height={720}
                      sizes="(max-width: 768px) 100vw, 33vw"
                      quality={66}
                      className="about-us-image"
                    />
                  </div>
                </div>
              </div>
              <div className="about-us-title-flex-right">
                <div className="about-us-subtitle-wrap about-us-reveal-subtitle">
                  <div className="subtitle-wrap w-variant-89dd2e21-7faa-27ca-a536-110057684450">
                    <div className="subtitle-flex-wrap">
                      <img
                        src="/images/subtitle-icon.svg"
                        loading="lazy"
                        alt=""
                        className="subtitle-icon"
                      />
                      <div className="subtitle-text">
                        {SITE.home.aboutSubtitle}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="about-us-title-wrap">
                  <h2 className="about-us-title about-us-reveal-title">
                    Sinh viên FPT Cần Thơ đồng hành cùng{" "}
                    <span className="about-us-title-mark">
                       Tập đoàn Y khoa VISI
                    </span>
                  </h2>
                  <p className="about-section-details about-us-reveal-desc">
                    {SITE.home.aboutDesc}
                  </p>
                  <Link
                    href="/gioi-thieu"
                    className="primary-button w-variant-3b35c6e6-bf39-22a4-81e5-2d58550c88a7 w-inline-block about-us-reveal-btn"
                  >
                    <div className="primary-button-flex">
                      <div className="primary-button-text-wrap">
                        <div className="primary-button-text">
                          {SITE.home.moreAboutUs}
                        </div>
                        <div className="primary-button-text-hover">
                          {SITE.home.moreAboutUs}
                        </div>
                      </div>
                      <div className="primary-button-arrow-wrapper">
                        <div className="primary-button-arrow-wrap">
                          <img
                            src="/images/button-arrow.svg"
                            loading="lazy"
                            alt="Arrow"
                            className="primary-button-arrow"
                          />
                          <img
                            src="/images/button-arrow.svg"
                            loading="lazy"
                            alt="Arrow"
                            className="primary-button-arrow-hover"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="primary-button-hover-bg" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Đội ngũ sáng lập dự án */}
      <section
        className="section team-section"
        style={{ backgroundColor: "#f8fafc" }}
      >
        <div className="container">
          <div
            className="section-title-wrapper"
            style={{ textAlign: "center", marginBottom: "4rem" }}
          >
            <div
              className="section-subtile-wrap reveal-element"
              style={{
                justifyContent: "center",
                display: "flex",
                marginBottom: "1rem",
              }}
            >
              <div
                className="subtitle-wrap"
                style={{ backgroundColor: "#ffffff" }}
              >
                <div className="subtitle-flex-wrap">
                  <img
                    src="/images/subtitle-icon.svg"
                    loading="lazy"
                    alt=""
                    className="subtitle-icon"
                  />
                  <div className="subtitle-text">{SITE.about.teamMembers}</div>
                </div>
              </div>
            </div>
            <h2 className="section-title reveal-element">
              {SITE.about.ourTalentedTeam.replace(/\s*OrcaX\s*$/, "").trim()}{" "}
              <span className="zigzag-title-mark">OrcaX</span>
            </h2>
            <p
              className="blog-section-details reveal-element"
              style={{ maxWidth: "800px", margin: "1.5rem auto 0" }}
            >
              Dưới sự dẫn dắt của hai thầy cố vấn giàu kinh nghiệm, nhóm sinh
              viên ĐH FPT Cần Thơ triển khai dự án với tinh thần nghiêm túc và
              trách nhiệm cao. Từng vị trí được phân công rõ ràng theo đúng
              chuyên môn, cùng hướng tới một mục tiêu: Tái định nghĩa trải
              nghiệm khám chữa bệnh qua công nghệ số.
            </p>
          </div>

          <div className="team-grid">
            {[
              {
                name: "Thầy Nguyễn Trọng Luân",
                role: "MENTOR",
                major: "Chủ Nhiệm Bộ Môn Khởi Nghiệp – ĐH FPT Cần Thơ",
                img: "/images/ChunhiemBMKhoiNghiep_NguyenTrongLuan.jpg",
                color: "#be123c",
                bg: "#fff1f2",
              },
              {
                name: "Thầy Nguyễn Tiến Đức",
                role: "MENTOR",
                major: "Giám Đốc Vận Hành – Tập Đoàn Y Khoa VISI",
                img: "/images/Giamdocvanhanh_NguyenTienDuc.jpg",
                color: "#c2410c",
                bg: "#fff7ed",
              },
              {
                name: "Nguyễn Thành Trương",
                role: "CEO",
                major: "Kỹ Thuật Phần Mềm",
                img: "/images/CEO.NguyenThanhTruong.jpg",
                color: "#1d4ed8",
                bg: "#eff6ff",
              },
              {
                name: "Lê Bá Hải Trường",
                role: "CPO",
                major: "Thiết Kế Đồ Họa",
                img: "/images/CPO_LeBaHaiTruong.jpg",
                color: "#be185d",
                bg: "#fdf2f8",
              },
              {
                name: "Nguyễn Đức Thắng",
                role: "CTO",
                major: "Kỹ Thuật Phần Mềm",
                img: "/images/CTO_NguyenDucThang.jpg",
                color: "#047857",
                bg: "#ecfdf5",
              },
              {
                name: "Nguyễn Hoàng Ngọc Ngân",
                role: "CCO",
                major: "Thiết Kế Đồ Họa",
                img: "/images/CCO_NguyenHoangNgocNgan.jpg",
                color: "#7e22ce",
                bg: "#f5f3ff",
              },
              {
                name: "Lưu Nguyễn Khang Hy",
                role: "CMO",
                major: "Thiết Kế Đồ Họa",
                img: "/images/CMO_LuuNguyenKhangHy.jpg",
                color: "#0f766e",
                bg: "#f0fdfa",
              },
              {
                name: "Lâm Ngọc Phương Vy",
                role: "CFO",
                major: "Kinh Doanh Quốc Tế",
                img: "/images/CFO_LamNgocPhuongVy.jpg",
                color: "#b45309",
                bg: "#fffbeb",
              },
            ].map((member, i) => (
              <div
                key={i}
                className={`team-member-card reveal-element ${i < 2 ? "top-tier" : "mid-tier"}`}
                style={
                  {
                    "--theme-color": member.color,
                    "--theme-bg": member.bg,
                  } as React.CSSProperties
                }
              >
                <div className="team-member-cover"></div>
                <div className="team-member-content">
                  <div className="team-member-avatar-wrap">
                    {member.img ? (
                      <Image
                        src={member.img}
                        alt={member.name}
                        width={640}
                        height={800}
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                        quality={68}
                        className="team-member-avatar"
                      />
                    ) : (
                      <div className="team-member-avatar flex items-center justify-center bg-slate-50 border-2 border-dashed border-slate-200">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" className="text-slate-400 group-hover:text-blue-500 transition-colors duration-500">
                          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                          <circle cx="9" cy="7" r="4"></circle>
                          <line x1="19" y1="8" x2="19" y2="14"></line>
                          <line x1="22" y1="11" x2="16" y2="11"></line>
                        </svg>
                      </div>
                    )}
                  </div>
                  <h3 className="team-member-name">{member.name}</h3>
                  <div className="team-member-role-wrap">
                    <span className="team-member-role">{member.role}</span>
                  </div>
                  <div className="team-member-major-wrap">
                    <span className="team-member-divider"></span>
                    <span className="team-member-major">{member.major}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Hệ Sinh Thái VISI - Bento Grid */}
      <VisiEcosystemInteractive
        items={[
          {
            src: "/images/benhvienmatvisihcm.jpg",
            name: "Bệnh Viện Mắt VISI (Thủ Đức - TP. Hồ Chí Minh)",
            aspectRatio: 640 / 496,
            bullets: [
              "Khai trương ngày 09/01/2026.",
              "Trung tâm ưu tú điều trị đa dạng bệnh lý nhãn khoa: Phaco, Lasik, lác - lé, thẩm mỹ nhãn khoa, phẫu thuật PGI, điều trị glô-côm và các bệnh lý khác.",
              "Tiên phong triển khai SILK - xóa cận phương pháp tân tiến bậc nhất trên thế giới.",
              "Bệnh viện hướng đến vai trò của một đơn vị y tế nhãn khoa quốc tế xuất sắc trong khu vực Đông Nam Á.",
            ],
          },
          {
            src: "/images/visidalat.jpg",
            name: "Bệnh Viện Mắt Sài Gòn Đà Lạt",
            bullets: [
              "Thành lập từ 28/12/2022.",
              "Thực hiện khám hơn 25.000 lượt bệnh nhân và phẫu thuật hơn 5.000 ca mỗi năm.",
              "Hơn 55 nhân viên y tế nòng cốt.",
              "Một trong những bệnh viện đầu tiên tại Lâm Đồng triển khai Lasik và Phakic ICL.",
              "Đạt giải thưởng bệnh viện Xanh - chất lượng cao năm 2024.",
            ],
          },
          {
            src: "/images/visibentre.jpg",
            name: "Bệnh Viện Mắt Sông Tiền - Bến Tre",
            bullets: [
              "Thành lập từ 11/03/2024.",
              "Thực hiện khám hơn 20.000 lượt bệnh nhân và phẫu thuật hơn 5.000 ca mỗi năm.",
              "Với 55 nhân viên y tế nòng cốt.",
              "Nhãn khoa chất lượng cao tại khu vực Bến Tre; NPS 96/100.",
            ],
          },
          {
            src: "/images/visisoctrang.jpg",
            name: "Bệnh Viện Mắt VISI Sóc Trăng",
            aspectRatio: 640 / 854,
            bullets: [
              "Khai trương ngày 27/02/2026.",
              "Định hướng triển khai khám hơn 20.000 lượt bệnh nhân và phẫu thuật hơn 5.000 ca mỗi năm.",
              "Khoảng 50 nhân viên y tế.",
              "Hướng đến vai trò bệnh viện nhãn khoa hàng đầu tại khu vực Miền Tây.",
            ],
          },
          {
            src: "/images/visihoalu.jpg",
            name: "Bệnh Viện Mắt Hoa Lư",
            bullets: [
              "Thành lập từ 02/12/2020.",
              "Thực hiện khám hơn 36.000 lượt bệnh nhân và phẫu thuật hơn 6.000 ca mỗi năm.",
              "70 nhân viên y tế nòng cốt.",
              "Một trong những bệnh viện nhãn khoa tiêu biểu tại khu vực Hà - Nam - Ninh.",
              "Đạt giải thưởng bệnh viện Xanh - chất lượng cao năm 2024.",
            ],
          },
        ]}
      />

      {/* Quy trình khám bệnh - Patient Journey */}
      <PatientJourney />

      {/* Thư viện Case Cấp Cứu Nhãn Khoa */}
      <section
        className="premium-bento-section"
        style={{
          background:
            "linear-gradient(180deg, #ecf4ff 0%, #ffffff 44%, #f0f7ff 100%)",
        }}
      >
        <div className="container">
          <div
            className="grid items-center gap-6 md:grid-cols-[1.15fr_0.85fr]"
            style={{ marginBottom: "1.25rem" }}
          >
            <RevealOnScroll className="zigzag-content" style={{ margin: "0" }}>
              <div className="section-subtile-wrap">
                <div
                  className="subtitle-wrap w-variant-89dd2e21-7faa-27ca-a536-110057684450"
                  style={{
                    justifyContent: "flex-start",
                    display: "flex",
                    margin: "0",
                  }}
                >
                  <div className="subtitle-flex-wrap">
                    <img
                      src="/images/subtitle-icon.svg"
                      loading="lazy"
                      alt=""
                      className="subtitle-icon"
                    />
                    <div className="subtitle-text">Thư viện chuyên đề</div>
                  </div>
                </div>
              </div>

              <h2 className="zigzag-title about-us-reveal-title">
                Thư viện{" "}
                <span className="zigzag-title-mark">
                  case cấp cứu nhãn khoa
                </span>{" "}
                từ thực hành VISI
              </h2>
              <p className="zigzag-desc about-us-reveal-desc">
                VISI xây dựng thư viện case nhằm hỗ trợ cộng đồng nhận diện sớm
                tình huống nguy cơ, xử trí ban đầu an toàn và tiếp cận cấp cứu
                nhãn khoa đúng nơi có ekip trực cùng năng lực phẫu thuật chuyên
                sâu để bảo toàn thị lực.
              </p>

              <div
                className="flex flex-wrap gap-3"
                style={{ marginTop: "1rem" }}
              >
                <Link
                  href={{
                    pathname: "/tin-tuc",
                    query: { category: "Cấp cứu nhãn khoa", page: "1" },
                  }}
                  className="primary-button w-inline-block"
                >
                  <div className="primary-button-flex">
                    <div className="primary-button-text-wrap">
                      <div className="primary-button-text">
                        Xem toàn bộ chuyên mục cấp cứu
                      </div>
                      <div className="primary-button-text-hover">
                        Xem toàn bộ chuyên mục cấp cứu
                      </div>
                    </div>
                    <div className="primary-button-arrow-wrapper">
                      <div className="primary-button-arrow-wrap">
                        <img
                          src="/images/button-arrow.svg"
                          loading="lazy"
                          alt="Arrow"
                          className="primary-button-arrow"
                        />
                        <img
                          src="/images/button-arrow.svg"
                          loading="lazy"
                          alt="Arrow"
                          className="primary-button-arrow-hover"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="primary-button-hover-bg" />
                </Link>
              </div>
            </RevealOnScroll>

            <RevealOnScroll
              className="shadow-[0_22px_42px_rgba(10,46,96,0.18)] emergency-float-hero"
              style={{
                position: "relative",
                borderRadius: "20px",
                overflow: "hidden",
                minHeight: "300px",
              }}
            >
              <Image
                src={emergencyHeroImage}
                alt={emergencyHeroTitle}
                fill
                sizes="(max-width: 768px) 100vw, 42vw"
                className="object-cover"
                quality={72}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(180deg, rgba(6, 28, 66, 0.04) 18%, rgba(5, 24, 58, 0.22) 100%)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: "0.9rem",
                  top: "0.9rem",
                  borderRadius: "999px",
                  padding: "0.3rem 0.7rem",
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  letterSpacing: "0.04em",
                  color: "#0b3f8a",
                  backgroundColor: "rgba(255, 255, 255, 0.92)",
                  border: "1px solid rgba(11, 63, 138, 0.2)",
                }}
              >
                CASE CẤP CỨU
              </div>
            </RevealOnScroll>
          </div>

          <div
            className="grid gap-4 md:grid-cols-3"
            style={{ marginBottom: "1.5rem" }}
          >
            {emergencyFocusPoints.map((point, idx) => (
              <RevealOnScroll
                key={`focus-${idx}`}
                className="h-full"
                style={{
                  backgroundColor: "#ffffff",
                  border: "1px solid rgba(0, 74, 173, 0.12)",
                  borderRadius: "16px",
                  padding: "1rem 1.1rem",
                  boxShadow: "0 10px 24px rgba(0, 33, 71, 0.06)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.65rem",
                    width: "100%",
                    marginBottom: "0.75rem",
                  }}
                >
                  <div
                    style={{
                      width: "2rem",
                      height: "2rem",
                      borderRadius: "999px",
                      backgroundColor: "#004aad",
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 700,
                      boxShadow: "0 8px 16px rgba(0, 74, 173, 0.28)",
                    }}
                  >
                    {idx + 1}
                  </div>
                  <span
                    style={{
                      fontSize: "0.79rem",
                      fontWeight: 700,
                      color: "#1d4ed8",
                    }}
                  >
                    Bước {idx + 1}
                  </span>
                  <div
                    style={{
                      width: "2rem",
                      height: "2rem",
                      marginLeft: "auto",
                      borderRadius: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background:
                        "linear-gradient(160deg, #eff6ff 0%, #dbeafe 100%)",
                      border: "1px solid #bfdbfe",
                    }}
                  >
                    {idx === 0 ? (
                      <svg
                        width="17"
                        height="17"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M12 3L4 7V12C4 16.4 7 20.3 12 21C17 20.3 20 16.4 20 12V7L12 3Z"
                          stroke="#1d4ed8"
                          strokeWidth="1.8"
                        />
                        <path
                          d="M9 12L11 14L15 10"
                          stroke="#1d4ed8"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : idx === 1 ? (
                      <svg
                        width="17"
                        height="17"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <circle
                          cx="12"
                          cy="12"
                          r="8"
                          stroke="#1d4ed8"
                          strokeWidth="1.8"
                        />
                        <path
                          d="M12 8V12L14.7 14"
                          stroke="#1d4ed8"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : (
                      <svg
                        width="17"
                        height="17"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M12 4V20M4 12H20"
                          stroke="#1d4ed8"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                        />
                        <circle
                          cx="12"
                          cy="12"
                          r="7"
                          stroke="#1d4ed8"
                          strokeWidth="1.8"
                        />
                      </svg>
                    )}
                  </div>
                </div>
                <p style={{ margin: 0, color: "#15355e", lineHeight: 1.65 }}>
                  {point}
                </p>
              </RevealOnScroll>
            ))}
          </div>

          <div
            className="grid gap-4 md:grid-cols-2"
            style={{ marginBottom: "2.25rem" }}
          >
            {emergencyCaseLibrary.map((item, idx) => (
              <RevealOnScroll
                key={`emergency-case-${idx}`}
                className="h-full emergency-case-card"
                style={{
                  backgroundColor: "#fff",
                  borderRadius: "16px",
                  border: "1px solid rgba(0, 74, 173, 0.16)",
                  padding: "0.85rem",
                  boxShadow: "0 8px 22px rgba(7, 39, 86, 0.08)",
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                }}
              >
                <div
                  className="emergency-float-thumb"
                  style={{
                    position: "relative",
                    width: "100%",
                    aspectRatio: "16/9",
                    borderRadius: "12px",
                    overflow: "hidden",
                    marginBottom: "0.8rem",
                  }}
                >
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 46vw"
                    className="object-cover"
                    quality={68}
                  />
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: "0.5rem",
                    flexWrap: "wrap",
                    marginBottom: "0.7rem",
                  }}
                >
                  <span
                    style={{
                      fontSize: "0.76rem",
                      backgroundColor: "#e8f1ff",
                      color: "#004aad",
                      fontWeight: 700,
                      borderRadius: "999px",
                      padding: "0.2rem 0.65rem",
                    }}
                  >
                    {item.hospital}
                  </span>
                  <span
                    style={{
                      fontSize: "0.76rem",
                      backgroundColor: "#fff7ed",
                      color: "#9a3412",
                      borderRadius: "999px",
                      padding: "0.2rem 0.65rem",
                      fontWeight: 700,
                    }}
                  >
                    {item.topic}
                  </span>
                </div>
                <h3
                  style={{
                    margin: "0 0 0.75rem",
                    color: "#0f2947",
                    lineHeight: 1.45,
                    fontSize: "1rem",
                    fontWeight: 700,
                  }}
                >
                  {item.title}
                </h3>
                <Link
                  href={item.internalHref}
                  style={{
                    color: "#0b63ce",
                    fontWeight: 600,
                    textDecoration: "none",
                    display: "flex",
                    justifyContent: "flex-end",
                    marginTop: "auto",
                    paddingTop: "0.6rem",
                  }}
                >
                  Đọc thêm →
                </Link>
              </RevealOnScroll>
            ))}
          </div>

          <RevealOnScroll
            style={{
              display: "flex",
              justifyContent: "center",
              marginTop: "0.5rem",
            }}
          >
            <Link
              href="/tin-tuc"
              className="primary-button w-variant-3b35c6e6-bf39-22a4-81e5-2d58550c88a7 w-inline-block"
            >
              <div className="primary-button-flex">
                <div className="primary-button-text-wrap">
                  <div className="primary-button-text">
                    Xem thêm thư viện case
                  </div>
                  <div className="primary-button-text-hover">
                    Xem thêm thư viện case
                  </div>
                </div>
                <div className="primary-button-arrow-wrapper">
                  <div className="primary-button-arrow-wrap">
                    <img
                      src="/images/button-arrow.svg"
                      loading="lazy"
                      alt="Arrow"
                      className="primary-button-arrow"
                    />
                    <img
                      src="/images/button-arrow.svg"
                      loading="lazy"
                      alt="Arrow"
                      className="primary-button-arrow-hover"
                    />
                  </div>
                </div>
              </div>
              <div className="primary-button-hover-bg" />
            </Link>
          </RevealOnScroll>
        </div>
      </section>

      {/* Đội ngũ Bác sĩ VISI */}
      <section
        className="premium-bento-section visi-doctors"
        style={{ backgroundColor: "#f8fafc" }}
      >
        <div className="container">
          <div className="zigzag-content" style={{ margin: "0 auto 1rem" }}>
            <div className="section-subtile-wrap reveal-element">
              <div
                className="subtitle-wrap w-variant-89dd2e21-7faa-27ca-a536-110057684450"
                style={{
                  justifyContent: "center",
                  display: "flex",
                  margin: "0 auto",
                }}
              >
                <div className="subtitle-flex-wrap">
                  <img
                    src="/images/subtitle-icon.svg"
                    loading="lazy"
                    alt=""
                    className="subtitle-icon"
                  />
                  <div className="subtitle-text">Chuyên Gia Y Tế</div>
                </div>
              </div>
            </div>
            <h2 className="zigzag-title about-us-reveal-title">
              Đội ngũ bác sĩ chuyên khoa mắt{" "}
              <span className="zigzag-title-mark">Tập đoàn Y khoa VISI</span>
            </h2>
            <p className="zigzag-desc about-us-reveal-desc">
              Tập đoàn Y khoa VISI quy tụ đội ngũ bác sĩ chuyên khoa giàu kinh
              nghiệm, được đào tạo bài bản trong và ngoài nước. Với tinh thần
              tận tâm và y đức hàng đầu, các bác sĩ của VISI luôn đồng hành
              cùng bệnh nhân trên từng bước hành trình hồi phục thị lực.
            </p>
          </div>

          <VisiDoctorsSlider
            doctors={[
              {
                src: "/images/bacsi/tranbakien.jpg",
                name: "BS CKII. Trần Bá Kiền",
                role: "Chủ tịch Hội đồng chuyên môn cấp cao | Giám đốc chuyên môn (G.CMO)",
                affiliation: "Tập đoàn Y khoa VISI",
                order: 1,
              },
              {
                src: "/images/bacsi/tranthikhanhlinh.jpg",
                name: "BSNT. Trần Thị Khánh Linh",
                role: "Phó Giám đốc chuyên môn",
                affiliation: "Bệnh viện Mắt Sài Gòn Đà Lạt",
                order: 2,
              },
              {
                src: "/images/bacsi/tranducchanh.jpg",
                name: "BSNT. Trần Đức Chánh",
                role: "Giám đốc chuyên môn",
                affiliation: "Bệnh viện Mắt Sông Tiền - Bến Tre",
                order: 3,
              },
              {
                src: "/images/bacsi/nguyenvanthanh.jpg",
                name: "BS CKI. Nguyễn Văn Thanh",
                role: "Giám đốc chuyên môn",
                affiliation: "Bệnh viện Mắt Hoa Lư",
                order: 4,
              },
              {
                src: "/images/bacsi/nguyenhuuduc.jpg",
                name: "BS CKII. Nguyễn Hữu Đức",
                role: "Giám đốc chuyên môn tập đoàn (CMO)",
                affiliation: "Bệnh viện Mắt VISI Sóc Trăng",
                order: 13,
              },
              {
                src: "/images/bacsi/nguyenvanduy.jpg",
                name: "BS CKI. Nguyễn Văn Duy",
                role: "Bác sĩ Chuyên khoa I",
                affiliation: "Bệnh viện Mắt Sài Gòn Đà Lạt",
                order: 14,
              },
              {
                src: "/images/bacsi/ngovanhong.jpg",
                name: "BS CKI. Ngô Văn Hồng",
                role: "Bác sĩ Chuyên khoa I",
                affiliation: "Bệnh viện Mắt Sông Tiền - Bến Tre",
                order: 15,
              },
              {
                src: "/images/bacsi/lamducthien.jpg",
                name: "BS CKI. Lâm Đức Thiện",
                role: "Bác sĩ Chuyên khoa I",
                affiliation: "Bệnh viện Mắt Sông Tiền - Bến Tre",
                order: 16,
              },
              {
                src: "/images/bacsi/hothimai.jpg",
                name: "BS CKI. Hồ Thị Mai",
                role: "Bác sĩ Chuyên khoa I | Chuyên gia Phaco tại Hoa Lư",
                affiliation: "Bệnh viện Mắt Hoa Lư",
                order: 5,
              },
              {
                src: "/images/bacsi/nguyenthithuytien.jpg",
                name: "BSNT. Nguyễn Thị Thuỳ Tiên",
                role: "Trưởng khoa Mắt",
                affiliation: "Bệnh viện Mắt Hoa Lư",
                order: 6,
              },
              {
                src: "/images/bacsi/trinhtheson.jpg",
                name: "BS Trịnh Thế Sơn",
                role: "Chuyên gia Phaco tại Hoa Lư",
                affiliation: "Bệnh viện Mắt Hoa Lư",
                order: 7,
              },
              {
                src: "/images/bacsi/phamxuandong.jpg",
                name: "BS Phạm Xuân Đông",
                role: "Bác sĩ Nhãn Khoa",
                affiliation: "Bệnh viện Mắt Hoa Lư",
                order: 8,
              },
              {
                src: "/images/bacsi/maithingocthien.jpg",
                name: "BS CKI. Mai Thị Ngọc Thiện",
                role: "Bác sĩ Chuyên khoa I",
                affiliation: "Bệnh viện Mắt Sông Tiền - Bến Tre",
                order: 9,
              },
              {
                src: "/images/bacsi/maithiloananh.jpg",
                name: "BS CKII. Mai Thị Anh Loan",
                role: "Bác sĩ Chuyên khoa II",
                affiliation: "Bệnh viện Mắt Sài Gòn Đà Lạt",
                order: 10,
              },
              {
                src: "/images/bacsi/phamquochoang.jpg",
                name: "BSNT. Phạm Quốc Hoàng",
                role: "Bác Sĩ Nội Trú Nhãn Khoa",
                affiliation: "Bệnh viện Mắt Sài Gòn Đà Lạt",
                order: 11,
              },
              {
                src: "/images/bacsi/huynhthixuanthao.jpg",
                name: "BSNT. Huỳnh Thị Xuân Thảo",
                role: "Bác Sĩ Nội Trú Nhãn Khoa",
                affiliation: "Bệnh viện Mắt Sài Gòn Đà Lạt",
                order: 12,
              },
              {
                src: "/images/bacsi/maingocanh.jpg",
                name: "Ths Bs. Mai Ngọc Ánh",
                role: "Bác sĩ Nhãn Khoa",
                affiliation: "Bệnh viện Mắt Sông Tiền - Bến Tre",
                order: 17,
              },
              {
                src: "/images/bacsi/trinhtrikhai.jpg",
                name: "BS CKI. Trịnh Trí Khải",
                role: "Trưởng khoa PT - GMHS",
                affiliation: "Bệnh viện Mắt VISI Sóc Trăng",
                order: 18,
              },
              {
                src: "/images/bacsi/tonquanganh.jpg",
                name: "BS CKI. Tôn Quang Anh",
                role: "Trưởng khoa Mắt tổng hợp",
                affiliation: "Bệnh viện Mắt VISI Sóc Trăng",
                order: 19,
              },
            ]}
          />

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginTop: "4rem",
            }}
          >
            <Link
              href="/gioi-thieu"
              className="primary-button w-variant-3b35c6e6-bf39-22a4-81e5-2d58550c88a7 w-inline-block about-us-reveal-btn"
            >
              <div className="primary-button-flex">
                <div className="primary-button-text-wrap">
                  <div className="primary-button-text">Tìm hiểu đội ngũ</div>
                  <div className="primary-button-text-hover">
                    Tìm hiểu đội ngũ
                  </div>
                </div>
                <div className="primary-button-arrow-wrapper">
                  <div className="primary-button-arrow-wrap">
                    <img
                      src="/images/button-arrow.svg"
                      loading="lazy"
                      alt="Arrow"
                      className="primary-button-arrow"
                    />
                    <img
                      src="/images/button-arrow.svg"
                      loading="lazy"
                      alt="Arrow"
                      className="primary-button-arrow-hover"
                    />
                  </div>
                </div>
              </div>
              <div className="primary-button-hover-bg" />
            </Link>
          </div>
        </div>
      </section>

      {/* Cảm nhận về dự án */}
      <section className="premium-bento-section reviews-section">
        <div className="container">
          <div
            className="section-title-wrapper"
            style={{ textAlign: "center", marginBottom: "4rem" }}
          >
            <div
              className="section-subtile-wrap reveal-element"
              style={{
                justifyContent: "center",
                display: "flex",
                marginBottom: "1rem",
              }}
            >
              <div
                className="subtitle-wrap"
                style={{ backgroundColor: "#ffffff" }}
              >
                <div className="subtitle-flex-wrap">
                  <img
                    src="/images/subtitle-icon.svg"
                    loading="lazy"
                    alt=""
                    className="subtitle-icon"
                  />
                  <div className="subtitle-text">Cảm nhận về dự án</div>
                </div>
              </div>
            </div>
            <h2 className="section-title reveal-element">
              Cảm nhận sau khi{" "}
              <span className="zigzag-title-mark">trải nghiệm dự án</span>
            </h2>
            <p
              className="blog-section-details reveal-element"
              style={{ maxWidth: "800px", margin: "1.5rem auto 0" }}
            >
              Những chia sẻ từ người dùng sau khi trực tiếp trải nghiệm nền tảng
              số của nhóm — từ tour 360° tham quan không gian đến Audio Guide
              giải mã quy trình khám chữa bệnh tại VISI Đà Lạt.
            </p>
          </div>

          <div
            className="review-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: "2rem",
              padding: "0 1rem",
            }}
          >
            {[
              {
                name: "Anh Văn Hoài",
                content:
                  "Dự án giúp tôi cảm thấy an tâm hơn nhờ hình ảnh trực quan rõ ràng và thông tin dễ hiểu. Mọi bước đều được dẫn dắt mạch lạc, tạo niềm tin ngay từ đầu.",
                stars: 5,
                role: "",
                img: "/images/review-avatar-van-hoai.jpg",
              },
              {
                name: "Chị Phương Vy",
                content:
                  "Tôi ấn tượng với cách dự án trình bày thông tin gọn gàng, dễ theo dõi. Nhờ đó tôi nắm được mình cần làm gì ngay khi bước vào.",
                stars: 5,
                role: "",
                img: "/images/review-avatar-phuong-vy.jpg",
              },
              {
                name: "Anh Chí Thịnh",
                content:
                  "Trải nghiệm mượt mà và thuyết phục. Dự án giúp tôi dễ hình dung quy trình và chủ động hơn khi đi khám.",
                stars: 5,
                role: "",
                img: "/images/review-chi-thinh.jpg",
              },
            ].map((review, i) => (
              <div
                key={i}
                className="review-card reveal-element"
                style={{
                  background: "#ffffff",
                  padding: "2.5rem",
                  borderRadius: "1.5rem",
                  border: "1px solid #f1f5f9",
                  boxShadow: "0 10px 40px -10px rgba(0,0,0,0.05)",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    gap: "4px",
                    marginBottom: "1.25rem",
                    color: "#fbbf24",
                  }}
                >
                  {[...Array(review.stars)].map((_, s) => (
                    <svg
                      key={s}
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                  ))}
                </div>
                <p
                  style={{
                    fontSize: "1.05rem",
                    color: "#475569",
                    lineHeight: "1.7",
                    fontStyle: "italic",
                    margin: "0",
                    flex: "1 1 auto",
                  }}
                >
                  &quot;{review.content}&quot;
                </p>
                <div
                  style={{ display: "flex", alignItems: "center", gap: "1rem" }}
                >
                  <img
                    src={review.img}
                    width={48}
                    height={48}
                    alt={review.name}
                    style={{
                      width: "48px",
                      height: "48px",
                      borderRadius: "50%",
                      objectFit: "cover",
                      border: "2px solid #e2e8f0",
                    }}
                  />
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      height: "1.55rem",
                      justifyContent: "center",
                    }}
                  >
                    <h3
                      style={{
                        fontWeight: 700,
                        color: "#0f172a",
                        fontSize: "1.1rem",
                        margin: 0,
                        height: "1.55rem",
                        lineHeight: "1.55rem",
                        display: "flex",
                        alignItems: "center",
                        whiteSpace: "nowrap",
                        overflow: "visible",
                      }}
                    >
                      {review.name}
                    </h3>
                    {review.role ? (
                      <span style={{ fontSize: "0.85rem", color: "#64748b" }}>
                        {review.role}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 1. Trải nghiệm 360° */}
      <section className="section services premium-split-section">
        <div className="container">
          <div className="split-layout">
            <HomeSplitTourColumn
              image={{
                src: "/images/split-tour.jpg",
                altVi: "Không gian trải nghiệm 360° VISI",
                width: 1400,
                height: 920,
              }}
            />
          </div>
        </div>
      </section>

      {/* 2. Minigame */}
      <section className="section projects premium-split-section">
        <div className="container">
          <div className="split-layout reverse">
            <HomeSplitGameColumn
              image={{
                src: "/images/split-game.jpg",
                altVi: "Giải trí & Thư giãn - Minigame VISI",
                width: 1400,
                height: 920,
              }}
            />
          </div>
        </div>
      </section>

      {/* 3. Tin tức & bài viết */}
      <section className="section blogs premium-split-section">
        <div className="container">
          <div className="split-layout">
            <div className="split-image-wrap">
              <Image
                src="/images/split-news.jpg"
                alt="Cẩm nang theo dõi và chăm sóc mắt dài hạn"
                width={1400}
                height={920}
                sizes="(max-width: 768px) 100vw, 50vw"
                quality={68}
              />
            </div>
            <div className="split-content-wrap">
              <div className="section-subtile-wrap">
                <div className="subtitle-wrap">
                  <div className="subtitle-flex-wrap">
                    <img
                      src="/images/subtitle-icon.svg"
                      loading="lazy"
                      alt=""
                      className="subtitle-icon"
                    />
                    <div className="subtitle-text">
                      Cẩm nang chăm sóc dài hạn
                    </div>
                  </div>
                </div>
              </div>
              <h2 className="section-title">
                Theo dõi thị lực sau điều trị và phòng ngừa tái phát
              </h2>
              <p className="blog-section-details">
                Nếu thư viện phía trên tập trung vào cấp cứu nhãn khoa, phần này
                tập trung vào quản lý thị lực hằng ngày: tái khám đúng lịch,
                chăm sóc sau can thiệp, kiểm soát yếu tố nguy cơ và duy trì kết
                quả điều trị bền vững.
              </p>
              <Link
                href={{
                  pathname: "/tin-tuc",
                  query: { category: "Cẩm nang", page: "1" },
                }}
                className="primary-button w-variant-3b35c6e6-bf39-22a4-81e5-2d58550c88a7 w-inline-block"
              >
                <div className="primary-button-flex">
                  <div className="primary-button-text-wrap">
                    <div className="primary-button-text">
                      Xem cẩm nang dài hạn
                    </div>
                    <div className="primary-button-text-hover">
                      Xem cẩm nang dài hạn
                    </div>
                  </div>
                  <div className="primary-button-arrow-wrapper">
                    <div className="primary-button-arrow-wrap">
                      <img
                        src="/images/button-arrow.svg"
                        loading="lazy"
                        alt="Arrow"
                        className="primary-button-arrow"
                      />
                      <img
                        src="/images/button-arrow.svg"
                        loading="lazy"
                        alt="Arrow"
                        className="primary-button-arrow-hover"
                      />
                    </div>
                  </div>
                </div>
                <div className="primary-button-hover-bg" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Đặt lịch */}
      <section className="section booking premium-split-section">
        <div className="container">
          <div className="split-layout reverse">
            <div className="split-image-wrap reveal-element">
              <Image
                src="/images/split-booking.jpg"
                alt="Đặt lịch khám VISI online"
                width={1400}
                height={920}
                sizes="(max-width: 768px) 100vw, 50vw"
                quality={68}
              />
            </div>
            <div className="split-content-wrap">
              <div className="section-subtile-wrap reveal-element">
                <div className="subtitle-wrap">
                  <div className="subtitle-flex-wrap">
                    <img
                      src="/images/subtitle-icon.svg"
                      loading="lazy"
                      alt=""
                      className="subtitle-icon"
                    />
                    <div className="subtitle-text">Chu đáo & Tiện lợi</div>
                  </div>
                </div>
              </div>
              <h2 className="section-title reveal-element">
                Đặt lịch khám bệnh online
              </h2>
              <p className="blog-section-details reveal-element">
                Loại bỏ hoàn toàn quy trình nhận bệnh rườm rà. Bạn chỉ cần chọn
                chuyên khoa, chọn bác sĩ và thời gian mong muốn, thủ tục còn lại
                cứ để chúng tôi lo. Nhanh chóng, chủ động và ưu tiên tuyệt đối.
              </p>
              <Link
                href="/dat-lich"
                className="primary-button w-variant-3b35c6e6-bf39-22a4-81e5-2d58550c88a7 w-inline-block reveal-element"
              >
                <div className="primary-button-flex">
                  <div className="primary-button-text-wrap">
                    <div className="primary-button-text">
                      Form đặt lịch khám
                    </div>
                    <div className="primary-button-text-hover">
                      Form đặt lịch khám
                    </div>
                  </div>
                  <div className="primary-button-arrow-wrapper">
                    <div className="primary-button-arrow-wrap">
                      <img
                        src="/images/button-arrow.svg"
                        loading="lazy"
                        alt="Arrow"
                        className="primary-button-arrow"
                      />
                      <img
                        src="/images/button-arrow.svg"
                        loading="lazy"
                        alt="Arrow"
                        className="primary-button-arrow-hover"
                      />
                    </div>
                  </div>
                </div>
                <div className="primary-button-hover-bg" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <FAQSection />
    </>
  );
}
