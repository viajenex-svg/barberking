export interface Barber {
  id: string;
  name: string;
  photo: string;
  bio: string;
  specialties: string[];
  rating: number;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number; // minutes
  image: string;
  category: string;
}

export interface TimeSlot {
  time: string;
  available: boolean;
}

export interface Appointment {
  id: string;
  barberId: string;
  barberName: string;
  serviceId: string;
  serviceName: string;
  servicePrice: number;
  serviceDuration: number;
  clientName: string;
  clientTelegram?: string;
  clientTelegramChatId?: string;
  clientEmail: string;
  date: string;
  time: string;
  status: "confirmed" | "cancelled" | "completed";
  paymentStatus?: "unpaid" | "pending" | "paid";
  paymentPixCopyPaste?: string;
  notes?: string;
  createdAt: string;
}

export interface DaySchedule {
  date: string;
  dayOfWeek: number;
  slots: TimeSlot[];
}
