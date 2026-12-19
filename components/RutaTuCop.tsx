"use client";
import { useEffect, useState } from "react";
import { formatearPesos } from "@/lib/pesos";
import type { Ruta } from "@/lib/ruta";

// Muestra los 3 pasos del camino TuCOP (Celo) → Stellar y qué tan real es cada uno.
export function RutaTuCop({ pesos }: { pesos: number }) {
  const [ruta, setRuta] = useState<Ruta | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(`/api/ruta?pesos=${pesos}`).then((r) => r.json()).then((r) => (r.error ? setError(true) : setRuta(r))).catch(() => setError(true));
  }, [pesos]);

  if (error) return <p className="nota">No pudimos consultar el precio ahora. Se usará la tasa del dólar de hoy.</p>;
  if (!ruta) return <p className="chico">Consultando el precio de hoy…</p>;

  const m = ruta.mento.principal.ok ? ruta.mento.principal : ruta.mento.pruebas;
  return (
    <div className="tarjeta">
      <p><strong>Vas a recibir ≈ {ruta.usdc} dólares digitales</strong></p>
      <p className="chico">1 dólar = {formatearPesos(ruta.copPorUsd)} {ruta.fuente === "mento" ? `(precio de Mento en ${m.red})` : "(TRM oficial)"}</p>
      <ol style={{ paddingLeft: 24, margin: "8px 0 0" }}>
        <li>
          <strong>Tus pesos digitales (COPm) se cambian a dólares</strong> en la red Celo.
          <div className="chico">{ruta.fuente === "mento" ? "✅ Precio real de Mento, el emisor de COPm." : "⚠️ Mento no respondió; se usa la TRM."}</div>
          {!ruta.mento.principal.ok && <div className="chico">En la red principal hoy: {ruta.mento.principal.motivo}.</div>}
        </li>
        <li>
          <strong>Mi Plata pasa los dólares de Celo a Stellar</strong> con su propia reserva.
          <div className="chico">🧪 Simulado: hoy no existe un puente directo de Celo a Stellar.</div>
        </li>
        <li>
          <strong>Llegan a tu billetera en Stellar.</strong>
          <div className="chico">✅ Real, en la red de pruebas. Te damos el comprobante.</div>
        </li>
      </ol>
    </div>
  );
}
