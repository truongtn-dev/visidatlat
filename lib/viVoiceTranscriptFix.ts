/**
 * Sửa lỗi nhận dạng giọng phổ biến của Web Speech (Chrome) với tiếng Việt —
 * engine không có từ điển VISI / chuyên ngành nên hay nhầm âm gần giống.
 * Chỉ gọi khi đang nhận diện theo locale `vi*`.
 */
export function normalizeVietnameseVoiceTranscript(raw: string): string {
  let s = raw.trim();
  if (!s) return s;

  const pairs: [RegExp, string][] = [
    [/máy\s+chống\s+tâm/gi, "máy chấm tâm"],
    [/máy chống tâm/gi, "máy chấm tâm"],
    [/bệnh\s+viện\s+p\s*c\b/gi, "bệnh viện VISI"],
    [/bệnh\s+viện\s+p\.?\s*c\.?/gi, "bệnh viện VISI"],
    [/bệnh viện pc\b/gi, "bệnh viện VISI"],
    [/bệnh viện\s+vs\b/gi, "bệnh viện VISI"],
  ];

  for (const [re, rep] of pairs) {
    s = s.replace(re, rep);
  }

  return s;
}
