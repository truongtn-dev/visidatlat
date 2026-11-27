import { NextResponse } from "next/server";
import { getAllAudioBase64, getAudioBase64 } from "google-tts-api";
import { fptTtsMp3Base64, getFptMaxPollMsFromEnv } from "@/lib/fptTts";
import {
  localeToGoogleTtsLang,
  textLooksLikeVietnamese,
} from "@/lib/orcaxTtsLang";
import { normalizeVietnameseTtsBrands } from "@/lib/ttsVietnameseLexicon";
import { splitVietnameseForTts } from "@/lib/viTtsChunk";

export const runtime = "nodejs";
/**
 * Gần FPT / Google (SEA) thay vì mặc định US East — giảm độ trễ outbound (dashboard hay thấy iad1).
 * @see https://vercel.com/docs/functions/configuring-functions/region
 */
export const preferredRegion = "sin1";
/**
 * FPT poll có thể tới vài phút — phải khớp plan Vercel (Pro: tới 300s; Hobby: tối đa ~10s → cần
 * `FPT_AI_TTS_MAX_POLL_MS` thấp hoặc nâng plan). `vercel.json` ép maxDuration cho route này.
 */
const MAX_ROUTE_DURATION_SEC = 300;
export const maxDuration = 300;

const ttsResponseHeaders = (engine: "fpt" | "google") => ({
  "X-OrcaX-Tts-Engine": engine,
});

const MAX_CHARS = 12_000;

/** Gọi Google TTS song song theo lô (mỗi chunk ≤200 ký tự). Tăng concurrency để fallback nhanh hơn khi FPT lỗi. */
const VI_GOOGLE_TTS_CONCURRENCY = 14;
const GOOGLE_TTS_CHUNK_TIMEOUT_MS = 14_000;

function envStripQuotes(s: string | undefined): string {
  const t = (s ?? "").trim();
  if (
    (t.startsWith('"') && t.endsWith('"')) ||
    (t.startsWith("'") && t.endsWith("'"))
  ) {
    return t.slice(1, -1).trim();
  }
  return t;
}

type Body = {
  text?: string;
  locale?: string;
};

async function kiraTtsMp3Base64(text: string, voice = "alloy"): Promise<string | null> {
  const apiKey = envStripQuotes(process.env.KIRA_API_KEY);
  const baseUrl = (
    envStripQuotes(process.env.KIRA_API_BASE_URL) || "https://kiraai.vn/api/v1"
  ).replace(/\/$/, "");
  const model = envStripQuotes(process.env.KIRA_TTS_MODEL) || "kira-3.0-flash-tts";

  if (!apiKey) return null;

  // Giới hạn 400 ký tự đầu cho TTS — sinh âm thanh siêu tốc <1s và không treo Vercel lambda
  const shortText = text.slice(0, 400).trim();

  try {
    const res = await fetch(`${baseUrl}/audio/speech`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        input: shortText,
        voice,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(6000), // Timeout 6 giây tối đa
    });

    if (!res.ok) {
      console.warn("orcax-tts: Kira TTS error status:", res.status);
      return null;
    }

    const arrayBuf = await res.arrayBuffer();
    const b64 = Buffer.from(arrayBuf).toString("base64");
    return b64 || null;
  } catch (err: any) {
    console.warn("orcax-tts: Kira TTS fetch error / timeout:", err?.message);
    return null;
  }
}

/**
 * TTS: tiếng Việt — ưu tiên Kira AI (kira-3.0-flash-tts), kế đến FPT.AI (lannhi),
 * các ngôn ngữ khác hoặc khi lỗi/timeout → google-tts-api.
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Body;
    const raw = typeof body.text === "string" ? body.text.trim() : "";
    const text = raw.slice(0, MAX_CHARS);
    if (!text) {
      return NextResponse.json(
        { ok: false, error: "Missing text" },
        { status: 400 },
      );
    }

    const locale =
      typeof body.locale === "string" && body.locale.trim().length > 0
        ? body.locale.trim().slice(0, 24)
        : "vi-VN";
    const rawLang = localeToGoogleTtsLang(locale);
    const locLower = locale.trim().toLowerCase();
    /** Luôn `vi` khi người dùng chọn locale tiếng Việt HOẶC nội dung có dấu — tránh Google TTS `en` (giọng nam nước ngoài). */
    const lang =
      locLower.startsWith("vi") ||
      rawLang === "vi" ||
      textLooksLikeVietnamese(text)
        ? "vi"
        : rawLang;
    const ttsText = lang === "vi" ? normalizeVietnameseTtsBrands(text) : text;

    // 1. Kira AI Studio TTS (kira-3.0-flash-tts)
    const kiraDisabledRaw = envStripQuotes(
      process.env.KIRA_TTS_DISABLED,
    ).toLowerCase();
    const kiraDisabled = kiraDisabledRaw === "1" || kiraDisabledRaw === "true";
    const kiraKey = envStripQuotes(process.env.KIRA_API_KEY);

    if (!kiraDisabled && kiraKey && lang === "vi") {
      const voice = envStripQuotes(process.env.KIRA_TTS_VOICE) || "alloy";
      const b64 = await kiraTtsMp3Base64(ttsText, voice);
      if (b64) {
        return NextResponse.json(
          {
            ok: true,
            engine: "kira" as const,
            mimeType: "audio/mpeg",
            segments: [b64],
            lang: `vi-kira-${voice}`,
          },
          { headers: ttsResponseHeaders("google") },
        );
      }
      console.warn("orcax-tts: Kira TTS không trả MP3 — chuyển FPT / Google TTS.");
    }

    // 2. FPT.AI TTS
    const fptDisabledRaw = envStripQuotes(
      process.env.FPT_AI_TTS_DISABLED,
    ).toLowerCase();
    const fptDisabled = fptDisabledRaw === "1" || fptDisabledRaw === "true";
    const fptKey = envStripQuotes(process.env.FPT_AI_TTS_API_KEY);
    if (lang === "vi" && !fptKey && process.env.VERCEL) {
      console.warn(
        "orcax-tts: FPT_AI_TTS_API_KEY không có trên Vercel — bỏ qua FPT (kiểm tra Env Production + redeploy).",
      );
    }
    if (!fptDisabled && fptKey && lang === "vi") {
      const voice =
        envStripQuotes(process.env.FPT_AI_TTS_VOICE).slice(0, 32) || "lannhi";
      const fptPollMs = Math.min(
        getFptMaxPollMsFromEnv(),
        MAX_ROUTE_DURATION_SEC * 1000 - 25_000,
      );
      const b64 = await fptTtsMp3Base64(ttsText, fptKey, voice, {
        maxPollMs: fptPollMs,
      });
      if (b64) {
        return NextResponse.json(
          {
            ok: true,
            engine: "fpt" as const,
            mimeType: "audio/mpeg",
            segments: [b64],
            lang: `vi-fpt-${voice}`,
          },
          { headers: ttsResponseHeaders("fpt") },
        );
      }
      console.warn(
        "orcax-tts: FPT không trả MP3 trong thời gian đợi hoặc lỗi API — chuyển Google TTS (xem log fpt-tts phía trên).",
      );
    }

    /** Tiếng Việt: tách chunk ~200 ký tự; gọi Google TTS theo lô song song (giữ thứ tự). */
    let segments: string[];
    if (lang === "vi") {
      const chunks = splitVietnameseForTts(ttsText);
      segments = [];
      for (let i = 0; i < chunks.length; i += VI_GOOGLE_TTS_CONCURRENCY) {
        const batch = chunks.slice(i, i + VI_GOOGLE_TTS_CONCURRENCY);
        const parts = await Promise.all(
          batch.map((chunk) =>
            getAudioBase64(chunk, {
              lang,
              timeout: GOOGLE_TTS_CHUNK_TIMEOUT_MS,
            }),
          ),
        );
        segments.push(...parts);
      }
    } else {
      segments = (
        await getAllAudioBase64(text, {
          lang,
          timeout: GOOGLE_TTS_CHUNK_TIMEOUT_MS,
          splitPunct: "。!?…",
        })
      ).map((p) => p.base64);
    }
    segments = segments.filter(Boolean);
    if (segments.length === 0) {
      return NextResponse.json(
        { ok: false, error: "No audio" },
        { status: 502 },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        engine: "google" as const,
        mimeType: "audio/mpeg",
        segments,
        lang,
      },
      { headers: ttsResponseHeaders("google") },
    );
  } catch (e) {
    console.error("orcax-tts:", e);
    return NextResponse.json(
      { ok: false, error: "TTS failed" },
      { status: 502 },
    );
  }
}
