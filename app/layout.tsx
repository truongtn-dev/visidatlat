import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { headers } from "next/headers";
import { SITE } from "@/lib/site";
import "./globals.css";
import "@/public/local_assets/css/orcax.shared.aea604727.css";
import NavbarOriginal from "@/components/NavbarOriginal";
import FooterOriginal from "@/components/FooterOriginal";
import OwlVisiChatbot from "@/components/OwlVisiChatbot";
import RouteDisplayMode from "@/components/RouteDisplayMode";

const googleVerificationToken =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() || undefined;

const GA_MEASUREMENT_ID = "G-BQS3J2FQBF";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#000",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} - Hệ sinh thái trải nghiệm y tế số 360°`,
    template: `%s | ${SITE.name} - Y tế số 360°`,
  },
  description: SITE.description,
  keywords: [
    "OrcaX",
    "Tập đoàn Y khoa VISI",
    "VISI",
    "nhãn khoa",
    "bệnh viện mắt",
    "bệnh viện mắt VISI",
    "bệnh viện mắt VISI Đà Lạt",
    "Bệnh Viện Mắt VISI Đà Lạt",
    "VISI Đà Lạt",
    "Bệnh Viện Mắt VISI",
    "Bệnh Viện Mắt Sài Gòn Đà Lạt",
    "Sài Gòn Đà Lạt",
    "Bệnh Viện Mắt Sông Tiền - Bến Tre",
    "Sông Tiền - Bến Tre",
    "Bệnh Viện Mắt Hoa Lư",
    "Hoa Lư",
    "khúc xạ",
    "đo khúc xạ",
    "phẫu thuật khúc xạ",
    "phaco",
    "Phaco",
    "LASIK",
    "Lasik",
    "đặt lịch khám",
    "tour 360",
    "trải nghiệm 360°",
    "Tour 360°",
    "Audio Guide y tế",
    "Thực tế ảo y tế",
    "y tế số",
    "trải nghiệm y tế số",
    "Sinh viên FPT Cần Thơ",
    "Trải Nghiệm OrcaX",
  ],
  authors: [{ name: "OrcaX Team - FPT Cần Thơ" }],
  creator: "OrcaX",
  publisher: "OrcaX",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: `${SITE.name} - Hệ sinh thái trải nghiệm y tế số 360°`,
    description: SITE.description,
    url: SITE.url,
    siteName: SITE.name,
    images: [
      {
        url: SITE.ogImage,
        width: 1200,
        height: 630,
        alt: "OrcaX - Trải nghiệm bệnh viện mắt 360°",
      },
    ],
    locale: "vi_VN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.name} - Trải nghiệm y tế số 360°`,
    description: SITE.description,
    images: [SITE.ogImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: googleVerificationToken
    ? {
        google: googleVerificationToken,
      }
    : undefined,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = headers().get("x-pathname") || "";
  const isAdminRoute =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/utility-pages/admin");
  const isImmersiveRoute = pathname.startsWith("/trai-nghiem/hanh-trinh");
  /** Minigame dùng Framer Motion — không cần IX2/Webflow; script đó crash khi thiếu timeline DOM. */
  const isMinigameRoute = pathname.startsWith("/minigame");
  const loadWebflowMotionScripts = !isMinigameRoute;

  return (
    <html
      lang="vi"
      data-wf-domain="orcax.vn"
      data-wf-status="1"
      className="w-mod-js"
    >
      <head>
        {/* Stub Webflow + polyfill crypto.randomUUID (script Orcax gọi, không có trên một số trình duyệt) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.Webflow = window.Webflow || {};
              if (typeof crypto !== "undefined" && typeof crypto.randomUUID !== "function") {
                crypto.randomUUID = function randomUUID() {
                  var bytes = new Uint8Array(16);
                  crypto.getRandomValues(bytes);
                  bytes[6] = (bytes[6] & 15) | 64;
                  bytes[8] = (bytes[8] & 63) | 128;
                  var h = [];
                  for (var i = 0; i < 16; i++) h.push((bytes[i] < 16 ? "0" : "") + bytes[i].toString(16));
                  return h.join("").replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/, "$1-$2-$3-$4-$5");
                };
              }
            `,
          }}
        />
        {/* CSS is now imported globally at the top level */}
        {/* Bỏ webfont.js + WebFont.load: site dùng @fontsource (Google Sans), không cần WebFont → tránh lỗi "WebFont is not defined" */}
        {/* Không thêm w-mod-js bằng script (đã có trong className) để tránh lỗi hydration */}
        <link href="/favicon.svg" rel="shortcut icon" type="image/x-icon" />
        <link href="/webclip.svg" rel="apple-touch-icon" />
      </head>
      <body className="js-loading-ready">
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>
        <RouteDisplayMode />
        {isAdminRoute || isImmersiveRoute ? (
          <main id="main-content" tabIndex={-1}>
            {children}
          </main>
        ) : (
          <>
            <a
              href="#main-content"
              aria-label="Bỏ qua điều hướng, đến nội dung chính"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[9999] focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-900"
            >
              Bỏ qua điều hướng, đến nội dung chính
            </a>
            <div className="page-wrapper">
              <div className="site-navbar">
                <NavbarOriginal />
              </div>
              <main id="main-content" tabIndex={-1}>
                {children}
              </main>
              <div className="site-footer">
                <FooterOriginal />
              </div>
            </div>
            <div className="site-chatbot">
              <OwlVisiChatbot />
            </div>
            {loadWebflowMotionScripts && (
              <>
                <Script
                  src="/local_assets/js/jquery-3.5.1.min.dc5e7f18c8.js"
                  strategy="afterInteractive"
                />
                <Script
                  src="/local_assets/js/gsap.min.js"
                  strategy="afterInteractive"
                />
                <Script
                  src="/local_assets/js/SplitText.min.js"
                  strategy="afterInteractive"
                />
                <Script
                  src="/local_assets/js/ScrollTrigger.min.js"
                  strategy="afterInteractive"
                />
                <Script
                  src="/local_assets/js/orcax.schunk.36b8fb49256177c8.js"
                  strategy="afterInteractive"
                />
                <Script
                  src="/local_assets/js/orcax.schunk.2bea9f2bc6f9a8f8.js"
                  strategy="afterInteractive"
                />
                <Script
                  src="/local_assets/js/orcax.schunk.61b534daaaeddbc7.js"
                  strategy="afterInteractive"
                />
                <Script
                  src="/local_assets/js/orcax.9afb6367.094aedc2bbd9f610.js"
                  strategy="afterInteractive"
                />
                <Script
                  id="remove-webflow-badge"
                  strategy="afterInteractive"
                  dangerouslySetInnerHTML={{
                    __html: `
                (function() {
                  function removeBadge() {
                    document.querySelectorAll('.w-webflow-badge, a[href*="webflow.com"][href*="brandjs"]').forEach(function(el) { el.remove(); });
                  }
                  removeBadge();
                  var obs = new MutationObserver(function() { removeBadge(); });
                  obs.observe(document.body, { childList: true, subtree: true });
                  setTimeout(removeBadge, 500);
                  setTimeout(removeBadge, 2000);
                })();
              `,
                  }}
                />
              </>
            )}
          </>
        )}
      </body>
    </html>
  );
}
