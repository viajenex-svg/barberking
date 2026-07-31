// ============================================
// BARBERKING - Serviço de Notificações
// Suporta: Email (Resend) + Telegram (Bot API)
// 100% gratuito e sem limites no Telegram
// ============================================

import type { Appointment } from "@/types";

// ==================== CONFIGURAÇÕES ====================

const RESEND_API_KEY =
  process.env.RESEND_API_KEY || "";

// Telegram Bot (gratuito e ilimitado)
const TELEGRAM_BOT_TOKEN =
  process.env.TELEGRAM_BOT_TOKEN || "";
const TELEGRAM_CHAT_ID =
  process.env.TELEGRAM_CHAT_ID || "";
const TELEGRAM_BOT_USERNAME =
  process.env.TELEGRAM_BOT_USERNAME || "";

// O webhook do Telegram só persiste o chat_id do cliente via Supabase,
// então o envio direto ao cliente exige Supabase configurado.
const SUPABASE_CONFIGURED =
  !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

const FROM_EMAIL =
  process.env.NOTIFICATION_FROM_EMAIL || "naoresponda@barberking.com.br";
// Email do ADM/dono da barbearia para receber avisos de novos cadastros
const ADMIN_NOTIFICATION_EMAIL =
  process.env.ADMIN_NOTIFICATION_EMAIL || "";
// URL pública da app (usada em links e imagens dos emails)
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://barberking-wheat.vercel.app";
const BARBER_SHOP_NAME = "BarberKing";
const BARBER_SHOP_ADDRESS =
  process.env.BARBER_SHOP_ADDRESS || "Rua Augusta, 1500 - São Paulo, SP";

// ==================== HELPERS ====================

function formatDate(dateStr: string): string {
  return new Date(dateStr + "T12:00:00").toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatPrice(price: number): string {
  return `R$ ${price.toFixed(2).replace(".", ",")}`;
}

// Escapa caracteres especiais HTML para o parse_mode "HTML" do Telegram
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// ==================== EMAIL (Resend) ====================

function buildConfirmationEmailHtml(apt: Appointment): string {
  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center" style="padding:40px 16px">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08)">
          
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#c2410c,#d97706);padding:32px;text-align:center">
              <img src="${APP_URL}/logo.png" width="64" height="64" alt="${BARBER_SHOP_NAME}" style="border-radius:12px;margin-bottom:8px" />
              <h1 style="color:#ffffff;font-size:24px;font-weight:700;margin:0;font-family:Georgia,serif">${BARBER_SHOP_NAME}</h1>
              <p style="color:#fef3c7;font-size:14px;margin:4px 0 0">Barbearia Premium</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px">
              <div style="text-align:center;margin-bottom:24px">
                <div style="width:64px;height:64px;border-radius:50%;background:#d1fae5;display:inline-flex;align-items:center;justify-content:center;margin-bottom:16px">
                  <span style="font-size:32px">✅</span>
                </div>
                <h2 style="font-size:20px;font-weight:700;color:#111827;margin:0 0 4px">Agendamento Confirmado!</h2>
                <p style="font-size:14px;color:#6b7280;margin:0">Seu horário foi reservado com sucesso.</p>
              </div>

              <!-- Details Card -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;border-radius:12px;padding:20px;margin-bottom:24px">
                <tr>
                  <td style="padding:8px 0;border-bottom:1px solid #e5e7eb">
                    <span style="font-size:12px;color:#9ca3af;display:block">Serviço</span>
                    <span style="font-size:14px;font-weight:600;color:#111827">${apt.serviceName}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:8px 0;border-bottom:1px solid #e5e7eb">
                    <span style="font-size:12px;color:#9ca3af;display:block">Barbeiro</span>
                    <span style="font-size:14px;font-weight:600;color:#111827">${apt.barberName}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:8px 0;border-bottom:1px solid #e5e7eb">
                    <span style="font-size:12px;color:#9ca3af;display:block">Data</span>
                    <span style="font-size:14px;font-weight:600;color:#111827">${formatDate(apt.date)}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:8px 0;border-bottom:1px solid #e5e7eb">
                    <span style="font-size:12px;color:#9ca3af;display:block">Horário</span>
                    <span style="font-size:14px;font-weight:600;color:#111827">${apt.time}h</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:8px 0">
                    <span style="font-size:12px;color:#9ca3af;display:block">Valor</span>
                    <span style="font-size:16px;font-weight:700;color:#c2410c">${formatPrice(apt.servicePrice)}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:8px 0">
                    <span style="font-size:12px;color:#9ca3af;display:block">Pagamento</span>
                    <span style="font-size:14px;font-weight:600;color:${apt.paymentStatus === "pending" ? "#b45309" : apt.paymentStatus === "paid" ? "#047857" : "#111827"}">${paymentLine(apt)}</span>
                  </td>
                </tr>
              </table>

              <!-- PIX pendente -->
              ${
                apt.paymentStatus === "pending" && apt.paymentPixCopyPaste
                  ? `<table width="100%" cellpadding="0" cellspacing="0" style="background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:16px;margin-bottom:24px">
                <tr>
                  <td style="text-align:center">
                    <p style="font-size:13px;color:#92400e;margin:0 0 8px"><strong>💳 PIX aguardando confirmação</strong></p>
                    <p style="font-size:12px;color:#92400e;margin:0 0 12px">Pague pelo app do seu banco usando o código abaixo (copia e cola). Assim que o pagamento for confirmado, avisaremos você.</p>
                    <table width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px dashed #d97706;border-radius:8px;padding:12px">
                      <tr>
                        <td style="font-size:11px;color:#78350f;word-break:break-all;font-family:monospace">${apt.paymentPixCopyPaste}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>`
                  : ""
              }

              <!-- Ativar Telegram -->
              ${
                getTelegramActivationLink(apt.id)
                  ? `<table width="100%" cellpadding="0" cellspacing="0" style="background:#e0f2fe;border:1px solid #bae6fd;border-radius:12px;padding:16px;margin-bottom:24px">
                <tr>
                  <td style="text-align:center">
                    <p style="font-size:13px;color:#0369a1;margin:0 0 12px"><strong>📲 Receba os avisos no Telegram</strong><br/>Ative para receber a confirmação e o lembrete direto no seu Telegram.</p>
                    <a href="${getTelegramActivationLink(apt.id)}" style="display:inline-block;background:#0ea5e9;color:#ffffff;text-decoration:none;padding:10px 20px;border-radius:8px;font-size:13px;font-weight:600">📲 Ativar notificações no Telegram</a>
                  </td>
                </tr>
              </table>`
                  : ""
              }

              <!-- Info -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#fef3c7;border-radius:12px;padding:16px;margin-bottom:24px">
                <tr>
                  <td>
                    <p style="font-size:13px;color:#92400e;margin:0">
                      🔔 Enviaremos um lembrete 24h antes do seu horário. 
                      Caso precise cancelar ou reagendar, entre em contato pelo email ou Telegram da barbearia.
                    </p>
                  </td>
                </tr>
              </table>

              <!-- Info Bar -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="text-align:center;border-top:1px solid #e5e7eb;padding-top:16px">
                    <p style="font-size:12px;color:#9ca3af;margin:0 0 4px">📍 ${BARBER_SHOP_ADDRESS}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildWelcomeEmailHtml(clientName: string): string {
  // Nome vem do perfil Google (controlado pelo usuário) — escapar para evitar XSS no email
  const firstName = escapeHtml(clientName.trim().split(/\s+/)[0] || "");
  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center" style="padding:40px 16px">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08)">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#c2410c,#d97706);padding:32px;text-align:center">
              <img src="${APP_URL}/logo.png" width="64" height="64" alt="${BARBER_SHOP_NAME}" style="border-radius:12px;margin-bottom:8px" />
              <h1 style="color:#ffffff;font-size:24px;font-weight:700;margin:0;font-family:Georgia,serif">${BARBER_SHOP_NAME}</h1>
              <p style="color:#fef3c7;font-size:14px;margin:4px 0 0">Barbearia Premium</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px">
              <div style="text-align:center;margin-bottom:24px">
                <div style="width:72px;height:72px;border-radius:50%;background:#d1fae5;display:inline-flex;align-items:center;justify-content:center;margin-bottom:16px">
                  <span style="font-size:36px">🎉</span>
                </div>
                <h2 style="font-size:22px;font-weight:700;color:#111827;margin:0 0 4px">Cadastro realizado com sucesso!</h2>
                <p style="font-size:14px;color:#6b7280;margin:0">Bem-vindo(a) à família ${BARBER_SHOP_NAME}</p>
              </div>

              ${firstName ? `<table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px">
                <tr>
                  <td style="text-align:center">
                    <p style="font-size:16px;color:#111827;margin:0">Olá, <strong>${firstName}</strong>! 👋</p>
                  </td>
                </tr>
              </table>` : ""}

              <table width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;border-radius:12px;padding:20px;margin-bottom:24px">
                <tr>
                  <td style="padding:4px 0">
                    <p style="font-size:14px;color:#4b5563;margin:0 0 12px;line-height:1.6">
                      Seu cadastro foi criado com sucesso. Agora você pode aproveitar tudo o que preparamos para você:
                    </p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:8px 0;border-bottom:1px solid #e5e7eb">
                    <span style="font-size:14px;color:#111827">✂️ <strong>Agende seu horário online</strong> em poucos cliques</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:8px 0;border-bottom:1px solid #e5e7eb">
                    <span style="font-size:14px;color:#111827">💳 <strong>Pague com PIX</strong> direto pela página de agendamento</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:8px 0;border-bottom:1px solid #e5e7eb">
                    <span style="font-size:14px;color:#111827">📲 <strong>Receba lembretes</strong> por email e Telegram</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:8px 0">
                    <span style="font-size:14px;color:#111827">🪒 <strong>Equipe de barbeiros expert</strong> pronta para você</span>
                  </td>
                </tr>
              </table>

              <!-- CTA -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px">
                <tr>
                  <td style="text-align:center">
                    <a href="${APP_URL}/agendamento" style="display:inline-block;background:linear-gradient(135deg,#c2410c,#d97706);color:#ffffff;text-decoration:none;padding:14px 32px;border-radius:10px;font-size:15px;font-weight:600">Agendar meu horário</a>
                  </td>
                </tr>
              </table>

              <!-- Info -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#fef3c7;border-radius:12px;padding:16px;margin-bottom:24px">
                <tr>
                  <td>
                    <p style="font-size:13px;color:#92400e;margin:0">
                      ✨ <strong>Dica:</strong> ative as notificações no Telegram após o agendamento
                      e receba todos os avisos direto no seu celular.
                    </p>
                  </td>
                </tr>
              </table>

              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="text-align:center;border-top:1px solid #e5e7eb;padding-top:16px">
                    <p style="font-size:12px;color:#9ca3af;margin:0 0 4px">📍 ${BARBER_SHOP_ADDRESS}</p>
                    <p style="font-size:12px;color:#9ca3af;margin:0">Qualquer dúvida, responda este email ou chame no Telegram.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildReminderEmailHtml(apt: Appointment): string {
  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center" style="padding:40px 16px">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08)">
          
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#c2410c,#d97706);padding:32px;text-align:center">
              <img src="${APP_URL}/logo.png" width="64" height="64" alt="${BARBER_SHOP_NAME}" style="border-radius:12px;margin-bottom:8px" />
              <h1 style="color:#ffffff;font-size:24px;font-weight:700;margin:0;font-family:Georgia,serif">${BARBER_SHOP_NAME}</h1>
              <p style="color:#fef3c7;font-size:14px;margin:4px 0 0">Barbearia Premium</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px">
              <div style="text-align:center;margin-bottom:24px">
                <div style="width:64px;height:64px;border-radius:50%;background:#dbeafe;display:inline-flex;align-items:center;justify-content:center;margin-bottom:16px">
                  <span style="font-size:32px">⏰</span>
                </div>
                <h2 style="font-size:20px;font-weight:700;color:#111827;margin:0 0 4px">Lembrete de Agendamento!</h2>
                <p style="font-size:14px;color:#6b7280;margin:0">Seu horário é amanhã! Não se esqueça.</p>
              </div>

              <!-- Details -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;border-radius:12px;padding:20px;margin-bottom:24px">
                <tr>
                  <td style="padding:8px 0;border-bottom:1px solid #e5e7eb">
                    <span style="font-size:12px;color:#9ca3af;display:block">Serviço</span>
                    <span style="font-size:14px;font-weight:600;color:#111827">${apt.serviceName} (${apt.serviceDuration}min)</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:8px 0;border-bottom:1px solid #e5e7eb">
                    <span style="font-size:12px;color:#9ca3af;display:block">Barbeiro</span>
                    <span style="font-size:14px;font-weight:600;color:#111827">${apt.barberName}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:8px 0;border-bottom:1px solid #e5e7eb">
                    <span style="font-size:12px;color:#9ca3af;display:block">Data</span>
                    <span style="font-size:14px;font-weight:600;color:#111827">${formatDate(apt.date)}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:8px 0">
                    <span style="font-size:12px;color:#9ca3af;display:block">Horário</span>
                    <span style="font-size:14px;font-weight:600;color:#111827">${apt.time}h</span>
                  </td>
                </tr>
              </table>

              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="text-align:center;border-top:1px solid #e5e7eb;padding-top:16px">
                    <p style="font-size:12px;color:#9ca3af;margin:0 0 4px">📍 ${BARBER_SHOP_ADDRESS}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// ==================== TELEGRAM (Bot API) ====================

function paymentLine(apt: Appointment): string {
  if (apt.paymentStatus === "paid") return "💳 Pago via PIX ✓";
  if (apt.paymentStatus === "pending") return "💳 PIX aguardando confirmação";
  return "💳 Pagamento na barbearia";
}

function buildConfirmationTelegram(apt: Appointment): string {
  const clientTag = apt.clientTelegram ? ` (@${escapeHtml(apt.clientTelegram.replace("@", ""))})` : "";
  return `✅ <b>Agendamento Confirmado - ${escapeHtml(BARBER_SHOP_NAME)}</b> 🪒

Olá <b>${escapeHtml(apt.clientName)}</b>${clientTag}! Seu horário foi reservado com sucesso!

📋 <b>Detalhes do Agendamento:</b>
┏━━━━━━━━━━━━━━━━━━━━
┃ ✂️ Serviço: ${escapeHtml(apt.serviceName)}
┃ 👨‍🦱 Barbeiro: ${escapeHtml(apt.barberName)}
┃ 📅 Data: ${formatDate(apt.date)}
┃ ⏰ Horário: ${apt.time}h
┃ 💰 Valor: ${formatPrice(apt.servicePrice)}
┃ ${paymentLine(apt)}
┗━━━━━━━━━━━━━━━━━━━━

🔔 Enviaremos um lembrete 24h antes.

📍 ${escapeHtml(BARBER_SHOP_ADDRESS)}

<b>Obrigado pela preferência!</b> 🙌`;
}

function buildReminderTelegram(apt: Appointment): string {
  const clientTag = apt.clientTelegram ? ` (@${escapeHtml(apt.clientTelegram.replace("@", ""))})` : "";
  return `⏰ <b>Lembrete - ${escapeHtml(BARBER_SHOP_NAME)}</b> 🪒

Olá <b>${escapeHtml(apt.clientName)}</b>${clientTag}! Seu agendamento é <b>AMANHÃ</b>! Não se esqueça! 🎯

📋 <b>Detalhes:</b>
┏━━━━━━━━━━━━━━━━━━━━
┃ ✂️ Serviço: ${escapeHtml(apt.serviceName)} (${apt.serviceDuration}min)
┃ 👨‍🦱 Barbeiro: ${escapeHtml(apt.barberName)}
┃ 📅 Data: ${formatDate(apt.date)}
┃ ⏰ Horário: ${apt.time}h
┗━━━━━━━━━━━━━━━━━━━━

📍 ${escapeHtml(BARBER_SHOP_ADDRESS)}

<b>Te esperamos lá!</b> 🙌`;
}

async function sendTelegram(message: string, chatId?: string) {
  const targetChatId = chatId || TELEGRAM_CHAT_ID;

  if (!TELEGRAM_BOT_TOKEN || !targetChatId) {
    console.log("[Telegram] Bot não configurado. Simulando envio:");
    console.log(`  Para: ${targetChatId || "(sem chat)"}`);
    console.log(`  Mensagem: ${message.slice(0, 200)}...`);
    return { success: true, simulated: true };
  }

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: targetChatId,
          text: message,
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
      }
    );

    const data = await res.json();

    if (!res.ok || !data.ok) {
      console.error("[Telegram] Erro ao enviar:", JSON.stringify(data));
      return { success: false, error: JSON.stringify(data) };
    }

    console.log("[Telegram] Mensagem enviada com sucesso:", data.result?.message_id);
    return { success: true, id: data.result?.message_id };
  } catch (error: any) {
    console.error("[Telegram] Erro:", error.message);
    return { success: false, error: error.message };
  }
}

// ==================== ENVIO DE EMAIL (Resend) ====================
async function sendEmailViaResend(to: string, subject: string, html: string) {
  if (!RESEND_API_KEY) {
    console.log("[Notificações] Resend não configurado. Simulando envio de email.");
    console.log(`  Para: ${to}`);
    console.log(`  Assunto: ${subject}`);
    return { success: true, simulated: true };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `${BARBER_SHOP_NAME} <${FROM_EMAIL}>`,
        to: [to],
        subject,
        html,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error("[Resend] Erro ao enviar email:", err);
      return { success: false, error: err };
    }

    const data = await res.json();
    console.log("[Resend] Email enviado com sucesso:", data.id);
    return { success: true, id: data.id };
  } catch (error: any) {
    console.error("[Resend] Erro:", error.message);
    return { success: false, error: error.message };
  }
}

// ==================== NOTIFICAÇÕES PRONTAS ====================

export interface NotificationResult {
  success: boolean;
  email?: { success: boolean; simulated?: boolean; id?: string; error?: string };
  telegram?: { success: boolean; simulated?: boolean; id?: string; error?: string };
  telegramClient?: { success: boolean; simulated?: boolean; id?: string; error?: string };
}

/** Envia o email de boas-vindas após o cadastro do cliente */
export async function sendWelcomeEmail(
  clientName: string,
  clientEmail: string
): Promise<NotificationResult> {
  const result: NotificationResult = { success: true };

  if (!clientEmail) {
    result.success = false;
    return result;
  }

  console.log(`[Notificações] Enviando boas-vindas por email para ${clientEmail}...`);
  result.email = await sendEmailViaResend(
    clientEmail,
    `Bem-vindo(a) ao ${BARBER_SHOP_NAME}! 🎉`,
    buildWelcomeEmailHtml(clientName || "Cliente")
  );
  if (!result.email.success) result.success = false;

  return result;
}

/**
 * Avisa o ADM/dono da barbearia quando um novo cliente se cadastra
 * (login Google com conta nova). Envia Telegram para o chat da
 * barbearia + email para ADMIN_NOTIFICATION_EMAIL (se configurado).
 */
export async function sendAdminSignupAlert(
  clientName: string,
  clientEmail: string
): Promise<NotificationResult> {
  const result: NotificationResult = { success: true };
  const safeName = escapeHtml(clientName || "Cliente");
  const safeEmail = escapeHtml(clientEmail || "(sem email)");

  // Telegram para o chat da barbearia (ADM)
  console.log("[Notificações] Avisando ADM sobre novo cadastro (Telegram)...");
  result.telegram = await sendTelegram(
    `🆕 <b>Novo Cadastro - ${escapeHtml(BARBER_SHOP_NAME)}</b> 🎉

` +
      `👤 <b>Nome:</b> ${safeName}
` +
      `📧 <b>Email:</b> ${safeEmail}

` +
      `💈 Um novo cliente acabou de se cadastrar no site!`
  );
  if (result.telegram && !result.telegram.success) result.success = false;

  // Email para o ADM (opcional — só envia se ADMIN_NOTIFICATION_EMAIL estiver definido)
  if (ADMIN_NOTIFICATION_EMAIL) {
    console.log(`[Notificações] Avisando ADM por email (${ADMIN_NOTIFICATION_EMAIL})...`);
    result.email = await sendEmailViaResend(
      ADMIN_NOTIFICATION_EMAIL,
      `🆕 Novo cadastro no site ${BARBER_SHOP_NAME}: ${clientName || "Cliente"}`,
      buildAdminSignupEmailHtml(clientName, clientEmail)
    );
    if (result.email && !result.email.success) result.success = false;
  }

  return result;
}

function buildAdminSignupEmailHtml(clientName: string, clientEmail: string): string {
  const safeName = escapeHtml(clientName || "Cliente");
  const safeEmail = escapeHtml(clientEmail || "—");
  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center" style="padding:40px 16px">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08)">
          <tr>
            <td style="background:linear-gradient(135deg,#c2410c,#d97706);padding:32px;text-align:center">
              <img src="${APP_URL}/logo.png" width="64" height="64" alt="${BARBER_SHOP_NAME}" style="border-radius:12px;margin-bottom:8px" />
              <h1 style="color:#ffffff;font-size:24px;font-weight:700;margin:0;font-family:Georgia,serif">${BARBER_SHOP_NAME}</h1>
              <p style="color:#fef3c7;font-size:14px;margin:4px 0 0">Aviso do Admin</p>
            </td>
          </tr>
          <tr>
            <td style="padding:32px">
              <div style="text-align:center;margin-bottom:24px">
                <div style="width:64px;height:64px;border-radius:50%;background:#d1fae5;display:inline-flex;align-items:center;justify-content:center;margin-bottom:16px">
                  <span style="font-size:32px">🆕</span>
                </div>
                <h2 style="font-size:20px;font-weight:700;color:#111827;margin:0 0 4px">Novo cadastro no site!</h2>
                <p style="font-size:14px;color:#6b7280;margin:0">Um novo cliente acabou de se registrar.</p>
              </div>
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;border-radius:12px;padding:20px;margin-bottom:24px">
                <tr>
                  <td style="padding:8px 0;border-bottom:1px solid #e5e7eb">
                    <span style="font-size:12px;color:#9ca3af;display:block">👤 Nome</span>
                    <span style="font-size:14px;font-weight:600;color:#111827">${safeName}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:8px 0">
                    <span style="font-size:12px;color:#9ca3af;display:block">📧 Email</span>
                    <span style="font-size:14px;font-weight:600;color:#111827">${safeEmail}</span>
                  </td>
                </tr>
              </table>
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px">
                <tr>
                  <td style="text-align:center">
                    <a href="${APP_URL}/admin" style="display:inline-block;background:linear-gradient(135deg,#c2410c,#d97706);color:#ffffff;text-decoration:none;padding:14px 32px;border-radius:10px;font-size:15px;font-weight:600">Ver painel do Admin</a>
                  </td>
                </tr>
              </table>
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="text-align:center;border-top:1px solid #e5e7eb;padding-top:16px">
                    <p style="font-size:12px;color:#9ca3af;margin:0">📍 ${BARBER_SHOP_ADDRESS}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendConfirmation(apt: Appointment): Promise<NotificationResult> {
  const result: NotificationResult = { success: true };

  // Enviar email de confirmação
  if (apt.clientEmail) {
    console.log(`[Notificações] Enviando confirmação por email para ${apt.clientEmail}...`);
    result.email = await sendEmailViaResend(
      apt.clientEmail,
      `${BARBER_SHOP_NAME} - Agendamento Confirmado! 🎉`,
      buildConfirmationEmailHtml(apt)
    );
    if (!result.email.success) result.success = false;
  }

  // Enviar Telegram para a barbearia/chat configurado
  console.log("[Notificações] Enviando confirmação por Telegram (barbearia)...");
  result.telegram = await sendTelegram(buildConfirmationTelegram(apt));
  if (result.telegram && !result.telegram.success) result.success = false;

  // Enviar Telegram direto para o cliente (se ele ativou as notificações)
  if (apt.clientTelegramChatId) {
    console.log(`[Notificações] Enviando confirmação por Telegram para o cliente (chat ${apt.clientTelegramChatId})...`);
    result.telegramClient = await sendTelegram(
      buildConfirmationTelegram(apt),
      apt.clientTelegramChatId
    );
    if (result.telegramClient && !result.telegramClient.success) result.success = false;
  }

  return result;
}

export async function sendReminder(apt: Appointment): Promise<NotificationResult> {
  const result: NotificationResult = { success: true };

  // Enviar email de lembrete
  if (apt.clientEmail) {
    console.log(`[Notificações] Enviando lembrete por email para ${apt.clientEmail}...`);
    result.email = await sendEmailViaResend(
      apt.clientEmail,
      `${BARBER_SHOP_NAME} - Lembrete: Seu horário é amanhã! ⏰`,
      buildReminderEmailHtml(apt)
    );
    if (!result.email.success) result.success = false;
  }

  // Enviar Telegram para a barbearia/chat configurado
  console.log("[Notificações] Enviando lembrete por Telegram (barbearia)...");
  result.telegram = await sendTelegram(buildReminderTelegram(apt));
  if (result.telegram && !result.telegram.success) result.success = false;

  // Enviar Telegram direto para o cliente (se ele ativou as notificações)
  if (apt.clientTelegramChatId) {
    console.log(`[Notificações] Enviando lembrete por Telegram para o cliente (chat ${apt.clientTelegramChatId})...`);
    result.telegramClient = await sendTelegram(
      buildReminderTelegram(apt),
      apt.clientTelegramChatId
    );
    if (result.telegramClient && !result.telegramClient.success) result.success = false;
  }

  return result;
}

// ==================== FUNÇÃO PARA TESTAR CONFIGURAÇÕES ====================

export interface NotificationConfigStatus {
  emailConfigured: boolean;
  telegramConfigured: boolean;
  supabaseConfigured: boolean;
  clientTelegramEnabled: boolean;
  emailSender: string;
  telegramBotUsername: string;
  telegramChatId: string;
  barberShopName: string;
  barberShopAddress: string;
}

export function getNotificationConfig(): NotificationConfigStatus {
  return {
    emailConfigured: !!RESEND_API_KEY,
    telegramConfigured: !!(TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID),
    supabaseConfigured: SUPABASE_CONFIGURED,
    // Envio direto ao cliente exige bot + chat_id da loja + Supabase (webhook persiste via Supabase)
    clientTelegramEnabled: !!(TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID && SUPABASE_CONFIGURED),
    emailSender: FROM_EMAIL,
    telegramBotUsername: TELEGRAM_BOT_USERNAME,
    telegramChatId: TELEGRAM_CHAT_ID,
    barberShopName: BARBER_SHOP_NAME,
    barberShopAddress: BARBER_SHOP_ADDRESS,
  };
}

/**
 * Gera o link de ativação para o cliente receber notificações direto no Telegram.
 * Quando o cliente clica, o bot recebe /start <appointmentId> e captura o chat_id dele.
 * Só gera o link se o bot estiver configurado E o Supabase estiver disponível (o
 * webhook persiste o chat_id via Supabase).
 */
export function getTelegramActivationLink(appointmentId: string): string {
  if (!TELEGRAM_BOT_USERNAME || !SUPABASE_CONFIGURED) return "";
  return `https://t.me/${TELEGRAM_BOT_USERNAME}?start=${appointmentId}`;
}
