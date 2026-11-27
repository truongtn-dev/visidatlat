"use client";

import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff } from "lucide-react";

export type VoiceCommand = string;

interface VoiceEngineProps {
  isActive: boolean;
  onCommand: (cmd: VoiceCommand) => void;
  locale?: 'vi' | 'en' | 'km';
  /** Bật micro tự động, không cho tắt (bài test) — luôn restart sau onend */
  micAutoLocked?: boolean;
}

// Localized Semantic Maps
/** Tránh lỗi regex khi key có ký tự đặc biệt */
function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const SEMANTIC_MAPS: Record<string, Record<string, VoiceCommand>> = {
  vi: {
    // Letters (Web Speech thường trả "chữ e", "chữ ê", hoặc chỉ "e")
    'chữ a': 'A', 'chu a': 'A', 'chữ á': 'A', 'a': 'A',
    'chữ b': 'B', 'chu b': 'B', 'chữ bê': 'B', 'chữ bờ': 'B', 'b': 'B',
    'chữ c': 'C', 'chu c': 'C', 'chữ xê': 'C', 'chữ cờ': 'C', 'c': 'C',
    'chữ d': 'D', 'chu d': 'D', 'chữ dê': 'D', 'chữ đê': 'D', 'd': 'D',
    'chữ e': 'E', 'chu e': 'E', 'chữ ê': 'E', 'e': 'E',
    'chữ f': 'F', 'chu f': 'F', 'chữ ép': 'F', 'f': 'F',
    'chữ p': 'P', 'chu p': 'P', 'chữ pê': 'P', 'chữ pờ': 'P', 'p': 'P',
    'chữ t': 'T', 'chu t': 'T', 'chữ tê': 'T', 'chữ tờ': 'T', 't': 'T',
    'chữ o': 'O', 'chu o': 'O', 'chữ ô': 'O', 'o': 'O',
    // Numbers
    'số 1': '1', 'một': '1', 'số một': '1', '1': '1',
    'số 2': '2', 'hai': '2', 'số hai': '2', '2': '2',
    'số 3': '3', 'ba': '3', 'số ba': '3', '3': '3',
    'số 4': '4', 'bốn': '4', 'tư': '4', '4': '4',
    'số 5': '5', 'năm': '5', 'lăm': '5', '5': '5',
    'số 6': '6', 'sáu': '6', '6': '6',
    'số 8': '8', 'tám': '8', '8': '8',
    'số 9': '9', 'chín': '9', '9': '9',
    // Shapes (LogMAR mode shapes — phải khớp OPTOTYPE)
    'hình tròn': 'CIRCLE', 'vòng tròn': 'CIRCLE', 'tròn': 'CIRCLE', 'circle': 'CIRCLE',
    'hình vuông': 'SQUARE', 'vuông': 'SQUARE', 'square': 'SQUARE',
    'ngôi sao': 'STAR', 'hình sao': 'STAR', 'star': 'STAR',
    'tam giác': 'TRIANGLE', 'hình tam giác': 'TRIANGLE', 'triangle': 'TRIANGLE',
    // Control — tránh từ ngắn khớp TTS hướng dẫn ("bạn phải lùi", "không cần", "có thể")
    'đúng': 'correct', 'rõ rồi': 'correct', 'chính xác': 'correct',
    'mờ': 'wrong', 'sai': 'wrong', 'không rõ': 'wrong', 'không thấy': 'wrong', 'chưa rõ': 'wrong',
    'xác nhận': 'confirm', 'đồng ý': 'confirm',
    'bỏ qua': 'deny', 'chịu': 'deny'
  },
  en: {
    'letter a': 'A', 'a': 'A',
    'letter b': 'B', 'b': 'B',
    'letter c': 'C', 'c': 'C',
    'letter d': 'D', 'd': 'D',
    'letter e': 'E', 'e': 'E',
    'letter f': 'F', 'f': 'F',
    'letter p': 'P', 'p': 'P',
    'letter t': 'T', 't': 'T',
    'letter o': 'O', 'o': 'O',
    'circle': 'CIRCLE', 'round': 'CIRCLE',
    'square': 'SQUARE',
    'star': 'STAR',
    'triangle': 'TRIANGLE',
    'one': '1', '1': '1',
    'two': '2', '2': '2',
    'three': '3', '3': '3',
    'four': '4', '4': '4',
    'five': '5', '5': '5',
    'clear': 'correct', 'correct': 'correct', 'yes': 'correct',
    'blurry': 'wrong', 'wrong': 'wrong', 'no': 'wrong', 'cannot see': 'wrong',
    'confirm': 'confirm', 'ok': 'confirm', 'done': 'confirm',
    'skip': 'deny', 'pass': 'deny'
  },
  km: {
    'អក្សរ អេ': 'A', 'អេ': 'A', 'a': 'A',
    'អក្សរ ប៊ី': 'B', 'ប៊ី': 'B', 'b': 'B',
    'អក្សរ ស៊ី': 'C', 'ស៊ី': 'C', 'c': 'C',
    'លេខ ១': '1', 'មួយ': '1', '1': '1',
    'លេខ ២': '2', 'ពីរ': '2', '2': '2',
    'លេខ ៣': '3', 'បី': '3', '3': '3',
    'រង្វង់': 'CIRCLE', 'circle': 'CIRCLE',
    'ការ៉េ': 'SQUARE', 'square': 'SQUARE',
    'តារា': 'STAR', 'star': 'STAR',
    'ត្រីកោណ': 'TRIANGLE', 'triangle': 'TRIANGLE',
    'ច្បាស់': 'correct', 'ត្រឹមត្រូវ': 'correct', 'បាទ': 'correct', 'ចាស': 'correct',
    'មិនច្បាស់': 'wrong', 'ខុស': 'wrong', 'ទេ': 'wrong', 'មើលមិនឃើញ': 'wrong',
    'បញ្ជាក់': 'confirm', 'យល់ព្រម': 'confirm',
    'រំលង': 'deny', 'បោះបង់': 'deny'
  }
};

type LocaleKey = keyof typeof SEMANTIC_MAPS;

/** Lệnh thoại hợp lệ: tên chữ / số / hình (đáp án so với ký hiệu hiển thị; không dùng “đúng/sai” làm lệnh) */
export const OPTOTYPE_CMDS = new Set<VoiceCommand>([
  "A", "B", "C", "D", "E", "F", "P", "T", "O",
  "1", "2", "3", "4", "5", "6", "8", "9",
  "CIRCLE", "SQUARE", "STAR", "TRIANGLE",
]);

/** Chuẩn hóa transcript (tiếng Việt + dấu câu) để khớp ổn định hơn */
function normalizeSpeech(text: string): string {
  let s = text.normalize("NFKC").toLowerCase().trim();
  s = s.replace(/["""''`´]/g, " ");
  s = s.replace(/[.,;:!?…'"“”‘’()[\]{}|/\\+\-=_*#@%^&~<>]+/g, " ");
  s = s.replace(/\s+/g, " ").trim();
  return s;
}

/** Trích chữ / số / hình từ câu dài (ưu tiên trước 'không'/'có' trong câu) */
function extractOptotypeFromText(w: string, loc: LocaleKey): VoiceCommand | null {
  if (loc === "vi") {
    const viPhonetic: [RegExp, VoiceCommand][] = [
      [/chữ\s+bờ\b|chu\s+bờ\b/, "B"],
      [/chữ\s+bê\b|chu\s+bê\b|\bbê\b/, "B"],
      [/chữ\s+cờ\b|chu\s+cờ\b/, "C"],
      [/chữ\s+xê\b|chu\s+xê\b|\bxê\b|chữ\s+xi\b|chu\s+xi\b/, "C"],
      [/chữ\s+đê\b|chu\s+đê\b|\bđê\b/, "D"],
      [/chữ\s+dê\b|chu\s+dê\b|\bdê\b/, "D"],
      [/chữ\s+ê\b|chu\s+ê\b/, "E"],
      [/chữ\s+e\b|chu\s+e\b/, "E"],
      [/chữ\s+ép\b|chu\s+ép\b|\bép\b|chữ\s+eff\b|chu\s+eff\b/i, "F"],
      [/chữ\s+pờ\b|chu\s+pờ\b/, "P"],
      [/chữ\s+pê\b|chu\s+pê\b|\bpê\b/, "P"],
      [/chữ\s+tờ\b|chu\s+tờ\b/, "T"],
      [/chữ\s+tê\b|chu\s+tê\b|\btê\b/, "T"],
      [/chữ\s+ô\b|chu\s+ô\b/, "O"],
      [/chữ\s+o\b|chu\s+o\b/, "O"],
      [/chữ\s+a\b|chu\s+a\b|chữ\s+á\b|chu\s+á\b/, "A"],
    ];
    for (const [re, cmd] of viPhonetic) {
      if (re.test(w)) return cmd;
    }
    const singleReadAloud: Record<string, VoiceCommand> = {
      bờ: "B", tờ: "T", cờ: "C", pờ: "P", đê: "D", dê: "D", bê: "B", tê: "T", pê: "P", xê: "C", xi: "C", ép: "F", ô: "O", o: "O", e: "E",
    };
    const alone = w.trim();
    if (!/\s/.test(alone) && singleReadAloud[alone]) return singleReadAloud[alone];
    const afterChu = w.match(/(?:chữ|chu)\s+([abcdefopt0-9])/i);
    if (afterChu) {
      const ch = afterChu[1].toUpperCase();
      if ("ABCDEFOPT".includes(ch)) return ch as VoiceCommand;
      if (/^[0-9]$/.test(ch)) return ch as VoiceCommand;
    }
    const tailLetter = w.match(/(?:là|la|thấy|nhìn|chọn|đáp|ký\s*hiệu)\s+([abcdefopt0-9])\s*$/i);
    if (tailLetter) {
      const ch = tailLetter[1].toUpperCase();
      if ("ABCDEFOPT".includes(ch)) return ch as VoiceCommand;
      if (/^[0-9]$/.test(ch)) return ch as VoiceCommand;
    }
    if (/\b(hình\s+tròn|vòng\s+tròn|tròn|circle)\b/.test(w)) return "CIRCLE";
    if (/\b(hình\s+vuông|vuông|square)\b/.test(w)) return "SQUARE";
    if (/\b(ngôi\s+sao|hình\s+sao|star)\b/.test(w)) return "STAR";
    if (/\b(tam\s+giác|hình\s+tam\s+giác|triangle)\b/.test(w)) return "TRIANGLE";
    const numWord: Record<string, VoiceCommand> = {
      một: "1", hai: "2", ba: "3", bốn: "4", tư: "4", năm: "5", lăm: "5", sáu: "6", tám: "8", chín: "9",
    };
    for (const [word, cmd] of Object.entries(numWord)) {
      const re = new RegExp(`(?:số\\s+)?\\b${escapeRegExp(word)}\\b`);
      if (re.test(w)) return cmd;
    }
  }
  if (loc === "en") {
    const m = w.match(/\b(?:letter\s+)?([a-z])\b/i);
    if (m) {
      const ch = m[1].toUpperCase();
      if ("ABCDEFOPT".includes(ch)) return ch as VoiceCommand;
    }
    const n = w.match(/\b(one|two|three|four|five|six|eight|nine)\b/i);
    if (n) {
      const map: Record<string, VoiceCommand> = {
        one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", eight: "8", nine: "9",
      };
      const k = n[1].toLowerCase();
      if (map[k]) return map[k];
    }
  }
  return null;
}

/** Khớp map: chỉ entries có lệnh thuộc tập filter (optotype trước, control sau) */
function matchSemanticFiltered(
  text: string,
  loc: LocaleKey,
  optotypeOnly: boolean,
): { cmd: VoiceCommand; word: string } | null {
  const map = SEMANTIC_MAPS[loc];
  const w = normalizeSpeech(text);
  if (!w) return null;

  const entries = Object.entries(map).filter(([, cmd]) =>
    optotypeOnly ? OPTOTYPE_CMDS.has(cmd) : !OPTOTYPE_CMDS.has(cmd),
  );

  for (const [key, cmd] of entries) {
    const safe = escapeRegExp(key);
    const regex = new RegExp(`(?:^|[\\s,.;:!?])${safe}(?:$|[\\s,.;:!?])`, "i");
    if (regex.test(w)) return { cmd, word: w };
  }

  const keys = entries.map(([k]) => k).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    const k = key.toLowerCase();
    if (k.length < 3) continue;
    if (w.includes(k)) return { cmd: map[key], word: w };
  }

  for (const key of keys) {
    const k = key.toLowerCase();
    if (k.length > 2) continue;
    const re = new RegExp(`(^|[\\s,.;:!?])${escapeRegExp(k)}($|[\\s,.;:!?])`, "i");
    if (re.test(w) || w === k) return { cmd: map[key], word: w };
  }

  return null;
}

function resolveVoiceCommand(text: string, loc: LocaleKey): { cmd: VoiceCommand; word: string } | null {
  const tryOnce = (raw: string): { cmd: VoiceCommand; word: string } | null => {
    const w = normalizeSpeech(raw);
    if (!w) return null;
    const extracted = extractOptotypeFromText(w, loc);
    if (extracted) return { cmd: extracted, word: w };
    const fromMapOpt = matchSemanticFiltered(raw, loc, true);
    if (fromMapOpt) return fromMapOpt;
    return matchSemanticFiltered(raw, loc, false);
  };

  const first = tryOnce(text);
  if (first) return first;
  const parts = text.split(/[,;.:!?]|\s+và\s+|\s+rồi\s+/i);
  for (const p of parts) {
    const h = tryOnce(p.trim());
    if (h) return h;
  }
  return null;
}

/** Tránh bắn trùng từ interim + final; ms */
const VOICE_CMD_COOLDOWN_MS = 480;

const VoiceEngine: React.FC<VoiceEngineProps> = ({ isActive, onCommand, locale = 'vi', micAutoLocked = false }) => {
  const recognitionRef = useRef<any>(null);
  const lastVoiceFireAtRef = useRef(0);
  const [isListening, setIsListening] = useState(false);
  const [apiAvailable, setApiAvailable] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  const onCommandRef = useRef(onCommand);
  onCommandRef.current = onCommand;

  const isActiveRef = useRef(isActive);
  isActiveRef.current = isActive;

  const loc = (locale in SEMANTIC_MAPS ? locale : "vi") as LocaleKey;
  const micErrorRef = useRef<string | null>(null);
  micErrorRef.current = micError;

  const micAutoLockedRef = useRef(micAutoLocked);
  micAutoLockedRef.current = micAutoLocked;

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setApiAvailable(false);
      return;
    }
    setApiAvailable(true);
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = loc === "vi" ? "vi-VN" : loc === "en" ? "en-US" : "km-KH";
    recognition.maxAlternatives = 5;

    const flushRecognitionAfterCommand = () => {
      queueMicrotask(() => {
        try {
          recognitionRef.current?.stop();
        } catch {
          /* */
        }
      });
    };

    recognition.onresult = (event: any) => {
      const tryFire = (raw: string, isFinal: boolean): boolean => {
        const trimmed = raw.trim();
        if (!trimmed) return false;
        const hit = resolveVoiceCommand(trimmed, loc);
        if (!hit) return false;
        const isOptotype = OPTOTYPE_CMDS.has(hit.cmd);
        if (!isOptotype && !isFinal) return false;

        const now = Date.now();
        if (now - lastVoiceFireAtRef.current < VOICE_CMD_COOLDOWN_MS) return true;
        lastVoiceFireAtRef.current = now;
        onCommandRef.current(hit.cmd);
        flushRecognitionAfterCommand();
        return true;
      };

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const isFinal = result.isFinal === true;

        let joined = "";
        for (let j = event.resultIndex; j <= i; j++) {
          joined += String(event.results[j][0]?.transcript ?? "");
        }
        joined = joined.trim();
        if (joined && tryFire(joined, isFinal)) return;

        for (let alt = 0; alt < result.length; alt++) {
          const rawAlt = String(result[alt].transcript ?? "").trim();
          if (!rawAlt) continue;
          const confidence = result[alt].confidence;
          if (alt > 0 && typeof confidence === "number" && confidence > 0 && confidence < 0.28) continue;
          if (tryFire(rawAlt, isFinal)) return;
        }
      }
    };

    recognition.onstart = () => {
      setIsListening(true);
      setMicError(null);
    };

    recognition.onend = () => {
      setIsListening(false);
      if (isActiveRef.current && !micErrorRef.current) {
        const delay = micAutoLockedRef.current ? 80 : 0;
        setTimeout(() => {
          if (!isActiveRef.current || !recognitionRef.current) return;
          try {
            recognitionRef.current.start();
          } catch {
            /* already running */
          }
        }, delay);
      }
    };

    recognition.onerror = (e: any) => {
      console.error("Speech Recognition Error:", e.error);
      if (e.error === "not-allowed") {
        setMicError(
          loc === "vi" ? "Quyền truy cập mic bị từ chối" : loc === "en" ? "Mic access denied" : "ការចូលប្រើមីក្រូត្រូវបានបដិសេធ",
        );
      } else if (e.error === "network") {
        setMicError(loc === "vi" ? "Lỗi kết nối mạng" : loc === "en" ? "Network error" : "កំហុសបណ្តាញ");
      } else if (e.error === "no-speech") {
        // ignore, onend will restart
      } else {
        setMicError(loc === "vi" ? `Lỗi mic: ${e.error}` : `Mic error: ${e.error}`);
      }
    };

    recognitionRef.current = recognition;
    return () => {
      try {
        recognition.stop();
      } catch {
        /* */
      }
      recognitionRef.current = null;
    };
  }, [loc]);

  useEffect(() => {
    if (!isActive) return;
    let cancelled = false;
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (!cancelled) stream.getTracks().forEach((t) => t.stop());
      } catch {
        /* SpeechRecognition có thể tự xin quyền sau */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isActive]);

  useEffect(() => {
    if (!isActive) {
      try {
        recognitionRef.current?.stop();
      } catch {
        /* */
      }
      return;
    }
    let cleared = false;
    let tries = 0;
    const tryStart = () => {
      if (cleared) return;
      tries++;
      if (tries > 35) return;
      if (!recognitionRef.current) {
        setTimeout(tryStart, 200);
        return;
      }
      try {
        recognitionRef.current.start();
        return;
      } catch (e: unknown) {
        const name = e && typeof e === "object" && "name" in e ? String((e as { name: string }).name) : "";
        if (name === "InvalidStateError") return;
      }
      setTimeout(tryStart, 200);
    };
    const t0 = setTimeout(tryStart, 150);
    return () => {
      cleared = true;
      clearTimeout(t0);
    };
  }, [isActive]);

  const toggleMic = () => {
    if (!recognitionRef.current || micAutoLocked) return;
    if (isListening) {
      try {
        recognitionRef.current.stop();
      } catch {
        /* */
      }
    } else {
      try {
        recognitionRef.current.start();
      } catch {
        /* */
      }
    }
  };

  if (!apiAvailable) {
    const msg =
      loc === "vi"
        ? "Trình duyệt không hỗ trợ nhận giọng (Chrome/Edge desktop khuyến nghị)."
        : loc === "en"
          ? "Voice not supported in this browser (Chrome/Edge desktop recommended)."
          : "កម្មវិធីរុករកមិនគាំទ្រសំឡេង។";
    return (
      <div className="max-w-[220px] text-[9px] font-bold uppercase tracking-widest text-amber-700 leading-snug">
        {msg}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-3">
      {/* Visual Feedback for Semantic Match Removed to prevent layout jitter */}

      {/* Mic: bài test = tự động bật, không tắt được */}
      {micAutoLocked && isActive ? (
        <div
          className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow flex items-center gap-1.5 border relative cursor-default
            ${
              isListening
                ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                : "bg-blue-50 text-blue-700 border-blue-200 animate-pulse"
            }`}
        >
          <Mic className={`w-3.5 h-3.5 ${isListening ? "animate-pulse" : ""}`} />
          <span className="max-w-[160px] truncate">
            {micError
              ? micError
              : isListening
                ? locale === "vi"
                  ? "Micro tự động"
                  : locale === "en"
                    ? "Auto mic"
                    : "មីក្រូស្វ័យប្រវត្តិ"
                : locale === "vi"
                  ? "Đang bật micro..."
                  : locale === "en"
                    ? "Starting mic..."
                    : "កំពុងបើកមីក្រូ"}
          </span>
          {isListening && (
            <span className="absolute -right-1 -top-1 w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={toggleMic}
          className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow flex items-center gap-1.5 transition-all relative
          ${
            isActive
              ? isListening
                ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                : "bg-red-50 text-red-600 border border-red-200 animate-pulse"
              : "bg-slate-100 text-slate-400 border border-slate-200"
          }`}
        >
          {isListening ? (
            <Mic className="w-3.5 h-3.5 animate-pulse" />
          ) : (
            <MicOff className="w-3.5 h-3.5" />
          )}

          <span className="max-w-[120px] truncate">
            {micError
              ? micError
              : isListening
                ? locale === "vi"
                  ? "Lắng Nghe"
                  : locale === "en"
                    ? "Listening"
                    : "កំពុងស្តាប់"
                : locale === "vi"
                  ? "Micro Đang Tắt"
                  : locale === "en"
                    ? "Microphone Off"
                    : "មីក្រូហ្វូនបិទ"}
          </span>

          {isListening && (
            <span className="absolute -right-1 -top-1 w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
          )}
        </button>
      )}
    </div>
  );
};

export default VoiceEngine;
