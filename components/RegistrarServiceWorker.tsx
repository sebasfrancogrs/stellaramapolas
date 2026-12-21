"use client";
import { useEffect } from "react";

// Registra el service worker de la PWA. Si el navegador no lo soporta, la app funciona igual.
export function RegistrarServiceWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
  }, []);
  return null;
}
