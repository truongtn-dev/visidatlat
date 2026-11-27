"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Doctor = {
  src: string;
  name: string;
  role: string;
  affiliation?: string;
  order?: number;
};

export default function VisiDoctorsSlider({ doctors }: { doctors: Doctor[] }) {
  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(4);

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w < 640) setPerPage(1);
      else if (w < 1024) setPerPage(2);
      else setPerPage(4);
    };

    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const pageCount = useMemo(() => {
    return Math.max(1, Math.ceil(doctors.length / perPage));
  }, [doctors.length, perPage]);

  useEffect(() => {
    setPage((p) => Math.min(p, pageCount - 1));
  }, [pageCount]);

  // Fail-safe: khi slider chuyển trang, các item được mount lại có thể chưa kịp GSAP
  // bật visibility. Bật "reveal all" để đảm bảo người dùng luôn đọc được.
  useEffect(() => {
    document.body.classList.add("js-reveal-all");
  }, [page]);

  const start = page * perPage;
  const orderedDoctors = useMemo(() => {
    return [...doctors].sort((a, b) => {
      const ao = typeof a.order === "number" ? a.order : Number.POSITIVE_INFINITY;
      const bo = typeof b.order === "number" ? b.order : Number.POSITIVE_INFINITY;
      if (ao !== bo) return ao - bo;
      return a.name.localeCompare(b.name);
    });
  }, [doctors]);

  const visible = orderedDoctors.slice(start, start + perPage);

  const gridClass =
    perPage === 1
      ? "grid grid-cols-1 gap-6"
      : perPage === 2
        ? "grid grid-cols-1 gap-6 sm:grid-cols-2"
        : "grid grid-cols-1 gap-6 lg:grid-cols-4";

  const canPrev = page > 0;
  const canNext = page < pageCount - 1;

  return (
    <div className="visi-doctors-slider">
      <div className="relative">
        {pageCount > 1 && (
          <>
            <button
              type="button"
              aria-label="Trước"
              disabled={!canPrev}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="visi-doctors-nav-btn absolute left-3 top-1/2 -translate-y-1/2 z-50 rounded-full bg-blue-600/90 text-white border border-blue-500/50 px-3 py-2 shadow-lg backdrop-blur-sm hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              type="button"
              aria-label="Sau"
              disabled={!canNext}
              onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
              className="visi-doctors-nav-btn absolute right-3 top-1/2 -translate-y-1/2 z-50 rounded-full bg-blue-600/90 text-white border border-blue-500/50 px-3 py-2 shadow-lg backdrop-blur-sm hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            <div className={gridClass}>
              {visible.map((d) => (
                <div key={d.name} className="bento-item bento-item-doctor">
                  <Image
                    src={d.src}
                    alt={d.name}
                    width={900}
                    height={1100}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                    quality={68}
                    className="doctor-image"
                  />
                  <div className="bento-doctor-caption">
                    <div className="bento-doctor-name">{d.name}</div>
                    <div className="bento-doctor-role">{d.role}</div>
                    {d.affiliation ? (
                      <div className="bento-doctor-affiliation">{d.affiliation}</div>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {pageCount > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
          {Array.from({ length: pageCount }).map((_, i) => {
            const isActive = i === page;
            return (
              <button
                key={`dot-${i}`}
                type="button"
                aria-label={`Chuyển trang ${i + 1}`}
                onClick={() => setPage(i)}
                className="group relative inline-flex h-12 w-12 items-center justify-center rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-200"
              >
                <span
                  aria-hidden
                  className={`h-2.5 rounded-full transition-all ${
                    isActive
                      ? "w-8 bg-blue-600"
                      : "w-2.5 bg-slate-300 group-hover:bg-slate-400"
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}

    </div>
  );
}

