"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  CalendarDays,
  BellRing,
  CreditCard,
  Scissors,
  Loader2,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { getCurrentUser, onAuthChange, signInWithGoogle } from "@/lib/auth";

const GOOGLE_SVG = (
  <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
    />
  </svg>
);

const benefits = [
  {
    icon: CalendarDays,
    title: "Meus Agendamentos",
    desc: "Veja, cancele e gerencie suas reservas em um só lugar",
  },
  {
    icon: Sparkles,
    title: "Agendamento rápido",
    desc: "Seus dados preenchidos automaticamente, sem digitar de novo",
  },
  {
    icon: BellRing,
    title: "Lembretes",
    desc: "Receba avisos por email e Telegram antes do seu horário",
  },
  {
    icon: CreditCard,
    title: "Pagamento PIX",
    desc: "Pague online com QR Code e copia e cola",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState("");

  // Se já está logado, redireciona para os agendamentos do usuário
  useEffect(() => {
    getCurrentUser().then((u) => {
      setLoading(false);
      if (u) {
        router.replace("/meus-agendamentos");
      }
    });
    const unsubscribe = onAuthChange((u) => {
      if (u) router.replace("/meus-agendamentos");
    });
    return unsubscribe;
  }, [router]);

  const handleLogin = async () => {
    setSigningIn(true);
    setError("");
    const { error } = await signInWithGoogle();
    if (error) {
      setError(error);
      setSigningIn(false);
    }
    // Sucesso: o navegador é redirecionado ao Google OAuth
  };

  return (
    <div className="pt-28 pb-20 min-h-screen flex items-center justify-center">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Lado esquerdo: branding + benefícios */}
          <div className="hidden lg:block">
            <div className="flex items-center gap-3 mb-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.png"
                alt="Logo BarberKing"
                width={56}
                height={56}
                className="w-14 h-14 rounded-lg object-cover ring-1 ring-white/15"
              />
              <div>
                <span className="text-2xl font-display font-bold text-dark-900 dark:text-white">
                  Barber<span className="text-barber-500">King</span>
                </span>
                <p className="text-xs text-dark-400 uppercase tracking-widest">
                  Barbearia Premium
                </p>
              </div>
            </div>

            <h1 className="section-title mb-4">
              Sua conta, seus{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-barber-500 to-amber-600">
                horários
              </span>
            </h1>
            <p className="section-subtitle !mx-0 mb-10">
              Entre com sua conta Google e aproveite tudo o que a BarberKing
              preparou para você — em qualquer dispositivo.
            </p>

            <div className="grid sm:grid-cols-2 gap-4">
              {benefits.map((b) => (
                <div
                  key={b.title}
                  className="card p-5 flex items-start gap-3 hover:-translate-y-0.5"
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-barber-500/15 to-amber-600/15 border border-barber-200/60 dark:border-barber-800/40 flex items-center justify-center shrink-0">
                    <b.icon className="w-5 h-5 text-barber-600 dark:text-barber-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-dark-900 dark:text-white text-sm">
                      {b.title}
                    </h3>
                    <p className="text-xs text-dark-500 dark:text-dark-400 leading-relaxed mt-0.5">
                      {b.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Lado direito: card de login */}
          <div className="w-full max-w-md mx-auto lg:mx-0 lg:justify-self-end">
            <div className="card p-8 sm:p-10 animate-scale-in relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-barber-500 via-amber-600 to-barber-500" />

              <div className="text-center mb-8">
                <div className="lg:hidden flex justify-center mb-6">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/logo.png"
                    alt="Logo BarberKing"
                    width={64}
                    height={64}
                    className="w-16 h-16 rounded-xl object-cover ring-1 ring-white/15"
                  />
                </div>
                <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-2">
                  Bem-vindo de volta!
                </h2>
                <p className="text-dark-500 dark:text-dark-400 text-sm">
                  Entre para agendar, ver seus horários e receber lembretes.
                </p>
              </div>

              {error && (
                <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-sm text-red-700 dark:text-red-300 text-center">
                  {error}
                </div>
              )}

              <button
                onClick={handleLogin}
                disabled={loading || signingIn}
                className="w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl bg-white dark:bg-dark-800 border-2 border-dark-200 dark:border-dark-700 text-sm font-semibold text-dark-800 dark:text-dark-200 hover:border-barber-500 hover:shadow-md transition-all duration-200 disabled:opacity-60"
              >
                {signingIn ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin text-dark-400" />
                    Redirecionando para o Google...
                  </>
                ) : loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin text-dark-400" />
                    Verificando sessão...
                  </>
                ) : (
                  <>
                    {GOOGLE_SVG}
                    Entrar com Google
                  </>
                )}
              </button>

              <div className="flex items-center gap-3 my-6">
                <div className="flex-1 h-px bg-dark-200 dark:bg-dark-700" />
                <span className="text-xs text-dark-400 uppercase tracking-wider">
                  ou
                </span>
                <div className="flex-1 h-px bg-dark-200 dark:bg-dark-700" />
              </div>

              <div className="space-y-3">
                <Link
                  href="/agendamento"
                  className="btn-secondary w-full flex items-center justify-center gap-2 !py-3"
                >
                  <Scissors className="w-4 h-4" />
                  Agendar sem entrar
                </Link>
                <Link
                  href="/"
                  className="w-full flex items-center justify-center gap-2 text-sm text-dark-500 dark:text-dark-400 hover:text-barber-600 dark:hover:text-barber-400 transition-colors"
                >
                  Voltar ao início
                </Link>
              </div>
            </div>

            {/* CTA instalação PWA (mobile) */}
            <div className="mt-6 p-4 rounded-2xl bg-gradient-to-r from-barber-500/10 to-amber-600/10 border border-barber-200/50 dark:border-barber-800/40 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-barber-500 shrink-0" />
              <p className="text-xs text-dark-600 dark:text-dark-300 leading-relaxed">
                <strong>Instale o app:</strong> no navegador do celular, toque no
                menu ⋮ (Android) ou no botão Compartilhar (iPhone) e escolha{" "}
                <em>"Adicionar à tela inicial"</em>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
