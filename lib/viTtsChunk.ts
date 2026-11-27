/**
 * Chia văn bản tiếng Việt cho Google TTS (giới hạn ~200 ký tự/đoạn):
 * ưu tiên gom theo câu (. ! ? …), tránh ngắt mỗi dấu phẩy như getAllAudioBase64 mặc định.
 */
function splitLongByWords(s: string, maxLen: number): string[] {
  const out: string[] = [];
  let rest = s.trim();
  while (rest.length > maxLen) {
    const slice = rest.slice(0, maxLen);
    const sp = slice.lastIndexOf(" ");
    if (sp >= 40) {
      out.push(rest.slice(0, sp).trim());
      rest = rest.slice(sp).trim();
    } else {
      out.push(rest.slice(0, maxLen));
      rest = rest.slice(maxLen).trim();
    }
  }
  if (rest) out.push(rest);
  return out.filter(Boolean);
}

export function splitVietnameseForTts(text: string, maxLen = 200): string[] {
  const t = text.replace(/\s+/g, " ").trim();
  if (!t) return [];
  if (t.length <= maxLen) return [t];

  const sentences = t.split(/(?<=[.!?…])\s+/).filter(Boolean);
  const chunks: string[] = [];
  let buf = "";

  const flushBuf = () => {
    if (buf) {
      if (buf.length <= maxLen) chunks.push(buf);
      else chunks.push(...splitLongByWords(buf, maxLen));
      buf = "";
    }
  };

  for (const s of sentences) {
    const seg = s.trim();
    if (!seg) continue;
    if (!buf) {
      buf = seg;
      continue;
    }
    const merged = `${buf} ${seg}`;
    if (merged.length <= maxLen) {
      buf = merged;
    } else {
      flushBuf();
      if (seg.length <= maxLen) buf = seg;
      else chunks.push(...splitLongByWords(seg, maxLen));
    }
  }
  flushBuf();

  return chunks.length > 0 ? chunks : splitLongByWords(t, maxLen);
}
