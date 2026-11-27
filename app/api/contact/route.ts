import { NextResponse } from "next/server";
import { getGoogleSheetsWebhookUrl } from "@/lib/webhook";

type ContactPayload = {
  interests?: string[];
  name?: string;
  phone?: string;
  email?: string;
  message?: string;
};

function asCleanString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as ContactPayload;

    const name = asCleanString(body.name);
    const phone = asCleanString(body.phone);
    const email = asCleanString(body.email);
    const message = asCleanString(body.message);
    const interests = Array.isArray(body.interests)
      ? body.interests.filter(
          (item): item is string =>
            typeof item === "string" && item.trim().length > 0,
        )
      : [];

    if (!name || !phone || !email) {
      return NextResponse.json(
        { ok: false, error: "Missing required fields" },
        { status: 400 },
      );
    }

    const webhookUrl = getGoogleSheetsWebhookUrl();
    if (!webhookUrl?.trim()) {
      console.error("Google Sheets webhook URL is not configured");
      return NextResponse.json(
        { ok: false, error: "Webhook not configured" },
        { status: 500 },
      );
    }

    const payload = {
      timestamp: new Date().toISOString(),
      source: "orcax-contact-form",
      name,
      phone,
      email,
      message,
      interests,
      interestsText: interests.join(", "),
    };

    const webhookPayload = {
      timestamp: payload.timestamp,
      source: payload.source,
      name: payload.name,
      phone: payload.phone,
      email: payload.email,
      message: payload.message,
      interests: payload.interests,
      interestsText: payload.interestsText,
    };

    let webhookRes = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(webhookPayload),
      cache: "no-store",
    });

    // Fallback for Apps Script endpoints configured to read e.parameter (form-urlencoded)
    if (!webhookRes.ok) {
      const formBody = new URLSearchParams({
        timestamp: payload.timestamp,
        source: payload.source,
        name: payload.name,
        phone: payload.phone,
        email: payload.email,
        message: payload.message,
        interestsText: payload.interestsText,
      });

      webhookRes = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        },
        body: formBody.toString(),
        cache: "no-store",
      });
    }

    if (!webhookRes.ok) {
      const detail = await webhookRes.text();
      console.error("Google Sheets webhook failed", webhookRes.status, detail);

      if (webhookRes.status === 401 || webhookRes.status === 403) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Webhook unauthorized. Set Google Apps Script Web App access to Anyone and redeploy.",
            status: webhookRes.status,
          },
          { status: 502 },
        );
      }

      return NextResponse.json(
        { ok: false, error: "Webhook request failed", detail },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Contact API error", error);
    return NextResponse.json(
      { ok: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}
