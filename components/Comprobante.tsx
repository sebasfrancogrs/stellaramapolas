"use client";
import { useEffect, useState } from "react";
import { HORIZON, describir, numero, type Datos, type Movimiento } from "@/lib/comprobante";
import { explorador } from "@/lib/recorrido";

/** Comprobante en un marco sobre la misma página: la persona no sale de la app. */
export function Comprobante({ hash, alCerrar }: { hash: string; alCerrar: () => void }) {
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const cerrarConEsc = (e: KeyboardEvent) => e.key === "Escape" && alCerrar();
    document.addEventListener("keydown", cerrarConEsc);
    document.body.style.overflow = "hidden"; // la página de atrás no se mueve
    return () => { document.removeEventListener("keydown", cerrarConEsc); document.body.style.overflow = ""; };
  }, [alCerrar]);

  useEffect(() => {
    Promise.all([
      fetch(`${HORIZON}/transactions/${hash}`).then((r) => (r.ok ? r.json() : Promise.reject())),
      fetch(`${HORIZON}/transactions/${hash}/operations`).then((r) => (r.ok ? r.json() : Promise.reject())),
    ])
      .then(([tx, ops]) => setDatos({
        fecha: new Date(tx.created_at).toLocaleString("es-CO", { timeZone: "America/Bogota", dateStyle: "long", timeStyle: "short" }),
        costo: `${numero(String(Number(tx.fee_charged) / 1e7))} lumens (menos de 1 peso colombiano)`,
        movimientos: ops._embedded.records.map(describir).filter(Boolean) as Movimiento[],
      }))
      .catch(() => setError(true));
  }, [hash]);

  return (
    <div className="fondo-marco" onClick={alCerrar}>
      <div className="marco" role="dialog" aria-modal="true" aria-labelledby="titulo-comprobante" onClick={(e) => e.stopPropagation()}>
        <h2 id="titulo-comprobante">🧾 Comprobante</h2>
        {error && <p className="error">No pudimos traer el comprobante ahora. Tu movimiento no se pierde: intenta de nuevo en un momento.</p>}
        {!datos && !error && <p className="chico">Buscando tu comprobante en la red…</p>}
        {datos && (
          <>
            <p className="insignia">✅ Confirmado en la red de pruebas</p>
            {datos.movimientos.map((m, i) => (
              <div key={i} className="tarjeta">
                <p><strong>{m.texto}</strong></p>
                {m.detalle && <p className="chico">{m.detalle}</p>}
              </div>
            ))}
            <p><strong>Fecha:</strong> {datos.fecha}</p>
            <p><strong>Costo:</strong> {datos.costo}</p>
          </>
        )}
        <p className="chico" style={{ wordBreak: "break-all" }}>Número del comprobante: {hash}</p>
        <button className="boton" onClick={alCerrar}>Cerrar</button>
        <a className="chico" href={explorador(hash)} target="_blank" rel="noreferrer">Verlo también en el explorador público (se abre aparte)</a>
      </div>
    </div>
  );
}

/** Botón que abre el comprobante sin salir de la página. */
export function BotonComprobante({ hash }: { hash: string }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button className="boton secundario" onClick={() => setAbierto(true)}>Ver el comprobante</button>
      {abierto && <Comprobante hash={hash} alCerrar={() => setAbierto(false)} />}
    </>
  );
}
