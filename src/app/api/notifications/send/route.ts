import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { sendConfirmation, sendReminder, sendWelcomeEmail, sendAdminSignupAlert, getNotificationConfig } from "@/lib/notifications";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { appointmentId, type = "confirmation", testMode } = body;

    if (!appointmentId && !testMode && type !== "welcome" && type !== "admin_signup") {
      return NextResponse.json(
        { success: false, error: "appointmentId é obrigatório" },
        { status: 400 }
      );
    }

    // Email de boas-vindas: não precisa de agendamento, só nome + email
    if (type === "welcome") {
      const clientName = body.clientName || "Cliente";
      const clientEmail = body.clientEmail || "";
      if (!clientEmail) {
        return NextResponse.json(
          { success: false, error: "clientEmail é obrigatório para o boas-vindas" },
          { status: 400 }
        );
      }
      const result = await sendWelcomeEmail(clientName, clientEmail);
      return NextResponse.json({
        success: result.success,
        data: {
          type,
          notification: result,
          config: getNotificationConfig(),
        },
      });
    }

    // Aviso ao ADM: novo cadastro no site (Telegram da barbearia + email)
    if (type === "admin_signup") {
      const clientName = body.clientName || "Cliente";
      const clientEmail = body.clientEmail || "";
      const result = await sendAdminSignupAlert(clientName, clientEmail);
      return NextResponse.json({
        success: result.success,
        data: {
          type,
          notification: result,
          config: getNotificationConfig(),
        },
      });
    }

    // Fetch appointment data
    let appointment: any = null;

    if (testMode) {
      // Modo de teste: constrói um appointment mock
      appointment = {
        id: "test_id",
        barberId: "b1",
        barberName: "Ricardo Silva",
        serviceId: "s1",
        serviceName: "Corte Degradê",
        servicePrice: 55,
        serviceDuration: 40,
        clientName: body.clientName || "Cliente Teste",
        clientTelegram: body.clientTelegram || "",
        clientTelegramChatId: "",
        clientEmail: body.clientEmail || "",
        paymentStatus: "unpaid",
        date: new Date(Date.now() + 86400000).toISOString().split("T")[0],
        time: "10:00",
        status: "confirmed",
        notes: "Teste de notificação",
        createdAt: new Date().toISOString(),
      };
    } else if (supabaseUrl && supabaseAnonKey) {
      // Try Supabase
      const supabase = createClient(supabaseUrl, supabaseAnonKey);
      const { data, error } = await supabase
        .from("appointments")
        .select("*")
        .eq("id", appointmentId)
        .single();

      if (!error && data) {
        appointment = {
          id: data.id,
          barberId: data.barber_id,
          barberName: data.barber_name,
          serviceId: data.service_id,
          serviceName: data.service_name,
          servicePrice: Number(data.service_price),
          serviceDuration: data.service_duration,
          clientName: data.client_name,
          clientTelegram: data.client_telegram || "",
          clientTelegramChatId: data.client_telegram_chat_id || "",
          clientEmail: data.client_email || "",
          paymentStatus: data.payment_status || "unpaid",
          paymentPixCopyPaste: data.payment_pix_copy_paste || "",
          date: data.date,
          time: data.time,
          status: data.status,
          notes: data.notes || "",
          createdAt: data.created_at,
        };
      }
    }

    if (!appointment) {
      return NextResponse.json(
        { success: false, error: "Agendamento não encontrado" },
        { status: 404 }
      );
    }

    // Send notification
    const result =
      type === "reminder"
        ? await sendReminder(appointment)
        : await sendConfirmation(appointment);

    return NextResponse.json({
      success: result.success,
      data: {
        appointmentId: appointment.id,
        type,
        notification: result,
        config: getNotificationConfig(),
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function GET() {
  // Return current notification config status (for debugging/settings)
  return NextResponse.json({
    success: true,
    data: getNotificationConfig(),
  });
}
