"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Calendar,
  Scissors,
  User,
  Clock,
  CalendarDays,
  DollarSign,
  RefreshCw,
  Ban,
  Bell,
  CalendarPlus,
} from "lucide-react";
import {
  getAppointmentsByEmail,
  updateAppointmentStatus,
} from "@/lib/store";
import { getCurrentUser, type AppUser } from "@/lib/auth";
import GoogleLoginButton from "@/components/GoogleLoginButton";
import type { Appointment } from "@/types";

const statusConfig = {
  confirmed: {
    label: "Confirmado",
    textColor: "text-emerald-700 dark:text-emerald-400",
    bgColor: "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/30",
  },
  completed: {
    label: "Concluído",
    textColor: "text-blue-700 dark:text-blue-400",
    bgColor: "bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800/30",
  },
  cancelled: {
    label: "Cancelado",
    textColor: "text-red-700 dark:text-red-400",
    bgColor: "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800/30",
  },
};

const paymentConfig = {
  unpaid: { label: "A pagar na barbearia", textColor: "text-dark-500 dark:text-dark-400" },
  pending: { label: "PIX aguardando", textColor: "text-amber-700 dark:text-amber-400" },
  paid: { label: "Pago ✓", textColor: "text-emerald-700 dark:text-emerald-400" },
};

function formatDate(dateStr: string): string {
  return new Date(dateStr + "T12:00:00").toLocaleDateString("pt-BR", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

/** Data do agendamento em horário local (mesmo fuso do calendário) */
function aptDate(a: Appointment): Date {
  return new Date(`${a.date}T${a.time}:00`);
}

export default function MeusAgendamentosPage() {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingAppts, setLoadingAppts] = useState(false);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [error, setError] = useState("");

  const loadAppointments = useCallback(async (email: string) => {
    setLoadingAppts(true);
    setError("");
    try {
      const all = await getAppointmentsByEmail(email);
      setAppointments(all);
    } catch {
      setError("Não foi possível carregar seus agendamentos.");
    }
    setLoadingAppts(false);
  }, []);

  useEffect(() => {
    getCurrentUser().then((u) => {
      setUser(u);
      if (u?.email) loadAppointments(u.email);
      setLoading(false);
    });
  }, [loadAppointments]);

  const handleCancel = async (id: string) => {
    if (!confirm("Tem certeza que deseja cancelar este agendamento?")) return;
    await updateAppointmentStatus(id, "cancelled");
    if (user?.email) loadAppointments(user.email);
  };

  const now = new Date();
  // Compara em horário local (date/time vêm do calendário em horário local)
  const isUpcoming = (a: Appointment) =>
    a.status === "confirmed" && aptDate(a) >= now;
  const upcoming = appointments.filter(isUpcoming).sort((a, b) => aptDate(a).getTime() - aptDate(b).getTime());
  // Histórico: mais recente primeiro
  const past = appointments
    .filter((a) => !isUpcoming(a))
    .sort((a, b) => aptDate(b).getTime() - aptDate(a).getTime());

  if (loading) {
    return (
      <div className="pt-28 pb-20 min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-barber-500"></div>
      </div>
    );
  }

  // Não logado: pede login
  if (!user) {
    return (
      <div className="pt-28 pb-20 min-h-screen flex items-center justify-center">
        <div className="max-w-md mx-auto px-4 text-center animate-scale-in">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-barber-500 to-amber-600 flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-barber-500/25">
            <CalendarDays className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-dark-900 dark:text-white mb-4">
            Meus Agendamentos
          </h1>
          <p className="text-dark-500 dark:text-dark-400 mb-8">
            Entre com sua conta Google para ver e gerenciar seus agendamentos.
          </p>
          <div className="flex justify-center mb-6">
            <GoogleLoginButton />
          </div>
          <Link href="/agendamento" className="btn-secondary inline-flex items-center gap-2">
            <CalendarPlus className="w-4 h-4" />
            Fazer um agendamento
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-display font-bold text-dark-900 dark:text-white">
              Meus Agendamentos
            </h1>
            <p className="text-dark-500 dark:text-dark-400 mt-1">
              Olá, {user.name.split(" ")[0]}! Aqui estão seus horários.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => user.email && loadAppointments(user.email)}
              disabled={loadingAppts}
              className="btn-secondary flex items-center gap-2 text-sm"
            >
              <RefreshCw className={`w-4 h-4 ${loadingAppts ? "animate-spin" : ""}`} />
              Atualizar
            </button>
            <Link href="/agendamento" className="btn-primary flex items-center gap-2 text-sm">
              <CalendarPlus className="w-4 h-4" />
              Novo Agendamento
            </Link>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/30 text-sm text-red-700 dark:text-red-400">
            {error}
          </div>
        )}

        {loadingAppts ? (
          <div className="card p-12 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-barber-500 mx-auto"></div>
          </div>
        ) : appointments.length === 0 ? (
          <div className="card p-12 text-center">
            <Calendar className="w-12 h-12 text-dark-300 dark:text-dark-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-dark-900 dark:text-white mb-2">
              Você ainda não tem agendamentos
            </h3>
            <p className="text-dark-500 dark:text-dark-400 text-sm mb-6">
              Agende seu primeiro horário e receba confirmação e lembrete por email.
            </p>
            <Link href="/agendamento" className="btn-primary inline-flex items-center gap-2">
              <CalendarPlus className="w-4 h-4" />
              Agendar agora
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Próximos */}
            {upcoming.length > 0 && (
              <div>
                <h2 className="text-lg font-display font-semibold text-dark-900 dark:text-white mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Próximos agendamentos
                </h2>
                <div className="space-y-4">
                  {upcoming.map((apt) => {
                    const status = statusConfig[apt.status as keyof typeof statusConfig] || statusConfig.confirmed;
                    const payment = paymentConfig[(apt.paymentStatus || "unpaid") as keyof typeof paymentConfig] || paymentConfig.unpaid;
                    return (
                      <div key={apt.id} className="card p-5 hover:shadow-lg transition-all duration-300">
                        <div className="flex flex-col md:flex-row md:items-center gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-2">
                              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-barber-500 to-amber-600 flex items-center justify-center text-white shrink-0">
                                <Scissors className="w-5 h-5" />
                              </div>
                              <div>
                                <h3 className="font-semibold text-dark-900 dark:text-white">
                                  {apt.serviceName}
                                </h3>
                                <div className="flex items-center gap-1.5 text-xs text-dark-400">
                                  <User className="w-3 h-3" />
                                  {apt.barberName}
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 min-w-[140px]">
                            <Clock className="w-4 h-4 text-barber-500 shrink-0" />
                            <div>
                              <div className="text-sm font-medium text-dark-900 dark:text-white">
                                {formatDate(apt.date)} · {apt.time}
                              </div>
                              <div className="text-xs text-dark-400">
                                {apt.serviceDuration} min
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 min-w-[120px]">
                            <DollarSign className="w-4 h-4 text-barber-500 shrink-0" />
                            <span className="text-lg font-display font-bold text-barber-600 dark:text-barber-400">
                              R$ {apt.servicePrice.toFixed(2).replace(".", ",")}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`px-3 py-1 rounded-lg text-xs font-semibold border ${status.bgColor} ${status.textColor}`}>
                              {status.label}
                            </span>
                            {apt.paymentStatus && apt.paymentStatus !== "unpaid" && (
                              <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${payment.textColor}`}>
                                {payment.label}
                              </span>
                            )}
                            {apt.status === "confirmed" && aptDate(apt) >= now && (
                              <button
                                onClick={() => handleCancel(apt.id)}
                                className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600 dark:text-red-400 transition-colors"
                                title="Cancelar agendamento"
                              >
                                <Ban className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Histórico */}
            {past.length > 0 && (
              <div>
                <h2 className="text-lg font-display font-semibold text-dark-900 dark:text-white mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-dark-300 dark:bg-dark-600" />
                  Histórico
                </h2>
                <div className="space-y-3">
                  {past.map((apt) => {
                    const status = statusConfig[apt.status as keyof typeof statusConfig] || statusConfig.confirmed;
                    return (
                      <div key={apt.id} className="card p-4 opacity-80">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                          <div className="flex-1 min-w-0">
                            <h3 className="text-sm font-semibold text-dark-900 dark:text-white">
                              {apt.serviceName}
                            </h3>
                            <p className="text-xs text-dark-400">
                              {apt.barberName} · {formatDate(apt.date)} · {apt.time}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-display font-bold text-barber-600 dark:text-barber-400">
                              R$ {apt.servicePrice.toFixed(2).replace(".", ",")}
                            </span>
                            <span className={`px-3 py-1 rounded-lg text-xs font-semibold border ${status.bgColor} ${status.textColor}`}>
                              {status.label}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Lembrete */}
        <div className="mt-10 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/30 flex items-start gap-3">
          <Bell className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800 dark:text-amber-300">
            🔔 Você receberá um <strong>lembrete por email</strong> no dia anterior ao seu agendamento.
            Precisa cancelar? Basta tocar no ícone <Ban className="w-3.5 h-3.5 inline" /> ao lado do horário.
          </p>
        </div>
      </div>
    </div>
  );
}
