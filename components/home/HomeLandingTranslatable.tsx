"use client";

import Link from "next/link";
import Image from "next/image";
import { useOrcaxLang } from "@/hooks/useOrcaxLang";
import { getHomeLandingStrings } from "@/lib/homeLandingI18n";

/** Khối tiêu đề + mô tả + nút CTA trong oval banner — dịch app, notranslate. */
export function HomeHeroBannerInner() {
  const lang = useOrcaxLang();
  const t = getHomeLandingStrings(lang);

  return (
    <div className="after-banner-content-wrap notranslate" translate="no">
      <h1 className="after-banner-title">
        {t.heroLine1}
        <span className="after-banner-title-line">&nbsp;</span>
        <span className="after-banner-title-mark">{t.heroMark}</span>
      </h1>
      <p className="after-banner-details">{t.bannerSub}</p>
      <Link href="/dat-lich" className="primary-button w-inline-block">
        <div className="primary-button-flex">
          <div className="primary-button-text-wrap">
            <div className="primary-button-text">{t.getStarted}</div>
            <div className="primary-button-text-hover">{t.getStarted}</div>
          </div>
          <div className="primary-button-arrow-wrapper">
            <div className="primary-button-arrow-wrap">
              <img
                src="/images/button-arrow.svg"
                loading="lazy"
                alt=""
                className="primary-button-arrow"
              />
              <img
                src="/images/button-arrow.svg"
                loading="lazy"
                alt=""
                className="primary-button-arrow-hover"
              />
            </div>
          </div>
        </div>
        <div className="primary-button-hover-bg" />
      </Link>
    </div>
  );
}

export function HomeHeroTicker() {
  const lang = useOrcaxLang();
  const t = getHomeLandingStrings(lang);

  return (
    <div className="after-banner-ticker-wrap notranslate" translate="no">
      <div className="after-banner-ticker-flex ticker-animation-normal">
        {[...Array(10)].map((_, i) => (
          <div key={i} className="after-banner-ticker-item">
            <div className="after-banner-ticker-text">
              {t.tickerLabelTech}{" "}
              <span className="after-banner-ticker-mark">{t.tickerAdvanced}</span>
              &nbsp; * &nbsp; {t.tickerLabelExperience}{" "}
              <span className="after-banner-ticker-mark">{t.tickerSpace}</span>
              &nbsp; * &nbsp; {t.tickerLabelDuty}{" "}
              <span className="after-banner-ticker-mark">{t.tickerEthics}</span>
              &nbsp; * &nbsp;
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HomeBannerBottomInner() {
  const lang = useOrcaxLang();
  const t = getHomeLandingStrings(lang);

  return (
    <div className="banner-content-bottom notranslate" translate="no">
      <div className="banner-details-wrap">
        <p className="banner-details">{t.bannerSub}</p>
      </div>
      <div className="banner-button-wrap">
        <Link
          href="/dat-lich"
          className="primary-button w-variant-3b35c6e6-bf39-22a4-81e5-2d58550c88a7 w-inline-block"
        >
          <div className="primary-button-flex">
            <div className="primary-button-text-wrap">
              <div className="primary-button-text">{t.getStarted}</div>
              <div className="primary-button-text-hover">{t.getStarted}</div>
            </div>
            <div className="primary-button-arrow-wrapper">
              <div className="primary-button-arrow-wrap">
                <img
                  src="/images/button-arrow.svg"
                  loading="lazy"
                  alt=""
                  className="primary-button-arrow"
                />
                <img
                  src="/images/button-arrow.svg"
                  loading="lazy"
                  alt=""
                  className="primary-button-arrow-hover"
                />
              </div>
            </div>
          </div>
          <div className="primary-button-hover-bg" />
        </Link>
      </div>
    </div>
  );
}

type SplitImage = {
  src: string;
  altVi: string;
  width: number;
  height: number;
};

export function HomeSplitTourColumn({ image }: { image: SplitImage }) {
  const lang = useOrcaxLang();
  const t = getHomeLandingStrings(lang);

  return (
    <>
      <div className="split-image-wrap reveal-element">
        <Image
          src={image.src}
          alt={image.altVi}
          width={image.width}
          height={image.height}
          sizes="(max-width: 768px) 100vw, 50vw"
          quality={68}
        />
      </div>
      <div className="split-content-wrap notranslate" translate="no">
        <div className="section-subtile-wrap reveal-element">
          <div className="subtitle-wrap">
            <div className="subtitle-flex-wrap">
              <img
                src="/images/subtitle-icon.svg"
                loading="lazy"
                alt=""
                className="subtitle-icon"
              />
              <div className="subtitle-text">{t.split360Subtitle}</div>
            </div>
          </div>
        </div>
        <h2 className="section-title reveal-element">{t.split360Title}</h2>
        <p className="blog-section-details reveal-element">{t.split360Body}</p>
        <Link
          href="/trai-nghiem"
          className="primary-button w-variant-3b35c6e6-bf39-22a4-81e5-2d58550c88a7 w-inline-block reveal-element"
        >
          <div className="primary-button-flex">
            <div className="primary-button-text-wrap">
              <div className="primary-button-text">{t.split360Cta}</div>
              <div className="primary-button-text-hover">{t.split360Cta}</div>
            </div>
            <div className="primary-button-arrow-wrapper">
              <div className="primary-button-arrow-wrap">
                <img
                  src="/images/button-arrow.svg"
                  loading="lazy"
                  alt=""
                  className="primary-button-arrow"
                />
                <img
                  src="/images/button-arrow.svg"
                  loading="lazy"
                  alt=""
                  className="primary-button-arrow-hover"
                />
              </div>
            </div>
          </div>
          <div className="primary-button-hover-bg" />
        </Link>
      </div>
    </>
  );
}

export function HomeSplitGameColumn({ image }: { image: SplitImage }) {
  const lang = useOrcaxLang();
  const t = getHomeLandingStrings(lang);

  return (
    <>
      <div className="split-image-wrap reveal-element">
        <Image
          src={image.src}
          alt={image.altVi}
          width={image.width}
          height={image.height}
          sizes="(max-width: 768px) 100vw, 50vw"
          quality={68}
        />
      </div>
      <div className="split-content-wrap notranslate" translate="no">
        <div className="section-subtile-wrap reveal-element">
          <div className="subtitle-wrap">
            <div className="subtitle-flex-wrap">
              <img
                src="/images/subtitle-icon.svg"
                loading="lazy"
                alt=""
                className="subtitle-icon"
              />
              <div className="subtitle-text">{t.splitGameSubtitle}</div>
            </div>
          </div>
        </div>
        <h2 className="section-title reveal-element">{t.splitGameTitle}</h2>
        <p className="blog-section-details reveal-element">{t.splitGameBody}</p>
        <Link
          href="/minigame"
          className="primary-button w-variant-3b35c6e6-bf39-22a4-81e5-2d58550c88a7 w-inline-block reveal-element"
        >
          <div className="primary-button-flex">
            <div className="primary-button-text-wrap">
              <div className="primary-button-text">{t.splitGameCta}</div>
              <div className="primary-button-text-hover">{t.splitGameCta}</div>
            </div>
            <div className="primary-button-arrow-wrapper">
              <div className="primary-button-arrow-wrap">
                <img
                  src="/images/button-arrow.svg"
                  loading="lazy"
                  alt=""
                  className="primary-button-arrow"
                />
                <img
                  src="/images/button-arrow.svg"
                  loading="lazy"
                  alt=""
                  className="primary-button-arrow-hover"
                />
              </div>
            </div>
          </div>
          <div className="primary-button-hover-bg" />
        </Link>
      </div>
    </>
  );
}
