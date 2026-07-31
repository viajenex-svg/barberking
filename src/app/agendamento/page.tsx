"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import {
  Calendar,
  Scissors,
  User,
  Clock,
  ChevronLeft,
  CheckCircle,
  Sparkles,
  MessageSquare,
  Send,
  QrCode,
  Copy,
  Check,
  Store,
} from "lucide-react";
import { services, barbers, generateTimeSlots, createAppointment } from "@/lib/store";
import {
  getPixSettings,
  generatePixPayload,
  formatPixCopyPaste,
  type PixSettings,
} from "@/lib/pix";
import ServiceCard from "@/components/ServiceCard";
import BarberCard from "@/components/BarberCard";
import ScheduleCalendar from "@/components/ScheduleCalendar";
import TimeSlotPicker from "@/components/TimeSlotPicker";
import GoogleLoginButton from "@/components/GoogleLoginButton";
import { getCurrentUser, type AppUser } from "@/lib/auth";
import type { Service, Barber } from "@/types";

type Step = "service" | "barber" | "date" | "time" | "info" | "payment" | "confirm";

const stepConfig: { key: Step; label: string; icon: any }[] = [
  { key: "service", label: "Serviço", icon: Scissors },
  { key: "barber", label: "Barbeiro", icon: User },
  { key: "date", label: "Data", icon: Calendar },
  { key: "time", label: "Horário", icon: Clock },
  { key: "info", label: "Dados", icon: MessageSquare },
  { key: "payment", label: "Pagamento", icon: QrCode },
];

export default function AgendamentoPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<Step>("service");
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedBarber, setSelectedBarber] = useState<Barber | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [timeSlots, setTimeSlots] = useState<any[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [clientName, setClientName] = useState("");
  const [clientTelegram, setClientTelegram] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [loggedUser, setLoggedUser] = useState<AppUser | null>(null);
  const [notes, setNotes] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [telegramActivationLink, setTelegramActivationLink] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"pix" | "store">("pix");
  const [pixSettings, setPixSettings] = useState<PixSettings | null>(null);
  const [pixPayload, setPixPayload] = useState("");
  const [pixQrDataUrl, setPixQrDataUrl] = useState("");
  const [pixCopied, setPixCopied] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("in-view");
        });
      },
      { threshold: 0.1 }
    );
    const elements = sectionRef.current?.querySelectorAll(".animate-on-scroll");
    elements?.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Carrega as configurações do PIX (chave da barbearia)
  useEffect(() => {
    setPixSettings(getPixSettings());
  }, []);

  // Preenche automaticamente nome/email se o cliente estiver logado com Google
  useEffect(() => {
    getCurrentUser().then((u) => {
      if (u) {
        setLoggedUser(u);
        if (u.email) setClientEmail((prev) => prev || u.email);
        if (u.name) setClientName((prev) => prev || u.name);
      }
    });
  }, []);

  // Gera o PIX quando o cliente chega na etapa de pagamento
  useEffect(() => {
    if (currentStep === "payment" && selectedService && pixSettings) {
      try {
        const payload = generatePixPayload({
          settings: pixSettings,
          amount: selectedService.price,
          txid: `bk${Date.now().toString().slice(-18)}`,
        });
        setPixPayload(payload);
        // Gera o QR Code localmente (sem enviar o payload para serviços externos)
        QRCode.toDataURL(payload, {
          width: 220,
          margin: 1,
          color: { dark: "#111827", light: "#ffffff" },
        })
          .then((url) => setPixQrDataUrl(url))
          .catch(() => setPixQrDataUrl(""));
      } catch {
        setPixPayload("");
        setPixQrDataUrl("");
      }
    }
  }, [currentStep, selectedService, pixSettings]);

  useEffect(() => {
    if (selectedDate && selectedBarber && selectedService) {
      setLoadingSlots(true);
      setSelectedTime(null);
      const loadSlots = async () => {
        const slots = await generateTimeSlots(selectedDate, selectedBarber.id, selectedService.duration);
        setTimeSlots(slots);
        setLoadingSlots(false);
      };
      loadSlots();
    } else {
      setTimeSlots([]);
      setSelectedTime(null);
    }
  }, [selectedDate, selectedBarber, selectedService]);

  const canProceed = () => {
    switch (currentStep) {
      case "service": return !!selectedService;
      case "barber": return !!selectedBarber;
      case "date": return !!selectedDate;
      case "time": return !!selectedTime;
      case "info":
        return clientName.trim().length >= 3 && clientEmail.includes("@");
      case "payment": return true;
      default: return false;
    }
  };

  const handleNext = () => {
    const steps: Step[] = ["service", "barber", "date", "time", "info", "payment"];
    const idx = steps.indexOf(currentStep);
    if (idx < steps.length - 1 && canProceed()) {
      setCurrentStep(steps[idx + 1]);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleBack = () => {
    const steps: Step[] = ["service", "barber", "date", "time", "info", "payment"];
    const idx = steps.indexOf(currentStep);
    if (idx > 0) {
      setCurrentStep(steps[idx - 1]);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const copyPix = async () => {
    if (!pixPayload) return;
    try {
      await navigator.clipboard.writeText(pixPayload);
      setPixCopied(true);
      setTimeout(() => setPixCopied(false), 2000);
    } catch {
      // Fallback para navegadores sem clipboard API
      const ta = document.createElement("textarea");
      ta.value = pixPayload;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setPixCopied(true);
      setTimeout(() => setPixCopied(false), 2000);
    }
  };

  const handleConfirm = async () => {
    if (!selectedService || !selectedBarber || !selectedDate || !selectedTime) return;

    const appointment = await createAppointment({
      barberId: selectedBarber.id,
      barberName: selectedBarber.name,
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      servicePrice: selectedService.price,
      serviceDuration: selectedService.duration,
      clientName,
      clientTelegram: clientTelegram.trim().replace("@", ""),
      clientEmail,
      date: selectedDate,
      time: selectedTime,
      status: "confirmed",
      // Só marca como PIX aguardando se houver payload gerado (chave configurada)
      paymentStatus: paymentMethod === "pix" && pixPayload ? "pending" : "unpaid",
      paymentPixCopyPaste: paymentMethod === "pix" && pixPayload ? pixPayload : "",
      notes,
    });

    // Verifica se o bot do Telegram está configurado para exibir o link de ativação
    try {
      const cfgRes = await fetch("/api/notifications/send");
      const cfgData = await cfgRes.json();
      const cfg = cfgData?.data;
      if (cfg?.clientTelegramEnabled && cfg?.telegramBotUsername && appointment) {
        setTelegramActivationLink(
          `https://t.me/${cfg.telegramBotUsername.replace("@", "")}?start=${appointment.id}`
        );
      }
    } catch {
      // Sem link de ativação disponível
    }

    // Enviar notificação de confirmação
    if (appointment && (appointment.clientEmail || appointment.clientTelegram)) {
      try {
        await fetch("/api/notifications/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            appointmentId: appointment.id,
            type: "confirmation",
          }),
        });
      } catch {
        // Notificação não crítica - não impede o fluxo
        console.log("Notificação não pôde ser enviada (serviço não configurado)");
      }
    }

    setShowSuccess(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setCurrentStep("service");
    setSelectedService(null);
    setSelectedBarber(null);
    setSelectedDate(null);
    setSelectedTime(null);
    setClientName("");
    setClientTelegram("");
    setClientEmail("");
    setNotes("");
    setShowSuccess(false);
    setTelegramActivationLink("");
    setPaymentMethod("pix");
    setPixPayload("");
    setPixQrDataUrl("");
    setPixCopied(false);
  };

  if (showSuccess) {
    return (
      <div className="pt-28 pb-20 min-h-screen flex items-center justify-center">
        <div className="max-w-lg mx-auto px-4 text-center animate-scale-in">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-green-500/25">
            <CheckCircle className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-dark-900 dark:text-white mb-4">
            Agendamento Confirmado! 🎉
          </h1>
          <p className="text-dark-500 dark:text-dark-400 mb-8">
            Seu horário foi reservado com sucesso. Você receberá um lembrete próximo do dia.
          </p>
          <div className="card p-6 text-left space-y-3 mb-8">
            <div className="flex justify-between py-2 border-b border-dark-100 dark:border-dark-800">
              <span className="text-sm text-dark-500 dark:text-dark-400">Serviço</span>
              <span className="text-sm font-semibold text-dark-900 dark:text-white">{selectedService?.name}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-dark-100 dark:border-dark-800">
              <span className="text-sm text-dark-500 dark:text-dark-400">Barbeiro</span>
              <span className="text-sm font-semibold text-dark-900 dark:text-white">{selectedBarber?.name}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-dark-100 dark:border-dark-800">
              <span className="text-sm text-dark-500 dark:text-dark-400">Data</span>
              <span className="text-sm font-semibold text-dark-900 dark:text-white">
                {new Date(selectedDate! + "T12:00:00").toLocaleDateString("pt-BR")}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-dark-100 dark:border-dark-800">
              <span className="text-sm text-dark-500 dark:text-dark-400">Horário</span>
              <span className="text-sm font-semibold text-dark-900 dark:text-white">{selectedTime}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-sm text-dark-500 dark:text-dark-400">Valor</span>
              <span className="text-lg font-display font-bold text-barber-600 dark:text-barber-400">
                R$ {selectedService?.price.toFixed(2).replace(".", ",")}
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-sm text-dark-500 dark:text-dark-400">Pagamento</span>
              <span className={`text-sm font-semibold ${
                paymentMethod === "pix" && pixPayload
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-dark-600 dark:text-dark-300"
              }`}>
                {paymentMethod === "pix" && pixPayload
                  ? "PIX (aguardando confirmação)"
                  : "Na barbearia"}
              </span>
            </div>
          </div>

          {/* PIX copia e cola novamente (caso o cliente não tenha copiado antes) */}
          {paymentMethod === "pix" && pixPayload && (
            <div className="mb-8 p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center shrink-0">
                  <QrCode className="w-5 h-5 text-white" />
                </div>
                <div className="text-left">
                  <h3 className="font-display font-semibold text-dark-900 dark:text-white">
                    Pague agora com PIX 💳
                  </h3>
                  <p className="text-xs text-dark-500 dark:text-dark-400">
                    Use o QR Code da etapa anterior ou copie o código abaixo no app do seu banco.
                  </p>
                </div>
              </div>
              <button
                onClick={copyPix}
                className="btn-primary w-full flex items-center justify-center gap-2 text-sm"
              >
                {pixCopied ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                {pixCopied ? "PIX copiado!" : "Copiar código PIX"}
              </button>
              <p className="text-[10px] text-dark-400 dark:text-dark-500 mt-2 break-all leading-relaxed text-center">
                {formatPixCopyPaste(pixPayload)}
              </p>
            </div>
          )}

          {/* Ativar notificações no Telegram */}
          {telegramActivationLink && (
            <div className="mb-8 p-6 rounded-2xl bg-gradient-to-br from-sky-500/10 to-blue-600/10 border border-sky-300/40 dark:border-sky-500/30">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shrink-0">
                  <Send className="w-5 h-5 text-white" />
                </div>
                <div className="text-left">
                  <h3 className="font-display font-semibold text-dark-900 dark:text-white">
                    Receba avisos no Telegram 📲
                  </h3>
                  <p className="text-xs text-dark-500 dark:text-dark-400">
                    Ative para receber a confirmação e o lembrete direto no seu Telegram.
                  </p>
                </div>
              </div>
              <a
                href={telegramActivationLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                Ativar notificações no Telegram
              </a>
              <p className="text-xs text-dark-400 dark:text-dark-500 mt-2">
                1. Clique no botão · 2. Toque em <strong>Iniciar</strong> no bot · Pronto! ✅
              </p>
            </div>
          )}

          <div className="flex gap-4 justify-center">
            <button onClick={resetForm} className="btn-secondary">
              Novo Agendamento
            </button>
            <button onClick={() => router.push("/")} className="btn-primary">
              Voltar ao Início
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentIndex = stepConfig.findIndex((s) => s.key === currentStep);
  const progress = ((currentIndex + 1) / stepConfig.length) * 100;

  return (
    <div ref={sectionRef} className="pt-28 pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12 animate-on-scroll">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-barber-50 dark:bg-barber-950/30 border border-barber-200 dark:border-barber-800/50 text-sm font-medium text-barber-700 dark:text-barber-300 mb-4">
            <Calendar className="w-4 h-4" />
            Agendamento Online
          </span>
          <h1 className="section-title mb-4">Agende seu Horário</h1>
          <p className="section-subtitle">
            Escolha o serviço, barbeiro e horário ideal para você.
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-12 animate-on-scroll">
          <div className="flex items-center justify-between max-w-3xl mx-auto">
            {stepConfig.map((step, idx) => (
              <div key={step.key} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${
                      idx <= currentIndex
                        ? "bg-barber-500 text-white shadow-lg shadow-barber-500/25 scale-105"
                        : "bg-dark-100 dark:bg-dark-800 text-dark-400 dark:text-dark-500"
                    }`}
                  >
                    <step.icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-[10px] mt-1.5 font-medium ${
                      idx <= currentIndex
                        ? "text-barber-600 dark:text-barber-400"
                        : "text-dark-400 dark:text-dark-600"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
                {idx < stepConfig.length - 1 && (
                  <div className="w-12 sm:w-20 h-0.5 mx-2 sm:mx-4 rounded-full bg-dark-200 dark:bg-dark-700 overflow-hidden">
                    <div
                      className="h-full bg-barber-500 transition-all duration-500"
                      style={{
                        width: `${idx < currentIndex ? 100 : idx === currentIndex ? 0 : 0}%`,
                      }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-dark-200 dark:bg-dark-800 rounded-full mb-12 overflow-hidden animate-on-scroll">
          <div
            className="h-full bg-gradient-to-r from-barber-500 to-amber-600 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Step Content */}
        <div className="animate-on-scroll">
          {/* Step 1: Service */}
          {currentStep === "service" && (
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-2">
                  Escolha o Serviço
                </h2>
                <p className="text-dark-500 dark:text-dark-400">
                  Selecione o serviço que deseja realizar.
                </p>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {services.map((service) => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    onSelect={(s) => setSelectedService(s)}
                    isSelected={selectedService?.id === service.id}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Barber */}
          {currentStep === "barber" && (
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-2">
                  Escolha o Barbeiro
                </h2>
                <p className="text-dark-500 dark:text-dark-400">
                  Selecione o profissional da sua preferência.
                </p>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {barbers.map((barber) => (
                  <BarberCard
                    key={barber.id}
                    barber={barber}
                    onSelect={(b) => setSelectedBarber(b)}
                    isSelected={selectedBarber?.id === barber.id}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Date */}
          {currentStep === "date" && (
            <div className="space-y-8 max-w-md mx-auto">
              <div className="text-center">
                <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-2">
                  Escolha a Data
                </h2>
                <p className="text-dark-500 dark:text-dark-400">
                  Selecione o dia para seu agendamento.
                </p>
              </div>
              <ScheduleCalendar
                selectedDate={selectedDate}
                onSelectDate={(date) => setSelectedDate(date)}
              />
            </div>
          )}

          {/* Step 4: Time */}
          {currentStep === "time" && (
            <div className="space-y-8 max-w-md mx-auto">
              <div className="text-center">
                <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-2">
                  Escolha o Horário
                </h2>
                <p className="text-dark-500 dark:text-dark-400">
                  Selecione um horário disponível.
                </p>
              </div>
              <TimeSlotPicker
                slots={timeSlots}
                selectedTime={selectedTime}
                onSelectTime={setSelectedTime}
                loading={loadingSlots}
              />
            </div>
          )}

          {/* Step 6: Pagamento */}
          {currentStep === "payment" && (
            <div className="space-y-8 max-w-lg mx-auto">
              <div className="text-center">
                <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-2">
                  Pagamento
                </h2>
                <p className="text-dark-500 dark:text-dark-400">
                  Escolha como deseja pagar o serviço.
                </p>
              </div>

              <div className="space-y-4">
                {/* Opção PIX */}
                <button
                  onClick={() => setPaymentMethod("pix")}
                  className={`w-full text-left p-6 rounded-2xl border-2 transition-all duration-300 ${
                    paymentMethod === "pix"
                      ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 shadow-lg shadow-emerald-500/10"
                      : "border-dark-200 dark:border-dark-700 bg-white dark:bg-dark-800 hover:border-emerald-400"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                      paymentMethod === "pix"
                        ? "bg-gradient-to-br from-emerald-500 to-green-600 text-white"
                        : "bg-dark-100 dark:bg-dark-700 text-dark-500"
                    }`}>
                      <QrCode className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-dark-900 dark:text-white">
                        Pagar com PIX agora
                      </h3>
                      <p className="text-xs text-dark-500 dark:text-dark-400">
                        {pixSettings
                          ? "Escaneie o QR Code ou use o copia e cola no app do seu banco."
                          : "Pagamento via PIX em breve — escolha esta opção e pague na barbearia."}
                      </p>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 shrink-0 ${
                      paymentMethod === "pix"
                        ? "border-emerald-500 bg-emerald-500"
                        : "border-dark-300"
                    }`}>
                      {paymentMethod === "pix" && (
                        <Check className="w-3.5 h-3.5 text-white m-auto" />
                      )}
                    </div>
                  </div>

                  {paymentMethod === "pix" && pixSettings && pixPayload && (
                    <div className="mt-5 p-4 rounded-xl bg-white dark:bg-dark-900/60 border border-emerald-100 dark:border-emerald-900/40">
                      <div className="flex flex-col sm:flex-row items-center gap-6">
                        <div className="bg-white p-3 rounded-xl shadow-sm shrink-0">
                          {pixQrDataUrl ? (
                            <img
                              src={pixQrDataUrl}
                              alt="QR Code PIX"
                              width={220}
                              height={220}
                              className="rounded-lg"
                            />
                          ) : (
                            <div className="w-[220px] h-[220px] flex items-center justify-center text-xs text-dark-400 bg-dark-50 dark:bg-dark-800 rounded-lg">
                              Gerando QR Code...
                            </div>
                          )}
                        </div>
                        <div className="flex-1 w-full min-w-0">
                          <p className="text-sm font-semibold text-dark-900 dark:text-white mb-1">
                            {selectedService?.name}
                          </p>
                          <p className="text-2xl font-display font-bold text-emerald-600 dark:text-emerald-400 mb-3">
                            R$ {selectedService?.price.toFixed(2).replace(".", ",")}
                          </p>
                          <button
                            onClick={copyPix}
                            className="btn-secondary text-xs w-full flex items-center justify-center gap-2"
                          >
                            {pixCopied ? (
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            {pixCopied ? "PIX copiado!" : "Copiar código PIX"}
                          </button>
                          <p className="text-[10px] text-dark-400 dark:text-dark-500 mt-2 break-all leading-relaxed">
                            {formatPixCopyPaste(pixPayload)}
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-3 text-center">
                        Após pagar, clique em <strong>Confirmar Agendamento</strong>.
                      </p>
                    </div>
                  )}
                </button>

                {/* Opção pagar na barbearia */}
                <button
                  onClick={() => setPaymentMethod("store")}
                  className={`w-full text-left p-6 rounded-2xl border-2 transition-all duration-300 ${
                    paymentMethod === "store"
                      ? "border-barber-500 bg-barber-50 dark:bg-barber-950/20 shadow-lg shadow-barber-500/10"
                      : "border-dark-200 dark:border-dark-700 bg-white dark:bg-dark-800 hover:border-barber-400"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                      paymentMethod === "store"
                        ? "bg-gradient-to-br from-barber-500 to-amber-600 text-white"
                        : "bg-dark-100 dark:bg-dark-700 text-dark-500"
                    }`}>
                      <Store className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-dark-900 dark:text-white">
                        Pagar na barbearia
                      </h3>
                      <p className="text-xs text-dark-500 dark:text-dark-400">
                        Dinheiro, cartão ou PIX na hora do atendimento.
                      </p>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 shrink-0 ${
                      paymentMethod === "store"
                        ? "border-barber-500 bg-barber-500"
                        : "border-dark-300"
                    }`}>
                      {paymentMethod === "store" && (
                        <Check className="w-3.5 h-3.5 text-white m-auto" />
                      )}
                    </div>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* Step 5: Client Info */}
          {currentStep === "info" && (
            <div className="space-y-8 max-w-lg mx-auto">
              <div className="text-center">
                <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-2">
                  Seus Dados
                </h2>
                <p className="text-dark-500 dark:text-dark-400">
                  Preencha suas informações para confirmar o agendamento.
                </p>
              </div>

              <div className="card p-8 space-y-6">
                {/* Login Google */}
                {loggedUser ? (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
                      {loggedUser.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300 truncate">
                        Logado como {loggedUser.name}
                      </p>
                      <p className="text-xs text-emerald-700/70 dark:text-emerald-400/70 truncate">
                        {loggedUser.email} — seus dados já estão preenchidos
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-dark-50 dark:bg-dark-800/60 border border-dark-100 dark:border-dark-700">
                    <div className="flex items-center gap-3">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-dark-700 dark:text-dark-300">
                          Quer agendar mais rápido?
                        </p>
                        <p className="text-xs text-dark-400 dark:text-dark-500">
                          Entre com sua conta Google e preenchemos seus dados automaticamente.
                        </p>
                      </div>
                      <GoogleLoginButton compact />
                    </div>
                  </div>
                )}

                {/* Summary */}
                <div className="space-y-2 pb-6 border-b border-dark-100 dark:border-dark-800">
                  <div className="flex justify-between text-sm">
                    <span className="text-dark-500 dark:text-dark-400">Serviço</span>
                    <span className="font-semibold text-dark-900 dark:text-white">{selectedService?.name}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-dark-500 dark:text-dark-400">Barbeiro</span>
                    <span className="font-semibold text-dark-900 dark:text-white">{selectedBarber?.name}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-dark-500 dark:text-dark-400">Data</span>
                    <span className="font-semibold text-dark-900 dark:text-white">
                      {selectedDate && new Date(selectedDate + "T12:00:00").toLocaleDateString("pt-BR")}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-dark-500 dark:text-dark-400">Horário</span>
                    <span className="font-semibold text-dark-900 dark:text-white">{selectedTime}</span>
                  </div>
                  <div className="flex justify-between text-sm pt-2">
                    <span className="text-dark-500 dark:text-dark-400">Valor</span>
                    <span className="text-lg font-display font-bold text-barber-600 dark:text-barber-400">
                      R$ {selectedService?.price.toFixed(2).replace(".", ",")}
                    </span>
                  </div>
                </div>

                {/* Form */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-1.5">
                      Nome Completo *
                    </label>
                    <input
                      type="text"
                      placeholder="Seu nome"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-1.5">
                      Email *
                    </label>
                    <input
                      type="email"
                      placeholder="seu@email.com"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      className="input-field"
                    />
                    <p className="text-xs text-dark-400 dark:text-dark-500 mt-1">
                      Enviaremos a confirmação e o lembrete para este email.
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-1.5">
                      Telegram <span className="text-dark-400 dark:text-dark-500 font-normal">(opcional)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="@seu_usuario"
                      value={clientTelegram}
                      onChange={(e) => setClientTelegram(e.target.value)}
                      className="input-field"
                    />
                    <p className="text-xs text-dark-400 dark:text-dark-500 mt-1">
                      Informe seu usuário do Telegram para contato pela barbearia.
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-1.5">
                      Observações
                    </label>
                    <textarea
                      placeholder="Alguma observação especial?"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="input-field min-h-[80px] resize-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-12 max-w-lg mx-auto">
            {currentStep !== "service" ? (
              <button onClick={handleBack} className="btn-secondary flex items-center gap-2">
                <ChevronLeft className="w-4 h-4" />
                Voltar
              </button>
            ) : (
              <div />
            )}
            {currentStep === "payment" ? (
              <button
                onClick={handleConfirm}
                disabled={!canProceed()}
                className="btn-primary flex items-center gap-2"
              >
                <CheckCircle className="w-5 h-5" />
                Confirmar Agendamento
              </button>
            ) : (
              <button
                onClick={handleNext}
                disabled={!canProceed()}
                className="btn-primary"
              >
                {currentStep === "info" ? "Ir para Pagamento" : "Continuar"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
