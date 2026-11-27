/** Ưu tiên biến server (không lộ ra client) — trùng Sheet với deployment GAS thật. */
export function getGoogleSheetsWebhookUrl(): string {
  return (
    process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim() ||
    process.env.NEXT_PUBLIC_GOOGLE_SHEETS_WEBHOOK_URL?.trim() ||
    ""
  );
}

export async function sendToGoogleSheets(data: any) {
  const WEBHOOK_URL = getGoogleSheetsWebhookUrl();
  if (!WEBHOOK_URL) {
    console.error("GOOGLE_SHEETS_WEBHOOK_URL is not configured");
    return { ok: false, error: "Google Sheets webhook URL is not configured" };
  }

  try {
    // Sending JSON as text/plain + no-cors is the "magic combo" for Google Apps Script.
    // It avoids CORS preflight and keeps the JSON body intact.
    await fetch(WEBHOOK_URL, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify({
        timestamp: new Date().toISOString(),
        ...data
      }),
      keepalive: true,
    });

    return { ok: true };
  } catch (error) {
    console.error("Critical error sending to Google Sheets:", error);
    return { ok: false, error };
  }
}
export async function fetchScoresFromGoogleSheets() {
  const WEBHOOK_URL = getGoogleSheetsWebhookUrl();
  if (!WEBHOOK_URL) return [];

  try {
    const response = await fetch(WEBHOOK_URL + "?action=getScores", {
      method: "GET",
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching scores:", error);
    return [];
  }
}

export type AEyeSessionFilters = {
  hospitalId?: string;
  patientId?: string;
  sessionId?: string;
  limit?: number;
};

export type AEyeSessionsFetchResult = {
  sessions: any[];
  /** Lỗi đọc/ghi nhận payload — hiển thị trên admin thay vì list trống âm thầm */
  error?: string;
};

function pickField(
  row: Record<string, unknown>,
  ...keys: string[]
): unknown {
  for (const k of keys) {
    if (k in row && row[k] != null && String(row[k]).trim() !== "") {
      return row[k];
    }
  }
  return undefined;
}

/** GAS / Sheet có thể trả camelCase; UI admin dùng key thường (hospitalid, …). */
function normalizeAEyeSessionRow(
  raw: Record<string, unknown>,
): Record<string, unknown> {
  const timestamp =
    pickField(raw, "timestamp", "Timestamp", "date", "Date", "TIME") ?? "";
  const hospitalid = String(
    pickField(raw, "hospitalid", "hospitalId", "Hospital_ID", "Hospital ID") ??
      "",
  );
  const patientid = String(
    pickField(raw, "patientid", "patientId", "Patient_ID", "Patient ID") ?? "",
  );
  const patientname = String(
    pickField(raw, "patientname", "patientName", "Patient_Name", "Name") ?? "",
  );
  const phone = String(pickField(raw, "phone", "Phone", "SĐT", "SDT") ?? "");
  const sessionid = String(
    pickField(raw, "sessionid", "sessionId", "Session_ID", "Session ID") ?? "",
  );
  const status = String(pickField(raw, "status", "Status") ?? "");
  const summary = String(pickField(raw, "summary", "Summary", "Tom_tat") ?? "");
  const moduleName = String(
    pickField(raw, "module", "moduleName", "Module") ?? "",
  );
  const metrics_json = pickField(
    raw,
    "metrics_json",
    "metricsJson",
    "Metrics_JSON",
    "Metrics",
  );
  const metadata = pickField(raw, "metadata", "Metadata", "Ghi_chu");
  const rawJson = pickField(raw, "raw", "rawJson", "Original_JSON");

  return {
    ...raw,
    timestamp,
    hospitalid,
    patientid,
    patientname,
    phone,
    sessionid,
    status,
    summary,
    module: moduleName,
    metrics_json,
    metadata,
    raw: rawJson ?? raw.raw,
  };
}

/** Apps Script thường trả `{ sessions: [...] }` thay vì mảng trần; đôi khi là `rows` / `data`. */
function extractSessionsArray(data: unknown): {
  rows: Record<string, unknown>[];
  hint?: string;
} {
  if (data == null) return { rows: [] };
  if (Array.isArray(data)) {
    return {
      rows: data.map((r) =>
        normalizeAEyeSessionRow(
          typeof r === "object" && r !== null
            ? (r as Record<string, unknown>)
            : {},
        ),
      ),
    };
  }
  if (typeof data !== "object") return { rows: [] };

  const d = data as Record<string, unknown>;

  if (typeof d.error === "string" && d.error.trim()) {
    return { rows: [], hint: d.error.trim() };
  }

  const arrays = [d.sessions, d.rows, d.data, d.items, d.records, d.results];
  for (const arr of arrays) {
    if (Array.isArray(arr)) {
      return {
        rows: arr.map((r) =>
          normalizeAEyeSessionRow(
            typeof r === "object" && r !== null
              ? (r as Record<string, unknown>)
              : {},
          ),
        ),
      };
    }
  }

  // 2D values: hàng 0 = header (Google Sheets API style)
  const values = d.values;
  if (Array.isArray(values) && values.length > 1) {
    const grid = values as unknown[][];
    const headerRow = grid[0].map((h) => String(h ?? "").trim());
    const normKey = (h: string) => {
      const s = h.toLowerCase().replace(/[\s_]+/g, "");
      if (s.includes("hospital")) return "hospitalid";
      if (s.includes("patient") && s.includes("name")) return "patientname";
      if (s.includes("patient") && (s.includes("id") || s === "mabn"))
        return "patientid";
      if (s.includes("session")) return "sessionid";
      if (s === "phone" || s.includes("sđt") || s.includes("sdt"))
        return "phone";
      if (s.includes("status") || s.includes("trạngthái")) return "status";
      if (s.includes("summary") || s.includes("tom")) return "summary";
      if (s.includes("timestamp") || s === "date" || s.includes("thời"))
        return "timestamp";
      return s;
    };
    const rows: Record<string, unknown>[] = [];
    for (let r = 1; r < grid.length; r++) {
      const line = grid[r];
      const obj: Record<string, unknown> = {};
      headerRow.forEach((h, i) => {
        if (!h) return;
        obj[normKey(h)] = line[i];
      });
      rows.push(normalizeAEyeSessionRow(obj));
    }
    return { rows };
  }

  return {
    rows: [],
    hint: "Không tìm thấy mảng sessions trong JSON (kiểm tra doGet action=getSessions).",
  };
}

export type AEyePatientIdentityPayload = {
  hospitalId: string;
  phone: string;
  patientName?: string;
};

export async function fetchAEyeSessionsFromGoogleSheets(
  filters: AEyeSessionFilters = {},
): Promise<AEyeSessionsFetchResult> {
  const WEBHOOK_URL = getGoogleSheetsWebhookUrl();

  const params = new URLSearchParams({ action: "getSessions" });
  if (filters.hospitalId) params.set("hospitalId", filters.hospitalId);
  if (filters.patientId) params.set("patientId", filters.patientId);
  if (filters.sessionId) params.set("sessionId", filters.sessionId);
  if (typeof filters.limit === "number") params.set("limit", String(filters.limit));

  const url = `${WEBHOOK_URL}?${params.toString()}`;

  try {
    const response = await fetch(url, {
      method: "GET",
      cache: "no-store",
    });

    const text = await response.text();
    let parsed: unknown;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      return {
        sessions: [],
        error: `Phản hồi không phải JSON (HTTP ${response.status}). Kiểm tra Web App và action=getSessions.`,
      };
    }

    if (!response.ok) {
      return {
        sessions: [],
        error: `HTTP ${response.status}: ${typeof parsed === "object" && parsed && "error" in (parsed as object) ? String((parsed as { error?: string }).error) : text.slice(0, 200)}`,
      };
    }

    const { rows, hint } = extractSessionsArray(parsed);
    if (rows.length === 0 && hint) {
      return {
        sessions: [],
        error: hint,
      };
    }

    return { sessions: rows };
  } catch (error) {
    console.error("Error fetching A-Eye sessions:", error);
    return {
      sessions: [],
      error: error instanceof Error ? error.message : "Lỗi mạng khi gọi Google Sheets.",
    };
  }
}

export async function getOrCreateAEyePatientIdFromGoogleSheets(payload: AEyePatientIdentityPayload) {
  const WEBHOOK_URL = getGoogleSheetsWebhookUrl();

  const params = new URLSearchParams({
    action: "getOrCreatePatient",
    hospitalId: payload.hospitalId || "",
    phone: payload.phone || "",
  });
  if (payload.patientName) params.set("patientName", payload.patientName);

  try {
    const response = await fetch(`${WEBHOOK_URL}?${params.toString()}`, {
      method: "GET",
      cache: "no-store",
    });
    const data = await response.json();
    const patientId =
      data?.patientId ||
      data?.patientid ||
      data?.data?.patientId ||
      data?.data?.patientid ||
      "";
    return {
      ok: Boolean(patientId),
      patientId: typeof patientId === "string" ? patientId : String(patientId || ""),
      raw: data,
    };
  } catch (error) {
    console.error("Error getOrCreate patient ID:", error);
    return { ok: false, patientId: "", raw: null };
  }
}
