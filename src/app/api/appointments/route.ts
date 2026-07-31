import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const isAvailable = !!(supabaseUrl && supabaseAnonKey);

const supabase = isAvailable
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  : null;

function formatAppointment(a: any) {
  return {
    id: a.id,
    barberId: a.barber_id,
    barberName: a.barber_name,
    serviceId: a.service_id,
    serviceName: a.service_name,
    servicePrice: Number(a.service_price),
    serviceDuration: a.service_duration,
    clientName: a.client_name,
    clientTelegram: a.client_telegram || "",
    clientEmail: a.client_email || "",
    paymentStatus: a.payment_status || "unpaid",
    paymentPixCopyPaste: a.payment_pix_copy_paste || "",
    date: a.date,
    time: a.time,
    status: a.status,
    notes: a.notes || "",
    createdAt: a.created_at,
  };
}

export async function GET(request: NextRequest) {
  if (!supabase) {
    return NextResponse.json(
      { success: false, error: "Supabase não configurado. Configure NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY." },
      { status: 500 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");
    const status = searchParams.get("status");

    let query = supabase
      .from("appointments")
      .select("*")
      .order("created_at", { ascending: false });

    if (date) query = query.eq("date", date);
    if (status) query = query.eq("status", status);

    const { data, error } = await query;
    if (error) throw error;

    return NextResponse.json({
      success: true,
      data: (data || []).map(formatAppointment),
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  if (!supabase) {
    return NextResponse.json(
      { success: false, error: "Supabase não configurado. Configure NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY." },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const { barberId, barberName, serviceId, serviceName, servicePrice, serviceDuration, clientName, clientTelegram, clientEmail, paymentStatus, paymentPixCopyPaste, date, time, notes } = body;

    if (!barberId || !serviceId || !clientName || !date || !time) {
      return NextResponse.json({ success: false, error: "Campos obrigatórios faltando" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("appointments")
      .insert({
        barber_id: barberId,
        barber_name: barberName || "",
        service_id: serviceId,
        service_name: serviceName || "",
        service_price: servicePrice || 0,
        service_duration: serviceDuration || 30,
        client_name: clientName,
        client_telegram: clientTelegram || "",
        client_email: clientEmail || "",
        payment_status: paymentStatus || "unpaid",
        payment_pix_copy_paste: paymentPixCopyPaste || "",
        date,
        time,
        status: "confirmed",
        notes: notes || "",
      })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ success: true, data: formatAppointment(data) }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  if (!supabase) {
    return NextResponse.json(
      { success: false, error: "Supabase não configurado." },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json({ success: false, error: "id and status required" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("appointments")
      .update({ status })
      .eq("id", id)
      .select()
      .single();

    if (error || !data) {
      return NextResponse.json({ success: false, error: "Agendamento não encontrado" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: formatAppointment(data) });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!supabase) {
    return NextResponse.json(
      { success: false, error: "Supabase não configurado." },
      { status: 500 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, error: "id required" }, { status: 400 });
    }

    const { error } = await supabase.from("appointments").delete().eq("id", id);

    if (error) {
      return NextResponse.json({ success: false, error: "Agendamento não encontrado" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
