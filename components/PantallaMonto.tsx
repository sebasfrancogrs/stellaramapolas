"use client";
import { useState } from "react";
import { Guia } from "./Guia";
import { NotaDolar } from "./NotaDolar";
import { formatearPesos, leerMontoPesos, MONTO_MINIMO, MONTO_MAXIMO } from "@/lib/pesos";

const RAPIDOS = [10000, 20000, 50000];

export function PantallaMonto({ alElegir }: { alElegir: (pesos: number) => void }) {
  const [texto, setTexto] = useState("");
  const [error, setError] = useState("");
  const pesos = leerMontoPesos(texto);

  function seguir(valor: number | null) {
    if (!valor || valor < MONTO_MINIMO || valor > MONTO_MAXIMO) {
      setError(`Escribe un monto entre ${formatearPesos(MONTO_MINIMO)} y ${formatearPesos(MONTO_MAXIMO)}.`);
      return;
    }
    alElegir(valor);
  }

  return (
    <>
      <h1>¿Cuánto quieres traer desde TuCOP?</h1>
      <Guia>
        <p>Empieza con poquito. Puedes tocar un botón o escribir el monto.</p>
      </Guia>
      <div className="fila">
        {RAPIDOS.map((v) => (
          <button key={v} className="boton secundario" onClick={() => seguir(v)}>{formatearPesos(v)}</button>
        ))}
      </div>
      <input inputMode="numeric" value={texto} onChange={(e) => { setTexto(e.target.value); setError(""); }} placeholder="Otro monto, ej. 15.000" aria-label="Monto en pesos" />
      {pesos && <p className="chico">Vas a traer {formatearPesos(pesos)}</p>}
      {error && <p className="error">{error}</p>}
      <button className="boton" onClick={() => seguir(pesos)}>Seguir</button>
      <NotaDolar />
    </>
  );
}
