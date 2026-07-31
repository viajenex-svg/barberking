import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "";
const TELEGRAM_WEBHOOK_SECRET = process.env.TELEGRAM_WEBHOOK_SECRET || "";
const BARBER_SHOP_NAME = "BarberKing";

export const dynamic = "force-dynamic";

/**
 * Webhook do Telegram.
 *
 * Fluxo: o cliente agenda → recebe o link https://t.me/<bot>?start=<appointmentId>
 * → clica no link → envia /start <appointmentId> para o bot → o Telegram chama
 * este webhook com o chat_id do cliente → salvamos o chat_id no agendamento.
 * A partir daí, confirmação e lembretes são enviados direto para o cliente.
 */
export async function POST(request: NextRequest) {
  // Segurança opcional: validar o secret token do Telegram
  if (TELEGRAM_WEBHOOK_SECRET) {
    const secret = request.headers.get("x-telegram-bot-api-secret-token");
    if (secret !== TELEGRAM_WEBHOOK_SECRET) {
      return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
    }
  }

  try {
    const update = await request.json();
    const message = update?.message || update?.edited_message;
    const text = message?.text || "";
    const chatId = message?.chat?.id;

    // Responde rápido para o Telegram não reenviar
    const respond = () => NextResponse.json({ ok: true });

    if (!chatId || !text.startsWith("/start")) {
      return respond();
    }

    // Formato esperado: "/start <appointmentId>"
    const parts = text.split(/\s+/);
    const appointmentId = (parts[1] || "").trim();

    if (!appointmentId) {
      return respond();
    }

    console.log(`[Telegram Webhook] Cliente (chat ${chatId}) ativou notificações para agendamento ${appointmentId}`);

    // Salvar chat_id no agendamento (Supabase)
    let saved = false;
    if (supabaseUrl && supabaseAnonKey) {
      const supabase = createClient(supabaseUrl, supabaseAnonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      // .select() garante que só marcamos como salvo se o agendamento realmente existir
      // (o Supabase não retorna erro ao atualizar 0 linhas)
      const { data, error } = await supabase
        .from("appointments")
        .update({ client_telegram_chat_id: String(chatId) })
        .eq("id", appointmentId)
        .select("id");

      if (!error && data && data.length > 0) saved = true;
      else {
        console.error(
          "[Telegram Webhook] Agendamento não encontrado ou erro ao salvar chat_id:",
          error?.message || "0 linhas atualizadas"
        );
      }
    }

    // Confirmar para o cliente que as notificações foram ativadas (só se salvou)
    if (saved && TELEGRAM_BOT_TOKEN) {
      try {
        await fetch(
          `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: chatId,
              parse_mode: "HTML",
              text:
                `✅ <b>Notificações ativadas - ${BARBER_SHOP_NAME}</b> 🪒\n\n` +
                `Olá! A partir de agora você receberá aqui a confirmação e os lembretes dos seus agendamentos. 🙌`,
            }),
          }
        );
      } catch (e) {
        console.error("[Telegram Webhook] Erro ao confirmar ativação:", e);
      }
    } else if (!saved) {
      console.warn(
        "[Telegram Webhook] Chat_id não foi salvo (Supabase não configurado ou agendamento não encontrado). Sem confirmação enviada."
      );
    }

    return NextResponse.json({ ok: true, saved });
  } catch (error: any) {
    console.error("[Telegram Webhook] Erro:", error);
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
}
