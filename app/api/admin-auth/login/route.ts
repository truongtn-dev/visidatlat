import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  getAdminSessionMaxAgeSeconds,
  getConfiguredAdminKeys,
  isValidAdminKey,
} from "../../../../lib/chatStatsAuth";

type LoginBody = {
  key?: string;
};

export async function POST(req: Request) {
  try {
    const keys = getConfiguredAdminKeys();
    if (!keys.length) {
      return NextResponse.json(
        {
          ok: false,
          error: "CHAT_STATS_ADMIN_KEY(S) is not configured.",
        },
        { status: 503 },
      );
    }

    const body = (await req.json()) as LoginBody;
    const key = typeof body.key === "string" ? body.key.trim() : "";

    if (!isValidAdminKey(key)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Invalid admin key.",
        },
        { status: 401 },
      );
    }

    const token = createAdminSessionToken();
    if (!token) {
      return NextResponse.json(
        {
          ok: false,
          error: "Cannot create session token. Check CHAT_STATS_COOKIE_SECRET.",
        },
        { status: 500 },
      );
    }

    const response = NextResponse.json({ ok: true });
    response.cookies.set({
      name: ADMIN_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: getAdminSessionMaxAgeSeconds(),
    });

    return response;
  } catch (error) {
    console.error("Admin login error", error);
    return NextResponse.json(
      { ok: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}
