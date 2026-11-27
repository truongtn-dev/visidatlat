import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Không tìm thấy trang",
  description: SITE.error404.message,
  alternates: {
    canonical: "/404",
  },
  robots: { index: false, follow: false },
};

export default function Page404() {
  return (
    <>
      <div className="inner-page-top-bg">
        <div className="inner-page-bg-overlay"></div>
      </div>

      <section className="inner-banner">
        <div className="container">
          <div className="_404-content-wrap">
            <div className="_404-image-wrap">
              <img
                src="/images/404-image.svg"
                loading="lazy"
                alt="Not Found Image"
                className="_404-image"
              />
            </div>
            <div className="_404-details">{SITE.error404.message}</div>
            <Link href="/" className="primary-button w-inline-block">
              <div className="primary-button-flex">
                <div className="primary-button-text-wrap">
                  <div className="primary-button-text">
                    {SITE.error404.backHome}
                  </div>
                  <div className="primary-button-text-hover">
                    {SITE.error404.backHome}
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
              <div className="primary-button-hover-bg"></div>
            </Link>
          </div>
        </div>
        <div className="section-divider"></div>
      </section>
    </>
  );
}
