import dns from "node:dns";

/**
 * Chỉ trên Vercel: một số datacenter gặp CDN FPT ổn định hơn khi ưu tiên IPv4.
 * Trên máy dev (không có VERCEL) **không** gọi — tránh đổi hành vi DNS toàn process có thể làm FPT lỗi ở local.
 */
if (process.env.VERCEL) {
  try {
    dns.setDefaultResultOrder("ipv4first");
  } catch {
    /* noop */
  }
}

/**
 * FPT.AI TTS v5 — bất đồng bộ: trả URL MP3, cần poll đến khi file sẵn sàng.
 * Giọng nữ miền Nam: `lannhi` hoặc `linhsan` (theo docs.fpt.ai).
 *
 * Docs: thời gian chờ có thể từ vài giây đến vài phút tùy độ dài / tải CDN.
 * Poll phải đủ dài và phải nhận diện MP3 kể cả khi có vài byte đệm trước frame
 * (file01.fpt.ai đôi khi không bắt đầu ngay bằng ID3/sync ở byte 0).
 * Giữ dưới `maxDuration` của `app/api/orcax-tts/route.ts`.
 */
const FPT_TTS_URL = "https://api.fpt.ai/hmi/tts/v5";

/** Giới hạn poll (ms). Trên Vercel Hobby (~10s function) đặt `FPT_AI_TTS_MAX_POLL_MS=7000` hoặc nâng plan. */
export function getFptMaxPollMsFromEnv(): number {
  const raw = process.env.FPT_AI_TTS_MAX_POLL_MS?.trim();
  if (!raw) return 250_000;
  const n = Number.parseInt(raw, 10);
  if (!Number.isFinite(n)) return 250_000;
  return Math.max(5_000, Math.min(n, 270_000));
}

/** Quét vài KB đầu tìm ID3 hoặc MPEG frame sync — tránh bỏ sót MP3 hợp lệ. */
function sliceFromFirstMp3Frame(buf: Buffer): Buffer | null {
  if (buf.length < 4) return null;
  const scan = Math.min(buf.length - 4, 16_384);
  for (let i = 0; i <= scan; i++) {
    if (buf[i] === 0x49 && buf[i + 1] === 0x44 && buf[i + 2] === 0x33) {
      return buf.subarray(i);
    }
    if (buf[i] === 0xff && (buf[i + 1] & 0xe0) === 0xe0) {
      return buf.subarray(i);
    }
  }
  return null;
}

function looksLikeJsonOrHtml(buf: Buffer): boolean {
  if (buf.length === 0) return false;
  const head = buf.subarray(0, Math.min(256, buf.length)).toString("utf8").trimStart();
  if (head.startsWith("{") || head.startsWith("[")) return true;
  if (head.startsWith("<")) return true;
  return false;
}

function fptErrorOk(v: unknown): boolean {
  const n = Number(v);
  return !Number.isNaN(n) && n === 0;
}

export async function fptTtsMp3Base64(
  text: string,
  apiKey: string,
  voice: string,
  opts?: { maxPollMs?: number },
): Promise<string | null> {
  const trimmed = text.trim();
  if (trimmed.length < 3) return null;
  const chunk = trimmed.slice(0, 4800);

  let init: Response;
  try {
    init = await fetch(FPT_TTS_URL, {
      method: "POST",
      headers: {
        api_key: apiKey,
        voice,
        speed: "0",
        format: "mp3",
        "Content-Type": "text/plain; charset=UTF-8",
        "Cache-Control": "no-cache",
      },
      body: chunk,
    });
  } catch (e) {
    console.error("fpt-tts: init fetch failed", e);
    return null;
  }

  if (!init.ok) {
    const errText = await init.text().catch(() => "");
    console.error("fpt-tts: init http", init.status, errText.slice(0, 200));
    return null;
  }

  let data: { error?: unknown; async?: string; message?: string };
  try {
    data = (await init.json()) as typeof data;
  } catch (e) {
    console.error("fpt-tts: init json parse", e);
    return null;
  }

  if (!fptErrorOk(data.error) || !data.async) {
    console.error("fpt-tts: init rejected", {
      error: data.error,
      message: data.message,
    });
    return null;
  }

  const asyncUrl = data.async;
  const pollBudgetMs = opts?.maxPollMs ?? getFptMaxPollMsFromEnv();
  const deadline = Date.now() + pollBudgetMs;
  let waitMs = 400;

  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, waitMs));
    waitMs = Math.min(900, Math.floor(waitMs * 1.12));

    try {
      const audioRes = await fetch(asyncUrl, {
        headers: {
          Accept: "audio/mpeg,audio/*,*/*;q=0.8",
          "User-Agent": "Mozilla/5.0 (compatible; OrcaX-TTS/1.0)",
          Referer: "https://fpt.ai/",
        },
        cache: "no-store",
      });
      if (!audioRes.ok) continue;

      const buf = Buffer.from(await audioRes.arrayBuffer());
      if (buf.length < 64) continue;
      if (looksLikeJsonOrHtml(buf)) continue;

      const mp3 = sliceFromFirstMp3Frame(buf);
      if (mp3 && mp3.length >= 64) {
        return mp3.toString("base64");
      }
    } catch {
      /* chờ thêm */
    }
  }

  console.error("fpt-tts: poll timeout", asyncUrl.slice(0, 80));
  return null;
}
