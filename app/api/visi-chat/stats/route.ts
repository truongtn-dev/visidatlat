import { NextResponse } from "next/server";
import { getTopVisiQuestionStats } from "../../../../lib/visiChatStats";
import {
  extractAdminKeyFromRequest,
  extractAdminSessionFromRequest,
  getConfiguredAdminKeys,
  isValidAdminKey,
  verifyAdminSessionToken,
} from "../../../../lib/chatStatsAuth";

export async function GET(req: Request) {
  const configuredAdminKeys = getConfiguredAdminKeys();
  const providedKey = extractAdminKeyFromRequest(req);
  const sessionToken = extractAdminSessionFromRequest(req);

  if (!configuredAdminKeys.length) {
    return NextResponse.json(
      {
        ok: false,
        error: "CHAT_STATS_ADMIN_KEY(S) is not configured.",
      },
      { status: 503 },
    );
  }

  const hasValidHeaderKey = isValidAdminKey(providedKey);
  const hasValidSession = verifyAdminSessionToken(sessionToken);

  if (!hasValidHeaderKey && !hasValidSession) {
    return NextResponse.json(
      {
        ok: false,
        error: "Unauthorized",
      },
      { status: 401 },
    );
  }

  const { searchParams } = new URL(req.url);
  const limitParam = Number(searchParams.get("limit") || "20");
  const limit = Number.isFinite(limitParam)
    ? Math.max(1, Math.min(100, Math.floor(limitParam)))
    : 20;

  const items = getTopVisiQuestionStats(limit);
  return NextResponse.json({ ok: true, items, total: items.length });
}
