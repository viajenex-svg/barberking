// ============================================
// BARBERKING - Serviço de Notificações
// Suporta: Email (Resend) + WhatsApp (Cloud API)
// ============================================

import type { Appointment } from "@/types";

// ==================== CONFIGURAÇÕES ====================

const WHATSAPP_TOKEN =
  process.env.WHATSAPP_API_TOKEN || "";
const WHATSAPP_PHONE_ID =
  process.env.WHATSAPP_PHONE_ID || "";
const RESEND_API_KEY =
  process.env.RESEND_API_KEY || "";

const FROM_EMAIL =
  process.env.NOTIFICATION_FROM_EMAIL || "naoresponda@barberking.com.br";
const BARBER_SHOP_NAME = "BarberKing";
const BARBER_SHOP_PHONE = "(11) 99999-8888";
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

function formatPhone(phone: string): string {
  // Remove tudo que não é dígito
  const digits = phone.replace(/\D/g, "");
  // Formata como 5511999998888 (WhatsApp API)
  if (digits.length === 11) return `55${digits}`;
  if (digits.length === 10) return `55${digits}`;
  return `55${digits}`;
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
              <img src="https://cdn-icons-png.flaticon.com/512/3265/3265330.png" width="64" height="64" alt="✂️" style="margin-bottom:8px" />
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
              </table>

              <!-- Info -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#fef3c7;border-radius:12px;padding:16px;margin-bottom:24px">
                <tr>
                  <td>
                    <p style="font-size:13px;color:#92400e;margin:0">
                      🔔 Enviaremos um lembrete 24h antes do seu horário. 
                      Caso precise cancelar ou reagendar, entre em contato pelo WhatsApp <strong>${BARBER_SHOP_PHONE}</strong>.
                    </p>
                  </td>
                </tr>
              </table>

              <!-- Info Bar -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="text-align:center;border-top:1px solid #e5e7eb;padding-top:16px">
                    <p style="font-size:12px;color:#9ca3af;margin:0 0 4px">📍 ${BARBER_SHOP_ADDRESS}</p>
                    <p style="font-size:12px;color:#9ca3af;margin:0">📱 ${BARBER_SHOP_PHONE}</p>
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
              <img src="https://cdn-icons-png.flaticon.com/512/3265/3265330.png" width="64" height="64" alt="✂️" style="margin-bottom:8px" />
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

              <div style="text-align:center;margin-bottom:24px">
                <a href="https://wa.me/${formatPhone(BARBER_SHOP_PHONE)}" 
                   style="display:inline-block;background:#25D366;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:8px;font-size:14px;font-weight:600">
                  📱 Falar no WhatsApp
                </a>
              </div>

              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="text-align:center;border-top:1px solid #e5e7eb;padding-top:16px">
                    <p style="font-size:12px;color:#9ca3af;margin:0 0 4px">📍 ${BARBER_SHOP_ADDRESS}</p>
                    <p style="font-size:12px;color:#9ca3af;margin:0">📱 ${BARBER_SHOP_PHONE}</p>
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

function buildConfirmationWhatsApp(apt: Appointment): string {
  return `✅ *Agendamento Confirmado - ${BARBER_SHOP_NAME}* 🪒

Olá *${apt.clientName}*! Seu horário foi reservado com sucesso!

📋 *Detalhes do Agendamento:*
┏━━━━━━━━━━━━━━━━━━━━
┃ ✂️ Serviço: ${apt.serviceName}
┃ 👨‍🦱 Barbeiro: ${apt.barberName}
┃ 📅 Data: ${formatDate(apt.date)}
┃ ⏰ Horário: ${apt.time}h
┃ 💰 Valor: ${formatPrice(apt.servicePrice)}
┗━━━━━━━━━━━━━━━━━━━━

🔔 Enviaremos um lembrete 24h antes.

📍 ${BARBER_SHOP_ADDRESS}
📱 ${BARBER_SHOP_PHONE}

*Obrigado pela preferência!* 🙌`;
}

function buildReminderWhatsApp(apt: Appointment): string {
  return `⏰ *Lembrete - ${BARBER_SHOP_NAME}* 🪒

Olá *${apt.clientName}*! Seu agendamento é *AMANHÃ*! Não se esqueça! 🎯

📋 *Detalhes:*
┏━━━━━━━━━━━━━━━━━━━━
┃ ✂️ Serviço: ${apt.serviceName} (${apt.serviceDuration}min)
┃ 👨‍🦱 Barbeiro: ${apt.barberName}
┃ 📅 Data: ${formatDate(apt.date)}
┃ ⏰ Horário: ${apt.time}h
┗━━━━━━━━━━━━━━━━━━━━

📍 ${BARBER_SHOP_ADDRESS}

*Te esperamos lá!* 🙌

📱 Fale conosco: ${BARBER_SHOP_PHONE}`;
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

// ==================== ENVIO DE WHATSAPP (Cloud API) ====================

async function sendWhatsAppViaCloudAPI(to: string, message: string) {
  if (!WHATSAPP_TOKEN || !WHATSAPP_PHONE_ID) {
    console.log("[Notificações] WhatsApp não configurado. Simulando envio:");
    console.log(`  Para: ${to}`);
    console.log(`  Mensagem: ${message.slice(0, 200)}...`);
    return { success: true, simulated: true };
  }

  try {
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${WHATSAPP_PHONE_ID}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${WHATSAPP_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: formatPhone(to),
          type: "text",
          text: { preview_url: false, body: message },
        }),
      }
    );

    if (!res.ok) {
      const err = await res.text();
      console.error("[WhatsApp] Erro ao enviar:", err);
      return { success: false, error: err };
    }

    const data = await res.json();
    console.log("[WhatsApp] Mensagem enviada com sucesso:", data.messages?.[0]?.id);
    return { success: true, id: data.messages?.[0]?.id };
  } catch (error: any) {
    console.error("[WhatsApp] Erro:", error.message);
    return { success: false, error: error.message };
  }
}

// ==================== NOTIFICAÇÕES PRONTAS ====================

export interface NotificationResult {
  success: boolean;
  email?: { success: boolean; simulated?: boolean; id?: string; error?: string };
  whatsapp?: { success: boolean; simulated?: boolean; id?: string; error?: string };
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

  // Enviar WhatsApp de confirmação
  if (apt.clientPhone) {
    console.log(`[Notificações] Enviando confirmação por WhatsApp para ${apt.clientPhone}...`);
    result.whatsapp = await sendWhatsAppViaCloudAPI(
      apt.clientPhone,
      buildConfirmationWhatsApp(apt)
    );
    if (result.whatsapp && !result.whatsapp.success) result.success = false;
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

  // Enviar WhatsApp de lembrete
  if (apt.clientPhone) {
    console.log(`[Notificações] Enviando lembrete por WhatsApp para ${apt.clientPhone}...`);
    result.whatsapp = await sendWhatsAppViaCloudAPI(
      apt.clientPhone,
      buildReminderWhatsApp(apt)
    );
    if (result.whatsapp && !result.whatsapp.success) result.success = false;
  }

  return result;
}

// ==================== FUNÇÃO PARA TESTAR CONFIGURAÇÕES ====================

export interface NotificationConfigStatus {
  emailConfigured: boolean;
  whatsappConfigured: boolean;
  emailSender: string;
  barberShopName: string;
  barberShopPhone: string;
}

export function getNotificationConfig(): NotificationConfigStatus {
  return {
    emailConfigured: !!RESEND_API_KEY,
    whatsappConfigured: !!(WHATSAPP_TOKEN && WHATSAPP_PHONE_ID),
    emailSender: FROM_EMAIL,
    barberShopName: BARBER_SHOP_NAME,
    barberShopPhone: BARBER_SHOP_PHONE,
  };
}
