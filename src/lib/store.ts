"use client";

import type { Barber, Service, Appointment, TimeSlot } from "@/types";
import { supabase, isSupabaseAvailable } from "./supabase";

// ==================== DADOS FIXOS (fallback) ====================

export const barbers: Barber[] = [
  { id: "b1", name: "Ricardo Silva", photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face", bio: "Mestre barbeiro com 15 anos de experiência, especializado em cortes clássicos e degradê.", specialties: ["Degradê", "Barba Tradicional", "Corte Clássico"], rating: 4.9 },
  { id: "b2", name: "Thiago Santos", photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=face", bio: "Especialista em cortes modernos e estilização de barba. Referência em degradê americano.", specialties: ["Degradê Americano", "Corte Moderno", "Barba Desenhada"], rating: 4.8 },
  { id: "b3", name: "Lucas Oliveira", photo: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face", bio: "Barbeiro jovem com técnicas inovadoras. Expert em cortes undercut e pompadour.", specialties: ["Undercut", "Pompadour", "Hidratação Capilar"], rating: 4.7 },
  { id: "b4", name: "Felipe Costa", photo: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop&crop=face", bio: "Especialista em barboterapia e cortes infantis. Atendimento paciente e dedicado.", specialties: ["Barboterapia", "Corte Infantil", "Hot Towel Shave"], rating: 4.9 },
];

export const services: Service[] = [
  { id: "s1", name: "Corte Degradê", description: "Corte degradê moderno com máquina e tesoura, finalização com produtos profissionais.", price: 55, duration: 40, image: "https://images.unsplash.com/photo-1599351431202-1e0f5e07a2a0?w=600&h=400&fit=crop", category: "cortes" },
  { id: "s2", name: "Corte Tradicional", description: "Corte clássico com tesoura e máquina, estilo social ou executivo.", price: 45, duration: 30, image: "https://images.unsplash.com/photo-1596728325488-58c87691e1af?w=600&h=400&fit=crop", category: "cortes" },
  { id: "s3", name: "Barba Completa", description: "Aparação e modelagem de barba com navalha, toalha quente e balm hidratante.", price: 35, duration: 25, image: "https://images.unsplash.com/photo-1621607512214-68297480165e?w=600&h=400&fit=crop", category: "barba" },
  { id: "s4", name: "Barba Desenhada", description: "Barba com design personalizado, linhas definidas e acabamento com navalha.", price: 40, duration: 30, image: "https://images.unsplash.com/photo-1621607512214-68297480165e?w=600&h=400&fit=crop", category: "barba" },
  { id: "s5", name: "Corte + Barba", description: "Combo completo: corte personalizado + barba completa com toalha quente.", price: 75, duration: 60, image: "https://images.unsplash.com/photo-1596728325488-58c87691e1af?w=600&h=400&fit=crop", category: "combos" },
  { id: "s6", name: "Hot Towel Shave", description: "Barbear clássico com navalha, toalhas quentes e pós-barba premium.", price: 65, duration: 45, image: "https://images.unsplash.com/photo-1585747861115-7f2b89a6c183?w=600&h=400&fit=crop", category: "barba" },
  { id: "s7", name: "Hidratação Capilar", description: "Tratamento hidratante para cabelo e couro cabeludo com produtos importados.", price: 50, duration: 35, image: "https://images.unsplash.com/photo-1560869713-7d0a29430803?w=600&h=400&fit=crop", category: "tratamentos" },
  { id: "s8", name: "Corte Infantil", description: "Corte infantil com atendimento lúdico e paciente, deixando a criança à vontade.", price: 40, duration: 30, image: "https://images.unsplash.com/photo-1596728325488-58c87691e1af?w=600&h=400&fit=crop", category: "cortes" },
  { id: "s9", name: "Sobrancelha", description: "Design de sobrancelha masculina com pinça e navalha para um visual mais alinhado.", price: 20, duration: 15, image: "https://images.unsplash.com/photo-1621607512214-68297480165e?w=600&h=400&fit=crop", category: "extras" },
  { id: "s10", name: "Combo Premium", description: "Corte + Barba + Hidratação + Sobrancelha. Experiência completa de cuidado masculino.", price: 120, duration: 90, image: "https://images.unsplash.com/photo-1596728325488-58c87691e1af?w=600&h=400&fit=crop", category: "combos" },
];

// ==================== LOCALSTORAGE FALLBACK ====================

const STORAGE_KEY = "barber_shop_appointments";

function getStoredLocal(): Appointment[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function setStoredLocal(appointments: Appointment[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
}

// ==================== APPOINTMENTS (Supabase + fallback) ====================

export async function getAppointments(): Promise<Appointment[]> {
  if (isSupabaseAvailable() && supabase) {
    try {
      const { data, error } = await supabase
        .from("appointments")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) {
        return data.map((a: any) => ({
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
    } catch {
      // Fall through to localStorage
    }
  }
  return getStoredLocal();
}

/**
 * Busca os agendamentos de um cliente pelo email (usado na página "Meus Agendamentos").
 */
export async function getAppointmentsByEmail(
  email: string
): Promise<Appointment[]> {
  if (!email) return [];

  if (isSupabaseAvailable() && supabase) {
    try {
      // ilike = case-insensitive, alinhado com o fallback localStorage
      const { data, error } = await supabase
        .from("appointments")
        .select("*")
        .ilike("client_email", email)
        .order("date", { ascending: false });

      if (!error && data) {
        return data.map((a: any) => ({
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
    } catch {
      // Fall through to localStorage
    }
  }

  // Fallback: localStorage
  return getStoredLocal().filter(
    (a) => a.clientEmail.toLowerCase() === email.toLowerCase()
  );
}

export async function createAppointment(
  appointment: Omit<Appointment, "id" | "createdAt">
): Promise<Appointment | null> {
  if (isSupabaseAvailable() && supabase) {
    try {
      const { data, error } = await supabase
        .from("appointments")
        .insert({
          barber_id: appointment.barberId,
          barber_name: appointment.barberName,
          service_id: appointment.serviceId,
          service_name: appointment.serviceName,
          service_price: appointment.servicePrice,
          service_duration: appointment.serviceDuration,
          client_name: appointment.clientName,
          client_telegram: appointment.clientTelegram || "",
          client_telegram_chat_id: appointment.clientTelegramChatId || "",
          client_email: appointment.clientEmail,
          payment_status: appointment.paymentStatus || "unpaid",
          payment_pix_copy_paste: appointment.paymentPixCopyPaste || "",
          date: appointment.date,
          time: appointment.time,
          status: appointment.status || "confirmed",
          notes: appointment.notes || "",
        })
        .select()
        .single();

      if (!error && data) {
        return {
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
    } catch {
      // Fall through to localStorage
    }
  }

  // Fallback to localStorage
  const localAppts = getStoredLocal();
  const newAppointment: Appointment = {
    ...appointment,
    id: `apt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date().toISOString(),
    status: "confirmed",
  };
  localAppts.push(newAppointment);
  setStoredLocal(localAppts);
  return newAppointment;
}

export async function updateAppointmentStatus(
  id: string,
  status: Appointment["status"]
): Promise<Appointment | null> {
  if (isSupabaseAvailable() && supabase) {
    try {
      const { data, error } = await supabase
        .from("appointments")
        .update({ status })
        .eq("id", id)
        .select()
        .single();

      if (!error && data) {
        return {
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
    } catch {
      // Fall through to localStorage
    }
  }

  // Fallback to localStorage
  const localAppts = getStoredLocal();
  const index = localAppts.findIndex((a) => a.id === id);
  if (index === -1) return null;
  localAppts[index].status = status;
  setStoredLocal(localAppts);
  return localAppts[index];
}

/**
 * Atualiza o status de pagamento de um agendamento (PIX).
 */
export async function updateAppointmentPayment(
  id: string,
  paymentStatus: Appointment["paymentStatus"]
): Promise<Appointment | null> {
  if (isSupabaseAvailable() && supabase) {
    try {
      const { data, error } = await supabase
        .from("appointments")
        .update({ payment_status: paymentStatus })
        .eq("id", id)
        .select()
        .single();

      if (!error && data) {
        return {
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
    } catch {
      // Fall through to localStorage
    }
  }

  // Fallback to localStorage
  const localAppts = getStoredLocal();
  const index = localAppts.findIndex((a) => a.id === id);
  if (index === -1) return null;
  localAppts[index].paymentStatus = paymentStatus;
  setStoredLocal(localAppts);
  return localAppts[index];
}

export async function deleteAppointment(id: string): Promise<boolean> {
  if (isSupabaseAvailable() && supabase) {
    try {
      const { error } = await supabase.from("appointments").delete().eq("id", id);
      if (!error) return true;
    } catch {
      // Fall through to localStorage
    }
  }

  // Fallback to localStorage
  const localAppts = getStoredLocal();
  const filtered = localAppts.filter((a) => a.id !== id);
  if (filtered.length === localAppts.length) return false;
  setStoredLocal(filtered);
  return true;
}



// ==================== GERADOR DE HORÁRIOS ====================

const OPENING_TIME = 8;
const CLOSING_TIME = 19;
const SLOT_INTERVAL = 30;

export async function generateTimeSlots(
  date: string,
  barberId: string,
  duration: number
): Promise<TimeSlot[]> {
  const slots: TimeSlot[] = [];

  // Try to get appointments from Supabase
  let appointments: Appointment[] = [];
  if (isSupabaseAvailable() && supabase) {
    try {
      const { data } = await supabase
        .from("appointments")
        .select("*")
        .eq("date", date)
        .eq("barber_id", barberId)
        .in("status", ["confirmed"]);

      if (data) {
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
    } catch {
      // Fall through
    }
  }

  if (appointments.length === 0) {
    appointments = getStoredLocal().filter(
      (a) => a.date === date && a.barberId === barberId && a.status === "confirmed"
    );
  }

  // T12:00:00 evita off-by-one: new Date('YYYY-MM-DD') é meia-noite UTC e
  // getDay() pode cair no dia anterior em fusos negativos (ex: Brasil)
  const dayOfWeek = new Date(date + "T12:00:00").getDay();
  if (dayOfWeek === 0) return [];

  const closeHour = dayOfWeek === 6 ? 17 : CLOSING_TIME;

  for (let hour = OPENING_TIME; hour < closeHour; hour++) {
    for (let min = 0; min < 60; min += SLOT_INTERVAL) {
      const time = `${String(hour).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
      const timeMinutes = hour * 60 + min;

      const now = new Date();
      const slotDate = new Date(`${date}T${time}:00`);
      if (slotDate.toDateString() === now.toDateString() && slotDate <= now) {
        slots.push({ time, available: false });
        continue;
      }

      if (timeMinutes + duration > closeHour * 60) {
        slots.push({ time, available: false });
        continue;
      }

      const slotStart = timeMinutes;
      const slotEnd = slotStart + duration;
      const isAvailable = !appointments.some((apt) => {
        const [aptHour, aptMin] = apt.time.split(":").map(Number);
        const aptStart = aptHour * 60 + aptMin;
        const aptEnd = aptStart + apt.serviceDuration;
        return slotStart < aptEnd && slotEnd > aptStart;
      });

      slots.push({ time, available: isAvailable });
    }
  }

  return slots;
}

// ==================== SAMPLE APPOINTMENTS ====================

export const sampleAppointments: Appointment[] = [
  { id: "apt_sample_1", barberId: "b1", barberName: "Ricardo Silva", serviceId: "s1", serviceName: "Corte Degradê", servicePrice: 55, serviceDuration: 40, clientName: "Carlos Almeida", clientTelegram: "@carlos_alm", clientEmail: "carlos@email.com", date: new Date(Date.now() + 86400000).toISOString().split("T")[0], time: "09:00", status: "confirmed", createdAt: new Date().toISOString() },
  { id: "apt_sample_2", barberId: "b2", barberName: "Thiago Santos", serviceId: "s5", serviceName: "Corte + Barba", servicePrice: 75, serviceDuration: 60, clientName: "Pedro Mendes", clientTelegram: "@pedro_m", clientEmail: "pedro@email.com", date: new Date(Date.now() + 86400000).toISOString().split("T")[0], time: "10:00", status: "confirmed", createdAt: new Date().toISOString() },
  { id: "apt_sample_3", barberId: "b3", barberName: "Lucas Oliveira", serviceId: "s2", serviceName: "Corte Tradicional", servicePrice: 45, serviceDuration: 30, clientName: "Marcos Paulo", clientTelegram: "@marcos_p", clientEmail: "marcos@email.com", date: new Date(Date.now() + 86400000 * 2).toISOString().split("T")[0], time: "14:00", status: "confirmed", createdAt: new Date().toISOString() },
];
