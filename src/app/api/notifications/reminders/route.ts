import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { sendReminder } from "@/lib/notifications";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET() {
  console.log("[Reminders] Iniciando verificação de lembretes...");

  const results = {
    checked: 0,
    sent: 0,
    errors: 0,
    details: [] as any[],
  };

  try {
    // Get tomorrow's date
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split("T")[0];

    console.log(`[Reminders] Buscando agendamentos para: ${tomorrowStr}`);

    let appointments: any[] = [];

    // Try Supabase first
    if (supabaseUrl && supabaseAnonKey) {
      const supabase = createClient(supabaseUrl, supabaseAnonKey);
      const { data, error } = await supabase
        .from("appointments")
        .select("*")
        .eq("date", tomorrowStr)
        .eq("status", "confirmed");

      if (!error && data) {
        appointments = data.map((a: any) => ({
          id: a.id,
          barberId: a.barber_id,
          barberName: a.barber_name,
          serviceId: a.service_id,
          serviceName: a.service_name,
          servicePrice: Number(a.service_price),
          serviceDuration: a.service_duration,
          clientName: a.client_name,
          clientTelegram: a.client_telegram || "",
          clientTelegramChatId: a.client_telegram_chat_id || "",
          clientEmail: a.client_email || "",
          paymentStatus: a.payment_status || "unpaid",
          paymentPixCopyPaste: a.payment_pix_copy_paste || "",
          date: a.date,
          time: a.time,
          status: a.status,
          notes: a.notes || "",
          createdAt: a.created_at,
        }));
      }
    }

    results.checked = appointments.length;
    console.log(`[Reminders] Encontrados ${appointments.length} agendamentos para amanhã.`);

    // Send reminders for each appointment
    for (const apt of appointments) {
      try {
        console.log(`[Reminders] Enviando lembrete para ${apt.clientName} (${apt.clientEmail || apt.clientTelegram})`);
        const result = await sendReminder(apt);
        results.details.push({
          appointmentId: apt.id,
          clientName: apt.clientName,
          time: apt.time,
          success: result.success,
          notification: result,
        });

        if (result.success) {
          results.sent++;
        } else {
          results.errors++;
        }

        // Small delay to avoid rate limiting
        await new Promise((r) => setTimeout(r, 500));
      } catch (err: any) {
        console.error(`[Reminders] Erro ao enviar lembrete para ${apt.id}:`, err);
        results.errors++;
        results.details.push({
          appointmentId: apt.id,
          clientName: apt.clientName,
          error: err.message,
        });
      }
    }

    console.log(`[Reminders] Concluído! ${results.sent} enviados, ${results.errors} erros.`);
  } catch (error: any) {
    console.error("[Reminders] Erro geral:", error);
    return NextResponse.json(
      { success: false, error: error.message, results },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    message: `${results.sent} lembretes enviados de ${results.checked} agendamentos`,
    results,
  });
}
