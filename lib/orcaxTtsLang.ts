/**
 * Có chữ cái tiếng Việt → ưu tiên TTS `vi` (tránh locale lỗi / không map → `en` → đọc như tiếng Anh).
 */
export function textLooksLikeVietnamese(text: string): boolean {
  return /[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵĐđ]/i.test(
    text,
  );
}

/**
 * Map BCP-47 → mã ngôn ngữ cho google-tts-api (Google Translate TTS).
 * @see https://cloud.google.com/text-to-speech/docs/languages (gần tương thích)
 */
export function localeToGoogleTtsLang(locale: string): string {
  const l = locale.trim().toLowerCase();
  if (l.startsWith("vi")) return "vi";
  if (l.startsWith("en")) return "en";
  if (l.startsWith("km")) return "km";
  if (l.startsWith("zh-tw") || l.startsWith("zh_hant")) return "zh-TW";
  if (l.startsWith("zh")) return "zh-CN";
  if (l.startsWith("ja")) return "ja";
  if (l.startsWith("ko")) return "ko";
  if (l.startsWith("th")) return "th";
  if (l.startsWith("fr")) return "fr";
  if (l.startsWith("de")) return "de";
  if (l.startsWith("es")) return "es";
  if (l.startsWith("id")) return "id";
  if (l.startsWith("ms")) return "ms";
  return "en";
}
