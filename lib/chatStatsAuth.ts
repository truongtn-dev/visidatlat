import { createHmac, randomBytes, timingSafeEqual } from "crypto";

export const ADMIN_HEADER_KEY = "x-chat-admin-key";
export const ADMIN_COOKIE_NAME = "visi_admin_session";
const ADMIN_SESSION_MAX_AGE_SECONDS = 60 * 60 * 12;

function parseAdminKeys() {
  const csv = process.env.CHAT_STATS_ADMIN_KEYS?.trim() || "";
  if (csv) {
    return csv
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);
  }

  const single = process.env.CHAT_STATS_ADMIN_KEY?.trim() || "";
  return single ? [single] : [];
}

export function getConfiguredAdminKeys() {
  return parseAdminKeys();
}

export function isValidAdminKey(candidate: string | null | undefined) {
  const probe = Buffer.from((candidate || "").trim());
  if (!probe.length) return false;

  return getConfiguredAdminKeys().some((key) => {
    const reference = Buffer.from(key);
    if (reference.length !== probe.length) return false;
    return timingSafeEqual(reference, probe);
  });
}

function getCookieSecret() {
  return (
    process.env.CHAT_STATS_COOKIE_SECRET?.trim() ||
    getConfiguredAdminKeys()[0] ||
    ""
  );
}

function sign(payload: string) {
  const secret = getCookieSecret();
  if (!secret) return "";
  return createHmac("sha256", secret).update(payload).digest("hex");
}

export function createAdminSessionToken() {
  const ts = Date.now().toString();
  const nonce = randomBytes(8).toString("hex");
  const payload = `${ts}.${nonce}`;
  const signature = sign(payload);
  if (!signature) return "";
  return `${payload}.${signature}`;
}

export function verifyAdminSessionToken(token: string | null | undefined) {
  const raw = (token || "").trim();
  if (!raw) return false;

  const parts = raw.split(".");
  if (parts.length !== 3) return false;

  const payload = `${parts[0]}.${parts[1]}`;
  const providedSignature = parts[2];
  const expectedSignature = sign(payload);
  if (!expectedSignature) return false;

  const provided = Buffer.from(providedSignature);
  const expected = Buffer.from(expectedSignature);
  if (provided.length !== expected.length) return false;
  if (!timingSafeEqual(provided, expected)) return false;

  const issuedAt = Number(parts[0]);
  if (!Number.isFinite(issuedAt)) return false;

  const ageMs = Date.now() - issuedAt;
  if (ageMs < 0) return false;
  if (ageMs > ADMIN_SESSION_MAX_AGE_SECONDS * 1000) return false;

  return true;
}

export function extractAdminKeyFromRequest(req: Request) {
  const headerKey = req.headers.get(ADMIN_HEADER_KEY);
  if (headerKey && headerKey.trim()) return headerKey.trim();
  return "";
}

export function extractAdminSessionFromRequest(req: Request) {
  const cookieHeader = req.headers.get("cookie") || "";
  const parts = cookieHeader.split(";").map((part) => part.trim());
  const row = parts.find((part) => part.startsWith(`${ADMIN_COOKIE_NAME}=`));
  if (!row) return "";
  return decodeURIComponent(row.slice(ADMIN_COOKIE_NAME.length + 1));
}

export function getAdminSessionMaxAgeSeconds() {
  return ADMIN_SESSION_MAX_AGE_SECONDS;
}
