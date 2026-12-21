import type { MetadataRoute } from "next";

// Manifiesto de la PWA: permite agregar Mi Plata a la pantalla de inicio del celular.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Mi Plata · Stellar Amapolas",
    short_name: "Mi Plata",
    description: "Lleva tus pesos digitales a tu billetera, con Ama como guía. Red de pruebas: sin dinero real.",
    lang: "es-CO",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fff8f0",
    theme_color: "#c2185b",
    icons: [
      { src: "/iconos/icono-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/iconos/icono-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/iconos/icono-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
