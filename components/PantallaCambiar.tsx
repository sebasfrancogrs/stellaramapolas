"use client";
import { useEffect, useState } from "react";
import { Guia } from "./Guia";
import { irArriba } from "@/lib/arriba";
import { SinClave } from "./SinClave";
import { MONEDAS, maximoCambiable, type CodigoMoneda } from "@/lib/monedas";
import { cotizarCambio, cambiarMoneda } from "@/lib/stellar-cliente";
import { explorador, leerClave, type Destino } from "@/lib/recorrido";

const formato = (n: string | number) => Number(n).toLocaleString("es-CO", { maximumFractionDigits: 2 });

export function PantallaCambiar({ destino, practica }: { destino: Destino; practica: boolean }) {
  const [clave, setClave] = useState<string | null>(null);
  const [de, setDe] = useState<CodigoMoneda>("USDC");
  const [saldos, setSaldos] = useState<Record<CodigoMoneda, number>>({ USDC: practica ? 14.51 : 0, XLM: practica ? 3.5 : 0 });
  const [monto, setMonto] = useState("");
  const [cotizado, setCotizado] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [hash, setHash] = useState("");
  const a: CodigoMoneda = de === "USDC" ? "XLM" : "USDC";
  const maximo = maximoCambiable(de, saldos[de]);

  useEffect(() => {
    setClave(leerClave());
    if (practica) return;
    fetch(`/api/saldo?direccion=${destino.direccion}`).then((r) => r.json())
      .then((s) => !s.error && setSaldos({ USDC: Number(s.usdc), XLM: Number(s.xlm) })).catch(() => {});
  }, [destino.direccion, practica]);

  if (!practica && !clave)
    return (
      <>
        <h1>💱 Cambiar de moneda</h1>
        <SinClave accion="cambiar de moneda" pasos={["Abre tu app de billetera.", "Busca «Cambiar» o «Swap».", "Elige de qué moneda a cuál y el monto.", "Mira cuánto recibes antes de confirmar."]} />
      </>
    );

  async function cotizar() {
    setError(""); setCotizado(null);
    const n = Number(monto.replace(",", "."));
    if (!(n > 0) || n > maximo) return setError(`Escribe un monto entre 0 y ${formato(maximo)}.`);
    setCargando(true);
    const c = practica ? { recibe: String(de === "USDC" ? n * 9 : n / 9) } : await cotizarCambio(de, a, n.toFixed(7)).catch(() => null);
    setCargando(false);
    if (!c) return setError("Ahora no hay quién cambie esa moneda. Intenta más tarde.");
    setCotizado(c.recibe);
  }

  async function confirmar() {
    setCargando(true); setError("");
    try {
      setHash(practica ? "practica" : await cambiarMoneda(clave!, de, a, Number(monto.replace(",", ".")).toFixed(7), cotizado!));
      irArriba();
    } catch {
      setError("No se pudo hacer el cambio. El precio pudo moverse: vuelve a cotizar.");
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
        {practica ? <p className="nota">Fue una práctica: no se movió plata.</p> : <a className="boton secundario" href={explorador(hash)} target="_blank" rel="noreferrer">Ver el comprobante</a>}
      </>
    );

  return (
    <>
      <h1>💱 Cambiar de moneda</h1>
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
          <p className="nota">Vas a recibir aproximadamente <strong>{formato(cotizado)} {MONEDAS[a].nombre.toLowerCase()}</strong>. Si el precio se mueve más de un 2 %, el cambio no se hace y tu plata no se mueve.</p>
          <button className="boton" onClick={confirmar} disabled={cargando}>{cargando ? "Cambiando…" : "Sí, cambiar"}</button>
        </>
      ) : (
        <button className="boton" onClick={cotizar} disabled={cargando}>{cargando ? "Consultando…" : "Ver cuánto recibo"}</button>
      )}
    </>
  );
}
