"use client";
import { useEffect, useState } from "react";
import { HORIZON, describir, type Datos, type Movimiento } from "@/lib/comprobante";
import { formatearLumens } from "@/lib/cotizacion";
import { explorador } from "@/lib/recorrido";

/** Comprobante en un marco sobre la misma página: la persona no sale de la app. */
/** Quién pagó la comisión de la red: la app (traer desde TuCOP) o la persona (enviar, cambiar). */
export type PagaComision = "app" | "tu";

export function Comprobante({ hash, alCerrar, pagaComision }: { hash: string; alCerrar: () => void; pagaComision: PagaComision }) {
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
        costo: `${formatearLumens(Number(tx.fee_charged) / 1e7)} lumens (XLM), menos de 1 peso colombiano`,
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
            <p><strong>Comisión de la red:</strong> {datos.costo}.</p>
            <p className="chico">{pagaComision === "app" ? "La pagó Mi Plata: a ti no se te cobró nada." : "La pagaste tú, con tus lumens."}</p>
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
export function BotonComprobante({ hash, pagaComision }: { hash: string; pagaComision: PagaComision }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button className="boton secundario" onClick={() => setAbierto(true)}>Ver el comprobante</button>
      {abierto && <Comprobante hash={hash} pagaComision={pagaComision} alCerrar={() => setAbierto(false)} />}
    </>
  );
}
