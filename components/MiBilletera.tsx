"use client";
import { QueSignifica } from "./QueSignifica";
import { useEffect, useState } from "react";
import { Guia } from "./Guia";
import { formatearPesos, usdcAAPesosSeguro } from "@/lib/pesos";
import { acortarDireccion } from "@/lib/billeteras";
import type { Destino, Paso } from "@/lib/recorrido";
import { usarLlavero } from "./usarLlavero";
import type { SaldoPractica } from "@/lib/cotizacion";

type Saldo = { usdc: string; xlm: string };

type Props = { destino: Destino; practica: boolean; saldoPractica: SaldoPractica; ir: (p: Paso) => void };

export function MiBilletera({ destino, practica, saldoPractica, ir }: Props) {
  const [saldoReal, setSaldo] = useState<Saldo | null>(null);
  const saldo: Saldo | null = practica ? { usdc: String(saldoPractica.usdc), xlm: String(saldoPractica.xlm) } : saldoReal;
  const [trm, setTrm] = useState(3445);
  const [llavero] = usarLlavero();

  useEffect(() => {
    fetch("/api/tasa").then((r) => r.json()).then((t) => setTrm(t.trm)).catch(() => {});
    if (practica) return;
    fetch(`/api/saldo?direccion=${destino.direccion}`).then((r) => r.json()).then((s) => !s.error && setSaldo(s)).catch(() => {});
  }, [destino.direccion, practica]);

  return (
    <>
      <div className="tarjeta" style={{ textAlign: "center" }}>
        <p className="chico">{destino.billetera}{destino.direccion.length === 56 ? ` · ${acortarDireccion(destino.direccion)}` : ""}</p>
        <p style={{ margin: 0 }}>Tienes</p>
        <p className="monto-grande">{saldo ? `≈ ${formatearPesos(usdcAAPesosSeguro(saldo.usdc, trm))}` : "…"}</p>
        {saldo && <p><strong>{Number(saldo.usdc).toFixed(2)} dólares digitales (USDC)</strong> · {Number(saldo.xlm).toFixed(2)} lumens (XLM) <QueSignifica t="usdc" /></p>}
        {saldo && <p className="chico">Los pesos son aproximados: dólar a {formatearPesos(trm)} (TRM de hoy). Cambian cada día.</p>}
      </div>

      <h2>¿Cómo te llega la plata?</h2>
      <button className="boton" onClick={() => ir("recibir")}>📥 Recibir de otra persona</button>
      <p className="chico" style={{ marginTop: -6 }}>Te envían por Stellar: compartes tu código o tu QR.</p>
      <button className="boton" onClick={() => ir("monto")}>🔁 Traer desde TuCOP</button>
      <p className="chico" style={{ marginTop: -6 }}>Tus pesos digitales vienen desde otra red (Celo).</p>

      <h2>¿Qué puedes hacer con ella?</h2>
      <button className="boton secundario" onClick={() => ir("enviar")}>📤 Enviar a alguien</button>
      <button className="boton secundario" onClick={() => ir("cambiar")}>💱 Cambiar de moneda</button>
      <button className="boton secundario" onClick={() => ir("retiro")}>💵 Sacarla o pasarla a mi banco</button>

      <h2>Cuida tu plata</h2>
      <button className="boton secundario" onClick={() => ir("seguridad")}>🔒 Mi seguridad</button>
      {!practica && llavero?.tipo === "sin-proteger" && llavero.direccion === destino.direccion && (
        <p className="error">⚠️ Tu billetera no está protegida con contraseña. Entra a «Mi seguridad» para protegerla.</p>
      )}

      <h2>Aprende</h2>
      <button className="boton secundario" onClick={() => ir("aprender")}>🌺 Aprende con Ama</button>
      <Guia><p>Toca lo que necesites. Si te pierdes, siempre puedes volver aquí con «← Mi billetera».</p></Guia>
    </>
  );
}
