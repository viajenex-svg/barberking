"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Calendar,
  Scissors,
  User,
  Clock,
  DollarSign,
  CheckCircle,
  RefreshCw,
  BarChart3,
  Mail,
  Search,
  Trash2,
  Check,
  Ban,
  Settings,
  Bell,
} from "lucide-react";
import {
  getAppointments,
  updateAppointmentStatus,
  updateAppointmentPayment,
  deleteAppointment,
  barbers,
  services,
  sampleAppointments,
} from "@/lib/store";
import type { Appointment } from "@/types";

const statusConfig = {
  confirmed: { label: "Confirmado", color: "bg-emerald-500", textColor: "text-emerald-700 dark:text-emerald-400", bgColor: "bg-emerald-50 dark:bg-emerald-950/30" },
  completed: { label: "Concluído", color: "bg-blue-500", textColor: "text-blue-700 dark:text-blue-400", bgColor: "bg-blue-50 dark:bg-blue-950/30" },
  cancelled: { label: "Cancelado", color: "bg-red-500", textColor: "text-red-700 dark:text-red-400", bgColor: "bg-red-50 dark:bg-red-950/30" },
};

const paymentConfig = {
  unpaid: { label: "Pendente", textColor: "text-dark-500 dark:text-dark-400", bgColor: "bg-dark-100 dark:bg-dark-800" },
  pending: { label: "PIX aguardando", textColor: "text-amber-700 dark:text-amber-400", bgColor: "bg-amber-50 dark:bg-amber-950/30" },
  paid: { label: "Pago ✓", textColor: "text-emerald-700 dark:text-emerald-400", bgColor: "bg-emerald-50 dark:bg-emerald-950/30" },
};

function initSampleData() {
  if (typeof window === "undefined") return;
  const stored = localStorage.getItem("barber_shop_appointments");
  if (!stored || JSON.parse(stored).length === 0) {
    localStorage.setItem("barber_shop_appointments", JSON.stringify(sampleAppointments));
  }
}

export default function AdminPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  const loadAppointments = useCallback(async () => {
    initSampleData();
    try {
      const all = await getAppointments();
      setAppointments(all);
    } catch {
      setAppointments([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const handleStatusChange = async (id: string, status: Appointment["status"]) => {
    await updateAppointmentStatus(id, status);
    loadAppointments();
  };

  const handleDelete = async (id: string) => {
    if (confirm("Tem certeza que deseja excluir este agendamento?")) {
      await deleteAppointment(id);
      loadAppointments();
    }
  };

  const handleConfirmPayment = async (id: string) => {
    await updateAppointmentPayment(id, "paid");
    loadAppointments();
  };

  const filteredAppointments = appointments.filter((apt) => {
    const matchesSearch =
      apt.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (apt.clientEmail || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (apt.clientTelegram || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      apt.serviceName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || apt.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Stats
  const today = new Date().toISOString().split("T")[0];
  const todayAppointments = appointments.filter((a) => a.date === today);
  const totalRevenue = appointments
    .filter((a) => a.status !== "cancelled")
    .reduce((sum, a) => sum + a.servicePrice, 0);
  const confirmedCount = appointments.filter((a) => a.status === "confirmed").length;
  const completedCount = appointments.filter((a) => a.status === "completed").length;

  if (loading) {
    return (
      <div className="pt-28 pb-20 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-barber-500 to-amber-600 flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Scissors className="w-8 h-8 text-white" />
          </div>
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-barber-500 mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-display font-bold text-dark-900 dark:text-white">
              Dashboard
            </h1>
            <p className="text-dark-500 dark:text-dark-400 mt-1">
              Gerencie todos os agendamentos da barbearia.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/admin/configuracoes"
              className="btn-secondary flex items-center gap-2 text-sm"
            >
              <Bell className="w-4 h-4" />
              Notificações
            </Link>
            <button
              onClick={loadAppointments}
              className="btn-secondary flex items-center gap-2 text-sm"
            >
              <RefreshCw className="w-4 h-4" />
              Atualizar
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {[
            { label: "Agendamentos Hoje", value: todayAppointments.length, icon: Calendar, color: "from-barber-500 to-amber-600" },
            { label: "Total Confirmados", value: confirmedCount, icon: CheckCircle, color: "from-emerald-500 to-green-600" },
            { label: "Total Concluídos", value: completedCount, icon: BarChart3, color: "from-blue-500 to-cyan-600" },
            { label: "Receita Total", value: `R$ ${totalRevenue.toFixed(2).replace(".", ",")}`, icon: DollarSign, color: "from-purple-500 to-pink-600" },
          ].map((stat) => (
            <div key={stat.label} className="card p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-dark-500 dark:text-dark-400 uppercase tracking-wider">
                  {stat.label}
                </span>
                <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}>
                  <stat.icon className="w-4 h-4 text-white" />
                </div>
              </div>
              <div className="text-2xl font-display font-bold text-dark-900 dark:text-white">
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400" />
            <input
              type="text"
              placeholder="Buscar por cliente, email, Telegram ou serviço..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field !pl-10"
            />
          </div>
          <div className="flex gap-2">
            {["all", "confirmed", "completed", "cancelled"].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  statusFilter === status
                    ? "bg-barber-500 text-white shadow-lg shadow-barber-500/25"
                    : "bg-white dark:bg-dark-800 border border-dark-200 dark:border-dark-700 text-dark-600 dark:text-dark-400 hover:border-barber-500"
                }`}
              >
                {status === "all" ? "Todos" : statusConfig[status as keyof typeof statusConfig]?.label}
              </button>
            ))}
          </div>
        </div>

        {/* Appointments List */}
        <div className="space-y-4">
          {filteredAppointments.length === 0 ? (
            <div className="card p-12 text-center">
              <Calendar className="w-12 h-12 text-dark-300 dark:text-dark-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-dark-900 dark:text-white mb-2">
                Nenhum agendamento encontrado
              </h3>
              <p className="text-dark-500 dark:text-dark-400 text-sm">
                {searchTerm || statusFilter !== "all"
                  ? "Tente ajustar os filtros de busca."
                  : "Ainda não há agendamentos cadastrados."}
              </p>
            </div>
          ) : (
            filteredAppointments.map((apt) => {
              const status = statusConfig[apt.status];
              return (
                <div key={apt.id} className="card p-5 hover:shadow-lg transition-all duration-300">
                  <div className="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-8">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-barber-500 to-amber-600 flex items-center justify-center text-white font-bold shrink-0">
                          {apt.clientName.charAt(0)}
                        </div>
                        <div>
                          <h3 className="font-semibold text-dark-900 dark:text-white truncate">{apt.clientName}</h3>
                          <div className="flex items-center gap-1.5 text-xs text-dark-400">
                            {apt.clientEmail && (
                              <>
                                <Mail className="w-3 h-3" />
                                <span className="truncate max-w-[180px]">{apt.clientEmail}</span>
                              </>
                            )}
                            {apt.clientTelegram && (
                              <span className="truncate max-w-[120px]">@{apt.clientTelegram.replace("@", "")}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 min-w-[160px]">
                      <Scissors className="w-4 h-4 text-barber-500 shrink-0" />
                      <div>
                        <div className="text-sm font-medium text-dark-900 dark:text-white">{apt.serviceName}</div>
                        <div className="text-xs text-dark-400">{apt.serviceDuration} min</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 min-w-[140px]">
                      <Clock className="w-4 h-4 text-barber-500 shrink-0" />
                      <div>
                        <div className="text-sm font-medium text-dark-900 dark:text-white">{apt.time}</div>
                        <div className="text-xs text-dark-400">{new Date(apt.date + "T12:00:00").toLocaleDateString("pt-BR")}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 min-w-[120px]">
                      <User className="w-4 h-4 text-dark-400 shrink-0" />
                      <span className="text-sm text-dark-600 dark:text-dark-400">{apt.barberName}</span>
                    </div>

                    <div className="text-right min-w-[80px]">
                      <div className="text-lg font-display font-bold text-barber-600 dark:text-barber-400">
                        R$ {apt.servicePrice.toFixed(2).replace(".", ",")}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${status.bgColor} ${status.textColor}`}>
                        {status.label}
                      </span>

                      {/* Status de pagamento PIX */}
                      {apt.paymentStatus && apt.paymentStatus !== "unpaid" && (
                        <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                          (paymentConfig[apt.paymentStatus as keyof typeof paymentConfig] || paymentConfig.unpaid).bgColor
                        } ${
                          (paymentConfig[apt.paymentStatus as keyof typeof paymentConfig] || paymentConfig.unpaid).textColor
                        }`}>
                          {(paymentConfig[apt.paymentStatus as keyof typeof paymentConfig] || paymentConfig.unpaid).label}
                        </span>
                      )}

                      {apt.paymentStatus === "pending" && (
                        <button
                          onClick={() => handleConfirmPayment(apt.id)}
                          className="p-2 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 transition-colors"
                          title="Confirmar pagamento PIX"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}

                      {apt.status === "confirmed" && (
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleStatusChange(apt.id, "completed")}
                            className="p-2 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 transition-colors"
                            title="Concluir"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleStatusChange(apt.id, "cancelled")}
                            className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600 dark:text-red-400 transition-colors"
                            title="Cancelar"
                          >
                            <Ban className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(apt.id)}
                            className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600 dark:text-red-400 transition-colors"
                            title="Excluir"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
