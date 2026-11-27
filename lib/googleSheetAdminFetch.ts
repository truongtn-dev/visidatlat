import { getGoogleSheetsWebhookUrl } from "@/lib/webhook";

const ROW_ARRAY_KEYS = [
  "sessions",
  "rows",
  "data",
  "items",
  "records",
  "results",
  "list",
  "sheetRows",
  "contacts",
  "bookings",
  "entries",
  "scores",
  "lienHe",
  "LienHe",
  "lienhe",
  "lien_he",
  "contactRows",
  "contact_list",
  "messages",
  "formRows",
] as const;

const UNWRAP_KEYS = ["data", "payload", "result", "response", "body", "sheet"] as const;

function stripLeadingJsonNoise(text: string): string {
  const t = text.trim();
  if (t.startsWith(")]}'")) {
    const nl = t.indexOf("\n");
    return (nl >= 0 ? t.slice(nl + 1) : t.slice(4)).trim();
  }
  const m = t.match(/[\[{]/);
  if (m && m.index != null && m.index > 0) return t.slice(m.index);
  return t;
}

function normalizeGridHeader(h: string): string {
  return String(h ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_]/g, "");
}

export function extractRowsFromWebhookJson(
  data: unknown,
  depth = 0,
): { rows: Record<string, unknown>[]; hint?: string } {
  if (depth > 6) return { rows: [] };
  if (data == null) return { rows: [] };
  if (Array.isArray(data)) {
    return {
      rows: data.map((r) =>
        typeof r === "object" && r !== null ? (r as Record<string, unknown>) : {},
      ),
    };
  }
  if (typeof data !== "object") return { rows: [] };

  const d = data as Record<string, unknown>;

  if (typeof d.error === "string" && d.error.trim()) {
    return { rows: [], hint: d.error.trim() };
  }

  for (const key of ROW_ARRAY_KEYS) {
    const arr = d[key];
    if (Array.isArray(arr)) {
      return {
        rows: arr.map((r) =>
          typeof r === "object" && r !== null ? (r as Record<string, unknown>) : {},
        ),
      };
    }
  }

  for (const key of UNWRAP_KEYS) {
    const inner = d[key];
    if (inner != null && typeof inner === "object") {
      const nested = extractRowsFromWebhookJson(inner, depth + 1);
      if (nested.rows.length > 0) return nested;
      if (nested.hint) return nested;
    }
  }

  if (depth < 3) {
    for (const [k, v] of Object.entries(d)) {
      if ((ROW_ARRAY_KEYS as readonly string[]).includes(k)) continue;
      if (
        Array.isArray(v) &&
        v.length > 0 &&
        typeof v[0] === "object" &&
        v[0] !== null &&
        !Array.isArray(v[0])
      ) {
        return {
          rows: v.map((r) =>
            typeof r === "object" && r !== null ? (r as Record<string, unknown>) : {},
          ),
        };
      }
    }
  }

  const values = d.values;
  if (Array.isArray(values) && values.length === 1) {
    return {
      rows: [],
      hint:
        "JSON có `values` nhưng chỉ 1 hàng (tiêu đề) — kiểm tra Apps Script đọc đúng sheet/tab.",
    };
  }
  if (Array.isArray(values) && values.length > 1) {
    const grid = values as unknown[][];
    const headerRow = grid[0].map((h) => String(h ?? "").trim());
    const rows: Record<string, unknown>[] = [];
    for (let r = 1; r < grid.length; r++) {
      const line = grid[r];
      const obj: Record<string, unknown> = {};
      headerRow.forEach((h, i) => {
        if (!h) return;
        const k = normalizeGridHeader(h);
        if (k) obj[k] = line[i];
      });
      rows.push(obj);
    }
    return { rows };
  }

  return {
    rows: [],
    hint:
      "Không tìm thấy mảng dữ liệu trong JSON. Thêm nhánh doGet với action tương ứng trong Apps Script.",
  };
}

export async function fetchSheetRowsForAdmin(
  action: string,
  options?: {
    limit?: number;
    extra?: Record<string, string | undefined>;
    signal?: AbortSignal;
  },
): Promise<{ rows: Record<string, unknown>[]; error?: string }> {
  const WEBHOOK_URL = getGoogleSheetsWebhookUrl();
  const params = new URLSearchParams({ action });
  if (options?.limit != null) params.set("limit", String(options.limit));
  if (options?.extra) {
    for (const [k, v] of Object.entries(options.extra)) {
      if (v != null && v !== "") params.set(k, v);
    }
  }

  const url = `${WEBHOOK_URL}?${params.toString()}`;

  try {
    const response = await fetch(url, {
      method: "GET",
      cache: "no-store",
      signal: options?.signal,
    });
    const text = await response.text();
    let parsed: unknown;
    try {
      const cleaned = stripLeadingJsonNoise(text);
      parsed = cleaned ? JSON.parse(cleaned) : null;
    } catch {
      return {
        rows: [],
        error: `Phản hồi không phải JSON (HTTP ${response.status}). Kiểm tra Web App và action=${action}.`,
      };
    }

    if (!response.ok) {
      return {
        rows: [],
        error: `HTTP ${response.status}: ${typeof parsed === "object" && parsed && "error" in (parsed as object) ? String((parsed as { error?: string }).error) : text.slice(0, 200)}`,
      };
    }

    const { rows, hint } = extractRowsFromWebhookJson(parsed);
    if (rows.length === 0 && hint) {
      return { rows: [], error: hint };
    }
    return { rows };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return { rows: [] };
    }
    console.error("fetchSheetRowsForAdmin:", action, error);
    return {
      rows: [],
      error: error instanceof Error ? error.message : "Lỗi mạng khi gọi Google Sheets.",
    };
  }
}

const ADMIN_LIST_LIMIT = 800;

async function fetchAdminSheetPrimaryFallback(
  primaryAction: string,
  fallbackAction: string,
): Promise<{ rows: Record<string, unknown>[]; error?: string }> {
  const ac = new AbortController();
  const primaryPromise = fetchSheetRowsForAdmin(primaryAction, {
    limit: ADMIN_LIST_LIMIT,
  });
  const fallbackPromise = fetchSheetRowsForAdmin(fallbackAction, {
    limit: ADMIN_LIST_LIMIT,
    signal: ac.signal,
  });

  const primary = await primaryPromise;
  if (primary.rows.length > 0) {
    ac.abort();
    return primary;
  }

  const fallback = await fallbackPromise;
  if (fallback.rows.length > 0) return fallback;
  return {
    rows: [],
    error: fallback.error || primary.error,
  };
}

export function normalizeScoresArray(data: unknown): Record<string, unknown>[] {
  if (Array.isArray(data)) return data as Record<string, unknown>[];
  if (data && typeof data === "object") {
    const o = data as Record<string, unknown>;
    for (const k of ["scores", "rows", "data", "records", "items", "results", "list"]) {
      const v = o[k];
      if (Array.isArray(v)) return v as Record<string, unknown>[];
    }
  }
  return [];
}

export async function fetchLienHeAdminRows() {
  return fetchAdminSheetPrimaryFallback("getLienHe", "getContacts");
}

export async function fetchDatLichAdminRows() {
  return fetchAdminSheetPrimaryFallback("getDatLich", "getBookings");
}

export async function fetchKhacAdminRows() {
  return fetchAdminSheetPrimaryFallback("getKhac", "getOther");
}

export async function fetchAdminScores(): Promise<{
  rows: Record<string, unknown>[];
  error?: string;
}> {
  const WEBHOOK_URL = getGoogleSheetsWebhookUrl();
  try {
    const response = await fetch(`${WEBHOOK_URL}?action=getScores`, {
      method: "GET",
      cache: "no-store",
    });
    const text = await response.text();
    let parsed: unknown;
    try {
      const cleaned = stripLeadingJsonNoise(text);
      parsed = cleaned ? JSON.parse(cleaned) : null;
    } catch {
      return {
        rows: [],
        error: `Phản hồi không phải JSON (HTTP ${response.status}). Kiểm tra action=getScores.`,
      };
    }
    if (!response.ok) {
      return {
        rows: [],
        error: `HTTP ${response.status}: ${text.slice(0, 200)}`,
      };
    }
    const rows = normalizeScoresArray(parsed);
    return { rows };
  } catch (error) {
    return {
      rows: [],
      error: error instanceof Error ? error.message : "Lỗi mạng.",
    };
  }
}
