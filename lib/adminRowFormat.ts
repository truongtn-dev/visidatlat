export function pickRowField(row: Record<string, unknown>, keys: string[]): string {
  for (const k of keys) {
    if (k in row && row[k] != null && String(row[k]).trim() !== "") {
      return String(row[k]);
    }
  }
  return "";
}

export function formatAdminTimestamp(raw: string): string {
  const s = String(raw || "").trim();
  if (!s) return "—";
  const d = new Date(s);
  if (!Number.isNaN(d.getTime())) {
    return new Intl.DateTimeFormat("vi-VN", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(d);
  }
  return s.slice(0, 40);
}

export function maskPhoneAdmin(raw: string): string {
  const digits = String(raw || "").replace(/[^\d]/g, "");
  if (!digits) return "—";
  if (digits.length <= 3) return `***${digits}`;
  return `${"*".repeat(Math.max(3, digits.length - 3))}${digits.slice(-3)}`;
}

export function truncateText(raw: string, max: number): string {
  const s = String(raw || "").replace(/\s+/g, " ").trim();
  if (s.length <= max) return s;
  return `${s.slice(0, max)}…`;
}
