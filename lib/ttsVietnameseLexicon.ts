/**
 * Chuẩn hóa văn bản trước TTS tiếng Việt: tên thương hiệu viết Latin thường bị đọc từng chữ.
 */
export function normalizeVietnameseTtsBrands(text: string): string {
  let s = text;
  /** OrcaX — đọc “Ô ca ít”, tránh đánh vần từng chữ Latin. */
  s = s.replace(/\bOrcaX\b/gi, "Ô ca ít");
  /** Hệ thống VISI — đọc “Vi si”, tránh “vê ai ét i”. */
  s = s.replace(/\bVISI\b/gi, "Vi si");
  return s;
}
