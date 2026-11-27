import { NextResponse } from "next/server";
import { getGoogleSheetsWebhookUrl } from "@/lib/webhook";

type GeneralContactPayload = {
  topic?: string;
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
    const body = (await req.json()) as GeneralContactPayload;

    const topic = asCleanString(body.topic);
    const name = asCleanString(body.name);
    const phone = asCleanString(body.phone);
    const email = asCleanString(body.email);
    const message = asCleanString(body.message);

    if (!topic || !name || !email || !message) {
      return NextResponse.json(
        { ok: false, error: "Missing required fields" },
        { status: 400 },
      );
    }

    const webhookUrl = getGoogleSheetsWebhookUrl();
    if (!webhookUrl?.trim()) {
      console.error("Google Sheets webhook URL is not configured");
      return NextResponse.json(
        {
          ok: false,
          error:
            "Webhook not configured. Set GOOGLE_SHEETS_WEBHOOK_URL or NEXT_PUBLIC_GOOGLE_SHEETS_WEBHOOK_URL.",
        },
        { status: 500 },
      );
    }

    const payload = {
      timestamp: new Date().toISOString(),
      source: "orcax-general-contact",
      topic,
      name,
      phone,
      email,
      message,
    };

    let webhookRes = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    if (!webhookRes.ok) {
      const formBody = new URLSearchParams(payload as Record<string, string>);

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
    console.error("General contact API error", error);
    return NextResponse.json(
      { ok: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}
