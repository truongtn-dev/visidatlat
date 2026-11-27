"use client";

import React, { useMemo, useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { OPTOTYPE_CMDS, type VoiceCommand } from '@/components/AEye/VoiceEngine';

export interface LogMARChartProps {
  distanceCm: number;
  pixelsPerMm: number;
  logMarLevel: number; // 0.0 (smallest/best) → 1.0 (largest/worst)
  testProgress: number; // 0-100%
  /** Gợi ý cự ly chữ (vd. protocol ~3m đã khóa — không phải đọc cận ~40cm) */
  locale?: 'vi' | 'en' | 'km';
  latestVoiceCommand?: string | null;
  /** Gọi sau khi xử lý / bỏ qua lệnh thoại để parent xóa state (tránh kẹt lệnh cũ) */
  onVoiceCommandHandled?: () => void;
  /** false = không dùng micro cho đáp án (chỉ chạm / operator chấm) */
  voiceArmed?: boolean;
  /** true = hiển thị gợi ý chạm thay vì "đợi âm thanh". Với `manualTapOnly` + `voiceArmed={false}` luôn coi như true. */
  tapOnlyByChoice?: boolean;
  /** Chỉ chạm do operator (không micro) — copy không nhắc “bật lại micro” */
  clinicianTapOnly?: boolean;
  /** Tắt hoàn toàn nhánh xử lý lệnh thoại (chỉ chấm từ nút chạm). */
  manualTapOnly?: boolean;
  /** false = khóa lưới đáp án (vd. đang phát âm thanh). Với `manualTapOnly` luôn mở khóa. Mặc định true. */
  symbolAnswersUnlocked?: boolean;
  /** Seed số cho cả phiên bài ký hiệu — mỗi người / mỗi lần vào test khác nhau; cùng seed + cùng mắt + cùng bước → cùng câu (ổn định khi re-render). */
  optotypeSessionSeed: number;
  activeEye: 'left' | 'right';
  onResponse: (correct: boolean, confusionAxis?: 'Vertical' | 'Horizontal') => void;
}

/** FNV-1a 32-bit — chuỗi trial → số trộn seed */
function fnv1a32(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  if (a === 0) a = 0x9e3779b1;
  return () => {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleArraySeeded<T>(items: T[], rand: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// 1. Optotype Data — mở rộng để mỗi lượt đa dạng hơn (Sloan-style + số đủ + hình)
const OPTOTYPE_SETS = {
  snellen: ['A', 'B', 'C', 'D', 'E', 'F', 'P', 'T', 'O', 'H', 'N', 'V', 'Z', 'K', 'R', 'U', 'Y', 'L', 'G', 'X', 'M', 'Q', 'S'],
  numbers: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
  shapes: ['CIRCLE', 'SQUARE', 'STAR', 'TRIANGLE', 'DIAMOND', 'HEXAGON'],
} as const;

type OptotypeMode = keyof typeof OPTOTYPE_SETS;

const SHAPES_SVG: Record<string, React.ReactNode> = {
  CIRCLE: <circle cx="50" cy="50" r="40" fill="currentColor" />,
  SQUARE: <rect x="15" y="15" width="70" height="70" fill="currentColor" />,
  STAR: <polygon points="50,5 64,35 95,35 69,55 79,88 50,70 21,88 31,55 5,35 36,35" fill="currentColor" />,
  TRIANGLE: <polygon points="50,10 10,85 90,85" fill="currentColor" />,
  DIAMOND: <polygon points="50,8 88,50 50,92 12,50" fill="currentColor" />,
  HEXAGON: <polygon points="50,6 86,25 86,75 50,94 14,75 14,25" fill="currentColor" />,
};

/**
 * Quy ước gần đúng theo hàng LogMAR / Bailey–Lovie (ISO 8596):
 * - Với mức LogMAR = L, góc phân giải tối thiểu (MAR) ≈ 10^L phút góc (đối với chi tiết 1').
 * - Ký hiệu chữ Sloan / khối: chiều cao hàng ≈ 5× MAR (khe/stroke ~1' tại LogMAR 0 → cả chữ ~5').
 * Chiều cao vật lý tại khoảng cách D: H ≈ 2·D·tan(α/2), α = letterArcMin chuyển ra radian.
 * pixelsPerMm từ hiệu chuẩn màn hình — không hiệu chuẩn thì chỉ đúng tương đối trên cùng một màn.
 */
const LOGMAR_TO_LETTER_ARCMIN = (logMar: number) => Math.pow(10, logMar) * 5;
/** Chữ Latin sans-serif đậm: cap-height ≈ 0,72× font-size (em); dùng để map chiều cao vật lý → CSS px */
const LATIN_CAP_HEIGHT_RATIO = 0.72;

// 2. Confusion Matrix AI
// Maps Target -> Confusion Array -> Axis
const CONFUSION_MATRIX: Record<string, Record<string, 'Vertical' | 'Horizontal'>> = {
  E: { F: 'Vertical', P: 'Vertical', L: 'Vertical' },
  F: { E: 'Vertical', P: 'Vertical' },
  O: { C: 'Horizontal', D: 'Horizontal', Q: 'Horizontal' },
  '0': { O: 'Horizontal', '8': 'Vertical' },
  '8': { '3': 'Horizontal', '0': 'Vertical', B: 'Vertical' },
  '3': { '8': 'Horizontal', '5': 'Vertical' },
  '5': { '6': 'Horizontal', '3': 'Vertical' },
  '6': { '5': 'Horizontal', '8': 'Vertical' },
  '1': { '7': 'Vertical', I: 'Vertical' },
  H: { N: 'Horizontal', M: 'Vertical' },
  N: { H: 'Horizontal', M: 'Vertical' },
  M: { N: 'Vertical', H: 'Vertical' },
  A: { V: 'Vertical', R: 'Horizontal' },
  B: { R: 'Horizontal', '8': 'Vertical' },
  V: { A: 'Vertical', Y: 'Horizontal' },
};

const DISTANCE_CONTEXT: Record<'vi' | 'en' | 'km', string> = {
  vi: 'Cự ly chữ = khoảng cách mắt–màn hình đã khóa trong vùng đo (vd. ~3m theo protocol). Đây không phải khoảng cách đọc sách cận (~40cm).',
  en: 'Letter size uses your locked test distance (e.g. ~3 m per protocol), not typical near reading distance (~40 cm).',
  km: 'ទំហំអក្សរប្រើចម្ងាយតេស្តដែលបានចាក់សោ (ឧ. ~3ម) មិនមែនចម្ងាយអានក្បែរ (~40សម)។',
};

const VOICE_READ_TITLE: Record<'vi' | 'en' | 'km', string> = {
  vi: 'Chạm nút hoặc nói ký hiệu bạn nhìn thấy — ứng dụng so với ký hiệu đang hiển thị; không cần nói “đúng” hay “sai”.',
  en: 'Tap a choice or say what you see — the app matches your answer to the symbol on screen; do not say “right” or “wrong”.',
  km: 'ចុចប៊ូតុង ឬនិយាយនូវនិមិត្តសញ្ញាដែលអ្នកឃើញ — កម្មវិធីប្រៀបធៀបជាមួយអ្វីដែលបង្ហាញ; មិនបាច់និយាយ «ត្រូវ» ឬ «ខុស»។',
};

const VOICE_READ_SUB: Record<'vi' | 'en' | 'km', string> = {
  vi: 'Micro chỉ bật sau khi âm thanh hướng dẫn phát xong — khi đó đọc rõ tên chữ / số / hình (vd. «chữ ê», «hình tròn»). Luôn có thể trả lời bằng cách chạm.',
  en: 'The mic turns on only after the instruction audio finishes — then say the letter, number, or shape clearly. You can always answer by tapping.',
  km: 'មីក្រូបើកតែបន្ទាប់ពីសំឡេងណែនាំចប់ — បន្ទាប់មកនិយាយអក្សរ លេខ ឬរូបរាងឱ្យច្បាស់។ អាចឆ្លើយដោយចុចបានគ្រប់ពេល។',
};

const VOICE_WAITING: Record<'vi' | 'en' | 'km', string> = {
  vi: 'Đang phát hướng dẫn — đợi hết âm thanh rồi mới đọc đáp án (tránh loa lọt vào micro).',
  en: 'Playing instructions — wait for audio to finish before you answer (avoids speaker bleed into the mic).',
  km: 'កំពុងចាក់សំឡេងណែនាំ — រង់ចាំឱ្យចប់សូទៅទើបឆ្លើយ។',
};

const TAP_ONLY: Record<'vi' | 'en' | 'km', { title: string; body: string }> = {
  vi: {
    title: "Micro đang tắt — chỉ chạm đáp án",
    body: "Bạn phải chạm một trong bốn ô ký hiệu để qua câu; hệ thống không tự chuyển. Bật lại micro nếu muốn đọc đáp án.",
  },
  en: {
    title: "Mic off — tap an answer",
    body: "Tap one of the four choices to advance; the quiz will not move on by itself. Turn the mic back on to answer by voice.",
  },
  km: {
    title: "មីក្រូបិទ — ចុចឆ្លើយ",
    body: "ចុចមួយក្នុងចំណោមបួនជម្រើសដើម្បីបន្ត — កម្មវិធីមិនរំលងដោយខ្លួនឯង។ បើកមីក្រូវិញបើចង់និយាយ។",
  },
};

const TAP_CLINICIAN: Record<'vi' | 'en' | 'km', { title: string; body: string }> = {
  vi: {
    title: "Chế độ chạm — người thao tác chấm điểm",
    body: "Chạm đúng một trong bốn ký hiệu theo đáp án bệnh nhân (hoặc theo hướng dẫn). Bài test này không dùng micro.",
  },
  en: {
    title: "Tap-only — operator records answers",
    body: "Tap the matching tile from four choices. This vision check does not use the microphone.",
  },
  km: {
    title: "ចុចតែប៉ុណ្ណោះ — ប្រតិបត្តិករកត់ត្រា",
    body: "ចុចប៊ូតុងត្រូវក្នុងចំណោមបួនជម្រើស។ ការតេស្តវិស័យនេះមិនប្រើមីក្រូ។",
  },
};

const LogMARChart: React.FC<LogMARChartProps> = ({
  distanceCm,
  pixelsPerMm,
  logMarLevel,
  testProgress,
  locale = 'vi',
  latestVoiceCommand,
  onVoiceCommandHandled,
  voiceArmed = true,
  tapOnlyByChoice = false,
  clinicianTapOnly = false,
  manualTapOnly = false,
  symbolAnswersUnlocked = true,
  optotypeSessionSeed,
  activeEye,
  onResponse,
}) => {
  const showTapOnlyGuidance = tapOnlyByChoice || (manualTapOnly && !voiceArmed);
  const effectiveSymbolUnlocked = manualTapOnly ? true : symbolAnswersUnlocked;

  const answeredQuestionRef = useRef<string>('');
  /** Một câu chỉ chấp nhận một đáp án (chạm hoặc giọng) — tránh double-tap / chồng sự kiện. */
  const respondedThisQuestionRef = useRef(false);

  // --- Game State Generation ---
  // Mỗi bước: PRNG theo (seed phiên + mắt + tiến độ) — khác người / khác phiên; không nhảy khi React re-render
  const { mode, target, choices } = useMemo(() => {
    const trialTag = `${optotypeSessionSeed}|${activeEye}|${testProgress}`;
    const rng = mulberry32(fnv1a32(trialTag) ^ (optotypeSessionSeed >>> 0));

    const modeKeys: OptotypeMode[] = ['snellen', 'numbers', 'shapes'];
    const modeKey = modeKeys[Math.floor(rng() * modeKeys.length)];
    const pool = [...OPTOTYPE_SETS[modeKey]];

    const targetIdx = Math.floor(rng() * pool.length);
    const targetSymbol = pool[targetIdx];

    const choicesSet = new Set<string>([targetSymbol]);
    if (CONFUSION_MATRIX[targetSymbol]) {
      Object.keys(CONFUSION_MATRIX[targetSymbol]).forEach((distractor) => {
        if (modeKey === 'shapes' && !OPTOTYPE_SETS.shapes.includes(distractor as (typeof OPTOTYPE_SETS.shapes)[number])) return;
        if (modeKey === 'numbers' && !/^[0-9]$/.test(distractor)) return;
        if (modeKey === 'snellen' && distractor.length > 1 && distractor !== '8' && distractor !== '3') return;
        choicesSet.add(distractor);
      });
    }

    while (choicesSet.size < 4) {
      choicesSet.add(pool[Math.floor(rng() * pool.length)]);
    }

    const shuffled = shuffleArraySeeded(Array.from(choicesSet), rng);

    return { mode: modeKey, target: targetSymbol, choices: shuffled };
  }, [testProgress, optotypeSessionSeed, activeEye]);
  const questionKey = `${testProgress}-${target}`;

  useEffect(() => {
    respondedThisQuestionRef.current = false;
    answeredQuestionRef.current = '';
  }, [questionKey]);

  const onVoiceCommandHandledRef = useRef(onVoiceCommandHandled);
  onVoiceCommandHandledRef.current = onVoiceCommandHandled;

  /** Mic tắt / chưa armed: bỏ lệnh thoại tồn đọng — tránh bật lại mic là tự chấm nhầm hoặc chồng với chạm. */
  useEffect(() => {
    if (manualTapOnly) return;
    if (voiceArmed || !latestVoiceCommand) return;
    onVoiceCommandHandledRef.current?.();
  }, [manualTapOnly, voiceArmed, latestVoiceCommand]);

  // --- Voice: ghi nhận đáp án người dùng đọc (đúng hay sai đều qua câu) — không chỉ chấp nhận khi trùng 1 trong 4 nút ---
  useEffect(() => {
    if (manualTapOnly) return;
    if (!voiceArmed || !latestVoiceCommand) return;

    const done = () => {
      onVoiceCommandHandled?.();
    };

    if (answeredQuestionRef.current === questionKey) {
      done();
      return;
    }

    const segment = String(latestVoiceCommand).split("__")[0]?.trim() ?? "";

    const resolveSpokenSymbol = (): string | null => {
      if (segment && OPTOTYPE_CMDS.has(segment as VoiceCommand)) {
        return segment;
      }
      let normalized = segment.toLowerCase();
      normalized = normalized
        .replace(/^(tôi\s+thấy|nhìn\s+thấy|tôi\s+chọn|đáp\s+án|đây\s+là|ký\s+hiệu|là|chọn|chữ|chu)\s+/i, "")
        .trim();
      normalized = normalized.replace(/^chữ\s+|^chu\s+/i, "").trim();
      if (!normalized) return null;
      const inGrid = choices.find((c) => c.toLowerCase() === normalized);
      return inGrid ?? null;
    };

    const spoken = resolveSpokenSymbol();
    if (!spoken) {
      done();
      return;
    }

    const answerForScoring =
      choices.find((c) => c === spoken || c.toLowerCase() === spoken.toLowerCase()) ?? spoken;
    handleChoice(answerForScoring);
    done();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manualTapOnly, latestVoiceCommand, questionKey, target, voiceArmed, choices]);

  // --- Physical size (angular → mm → px via calibrated pixelsPerMm) ---
  const currentLogMAR = logMarLevel;
  const letterArcMin = LOGMAR_TO_LETTER_ARCMIN(currentLogMAR);
  const distanceMm = distanceCm * 10;
  const angleRad = (letterArcMin / 60) * (Math.PI / 180);
  const physicalHeightMm = 2 * distanceMm * Math.tan(angleRad / 2);
  const sizePx = Math.max(8, Math.min(560, physicalHeightMm * pixelsPerMm));
  /** font-size (px) sao cho cap-height ≈ sizePx (không nhân 1.1 — tránh phá góc nhìn) */
  const letterFontPx = Math.min(520, sizePx / LATIN_CAP_HEIGHT_RATIO);
  const choiceGlyphPx = Math.round(Math.min(88, Math.max(28, sizePx * 0.24)));

  const handleChoice = (answer: string) => {
    if (!effectiveSymbolUnlocked) return;
    if (respondedThisQuestionRef.current) return;
    respondedThisQuestionRef.current = true;
    answeredQuestionRef.current = questionKey;

    if (answer === target) {
      onResponse(true);
    } else {
      let axisDetected: 'Vertical' | 'Horizontal' | undefined = undefined;
      if (CONFUSION_MATRIX[target] && CONFUSION_MATRIX[target][answer]) {
        axisDetected = CONFUSION_MATRIX[target][answer];
      }
      onResponse(false, axisDetected);
    }
  };

  return (
    <div className="relative w-full flex flex-col items-center gap-8">
      {/* 1. Main Display Panel */}
      <div
        className="relative bg-white rounded-[64px] border border-slate-200 shadow-2xl shadow-slate-200/60 flex items-center justify-center overflow-hidden"
        style={{ width: '100%', minHeight: Math.max(280, sizePx + 128), maxWidth: 700 }}
      >
        {/* Optotype */}
        <motion.div
          key={`${testProgress}-${target}`}
          initial={{ opacity: 0, scale: 0.85, filter: 'blur(12px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="relative z-10 flex items-center justify-center text-slate-800"
          style={{ width: sizePx, height: sizePx }}
        >
          {mode === 'shapes' ? (
            <svg viewBox="0 0 100 100" width={sizePx} height={sizePx}>
              {SHAPES_SVG[target]}
            </svg>
          ) : (
            <span
              className="tabular-nums"
              style={{
                fontSize: `${letterFontPx}px`,
                lineHeight: 1,
                fontWeight: 800,
                fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif',
                letterSpacing: '-0.02em',
              }}
            >
              {target}
            </span>
          )}
        </motion.div>

        {/* Stats chip — top right */}
        <div className="absolute top-5 right-5 max-w-[min(260px,42vw)] text-right opacity-85 pointer-events-none">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Cự ly đo (đã khóa)</p>
          <p className="text-base font-black text-blue-600 tabular-nums">{distanceCm.toFixed(1)} cm</p>
          <p className="mt-1 text-[8px] font-semibold normal-case leading-snug text-slate-500 tracking-normal">
            {DISTANCE_CONTEXT[locale]}
          </p>
        </div>

        {/* LogMAR level chip — top left */}
        <div className="absolute top-5 left-5 opacity-70 pointer-events-none">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">LogMAR</p>
          <p className="text-base font-black text-slate-700 tabular-nums">{currentLogMAR.toFixed(1)}</p>
        </div>
      </div>

      {/* 2. Neumorphic Choice Grid */}
      <div className="w-full max-w-[700px]">
        {!voiceArmed ? (
          <div
            className={`mb-4 rounded-2xl border px-4 py-3 text-center ${
              tapOnlyByChoice
                ? "border-blue-200 bg-blue-50/90"
                : "border-amber-200 bg-amber-50/90"
            }`}
          >
            <p
              className={`text-[10px] font-black uppercase tracking-widest mb-1 ${
                showTapOnlyGuidance ? "text-blue-800" : "text-amber-800"
              }`}
            >
              {showTapOnlyGuidance
                ? (clinicianTapOnly ? TAP_CLINICIAN[locale].title : TAP_ONLY[locale].title)
                : locale === "vi"
                  ? "Đợi hướng dẫn âm thanh"
                  : locale === "en"
                    ? "Wait for instructions"
                    : "រង់ចាំសំឡេង"}
            </p>
            <p
              className={`text-[9px] font-semibold normal-case tracking-normal leading-relaxed ${
                showTapOnlyGuidance ? "text-blue-900" : "text-amber-900"
              }`}
            >
              {showTapOnlyGuidance
                ? clinicianTapOnly
                  ? TAP_CLINICIAN[locale].body
                  : TAP_ONLY[locale].body
                : VOICE_WAITING[locale]}
            </p>
          </div>
        ) : (
          <>
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 text-center leading-snug">
              {VOICE_READ_TITLE[locale]}
            </h4>
            <p className="text-[9px] font-semibold text-slate-400 text-center mb-4 normal-case tracking-normal leading-relaxed">
              {VOICE_READ_SUB[locale]}
            </p>
          </>
        )}
        <div
          className={`grid grid-cols-2 md:grid-cols-4 gap-4 ${!effectiveSymbolUnlocked ? "pointer-events-none select-none opacity-45" : ""}`}
          aria-disabled={!effectiveSymbolUnlocked}
        >
          <AnimatePresence mode="popLayout">
            {choices.map((choice) => (
              <motion.button
                type="button"
                key={`${testProgress}-${choice}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileHover={effectiveSymbolUnlocked ? { scale: 1.05 } : undefined}
                whileTap={effectiveSymbolUnlocked ? { scale: 0.95 } : undefined}
                onClick={() => handleChoice(choice)}
                disabled={!effectiveSymbolUnlocked}
                className="relative overflow-hidden bg-white/70 backdrop-blur-md rounded-3xl p-4 sm:p-6 border border-white/50 shadow-xl shadow-slate-200/50 flex items-center justify-center aspect-square font-black text-slate-700 hover:text-blue-600 hover:border-blue-200 transition-colors group disabled:cursor-not-allowed disabled:hover:text-slate-700 disabled:hover:border-white/50"
                style={mode === 'shapes' ? undefined : { fontSize: `${choiceGlyphPx}px`, lineHeight: 1 }}
              >
                {mode === 'shapes' ? (
                  <svg viewBox="0 0 100 100" width={choiceGlyphPx} height={choiceGlyphPx} className="fill-current shrink-0">
                    {SHAPES_SVG[choice]}
                  </svg>
                ) : (
                  <span className="tabular-nums" style={{ fontFamily: 'Arial, "Helvetica Neue", Helvetica, sans-serif' }}>{choice}</span>
                )}
                
                {/* LED effect line on hover */}
                <span className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 to-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* 3. Physical size (for clinician transparency) */}
      <div className="flex flex-col items-center gap-1 mt-2 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest opacity-70 max-w-xl">
        <p>
          Cao ký hiệu ~{' '}
          <span className="text-slate-700 font-black tabular-nums">{physicalHeightMm.toFixed(1)} mm</span>
          {' '}· góc ~{' '}
          <span className="text-slate-700 font-black tabular-nums">{letterArcMin.toFixed(2)}′</span>
          {' '}@{' '}
          <span className="text-slate-700 font-black tabular-nums">{distanceCm.toFixed(0)}</span>
          {' '}cm
        </p>
        <p className="normal-case font-medium text-slate-400 tracking-normal text-[9px]">
          Hiển thị khớp góc nhìn nếu đã hiệu chuẩn màn hình; font Arial đậm gần tỉ lệ Sloan cho chữ Latin.
        </p>
      </div>
    </div>
  );
};

export default LogMARChart;
