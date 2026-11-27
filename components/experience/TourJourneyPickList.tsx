"use client";

import { Map } from "lucide-react";
import type { Locale } from "../ExperienceImmersiveOutdoor";
import { getTourJourney, listTourJourneyIds, type TourJourneyId } from "@/lib/tourJourneys";

type Props = {
  locale: Locale;
  onPick: (id: TourJourneyId) => void;
};

function t<T extends Record<"vi" | "en" | "km", string>>(locale: Locale, o: T): string {
  return o[locale] ?? o.vi;
}

/** Danh sách luồng chỉ đường — dùng trong OrcaX Lab (và có thể tái sử dụng nơi khác). */
export default function TourJourneyPickList({ locale, onPick }: Props) {
  return (
    <div className="space-y-3">
      <p className="text-[11px] leading-relaxed text-slate-600">
        {t(locale, {
          vi: "Chọn luồng phù hợp — sơ đồ nhỏ và gợi ý đi sẽ hiện trên màn hình tour (minh họa). Luôn làm theo nhân viên khi đến thật.",
          en: "Pick a route — a small map and hints appear on the tour (illustrative). Always follow staff on site.",
          km: "ជ្រើសផ្លូវ — ផែនទីតូចនឹងបង្ហាញនៅលើ tour។ សូមធ្វើតាមបុគ្គលិកនៅកន្លែងពិត។",
        })}
      </p>
      <ul className="space-y-2">
        {listTourJourneyIds().map((id) => {
          const def = getTourJourney(id);
          return (
            <li key={id}>
              <button
                type="button"
                className="flex w-full items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-3 text-left hover:border-blue-300 hover:bg-blue-50/60"
                onClick={() => onPick(id)}
              >
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
                  <Map className="h-4 w-4" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-extrabold text-slate-900">{t(locale, def.title)}</span>
                  <span className="mt-0.5 block text-[11px] text-slate-600">
                    {def.steps.length}{" "}
                    {t(locale, {
                      vi: "bước",
                      en: "steps",
                      km: "ជំហាន",
                    })}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
