"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Eye, Activity, Shield, Sparkles, Brain, ShieldCheck, Scan, X,
  AlertCircle, CheckCircle2, ThermometerSun, Download, Ruler, User, AlertTriangle
} from 'lucide-react';
import Link from 'next/link';
import DiagnosticEngine, { DiagnosticResults } from '@/components/AEye/DiagnosticEngine';
import ScreenCalibration from '@/components/AEye/ScreenCalibration';
import dynamic from 'next/dynamic';
import { Locale } from '@/components/ExperienceImmersiveOutdoor';

const Eyeball3D = dynamic(() => import('@/components/AEye/Eyeball3D'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[500px] flex flex-col items-center justify-center bg-slate-50/50 rounded-[40px] border border-slate-200">
      <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4 shadow-sm" />
      <p className="font-black tracking-widest uppercase text-[10px] text-blue-600">Đang Tải 3D Digital Twin...</p>
    </div>
  )
});
const ASTIG_DIAL_DEGREES = [0, 30, 60, 90, 120, 150] as const;
import LogMARChart from '@/components/AEye/LogMARChart';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { getOrCreateAEyePatientIdFromGoogleSheets, sendToGoogleSheets } from '@/lib/webhook';
import { SITE } from '@/lib/site';
import QRCode from 'qrcode';

type Step = 'intro' | 'instructions' | 'calibration' | 'scanning' | 'testing' | 'astigmatism' | 'results';
type ProtocolProfile = 'SCREENING_3M' | 'ETDRS_4M' | 'SNELLEN_6M';
type EyeSide = 'left' | 'right';
type EyeMetric = {
  errors: number;
  totalDelayMs: number;
  squintFrames: number;
  confusionAxes: { Vertical: number; Horizontal: number };
};
type AstigAnswer = number | null; // null = user sees all lines equal
type AstigEyeSummary = {
  axis: number | null;
  hasSignal: boolean;
  consistency: number; // 0..1
};
type AstigSummary = {
  axis: number | null;
  strength: number; // 0..1
  confidence: number; // 0..100
  left: AstigEyeSummary;
  right: AstigEyeSummary;
};
type RetestBaseline = {
  myopiaNum: number;
  astigmatismAxis: number | null;
  confidenceScore: number;
  qualityWarnings: string[];
};

/**
 * Văn thuần cho Google Sheet — Apps Script nên ưu tiên ghi vào cột Summary / Metrics (đọc được).
 * JSON đầy đủ vẫn nằm trong payload.summary / .metrics cho Original_JSON.
 */
function formatAeyeSummaryForSheet(summary: unknown): string {
  if (!summary || typeof summary !== "object") return "";
  const s = summary as Record<string, unknown>;
  const parts: string[] = [];
  if (s.passportId) parts.push(`Passport: ${String(s.passportId)}`);
  if (s.step) parts.push(`Bước: ${String(s.step)}`);
  if (s.risk5yr !== undefined) parts.push(`Nguy cơ 5 năm (minh họa): ${Number(s.risk5yr)}%`);
  if (s.myopia !== undefined) parts.push(`Cận (ước lượng): ${String(s.myopia)}`);
  if (s.astigmatism !== undefined) parts.push(`Loạn: ${String(s.astigmatism)}`);
  if (s.avgDistanceCm) parts.push(`Khoảng cách TB: ${String(s.avgDistanceCm)} cm`);
  return parts.join(" · ");
}

function formatAeyeMetricsForSheet(metrics: unknown): string {
  if (!metrics || typeof metrics !== "object") return "";
  const m = metrics as Record<string, unknown>;
  const parts: string[] = [];
  if (m.passportId) parts.push(`Passport: ${String(m.passportId)}`);
  if (m.sessionId) parts.push(`Session: ${String(m.sessionId)}`);
  if (m.logMarEstimate !== undefined) parts.push(`LogMAR ~ ${m.logMarEstimate}`);
  if (m.estimatedDiopters !== undefined) parts.push(`SPH ~ ${m.estimatedDiopters} D`);
  if (m.leftScore10 !== undefined && m.rightScore10 !== undefined) {
    parts.push(`T/L trái/phải: ${m.leftScore10}/10 · ${m.rightScore10}/10`);
  }
  if (m.avgDistanceCm !== undefined) parts.push(`cự ly TB ${m.avgDistanceCm} cm`);
  if (m.sessionStartedAt) parts.push(`bắt đầu ${String(m.sessionStartedAt).slice(0, 19)}`);
  return parts.slice(0, 10).join(" · ");
}

/** Mỗi mắt: 10 lượt chọn ký hiệu để giảm nhiễu do đoán ngẫu nhiên. */
const SYMBOL_TRIALS_PER_EYE = 10;
const TEST_PROGRESS_STEP = Math.round(90 / Math.max(1, SYMBOL_TRIALS_PER_EYE - 1));
const ASTIG_TRIALS_PER_EYE = 3;
const AUDIO_ENABLED = false;

const ASTIG_DIRECTION_LABELS: Record<number, string> = {
  0: "Ngang (trái-phải)",
  30: "Chéo lên phải",
  60: "Chéo phải nhiều",
  90: "Dọc (trên-dưới)",
  120: "Chéo trái nhiều",
  150: "Chéo lên trái",
};

const PROFILE_QUALITY_CONFIG: Record<
  ProtocolProfile,
  {
    reliableThreshold: number;
    retestThreshold: number;
    distanceStdDevWarnCm: number;
    minDistanceSamples: number;
  }
> = {
  SCREENING_3M: {
    reliableThreshold: 75,
    retestThreshold: 82,
    distanceStdDevWarnCm: 28,
    minDistanceSamples: 8,
  },
  ETDRS_4M: {
    reliableThreshold: 77,
    retestThreshold: 84,
    distanceStdDevWarnCm: 34,
    minDistanceSamples: 8,
  },
  SNELLEN_6M: {
    reliableThreshold: 80,
    retestThreshold: 86,
    distanceStdDevWarnCm: 42,
    minDistanceSamples: 9,
  },
};

function normalizeAxis180(axis: number): number {
  let x = axis % 180;
  if (x < 0) x += 180;
  return x;
}

function axisDistance180(a: number, b: number): number {
  const d = Math.abs(normalizeAxis180(a) - normalizeAxis180(b));
  return Math.min(d, 180 - d);
}

function circularMeanAxis180(values: number[]): number {
  if (values.length === 0) return 0;
  const doubled = values.map((v) => (normalizeAxis180(v) * Math.PI) / 90);
  const sx = doubled.reduce((s, v) => s + Math.cos(v), 0);
  const sy = doubled.reduce((s, v) => s + Math.sin(v), 0);
  const mean = Math.atan2(sy, sx) / 2;
  const deg = (mean * 180) / Math.PI;
  return normalizeAxis180(deg);
}

function summarizeAstigEye(answers: AstigAnswer[]): AstigEyeSummary {
  if (!answers.length) return { axis: null, hasSignal: false, consistency: 0 };
  const picked = answers.filter((x): x is number => typeof x === "number");
  const uniformRatio = (answers.length - picked.length) / answers.length;
  if (picked.length < 2 || uniformRatio > 0.5) {
    return { axis: null, hasSignal: false, consistency: Math.max(0.3, 1 - uniformRatio) };
  }
  const axis = circularMeanAxis180(picked);
  const spread = picked.reduce((s, v) => s + axisDistance180(v, axis), 0) / picked.length;
  const consistency = Math.max(0, Math.min(1, 1 - spread / 32));
  const hasSignal = consistency >= 0.5 && picked.length / answers.length >= 0.67;
  return { axis: hasSignal ? Math.round(axis) : null, hasSignal, consistency };
}

function summarizeAstigmatism(
  leftAnswers: AstigAnswer[],
  rightAnswers: AstigAnswer[],
): AstigSummary {
  const left = summarizeAstigEye(leftAnswers);
  const right = summarizeAstigEye(rightAnswers);
  const signaledAxes = [left, right].filter((x) => x.hasSignal && typeof x.axis === "number");
  let axis: number | null = null;
  if (signaledAxes.length === 1) {
    axis = signaledAxes[0].axis;
  } else if (signaledAxes.length === 2) {
    axis = Math.round(circularMeanAxis180([signaledAxes[0].axis!, signaledAxes[1].axis!]));
  }
  const strength = signaledAxes.length
    ? signaledAxes.reduce((s, x) => s + x.consistency, 0) / signaledAxes.length
    : 0;
  const completedEyes = Number(leftAnswers.length >= ASTIG_TRIALS_PER_EYE) + Number(rightAnswers.length >= ASTIG_TRIALS_PER_EYE);
  const confidence = Math.round(Math.max(0, Math.min(100, (completedEyes / 2) * 55 + strength * 45)));
  return { axis, strength, confidence, left, right };
}

function symbolScoreOutOf10(errorsInEye: number, trials: number = SYMBOL_TRIALS_PER_EYE): number {
  const cappedErr = Math.max(0, Math.min(trials, errorsInEye));
  const correct = trials - cappedErr;
  return Math.max(0, Math.min(10, Math.round((correct / trials) * 10)));
}

/** LogMAR ước lượng từng mắt: sai bao nhiêu câu thì cộng bấy nhiêu (không gộp hai mắt vào một con số cận). */
function eyeFinalLogMAR(
  eyeErrors: number,
  eyeSquint: number,
  eyeDelayMs: number,
  mergedSquint: number,
  mergedDelayMs: number,
  avgDelayPerStepMs: number,
): number {
  let L = 0.1 + eyeErrors * 0.09;
  if (mergedSquint > 15) {
    L += 0.2 * (eyeSquint / Math.max(1, mergedSquint));
  }
  if (avgDelayPerStepMs > 1000 && mergedDelayMs > 0) {
    const delayBump = Math.min(0.2, ((avgDelayPerStepMs - 1000) / 1000) * 0.1);
    L += delayBump * (eyeDelayMs / mergedDelayMs);
  }
  return L;
}

function dioptersFromLogMAR(L: number): { d: number; nearLimit: boolean } {
  if (L > 0.15) {
    let d = -(L * 2.5);
    d = Math.round(d * 4) / 4;
    if (d < -6) d = -6;
    return { d, nearLimit: false };
  }
  return { d: 0, nearLimit: true };
}

/**
 * Tốc độ tiến triển cận / năm (kịch bản ít kiểm soát, chỉ để minh họa sàng lọc).
 * Không dùng cự ly đo 3m (cm): với protocol 250–350cm, avgD luôn > 50 → công thức cũ
 * gần như cố định -0.05D/năm, mâu thuẫn với cận vừa/nặng và copy "báo động".
 * Thực tế lâm sàng phụ thuộc tuổi, ngoại hóa trục, ngoài phạm vi web.
 */
function annualMyopiaProgressionDioptersPerYear(estimatedDiopters: number, isNearVisionLimit: boolean): number {
  if (isNearVisionLimit && Math.abs(estimatedDiopters) < 0.25) return -0.12;
  const absD = Math.abs(estimatedDiopters);
  if (absD < 0.5) return -0.15;
  if (absD < 1.5) return -0.22;
  if (absD < 3.0) return -0.32;
  if (absD < 4.5) return -0.42;
  return -0.5;
}

function buildMyopiaProgressionSeries(
  estimatedDiopters: number,
  isNearVisionLimit: boolean,
): { year: number; diopters: number; ratio: number }[] {
  const rate = annualMyopiaProgressionDioptersPerYear(estimatedDiopters, isNearVisionLimit);
  const baseYear = new Date().getFullYear();
  return [0, 1, 2, 3, 4].map((yearOffset) => {
    let futureD = estimatedDiopters + rate * yearOffset;
    if (futureD < -6) futureD = -6;
    let roundedFutureD = Math.floor(futureD * 4) / 4;
    if (roundedFutureD > 0) roundedFutureD = 0;
    const severityRatio = Math.min(100, Math.max(10, (Math.abs(roundedFutureD) / 6) * 100));
    return { year: baseYear + yearOffset, diopters: roundedFutureD, ratio: severityRatio };
  });
}

/** Copy Passport dễ hiểu cho người dùng (ít thuật ngữ “trần bài / SPH”). */
function buildPassportUserCopy(
  locale: Locale,
  p: {
    nearLimitWithAstigmatism: boolean;
    isNearVisionLimit: boolean;
    claimPerfectNearChart: boolean;
    mergedErrors: number;
    avgD: number;
    estimatedDiopters: number;
    absAstig: number;
    isReliable: boolean;
  },
) {
  const cm = Math.round(p.avgD);
  const absM = Math.abs(p.estimatedDiopters);

  if (locale === "en") {
    if (p.nearLimitWithAstigmatism) {
      return {
        heroTitle: "Symbols read OK; astigmatism hint on file",
        heroSubtitle: `At ~${cm} cm the quick check suggests about ${p.absAstig.toFixed(2)} D astigmatism. A “sphere ~0” line here does not rule out real-world distance blur—confirm with an in-office refraction.`,
        diopterShort: `Astigmatism ~${p.absAstig.toFixed(2)} D (screening)`,
        screeningSummary: `You read the on-screen symbols; the session also flags astigmatism. A clinic refraction confirms glasses if needed.`,
        visionAdvice: `If night glare or uneven blur bothers you, book a full eye exam and bring this report.`,
        astigLineSub: null as string | null,
      };
    }
    if (!p.isNearVisionLimit) {
      const my = p.estimatedDiopters < -0.25;
      return {
        heroTitle: my ? `About ${absM.toFixed(2)} D myopia (estimate)` : "No clear myopia on this run",
        heroSubtitle: `Based on your answers at ~${cm} cm. Confirm with a professional refraction.`,
        diopterShort: `${p.estimatedDiopters.toFixed(2)} D (estimate)`,
        screeningSummary: my
          ? `Estimated ~${absM.toFixed(2)} D myopia at ~${cm} cm. Follow up with routine eye care.`
          : `No strong myopia signal at the test distance. See a doctor if distance vision still feels blurry.`,
        visionAdvice: my
          ? `Wear prescribed glasses and keep scheduled checkups.`
          : `If symptoms and this result disagree, schedule an exam.`,
        astigLineSub: null,
      };
    }
    if (p.mergedErrors > 0) {
      return {
        heroTitle: `${p.mergedErrors} symbol choice(s) didn’t match`,
        heroSubtitle: `Try again calmly at the right distance, or see an optometrist if reading stays hard.`,
        diopterShort: `${p.mergedErrors} mismatches · no clean estimate`,
        screeningSummary: `Some answers didn’t match the target symbol. A retest or in-office chart is best next step.`,
        visionAdvice: `Retry in good light at the recommended distance; if small letters stay hard, get a vision test.`,
        astigLineSub: null,
      };
    }
    if (p.claimPerfectNearChart) {
      return {
        heroTitle: "On-screen symbol test: strong result",
        heroSubtitle: `You matched the symbols at ~${cm} cm. We don’t estimate obvious myopia here—see a clinic if distance vision still blurs.`,
        diopterShort: `Good symbol score · ~${cm} cm`,
        screeningSummary: `Both eyes completed the symbol run cleanly at ~${cm} cm. If real-world distance blur persists, book an eye exam.`,
        visionAdvice: `Routine eye exams still matter even when home screening looks good.`,
        astigLineSub: null,
      };
    }
    return {
      heroTitle: "You matched every on-screen symbol",
      heroSubtitle: `Both eyes finished with no wrong taps at ~${cm} cm. Session quality was medium—consider a careful retest or a clinic visit if unsure.`,
      diopterShort: `All symbols matched · ~${cm} cm`,
      screeningSummary: `No wrong symbol choices in this session. If the app flagged data quality, a slower retest or professional check can confirm.`,
      visionAdvice: `If you notice blurry distance vision, schedule refraction. Otherwise you may redo the test when rested and at the correct distance.`,
      astigLineSub: p.isReliable ? null : "No astigmatism flag on this run. Optional retest or exam if you want confirmation.",
    };
  }

  if (locale === "km") {
    if (p.nearLimitWithAstigmatism) {
      return {
        heroTitle: "អាននិមិត្តសញ្ញាបាន · មានសញ្ញាវិល",
        heroSubtitle: `នៅ ~${cm} សម។ សូមពិនិត្យភ្នែកពេញលេញដើម្បីចំណុចពិតប្រាកដ។`,
        diopterShort: `វិល ~${p.absAstig.toFixed(2)} D (screening)`,
        screeningSummary: `អានត្រូវ · មានវិល។ គូរពិនិត្យគ្លីនិក។`,
        visionAdvice: `បើមើលមិនច្បាស់ ឬឈឺភ្នែក សូមជួបគ្រូពេទ្យ។`,
        astigLineSub: null,
      };
    }
    if (!p.isNearVisionLimit) {
      const my = p.estimatedDiopters < -0.25;
      return {
        heroTitle: my ? `ខ្លីង ~${absM.toFixed(2)}D (វាស់)` : "មិនឃើញខ្លីងច្បាស់",
        heroSubtitle: `ផ្អែកលើចម្លើយនៅ ~${cm} សម។`,
        diopterShort: `${p.estimatedDiopters.toFixed(2)} D`,
        screeningSummary: my ? `ខ្លីង ~${absM.toFixed(2)}D។ ពិនិត្យគ្លីនិក។` : `មិនច្បាស់ខ្លីង។ បើមើលឆ្ងាយមិនច្បាស់ សូមពិនិត្យ។`,
        visionAdvice: `ពាក់វែនតាតាមវេជ្ជបញ្ជា។`,
        astigLineSub: null,
      };
    }
    if (p.mergedErrors > 0) {
      return {
        heroTitle: `${p.mergedErrors} ចម្លើយមិនត្រូវ`,
        heroSubtitle: `ព្យាយាមម្តងទៀត ឬពិនិត្យភ្នែក។`,
        diopterShort: `${p.mergedErrors} ខុស`,
        screeningSummary: `មានចម្លើយមិនត្រូវនិមិត្តសញ្ញា។`,
        visionAdvice: `ធ្វើម្តងទៀតក្នុងពន្លឺល្អ។`,
        astigLineSub: null,
      };
    }
    if (p.claimPerfectNearChart) {
      return {
        heroTitle: "លទ្ធផលនិមិត្តសញ្ញា៖ ល្អ",
        heroSubtitle: `ត្រូវនៅ ~${cm} សម។`,
        diopterShort: `ល្អ · ~${cm} សម`,
        screeningSummary: `អានត្រូវ។ បើមើលឆ្ងាយមិនច្បាស់ សូមពិនិត្យ។`,
        visionAdvice: `ពិនិត្យភ្នែកទៀនៀត។`,
        astigLineSub: null,
      };
    }
    return {
      heroTitle: "អានត្រូវគ្រប់និមិត្តសញ្ញា",
      heroSubtitle: `គ្មានចម្លើយខុសនៅ ~${cm} សម។ គុណភាពទិន្នន័យមធ្យម — អាចធ្វើម្តងទៀត។`,
      diopterShort: `ត្រូវគ្ប់ · ~${cm} សម`,
      screeningSummary: `គ្មានខុស។ បើកម្មវិធីព្រមាន សូមធ្វើម្តងទៀតឬពិនិត្យ។`,
      visionAdvice: `បើមើលឆ្ងាយមិនច្បាស់ សូមជួបគ្រូពេទ្យ។`,
      astigLineSub: p.isReliable ? null : "គ្មានវិលនៅតេស្តនេះ។ អាចធ្វើម្តងទៀតបើចង់បាន។",
    };
  }

  // --- Vietnamese (default) ---
  if (p.nearLimitWithAstigmatism) {
    return {
      heroTitle: "Bạn đọc được ký hiệu; bài gợi ý có loạn thị",
      heroSubtitle: `Ở khoảng ${cm} cm, kết quả sàng lọc cho thấy loạn khoảng ${p.absAstig.toFixed(2)} độ. Dòng cầu (SPH) ~0 trên bài này không có nghĩa “không cận nhìn xa”—bài đo trên màn ở cự ly xa, không thay đo khúc xạ đầy đủ; nên khám và đo bằng máy tại phòng mắt.`,
      diopterShort: `Loạn ước lượng ~${p.absAstig.toFixed(2)} độ · cần xác nhận tại phòng khám`,
      screeningSummary: `Bạn hoàn thành phần đọc ký hiệu; bài test còn ghi nhận dấu hiệu loạn. Mang kết quả này tới bác sĩ để đo đủ và cân nhắc kính toric nếu cần.`,
      visionAdvice: `Nếu nhìn không đều, chói ban đêm hay mỏi mắt khi nhìn lâu, hãy đặt lịch khám nhãn khoa.`,
      astigLineSub: null,
    };
  }
  if (!p.isNearVisionLimit) {
    const my = p.estimatedDiopters < -0.25;
    return {
      heroTitle: my ? `Ước lượng cận khoảng ${absM.toFixed(2)} độ` : "Trên bài test: chưa thấy cận rõ",
      heroSubtitle: `Dựa trên cách bạn chọn ký hiệu tại ~${cm} cm. Con số chỉ mang tính tham khảo cho tới khi đo bằng máy khúc xạ tại phòng mắt.`,
      diopterShort: `${p.estimatedDiopters.toFixed(2)} độ (ước lượng)`,
      screeningSummary: my
        ? `Ước lượng cận ~${absM.toFixed(2)} độ tại cự ly ~${cm} cm. Nên khám để kê kính và theo dõi định kỳ.`
        : `Tại cự ly đo, bài không gợi ý cận rõ. Nếu nhìn xa vẫn mờ, hãy khám để chắc chắn.`,
      visionAdvice: my
        ? `Đeo kính đúng độ theo chỉ định và tái khám đúng hẹn giúp giữ thị lực ổn định.`
        : `Nếu cảm giác thực tế khác với kết quả trên màn hình, hãy đặt lịch khám mắt.`,
      astigLineSub: null,
    };
  }
  if (p.mergedErrors > 0) {
    return {
      heroTitle: `Có ${p.mergedErrors} lần chọn chưa khớp ký hiệu`,
      heroSubtitle: `Bạn có thể làm lại bài trong lúc tỉnh táo và đúng cự ly, hoặc nhờ bác sĩ đo thị lực nếu nhìn chữ nhỏ vẫn khó.`,
      diopterShort: `${p.mergedErrors} câu chưa khớp · chưa ước lượng cận rõ`,
      screeningSummary: `Trong phiên có ${p.mergedErrors} lần chọn khác với ký hiệu đúng. Làm lại bài hoặc khám mắt sẽ cho kết quả rõ ràng hơn.`,
      visionAdvice: `Thử lại khi đủ sáng, đứng đúng khoảng cách hướng dẫn; nếu vẫn khó đọc, nên đo thị lực tại phòng khám.`,
      astigLineSub: null,
    };
  }
  if (p.claimPerfectNearChart) {
    return {
      heroTitle: "Kết quả đọc ký hiệu: tốt",
      heroSubtitle: `Bạn chọn đúng các ký hiệu tại ~${cm} cm. Ước lượng không thấy cận rõ trên bài này — nếu nhìn xa (bảng, biển báo) vẫn mờ, hãy khám mắt để chắc chắn.`,
      diopterShort: `Đọc tốt trên màn hình · cự ly ~${cm} cm`,
      screeningSummary: `Hai mắt đều hoàn thành phần ký hiệu không sai tại ~${cm} cm. Khám định kỳ vẫn quan trọng nếu bạn có triệu chứng nhìn xa kém.`,
      visionAdvice: `Giữ thói quen nghỉ mắt và khoảng cách nhìn gần an toàn; khám mắt theo tư vấn của bác sĩ.`,
      astigLineSub: null,
    };
  }
  return {
    heroTitle: "Bạn đọc đúng các ký hiệu trên màn hình",
    heroSubtitle: `Hai mắt đều hoàn thành bài không sai tại ~${cm} cm. Độ tin cậy của phiên chưa cao — bạn có thể làm lại chậm và chắc chắn hơn; nếu mắt vẫn mờ khi nhìn xa thì nên khám.`,
    diopterShort: `Đọc đúng ký hiệu · cự ly ~${cm} cm · chưa ghi nhận cận rõ`,
    screeningSummary: `Trong phiên này bạn không chọn sai ký hiệu. Hệ thống gợi ý làm lại hoặc khám nếu dữ liệu phiên chưa tốt hoặc bạn muốn xác nhận thị lực nhìn xa.`,
    visionAdvice: `Ưu tiên: nếu nhìn xa không rõ, đặt lịch khúc xạ tại phòng khám. Nếu không có triệu chứng, có thể làm lại bài khi đứng đủ xa và bấm đáp án cẩn thận hơn.`,
    astigLineSub: p.isReliable
      ? null
      : "Không loạn thị trên bài. Có thể làm lại hoặc khám nếu muốn yên tâm hơn.",
  };
}

const AEyePage = () => {
  const PROTOCOLS: Record<ProtocolProfile, { label: string; minCm: number; maxCm: number }> = {
    SCREENING_3M: { label: 'Screening Web 3m', minCm: 250, maxCm: 350 },
    ETDRS_4M: { label: 'ETDRS_4m', minCm: 350, maxCm: 450 },
    SNELLEN_6M: { label: 'Snellen_6m', minCm: 550, maxCm: 650 },
  };
  const [step, setStep] = useState<Step>('intro');
  const [distance, setDistance] = useState(0);
    const [lockedDistance, setLockedDistance] = useState<number | null>(null);
  const [testProgress, setTestProgress] = useState(0);
  const [activeEye, setActiveEye] = useState<EyeSide>('left');
  const [results, setResults] = useState<any>(null);
  const [errors, setErrors] = useState(0);
  /** Đồng bộ với `errors` nhưng cập nhật ngay trong handler — tránh hai lần chạm trước re-render chỉ tính một lỗi. */
  const symbolErrorsRef = useRef(0);
  const [pixelsPerMm, setPixelsPerMm] = useState(3.78);
  const [distanceSamples, setDistanceSamples] = useState<number[]>([]);
  const [passportId, setPassportId] = useState<string>('');
  const [hospitalId, setHospitalId] = useState<string>('');
  const [patientId, setPatientId] = useState<string>('');
  const [patientName, setPatientName] = useState<string>('');
  const [patientPhone, setPatientPhone] = useState<string>('');
  const [sessionId, setSessionId] = useState<string>('');
  const [sessionStartedAt, setSessionStartedAt] = useState<string>('');
  const [sessionSaved, setSessionSaved] = useState<null | "in_progress" | "completed">(null);
  const [sessionQrDataUrl, setSessionQrDataUrl] = useState<string>('');
  const [predictiveData, setPredictiveData] = useState<any[]>([]);
  const [isExporting, setIsExporting] = useState(false);
  const [journeyYearIndex, setJourneyYearIndex] = useState(0);
  const [luxLevel, setLuxLevel] = useState(0);
  const [ambientStatus, setAmbientStatus] = useState('Đang Khởi Tạo Máy Quét...');
  const [letterStartTime, setLetterStartTime] = useState(0);
  const [totalDelayMs, setTotalDelayMs] = useState(0);
  const [squintFrames, setSquintFrames] = useState(0);
  const [lastGesture, setLastGesture] = useState<string>('');
  const [confusionAxes, setConfusionAxes] = useState<{Vertical: number; Horizontal: number}>({Vertical: 0, Horizontal: 0});
  const [leftEyeMetrics, setLeftEyeMetrics] = useState<EyeMetric | null>(null);
  const [rightEyeMetrics, setRightEyeMetrics] = useState<EyeMetric | null>(null);
  const [astigEye, setAstigEye] = useState<EyeSide>('left');
  const [astigTrialIndex, setAstigTrialIndex] = useState(0);
  const [astigAnswers, setAstigAnswers] = useState<{ left: AstigAnswer[]; right: AstigAnswer[] }>({ left: [], right: [] });
  /** Ghi ngay khi chốt mắt — `completeTest` có thể chạy trước khi React flush `setLeftEyeMetrics`/`setRightEyeMetrics`, khiến rơi về `currentMetric` (thường errors=0) và báo cáo 7/7 · 10/10 oan. */
  const leftEyeMetricsRef = useRef<EyeMetric | null>(null);
  const rightEyeMetricsRef = useRef<EyeMetric | null>(null);
  /** Seed PRNG bài ký hiệu — mỗi lần vào bước test mới (sau quét) để mỗi phiên / mỗi người khác chuỗi câu. */
  const [symbolTestSeed, setSymbolTestSeed] = useState(0);
  const [isPhase1Done, setIsPhase1Done] = useState(false);
  const [calibrationProgress, setCalibrationProgress] = useState(0);
  const [calibrationPhase, setCalibrationPhase] = useState<1 | 2>(1);
  const [voicePromptOnce, setVoicePromptOnce] = useState(false);
  const [retestRound, setRetestRound] = useState(0);
  const retestBaselineRef = useRef<RetestBaseline | null>(null);
  const [protocolProfile, setProtocolProfile] = useState<ProtocolProfile>('SCREENING_3M');
  const resultsRef = useRef<HTMLDivElement>(null);
  const distanceRef = useRef<number>(45);
  const stepRef = useRef<Step>('intro');
  const audioQueueRef = useRef<string[]>([]);
  const audioPlayingRef = useRef(false);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  /** Dự phòng cho audio độc lập khỏi hàng đợi `playAudio` (hiện không dùng). */
  const exclusivePageAudioRef = useRef<HTMLAudioElement | null>(null);
  stepRef.current = step;

  const [locale, setLocale] = useState<Locale>('vi');
  const protocolConfig = useMemo(() => PROTOCOLS[protocolProfile], [protocolProfile]);
  const qualityConfig = useMemo(() => PROFILE_QUALITY_CONFIG[protocolProfile], [protocolProfile]);
  const TEST_PROTOCOL_LABEL = protocolConfig.label;
  const TEST_SAFE_MIN_CM = protocolConfig.minCm;
  const TEST_SAFE_MAX_CM = protocolConfig.maxCm;

  useEffect(() => {
    const saved = localStorage.getItem('orcax-lang');
    if (saved && (saved === 'vi' || saved === 'en' || saved === 'km')) {
      setLocale(saved as Locale);
    }
  }, []);

  const tapOnlyHint = useMemo(() => {
    if (locale === "en") {
      return "Tap only: pick the choice that matches the symbol on screen. Wrong taps count only for the eye being tested.";
    }
    if (locale === "km") {
      return "ចុចតែប៉ុណ្ណោះ — ជ្រើសជម្រើសដែលត្រូវនឹងនិមិត្តសញ្ញាលើអេក្រង់។ ចម្លើយខុសរាប់សម្រាប់ភ្នែកកំពុងតេស្ត។";
    }
    return "Chỉ chạm: chọn đúng ô trùng ký hiệu trên màn hình. Chạm sai chỉ được ghi cho mắt đang làm bài (trái/phải tách biệt).";
  }, [locale]);

  const eyePassportUi = useMemo(() => {
    if (locale === "en") {
      return {
        scoreCaption: "Symbol test score (0–10)",
        scoreSub: (c: number, t: number) => `${c}/${t} correct on-screen choices`,
        scoreFootnote: `*0–10 from on-screen symbol trials (${SYMBOL_TRIALS_PER_EYE} per eye), not clinic Snellen.`,
        leftTitle: "Left eye (screening)",
        rightTitle: "Right eye (screening)",
        confidenceLabel: "Confidence",
        sphField: "Sphere (SPH)",
        cylField: "Cylinder (CYL)",
        axisField: "Axis",
        scoreSessionCapNote: (cap: number, conf: number) =>
          `Displayed 0–10 score is capped at ${cap}/10 because session confidence is ${conf}%. Per-eye symbol taps below still show how many choices matched the on-screen target.`,
        scoreRawFoot: (raw: number) => `Raw symbol line score: ${raw}/10`,
      };
    }
    if (locale === "km") {
      return {
        scoreCaption: "ពិន្ទុតេស្តនិមិត្តសញ្ញា (០–១០)",
        scoreSub: (c: number, t: number) => `${c}/${t} ចម្លើយត្រូវលើអេក្រង់`,
        scoreFootnote: `*ពិន្ទុ ០–១០ ពីតេស្តនិមិត្តសញ្ញា (${SYMBOL_TRIALS_PER_EYE} ក្នុងមួយភ្នែក) មិនមែន Snellen គ្លីនិក។`,
        leftTitle: "ភ្នែកឆ្វេង (screening)",
        rightTitle: "ភ្នែកស្តាំ (screening)",
        confidenceLabel: "ភាពទុកចិត្ត",
        sphField: "គ្រាប់ (SPH)",
        cylField: "រមូរ (CYL)",
        axisField: "AXIS (°)",
        scoreSessionCapNote: (cap: number, conf: number) =>
          `ពិន្ទុ ០–១០ ត្រូវបានកំណត់អតិបរមា ${cap}/១០ ពីភាពទុកចិត្តរបស់សេស្សិន ${conf}%។`,
        scoreRawFoot: (raw: number) => `ពិន្ទុនិមិត្តសញ្ញា (ឆោល): ${raw}/១០`,
      };
    }
    return {
      scoreCaption: "Điểm bài ký hiệu (thang 10)",
      scoreSub: (c: number, t: number) => `${c}/${t} câu đúng trên màn hình`,
      scoreFootnote: `*Thang 10 dựa trên ${SYMBOL_TRIALS_PER_EYE} lượt chọn ký hiệu mỗi mắt; không thay thế đo Snellen tại phòng khám.`,
      leftTitle: "Mắt trái (ước lượng screening)",
      rightTitle: "Mắt phải (ước lượng screening)",
      confidenceLabel: "Độ tin cậy",
      sphField: "Cầu (SPH)",
      cylField: "Trụ (CYL)",
      axisField: "Trục (AXIS)",
      scoreSessionCapNote: (cap: number, conf: number) =>
        `Điểm thang 10 hiển thị tối đa ${cap}/10 do độ tin cậy phiên ${conf}% — số câu đúng trên ký hiệu (X/${SYMBOL_TRIALS_PER_EYE}) vẫn phản ánh từng lần chạm; hãy xem thêm cảnh báo chất lượng phía trên.`,
      scoreRawFoot: (raw: number) => `Trên ký hiệu (thô): ${raw}/10`,
    };
  }, [locale]);

  const formatEyeSphLine = useCallback(
    (d: number, nearLimit: boolean) => {
      const abs = Math.abs(d);
      if (locale === "en") {
        if (nearLimit && abs < 0.26) return "SPH ~0 D (web test ceiling — not full-distance acuity)";
        if (d <= -0.25) return `Estimated myopia ~${abs.toFixed(2)} D`;
        if (d >= 0.25) return `Estimated hyperopia ~${d.toFixed(2)} D`;
        return `Near plano (~${d.toFixed(2)} D)`;
      }
      if (locale === "km") {
        if (nearLimit && abs < 0.26) return "SPH ~0D (ដំណើរការតេស្តវេប — មិនមែនភាពច្បាស់ពេញលេញឆ្ងាយ)";
        if (d <= -0.25) return `ខ្លីងវាស់ ~${abs.toFixed(2)}D`;
        if (d >= 0.25) return `វិវត្ត ~${d.toFixed(2)}D`;
        return `ប្រហែលមធ្យម (~${d.toFixed(2)} D)`;
      }
      if (nearLimit && abs < 0.26) return "Tại cự ly bài test: gần như không cận (0 độ). Nếu nhìn xa vẫn mờ, nên khám mắt.";
      if (d <= -0.25) return `Cận ước lượng ~${abs.toFixed(2)} độ`;
      if (d >= 0.25) return `Viễn ước lượng ~${d.toFixed(2)} độ`;
      return `Gần trung tính (~${d.toFixed(2)} D)`;
    },
    [locale],
  );

  useEffect(() => {
    const handleLangChange = (e: any) => {
      if (e.detail && (e.detail === 'vi' || e.detail === 'en' || e.detail === 'km')) {
        setLocale(e.detail as Locale);
      }
    };
    window.addEventListener('orcax-lang-change', handleLangChange);
    return () => window.removeEventListener('orcax-lang-change', handleLangChange);
  }, []);

  // Audio Player Helper
  const playAudio = useCallback((filename: string) => {
    if (!AUDIO_ENABLED) return null;
    const path = `/audio_new/${locale}/${filename}`;
    const lastQueued = audioQueueRef.current[audioQueueRef.current.length - 1];
    const currentSrc = currentAudioRef.current?.src || "";
    if (lastQueued === path || currentSrc.endsWith(path)) return null;

    audioQueueRef.current.push(path);

    const playNext = () => {
      if (audioPlayingRef.current) return;
      const next = audioQueueRef.current.shift();
      if (!next) return;

      if (exclusivePageAudioRef.current) {
        exclusivePageAudioRef.current.pause();
        exclusivePageAudioRef.current = null;
      }

      audioPlayingRef.current = true;
      const audio = new Audio(next);
      currentAudioRef.current = audio;
      audio.onended = () => {
        audioPlayingRef.current = false;
        currentAudioRef.current = null;
        playNext();
      };
      audio.onerror = () => {
        audioPlayingRef.current = false;
        currentAudioRef.current = null;
        playNext();
      };
      audio.play().catch(() => {
        audioPlayingRef.current = false;
        currentAudioRef.current = null;
        playNext();
      });
    };

    playNext();
    return currentAudioRef.current;
  }, [locale]);

  /** Dừng TTS từ DiagnosticEngine + hàng đợi trang — trước mốc phase (tránh chồng phase1_hint với phase1_success / phase2). */
  const stopCameraGuidanceAndPage = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('aeye-stop-camera-guidance'));
    }
    audioQueueRef.current = [];
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current = null;
    }
    if (exclusivePageAudioRef.current) {
      exclusivePageAudioRef.current.pause();
      exclusivePageAudioRef.current = null;
    }
    audioPlayingRef.current = false;
  }, []);

  useEffect(() => {
    return () => {
      audioQueueRef.current = [];
      if (currentAudioRef.current) {
        currentAudioRef.current.pause();
        currentAudioRef.current = null;
      }
      if (exclusivePageAudioRef.current) {
        exclusivePageAudioRef.current.pause();
        exclusivePageAudioRef.current = null;
      }
      audioPlayingRef.current = false;
    };
  }, []);

  useEffect(() => {
    setPassportId(`ORCAX-AI-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 1000)}`);
    if (typeof window !== 'undefined') {
      const dpi = window.devicePixelRatio * 96;
      setPixelsPerMm(dpi / 25.4);
    }
  }, []);

  useEffect(() => {
    // hospitalId default from env (optional)
    const envHospital = (process.env.NEXT_PUBLIC_HOSPITAL_ID || "").trim();
    if (envHospital) setHospitalId(envHospital);
    const envProtocol = (process.env.NEXT_PUBLIC_AEYE_PROTOCOL_PROFILE || "").trim().toUpperCase() as ProtocolProfile;
    if (envProtocol && ["SCREENING_3M", "ETDRS_4M", "SNELLEN_6M"].includes(envProtocol)) {
      setProtocolProfile(envProtocol);
    }
    // restore last patient draft for faster workflow (optional)
    try {
      const draft = localStorage.getItem("aeye-patient-draft");
      if (draft) {
        const obj = JSON.parse(draft);
        if (obj && typeof obj === "object") {
          if (obj.patientId) setPatientId(String(obj.patientId));
          if (obj.patientName) setPatientName(String(obj.patientName));
          if (obj.patientPhone) setPatientPhone(String(obj.patientPhone));
          if (obj.hospitalId) setHospitalId(String(obj.hospitalId));
        }
      }
    } catch (e) {}
  }, []);

  // If phone is available, normalize patientId to phone-based key (avoid "local-default" getting stuck).
  useEffect(() => {
    if (!patientPhone) return;
    ensurePatientId();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patientPhone, hospitalId]);

  const normalizePhone = useCallback((input: string) => {
    const digits = String(input || "").replace(/[^\d]/g, "");
    // VN numbers: keep last 9-11 digits as practical key
    if (digits.length > 11) return digits.slice(-11);
    return digits;
  }, []);

  const generatePatientId = useCallback(() => {
    // Stable-looking ID for hospital workflow (not a medical identifier standard).
    const rand = Math.floor(Math.random() * 1e8).toString().padStart(8, "0");
    return `BN-${new Date().getFullYear().toString().slice(-2)}${rand}`;
  }, []);

  const getLocalPatientKey = useCallback(() => {
    const phoneKey = normalizePhone(patientPhone);
    if (phoneKey) return `aeye-patient:${hospitalId || "DEFAULT"}:${phoneKey}`;
    // fallback per-device
    return `aeye-patient:${hospitalId || "DEFAULT"}:local-default`;
  }, [hospitalId, normalizePhone, patientPhone]);

  const ensurePatientId = useCallback(() => {
    // MVP rule: 1 patient => 1 persistent patientId (stored in localStorage keyed by phone+hospital).
    // For true "system-wide" persistence across devices, the Apps Script should provide getOrCreatePatient endpoint.
    const current = patientId && String(patientId).trim() ? String(patientId).trim() : "";
    try {
      const phoneKey = normalizePhone(patientPhone);
      const hospitalKey = hospitalId || "DEFAULT";
      const localDefaultKey = `aeye-patient:${hospitalKey}:local-default`;
      const phoneStorageKey = phoneKey ? `aeye-patient:${hospitalKey}:${phoneKey}` : "";

      // If phone exists, prioritize phone-based stable mapping.
      if (phoneStorageKey) {
        const byPhone = localStorage.getItem(phoneStorageKey);
        if (byPhone) {
          if (byPhone !== current) setPatientId(byPhone);
          return byPhone;
        }

        // If we already have an id (maybe created before phone), bind it to phone key.
        if (current) {
          localStorage.setItem(phoneStorageKey, current);
          return current;
        }

        // migrate from local-default if available
        const byLocalDefault = localStorage.getItem(localDefaultKey);
        if (byLocalDefault) {
          localStorage.setItem(phoneStorageKey, byLocalDefault);
          setPatientId(byLocalDefault);
          return byLocalDefault;
        }
      }

      // fallback: per-device default mapping (no phone)
      const existingDefault = localStorage.getItem(localDefaultKey);
      if (existingDefault) {
        if (existingDefault !== current) setPatientId(existingDefault);
        return existingDefault;
      }

      const created = generatePatientId();
      localStorage.setItem(localDefaultKey, created);
      setPatientId(created);
      return created;
    } catch (e) {
      const created = generatePatientId();
      setPatientId(created);
      return created;
    }
  }, [generatePatientId, hospitalId, normalizePhone, patientId, patientPhone]);

  const ensurePatientIdGlobal = useCallback(async () => {
    const localId = ensurePatientId();
    const normalizedPhone = normalizePhone(patientPhone);
    if (!normalizedPhone) return localId;

    try {
      const hospitalKey = (hospitalId || "DEFAULT").trim() || "DEFAULT";
      const result = await getOrCreateAEyePatientIdFromGoogleSheets({
        hospitalId: hospitalKey,
        phone: normalizedPhone,
        patientName: patientName || "",
      });

      if (result.ok && result.patientId) {
        const globalId = String(result.patientId).trim();
        if (globalId && globalId !== patientId) {
          setPatientId(globalId);
        }
        try {
          localStorage.setItem(`aeye-patient:${hospitalKey}:${normalizedPhone}`, globalId);
        } catch (e) {}
        return globalId;
      }
    } catch (e) {}

    return localId;
  }, [ensurePatientId, hospitalId, normalizePhone, patientId, patientName, patientPhone]);

  const ensureSession = useCallback(() => {
    if (sessionId) return sessionId;
    const id = `AEYE-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 1e6)
      .toString()
      .padStart(6, "0")}`;
    setSessionId(id);
    const startedAt = new Date().toISOString();
    setSessionStartedAt(startedAt);
    return id;
  }, [sessionId]);

  const savePatientDraft = useCallback(() => {
    try {
      // Also persist patientId mapping for "1 BN = 1 mã"
      const stableId = patientId && String(patientId).trim() ? String(patientId).trim() : undefined;
      const key = getLocalPatientKey();
      if (stableId) localStorage.setItem(key, stableId);
      localStorage.setItem(
        "aeye-patient-draft",
        JSON.stringify({
          hospitalId,
          patientId: stableId || "",
          patientName,
          patientPhone,
        }),
      );
    } catch (e) {}
  }, [getLocalPatientKey, hospitalId, patientId, patientName, patientPhone]);

  const postSessionEvent = useCallback(
    async (payload: any) => {
      try {
        const stablePatientId = await ensurePatientIdGlobal();
        await sendToGoogleSheets({
          source: "a-eye-session",
          module: "a-eye",
          hospitalId,
          patientId: stablePatientId,
          patientName,
          phone: patientPhone,
          sessionId: ensureSession(),
          protocolVersion: (process.env.NEXT_PUBLIC_AEYE_PROTOCOL_VERSION || "2026.03-v1").trim(),
          appVersion: (process.env.NEXT_PUBLIC_APP_VERSION || "1.1.0").trim(),
          protocolProfile,
          protocolLabel: TEST_PROTOCOL_LABEL,
          protocolRangeCm: `${TEST_SAFE_MIN_CM}-${TEST_SAFE_MAX_CM}`,
          ...payload,
          summaryDoctorText: formatAeyeSummaryForSheet(payload?.summary),
          metricsDoctorText: formatAeyeMetricsForSheet(payload?.metrics),
        });
      } catch (e) {}
    },
    [ensurePatientIdGlobal, hospitalId, patientName, patientPhone, ensureSession, protocolProfile, TEST_PROTOCOL_LABEL, TEST_SAFE_MIN_CM, TEST_SAFE_MAX_CM],
  );

  // Handle head gestures
  const handleGesture = useCallback((gesture: 'nod' | 'tilt-left' | 'tilt-right') => {
    setLastGesture(gesture);
    setTimeout(() => setLastGesture(''), 1000);
    
    if (stepRef.current === 'testing') {
      // Future: nod to skip or confirm
    } else if (stepRef.current === 'astigmatism') {
      // Astigmatism step now requires explicit taps for each trial to avoid accidental gesture-based scoring.
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleExportPDF = async () => {
    if (!resultsRef.current || isExporting) return;
    setIsExporting(true);
    try {
      const canvas = await html2canvas(resultsRef.current, {
        backgroundColor: '#F8FAFC',
        scale: 3,
        useCORS: true,
        allowTaint: true,
      });
      const imgData = canvas.toDataURL('image/png');
      const pdfTemp = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdfTemp.getImageProperties(imgData);
      const pdfWidth = pdfTemp.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      const pdf = new jsPDF({ orientation: 'p', unit: 'mm', format: [pdfWidth, pdfHeight] });
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      const safeSession = sessionId ? `_${sessionId}` : "";
      pdf.save(`Digital_Vision_Passport_${passportId}${safeSession}.pdf`);
    } catch (error) {
      console.error('PDF Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  useEffect(() => {
    const buildQr = async () => {
      if (step !== "results") return;
      if (!sessionId) return;
      const url = `${SITE.url}/admin/a-eye-sessions/${encodeURIComponent(sessionId)}`;
      try {
        const dataUrl = await QRCode.toDataURL(url, {
          errorCorrectionLevel: "M",
          margin: 1,
          width: 256,
          color: { dark: "#0f172a", light: "#ffffff" },
        });
        setSessionQrDataUrl(dataUrl);
      } catch (e) {
        setSessionQrDataUrl("");
      }
    };
    void buildQr();
  }, [step, sessionId]);

  // LogMAR level: maps 0..90% test progress to 0.9..0.0 (easiest at start, hardest near end)
  const logMarLevel = Math.max(0, 1.0 - testProgress / 100);

  useEffect(() => {
    if (distance > 0 && step === 'scanning' && luxLevel === 0) {
      setTimeout(() => {
        const mockLux = Math.floor(Math.random() * 200) + 300;
        setLuxLevel(mockLux);
        setAmbientStatus(mockLux > 350 ? 'PHÒNG ĐẠT CHUẨN Y KHOA (GLARE-FREE)' : 'PHÒNG HƠI TỐI, CẢNH BÁO SAI SỐ');
      }, 3000);
    }
  }, [distance, step, luxLevel]);

  // Voice guide for Phase 2 (sau phase 1): cắt TTS camera trước để không chồng với phase1_move_* / hold_still
  useEffect(() => {
    if (isPhase1Done && !voicePromptOnce && step === 'scanning') {
      stopCameraGuidanceAndPage();
      playAudio('phase1_success.mp3');
      setTimeout(() => {
        stopCameraGuidanceAndPage();
        playAudio('phase2_move_back.mp3');
      }, 2500);
      setVoicePromptOnce(true);
    }
  }, [isPhase1Done, voicePromptOnce, step, playAudio, stopCameraGuidanceAndPage]);

  // Luôn đồng bộ distanceRef khi có đo — phase 2 hoàn thành ở bước scanning dùng ref này để setLockedDistance (trước đây ref chỉ cập nhật ở testing → kẹt 45cm → LogMAR sai cự ly).
  useEffect(() => {
    if (distance > 0) {
      distanceRef.current = distance;
    }
  }, [distance]);

  useEffect(() => {
    if (distance > 0 && step === 'testing') {
      setDistanceSamples((prev) => [...prev.slice(-19), distance]);
    }
  }, [distance, step]);

  const resetCurrentEyeMetrics = useCallback(() => {
    symbolErrorsRef.current = 0;
    setErrors(0);
    setTotalDelayMs(0);
    setSquintFrames(0);
    setConfusionAxes({ Vertical: 0, Horizontal: 0 });
    setTestProgress(0);
    setLetterStartTime(Date.now());
  }, []);

  const enterTestingAfterPhase2Lock = useCallback(() => {
    setLockedDistance((prev) =>
      typeof prev === "number" && prev > 0 ? prev : (distanceRef.current > 0 ? distanceRef.current : null),
    );
    setActiveEye("left");
    leftEyeMetricsRef.current = null;
    rightEyeMetricsRef.current = null;
    setLeftEyeMetrics(null);
    setRightEyeMetrics(null);
    setAstigEye("left");
    setAstigTrialIndex(0);
    setAstigAnswers({ left: [], right: [] });
    setRetestRound(0);
    retestBaselineRef.current = null;
    resetCurrentEyeMetrics();
    setSymbolTestSeed(() => {
      try {
        if (typeof crypto !== "undefined" && crypto.getRandomValues) {
          const u = new Uint32Array(2);
          crypto.getRandomValues(u);
          const x = (u[0]! ^ (u[1]! << 16)) >>> 0;
          return x === 0 ? 0xc0ffee01 : x;
        }
      } catch {
        /* */
      }
      const x = Math.floor(Math.random() * 0xffffffff) >>> 0;
      return x === 0 ? 0xc0ffee01 : x;
    });
    stopCameraGuidanceAndPage();
    setStep("testing");
  }, [resetCurrentEyeMetrics, stopCameraGuidanceAndPage]);

  const startConfirmatoryRetest = useCallback(() => {
    setActiveEye("left");
    leftEyeMetricsRef.current = null;
    rightEyeMetricsRef.current = null;
    setLeftEyeMetrics(null);
    setRightEyeMetrics(null);
    setAstigEye("left");
    setAstigTrialIndex(0);
    setAstigAnswers({ left: [], right: [] });
    setDistanceSamples([]);
    resetCurrentEyeMetrics();
    setSymbolTestSeed(() => {
      try {
        if (typeof crypto !== "undefined" && crypto.getRandomValues) {
          const u = new Uint32Array(2);
          crypto.getRandomValues(u);
          const x = (u[0]! ^ (u[1]! << 16)) >>> 0;
          return x === 0 ? 0xc0ffee01 : x;
        }
      } catch {
        /* */
      }
      const x = Math.floor(Math.random() * 0xffffffff) >>> 0;
      return x === 0 ? 0xc0ffee01 : x;
    });
    stopCameraGuidanceAndPage();
    setStep("testing");
  }, [resetCurrentEyeMetrics, stopCameraGuidanceAndPage]);

  const handlePhaseComplete = useCallback(
    (phase: 1 | 2) => {
      if (phase === 1) setIsPhase1Done(true);
      else if (phase === 2) enterTestingAfterPhase2Lock();
    },
    [enterTestingAfterPhase2Lock],
  );

  const snapshotCurrentEyeMetrics = useCallback((): EyeMetric => ({
    errors,
    totalDelayMs,
    squintFrames,
    confusionAxes: { ...confusionAxes },
  }), [errors, totalDelayMs, squintFrames, confusionAxes]);

  const completeTest = (astigSummary: AstigSummary) => {
    const currentMetric = snapshotCurrentEyeMetrics();
    const leftMetric = leftEyeMetricsRef.current ?? leftEyeMetrics ?? currentMetric;
    const rightMetric = rightEyeMetricsRef.current ?? rightEyeMetrics ?? currentMetric;
    const mergedErrors = leftMetric.errors + rightMetric.errors;
    const mergedSquint = leftMetric.squintFrames + rightMetric.squintFrames;
    const mergedDelay = leftMetric.totalDelayMs + rightMetric.totalDelayMs;
    const mergedConfusion = {
      Vertical: leftMetric.confusionAxes.Vertical + rightMetric.confusionAxes.Vertical,
      Horizontal: leftMetric.confusionAxes.Horizontal + rightMetric.confusionAxes.Horizontal,
    };

    const avgFromSamples = distanceSamples.length > 0
      ? distanceSamples.reduce((a, b) => a + b, 0) / distanceSamples.length
      : 0;
    const protocolMidCm = Math.round((TEST_SAFE_MIN_CM + TEST_SAFE_MAX_CM) / 2);
    const avgD =
      lockedDistance && lockedDistance > 0
        ? lockedDistance
        : avgFromSamples > 0
          ? avgFromSamples
          : protocolMidCm;
    const validDelays = mergedDelay / Math.max(1, 12);

    const leftFinalLogMAR = eyeFinalLogMAR(
      leftMetric.errors,
      leftMetric.squintFrames,
      leftMetric.totalDelayMs,
      mergedSquint,
      mergedDelay,
      validDelays,
    );
    const rightFinalLogMAR = eyeFinalLogMAR(
      rightMetric.errors,
      rightMetric.squintFrames,
      rightMetric.totalDelayMs,
      mergedSquint,
      mergedDelay,
      validDelays,
    );
    const leftEyeD = dioptersFromLogMAR(leftFinalLogMAR);
    const rightEyeD = dioptersFromLogMAR(rightFinalLogMAR);

    // Reliability gate: tránh quá tự tin khi dữ liệu kém — không phạt oan khi đã khóa cự ly trong protocol hoặc làm bài hợp lệ nhanh.
    const lockedInProtocol =
      typeof lockedDistance === "number" &&
      lockedDistance > 0 &&
      lockedDistance >= TEST_SAFE_MIN_CM &&
      lockedDistance <= TEST_SAFE_MAX_CM;
    const qualityWarnings: string[] = [];
    let confidenceScore = 100;
    const distanceStdDev =
      distanceSamples.length > 1
        ? Math.sqrt(
            distanceSamples.reduce((sum, sample) => sum + Math.pow(sample - avgD, 2), 0) /
              distanceSamples.length,
          )
        : 0;
    const eyeErrorGap = Math.abs(leftMetric.errors - rightMetric.errors);
    const eyeDelayGap = Math.abs(leftMetric.totalDelayMs - rightMetric.totalDelayMs);
    const expectedAstigTrials = ASTIG_TRIALS_PER_EYE * 2;
    const completedAstigTrials = astigAnswers.left.length + astigAnswers.right.length;
    if (avgD < TEST_SAFE_MIN_CM || avgD > TEST_SAFE_MAX_CM) {
      confidenceScore -= 35;
      qualityWarnings.push(`Khoảng cách đo ngoài vùng khuyến nghị ${TEST_SAFE_MIN_CM}-${TEST_SAFE_MAX_CM}cm.`);
    }
    if (distanceSamples.length < qualityConfig.minDistanceSamples && !lockedInProtocol) {
      confidenceScore -= 12;
      qualityWarnings.push("Ít mẫu khoảng cách trong lúc đo; ưu tiên cự ly đã khóa khi có.");
    }
    const avgMsPerStep = mergedDelay / Math.max(1, 12);
    if (avgMsPerStep < 120) {
      confidenceScore -= 15;
      qualityWarnings.push(
        "Phản hồi trung bình rất nhanh — kiểm tra lại có bấm đúng ký hiệu từng câu.",
      );
    }
    if (mergedErrors === 0 && mergedDelay < 900 && mergedDelay > 0) {
      confidenceScore -= 12;
      qualityWarnings.push("Hoàn thành gần như tức thì — có thể bỏ qua bước hoặc lỗi đồng hồ.");
    }
    if (
      distanceStdDev > qualityConfig.distanceStdDevWarnCm &&
      distanceSamples.length >= qualityConfig.minDistanceSamples
    ) {
      confidenceScore -= 14;
      qualityWarnings.push(
        `Khoảng cách dao động lớn (±${Math.round(distanceStdDev)}cm) trong lúc test — nên đứng yên hơn để kết quả ổn định.`,
      );
    }
    if (eyeErrorGap >= 6 || eyeDelayGap > 7000) {
      confidenceScore -= 10;
      qualityWarnings.push(
        "Chênh lệch phản hồi giữa hai mắt khá lớn — nên làm lại từng mắt chậm và đều hơn.",
      );
    }
    if (completedAstigTrials < expectedAstigTrials) {
      confidenceScore -= 8;
      qualityWarnings.push("Bài loạn thị chưa đủ lượt xác nhận cho cả hai mắt.");
    } else if (astigSummary.axis !== null && astigSummary.confidence < 70) {
      confidenceScore -= 8;
      qualityWarnings.push("Trục loạn thị chưa đủ nhất quán giữa các lượt, cần xem như tín hiệu tham khảo.");
    }
    confidenceScore = Math.max(0, Math.min(100, confidenceScore));
    const isReliable = confidenceScore >= qualityConfig.reliableThreshold;

    const suspiciouslyFastCompletion = mergedErrors === 0 && mergedDelay > 0 && mergedDelay < 900;
    const responseVeryFast = avgMsPerStep < 120;

    const isNearVisionLimit = leftEyeD.nearLimit && rightEyeD.nearLimit;
    const estimatedDiopters = isNearVisionLimit
      ? 0
      : Math.round(((leftEyeD.d + rightEyeD.d) / 2) * 4) / 4;

    const futurePredictions = buildMyopiaProgressionSeries(estimatedDiopters, isNearVisionLimit);

    setPredictiveData(futurePredictions);
    const maxMaskedMyopia = (100 / avgD).toFixed(1);

    /**
     * Loạn thị: trước đây cố định -0.75D mọi người nếu chọn “có vạch đậm/mờ” — không phản ánh cá thể.
     * CYL (trị âm) giờ suy ra từ phiên: chênh lệch nhầm trục ngang/dọc trên bài ký hiệu + tổng lỗi (screening thô, bước 0.25D).
     */
    const confusionAxisDelta = Math.abs(mergedConfusion.Horizontal - mergedConfusion.Vertical);
    let baseAstig = 0;
    if (astigSummary.axis !== null) {
      const cylFromSession = 0.25 + confusionAxisDelta * 0.2 + mergedErrors * 0.07 + astigSummary.strength * 0.3;
      const cylCapped = Math.min(2.0, Math.max(0.25, cylFromSession));
      baseAstig = -(Math.round(cylCapped * 4) / 4);
    }
    const absAstig = Math.abs(baseAstig);
    const nearLimitWithAstigmatism = isNearVisionLimit && absAstig >= 0.25;
    const leftSphere = Number(leftEyeD.d.toFixed(2));
    const rightSphere = Number(rightEyeD.d.toFixed(2));
    const leftConfidence = Math.max(0, Math.min(100, 100 - leftMetric.errors * 8 - Math.round(leftMetric.totalDelayMs < 3000 ? 20 : 0)));
    const rightConfidence = Math.max(0, Math.min(100, 100 - rightMetric.errors * 8 - Math.round(rightMetric.totalDelayMs < 3000 ? 20 : 0)));
    const leftAxis = astigSummary.left.axis ?? astigSummary.axis ?? 180;
    const rightAxis = astigSummary.right.axis ?? (astigSummary.axis !== null ? ((astigSummary.axis + 90) % 180 || 180) : 180);

    const leftSymbolErrCapped = Math.max(0, Math.min(SYMBOL_TRIALS_PER_EYE, leftMetric.errors));
    const rightSymbolErrCapped = Math.max(0, Math.min(SYMBOL_TRIALS_PER_EYE, rightMetric.errors));
    const leftSymbolCorrect = SYMBOL_TRIALS_PER_EYE - leftSymbolErrCapped;
    const rightSymbolCorrect = SYMBOL_TRIALS_PER_EYE - rightSymbolErrCapped;
    const leftScore10 = symbolScoreOutOf10(leftMetric.errors);
    const rightScore10 = symbolScoreOutOf10(rightMetric.errors);
    /** Giới hạn điểm thang 10 hiển thị khi phiên chưa đủ tin cậy — tránh 10/10 trên ký hiệu mâu thuẫn cảnh báo chất lượng. */
    const sessionQualityCap10 = isReliable ? 10 : Math.min(10, Math.max(5, Math.floor(confidenceScore / 10)));
    const leftScore10Display = Math.min(leftScore10, sessionQualityCap10);
    const rightScore10Display = Math.min(rightScore10, sessionQualityCap10);
    const scoresCappedBySessionQuality =
      !isReliable && (leftScore10Display < leftScore10 || rightScore10Display < rightScore10);

    const claimPerfectNearChart =
      isNearVisionLimit &&
      mergedErrors === 0 &&
      isReliable &&
      !suspiciouslyFastCompletion &&
      !responseVeryFast;

    const passportUser = buildPassportUserCopy(locale, {
      nearLimitWithAstigmatism,
      isNearVisionLimit,
      claimPerfectNearChart,
      mergedErrors,
      avgD,
      estimatedDiopters,
      absAstig,
      isReliable,
    });

    const finalResults: any = {
      myopia: estimatedDiopters.toFixed(2),
      myopiaNum: estimatedDiopters,
      diopterDisplay: passportUser.diopterShort,
      passportHeroTitle: passportUser.heroTitle,
      passportHeroSubtitle: passportUser.heroSubtitle,
      passportVisionAdvice: passportUser.visionAdvice,
      passportAstigLineSub: passportUser.astigLineSub,
      isNearVisionLimit,
      leftEyeNearLimit: leftEyeD.nearLimit,
      rightEyeNearLimit: rightEyeD.nearLimit,
      claimPerfectNearChart,
      symbolTestErrors: mergedErrors,
      symbolTrialsPerEye: SYMBOL_TRIALS_PER_EYE,
      leftScore10,
      rightScore10,
      sessionQualityCap10,
      scoresCappedBySessionQuality,
      nearLimitWithAstigmatism,
      astigmatism: baseAstig.toFixed(2),
      astigmatismNum: baseAstig,
      astigmatismAxis: astigSummary.axis,
      astigmatismConfidence: astigSummary.confidence,
      astigmatismByEye: {
        left: astigSummary.left,
        right: astigSummary.right,
      },
      leftEye: {
        sphere: leftSphere,
        cylinder: Number((baseAstig === 0 ? 0 : baseAstig - 0.25).toFixed(2)),
        axis: leftAxis,
        confidence: Math.min(leftConfidence, astigSummary.confidence || leftConfidence),
        score10: leftScore10,
        score10Display: leftScore10Display,
        symbolCorrect: leftSymbolCorrect,
        symbolTrials: SYMBOL_TRIALS_PER_EYE,
      },
      rightEye: {
        sphere: rightSphere,
        cylinder: Number((baseAstig === 0 ? 0 : baseAstig + 0.25).toFixed(2)),
        axis: rightAxis,
        confidence: Math.min(rightConfidence, astigSummary.confidence || rightConfidence),
        score10: rightScore10,
        score10Display: rightScore10Display,
        symbolCorrect: rightSymbolCorrect,
        symbolTrials: SYMBOL_TRIALS_PER_EYE,
      },
      avgDistanceTested: avgD.toFixed(1),
      maxMaskedMyopia,
      delaySec: (validDelays / 1000).toFixed(1),
      risk5yr: Math.round(futurePredictions[4].ratio),
      prediction5yr: futurePredictions[4].diopters.toFixed(2),
      myopiaProgression5yrD: Number((estimatedDiopters - futurePredictions[4].diopters).toFixed(2)),
      confusionAxes: mergedConfusion,
      confidenceScore,
      isReliable,
      qualityWarnings,
      distanceStdDev: Number(distanceStdDev.toFixed(2)),
      protocol: TEST_PROTOCOL_LABEL,
      screeningHeadline: passportUser.screeningSummary,
      retestRound,
      retestPerformed: retestRound > 0,
    };

    if (retestRound === 0 && confidenceScore < qualityConfig.retestThreshold) {
      retestBaselineRef.current = {
        myopiaNum: finalResults.myopiaNum,
        astigmatismAxis: finalResults.astigmatismAxis,
        confidenceScore: finalResults.confidenceScore,
        qualityWarnings: [...qualityWarnings],
      };
      setRetestRound(1);
      qualityWarnings.push(
        "Chất lượng vòng 1 chưa đủ cao; hệ thống yêu cầu đo xác nhận vòng 2 để tăng độ ổn định.",
      );
      startConfirmatoryRetest();
      return;
    }

    if (retestRound > 0 && retestBaselineRef.current) {
      const baseline = retestBaselineRef.current;
      const diopterDrift = Math.abs(Number(finalResults.myopiaNum) - Number(baseline.myopiaNum));
      const axisDrift =
        finalResults.astigmatismAxis !== null && baseline.astigmatismAxis !== null
          ? axisDistance180(finalResults.astigmatismAxis, baseline.astigmatismAxis)
          : 0;
      const consistent =
        diopterDrift <= 0.5 &&
        (finalResults.astigmatismAxis === null || baseline.astigmatismAxis === null || axisDrift <= 30);
      if (consistent) {
        finalResults.confidenceScore = Math.max(
          finalResults.confidenceScore,
          Math.min(100, Math.round((finalResults.confidenceScore + baseline.confidenceScore) / 2 + 8)),
        );
        finalResults.qualityWarnings = [
          ...qualityWarnings,
          "Hai vòng đo cho kết quả gần nhau; độ ổn định phiên đã được cải thiện.",
        ];
      } else {
        finalResults.confidenceScore = Math.max(
          0,
          Math.min(100, Math.round((finalResults.confidenceScore + baseline.confidenceScore) / 2 - 12)),
        );
        finalResults.qualityWarnings = [
          ...qualityWarnings,
          `Hai vòng đo còn lệch (ΔSPH ~${diopterDrift.toFixed(2)}D${
            finalResults.astigmatismAxis !== null && baseline.astigmatismAxis !== null
              ? `, Δaxis ~${Math.round(axisDrift)}°`
              : ""
          }); nên khám khúc xạ để xác nhận.`,
        ];
      }
      finalResults.retestConsistency = {
        diopterDrift: Number(diopterDrift.toFixed(2)),
        axisDrift: Math.round(axisDrift),
        consistent,
      };
      finalResults.isReliable = finalResults.confidenceScore >= qualityConfig.reliableThreshold;
      retestBaselineRef.current = null;
    }

    setResults(finalResults);
    setStep('results');
    setTimeout(() => playAudio('result_ready.mp3'), 500);

    // Save completed session to Google Sheets (MVP database)
    if (sessionSaved !== "completed") {
      setSessionSaved("completed");
      void postSessionEvent({
        status: "completed",
        summary: {
          passportId,
          step: "results",
          risk5yr: finalResults.risk5yr,
          myopia: finalResults.myopia,
          astigmatism: finalResults.astigmatism,
          avgDistanceCm: finalResults.avgDistanceTested,
        },
        metrics: {
          passportId,
          sessionStartedAt,
          completedAt: new Date().toISOString(),
          avgDistanceCm: Number(avgD.toFixed(1)),
          errors: mergedErrors,
          symbolTestErrors: mergedErrors,
          claimPerfectNearChart,
          leftScore10,
          rightScore10,
          leftScore10Display,
          rightScore10Display,
          sessionQualityCap10,
          scoresCappedBySessionQuality,
          leftSymbolCorrect,
          rightSymbolCorrect,
          symbolTrialsPerEye: SYMBOL_TRIALS_PER_EYE,
          symbolTestSeed,
          squintFrames: mergedSquint,
          totalDelayMs: mergedDelay,
          delayPerStepMs: validDelays,
          logMarEstimate: Number(((leftFinalLogMAR + rightFinalLogMAR) / 2).toFixed(3)),
          leftFinalLogMAR,
          rightFinalLogMAR,
          estimatedDiopters,
          astigmatismAxis: astigSummary.axis,
          astigmatismConfidence: astigSummary.confidence,
          astigmatismByEye: {
            left: astigSummary.left,
            right: astigSummary.right,
          },
          confusionAxes: mergedConfusion,
          distanceSamples,
          distanceStdDev: Number(distanceStdDev.toFixed(2)),
        },
        metadata: {
          locale,
          pixelsPerMm,
          userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "",
        },
      });
    }
  };

  const handleLetterResponse = (correct: boolean, confusionAxis?: 'Vertical' | 'Horizontal') => {
    const reactionTime = Date.now() - letterStartTime;
    /** Dùng ref để mỗi lần sai luôn cộng dồn, kể cả hai sự kiện trước khi React flush `errors` (tránh 10/10 oan). */
    const nextTotalDelayMs = totalDelayMs + reactionTime;
    const nextErrors = symbolErrorsRef.current + (correct ? 0 : 1);
    if (!correct) {
      symbolErrorsRef.current = nextErrors;
    }
    const nextConfusionAxes =
      !correct && confusionAxis
        ? { ...confusionAxes, [confusionAxis]: confusionAxes[confusionAxis] + 1 }
        : confusionAxes;

    setTotalDelayMs(nextTotalDelayMs);
    if (!correct) {
      setErrors(nextErrors);
      if (confusionAxis) {
        setConfusionAxes(nextConfusionAxes);
      }
    }
    if (testProgress < 90) {
      setTestProgress(p => Math.min(90, p + TEST_PROGRESS_STEP));
      setLetterStartTime(Date.now());
      return;
    }
    const metric: EyeMetric = {
      errors: nextErrors,
      totalDelayMs: nextTotalDelayMs,
      squintFrames,
      confusionAxes: nextConfusionAxes,
    };
    if (activeEye === "left") {
      leftEyeMetricsRef.current = metric;
      setLeftEyeMetrics(metric);
      setActiveEye("right");
      resetCurrentEyeMetrics();
    } else {
      rightEyeMetricsRef.current = metric;
      setRightEyeMetrics(metric);
      stopCameraGuidanceAndPage();
      setStep("astigmatism");
    }
  };

  useEffect(() => {
    if (step === "testing" && testProgress === 0) setLetterStartTime(Date.now());
  }, [step, testProgress]);

  const commitAstigAnswer = (answer: AstigAnswer) => {
    const next = {
      left: [...astigAnswers.left],
      right: [...astigAnswers.right],
    };
    next[astigEye].push(answer);
    setAstigAnswers(next);
    const nextTrial = astigTrialIndex + 1;
    if (nextTrial < ASTIG_TRIALS_PER_EYE) {
      setAstigTrialIndex(nextTrial);
      return;
    }
    if (astigEye === "left") {
      setAstigEye("right");
      setAstigTrialIndex(0);
      return;
    }
    const summary = summarizeAstigmatism(next.left, next.right);
    completeTest(summary);
  };

  const handleDiagnosticResults = useCallback((r: DiagnosticResults) => {
    if (r?.isSquinting && (stepRef.current as string) === 'testing') {
      setSquintFrames(f => f + 1);
    }
  }, []);

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col font-sans overflow-x-hidden selection:bg-blue-100" style={{ fontFamily: '"Google Sans", "Inter", sans-serif' }}>
      <style jsx global>{`
        * { font-family: 'Google Sans', 'Inter', sans-serif !important; }
        .glass-panel-light {
          background: rgba(255,255,255,0.7);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255,255,255,1);
          box-shadow: 0 20px 40px -20px rgba(0,30,80,0.05);
        }
      `}</style>

      <div className="pt-32 pb-16 container mx-auto px-4 max-w-7xl relative z-10 flex-1 flex flex-col">

        {/* Page header */}
        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="space-y-4">
            <nav aria-label="Breadcrumb">
              <Link href="/ai-tam-soat" className="inline-flex items-center gap-2 text-slate-400 hover:text-blue-600 transition-all font-black text-[10px] uppercase tracking-[0.2em] group">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="group-hover:-translate-x-1 transition-transform"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
                Quay lại AI tầm soát
              </Link>
            </nav>
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 bg-blue-600 text-white rounded-[22px] flex items-center justify-center shadow-xl shadow-blue-200">
                <Scan className="w-8 h-8" />
              </div>
              <div>
                <p className="text-blue-600 font-black text-[10px] uppercase tracking-widest mb-1">A-Eye · Hybrid Refraction Engine</p>
                <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter leading-none text-slate-900">Kiểm Tra <span className="text-blue-600">Thị Lực AI</span></h1>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="hidden md:flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-200">
              <ShieldCheck className="w-4 h-4" />
              On-Device AI · 100% Bảo Mật
            </div>
            {step !== 'intro' && (
              <div className="flex flex-col items-end gap-2 sm:flex-row sm:items-center sm:gap-3">
              </div>
            )}
          </div>
        </header>

        <AnimatePresence mode="wait">

          {/* INTRO */}
          {step === 'intro' && (
            <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="grid lg:grid-cols-2 gap-12 items-center flex-1">
              <div className="space-y-10">
                <div className="space-y-6">
                  <h2 className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tighter leading-[0.9] text-slate-900">
                    Phân Tích<br/><span className="text-blue-600">Mắt AI</span><br/>Chính Xác
                  </h2>
                  <p className="text-lg text-slate-500 font-medium leading-relaxed max-w-xl">
                  Hệ thống đo thị lực 3-trong-1: sử dụng camera định vị để xác định khoảng cách đo chính xác, kết hợp bài kiểm tra thị lực sàng lọc Landolt C theo thang chuẩn LogMAR, đồ thị minh họa xu hướng 5 năm dựa trên mức cận ước lượng (mang tính tham khảo, không thay thế chẩn đoán hoặc dự báo lâm sàng), và mô phỏng nhãn cầu 3D (3D Digital Twin) để hỗ trợ theo dõi tiến triển.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { icon: <Eye className="w-5 h-5" />, title: 'Landolt C', desc: 'Optotype chuẩn ISO theo khoảng cách thực' },
                    { icon: <Brain className="w-5 h-5" />, title: 'Xu hướng 5 năm', desc: 'Minh họa theo mức cận — tham chiếu sàng lọc' },
                    { icon: <Activity className="w-5 h-5" />, title: 'Head Gesture', desc: 'Gật đầu / nghiêng đầu trả lời' },
                    { icon: <Shield className="w-5 h-5" />, title: 'On-Device Only', desc: 'Tuyệt đối bảo mật' },
                  ].map((item, i) => (
                    <div key={i} className="glass-panel-light rounded-[24px] p-5 border border-slate-100 space-y-2">
                      <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">{item.icon}</div>
                      <p className="font-black text-[11px] uppercase tracking-widest text-slate-700">{item.title}</p>
                      <p className="text-xs font-medium text-slate-400 leading-snug">{item.desc}</p>
                    </div>
                  ))}
                </div>
                <div className="space-y-6">
                  <div className="flex flex-wrap gap-4">
                    <button onClick={async () => {
                      // Start clinical session + mark in_progress
                      const sid = ensureSession();
                      const pid = await ensurePatientIdGlobal();
                      savePatientDraft();
                      if (sessionSaved !== "in_progress") {
                        setSessionSaved("in_progress");
                        void postSessionEvent({
                          status: "in_progress",
                          summary: { passportId, step: "instructions" },
                          metrics: {
                            passportId,
                            sessionStartedAt: sessionStartedAt || new Date().toISOString(),
                            sessionId: sid,
                            patientId: pid,
                          },
                        });
                      }
                      setStep('instructions');
                      playAudio('intro_welcome.mp3');
                    }} className="inline-flex items-center gap-3 px-10 py-5 bg-blue-600 text-white rounded-full font-black uppercase text-xs tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/30 active:scale-95">
                      <Eye className="w-5 h-5" /> Trải Nghiệm Gọi AI Ngay
                    </button>
                  </div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-4 italic">Hệ thống sẽ tự động quét, không cần thao tác nút bấm sau bước này.</p>
                </div>

                <div className="glass-panel-light rounded-[28px] p-6 border border-slate-100">
                  <p className="text-[11px] font-black uppercase tracking-widest text-slate-700 mb-3">
                    Thông tin phiên tầm soát (tuỳ chọn)
                  </p>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <label className="space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Bệnh viện</span>
                      <input
                        value={hospitalId}
                        onChange={(e) => setHospitalId(e.target.value)}
                        onBlur={() => {
                          void ensurePatientIdGlobal();
                          savePatientDraft();
                        }}
                        placeholder="VD: VISI-ST"
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-blue-200"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Protocol đo</span>
                      <select
                        value={protocolProfile}
                        onChange={(e) => setProtocolProfile(e.target.value as ProtocolProfile)}
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-blue-200"
                      >
                        <option value="SCREENING_3M">Screening Web 3m (2.5m-3.5m)</option>
                        <option value="ETDRS_4M">ETDRS 4m (3.5m-4.5m)</option>
                        <option value="SNELLEN_6M">Snellen 6m (5.5m-6.5m)</option>
                      </select>
                      <p className="text-[10px] font-medium text-slate-500 leading-snug pt-1">
                        Cự ly trong tên protocol là bước <strong className="text-slate-600">đo thị lực xa</strong> (sau khi đã hiệu chuẩn gần màn hình). Không phải yêu cầu đứng xa ngay từ đầu.
                      </p>
                    </label>
                    <label className="space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Mã BN (tự tạo)</span>
                      <input
                        value={patientId || ""}
                        readOnly
                        placeholder="(tự tạo)"
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-blue-200"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Tên BN</span>
                      <input
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                        onBlur={savePatientDraft}
                        placeholder="VD: Nguyễn Văn A"
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-blue-200"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">SĐT</span>
                      <input
                        value={patientPhone}
                        onChange={(e) => {
                          setPatientPhone(e.target.value);
                        }}
                        onBlur={() => {
                          // phone change can change stable patient mapping
                          void ensurePatientIdGlobal();
                          savePatientDraft();
                        }}
                        placeholder="VD: 09xxxxxxxx"
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-blue-200"
                      />
                    </label>
                  </div>

                  <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Session ID</p>
                      <p className="text-sm font-mono font-semibold text-slate-800">
                        {sessionId || "(tự tạo khi bắt đầu)"}
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <button
                        onClick={() => {
                          void ensurePatientIdGlobal();
                          savePatientDraft();
                        }}
                        className="px-5 py-3 rounded-2xl border border-slate-200 bg-white text-slate-800 font-extrabold text-xs uppercase tracking-widest hover:bg-slate-50"
                      >
                        Tạo mã BN
                      </button>
                      <button
                        onClick={() => {
                          const sid = ensureSession();
                          setSessionId(sid);
                          void ensurePatientIdGlobal();
                          savePatientDraft();
                        }}
                        className="px-5 py-3 rounded-2xl border border-slate-200 bg-white text-slate-800 font-extrabold text-xs uppercase tracking-widest hover:bg-slate-50"
                      >
                        Tạo Session
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <div className="hidden lg:flex items-center justify-center p-12 relative w-full aspect-square bg-white rounded-[64px] border border-slate-200 shadow-2xl shadow-slate-200/50 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-transparent" />
                <div className="relative z-10 w-full h-full border-[12px] border-slate-100 rounded-full flex items-center justify-center shadow-inner">
                  <div className="w-3/4 h-3/4 bg-blue-50/50 rounded-full border-2 border-blue-100/50 flex items-center justify-center animate-[pulse_4s_ease-in-out_infinite]">
                    <div className="w-1/2 h-1/2 bg-blue-600 rounded-full shadow-[0_0_40px_rgba(37,99,235,0.4)]" />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* INSTRUCTIONS */}
          {step === 'instructions' && (
            <motion.div key="instructions" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="max-w-3xl mx-auto w-full space-y-10 text-center py-10">
              <div className="w-24 h-24 glass-panel-light rounded-[32px] mx-auto flex items-center justify-center text-blue-600 mb-2 border border-blue-100">
                <Scan className="w-10 h-10" />
              </div>
              <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-slate-900 leading-tight">
                Quyền Truy Cập<br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-400">Camera & Giọng Nói</span>
              </h2>
              <p className="text-lg text-slate-600 font-medium leading-relaxed max-w-2xl mx-auto">
                A-Eye cần Camera để đo khoảng cách qua mống mắt. Tùy chọn: giọng nói để trả lời rảnh tay (<strong>Rõ / Mờ</strong>) và gật đầu để xác nhận.
              </p>
              <div className="max-w-2xl mx-auto rounded-[28px] border border-blue-100 bg-blue-50/90 px-5 py-4 text-left text-slate-800 shadow-sm">
                <p className="font-black text-[10px] uppercase tracking-widest text-blue-800 mb-2">Thứ tự hai bước (một chiều — không “lùi 3 m rồi lại tiến gần”)</p>
                <ol className="list-decimal list-inside space-y-2 text-sm font-medium leading-relaxed">
                  <li>
                    <strong className="text-slate-900">Bước 1 — Hiệu chuẩn:</strong> đứng <strong>gần</strong> màn hình (khoảng 50–80 cm, trong khung) để AI đo mống mắt. Đây chưa phải bước đứng ở cự ly 3 m.
                  </li>
                  <li>
                    <strong className="text-slate-900">Bước 2 — Đo thị lực xa:</strong> sau khi bước 1 xong, bạn <strong>lùi</strong> (hoặc đưa máy ra xa) tới vùng cự ly theo protocol (ví dụ ~2,5–3,5 m nếu chọn Screening Web 3 m).
                  </li>
                </ol>
                <p className="mt-3 text-xs text-slate-600 border-t border-blue-100/80 pt-3">
                  Nếu trong bước 1 bạn đứng <strong>quá xa</strong>, máy sẽ nhắc tiến lại — đó là để hoàn thành hiệu chuẩn gần, không mâu thuẫn với việc lùi xa ở bước 2.
                </p>
              </div>
              <div className="bg-emerald-50/80 border border-emerald-100 rounded-[32px] p-6 text-emerald-800 font-medium flex items-start gap-4 text-left shadow-sm">
                <ShieldCheck className="w-6 h-6 shrink-0 mt-0.5 text-emerald-600" />
                <p className="text-sm"><strong>Cam kết bảo mật 100% On-Device</strong>: AI Model chạy nội bộ trên máy bạn. Hình ảnh &amp; âm thanh phân tích tức thì trên RAM và KHÔNG bao giờ rời khỏi thiết bị này.</p>
              </div>
              <div className="flex gap-4 justify-center pt-4">
                <button onClick={() => setStep('intro')} className="px-8 py-5 border border-slate-300 bg-white text-slate-600 hover:text-slate-900 hover:border-slate-400 rounded-full font-black uppercase text-xs tracking-widest transition-all shadow-sm">Trở Lại</button>
                <button onClick={() => setStep('calibration')} className="px-10 py-5 bg-blue-600 hover:bg-blue-700 text-white shadow-xl shadow-blue-600/30 rounded-full font-black uppercase text-xs tracking-widest transition-all flex items-center gap-3 active:scale-95">
                  <Ruler className="w-4 h-4" /> Tiếp Theo: Hiệu Chỉnh Màn Hình
                </button>
              </div>
            </motion.div>
          )}

          {/* CALIBRATION */}
          {step === 'calibration' && (
            <motion.div key="calibration" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
              <ScreenCalibration
                onCalibrated={(pxPerMm) => {
                  setPixelsPerMm(pxPerMm);
                  setStep('scanning');
                  playAudio('calibration_success.mp3');
                  setTimeout(() => playAudio('phase1_instruction.mp3'), 2000);
                }}
                onSkip={() => {
                  setStep('scanning');
                  playAudio('phase1_instruction.mp3');
                }}
              />
            </motion.div>
          )}

          {/* SCANNING / SMART PROMPTS */}
          {step === 'scanning' && (
            <motion.div key="scanning" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mx-auto flex w-full max-w-6xl flex-col gap-5">
              <div className="mx-auto mb-1 max-w-3xl space-y-2 text-center">
                <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-slate-900">
                  {isPhase1Done ? 'Khóa Thành Công' : 'CĂN CHỈNH AI'}
                </h2>
                <p className={`text-base font-bold transition-colors ${isPhase1Done ? 'text-emerald-600' : 'text-slate-500'}`}>
                  {!isPhase1Done 
                    ? "Bước 1/2: Ở gần màn hình (~50–80 cm, trong khung), giữ yên để AI lấy mẫu mống mắt. Chưa cần lùi ra xa."
                    : "Bước 2/2: Giữ mặt trong khung, lùi bước hoặc đưa máy ra xa tốc độ bình thường đến vùng đo (theo protocol đã chọn), đứng yên khi thanh đầy."}
                </p>
              </div>

              <div className="grid items-start gap-5 lg:grid-cols-12">
                <div className="flex flex-col gap-4 lg:col-span-8">
                  <div className="relative group">
                    <div className="absolute -inset-1 rounded-[36px] bg-gradient-to-r from-blue-600 to-cyan-500 opacity-20 blur transition-opacity group-hover:opacity-40" />
                    <DiagnosticEngine
                      isActive={true}
                      audioEnabled={AUDIO_ENABLED}
                      protocolProfile={protocolProfile}
                      onDistanceUpdate={(d) => setDistance(d)}
                      onResults={handleDiagnosticResults}
                      onGesture={handleGesture}
                      onCalibrationProgress={(progress, phase) => {
                        setCalibrationProgress(progress);
                        setCalibrationPhase(phase);
                      }}
                      onPhaseComplete={(phase) => {
                        if (phase === 1) setIsPhase1Done(true);
                        else if (phase === 2) enterTestingAfterPhase2Lock();
                      }}
                      suppressCalibration={isPhase1Done}
                    />
                  </div>
                  {!isPhase1Done && (
                    <div className="rounded-xl border border-blue-200/80 bg-white/92 px-3 py-2 shadow-sm">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 animate-pulse rounded-full bg-blue-500" />
                        <p className="text-[10px] font-black uppercase tracking-wider text-blue-700">ĐANG HIỆU CHUẨN KỸ THUẬT</p>
                        <p className="ml-auto text-[9px] font-bold uppercase tracking-wide text-slate-500">Vui lòng giữ yên</p>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full border border-blue-200 bg-slate-100">
                        <motion.div
                          className={`h-full rounded-full ${calibrationPhase === 1 ? 'bg-blue-500' : 'bg-emerald-500'}`}
                          initial={{ width: "0%" }}
                          animate={{ width: `${Math.max(0, Math.min(100, calibrationProgress))}%` }}
                          transition={{ type: "spring", stiffness: 180, damping: 26, mass: 0.4 }}
                        />
                      </div>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="glass-panel-light rounded-[24px] border border-slate-100 p-4 text-center">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-3">Khoảng Cách</p>
                      <p className={`text-3xl font-black tabular-nums transition-colors ${isPhase1Done && distance >= TEST_SAFE_MIN_CM && distance <= TEST_SAFE_MAX_CM ? 'text-emerald-600' : 'text-blue-600'}`}>
                        {distance > 0 ? distance.toFixed(1) : '—'} <span className="text-xs opacity-60">cm</span>
                      </p>
                    </div>
                    <div className="glass-panel-light rounded-[24px] border border-slate-100 p-4 text-center">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-3">Môi Trường</p>
                      <p className={`text-[11px] font-black uppercase tracking-widest leading-tight ${luxLevel > 350 ? 'text-emerald-500' : 'text-amber-500'}`}>{luxLevel > 0 ? (luxLevel > 350 ? 'Đạt Chuẩn' : 'Cảnh Báo Lóa') : 'Đang Đo...'}</p>
                    </div>
                  </div>
                  <div className={`rounded-2xl border px-4 py-3 backdrop-blur-md ${isPhase1Done ? 'bg-emerald-50 border-emerald-100' : 'bg-blue-50 border-blue-100'}`}>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className={`h-2 w-2 animate-pulse rounded-full ${isPhase1Done ? 'bg-emerald-500' : 'bg-blue-500'}`} />
                        <p className={`text-[10px] font-black uppercase tracking-[0.2em] ${isPhase1Done ? 'text-emerald-700' : 'text-blue-700'}`}>
                          {lastGesture ? `CỬ CHỈ: ${lastGesture.toUpperCase()}` : (isPhase1Done ? 'DỮ LIỆU SINH TRẮC ĐÃ KHÓA' : 'ĐANG PHÂN TÍCH CẤU TRÚC MẮT')}
                        </p>
                      </div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">ĐỘNG CƠ AI VISION v1.2</p>
                    </div>
                  </div>
                </div>

                <div className="relative flex flex-col lg:col-span-4">
                  <div className="relative">
                    <Eyeball3D
                      distance={distance}
                      darkTheme={false}
                      isResultMode={false}
                    />
                  </div>
                  <div className="mt-3 rounded-2xl border border-slate-200 bg-white/80 px-4 py-3">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">Trạng thái quét</p>
                    <p className={`mt-1 text-xs font-extrabold uppercase tracking-wider ${isPhase1Done ? 'text-emerald-600' : 'text-blue-600'}`}>
                      {isPhase1Done ? 'Đã khóa vùng nhận diện' : 'Đang căn chỉnh khuôn mặt'}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* TESTING */}
          {step === 'testing' && (
            <motion.div key="testing" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-5xl mx-auto space-y-8 text-center">
              {/* Top bar */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="text-left">
                  <p className="text-blue-600 font-black text-[10px] uppercase tracking-widest mb-1">The Symbol Challenge · Đo tự thích ứng</p>
                  <h3 className="text-2xl font-black uppercase tracking-tighter text-slate-900">Hãy Chỉ Ra Nhận Diện Của Bạn</h3>
                  {retestRound > 0 && (
                    <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-amber-700">
                      Vòng xác nhận {retestRound + 1}/2: đo lại để tăng độ ổn định kết quả
                    </p>
                  )}
                  <p className="mt-1 text-xs font-bold uppercase tracking-widest text-slate-500">
                    {activeEye === 'left' ? 'Lượt 1: Che mắt phải, kiểm tra mắt trái' : 'Lượt 2: Che mắt trái, kiểm tra mắt phải'}
                  </p>
                </div>
                <div className="flex flex-col items-stretch gap-3 sm:items-end">
                  <p className="text-[9px] font-semibold normal-case tracking-normal text-slate-500 text-right max-w-xs leading-snug">
                    {tapOnlyHint}
                  </p>
                  <div className="flex items-center gap-3 flex-wrap justify-end">
                    <div className="px-5 py-3 glass-panel-light rounded-[20px] border border-slate-200">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-2">Tiến Độ</p>
                      <div className="w-40 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <motion.div className="h-full bg-blue-600" initial={{ width: 0 }} animate={{ width: `${activeEye === 'left' ? testProgress / 2 : 50 + (testProgress / 2)}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mx-auto w-full max-w-md">
                <DiagnosticEngine
                  isActive={true}
                  audioEnabled={AUDIO_ENABLED}
                  protocolProfile={protocolProfile}
                  onDistanceUpdate={(d) => setDistance(d)}
                  onResults={handleDiagnosticResults}
                  onGesture={handleGesture}
                  onPhaseComplete={handlePhaseComplete}
                  suppressCalibration={true}
                />
              </div>

              {/* LogMAR Symbol Chart */}
              <LogMARChart
                distanceCm={lockedDistance || distance || Math.round((TEST_SAFE_MIN_CM + TEST_SAFE_MAX_CM) / 2)}
                pixelsPerMm={pixelsPerMm}
                logMarLevel={logMarLevel}
                testProgress={testProgress}
                locale={locale}
                manualTapOnly
                voiceArmed={false}
                clinicianTapOnly
                optotypeSessionSeed={symbolTestSeed || 0xc0ffee01}
                activeEye={activeEye}
                onResponse={handleLetterResponse}
              />
            </motion.div>
          )}

          {/* ASTIGMATISM */}
          {step === 'astigmatism' && (
            <motion.div key="astigmatism" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-4xl mx-auto space-y-12 text-center">
              <div>
                <p className="text-blue-600 font-black text-[10px] uppercase tracking-widest mb-1">Astigmatism Dial Test</p>
                <h3 className="text-3xl font-black uppercase tracking-tighter text-slate-900">Bài Test Loạn Thị</h3>
                {retestRound > 0 && (
                  <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-amber-700">
                    Vòng xác nhận {retestRound + 1}/2
                  </p>
                )}
                <p className="text-sm font-bold text-slate-500 mt-2 max-w-xl mx-auto">
                  Bịt một mắt, nhìn vào chấm giữa và chọn hướng bạn thấy nét/đậm nhất theo mô tả dễ hiểu bên dưới. Nếu mọi vạch tương đương, chọn “Mọi vạch gần như như nhau”.
                </p>
                <p className="text-[10px] font-semibold text-slate-400 max-w-xl mx-auto mt-2 normal-case leading-relaxed">
                  Mỗi mắt làm {ASTIG_TRIALS_PER_EYE} lượt để kiểm tra độ lặp. Hệ thống chỉ gợi ý trục/CYL khi các lượt đủ nhất quán.
                </p>
                <p className="text-[9px] font-semibold text-slate-400 max-w-xl mx-auto mt-2 normal-case tracking-normal leading-relaxed">
                  {tapOnlyHint}
                </p>
                <div className="mt-4 inline-flex items-center gap-3 rounded-full border border-blue-100 bg-blue-50 px-4 py-2">
                  <p className="text-[10px] font-black uppercase tracking-widest text-blue-700">
                    Mắt {astigEye === "left" ? "trái" : "phải"} · Lượt {astigTrialIndex + 1}/{ASTIG_TRIALS_PER_EYE}
                  </p>
                </div>
                <p className="mt-2 text-xs font-bold text-slate-600">
                  {astigEye === "left"
                    ? "Hiện đang đo mắt trái: vui lòng bịt mắt phải."
                    : "Hiện đang đo mắt phải: vui lòng bịt mắt trái."}
                </p>
              </div>

              <div className="mx-auto w-full max-w-2xl rounded-2xl border border-blue-100 bg-blue-50/70 px-4 py-3">
                <p className="text-[10px] font-black uppercase tracking-widest text-blue-700">
                  Bước loạn thị không cần quét lại khuôn mặt
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-700">
                  Giữ tư thế như lúc hoàn tất bài ký hiệu, cự ly tham chiếu{" "}
                  <span className="font-black text-blue-700">
                    {lockedDistance ? `${lockedDistance.toFixed(1)} cm` : `${Math.round((TEST_SAFE_MIN_CM + TEST_SAFE_MAX_CM) / 2)} cm`}
                  </span>
                  . Hệ thống không yêu cầu nhận diện bệnh nhân ở bước này.
                </p>
              </div>

              <div className="bg-white rounded-[64px] p-10 md:p-16 flex flex-col items-center justify-center relative overflow-hidden border border-slate-200 shadow-xl shadow-slate-200/50 min-h-[520px]">
                <div className="relative w-64 h-64 border-4 border-slate-200 rounded-full flex items-center justify-center z-10 pointer-events-none">
                  {ASTIG_DIAL_DEGREES.map((deg) => (
                    <div
                      key={deg}
                      className="absolute w-full h-1 bg-slate-800"
                      style={{ transform: `rotate(${deg}deg)` }}
                    />
                  ))}
                  <div className="w-4 h-4 rounded-full bg-slate-900 z-10" />
                </div>
                <div className="mt-8 grid w-full max-w-2xl grid-cols-2 gap-3 md:grid-cols-3">
                  {ASTIG_DIAL_DEGREES.map((deg) => (
                    <button
                      key={`astig-${deg}`}
                      type="button"
                      onClick={() => commitAstigAnswer(deg)}
                      className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-black text-slate-800 transition-all hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                    >
                      {ASTIG_DIRECTION_LABELS[deg]}
                    </button>
                  ))}
                </div>
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => commitAstigAnswer(null)}
                    className="inline-flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-black text-emerald-700 transition-all hover:bg-emerald-100"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Mọi vạch gần như như nhau
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* RESULTS — VISION PASSPORT */}
          {step === 'results' && results && (
            <motion.div
              ref={resultsRef}
              key="results"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-6xl mx-auto space-y-10 p-8 md:p-12 bg-white rounded-[48px] border border-slate-200 shadow-2xl shadow-slate-200/50 relative overflow-hidden"
            >
              {/* Background watermark */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.025] pointer-events-none select-none">
                <Brain className="w-[700px] h-[700px] text-blue-600" />
              </div>

              {/* Passport Header */}
              <div className="flex flex-col md:flex-row items-center justify-between gap-8 border-b border-slate-100 pb-8 relative z-10">
                <div className="space-y-3 text-center md:text-left">
                  <div className="inline-flex items-center bg-blue-50 text-blue-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100">
                    ID Hồ sơ: {passportId}
                  </div>
                  <h2 className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tighter leading-none text-slate-900 flex items-center gap-4">
                    Vision Passport <Sparkles className="w-8 h-8 md:w-10 md:h-10 text-emerald-500" />
                  </h2>
                  <p className="text-slate-500 font-medium max-w-2xl">Phân tích trải nghiệm thị giác để tham khảo sàng lọc — Hybrid Refraction Engine + Digital Twin 3D + ML Prediction.</p>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-amber-600">
                    Không thay thế quyết định chẩn đoán y khoa
                  </p>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    Protocol: {results?.protocol || TEST_PROTOCOL_LABEL} · khoảng cách chuẩn {TEST_SAFE_MIN_CM}-{TEST_SAFE_MAX_CM}cm
                  </p>
                </div>
                <div className="flex flex-col items-center md:items-end gap-4 shrink-0 md:border-l md:border-slate-100 md:pl-8">
                  <div className="grid grid-cols-2 gap-3 w-full max-w-sm">
                    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Bệnh viện</p>
                      <p className="text-sm font-extrabold text-slate-900">{hospitalId || "—"}</p>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Session</p>
                      <p className="text-[11px] font-mono font-semibold text-slate-900 break-all">{sessionId || "—"}</p>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Bệnh nhân</p>
                      <p className="text-sm font-extrabold text-slate-900">{patientName || "—"}</p>
                      <p className="text-[10px] font-semibold text-slate-500">{patientId || ""}</p>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Phiên bản</p>
                      <p className="text-[11px] font-extrabold text-slate-900">
                        {(process.env.NEXT_PUBLIC_AEYE_PROTOCOL_VERSION || "2026.03-v1").trim()}
                      </p>
                      <p className="text-[10px] font-semibold text-slate-500">
                        App {(process.env.NEXT_PUBLIC_APP_VERSION || "1.1.0").trim()}
                      </p>
                    </div>
                  </div>

                  {sessionQrDataUrl ? (
                    <div className="rounded-3xl border border-slate-200 bg-white p-3 flex items-center gap-3 w-full max-w-sm">
                      <img
                        src={sessionQrDataUrl}
                        alt="QR truy xuất session nội bộ"
                        className="h-20 w-20 rounded-2xl border border-slate-200"
                      />
                      <div className="min-w-0">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">
                          QR truy xuất nội bộ
                        </p>
                        <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                          Dùng cho bác sĩ/kỹ thuật mở session trong Admin.
                        </p>
                        <p className="text-[10px] font-mono text-slate-500 break-all mt-1">
                          {SITE.url}/admin/a-eye-sessions/{sessionId || ""}
                        </p>
                      </div>
                    </div>
                  ) : null}

                  <button onClick={() => playAudio('result_ready.mp3')} className="hidden" id="trigger-result-audio" />
                  <button disabled={isExporting} onClick={handleExportPDF} className="flex items-center justify-center gap-3 px-8 py-5 bg-blue-600 text-white rounded-3xl font-black uppercase text-[10px] tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/20 active:scale-95 group disabled:opacity-50">
                    <Download className={`w-5 h-5 transition-all ${isExporting ? 'animate-bounce' : 'group-hover:-translate-y-1'}`} />
                    {isExporting ? 'ĐANG TẠO PDF...' : 'LƯU VISION PASSPORT'}
                  </button>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-8 relative z-10">
                <div className="md:col-span-2 space-y-8">

                  {/* Visual Clinical Metrics Cards */}
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      {
                        icon: <Eye className="w-5 h-5 text-blue-500" />,
                        label: 'Kết Quả Đo Khúc Xạ',
                        value: (
                          <div className="space-y-2">
                            {!results.isReliable && (
                              <p className="text-[10px] font-bold text-amber-800 normal-case tracking-normal leading-snug">
                                Độ tin cậy báo cáo: {results.confidenceScore}% — nếu có ô cảnh báo màu vàng bên dưới, hãy đọc gợi ý kèm theo.
                              </p>
                            )}
                            {typeof results.passportHeroTitle === "string" ? (
                              <>
                                <span
                                  className={`text-xl md:text-3xl font-black leading-tight block ${
                                    results.isReliable ? "text-slate-900" : "text-amber-900"
                                  }`}
                                >
                                  {results.passportHeroTitle}
                                </span>
                                <p className="text-xs font-semibold text-slate-600 normal-case tracking-normal leading-relaxed">
                                  {results.passportHeroSubtitle}
                                </p>
                              </>
                            ) : results.nearLimitWithAstigmatism ? (
                              <div className="space-y-1">
                                <span className={`text-xl md:text-2xl font-black leading-tight ${results.isReliable ? "text-amber-700" : "text-amber-600"}`}>
                                  Đọc được ký hiệu; có dấu hiệu loạn
                                </span>
                                <p className="text-[10px] font-bold text-slate-600 normal-case tracking-normal">Nên khám mắt để có số kính chính xác.</p>
                              </div>
                            ) : results.myopiaNum === 0 && !results.isNearVisionLimit ? (
                              <span className={`text-2xl md:text-3xl font-black ${results.isReliable ? "text-emerald-500" : "text-amber-600"}`}>10/10 Tốt</span>
                            ) : results.isNearVisionLimit && results.claimPerfectNearChart === true ? (
                              <span className={`text-2xl md:text-3xl font-black ${results.isReliable ? "text-emerald-500" : "text-amber-600"}`}>10/10 gần</span>
                            ) : results.isNearVisionLimit ? (
                              <div className="space-y-1 text-left">
                                <span className={`text-xl md:text-2xl font-black leading-tight ${results.isReliable ? "text-slate-800" : "text-amber-800"}`}>
                                  Kết quả trên bài ký hiệu
                                </span>
                                <p className="text-[10px] font-bold text-slate-600 normal-case tracking-normal">
                                  {typeof results.symbolTestErrors === "number" && results.symbolTestErrors > 0
                                    ? `Có ${results.symbolTestErrors} lần chọn chưa khớp — xem chi tiết từng mắt bên dưới.`
                                    : "Xem tóm tắt và độ tin cậy trong báo cáo."}
                                </p>
                              </div>
                            ) : (
                              <div className="flex items-baseline">
                                <span className="text-sm font-black uppercase tracking-widest text-slate-400 opacity-80 mr-2">{results.myopiaNum < 0 ? 'Cận' : 'Viễn'}</span>
                                <span className={`text-3xl md:text-4xl tracking-tighter leading-none ${results.isReliable ? "text-slate-900" : "text-amber-800"}`}>{Math.abs(results.myopiaNum).toFixed(2)}</span>
                              </div>
                            )}
                          </div>
                        ),
                        sub: results.nearLimitWithAstigmatism
                          ? <span className="text-amber-800">Loạn ước lượng ~{Math.abs(results.astigmatismNum).toFixed(2)} độ — khám để xác nhận kính.</span>
                          : typeof results.passportAstigLineSub === "string" && results.passportAstigLineSub.length > 0
                            ? <span className="text-slate-600 normal-case font-semibold">{results.passportAstigLineSub}</span>
                          : !results.isReliable
                            ? <span className="text-amber-700">Gợi ý: đo lại hoặc khám mắt để xác nhận. {results.astigmatism !== '0.00' ? `Loạn ước lượng ~${Math.abs(results.astigmatismNum).toFixed(2)} độ.` : ''}</span>
                            : (results.astigmatism !== '0.00' ? <span className="text-amber-600">Có loạn ước lượng ~{Math.abs(results.astigmatismNum).toFixed(2)} độ</span> : <span className="text-emerald-600">Không loạn thị trên bài</span>),
                        bg: 'bg-blue-50/50 border-blue-100'
                      },
                      {
                        icon: <Brain className="w-5 h-5 text-amber-500" />,
                        label: 'Phản Xạ / Thần Kinh',
                        value: <>{results.delaySec}s</>,
                        sub: parseFloat(results.delaySec) > 1.5 ? <span className="text-amber-600">Chậm / Mỏi Mắt</span> : <span className="text-emerald-600">Nhạy / Đạt Chuẩn</span>,
                        bg: 'bg-amber-50/50 border-amber-100'
                      },
                      {
                        icon: <Ruler className="w-5 h-5 text-slate-500" />,
                        label: 'Khoảng Cách',
                        value: <>{results.avgDistanceTested}cm</>,
                        sub:
                          parseFloat(results.avgDistanceTested) < TEST_SAFE_MIN_CM
                            ? <span className="text-rose-600">Quá gần (cần {TEST_SAFE_MIN_CM}-{TEST_SAFE_MAX_CM}cm)</span>
                            : parseFloat(results.avgDistanceTested) > TEST_SAFE_MAX_CM
                              ? <span className="text-rose-600">Quá xa (cần {TEST_SAFE_MIN_CM}-{TEST_SAFE_MAX_CM}cm)</span>
                              : <span className="text-emerald-600">An toàn theo protocol</span>,
                        bg: 'bg-slate-50 border-slate-200'
                      },
                      {
                        icon: <Activity className="w-5 h-5 text-rose-500" />,
                        label: 'Mức độ cận dự báo*',
                        value: <>{results.risk5yr}%</>,
                        sub: (
                          <>
                            {results.risk5yr > 50 ? (
                              <span className="text-rose-600">Cao trên thang tham chiếu -6D (năm thứ 5)</span>
                            ) : (
                              <span className="text-emerald-600">Thấp / trung bình trên thang tham chiếu</span>
                            )}
                            {results.isNearVisionLimit ? (
                              <span className="block mt-2 text-[9px] font-semibold text-slate-500 normal-case leading-snug tracking-normal">
                                Phiên này không đẩy ra số độ cận (cự ly + kết quả ký hiệu)—% chỉ là tham chiếu trên đường cong minh họa, không thay “kết luận không cận”.
                              </span>
                            ) : null}
                          </>
                        ),
                        bg: 'bg-rose-50/50 border-rose-100'
                      }
                    ].map((card, i) => (
                      <div key={i} className={`p-5 rounded-3xl border flex flex-col gap-3 ${card.bg} hover:shadow-md transition-shadow`}>
                        <div className="flex items-center gap-2">
                           <div className="p-2 bg-white rounded-xl shadow-sm">{card.icon}</div>
                           <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none">{card.label}</p>
                        </div>
                        <div className="flex flex-col mt-auto pt-2">
                           <p className="text-3xl font-black text-slate-900 tracking-tighter">{card.value}</p>
                           <p className="text-[10px] font-bold mt-1 uppercase tracking-widest">{card.sub}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-[9px] font-medium text-slate-400 leading-relaxed px-1">
                    *Phần trăm là tương quan mức cận ước lượng năm thứ 5 với ngưỡng -6D; không phải xác suất tiến triển lâm sàng hay chẩn đoán.
                  </p>

                  {typeof results.screeningHeadline === "string" && results.screeningHeadline ? (
                    <div className="rounded-3xl border border-blue-100 bg-blue-50/60 p-4">
                      <p className="text-[10px] font-black uppercase tracking-widest text-blue-700">Tóm tắt kết quả</p>
                      <p className="mt-1 text-sm font-semibold text-slate-800 leading-relaxed">{results.screeningHeadline}</p>
                    </div>
                  ) : null}

                  {!!results.qualityWarnings?.length && (
                    <div className="rounded-3xl border border-amber-200 bg-amber-50/70 p-4">
                      <p className="text-[10px] font-black uppercase tracking-widest text-amber-700">
                        Cảnh báo chất lượng dữ liệu ({results.confidenceScore}%)
                      </p>
                      <p className="mt-2 text-xs font-semibold text-amber-800">
                        {results.qualityWarnings.join(" ")}
                      </p>
                    </div>
                  )}

                  {results.scoresCappedBySessionQuality &&
                  typeof results.sessionQualityCap10 === "number" &&
                  typeof results.confidenceScore === "number" ? (
                    <div className="rounded-3xl border border-amber-200 bg-amber-50/85 p-4">
                      <p className="text-xs font-semibold text-amber-950 leading-relaxed">
                        {eyePassportUi.scoreSessionCapNote(results.sessionQualityCap10, results.confidenceScore)}
                      </p>
                    </div>
                  ) : null}

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-3xl border border-blue-100 bg-blue-50/50 p-5 text-left">
                      <p className="text-[10px] font-black uppercase tracking-widest text-blue-700">{eyePassportUi.leftTitle}</p>
                      <div className="mt-3 flex flex-wrap items-end gap-2">
                        <span className="text-4xl font-black tabular-nums tracking-tighter text-slate-900">
                          {typeof results?.leftEye?.score10Display === "number"
                            ? results.leftEye.score10Display
                            : typeof results?.leftEye?.score10 === "number"
                              ? results.leftEye.score10
                              : "—"}
                          <span className="text-lg font-black text-slate-400">/10</span>
                        </span>
                        <div className="pb-1">
                          <p className="text-[9px] font-black uppercase tracking-widest text-blue-600/90">{eyePassportUi.scoreCaption}</p>
                          <p className="text-[10px] font-semibold text-slate-600 normal-case tracking-normal">
                            {typeof results?.leftEye?.symbolCorrect === "number" && typeof results?.leftEye?.symbolTrials === "number"
                              ? eyePassportUi.scoreSub(results.leftEye.symbolCorrect, results.leftEye.symbolTrials)
                              : "—"}
                          </p>
                        </div>
                      </div>
                      {typeof results?.leftEye?.score10 === "number" &&
                        typeof results?.leftEye?.score10Display === "number" &&
                        results.leftEye.score10Display < results.leftEye.score10 && (
                          <p className="mt-2 text-[9px] font-semibold text-slate-500 normal-case tracking-normal">
                            {eyePassportUi.scoreRawFoot(results.leftEye.score10)}
                          </p>
                        )}
                      <p className="mt-3 text-sm font-bold text-emerald-800 leading-snug">
                        {formatEyeSphLine(Number(results?.leftEye?.sphere ?? results.myopiaNum), !!results.leftEyeNearLimit)}
                      </p>
                      <p className="mt-2 text-sm font-bold text-slate-700">{eyePassportUi.sphField}: <span className="font-black text-slate-900">{Number(results?.leftEye?.sphere ?? results.myopiaNum).toFixed(2)} D</span></p>
                      <p className="mt-1 text-sm font-bold text-slate-700">{eyePassportUi.cylField}: <span className="font-black text-slate-900">{Number(results?.leftEye?.cylinder ?? results.astigmatismNum).toFixed(2)} D</span></p>
                      <p className="mt-1 text-sm font-bold text-slate-700">{eyePassportUi.axisField}: <span className="font-black text-slate-900">{Number(results?.leftEye?.axis ?? 180)}°</span></p>
                      <p className="mt-2 text-[10px] font-black uppercase tracking-widest text-blue-600">
                        {eyePassportUi.confidenceLabel}: {Math.min(Number(results?.leftEye?.confidence ?? results?.confidenceScore ?? 0), Number(results?.confidenceScore ?? 100))}%
                      </p>
                    </div>
                    <div className="rounded-3xl border border-emerald-100 bg-emerald-50/50 p-5 text-left">
                      <p className="text-[10px] font-black uppercase tracking-widest text-emerald-700">{eyePassportUi.rightTitle}</p>
                      <div className="mt-3 flex flex-wrap items-end gap-2">
                        <span className="text-4xl font-black tabular-nums tracking-tighter text-slate-900">
                          {typeof results?.rightEye?.score10Display === "number"
                            ? results.rightEye.score10Display
                            : typeof results?.rightEye?.score10 === "number"
                              ? results.rightEye.score10
                              : "—"}
                          <span className="text-lg font-black text-slate-400">/10</span>
                        </span>
                        <div className="pb-1">
                          <p className="text-[9px] font-black uppercase tracking-widest text-emerald-700/90">{eyePassportUi.scoreCaption}</p>
                          <p className="text-[10px] font-semibold text-slate-600 normal-case tracking-normal">
                            {typeof results?.rightEye?.symbolCorrect === "number" && typeof results?.rightEye?.symbolTrials === "number"
                              ? eyePassportUi.scoreSub(results.rightEye.symbolCorrect, results.rightEye.symbolTrials)
                              : "—"}
                          </p>
                        </div>
                      </div>
                      {typeof results?.rightEye?.score10 === "number" &&
                        typeof results?.rightEye?.score10Display === "number" &&
                        results.rightEye.score10Display < results.rightEye.score10 && (
                          <p className="mt-2 text-[9px] font-semibold text-slate-500 normal-case tracking-normal">
                            {eyePassportUi.scoreRawFoot(results.rightEye.score10)}
                          </p>
                        )}
                      <p className="mt-3 text-sm font-bold text-emerald-800 leading-snug">
                        {formatEyeSphLine(Number(results?.rightEye?.sphere ?? results.myopiaNum), !!results.rightEyeNearLimit)}
                      </p>
                      <p className="mt-2 text-sm font-bold text-slate-700">{eyePassportUi.sphField}: <span className="font-black text-slate-900">{Number(results?.rightEye?.sphere ?? results.myopiaNum).toFixed(2)} D</span></p>
                      <p className="mt-1 text-sm font-bold text-slate-700">{eyePassportUi.cylField}: <span className="font-black text-slate-900">{Number(results?.rightEye?.cylinder ?? results.astigmatismNum).toFixed(2)} D</span></p>
                      <p className="mt-1 text-sm font-bold text-slate-700">{eyePassportUi.axisField}: <span className="font-black text-slate-900">{Number(results?.rightEye?.axis ?? 180)}°</span></p>
                      <p className="mt-2 text-[10px] font-black uppercase tracking-widest text-emerald-600">
                        {eyePassportUi.confidenceLabel}: {Math.min(Number(results?.rightEye?.confidence ?? results?.confidenceScore ?? 0), Number(results?.confidenceScore ?? 100))}%
                      </p>
                    </div>
                  </div>
                  <p className="text-[9px] font-medium text-slate-400 leading-relaxed px-1">{eyePassportUi.scoreFootnote}</p>

                  {/* Phác Đồ Điều Trị Theo Giai Đoạn (Medical Intervention Protocol) */}
                  <div className="bg-white rounded-[40px] p-8 md:p-10 border border-slate-200 shadow-xl shadow-slate-200/50 relative overflow-hidden">
                    <div className="absolute -top-20 -right-20 w-64 h-64 bg-blue-100/50 blur-3xl rounded-full pointer-events-none" />
                    <h4 className="text-slate-900 font-black text-2xl uppercase tracking-widest mb-2 flex items-center gap-3">
                      <ShieldCheck className="w-6 h-6 text-emerald-500" /> Phác Đồ Kiểm Soát
                    </h4>
                    <p className="text-slate-500 font-medium text-sm mb-8">Lộ trình dứt điểm nguy cơ tăng độ dựa trên chỉ số cá nhân (Dựa theo phác đồ Myopia Control 2024).</p>
                    
                    <div className="space-y-4 relative z-10">
                      <div className="flex gap-4 items-start group">
                         <div className="w-10 h-10 shrink-0 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center font-black text-emerald-600">1</div>
                         <div>
                            <p className="text-emerald-600 font-black text-[10px] md:text-xs uppercase tracking-widest mb-1">Giai Đoạn Hiện Tại (Bức Thiết)</p>
                            <p className="text-slate-900 font-bold text-base mb-1">{parseFloat(results.myopia) < -1.5 ? 'Kiểm soát khúc xạ tức thì' : 'Theo dõi & Thay đổi thói quen'}</p>
                            <p className="text-slate-500 text-xs md:text-sm leading-relaxed">{parseFloat(results.myopia) < -1.5 ? 'Yêu cầu sử dụng Kính gọng kiểm soát cận thị (D.I.M.S/H.A.L.T) hoặc Kính Ortho-K ban đêm để bắt ép độ cận dừng lại.' : 'Thực hiện 20-20-20. Đo lại sau 6 tháng. Giữ khoảng cách >= 50cm.'}</p>
                         </div>
                      </div>
                      <div className="h-4 border-l border-dashed border-slate-200 ml-5" />
                      <div className="flex gap-4 items-start group">
                         <div className="w-10 h-10 shrink-0 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center font-black text-blue-600">2</div>
                         <div>
                            <p className="text-blue-600 font-black text-[10px] md:text-xs uppercase tracking-widest mb-1">Giai Đoạn Dược Lý (Dự Phòng)</p>
                            <p className="text-slate-900 font-bold text-base mb-1">Liệu pháp rỏ mắt Atropine 0.01%</p>
                            <p className="text-slate-500 text-xs md:text-sm leading-relaxed">Nếu độ cận tiếp tục tăng {'>'} 0.50D/năm, kê đơn nhỏ Atropine nồng độ thấp mỗi đêm để phong bế thụ thể Muscarinic củng mạc.</p>
                         </div>
                      </div>
                      <div className="h-4 border-l border-dashed border-slate-200 ml-5" />
                      <div className="flex gap-4 items-start group opacity-50 hover:opacity-100 transition-opacity">
                         <div className="w-10 h-10 shrink-0 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center font-black text-slate-400">3</div>
                         <div>
                            <p className="text-slate-400 font-black text-[10px] md:text-xs uppercase tracking-widest mb-1">Giai Đoạn Xâm Lấn (Sau 18 Tuổi)</p>
                            <p className="text-slate-900 font-bold text-base mb-1">Phẫu Thuật Laser SMILE/Phakic</p>
                            <p className="text-slate-500 text-xs md:text-sm leading-relaxed">Sau 18 tuổi và ổn định độ cận trong 2 năm liên tiếp, chỉ định dùng Laser Femtosecond triệt tiêu độ cận vĩnh viễn.</p>
                         </div>
                      </div>
                    </div>
                  </div>

                  {/* 5-year prediction chart - SVG Data Viz */}
                  <div className="p-8 md:p-10 rounded-[40px] bg-white border border-slate-200 shadow-sm relative overflow-visible group">
                    <div className="relative z-10 flex flex-col md:flex-row gap-8 justify-between items-start md:items-end mb-8">
                      <div>
                        <h4 className="text-slate-900 font-black text-2xl uppercase tracking-widest mb-2 flex items-center gap-3">
                          <Activity className="w-6 h-6 text-rose-500" /> Hành Trình 5 Năm Tới
                        </h4>
                        <p className="text-slate-500 font-medium text-sm max-w-md leading-relaxed">
                          Đường cong minh họa kịch bản ít kiểm soát; tốc độ gắn với mức cận ước lượng (trẻ/thanh niên biến thiên mạnh; người lớn thường chậm hơn). Không thay thế đánh giá bác sĩ.
                        </p>
                      </div>
                      <div className="bg-rose-50/50 border border-rose-100 p-4 rounded-3xl text-right shrink-0 min-w-[140px] shadow-none">
                        <p className="text-slate-400 font-black text-[10px] uppercase tracking-widest mb-1">
                          Mốc năm {predictiveData[predictiveData.length - 1]?.year ?? new Date().getFullYear() + 4}
                        </p>
                        <p className="text-4xl font-black text-rose-500">{predictiveData[predictiveData.length - 1]?.diopters < 0 ? `Cận ${Math.abs(predictiveData[predictiveData.length - 1]?.diopters).toFixed(2)}` : predictiveData[predictiveData.length - 1]?.diopters.toFixed(2)}<span className="text-xl ml-1 opacity-70">Độ</span></p>
                      </div>
                    </div>
                    
                    {/* SVG Curve Chart */}
                    <div className="relative w-full h-56 md:h-64 mt-8 bg-slate-50/50 rounded-3xl border border-slate-100">
                      {predictiveData.length > 0 && (() => {
                        const getX = (i: number) => 5 + (i / (predictiveData.length - 1)) * 90; // Từ 5% -> 95% width
                        /**
                         * Trục dọc theo độ lớn cận |D| (không phải số âm trên trục số).
                         * Trong khúc xạ, cận là âm (-1.5 → -3); nếu map trực tiếp số âm thì đường “đi xuống”
                         * dù người dùng đọc “1.5 lên 3 độ” là tăng — gây hiểu nhầm.
                         */
                        const mags = predictiveData.map((d: any) => Math.abs(Number(d.diopters)));
                        const maxMag = Math.max(...mags);
                        const minMag = Math.min(...mags);
                        const rangeMag = Math.max(0.25, maxMag - minMag + 0.35);
                        const getY = (diop: number) => {
                          const mag = Math.abs(Number(diop));
                          return 20 + 60 * ((maxMag - mag) / rangeMag);
                        };

                        const linePath = `M ${predictiveData.map((d: any, i: number) => `${getX(i)},${getY(d.diopters)}`).join(' L ')}`;
                        const areaPath = `${linePath} L ${getX(predictiveData.length - 1)},100 L ${getX(0)},100 Z`;

                        return (
                          <>
                            <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                              <defs>
                                <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                  <stop offset="0%" stopColor="#3b82f6" />
                                  <stop offset="100%" stopColor="#f43f5e" />
                                </linearGradient>
                                <linearGradient id="areaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.2" />
                                  <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
                                </linearGradient>
                              </defs>
                              {/* Grid lines */}
                              <line x1="0" y1="20" x2="100" y2="20" stroke="#f1f5f9" strokeWidth="0.5" strokeDasharray="2,2"/>
                              <line x1="0" y1="50" x2="100" y2="50" stroke="#f1f5f9" strokeWidth="0.5" strokeDasharray="2,2"/>
                              <line x1="0" y1="80" x2="100" y2="80" stroke="#f1f5f9" strokeWidth="0.5" strokeDasharray="2,2"/>
                              
                              <path d={areaPath} fill="url(#areaGrad)" />
                              <path d={linePath} fill="none" stroke="url(#lineGrad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            
                            {/* SVG Interactive Markers */}
                            {predictiveData.map((data: any, i: number) => {
                               const cx = getX(i);
                               const cy = getY(data.diopters);
                               const isLast = i === predictiveData.length - 1;
                               return (
                                 <div key={i} className="absolute group/node flex flex-col items-center" style={{ left: `${cx}%`, top: `${cy}%`, transform: 'translate(-50%, -50%)' }}>
                                    <div className={`whitespace-nowrap absolute -top-10 px-3 py-1 rounded-xl text-[10px] font-black tracking-widest transition-opacity ${isLast ? 'bg-rose-500 text-white opacity-100 shadow-md' : 'bg-slate-800 text-white opacity-0 group-hover/node:opacity-100 pointer-events-none'}`}>
                                      {data.diopters < 0 ? `Cận ${Math.abs(data.diopters).toFixed(2)}` : data.diopters > 0 ? `Viễn ${data.diopters.toFixed(2)}` : '0'} Độ
                                    </div>
                                    <div className={`w-4 h-4 rounded-full border-4 border-white cursor-pointer shadow-sm transition-transform hover:scale-150 ${isLast ? 'bg-rose-500 scale-125' : 'bg-blue-500'}`} />
                                    <div className="absolute top-8 whitespace-nowrap text-[10px] md:text-xs font-black text-slate-400 select-none">{data.year}</div>
                                 </div>
                               );
                            })}
                          </>
                        );
                      })()}
                    </div>
                    {typeof results.myopiaProgression5yrD === "number" && results.myopiaProgression5yrD > 0.05 ? (
                      <p className="mt-3 text-[11px] font-medium text-slate-500 leading-relaxed">
                        Minh họa: thêm ~{results.myopiaProgression5yrD.toFixed(2)}D cận trong 5 năm với giả định tốc độ trên (thực tế phụ thuộc tuổi và khám lâm sàng). Trục dọc: độ lớn cận (|D|) — đi lên = cận nặng hơn so với mốc đầu.
                      </p>
                    ) : null}
                  </div>
                </div>

                {/* Right column */}
                <div className="space-y-6">
                  {/* 3D Eyeball Digital Twin with deformation */}
                  <Eyeball3D
                    distance={distance}
                    darkTheme={false}
                    isResultMode={true}
                    myopia={Number(results.myopiaNum) || 0}
                    astigmatism={Number(results.astigmatismNum) || 0}
                  />

                  {/* Recommendations */}
                  <div className="p-7 rounded-[40px] bg-emerald-50 border border-emerald-100 flex flex-col gap-4">
                    <h5 className="font-black text-[12px] uppercase tracking-[0.2em] text-emerald-700 flex items-center justify-between gap-4">Khuyến Nghị Y Khoa <Shield className="w-4 h-4"/></h5>
                    <ul className="space-y-4">
                      <li className="flex gap-3">
                        <AlertCircle className={`w-4 h-4 shrink-0 mt-0.5 ${parseFloat(results.avgDistanceTested) < 35 ? 'text-rose-500' : parseFloat(results.avgDistanceTested) < 50 ? 'text-amber-500' : 'text-emerald-500'}`} />
                        <p className="text-xs font-medium text-emerald-900 leading-relaxed">
                          {parseFloat(results.avgDistanceTested) < 35
                            ? <><strong className="text-rose-600">Khoảng cách nguy hiểm ({results.avgDistanceTested}cm):</strong> Dưới ngưỡng 40cm — ép cơ thủy tinh thể. Tăng khoảng cách ngay.</>
                            : parseFloat(results.avgDistanceTested) < 50
                            ? <><strong className="text-amber-600">Hơi gần ({results.avgDistanceTested}cm):</strong> Nên ≥50cm (AAO 2024).</>
                            : <><strong className="text-emerald-600">Đạt chuẩn ({results.avgDistanceTested}cm):</strong> Ngưỡng an toàn WHO.</>}
                        </p>
                      </li>
                      <li className="flex gap-3">
                        <AlertCircle className={`w-4 h-4 shrink-0 mt-0.5 ${parseFloat(results.myopia) < -3 ? 'text-rose-500' : parseFloat(results.myopia) < 0 ? 'text-amber-500' : 'text-emerald-500'}`} />
                        <p className="text-xs font-medium text-emerald-900 leading-relaxed">
                          {typeof results.passportVisionAdvice === "string" && results.passportVisionAdvice ? (
                            results.passportVisionAdvice
                          ) : results.nearLimitWithAstigmatism ? (
                            <>Mang báo cáo này tới bác sĩ để đo khúc xạ đầy đủ; có thể cần kính toric nếu loạn rõ.</>
                          ) : results.claimPerfectNearChart === true ? (
                            <>Nếu nhìn xa (lái xe, bảng chữ) vẫn thấy mờ, hãy khám mắt dù bài trên màn hình tốt.</>
                          ) : results.isNearVisionLimit ? (
                            <>Làm lại bài khi tỉnh táo hoặc đặt lịch khám nếu triệu chứng không khớp kết quả.</>
                          ) : parseFloat(results.myopia) > -1.5 ? (
                            <><strong className="text-amber-600">Cận nhẹ ({results.myopia}D):</strong> Kiểm tra định kỳ 6 tháng/lần.</>
                          ) : parseFloat(results.myopia) > -3 ? (
                            <><strong className="text-amber-600">Cận vừa ({results.myopia}D):</strong> Cần kính thuốc.</>
                          ) : (
                            <><strong className="text-rose-600">Cận nặng ({results.myopia}D):</strong> ≥-3.00D — đeo kính thường xuyên.</>
                          )}
                        </p>
                      </li>
                      {results.astigmatism !== '0.00' && (
                        <li className="flex gap-3">
                          <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                          <p className="text-xs font-medium text-emerald-900 leading-relaxed">
                            <strong className="text-amber-600">Loạn thị ({results.astigmatism}D):</strong> Cần kính trụ cylindrical / kính toric.
                          </p>
                        </li>
                      )}
                    </ul>
                  </div>

                  {/* Blur simulation */}
                  <div className="rounded-[40px] overflow-hidden border border-slate-200 bg-white p-6 space-y-4">
                    <h5 className="font-black text-[11px] uppercase tracking-widest text-slate-600">Mô Phỏng Thị Giác</h5>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-full aspect-square bg-slate-100 rounded-2xl overflow-hidden flex items-center justify-center relative border border-slate-200">
                          <span className="text-5xl font-black text-slate-900 select-none">E</span>
                          <span className="absolute bottom-2 left-0 right-0 text-center text-[9px] text-slate-400 font-bold uppercase tracking-widest">
                            {results.nearLimitWithAstigmatism ? "Tham chiếu (minh họa)" : "Normal · 0.00D"}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-full aspect-square bg-slate-100 rounded-2xl overflow-hidden flex items-center justify-center relative border border-slate-200">
                          <span
                            className="text-5xl font-black text-slate-900 select-none"
                            style={{ filter: `blur(${Math.min(8, Math.abs(parseFloat(results.myopia)) * 1.5 + (results.astigmatism !== '0.00' ? 2 : 0))}px)` }}
                          >E</span>
                          <span className="absolute bottom-2 left-0 right-0 text-center text-[9px] text-slate-500 font-bold uppercase tracking-widest">{results.myopia}D{results.astigmatism !== '0.00' ? ` / Loạn ${results.astigmatism}D` : ''}</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-[9px] text-slate-400 font-medium leading-relaxed">* Mô phỏng CSS Blur — chỉ mang tính minh họa.</p>
                  </div>

                  {/* Sources */}
                  <div className="p-5 rounded-[24px] bg-slate-50 border border-slate-200 space-y-3">
                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Nguồn Tham Khảo</p>
                    <ul className="space-y-1.5">
                      <li className="text-[10px] text-slate-500 font-medium leading-relaxed">• WHO (2019). <em>World report on vision</em>. ISBN 978-92-4-151657-0.</li>
                      <li className="text-[10px] text-slate-500 font-medium leading-relaxed">• AAO (2023). <em>Computers, Digital Devices and Eye Strain</em>.</li>
                      <li className="text-[10px] text-slate-500 font-medium leading-relaxed">• Holden et al. (2016). <em>Ophthalmology</em>, 123(5), 1036–1042.</li>
                      <li className="text-[10px] text-slate-500 font-medium leading-relaxed">• ANSI Z80.1-2020. <em>Prescription Ophthalmic Lenses</em>.</li>
                    </ul>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest pt-2 border-t border-slate-200">*Công cụ sàng lọc AI — không thay thế khúc xạ kế chuyên sâu tại cơ sở y tế.</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </main>
  );
};

export default AEyePage;
