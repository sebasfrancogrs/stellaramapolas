"use client";
import { useEffect, useState } from "react";
import { Guia } from "./Guia";
import { BotonComprobante } from "./Comprobante";
import { irArriba } from "@/lib/arriba";
import { PuertaFirma } from "./PuertaFirma";
import { MONEDAS, maximoCambiable, type CodigoMoneda } from "@/lib/monedas";
import { cotizarCambio, cambiarMoneda } from "@/lib/stellar-cliente";
import { ErrorFirma } from "@/lib/llavero";
import type { Destino } from "@/lib/recorrido";
import type { SaldoPractica } from "@/lib/cotizacion";

const formato = (n: string | number) => Number(n).toLocaleString("es-CO", { maximumFractionDigits: 2 });

type Props = { destino: Destino; alSeguridad: () => void; practica: boolean; saldoPractica: SaldoPractica; alMoverPractica: (c: Partial<SaldoPractica>) => void };

// En la práctica se usa un precio fijo de ejemplo: 1 dólar digital = 9 lumens.
const PRECIO_PRACTICA_XLM_POR_USDC = 9;

export function PantallaCambiar(props: Props) {
  return (
    <>
    <h1>💱 Cambiar de moneda</h1>
    <PuertaFirma destino={props.destino} practica={props.practica} alSeguridad={props.alSeguridad} accion="cambiar de moneda"
      pasos={["Abre tu app de billetera.", "Busca «Cambiar» o «Swap».", "Elige de qué moneda a cuál y el monto.", "Mira cuánto recibes antes de confirmar."]}>
      <FormularioCambiar {...props} />
    </PuertaFirma>
    </>
  );
}

function FormularioCambiar({ destino, practica, saldoPractica, alMoverPractica }: Props) {
  const [de, setDe] = useState<CodigoMoneda>("USDC");
  const [saldos, setSaldos] = useState<Record<CodigoMoneda, number>>({ USDC: practica ? saldoPractica.usdc : 0, XLM: practica ? saldoPractica.xlm : 0 });
  const [monto, setMonto] = useState("");
  const [cotizado, setCotizado] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [hash, setHash] = useState("");
  const a: CodigoMoneda = de === "USDC" ? "XLM" : "USDC";
  const maximo = maximoCambiable(de, saldos[de]);

  useEffect(() => {
    if (practica) return;
    fetch(`/api/saldo?direccion=${destino.direccion}`).then((r) => r.json())
      .then((s) => !s.error && setSaldos({ USDC: Number(s.usdc), XLM: Number(s.xlm) })).catch(() => {});
  }, [destino.direccion, practica]);

  async function cotizar() {
    setError(""); setCotizado(null);
    const n = Number(monto.replace(",", "."));
    if (!(n > 0) || n > maximo) return setError(`Escribe un monto entre 0 y ${formato(maximo)}.`);
    setCargando(true);
    const c = practica ? { recibe: String(de === "USDC" ? n * PRECIO_PRACTICA_XLM_POR_USDC : n / PRECIO_PRACTICA_XLM_POR_USDC) } : await cotizarCambio(de, a, n.toFixed(7)).catch(() => null);
    setCargando(false);
    if (!c) return setError("Ahora no hay quién cambie esa moneda. Intenta más tarde.");
    setCotizado(c.recibe);
  }

  async function confirmar() {
    setCargando(true); setError("");
    try {
      if (practica) {
        const n = Number(monto.replace(",", "."));
        const recibe = Number(cotizado);
        alMoverPractica(de === "USDC" ? { usdc: -n, xlm: recibe } : { xlm: -n, usdc: Math.floor(recibe * 100) / 100 });
      }
      setHash(practica ? "practica" : await cambiarMoneda(destino.direccion, de, a, Number(monto.replace(",", ".")).toFixed(7), cotizado!));
      irArriba();
    } catch (e) {
      setError(e instanceof ErrorFirma ? e.message : "No se pudo hacer el cambio. El precio pudo moverse: vuelve a cotizar.");
      setCotizado(null);
    }
    setCargando(false);
  }

  if (hash)
    return (
      <>
        <h1>✅ ¡Cambio hecho!</h1>
        <div className="tarjeta" style={{ textAlign: "center" }}>
          <p>Cambiaste {formato(monto)} {MONEDAS[de].nombre.toLowerCase()}</p>
          <p className="monto-grande">≈ {formato(cotizado!)}</p>
          <p>{MONEDAS[a].nombre.toLowerCase()}</p>
        </div>
        {practica ? <p className="nota">Fue una práctica: no se movió plata.</p> : <BotonComprobante hash={hash} pagaComision="tu" />}
      </>
    );

  return (
    <>
      <Guia><p>Puedes tener tu plata en distintas monedas. Antes de cambiar te muestro cuánto recibes.</p></Guia>
      <div className="fila">
        {(["USDC", "XLM"] as CodigoMoneda[]).map((c) => (
          <button key={c} className={`boton ${de === c ? "" : "secundario"}`} onClick={() => { setDe(c); setCotizado(null); }}>
            De {MONEDAS[c].nombre.toLowerCase()}
          </button>
        ))}
      </div>
      <div className="tarjeta">
        <p><strong>{MONEDAS[de].nombre}</strong> → <strong>{MONEDAS[a].nombre}</strong></p>
        <p className="chico">{MONEDAS[a].explicacion}</p>
        <p className="chico">Puedes cambiar hasta {formato(maximo)}.</p>
      </div>
      <input inputMode="decimal" value={monto} onChange={(e) => { setMonto(e.target.value); setCotizado(null); }} placeholder="¿Cuánto quieres cambiar?" aria-label="Monto a cambiar" />
      {error && <p className="error">{error}</p>}
      {cotizado ? (
        <>
          <p className="nota">Vas a recibir aproximadamente <strong>{formato(cotizado)} {MONEDAS[a].nombre.toLowerCase()}</strong>. {practica ? "En la práctica se usa un precio fijo de ejemplo." : "Si el precio se mueve más de un 2 %, el cambio no se hace y tu plata no se mueve."}</p>
          <button className="boton" onClick={confirmar} disabled={cargando}>{cargando ? "Cambiando…" : "Sí, cambiar"}</button>
        </>
      ) : (
        <button className="boton" onClick={cotizar} disabled={cargando}>{cargando ? "Consultando…" : "Ver cuánto recibo"}</button>
      )}
    </>
  );
}
