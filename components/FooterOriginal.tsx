import Link from "next/link";
import {
  Facebook,
  Twitter,
  Instagram,
  Mail,
  Phone,
  MapPin,
  Send,
  Youtube,
  AtSign,
  Video,
  Linkedin,
} from "lucide-react";
import { SITE } from "@/lib/site";

export default function FooterOriginal() {
  return (
    <footer className="footer">
      <div className="footer-cta-wrap">
        <div className="container">
          <div className="cta-text-wrapper">
            <Link href="/dat-lich" className="cta-text-wrap w-inline-block">
              <span className="cta-text-marked">
                Cần tư vấn <span className="cta-highlight">nhãn khoa</span>?
              </span>
            </Link>
          </div>
          <div className="cta-links-grid">
            <a
              href={SITE.social.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="cta-social-link-wrap w-inline-block"
            >
              <div className="cta-social-link-flex">
                <div className="cta-social-link-icon flex items-center justify-center">
                  <Facebook className="w-5 h-5 text-gray-900" />
                </div>
                <div className="cta-social-link-text">Facebook</div>
              </div>
              <div className="cta-link-hover-bg" />
            </a>
            <a
              href={SITE.social.twitter}
              target="_blank"
              rel="noopener noreferrer"
              className="cta-social-link-wrap w-inline-block"
            >
              <div className="cta-social-link-flex">
                <div className="cta-social-link-icon flex items-center justify-center">
                  <Twitter className="w-5 h-5 text-gray-900" />
                </div>
                <div className="cta-social-link-text">Twitter</div>
              </div>
              <div className="cta-link-hover-bg" />
            </a>
            <a
              href={SITE.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="cta-social-link-wrap w-inline-block"
            >
              <div className="cta-social-link-flex">
                <div className="cta-social-link-icon flex items-center justify-center">
                  <Instagram className="w-5 h-5 text-gray-900" />
                </div>
                <div className="cta-social-link-text">Instagram</div>
              </div>
              <div className="cta-link-hover-bg" />
            </a>
            <a
              href={SITE.social.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="cta-social-link-wrap w-inline-block"
            >
              <div className="cta-social-link-flex">
                <div className="cta-social-link-icon flex items-center justify-center">
                  <Youtube className="w-5 h-5 text-gray-900" />
                </div>
                <div className="cta-social-link-text">YouTube</div>
              </div>
              <div className="cta-link-hover-bg" />
            </a>
            <a
              href={SITE.social.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="cta-social-link-wrap w-inline-block"
            >
              <div className="cta-social-link-flex">
                <div className="cta-social-link-icon flex items-center justify-center">
                  <Video className="w-5 h-5 text-gray-900" />
                </div>
                <div className="cta-social-link-text">TikTok</div>
              </div>
              <div className="cta-link-hover-bg" />
            </a>
            <a
              href={SITE.social.threads}
              target="_blank"
              rel="noopener noreferrer"
              className="cta-social-link-wrap w-inline-block"
            >
              <div className="cta-social-link-flex">
                <div className="cta-social-link-icon flex items-center justify-center">
                  <AtSign className="w-5 h-5 text-gray-900" />
                </div>
                <div className="cta-social-link-text">Threads</div>
              </div>
              <div className="cta-link-hover-bg" />
            </a>
          </div>
        </div>
      </div>
      <div className="footer-top-wrap">
        <div className="container">
          <div className="footer-flex-wrap">
            <div className="footer-content-wrap">
              <Link
                href="/"
                className="footer-logo-wrap w-inline-block visi-orcax-logo-wrap"
                style={{ display: "flex", textDecoration: "none" }}
              >
                <span className="visi-logo-icon" aria-hidden>
                  <svg
                    viewBox="0 0 48 48"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="visi-logo-v-svg"
                    style={{
                      width: "2.5rem",
                      height: "auto",
                      filter: "drop-shadow(0 4px 8px rgba(37, 99, 235, 0.25))",
                    }}
                  >
                    <defs>
                      <linearGradient
                        id="vPrimaryFoot"
                        x1="0"
                        y1="0"
                        x2="48"
                        y2="48"
                        gradientUnits="userSpaceOnUse"
                      >
                        <stop stopColor="#1e3a8a" />
                        <stop offset="1" stopColor="#3b82f6" />
                      </linearGradient>
                      <linearGradient
                        id="vSecondaryFoot"
                        x1="48"
                        y1="0"
                        x2="0"
                        y2="48"
                        gradientUnits="userSpaceOnUse"
                      >
                        <stop stopColor="#60a5fa" />
                        <stop offset="1" stopColor="#2563eb" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M10 12 L24 38 L38 12"
                      stroke="url(#vPrimaryFoot)"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M6 24 Q 24 8 42 24"
                      stroke="url(#vSecondaryFoot)"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity="0.95"
                    />
                    <circle cx="24" cy="20" r="4.5" fill="#1e40af" />
                  </svg>
                </span>
                <span className="visi-logo-h">VISI</span>
                <span className="visi-logo-vertical">.ORCAX.VN</span>
              </Link>
              <p className="footer-details" style={{ marginTop: "1.5rem" }}>
                Dự án số hóa trải nghiệm nhãn khoa do sinh viên ĐH FPT Cần Thơ
                thực hiện. Chúng tôi sử dụng công nghệ 360° và Audio Guide để
                mang lại góc nhìn chân thực về các bệnh viện trong hệ thống VISI
                Medical Group, giúp bệnh nhân an tâm hơn trong hành trình chăm sóc
                đôi mắt.
              </p>
            </div>
            <div className="footer-right-wrap">
              <div className="quick-links-flex-wrap">
                <div className="quick-links-row one">
                  <div className="single-quick-links-wrapper">
                    <h2 className="quick-links-title">Dịch Vụ & Dự Án</h2>
                    <div className="footer-links-flex">
                      <div
                        className="footer-links-row"
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: "0.5rem",
                          alignItems: "center",
                        }}
                      >
                        <Link
                          href="/trai-nghiem"
                          className="footer-link"
                          style={{ whiteSpace: "nowrap" }}
                        >
                          Trải nghiệm 360°
                        </Link>
                        <div className="footer-link-divider" />
                        <Link
                          href="/minigame"
                          className="footer-link"
                          style={{ whiteSpace: "nowrap" }}
                        >
                          Minigame
                        </Link>
                      </div>
                      <div
                        className="footer-links-row"
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: "0.5rem",
                          alignItems: "center",
                        }}
                      >
                        <Link
                          href="/gioi-thieu"
                          className="footer-link"
                          style={{ whiteSpace: "nowrap" }}
                        >
                         Tập Đoàn Y khoa VISI
                        </Link>
                        <div className="footer-link-divider" />
                        <Link
                          href="/tin-tuc"
                          className="footer-link"
                          style={{ whiteSpace: "nowrap" }}
                        >
                          Tin tức Y Khoa
                        </Link>
                      </div>
                      <div
                        className="footer-links-row"
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: "0.5rem",
                          alignItems: "center",
                        }}
                      >
                        <Link
                          href="/dat-lich"
                          className="footer-link"
                          style={{ whiteSpace: "nowrap" }}
                        >
                          Đặt lịch khám bệnh
                        </Link>
                        <div className="footer-link-divider" />
                        <Link
                          href="/lien-he"
                          className="footer-link"
                          style={{ whiteSpace: "nowrap" }}
                        >
                          Liên hệ hợp tác
                        </Link>
                      </div>
                    </div>
                  </div>
                  <div className="single-quick-links-wrapper">
                    <h2 className="quick-links-title">Tiện ích Bệnh Nhân</h2>
                    <div className="footer-links-flex">
                      <div
                        className="footer-links-row"
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: "0.5rem",
                          alignItems: "center",
                        }}
                      >
                        <Link
                          href="#"
                          className="footer-link"
                          style={{ whiteSpace: "nowrap" }}
                        >
                          Hồ sơ y tế điện tử
                        </Link>
                        <div className="footer-link-divider" />
                        <Link
                          href="#"
                          className="footer-link"
                          style={{ whiteSpace: "nowrap" }}
                        >
                          Bảo hiểm & Y tế
                        </Link>
                      </div>
                      <div
                        className="footer-links-row"
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: "0.5rem",
                          alignItems: "center",
                        }}
                      >
                        <Link
                          href="/dieu-khoan"
                          className="footer-link"
                          style={{ whiteSpace: "nowrap" }}
                        >
                          Điều khoản sử dụng
                        </Link>
                        <div className="footer-link-divider" />
                        <Link
                          href="/chinh-sach"
                          className="footer-link"
                          style={{ whiteSpace: "nowrap" }}
                        >
                          Chính sách bảo mật
                        </Link>
                      </div>
                      <div
                        className="footer-links-row"
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: "0.5rem",
                          alignItems: "center",
                        }}
                      >
                        <Link
                          href="/mien-tru-trach-nhiem"
                          className="footer-link"
                          style={{ whiteSpace: "nowrap" }}
                        >
                          Miễn trừ trách nhiệm
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="quick-links-row two">
                  <div className="single-quick-links-wrapper">
                    <h2 className="quick-links-title">Địa chỉ Trụ Sở</h2>
                    <div className="location-wrap">
                      <div className="location-text">{SITE.address}</div>
                    </div>
                  </div>
                  <div className="single-quick-links-wrapper">
                    <h2 className="quick-links-title">Hotline CSKH</h2>
                    <div className="contact-infos-wrap">
                      <a
                        href={`mailto:${SITE.email}?subject=Support`}
                        className="contact-info-text"
                      >
                        {SITE.email}
                      </a>
                      <a
                        href={`tel:${SITE.phone.replace(/\s/g, "")}`}
                        className="contact-info-text"
                      >
                        {SITE.phone}
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="footer-bottom-wrap">
        <div className="container">
          <div className="footer-copyright-wrap">
            <div className="copyright-text">
              Bản quyền thuộc về{" "}
              <a
                href={SITE.url}
                target="_blank"
                rel="noopener noreferrer"
                className="copyright-link"
              >
                OrcaX
              </a>{" "}
              / Phát triển bởi OrcaX &copy; 2026.
            </div>
          </div>
        </div>
      </div>
      <div className="footer-bg-overlay" />
    </footer>
  );
}
