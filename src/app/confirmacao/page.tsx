"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle, Calendar, Scissors, User, Clock, DollarSign, Home, Plus } from "lucide-react";

function ConfirmacaoContent() {
  const searchParams = useSearchParams();

  const serviceName = searchParams.get("service") || "Serviço";
  const barberName = searchParams.get("barber") || "Barbeiro";
  const date = searchParams.get("date") || "Data";
  const time = searchParams.get("time") || "Horário";
  const price = searchParams.get("price") || "0";

  const formattedDate = date.includes("-")
    ? new Date(date + "T12:00:00").toLocaleDateString("pt-BR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : date;

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="max-w-lg mx-auto px-4 text-center animate-scale-in">
        {/* Success Icon */}
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-green-500/25">
          <CheckCircle className="w-12 h-12 text-white" />
        </div>

        <h1 className="text-3xl md:text-4xl font-display font-bold text-dark-900 dark:text-white mb-4">
          Agendamento Confirmado! 🎉
        </h1>
        <p className="text-dark-500 dark:text-dark-400 mb-8 text-lg">
          Seu horário foi reservado com sucesso. Você receberá um lembrete próximo do dia.
        </p>

        {/* Appointment Details */}
        <div className="card p-6 text-left space-y-4 mb-8">
          <h3 className="font-display font-semibold text-dark-900 dark:text-white text-center pb-4 border-b border-dark-100 dark:border-dark-800">
            Detalhes do Agendamento
          </h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-barber-100 dark:bg-barber-950/30 flex items-center justify-center">
                <Scissors className="w-4 h-4 text-barber-600 dark:text-barber-400" />
              </div>
              <div>
                <span className="text-xs text-dark-400">Serviço</span>
                <p className="text-sm font-semibold text-dark-900 dark:text-white">{serviceName}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-barber-100 dark:bg-barber-950/30 flex items-center justify-center">
                <User className="w-4 h-4 text-barber-600 dark:text-barber-400" />
              </div>
              <div>
                <span className="text-xs text-dark-400">Barbeiro</span>
                <p className="text-sm font-semibold text-dark-900 dark:text-white">{barberName}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-barber-100 dark:bg-barber-950/30 flex items-center justify-center">
                <Calendar className="w-4 h-4 text-barber-600 dark:text-barber-400" />
              </div>
              <div>
                <span className="text-xs text-dark-400">Data</span>
                <p className="text-sm font-semibold text-dark-900 dark:text-white">{formattedDate}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-barber-100 dark:bg-barber-950/30 flex items-center justify-center">
                <Clock className="w-4 h-4 text-barber-600 dark:text-barber-400" />
              </div>
              <div>
                <span className="text-xs text-dark-400">Horário</span>
                <p className="text-sm font-semibold text-dark-900 dark:text-white">{time}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 pt-3 border-t border-dark-100 dark:border-dark-800">
              <div className="w-9 h-9 rounded-lg bg-barber-100 dark:bg-barber-950/30 flex items-center justify-center">
                <DollarSign className="w-4 h-4 text-barber-600 dark:text-barber-400" />
              </div>
              <div>
                <span className="text-xs text-dark-400">Valor</span>
                <p className="text-base font-display font-bold text-barber-600 dark:text-barber-400">
                  R$ {price}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Reminder */}
        <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/30 rounded-2xl p-4 mb-8">
          <p className="text-sm text-amber-800 dark:text-amber-300">
            🔔 Enviaremos um lembrete no dia anterior ao seu agendamento. 
            Caso precise cancelar ou reagendar, entre em contato pelo email ou Telegram.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/agendamento" className="btn-secondary flex items-center justify-center gap-2">
            <Plus className="w-4 h-4" />
            Novo Agendamento
          </Link>
          <Link href="/" className="btn-primary flex items-center justify-center gap-2">
            <Home className="w-4 h-4" />
            Voltar ao Início
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ConfirmacaoPage() {
  return (
    <div className="pt-28 pb-20">
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-barber-500"></div>
          </div>
        }
      >
        <ConfirmacaoContent />
      </Suspense>
    </div>
  );
}
