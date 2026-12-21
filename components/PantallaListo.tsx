"use client";
import { useEffect, useState } from "react";
import { Guia } from "./Guia";
import { BotonComprobante } from "./Comprobante";
import { formatearPesos, usdcAAPesosSeguro } from "@/lib/pesos";
import type { Resultado } from "@/lib/recorrido";

const dolares = (usdc: string) => Number(usdc).toLocaleString("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function PantallaListo({ r, alSeguir, alSalida }: { r: Resultado; alSeguir: () => void; alSalida: () => void }) {
  // Con la TRM de hoy, igual que «Mi billetera», para que el equivalente en pesos coincida en ambas pantallas.
  const [trm, setTrm] = useState<number | null>(null);
  useEffect(() => { fetch("/api/tasa").then((x) => x.json()).then((t) => setTrm(t.trm)).catch(() => {}); }, []);

  return (
    <>
      <p style={{ fontSize: 64, textAlign: "center", margin: 0 }} aria-hidden>🎉</p>
      <h1 style={{ textAlign: "center" }}>¡Listo!</h1>
      <div className="tarjeta">
        <p><strong>Trajiste:</strong> {formatearPesos(r.pesos)} en pesos digitales (COPm)</p>
        <p><strong>Recibiste:</strong></p>
        <p className="monto-grande" style={{ textAlign: "center" }}>{dolares(r.usdc)} USDC</p>
        <p style={{ textAlign: "center" }}>dólares digitales</p>
        <p className="chico">
          Precio usado: 1 dólar = {formatearPesos(r.trm)} {r.fuenteTasa === "mento" ? "(referencia de Mento)" : "(TRM oficial)"}.
          {trm && <> En tu billetera se verán como unos <strong>{formatearPesos(usdcAAPesosSeguro(r.usdc, trm))}</strong>: es un valor aproximado, con la TRM de hoy ({formatearPesos(trm)}), y cambia cada día.</>}
        </p>
        <p className="chico">Tú pagaste de comisión: $ 0. {r.practica ? "" : "La comisión de la red la pagó Mi Plata."}</p>
        <p style={{ textAlign: "center" }}><span className="insignia">🏅 Primer envío</span></p>
      </div>
      {r.practica ? (
        <p className="nota">Esto fue una práctica: no se movió plata de verdad. Tu saldo de práctica ya lo incluye.</p>
      ) : (
        <BotonComprobante hash={r.hash} pagaComision="app" />
      )}
      <Guia><p>¡Lo hiciste muy bien! En tu billetera puedes ver tu saldo, enviar, cambiar o sacar tu plata.</p></Guia>
      <button className="boton" onClick={alSalida}>¿Cómo necesitas tu plata?</button>
      <button className="boton secundario" onClick={alSeguir}>Ir a mi billetera</button>
    </>
  );
}
