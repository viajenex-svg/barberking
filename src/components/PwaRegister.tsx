"use client";

import { useEffect } from "react";

/**
 * Registra o service worker do PWA (instalação no Android/iOS).
 * Só roda no navegador e em produção (no dev o SW atrapalha o hot reload).
 */
export default function PwaRegister() {
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("serviceWorker" in navigator) ||
      process.env.NODE_ENV !== "production"
    ) {
      return;
    }
    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => {
        console.log("[PWA] Service Worker registrado:", reg.scope);
      })
      .catch((err) => {
        console.warn("[PWA] Falha ao registrar SW:", err);
      });
  }, []);

  return null;
}
