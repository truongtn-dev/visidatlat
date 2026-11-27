/**
 * Đọc câu trả lời AI: ưu tiên /api/orcax-tts.
 *
 * Tiếng Việt: nếu có `FPT_AI_TTS_API_KEY` trong env thì dùng FPT.AI (mặc định giọng nữ
 * miền Nam `lannhi`, đổi bằng `FPT_AI_TTS_VOICE`). Không có key → server dùng Google TTS
 * (nghe “giọng Google”). Fallback cuối: Web Speech, cố gắng chọn giọng Việt miền Nam nếu trình duyệt có.
 *
 * Trong OrcaX Lab (tour), **chatbot** và **thông báo lệnh cảnh** đều gọi `speakOrcaxReply`
 * với cùng `locale` — một nguồn giọng (MP3 server hoặc fallback trình duyệt).
 */

import { playTtsMp3Segments } from "@/lib/playTtsSegments";
import { textLooksLikeVietnamese } from "@/lib/orcaxTtsLang";
import { normalizeVietnameseTtsBrands } from "@/lib/ttsVietnameseLexicon";

function stripMarkdownForTts(s: string): string {
  return s
    .replace(/#{1,6}\s?/g, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\n+/g, " ")
    .trim();
}

/** Giới hạn độ dài đọc — tránh /api/orcax-tts tạo quá nhiều chunk (Vercel / FPT / Google có thể treo vài phút). */
const MAX_TTS_CHARS = 1800;

/** Sau thời gian này thì bỏ chờ MP3, dùng giọng trình duyệt — tránh im lặng 10–15 phút khi server chậm. */
const TTS_FETCH_TIMEOUT_MS = 120_000;

function truncateForTts(s: string): string {
  const t = s.trim();
  if (t.length <= MAX_TTS_CHARS) return t;
  const cut = t.slice(0, MAX_TTS_CHARS);
  const lastSpace = cut.lastIndexOf(" ");
  const base =
    lastSpace > MAX_TTS_CHARS * 0.6 ? cut.slice(0, lastSpace).trim() : cut.trim();
  return `${base} …`;
}

function voiceHaystack(v: SpeechSynthesisVoice): string {
  return `${v.name} ${v.voiceURI}`.toLowerCase();
}

function pickVietnameseFemaleSpeechVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined") return null;
  const vi = window.speechSynthesis
    .getVoices()
    .filter((v) => v.lang.toLowerCase().startsWith("vi"));
  if (vi.length === 0) return null;
  const h = voiceHaystack;

  const isLikelyMale = (v: SpeechSynthesisVoice) =>
    /\bmale\b|male voice|giọng nam|giong nam|đàn ông|dan ong|voice nam\b/i.test(h(v));

  const pool = vi.filter((v) => !isLikelyMale(v));
  const use = pool.length > 0 ? pool : vi;

  const score = (v: SpeechSynthesisVoice) => {
    const t = h(v);
    let s = 0;
    if (/nữ|female|woman|girl|hoài|hoai|wavenet|neural|google|microsoft|zing/i.test(t))
      s += 12;
    if (/miền nam|mien nam|south|hcm|saigon|sài gòn|lannhi|linhsan/i.test(t)) s += 4;
    if (isLikelyMale(v)) s -= 25;
    return s;
  };

  const sorted = [...use].sort((a, b) => score(b) - score(a));
  return sorted[0] ?? use[0] ?? null;
}

function waitForSpeechVoices(maxMs: number): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.speechSynthesis.getVoices().length > 0) return Promise.resolve();
  return new Promise((resolve) => {
    const synth = window.speechSynthesis;
    const t = window.setTimeout(finish, maxMs);
    function finish() {
      window.clearTimeout(t);
      synth.removeEventListener("voiceschanged", onVc);
      resolve();
    }
    function onVc() {
      if (synth.getVoices().length > 0) finish();
    }
    synth.addEventListener("voiceschanged", onVc);
  });
}

let speakGen = 0;
let ttsAudioRef: HTMLAudioElement | null = null;
let ttsAudioContextRef: AudioContext | null = null;

function bumpSpeakGenerationAndStopPlayback(): void {
  speakGen += 1;
  if (typeof window === "undefined") return;
  window.speechSynthesis.cancel();
  if (ttsAudioContextRef) {
    void ttsAudioContextRef.close();
    ttsAudioContextRef = null;
  }
  if (ttsAudioRef) {
    ttsAudioRef.pause();
    ttsAudioRef.src = "";
    ttsAudioRef = null;
  }
}

/** Dừng mọi TTS đang phát (MP3 hoặc speechSynthesis). */
export function cancelSpeakOrcaxReply(): void {
  bumpSpeakGenerationAndStopPlayback();
}

function fetchTtsWithTimeout(
  body: string,
  localeBcp: string,
): Promise<Response> {
  const ctrl = new AbortController();
  const id = window.setTimeout(() => ctrl.abort(), TTS_FETCH_TIMEOUT_MS);
  return fetch("/api/orcax-tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: body, locale: localeBcp }),
    cache: "no-store",
    signal: ctrl.signal,
  }).finally(() => {
    window.clearTimeout(id);
  });
}

/**
 * Phát âm thanh cho đoạn văn (markdown sẽ được lược bỏ).
 */
export async function speakOrcaxReply(
  plainText: string,
  localeBcp: string,
): Promise<void> {
  if (typeof window === "undefined") return;
  const stripped = stripMarkdownForTts(plainText);
  const forTts =
    localeBcp.toLowerCase().startsWith("vi") ||
    textLooksLikeVietnamese(stripped)
      ? normalizeVietnameseTtsBrands(stripped)
      : stripped;
  const text = truncateForTts(forTts);
  if (!text) return;

  const wantsViTts =
    localeBcp.toLowerCase().startsWith("vi") || textLooksLikeVietnamese(text);
  /** Gửi `vi-VN` lên API khi cần TTS tiếng Việt — tránh map nhầm sang `en`. */
  const effectiveLocaleForTts = wantsViTts ? "vi-VN" : localeBcp;

  bumpSpeakGenerationAndStopPlayback();
  const myId = speakGen;

  try {
    const res = await fetchTtsWithTimeout(text, effectiveLocaleForTts);
    if (!res.ok) throw new Error("tts http");
    const data = (await res.json()) as {
      ok?: boolean;
      segments?: string[];
    };
    if (
      data.ok &&
      Array.isArray(data.segments) &&
      data.segments.length > 0 &&
      myId === speakGen
    ) {
      await playTtsMp3Segments(data.segments, {
        setAudioRef: (a) => {
          ttsAudioRef = a;
        },
        shouldCancel: () => myId !== speakGen,
        onAudioContext: (ctx) => {
          ttsAudioContextRef = ctx;
        },
      });
      return;
    }
  } catch {
    /* fallback */
  }

  if (myId !== speakGen) return;
  if (!window.speechSynthesis) return;

  await waitForSpeechVoices(2000);
  if (myId !== speakGen) return;

  const u = new SpeechSynthesisUtterance(text);
  const useViVoice =
    localeBcp.toLowerCase().startsWith("vi") || textLooksLikeVietnamese(text);
  u.lang = useViVoice ? "vi-VN" : localeBcp;
  if (useViVoice) {
    const v = pickVietnameseFemaleSpeechVoice();
    if (v) u.voice = v;
    u.rate = 1.04;
    u.pitch = 1.08;
  } else {
    u.rate = 0.98;
  }
  window.speechSynthesis.speak(u);
}
