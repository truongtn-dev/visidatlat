"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import ExperienceImmersiveOutdoor from "@/components/ExperienceImmersiveOutdoor";
import { isValidTourJourneyId, type TourJourneyId } from "@/lib/tourJourneys";

type Props = {
  imageSrc: string;
  fallbackSrc?: string;
  imageAlt: string;
};

function readLocationSearch(): string {
  if (typeof window === "undefined") return "";
  return window.location.search ?? "";
}

/**
 * Không dùng `useSearchParams` + `router.replace` cho `journey`/`step`: mỗi lần đổi query
 * Next.js re-suspend cây trong `<Suspense>` → full-screen “Đang tải…” giật.
 * Cập nhật bằng `history.replaceState` + state cục bộ — URL vẫn đúng, share/refresh vẫn hoạt động.
 */
export default function HanhTrinhExperience({ imageSrc, fallbackSrc, imageAlt }: Props) {
  const pathname = usePathname();
  const [urlSearch, setUrlSearch] = useState(readLocationSearch);

  useEffect(() => {
    const sync = () => setUrlSearch(readLocationSearch());
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const { journeyId, step } = useMemo(() => {
    const q = urlSearch.startsWith("?") ? urlSearch.slice(1) : urlSearch;
    const p = new URLSearchParams(q);
    const rawJ = p.get("journey");
    const journey = isValidTourJourneyId(rawJ) ? rawJ : null;
    const stepRaw = parseInt(p.get("step") || "0", 10);
    const s = Number.isFinite(stepRaw) ? Math.max(0, stepRaw) : 0;
    return { journeyId: journey, step: s };
  }, [urlSearch]);

  const onJourneyUrlChange = useCallback(
    (id: TourJourneyId | null, stepIndex: number) => {
      const raw = readLocationSearch();
      const p = new URLSearchParams(raw.startsWith("?") ? raw.slice(1) : raw);
      if (!id) {
        p.delete("journey");
        p.delete("step");
      } else {
        p.set("journey", id);
        p.set("step", String(Math.max(0, stepIndex)));
      }
      const qs = p.toString();
      const url = qs ? `${pathname}?${qs}` : pathname;
      window.history.replaceState(window.history.state ?? null, "", url);
      setUrlSearch(readLocationSearch());
    },
    [pathname],
  );

  return (
    <ExperienceImmersiveOutdoor
      imageSrc={imageSrc}
      fallbackSrc={fallbackSrc}
      imageAlt={imageAlt}
      journeyFromUrl={journeyId ? { id: journeyId, step } : null}
      onJourneyUrlChange={onJourneyUrlChange}
    />
  );
}
