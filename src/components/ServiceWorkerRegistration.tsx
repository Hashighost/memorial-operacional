"use client";

import { useEffect } from "react";

/**
 * Registra o service worker para suporte offline e instalação PWA.
 * Apenas executado no navegador (lado do cliente).
 */
export default function ServiceWorkerRegistration() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        console.log(
          "[PWA] Service Worker registrado com escopo:",
          registration.scope
        );
      })
      .catch((error) => {
        console.error("[PWA] Falha ao registar Service Worker:", error);
      });
  }, []);

  return null;
}
