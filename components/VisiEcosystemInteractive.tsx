"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";

export type VisiEcosystemItem = {
  src: string;
  name: string;
  bullets: string[];
  aspectRatio?: number;
};

export default function VisiEcosystemInteractive({
  items,
}: {
  items: VisiEcosystemItem[];
}) {
  const [activeIdx, setActiveIdx] = useState(0);

  const active = useMemo(() => items[activeIdx] ?? items[0], [items, activeIdx]);

  return (
    <section className="premium-bento-section visi-group z-[2]">
      <div className="container">
        <div className="zigzag-content" style={{ margin: "0 auto 1rem" }}>
          <div className="section-subtile-wrap reveal-element" style={{ translate: "none" }}>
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
                <div className="subtitle-text">
                  Hệ Sinh Thái Tập đoàn Y khoa VISI
                </div>
              </div>
            </div>
          </div>

          <h2 className="zigzag-title about-us-reveal-title">
            Tập đoàn Y khoa VISI — <span className="zigzag-title-mark">5 cơ sở</span>{" "}
            trải dài khắp Việt Nam
          </h2>

          <p className="zigzag-desc about-us-reveal-desc">
            Tập đoàn Y khoa VISI là hệ thống nhãn khoa uy tín với 5 cơ sở hiện đại
            từ Nam ra Bắc. Mỗi cơ sở đều được trang bị thiết bị tiên tiến và đội
            ngũ bác sĩ chuyên môn cao, cam kết mang lại dịch vụ chăm sóc mắt
            chất lượng quốc tế cho người dân Việt Nam.
          </p>
        </div>

        <div className="visi-eco-layout">
          <div className="visi-eco-rail" role="tablist" aria-label="Chọn cơ sở VISI">
            {items.map((it, idx) => {
              const isActive = idx === activeIdx;
              return (
                <button
                  key={it.name}
                  type="button"
                  className={`visi-eco-thumb ${isActive ? "is-active" : ""}`}
                  style={
                    it.aspectRatio
                      ? { aspectRatio: `${it.aspectRatio}` }
                      : undefined
                  }
                  onClick={() => setActiveIdx(idx)}
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`visi-eco-panel-${idx}`}
                >
                  <div className="visi-eco-thumb-img">
                    <Image
                      src={it.src}
                      alt={it.name}
                      fill
                      sizes="(max-width: 640px) 82vw, (max-width: 991px) 65vw, 40vw"
                      quality={68}
                    />
                  </div>
                  <div className="visi-eco-thumb-label">
                    <span className="visi-eco-thumb-label-text">{it.name}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="visi-eco-panel" role="tabpanel" id={`visi-eco-panel-${activeIdx}`}>
            <AnimatePresence mode="wait">
              <motion.div
                key={active.name}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
              >
                <div className="visi-eco-panel-title">{active.name}</div>
                <ul className="visi-eco-bullets">
                  {active.bullets.map((b, i) => (
                    <li key={`${active.name}-${i}`}>{b}</li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

