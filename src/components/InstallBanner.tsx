"use client";

import { useEffect, useState } from "react";
import { Download, X, Share, MoreHorizontal, Smartphone } from "lucide-react";

const DISMISS_KEY = "barberking_pwa_dismissed";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    // @ts-ignore - navigator.standalone é específico do iOS Safari
    navigator.standalone === true
  );
}

// Banner só aparece em dispositivos com touch (celular/tablet)
function isTouchDevice(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(pointer: coarse)").matches ||
    window.matchMedia("(hover: none)").matches
  );
}

function isIOS(): boolean {
  if (typeof window === "undefined") return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

/**
 * Banner de instalação do PWA:
 * - Chrome/Android/desktop: usa beforeinstallprompt (botão "Instalar app")
 * - iOS Safari: fallback com instruções (Share -> Adicionar à Tela de Início)
 * - Some permanentemente ao instalar ou ao clicar em fechar (localStorage)
 */
export default function InstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [iosMode, setIosMode] = useState(false);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    if (isStandalone()) return; // já está instalado (app aberto em tela cheia)
    if (!isTouchDevice()) return; // só no celular/tablet
    if (localStorage.getItem(DISMISS_KEY)) return; // usuário já dispensou

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setVisible(true);
    };

    const onInstalled = () => {
      localStorage.setItem(DISMISS_KEY, "1");
      setVisible(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);

    // iOS: não dispara beforeinstallprompt — mostra instruções depois de um tempo
    if (isIOS()) {
      setIosMode(true);
      const t = setTimeout(() => setVisible(true), 4000);
      return () => {
        clearTimeout(t);
        window.removeEventListener("beforeinstallprompt", onBeforeInstall);
        window.removeEventListener("appinstalled", onInstalled);
      };
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    setInstalling(true);
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        localStorage.setItem(DISMISS_KEY, "1");
        setVisible(false);
      } else {
        // Dispensado pelo usuário — não mostra de novo nesta sessão
        setVisible(false);
      }
    } catch {
      setVisible(false);
    } finally {
      setDeferredPrompt(null);
      setInstalling(false);
    }
  };

  const handleDismiss = () => {
    localStorage.setItem(DISMISS_KEY, "1");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 sm:w-[380px] z-[60] animate-slide-up">
      <div className="glass rounded-2xl border border-dark-200/60 dark:border-dark-700/60 shadow-2xl shadow-black/10 dark:shadow-black/40 p-4">
        <div className="flex items-start gap-3">
          {/* Logo */}
          <div className="shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="Logo BarberKing"
              width={44}
              height={44}
              className="w-11 h-11 rounded-lg object-cover ring-1 ring-white/15"
            />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <p className="font-display font-semibold text-dark-900 dark:text-white text-sm">
                Instale o app BarberKing
              </p>
              <button
                onClick={handleDismiss}
                className="p-1 rounded-lg hover:bg-dark-100 dark:hover:bg-dark-800 transition-colors shrink-0"
                aria-label="Fechar"
              >
                <X className="w-4 h-4 text-dark-400" />
              </button>
            </div>
            <p className="text-xs text-dark-500 dark:text-dark-400 mt-0.5 leading-relaxed">
              {iosMode ? (
                <>
                  Toque em{" "}
                  <span className="inline-flex items-center gap-0.5 align-middle font-medium text-dark-700 dark:text-dark-300">
                    <Share className="w-3.5 h-3.5" /> Compartilhar
                  </span>{" "}
                  e escolha <strong className="text-dark-700 dark:text-dark-200">"Adicionar à Tela de Início"</strong>.
                </>
              ) : (
                <>
                  Abra mais rápido, com ícone na tela inicial e acesso offline.
                </>
              )}
            </p>

            {!iosMode && deferredPrompt ? (
              <button
                onClick={handleInstall}
                disabled={installing}
                className="mt-3 w-full flex items-center justify-center gap-2 btn-primary !py-2.5 !px-4 !text-sm"
              >
                <Download className="w-4 h-4" />
                {installing ? "Instalando..." : "Instalar app"}
              </button>
            ) : iosMode ? (
              <div className="mt-3 flex items-center gap-2 p-2.5 rounded-xl bg-dark-50 dark:bg-dark-800/60 border border-dark-100 dark:border-dark-700 text-[11px] text-dark-600 dark:text-dark-300 leading-snug">
                <Smartphone className="w-4 h-4 text-barber-500 shrink-0" />
                <span>
                  No Safari, toque no botão{" "}
                  <span className="inline-flex items-center gap-0.5 font-medium">
                    <Share className="w-3 h-3" /> Compartilhar
                  </span>{" "}
                  e depois em <strong>"Adicionar à Tela de Início"</strong>.
                </span>
              </div>
            ) : (
              <div className="mt-3 flex items-center gap-2 p-2.5 rounded-xl bg-dark-50 dark:bg-dark-800/60 border border-dark-100 dark:border-dark-700 text-[11px] text-dark-600 dark:text-dark-300 leading-snug">
                <MoreHorizontal className="w-4 h-4 text-barber-500 shrink-0" />
                <span>
                  No navegador do celular, use o menu <strong>⋮</strong> (Android) ou{" "}
                  <strong>Compartilhar</strong> (iPhone) e escolha{" "}
                  <strong>"Adicionar à tela inicial"</strong>.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
