"use client";

import { useEffect, useState } from "react";
import { LogOut, User as UserIcon, ChevronDown, Loader2, CalendarDays } from "lucide-react";
import Link from "next/link";
import {
  signInWithGoogle,
  signOut,
  getCurrentUser,
  onAuthChange,
  type AppUser,
} from "@/lib/auth";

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

interface Props {
  compact?: boolean;
  onUserChange?: (user: AppUser | null) => void;
}

export default function GoogleLoginButton({ compact, onUserChange }: Props) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    getCurrentUser().then((u) => {
      setUser(u);
      onUserChange?.(u);
    });
    const unsubscribe = onAuthChange((u) => {
      setUser(u);
      onUserChange?.(u);
    });
    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogin = async () => {
    setLoading(true);
    const { error } = await signInWithGoogle();
    if (error) {
      console.error("[GoogleLogin] Erro:", error);
      setLoading(false);
    }
    // Em caso de sucesso, o navegador é redirecionado para o Google
  };

  const handleLogout = async () => {
    await signOut();
    setMenuOpen(false);
  };

  // Usuário logado: avatar + menu
  if (user) {
    return (
      <div className="relative">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex items-center gap-2 pl-1 pr-2 py-1.5 rounded-xl hover:bg-dark-100 dark:hover:bg-dark-800 transition-colors"
          aria-label="Conta"
        >
          {user.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-barber-500/50"
              width={32}
              height={32}
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-barber-500 to-amber-600 flex items-center justify-center">
              <UserIcon className="w-4 h-4 text-white" />
            </div>
          )}
          {!compact && (
            <span className="hidden sm:inline text-sm font-medium text-dark-700 dark:text-dark-300 max-w-[120px] truncate">
              {user.name.split(" ")[0]}
            </span>
          )}
          <ChevronDown className="w-3.5 h-3.5 text-dark-400" />
        </button>

        {menuOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setMenuOpen(false)}
            />
            <div className="absolute right-0 top-full mt-2 z-50 w-56 card p-2 shadow-xl">
              <div className="px-3 py-2 border-b border-dark-100 dark:border-dark-800 mb-1">
                <div className="text-sm font-semibold text-dark-900 dark:text-white truncate">
                  {user.name}
                </div>
                <div className="text-xs text-dark-400 truncate">{user.email}</div>
              </div>
              <Link
                href="/meus-agendamentos"
                onClick={() => setMenuOpen(false)}
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-dark-700 dark:text-dark-300 hover:bg-barber-50 dark:hover:bg-barber-950/30 hover:text-barber-600 dark:hover:text-barber-400 transition-colors"
              >
                <CalendarDays className="w-4 h-4" />
                Meus Agendamentos
              </Link>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sair da conta
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  // Sem login: botão "Entrar com Google"
  return (
    <button
      onClick={handleLogin}
      disabled={loading}
      className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white dark:bg-dark-800 border border-dark-200 dark:border-dark-700 text-sm font-semibold text-dark-800 dark:text-dark-200 hover:border-barber-500 hover:shadow-md transition-all duration-200 disabled:opacity-60"
    >
      {loading ? (
        <Loader2 className="w-5 h-5 animate-spin text-dark-400" />
      ) : (
        GOOGLE_SVG
      )}
      <span className="hidden sm:inline">Entrar com Google</span>
      <span className="sm:hidden">Entrar</span>
    </button>
  );
}
