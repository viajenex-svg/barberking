"use client";

import { useState, useEffect } from "react";
import {
  Settings,
  Mail,
  Send,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
  Bell,
  Smartphone,
  Bot,
  ExternalLink,
  QrCode,
  LogIn,
} from "lucide-react";
import { getPixSettings, savePixSettings } from "@/lib/pix";
import { isSupabaseAvailable } from "@/lib/supabase";

interface ConfigStatus {
  emailConfigured: boolean;
  telegramConfigured: boolean;
  supabaseConfigured: boolean;
  clientTelegramEnabled: boolean;
  emailSender: string;
  telegramBotUsername: string;
  telegramChatId: string;
  barberShopName: string;
  barberShopAddress: string;
}

interface TestResult {
  success: boolean;
  email?: { success: boolean; simulated?: boolean; error?: string };
  telegram?: { success: boolean; simulated?: boolean; error?: string };
}

export default function ConfiguracoesPage() {
  const [config, setConfig] = useState<ConfigStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [testEmail, setTestEmail] = useState("");
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [sending, setSending] = useState(false);
  const [cronResult, setCronResult] = useState<any>(null);
  const [runningCron, setRunningCron] = useState(false);
  const [webhookResult, setWebhookResult] = useState<any>(null);
  const [settingWebhook, setSettingWebhook] = useState(false);
  const [pixKey, setPixKey] = useState("");
  const [pixName, setPixName] = useState("");
  const [pixCity, setPixCity] = useState("");
  const [pixSaved, setPixSaved] = useState(false);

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
    if (!testEmail && !config?.telegramConfigured) return;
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
          clientTelegram: "cliente_teste",
        }),
      });

      const data = await res.json();
      setTestResult({
        success: data.success,
        email: data.data?.notification?.email,
        telegram: data.data?.notification?.telegram,
      });
    } catch (err: any) {
      setTestResult({ success: false });
    }
    setSending(false);
  };

  const handleSetupWebhook = async () => {
    setSettingWebhook(true);
    setWebhookResult(null);

    try {
      const res = await fetch("/api/telegram/setup");
      const data = await res.json();
      setWebhookResult(data);
    } catch {
      setWebhookResult({ success: false, error: "Erro ao registrar o webhook" });
    }
    setSettingWebhook(false);
  };

  const loadPixSettings = () => {
    const pix = getPixSettings();
    if (pix) {
      setPixKey(pix.key);
      setPixName(pix.name);
      setPixCity(pix.city);
    }
  };

  useEffect(() => {
    loadPixSettings();
  }, [config]);

  const handleSavePix = () => {
    if (!pixKey.trim() || !pixName.trim() || !pixCity.trim()) return;
    savePixSettings({ key: pixKey.trim(), name: pixName.trim(), city: pixCity.trim() });
    setPixSaved(true);
    setTimeout(() => setPixSaved(false), 2500);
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
            Gerencie as notificações da barbearia — Email e Telegram (grátis e ilimitado).
          </p>
          <p className="text-xs text-dark-400 dark:text-dark-500 mt-2">
            💡 As mensagens do Telegram chegam no chat da barbearia (TELEGRAM_CHAT_ID).
            O cliente recebe a confirmação e o lembrete por email.
          </p>
        </div>

        {/* Status das Notificações */}
        <div className="card p-6 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-barber-500 to-amber-600 flex items-center justify-center">
              <Bell className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-display font-semibold text-dark-900 dark:text-white">
                Status das Notificações
              </h2>
              <p className="text-sm text-dark-500 dark:text-dark-400">
                Veja se os serviços estão configurados corretamente.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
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
                  : "Configure RESEND_API_KEY no .env.local"}
              </p>
            </div>

            {/* Telegram Status */}
            <div className={`p-4 rounded-xl border ${
              config?.telegramConfigured
                ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/30"
                : "bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/30"
            }`}>
              <div className="flex items-center gap-3 mb-2">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                  config?.telegramConfigured
                    ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400"
                    : "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400"
                }`}>
                  <Send className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-dark-900 dark:text-white text-sm">
                    Telegram (Bot API)
                  </h3>
                  <p className="text-xs text-dark-500 dark:text-dark-400">
                    {config?.telegramConfigured
                      ? "Configurado ✓"
                      : "Não configurado"}
                  </p>
                </div>
                {config?.telegramConfigured ? (
                  <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-amber-500 shrink-0" />
                )}
              </div>
              <p className="text-xs text-dark-400 dark:text-dark-500">
                {config?.telegramConfigured
                  ? `Bot: @${config.telegramBotUsername || "seu_bot"}`
                  : "Configure TELEGRAM_BOT_TOKEN e TELEGRAM_CHAT_ID"}
              </p>
            </div>
          </div>

          {/* Free banner */}
          <div className="mt-4 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/30">
            <p className="text-xs text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0" />
              O Telegram é <strong>100% gratuito e sem limites de mensagens</strong> — perfeito para lembretes de agendamento.
            </p>
          </div>

          {/* Clientes no Telegram */}
          <div className="mt-4 p-4 rounded-xl border border-sky-200 dark:border-sky-800/30 bg-sky-50 dark:bg-sky-950/10">
            <h3 className="font-semibold text-dark-900 dark:text-white text-sm mb-2 flex items-center gap-2">
              <Send className="w-4 h-4 text-sky-500" />
              📲 Clientes também podem receber no Telegram
            </h3>
            <p className="text-xs text-dark-500 dark:text-dark-400 mb-3">
              Depois de agendar, o cliente vê um botão <strong>"Ativar notificações no Telegram"</strong>.
              Ao clicar, ele ativa o bot e passa a receber a confirmação e os lembretes <strong>direto no Telegram dele</strong>
              — além da barbearia continuar recebendo no chat configurado.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={handleSetupWebhook}
                disabled={settingWebhook || !config?.clientTelegramEnabled}
                className="btn-secondary flex items-center gap-2 text-xs"
              >
                {settingWebhook ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                {settingWebhook ? "Registrando..." : "Registrar Webhook do Bot"}
              </button>
              <span className="text-xs text-dark-400 dark:text-dark-500">
                Necessário para capturar o chat_id do cliente (roda uma vez após o deploy).
              </span>
            </div>
            {config?.clientTelegramEnabled ? (
              <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-3">
                ✅ Tudo pronto! O botão "Ativar notificações no Telegram" já aparece para os clientes
                na tela de confirmação do agendamento e no email de confirmação.
              </p>
            ) : (
              <p className="text-xs text-amber-600 dark:text-amber-500 mt-3">
                ⚠️ Para ativar o envio direto ao cliente, configure:
                TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, TELEGRAM_BOT_USERNAME e o
                <strong> Supabase </strong> (NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY),
                além de executar o <code>schema.sql</code> (coluna <code>client_telegram_chat_id</code>).
              </p>
            )}
            {webhookResult && (
              <div className="mt-3 p-3 rounded-lg bg-white dark:bg-dark-800/60 border border-dark-100 dark:border-dark-700">
                {webhookResult.success ? (
                  <p className="text-xs text-emerald-600 dark:text-emerald-400">
                    ✅ Webhook registrado em: <code className="break-all">{webhookResult.webhookUrl}</code>
                  </p>
                ) : (
                  <p className="text-xs text-red-500">❌ {webhookResult.error}</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Testar Notificações */}
        <div className="card p-6 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center">
              <Smartphone className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-display font-semibold text-dark-900 dark:text-white">
                Testar Notificações
              </h2>
              <p className="text-sm text-dark-500 dark:text-dark-400">
                Envie um teste de email (e o Telegram envia para o chat configurado).
              </p>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-1.5">
              Email para teste <span className="text-dark-400 dark:text-dark-500 font-normal">(opcional)</span>
            </label>
            <input
              type="email"
              placeholder="seu@email.com"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              className="input-field"
            />
            <p className="text-xs text-dark-400 dark:text-dark-500 mt-1">
              Preencha o email para testar os dois canais, ou deixe vazio para testar apenas o Telegram.
            </p>
          </div>

          <button
            onClick={handleTestEmail}
            disabled={sending || (!testEmail && !config?.telegramConfigured)}
            className="btn-primary flex items-center gap-2"
          >
            {sending ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            {sending ? "Enviando..." : "Enviar Teste"}
          </button>

          {testResult && (
            <div className="mt-4 p-4 rounded-xl bg-dark-50 dark:bg-dark-800/50 border border-dark-100 dark:border-dark-700">
              <h4 className="text-sm font-semibold text-dark-900 dark:text-white mb-2">
                Resultado do Teste:
              </h4>
              <div className="space-y-1">
                <p className="text-xs text-dark-500 dark:text-dark-400">
                  Email: {testResult.email?.simulated
                    ? "🟡 Simulado (não configurado)"
                    : testResult.email?.success
                    ? "✅ Enviado com sucesso"
                    : "❌ Erro ao enviar"}
                </p>
                <p className="text-xs text-dark-500 dark:text-dark-400">
                  Telegram: {testResult.telegram?.simulated
                    ? "🟡 Simulado (não configurado)"
                    : testResult.telegram?.success
                    ? "✅ Enviado para o chat configurado"
                    : "❌ Erro ao enviar"}
                </p>
                {!config?.emailConfigured && !config?.telegramConfigured && (
                  <div className="mt-2 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/30">
                    <p className="text-xs text-amber-700 dark:text-amber-400">
                      <AlertCircle className="w-3 h-3 inline mr-1" />
                      Nenhum canal configurado. Configure o Telegram (grátis) ou o Resend no .env.local.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Pagamento PIX */}
        <div className="card p-6 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center">
              <QrCode className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-display font-semibold text-dark-900 dark:text-white">
                Pagamento PIX 💚
              </h2>
              <p className="text-sm text-dark-500 dark:text-dark-400">
                Configure a chave PIX da barbearia para receber pagamentos online — 100% grátis.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-1.5">
                Chave PIX *
              </label>
              <input
                type="text"
                placeholder="CPF, CNPJ, email, celular ou chave aleatória"
                value={pixKey}
                onChange={(e) => setPixKey(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-1.5">
                Nome do recebedor *
              </label>
              <input
                type="text"
                placeholder="BARBERKING"
                value={pixName}
                onChange={(e) => setPixName(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-700 dark:text-dark-300 mb-1.5">
                Cidade *
              </label>
              <input
                type="text"
                placeholder="SAO PAULO"
                value={pixCity}
                onChange={(e) => setPixCity(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          <button
            onClick={handleSavePix}
            disabled={!pixKey.trim() || !pixName.trim() || !pixCity.trim()}
            className="btn-primary flex items-center gap-2"
          >
            {pixSaved ? (
              <CheckCircle className="w-4 h-4" />
            ) : (
              <QrCode className="w-4 h-4" />
            )}
            {pixSaved ? "PIX salvo! ✓" : "Salvar chave PIX"}
          </button>

          <div className="mt-4 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/30">
            <p className="text-xs text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>
                O cliente verá um <strong>QR Code PIX</strong> na etapa de pagamento do agendamento,
                com o valor exato do serviço. Você confirma o recebimento no Dashboard.
                <strong> Sem taxas e sem gateway — o PIX vai direto para a sua conta.</strong>
              </span>
            </p>
          </div>
        </div>

        {/* Login com Google */}
        <div className="card p-6 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
              <LogIn className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-display font-semibold text-dark-900 dark:text-white">
                Login com Google 🚀
              </h2>
              <p className="text-sm text-dark-500 dark:text-dark-400">
                Seus clientes podem entrar com a conta Google para agendar mais rápido.
              </p>
            </div>
          </div>

          <div className={`p-4 rounded-xl border mb-4 ${
            config?.supabaseConfigured
              ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/30"
              : "bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/30"
          }`}>
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                config?.supabaseConfigured
                  ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400"
                  : "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400"
              }`}>
                <LogIn className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-dark-900 dark:text-white text-sm">
                  Supabase Auth (Google OAuth)
                </h3>
                <p className="text-xs text-dark-500 dark:text-dark-400">
                  {config?.supabaseConfigured
                    ? isSupabaseAvailable()
                      ? "Supabase conectado ✓ — falta habilitar o provedor Google"
                      : "Supabase conectado ✓"
                    : "Não configurado — adicione as variáveis do Supabase"}
                </p>
              </div>
              {config?.supabaseConfigured ? (
                <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
              ) : (
                <XCircle className="w-5 h-5 text-amber-500 shrink-0" />
              )}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-dark-50 dark:bg-dark-800/50 border border-dark-100 dark:border-dark-700">
            <h4 className="text-sm font-semibold text-dark-900 dark:text-white mb-2">
              Como habilitar (3 passos, no painel do Supabase)
            </h4>
            <ol className="space-y-1 text-xs text-dark-500 dark:text-dark-400 list-decimal list-inside">
              <li>
                Em <strong>Google Cloud Console</strong> → APIs &amp; Services → Credentials →
                crie um <strong>OAuth Client ID</strong> (tipo Web) e anote o Client ID + Secret
              </li>
              <li>
                No Supabase: <strong>Authentication → Providers → Google</strong> → ative e cole
                o Client ID + Secret
              </li>
              <li>
                Em <strong>URL Configuration</strong>: adicione o domínio do site
                (ex: <code className="px-1 py-0.5 bg-dark-100 dark:bg-dark-700 rounded">https://barberking-wheat.vercel.app</code>)
                e a URL de callback:
                <code className="block mt-1 px-2 py-1 bg-dark-100 dark:bg-dark-700 rounded break-all">
                  https://mafdbllaggkebtkpwvtp.supabase.co/auth/v1/callback
                </code>
              </li>
            </ol>
            <div className="mt-3 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-barber-500 shrink-0 mt-0.5" />
              <p className="text-xs text-dark-500 dark:text-dark-400">
                Depois de ativar, o botão <strong>"Entrar com Google"</strong> aparece no menu do site
                e preenche automaticamente nome e email do cliente no agendamento.
              </p>
            </div>
          </div>
        </div>

        {/* Lembretes Automáticos */}
        <div className="card p-6 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
              <Bell className="w-5 h-5 text-white" />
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
              <Smartphone className="w-5 h-5 text-barber-500" />
              <div>
                <p className="text-sm font-medium text-dark-900 dark:text-white">
                  ⏰ Disparo Automático: Todos os dias às 08:00
                </p>
                <p className="text-xs text-dark-500 dark:text-dark-400">
                  Envia lembretes por email e Telegram para todos os agendamentos do dia seguinte.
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
                Siga os passos abaixo para configurar os serviços de notificação.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Telegram */}
            <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-800/30 bg-emerald-50/50 dark:bg-emerald-950/10">
              <h3 className="font-semibold text-dark-900 dark:text-white text-sm mb-2 flex items-center gap-2">
                <Bot className="w-4 h-4 text-emerald-500" />
                Telegram Bot — 100% Grátis e Ilimitado
              </h3>
              <ol className="space-y-1 text-xs text-dark-500 dark:text-dark-400 list-decimal list-inside">
                <li>Abra o Telegram e procure por <strong>@BotFather</strong></li>
                <li>Envie <code className="px-1 py-0.5 bg-dark-100 dark:bg-dark-700 rounded">/newbot</code> e siga as instruções para criar seu bot</li>
                <li>Copie o <strong>Token</strong> que o BotFather te der</li>
                <li>Envie uma mensagem para o seu bot (qualquer texto)</li>
                <li>Abra <a href="https://t.me/userinfobot" target="_blank" className="text-barber-600 dark:text-barber-400 underline">t.me/userinfobot</a> e copie seu <strong>ID numérico</strong> (o chat_id)</li>
                <li>Configure no .env.local:
                  <code className="block mt-1 px-2 py-1 bg-dark-100 dark:bg-dark-700 rounded">
                    TELEGRAM_BOT_TOKEN=123456:seu-token{'\n'}
                    TELEGRAM_CHAT_ID=123456789{'\n'}
                    TELEGRAM_BOT_USERNAME=seu_bot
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
