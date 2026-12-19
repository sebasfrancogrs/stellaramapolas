import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mi Plata · Amapolas",
  description: "Lleva tus pesos digitales a tu billetera, con Ama como guía.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#c2185b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CO">
      <body>{children}</body>
    </html>
  );
}
