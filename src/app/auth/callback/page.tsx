"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { supabase, isSupabaseAvailable } from "@/lib/supabase";

/**
 * Página de retorno do Google OAuth (Supabase Auth).
 * O Supabase envia o código de autorização para cá e o cliente
 * do navegador troca automaticamente por uma sessão.
 */
function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [state, setState] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const error = searchParams.get("error");
    if (error) {
      setState("error");
      setMessage("O login foi cancelado ou não pôde ser concluído.");
      return;
    }

    if (!isSupabaseAvailable() || !supabase) {
      setState("error");
      setMessage("Autenticação não configurada. Verifique as variáveis do Supabase.");
      return;
    }

    // Aguarda o Supabase processar o código de autorização e obter a sessão.
    // Faz algumas tentativas para evitar falhas em redes lentas.
    let attempts = 0;
    const maxAttempts = 4;
    let cancelled = false;

    const check = async () => {
      if (cancelled) return;
      try {
        const { data } = await supabase!.auth.getSession();
        if (data.session?.user) {
          setState("success");
          setTimeout(() => router.replace("/agendamento"), 1200);
          return;
        }
      } catch {
        // Falha de rede — não interrompe o retry silenciosamente
        if (cancelled) return;
      }
      attempts++;
      if (attempts < maxAttempts) {
        setTimeout(check, 400);
      } else {
        setState("error");
        setMessage("Não foi possível autenticar. Tente novamente.");
      }
    };

    const timer = setTimeout(check, 800);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [router, searchParams]);

  return (
    <div className="pt-28 pb-20 min-h-screen flex items-center justify-center">
      <div className="max-w-md mx-auto px-4 text-center">
        <div
          className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl ${
            state === "loading"
              ? "bg-gradient-to-br from-barber-500 to-amber-600"
              : state === "success"
                ? "bg-gradient-to-br from-green-500 to-emerald-600 shadow-green-500/25"
                : "bg-gradient-to-br from-red-500 to-rose-600 shadow-red-500/25"
          }`}
        >
          {state === "loading" && <Loader2 className="w-10 h-10 text-white animate-spin" />}
          {state === "success" && <CheckCircle className="w-10 h-10 text-white" />}
          {state === "error" && <AlertCircle className="w-10 h-10 text-white" />}
        </div>

        <h1 className="text-2xl md:text-3xl font-display font-bold text-dark-900 dark:text-white mb-3">
          {state === "loading" && "Autenticando..."}
          {state === "success" && "Login realizado! 🎉"}
          {state === "error" && "Algo deu errado"}
        </h1>
        <p className="text-dark-500 dark:text-dark-400 mb-8">
          {state === "loading" && "Conectando sua conta Google..."}
          {state === "success" && "Redirecionando para o agendamento..."}
          {state === "error" && message}
        </p>

        {state === "error" && (
          <Link href="/" className="btn-primary inline-flex items-center gap-2">
            Voltar ao Início
          </Link>
        )}
      </div>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="pt-28 pb-20 min-h-screen flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-barber-500" />
        </div>
      }
    >
      <AuthCallbackContent />
    </Suspense>
  );
}
