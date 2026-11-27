"use client";

import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Route,
  X,
} from "lucide-react";
import type { Locale } from "../ExperienceImmersiveOutdoor";
import {
  computeTurnKind,
  getTourJourney,
  turnKindLabel,
  type TourJourneyDef,
  type TourJourneyId,
} from "@/lib/tourJourneys";

type Props = {
  locale: Locale;
  journeyId: TourJourneyId;
  stepIndex: number;
  activeSceneId: string;
  onStepIndexChange: (next: number) => void;
  onGoToScene: (sceneId: string) => void;
  onExit: () => void;
};

function tLocale<T extends Record<"vi" | "en" | "km", string>>(
  locale: Locale,
  o: T,
): string {
  return o[locale] ?? o.vi;
}

export default function TourJourneyNavigator({
  locale,
  journeyId,
  stepIndex,
  activeSceneId,
  onStepIndexChange,
  onGoToScene,
  onExit,
}: Props) {
  /** Mặc định thu gọn — tránh che sidebar / nút dưới; người dùng mở khi cần. */
  const [expanded, setExpanded] = useState(false);
  const journey: TourJourneyDef = useMemo(() => getTourJourney(journeyId), [journeyId]);
  const steps = journey.steps;
  const clamped = Math.max(0, Math.min(stepIndex, steps.length - 1));
  const step = steps[clamped];
  const prev = clamped > 0 ? steps[clamped - 1] : null;
  const next = clamped < steps.length - 1 ? steps[clamped + 1] : null;
  const nextNext = clamped < steps.length - 2 ? steps[clamped + 2] : null;
  const turnToNext =
    next != null ? computeTurnKind(prev?.map ?? null, step.map, next.map) : ("straight" as const);
  const turnToSecond =
    next != null && nextNext != null
      ? computeTurnKind(step.map, next.map, nextNext.map)
      : ("straight" as const);

  const sceneStepIndex = steps.findIndex((s) => s.sceneId === activeSceneId);

  return (
    <div
      className="fixed z-[125] flex w-[min(100vw-20px,320px)] max-h-[min(78dvh,calc(100dvh-72px))] flex-col rounded-2xl border border-slate-200/90 bg-white/95 shadow-2xl backdrop-blur-md"
      style={{
        top: "max(72px, calc(env(safe-area-inset-top, 0px) + 52px))",
        right: "max(10px, env(safe-area-inset-right, 0px))",
        left: "auto",
        bottom: "auto",
      }}
      role="region"
      aria-label={tLocale(locale, journey.title)}
    >
      <div className="shrink-0 flex items-start justify-between gap-2 border-b border-slate-100 px-3 py-2">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-blue-600">
            <Route className="h-3.5 w-3.5 shrink-0" aria-hidden />
            {locale === "en" ? "Guided path" : locale === "km" ? "ផ្លូវណែនាំ" : "Chỉ đường"}
          </p>
          <p className="truncate text-sm font-extrabold text-slate-900">{tLocale(locale, journey.title)}</p>
          {!expanded && (
            <p className="mt-1 truncate text-[10px] font-semibold text-slate-500">
              {locale === "en" ? "Step" : locale === "km" ? "ជំហាន" : "Bước"} {clamped + 1}/{steps.length}
              <span className="text-slate-400"> · </span>
              {tLocale(locale, step.title)}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            onClick={() => setExpanded((e) => !e)}
            aria-expanded={expanded}
            aria-label={expanded ? "Thu gọn" : "Mở rộng"}
          >
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          <button
            type="button"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
            onClick={onExit}
            aria-label={locale === "en" ? "Exit guided path" : "Thoát chỉ đường"}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto overflow-x-hidden px-3 pb-3 pt-2 overscroll-contain">
          <p className="text-[10px] leading-snug text-slate-500">{tLocale(locale, journey.disclaimer)}</p>

          <div className="rounded-xl bg-blue-50/80 px-3 py-2 ring-1 ring-blue-100">
            <p className="text-[10px] font-bold text-blue-800">
              {locale === "en" ? "Step" : locale === "km" ? "ជំហាន" : "Bước"}{" "}
              {clamped + 1}/{steps.length}
            </p>
            <p className="text-sm font-bold text-slate-900">{tLocale(locale, step.title)}</p>
            <p className="mt-1 text-[11px] leading-snug text-slate-700">{tLocale(locale, step.caption)}</p>
            {next && (
              <p className="mt-2 border-t border-blue-100/80 pt-2 text-[11px] font-bold text-blue-900">
                {step.hintToNext ? (
                  <span>{tLocale(locale, step.hintToNext)}</span>
                ) : (
                  <>
                    → {turnKindLabel(turnToNext, locale)}
                    {locale === "vi" ? " rồi tới: " : locale === "en" ? " toward: " : " ទៅ: "}
                    <span className="font-extrabold">{tLocale(locale, next.title)}</span>
                  </>
                )}
                {nextNext && (
                  <span className="mt-1 block text-[10px] font-semibold text-blue-800/90">
                    {step.hintPreviewAfterNext ? (
                      <>({tLocale(locale, step.hintPreviewAfterNext)})</>
                    ) : (
                      <>
                        ({locale === "en" ? "Then" : locale === "km" ? "បន្ទាប់មក" : "Tiếp theo"}:{" "}
                        {turnKindLabel(turnToSecond, locale)} → {tLocale(locale, nextNext.title)})
                      </>
                    )}
                  </span>
                )}
              </p>
            )}
          </div>

          {sceneStepIndex >= 0 && sceneStepIndex !== clamped && (
            <p className="text-[10px] font-semibold text-amber-800">
              {locale === "en"
                ? "360° view is on another step — tap “Go to this step” to align."
                : locale === "km"
                  ? "ទិដ្ឋភាព 360° មិនត្រូវជំហាន — ចុច “ទៅជំហាននេះ”។"
                  : "Ảnh 360° đang ở bước khác — bấm “Đi tới bước này” để đồng bộ."}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={clamped <= 0}
              onClick={() => onStepIndexChange(clamped - 1)}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 disabled:opacity-40 min-w-[100px]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden />
              {locale === "en" ? "Back" : locale === "km" ? "ថយ" : "Trước"}
            </button>
            <button
              type="button"
              disabled={clamped >= steps.length - 1}
              onClick={() => onStepIndexChange(clamped + 1)}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-blue-200 bg-blue-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-40 min-w-[100px]"
            >
              {locale === "en" ? "Next" : locale === "km" ? "បន្ទាប់" : "Tiếp"}
              <ChevronRight className="h-4 w-4" aria-hidden />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onGoToScene(step.sceneId)}
            className="w-full rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
          >
            {locale === "en"
              ? "Open this step in 360°"
              : locale === "km"
                ? "បើកជំហាននេះក្នុង 360°"
                : "Mở bước này trong ảnh 360°"}
          </button>
        </div>
      )}
    </div>
  );
}
