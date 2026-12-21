import type { Metadata, Viewport } from "next";
import "./globals.css";
import { RegistrarServiceWorker } from "@/components/RegistrarServiceWorker";

export const metadata: Metadata = {
  title: "Mi Plata · Amapolas",
  description: "Lleva tus pesos digitales a tu billetera, con Ama como guía.",
  applicationName: "Mi Plata",
  appleWebApp: { capable: true, title: "Mi Plata", statusBarStyle: "default" },
  icons: { icon: "/iconos/icono-192.png", apple: "/iconos/apple-touch-icon.png" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#c2185b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CO">
      <body>
        {children}
        <RegistrarServiceWorker />
      </body>
    </html>
  );
}
