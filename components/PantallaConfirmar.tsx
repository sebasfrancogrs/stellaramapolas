"use client";
import { useState } from "react";
import { Guia } from "./Guia";
import { NotaDolar } from "./NotaDolar";
import { RutaTuCop } from "./RutaTuCop";
import { formatearPesos } from "@/lib/pesos";
import { acortarDireccion } from "@/lib/billeteras";
import type { Destino } from "@/lib/recorrido";

type Props = { pesos: number; destino: Destino; alConfirmar: () => Promise<string | null>; alCambiar: () => void };

export function PantallaConfirmar({ pesos, destino, alConfirmar, alCambiar }: Props) {
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  async function confirmar() {
    setEnviando(true);
    setError("");
    const fallo = await alConfirmar();
    if (fallo) { setError(fallo); setEnviando(false); }
  }

  return (
    <>
      <h1>Revisa antes de enviar</h1>
      <div className="tarjeta">
        <p className="chico">Vas a traer</p>
        <p className="monto-grande">{formatearPesos(pesos)}</p>
        <p><strong>Desde:</strong> TuCOP</p>
        <p><strong>Hacia:</strong> {destino.billetera}{destino.direccion.startsWith("G") && destino.direccion.length === 56 ? ` (${acortarDireccion(destino.direccion)})` : ""}</p>
        <p><strong>Costo del envío:</strong> $ 0 — lo paga Mi Plata</p>
      </div>
      <RutaTuCop pesos={pesos} />
      <NotaDolar />
      <Guia><p>¿Está todo bien? Si algo no cuadra, toca «Cambiar».</p></Guia>
      {error && <p className="error">{error}</p>}
      <button className="boton" onClick={confirmar} disabled={enviando}>{enviando ? "Enviando… espera unos segundos" : "Sí, enviar"}</button>
      <button className="boton secundario" onClick={alCambiar} disabled={enviando}>Cambiar</button>
    </>
  );
}
