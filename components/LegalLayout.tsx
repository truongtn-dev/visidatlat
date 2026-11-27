"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ReactNode } from "react";

interface Section {
  id: string;
  title: string;
  short: string;
  content: string;
  icon?: ReactNode;
}

interface LegalLayoutProps {
  title: string;
  description: string;
  version: string;
  effectiveDate: string;
  sections: readonly Section[];
  kicker: string;
  pillExtra?: string;
  bottomActions?: ReactNode;
}

export default function LegalLayout({
  title,
  description,
  version,
  effectiveDate,
  sections,
  kicker,
  pillExtra,
  bottomActions
}: LegalLayoutProps) {
  function stripLeadingNumber(text: string) {
    return text.replace(/^\d+\.\s*/, "");
  }

  return (
    <main className="legalv3-page">
      <section className="legalv3-hero section" style={{ paddingTop: "120px" }}>
        <div className="container">
          <div className="legalv3-hero-inner">
            <div className="legalv3-orb legalv3-orb-a" />
            <div className="legalv3-orb legalv3-orb-b" />
            <p className="legalv3-kicker">{kicker}</p>
            <h1>{title}</h1>
            <p>{description}</p>
            <div className="legalv3-pill-row">
              <div className="legalv3-pill text-[10px] font-black uppercase tracking-wider">Hiệu lực từ: {effectiveDate}</div>
              <div className="legalv3-pill text-[10px] font-black uppercase tracking-wider">Phiên bản: {version}</div>
              {pillExtra && <div className="legalv3-pill text-[10px] font-black uppercase tracking-wider">{pillExtra}</div>}
            </div>
          </div>
        </div>
      </section>

      <section className="section legalv3-layout-wrap">
        <div className="container legalv3-layout">
          <aside className="legalv3-toc">
            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-700 mb-4">Mục lục</h2>
            <ul>
              {sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>
                    <span>{section.short}</span>
                    <strong>{stripLeadingNumber(section.title)}</strong>
                  </a>
                </li>
              ))}
            </ul>
          </aside>

          <div className="legalv3-content">
            {sections.map((section, idx) => (
              <article id={section.id} key={section.id} className="legalv3-card">
                <div className="legalv3-card-head">
                  <span className="legalv3-card-index">{(idx + 1).toString().padStart(2, '0')}</span>
                  {section.icon && <span className="legalv3-card-icon">{section.icon}</span>}
                </div>
                <h3>{stripLeadingNumber(section.title)}</h3>
                <p>{section.content}</p>
              </article>
            ))}

            <div className="legalv3-bottom-actions">
              {bottomActions || (
                <>
                  <Link href="/dieu-khoan" className="legalv3-link-solid">Xem điều khoản sử dụng</Link>
                  <Link href="/mien-tru-trach-nhiem" className="legalv3-link-ghost">Xem miễn trừ trách nhiệm</Link>
                  <Link href="/lien-he" className="legalv3-link-ghost">Liên hệ hỗ trợ</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
