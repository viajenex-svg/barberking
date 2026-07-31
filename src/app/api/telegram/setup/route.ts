import { NextRequest, NextResponse } from "next/server";

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "";
const TELEGRAM_WEBHOOK_SECRET = process.env.TELEGRAM_WEBHOOK_SECRET || "";

export const dynamic = "force-dynamic";

/**
 * Registra o webhook do Telegram apontando para este app.
 * O webhook é necessário para capturar o chat_id do cliente quando ele
 * clica no link de ativação (t.me/<bot>?start=<appointmentId>).
 *
 * Ex.: GET /api/telegram/setup
 */
export async function GET(request: NextRequest) {
  if (!TELEGRAM_BOT_TOKEN) {
    return NextResponse.json(
      { success: false, error: "TELEGRAM_BOT_TOKEN não configurado" },
      { status: 400 }
    );
  }

  try {
    // Descobre a URL base do app (Vercel ou local)
    const { searchParams } = new URL(request.url);
    const appUrl =
      searchParams.get("url") ||
      process.env.NEXT_PUBLIC_APP_URL ||
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

    const webhookUrl = `${appUrl.replace(/\/+$/, "")}/api/telegram/webhook`;

    const params = new URLSearchParams({ url: webhookUrl });
    if (TELEGRAM_WEBHOOK_SECRET) {
      params.set("secret_token", TELEGRAM_WEBHOOK_SECRET);
    }

    const res = await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/setWebhook?${params.toString()}`
    );
    const data = await res.json();

    if (!data.ok) {
      return NextResponse.json(
        { success: false, error: JSON.stringify(data) },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      webhookUrl,
      description: data.description || "",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
