"use client";
import { useState } from "react";
import { Guia } from "./Guia";
import { formatearPesos } from "@/lib/pesos";
import {
  CATEGORIAS, PASO, PRESUPUESTO_TOTAL, REPARTO_INICIAL, asignar, consejosDeAma, disponible, estadoDe, totalRepartido, type Categoria,
} from "@/lib/presupuesto";

// Actividad con plata ficticia: no hace ninguna operación en Stellar ni en la red de pruebas.
export function OrganizaTuPlata({ alVolver }: { alVolver: () => void }) {
  const [reparto, setReparto] = useState(REPARTO_INICIAL);
  const queda = disponible(reparto);
  const estado = estadoDe(reparto);
  const mover = (c: Categoria, valor: number) => setReparto((r) => asignar(r, c, valor));

  return (
    <>
      <h1>🧺 Organiza tu plata</h1>
      <Guia>
        <p>Imagina que este mes tienes <strong>{formatearPesos(PRESUPUESTO_TOTAL)}</strong> para la casa. ¿Cómo los repartes?</p>
        <p className="chico">Es plata de mentiras para practicar: aquí no se mueve nada.</p>
      </Guia>

      <div className="tarjeta" style={{ textAlign: "center" }} aria-live="polite">
        <p style={{ margin: 0 }}>Repartido: <strong>{formatearPesos(totalRepartido(reparto))}</strong> de {formatearPesos(PRESUPUESTO_TOTAL)}</p>
        <div className="barra" aria-hidden><div style={{ width: `${(totalRepartido(reparto) / PRESUPUESTO_TOTAL) * 100}%` }} /></div>
        <p className="monto-grande" style={{ fontSize: "1.8rem" }}>Te quedan {formatearPesos(queda)}</p>
        <p className="chico" style={{ margin: 0 }}>
          {estado === "completo" ? "✅ Presupuesto completo" : estado === "sin-empezar" ? "Sin empezar" : "Repartiendo…"}
        </p>
      </div>

      {CATEGORIAS.map((c) => (
        <div key={c.id} className="tarjeta">
          <p style={{ margin: "0 0 6px" }}><strong>{c.icono} {c.nombre}</strong></p>
          <div className="fila-presupuesto">
            <button className="boton secundario" onClick={() => mover(c.id, reparto[c.id] - PASO)} disabled={reparto[c.id] === 0} aria-label={`Quitar ${formatearPesos(PASO)} a ${c.nombre}`}>−</button>
            <p style={{ flex: 1, textAlign: "center", fontSize: "1.3rem", fontWeight: 800, margin: 0 }}>{formatearPesos(reparto[c.id])}</p>
            <button className="boton secundario" onClick={() => mover(c.id, reparto[c.id] + PASO)} disabled={queda === 0} aria-label={`Sumar ${formatearPesos(PASO)} a ${c.nombre}`}>+</button>
          </div>
          <input type="range" min={0} max={PRESUPUESTO_TOTAL} step={PASO} value={reparto[c.id]} onChange={(e) => mover(c.id, Number(e.target.value))}
            aria-label={`${c.nombre}: cuánto apartas`} style={{ width: "100%", marginTop: 8 }} />
        </div>
      ))}

      <Guia>{consejosDeAma(reparto).map((t) => <p key={t}>{t}</p>)}</Guia>
      <button className="boton secundario" onClick={() => setReparto(REPARTO_INICIAL)}>Empezar de nuevo</button>
      <button className="boton" onClick={alVolver}>← Otras actividades</button>
    </>
  );
}
