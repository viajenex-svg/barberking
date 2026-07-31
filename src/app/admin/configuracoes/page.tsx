"use client";

import { useState, useEffect } from "react";
import {
  Settings,
  Mail,
  MessageSquare,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
  Send,
  Bell,
  Smartphone,
  ExternalLink,
  Server,
} from "lucide-react";

interface ConfigStatus {
  emailConfigured: boolean;
  whatsappProvider: string;
  whatsappConfigured: boolean;
  evolutionConfigured: boolean;
  emailSender: string;
  barberShopName: string;
  barberShopPhone: string;
  evolutionApiUrl: string;
}

interface TestResult {
  success: boolean;
  email?: { success: boolean; simulated?: boolean; error?: string };
  whatsapp?: {
    success: boolean;
    simulated?: boolean;
    waMeLink?: string;
    error?: string;
    provider: string;
  };
}

const PROVIDER_LABELS: Record<string, { name: string; icon: string; desc: string }> = {
  walink: {
    name: "wa.me (Grátis - Sem Servidor)",
    icon: "🔗",
    desc: "Link que abre o WhatsApp do cliente com a mensagem pronta",
  },
  evolution: {
    name: "Evolution API (Grátis - Self-Hosted)",
    icon: "🆓",
    desc: "API open-source brasileira, precisa de servidor próprio",
  },
  meta: {
    name: "Meta Cloud API (Grátis - 1k conversas/mês)",
    icon: "☁️",
    desc: "API oficial do WhatsApp Business, sem servidor próprio",
  },
};

export default function ConfiguracoesPage() {
  const [config, setConfig] = useState<ConfigStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [testEmail, setTestEmail] = useState("");
  const [testPhone, setTestPhone] = useState("");
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [sending, setSending] = useState(false);
  const [cronResult, setCronResult] = useState<any>(null);
  const [runningCron, setRunningCron] = useState(false);
  const [showWaLink, setShowWaLink] = useState(false);
  const [waLink, setWaLink] = useState("");

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      const res = await fetch("/api/notifications/send");
      const data = await res.json();
      setConfig(data.data);
    } catch {
      console.error("Erro ao carregar configurações");
    }
    setLoading(false);
  };

  const handleTestEmail = async () => {
    if (!testEmail) return;
    setSending(true);
    setTestResult(null);

    try {
      const res = await fetch("/api/notifications/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          testMode: true,
          type: "confirmation",
          clientName: "Cliente Teste",
          clientEmail: testEmail,
          clientPhone: testPhone || "",
        }),
      });

      const data = await res.json();
      setTestResult({
        success: data.success,
        email: data.data?.notification?.email,
        whatsapp: data.data?.notification?.whatsapp,
      });

      // Show wa.me link if available
      const waLink = data.data?.notification?.whatsapp?.waMeLink;
      if (waLink) {
        setWaLink(waLink);
        setShowWaLink(true);
      }
    } catch (err: any) {
      setTestResult({ success: false });
    }
    setSending(false);
  };

  const handleGenerateWaLink = () => {
    const phone = testPhone || "(11) 99999-8888";
    const message = `✅ Teste de notificação - BarberKing`;
    const link = `https://wa.me/55${phone.replace(/\D/g, "").slice(-11)}?text=${encodeURIComponent(message)}`;
    setWaLink(link);
    setShowWaLink(true);
  };

  const handleRunCron = async () => {
    setRunningCron(true);
    setCronResult(null);

    try {
      const res = await fetch("/api/notifications/reminders");
      const data = await res.json();
      setCronResult(data);
    } catch {
      setCronResult({ success: false, error: "Erro ao executar CRON" });
    }
    setRunningCron(false);
  };

  const currentProvider = config?.whatsappProvider || "walink";
  const providerInfo = PROVIDER_LABELS[currentProvider] || PROVIDER_LABELS.walink;

  if (loading) {
    return (
      <div className="pt-28 pb-20 min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-barber-500"></div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-display font-bold text-dark-900 dark:text-white">
            Configurações
          </h1>
          <p className="text-dark-500 dark:text-dark-400 mt-1">
            Gerencie as notificações da barbearia.
          </p>
        </div>

        {/* Provedor WhatsApp Atual */}
        <div className="card p-6 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-display font-semibold text-dark-900 dark:text-white">
                WhatsApp — {providerInfo.icon} {providerInfo.name}
              </h2>
              <p className="text-sm text-dark-500 dark:text-dark-400">
                {providerInfo.desc}
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            {/* wa.me link */}
            <div className={`p-3 rounded-xl border ${
              currentProvider === "walink"
                ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-700 ring-1 ring-emerald-400"
                : "bg-dark-50 dark:bg-dark-800/50 border-dark-100 dark:border-dark-700"
            }`}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-lg">🔗</span>
                {currentProvider === "walink" && <CheckCircle className="w-4 h-4 text-emerald-500" />}
              </div>
              <h3 className="font-semibold text-dark-900 dark:text-white text-sm">wa.me</h3>
              <p className="text-xs text-dark-500 dark:text-dark-400">100% grátis, sem servidor</p>
            </div>

            {/* Evolution API */}
            <div className={`p-3 rounded-xl border ${
              currentProvider === "evolution"
                ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-700 ring-1 ring-emerald-400"
                : "bg-dark-50 dark:bg-dark-800/50 border-dark-100 dark:border-dark-700"
            }`}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-lg">🆓</span>
                {currentProvider === "evolution" && <CheckCircle className="w-4 h-4 text-emerald-500" />}
              </div>
              <h3 className="font-semibold text-dark-900 dark:text-white text-sm">Evolution API</h3>
              <p className="text-xs text-dark-500 dark:text-dark-400">
                {config?.evolutionConfigured ? "✅ Conectado" : "⏸️ Precisa configurar"}
              </p>
            </div>

            {/* Meta Cloud API */}
            <div className={`p-3 rounded-xl border ${
              currentProvider === "meta"
                ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-700 ring-1 ring-emerald-400"
                : "bg-dark-50 dark:bg-dark-800/50 border-dark-100 dark:border-dark-700"
            }`}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-lg">☁️</span>
                {currentProvider === "meta" && <CheckCircle className="w-4 h-4 text-emerald-500" />}
              </div>
              <h3 className="font-semibold text-dark-900 dark:text-white text-sm">Meta Cloud API</h3>
              <p className="text-xs text-dark-500 dark:text-dark-400">
                {config?.whatsappConfigured ? "✅ Conectado" : "⏸️ Precisa configurar"}
              </p>
            </div>
          </div>
        </div>

        {/* Status das Notificações */}
        <div className="card p-6 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-barber-500 to-amber-600 flex items-center justify-center">
              <Bell className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-display font-semibold text-dark-900 dark:text-white">
                Status dos Serviços
              </h2>
              <p className="text-sm text-dark-500 dark:text-dark-400">
                Veja quais serviços estão configurados.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            {/* Email Status */}
            <div className={`p-4 rounded-xl border ${
              config?.emailConfigured
                ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/30"
                : "bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/30"
            }`}>
              <div className="flex items-center gap-3 mb-2">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                  config?.emailConfigured
                    ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400"
                    : "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400"
                }`}>
                  <Mail className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-dark-900 dark:text-white text-sm">
                    Email (Resend)
                  </h3>
                  <p className="text-xs text-dark-500 dark:text-dark-400">
                    {config?.emailConfigured
                      ? "Configurado ✓"
                      : "Não configurado"}
                  </p>
                </div>
                {config?.emailConfigured ? (
                  <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-amber-500 shrink-0" />
                )}
              </div>
              <p className="text-xs text-dark-400 dark:text-dark-500">
                {config?.emailConfigured
                  ? `Enviando de: ${config.emailSender}`
                  : "Configure RESEND_API_KEY"}
              </p>
            </div>

            {/* Evolution API Status */}
            <div className={`p-4 rounded-xl border ${
              config?.evolutionConfigured
                ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/30"
                : "bg-dark-50 dark:bg-dark-800/50 border-dark-100 dark:border-dark-700"
            }`}>
              <div className="flex items-center gap-3 mb-2">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                  config?.evolutionConfigured
                    ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400"
                    : "bg-dark-100 dark:bg-dark-700 text-dark-500 dark:text-dark-400"
                }`}>
                  <Server className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-dark-900 dark:text-white text-sm">
                    Evolution API
                  </h3>
                  <p className="text-xs text-dark-500 dark:text-dark-400">
                    {config?.evolutionConfigured ? "Conectado ✓" : "Disponível"}
                  </p>
                </div>
                {config?.evolutionConfigured ? (
                  <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-dark-400 shrink-0" />
                )}
              </div>
              <p className="text-xs text-dark-400 dark:text-dark-500 truncate">
                {config?.evolutionApiUrl || "Self-hosted open-source"}
              </p>
            </div>

            {/* wa.me Status */}
            <div className="p-4 rounded-xl border bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/30">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
                  <ExternalLink className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-dark-900 dark:text-white text-sm">
                    wa.me (Grátis)
                  </h3>
                  <p className="text-xs text-dark-500 dark:text-dark-400">
                    Sempre disponível ✅
                  </p>
                </div>
                <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
              </div>
              <p className="text-xs text-dark-400 dark:text-dark-500">
                Link que abre WhatsApp com mensagem pronta
              </p>
            </div>
          </div>
        </div>

        {/* Testar Notificações */}
        <div className="card p-6 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center">
              <Send className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-display font-semibold text-dark-900 dark:text-white">
                Testar Notificações
              </h2>
              <p className="text-sm text-dark-500 dark:text-dark-400">
                Envie um teste para verificar se as notificações estão funcionando.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-1.5">
                Email para teste
              </label>
              <input
                type="email"
                placeholder="seu@email.com"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-1.5">
                WhatsApp para teste
              </label>
              <input
                type="tel"
                placeholder="(11) 99999-8888"
                value={testPhone}
                onChange={(e) => setTestPhone(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleTestEmail}
              disabled={sending || !testEmail}
              className="btn-primary flex items-center gap-2"
            >
              {sending ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              {sending ? "Enviando..." : "Enviar Teste"}
            </button>

            {currentProvider === "walink" && (
              <button
                onClick={handleGenerateWaLink}
                className="btn-secondary flex items-center gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                Gerar Link wa.me
              </button>
            )}
          </div>

          {testResult && (
            <div className="mt-4 p-4 rounded-xl bg-dark-50 dark:bg-dark-800/50 border border-dark-100 dark:border-dark-700">
              <h4 className="text-sm font-semibold text-dark-900 dark:text-white mb-2">
                Resultado do Teste:
              </h4>
              <div className="space-y-1">
                <p className="text-xs text-dark-500 dark:text-dark-400">
                  Email: {testResult.email?.simulated
                    ? "🟡 Simulado (Resend não configurado)"
                    : testResult.email?.success
                    ? `✅ Enviado com sucesso`
                    : "❌ Erro ao enviar"}
                </p>
                <p className="text-xs text-dark-500 dark:text-dark-400">
                  WhatsApp: {testResult.whatsapp?.simulated
                    ? testResult.whatsapp.waMeLink
                      ? `🟢 Link wa.me gerado`
                      : "🟡 Simulado (sem link gerado)"
                    : testResult.whatsapp?.success
                    ? `✅ Enviado via ${testResult.whatsapp.provider}`
                    : "❌ Erro ao enviar"}
                </p>
                {testResult.whatsapp?.provider === "walink" && (
                  <p className="text-xs text-barber-600 dark:text-barber-400">
                    Provedor atual: wa.me (abre WhatsApp do cliente com a mensagem)
                  </p>
                )}
                {!config?.emailConfigured && currentProvider === "walink" && (
                  <div className="mt-2 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/30">
                    <p className="text-xs text-amber-700 dark:text-amber-400">
                      <AlertCircle className="w-3 h-3 inline mr-1" />
                      Modo wa.me ativo — cliente recebe link, não mensagem direta.
                      Configure Evolution API ou Meta Cloud API para envio automático.
                    </p>
                  </div>
                )}
              </div>

              {showWaLink && waLink && (
                <div className="mt-3 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/30">
                  <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mb-1">
                    🔗 Link wa.me gerado:
                  </p>
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-barber-600 dark:text-barber-400 underline break-all hover:text-barber-700"
                  >
                    {waLink}
                  </a>
                  <button
                    onClick={() => navigator.clipboard?.writeText(waLink)}
                    className="mt-1 text-xs text-dark-500 hover:text-dark-700 dark:hover:text-dark-300 underline"
                  >
                    📋 Copiar link
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Lembretes Automáticos */}
        <div className="card p-6 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
              <Smartphone className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-display font-semibold text-dark-900 dark:text-white">
                Lembretes Automáticos
              </h2>
              <p className="text-sm text-dark-500 dark:text-dark-400">
                Os lembretes são enviados automaticamente todos os dias às 08:00 (horário de Brasília).
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-dark-50 dark:bg-dark-800/50 border border-dark-100 dark:border-dark-700 mb-4">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-barber-500" />
              <div>
                <p className="text-sm font-medium text-dark-900 dark:text-white">
                  ⏰ Disparo Automático: Todos os dias às 08:00
                </p>
                <p className="text-xs text-dark-500 dark:text-dark-400">
                  Envia lembretes para todos os agendamentos do dia seguinte.
                  Configurado via Vercel Cron Jobs (vercel.json).
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={handleRunCron}
            disabled={runningCron}
            className="btn-secondary flex items-center gap-2"
          >
            {runningCron ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            {runningCron ? "Executando..." : "Executar Lembretes Agora"}
          </button>

          {cronResult && (
            <div className="mt-4 p-4 rounded-xl bg-dark-50 dark:bg-dark-800/50 border border-dark-100 dark:border-dark-700">
              <h4 className="text-sm font-semibold text-dark-900 dark:text-white mb-2">
                Resultado:
              </h4>
              <p className="text-xs text-dark-500 dark:text-dark-400">
                {cronResult.success
                  ? `✅ ${cronResult.message}`
                  : `❌ ${cronResult.error}`}
              </p>
              {cronResult.results?.details?.length > 0 && (
                <div className="mt-2 space-y-1">
                  {cronResult.results.details.map((d: any, i: number) => (
                    <p key={i} className="text-xs text-dark-500 dark:text-dark-400">
                      • {d.clientName} ({d.time}): {d.success ? "✅" : "❌"}
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Como Configurar */}
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-500 to-slate-700 flex items-center justify-center">
              <Settings className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-display font-semibold text-dark-900 dark:text-white">
                Como Configurar
              </h2>
              <p className="text-sm text-dark-500 dark:text-dark-400">
                Escolha um provedor de WhatsApp e siga os passos.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {/* wa.me */}
            <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-800/30 bg-emerald-50/50 dark:bg-emerald-950/10">
              <h3 className="font-semibold text-dark-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                <ExternalLink className="w-4 h-4 text-emerald-500" />
                🔗 wa.me — 100% Grátis, Sem Configuração
              </h3>
              <p className="text-xs text-dark-500 dark:text-dark-400 mb-2">
                Opção padrão. Gera um link que abre o WhatsApp do cliente com a mensagem pronta.
                O cliente precisa clicar no link para enviar. Ideal para começar sem custo algum.
              </p>
              <div className="text-xs text-dark-400 dark:text-dark-500 bg-dark-50 dark:bg-dark-800/50 p-2 rounded-lg font-mono">
                <span className="text-emerald-600 dark:text-emerald-400">✅ Já configurado!</span> Nenhuma ação necessária.
              </div>
            </div>

            {/* Evolution API */}
            <div className="p-4 rounded-xl border border-dark-100 dark:border-dark-700">
              <h3 className="font-semibold text-dark-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                <Server className="w-4 h-4 text-purple-500" />
                🆓 Evolution API — Self-Hosted Open Source
              </h3>
              <ol className="space-y-1 text-xs text-dark-500 dark:text-dark-400 list-decimal list-inside">
                <li>Tenha um servidor (VPS grátis Oracle, Railway, ou local com Docker)</li>
                <li>Execute: <code className="px-1 py-0.5 bg-dark-100 dark:bg-dark-700 rounded">docker run --name evolution-api -p 8080:8080 -e AUTHENTICATION_API_KEY=sua-chave -d atendai/evolution-api</code></li>
                <li>Acesse http://seu-servidor:8080 e escaneie o QR Code com o WhatsApp da barbearia</li>
                <li>Configure no .env.local:
                  <code className="block mt-1 px-2 py-1 bg-dark-100 dark:bg-dark-700 rounded">
                    WHATSAPP_PROVIDER=evolution{'\n'}
                    EVOLUTION_API_URL=http://seu-servidor:8080{'\n'}
                    EVOLUTION_API_KEY=sua-chave{'\n'}
                    EVOLUTION_INSTANCE=barberking
                  </code>
                </li>
              </ol>
            </div>

            {/* Meta Cloud API */}
            <div className="p-4 rounded-xl border border-dark-100 dark:border-dark-700">
              <h3 className="font-semibold text-dark-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-sky-500" />
                ☁️ Meta Cloud API — Sem Servidor, 1k conversas/mês grátis
              </h3>
              <ol className="space-y-1 text-xs text-dark-500 dark:text-dark-400 list-decimal list-inside">
                <li>Acesse <a href="https://developers.facebook.com/docs/whatsapp/cloud-api" target="_blank" className="text-barber-600 dark:text-barber-400 underline">WhatsApp Cloud API</a></li>
                <li>Crie um aplicativo no Meta for Developers</li>
                <li>Adicione o produto WhatsApp</li>
                <li>Copie o Token de Acesso e o Phone Number ID</li>
                <li>Configure no .env.local:
                  <code className="block mt-1 px-2 py-1 bg-dark-100 dark:bg-dark-700 rounded">
                    WHATSAPP_PROVIDER=meta{'\n'}
                    WHATSAPP_API_TOKEN=seu-token{'\n'}
                    WHATSAPP_PHONE_ID=seu-phone-id
                  </code>
                </li>
              </ol>
            </div>

            {/* Email */}
            <div className="p-4 rounded-xl border border-dark-100 dark:border-dark-700">
              <h3 className="font-semibold text-dark-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                <Mail className="w-4 h-4 text-barber-500" />
                Email com Resend
              </h3>
              <ol className="space-y-1 text-xs text-dark-500 dark:text-dark-400 list-decimal list-inside">
                <li>Crie uma conta em <a href="https://resend.com" target="_blank" className="text-barber-600 dark:text-barber-400 underline">resend.com</a></li>
                <li>Vá em API Keys e crie uma nova chave</li>
                <li>Adicione <code className="px-1 py-0.5 bg-dark-100 dark:bg-dark-700 rounded">RESEND_API_KEY</code> no .env.local</li>
              </ol>
            </div>

            {/* CRON */}
            <div className="p-4 rounded-xl border border-dark-100 dark:border-dark-700">
              <h3 className="font-semibold text-dark-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-purple-500" />
                Lembretes Automáticos (CRON)
              </h3>
              <p className="text-xs text-dark-500 dark:text-dark-400">
                Os lembretes são disparados automaticamente via Vercel Cron Jobs 
                todos os dias às 08:00 (UTC-3). O arquivo <code className="px-1 py-0.5 bg-dark-100 dark:bg-dark-700 rounded">vercel.json</code> já está configurado.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
