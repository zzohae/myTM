"use client";

import { useEffect } from "react";

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }

    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .then((registration) => {
        console.info("[PWA] Service worker registered:", registration.scope);
      })
      .catch((error) => {
        console.error("[PWA] Service worker registration failed:", error);
      });
  }, []);

  return null;
}
