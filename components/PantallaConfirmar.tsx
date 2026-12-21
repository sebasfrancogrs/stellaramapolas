"use client";
import { QueSignifica } from "./QueSignifica";
import { useCallback, useEffect, useState } from "react";
import { Guia } from "./Guia";
import { NotaDolar } from "./NotaDolar";
import { RutaTuCop } from "./RutaTuCop";
import { formatearPesos } from "@/lib/pesos";
import { acortarDireccion } from "@/lib/billeteras";
import type { Destino } from "@/lib/recorrido";
import type { Ruta } from "@/lib/ruta";

export type RespuestaConfirmar = { error: string; nuevaRuta?: Ruta } | null;
type Props = { practica: boolean; pesos: number; destino: Destino; alConfirmar: (ruta: Ruta) => Promise<RespuestaConfirmar>; alCambiar: () => void };

const dolares = (usdc: string) => Number(usdc).toLocaleString("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function PantallaConfirmar({ practica, pesos, destino, alConfirmar, alCambiar }: Props) {
  const [ruta, setRuta] = useState<Ruta | null>(null);
  const [sinPrecio, setSinPrecio] = useState(false);
  const [cambioPrecio, setCambioPrecio] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  // La confirmación siempre usa esta misma cotización: lo que ves es lo que se envía.
  const cotizar = useCallback(() => {
    setRuta(null); setSinPrecio(false);
    fetch(`/api/ruta?pesos=${pesos}`).then((r) => r.json())
      .then((r) => (r.error ? setSinPrecio(true) : setRuta(r)))
      .catch(() => setSinPrecio(true));
  }, [pesos]);
  useEffect(cotizar, [cotizar]);

  async function confirmar() {
    if (!ruta) return;
    setEnviando(true); setError(""); setCambioPrecio(false);
    const r = await alConfirmar(ruta);
    if (!r) return; // salió bien: la app pasa a la pantalla «Listo»
    if (r.nuevaRuta) { setRuta(r.nuevaRuta); setCambioPrecio(true); }
    setError(r.error);
    setEnviando(false);
  }

  return (
    <>
      <h1>Revisa antes de enviar</h1>
      <div className="tarjeta">
        <p className="chico">Vas a traer</p>
        <p className="monto-grande">{formatearPesos(pesos)}</p>
        <p className="chico">en pesos digitales (COPm) <QueSignifica t="copm" /></p>
        <p><strong>Desde:</strong> TuCOP</p>
        <p><strong>Hacia:</strong> {destino.billetera}{destino.direccion.startsWith("G") && destino.direccion.length === 56 ? ` (${acortarDireccion(destino.direccion)})` : ""}</p>
        <p><strong>Vas a recibir:</strong> {ruta ? `${dolares(ruta.usdc)} dólares digitales (USDC)` : "consultando…"}</p>
        <p><strong>Tú pagas de comisión:</strong> $ 0 en este prototipo. <QueSignifica t="comision" /></p>
        <p className="chico">La comisión de la red Stellar (unos 0,00001 lumens) la paga Mi Plata. Un servicio real, como TuCOP o una casa de cambio, puede cobrar sus propias comisiones.</p>
      </div>
      {cambioPrecio && <p className="nota">⚠️ El precio cambió. Ahora vas a recibir <strong>{dolares(ruta!.usdc)} dólares digitales</strong>. Si estás de acuerdo, confirma otra vez.</p>}
      {sinPrecio && (
        <>
          <p className="error">No pudimos consultar el precio. Sin precio no se puede enviar.</p>
          <button className="boton secundario" onClick={cotizar}>Consultar otra vez</button>
        </>
      )}
      {!ruta && !sinPrecio && <p className="chico">Consultando el precio de hoy…</p>}
      {ruta && <RutaTuCop ruta={ruta} practica={practica} />}
      <NotaDolar />
      <Guia><p>¿Está todo bien? Si algo no cuadra, toca «Cambiar».</p></Guia>
      {error && !cambioPrecio && <p className="error">{error}</p>}
      <button className="boton" onClick={confirmar} disabled={enviando || !ruta}>
        {enviando ? "Enviando… espera unos segundos" : !ruta ? "Esperando el precio…" : cambioPrecio ? "Sí, enviar con el nuevo precio" : "Sí, enviar"}
      </button>
      <button className="boton secundario" onClick={alCambiar} disabled={enviando}>Cambiar</button>
    </>
  );
}
