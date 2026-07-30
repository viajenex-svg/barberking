import { NextRequest, NextResponse } from "next/server";

// This is a server-side API route that mirrors the client-side store
// In production, you'd connect this to a real database

interface AppointmentData {
  id: string;
  barberId: string;
  barberName: string;
  serviceId: string;
  serviceName: string;
  servicePrice: number;
  serviceDuration: number;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  date: string;
  time: string;
  status: "confirmed" | "cancelled" | "completed";
  notes?: string;
  createdAt: string;
}

// In-memory store (use a real DB in production)
let appointments: AppointmentData[] = [];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");
    const status = searchParams.get("status");

    let filtered = [...appointments];

    if (date) {
      filtered = filtered.filter((a) => a.date === date);
    }
    if (status) {
      filtered = filtered.filter((a) => a.status === status);
    }

    return NextResponse.json({
      success: true,
      data: filtered.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      barberId,
      barberName,
      serviceId,
      serviceName,
      servicePrice,
      serviceDuration,
      clientName,
      clientPhone,
      clientEmail,
      date,
      time,
      notes,
    } = body;

    if (!barberId || !serviceId || !clientName || !clientPhone || !date || !time) {
      return NextResponse.json(
        { success: false, error: "Campos obrigatórios faltando" },
        { status: 400 }
      );
    }

    const appointment: AppointmentData = {
      id: `apt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      barberId,
      barberName: barberName || "",
      serviceId,
      serviceName: serviceName || "",
      servicePrice: servicePrice || 0,
      serviceDuration: serviceDuration || 30,
      clientName,
      clientPhone,
      clientEmail: clientEmail || "",
      date,
      time,
      status: "confirmed",
      notes: notes || "",
      createdAt: new Date().toISOString(),
    };

    appointments.push(appointment);

    return NextResponse.json({ success: true, data: appointment }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json(
        { success: false, error: "id and status required" },
        { status: 400 }
      );
    }

    const index = appointments.findIndex((a) => a.id === id);
    if (index === -1) {
      return NextResponse.json(
        { success: false, error: "Agendamento não encontrado" },
        { status: 404 }
      );
    }

    appointments[index].status = status;

    return NextResponse.json({ success: true, data: appointments[index] });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "id required" },
        { status: 400 }
      );
    }

    const index = appointments.findIndex((a) => a.id === id);
    if (index === -1) {
      return NextResponse.json(
        { success: false, error: "Agendamento não encontrado" },
        { status: 404 }
      );
    }

    appointments.splice(index, 1);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
