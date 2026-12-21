"use client";
import { QueSignifica } from "./QueSignifica";
import { useEffect, useState } from "react";
import { PantallaInicio } from "./PantallaInicio";
import { PantallaBilletera } from "./PantallaBilletera";
import { MiBilletera } from "./MiBilletera";
import { PantallaMonto } from "./PantallaMonto";
import { PantallaConfirmar } from "./PantallaConfirmar";
import { PantallaListo } from "./PantallaListo";
import { PantallaRecibir } from "./PantallaRecibir";
import { PantallaEnviar } from "./PantallaEnviar";
import { PantallaCambiar } from "./PantallaCambiar";
import { PantallaRetiro } from "./PantallaRetiro";
import { JuegoAprender } from "./JuegoAprender";
import { PantallaSeguridad } from "./PantallaSeguridad";
import { bloquear } from "@/lib/llavero";
import { moverPractica, SALDO_PRACTICA_INICIAL, type SaldoPractica } from "@/lib/cotizacion";
import type { Ruta } from "@/lib/ruta";
import type { RespuestaConfirmar } from "./PantallaConfirmar";
import { empezarSiempreArriba, irArriba } from "@/lib/arriba";
import { guardarDestino, leerDestino, type Destino, type Paso, type Resultado } from "@/lib/recorrido";

const DESTINO_PRACTICA: Destino = { direccion: "GPRACTICA", billetera: "Billetera de práctica", creadaAqui: true };

export function Recorrido() {
  const [paso, setPaso] = useState<Paso>("inicio");
  const [practica, setPractica] = useState(false);
  const [destino, setDestino] = useState<Destino | null>(null);
  const [guardado, setGuardado] = useState<Destino | null>(null);
  const [pesos, setPesos] = useState(0);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  // Saldo de práctica: vive aquí para que cada operación de práctica lo actualice.
  const [saldoPractica, setSaldoPractica] = useState<SaldoPractica>(SALDO_PRACTICA_INICIAL);

  useEffect(() => { setGuardado(leerDestino()); empezarSiempreArriba(); }, []);
  // Cada vez que cambia la pantalla (Empezar, práctica, enviar…), se muestra desde arriba.
  useEffect(() => irArriba(), [paso]);

  function empezar(p: boolean) {
    setPractica(p);
    if (p) { setDestino(DESTINO_PRACTICA); setPaso("hub"); return; }
    if (guardado) { setDestino(guardado); setPaso("hub"); return; }
    setPaso("billetera");
  }

  function elegirBilletera(d: Destino) {
    if (!practica) { guardarDestino(d); setGuardado(d); }
    setDestino(d);
    setPaso("hub");
  }

  async function traerDesdeTuCop(ruta: Ruta): Promise<RespuestaConfirmar> {
    if (!destino) return { error: "Falta elegir la billetera." };
    const base = { usdc: ruta.usdc, pesos, trm: ruta.copPorUsd, fuenteTasa: ruta.fuente };
    if (practica) {
      setSaldoPractica((s) => moverPractica(s, { usdc: Number(ruta.usdc) }));
      setResultado({ ...base, hash: "", practica: true });
      setPaso("listo");
      return null;
    }
    const res = await fetch("/api/enviar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ destino: destino.direccion, pesos, usdcEsperado: ruta.usdc }),
    }).then((r) => r.json()).catch(() => null);
    if (res?.cambioCotizacion) return { error: res.error, nuevaRuta: res.ruta };
    if (!res || res.error) return { error: res?.error ?? "No pudimos confirmar el envío. Revisa tu saldo antes de intentar de nuevo." };
    setResultado({ ...base, hash: res.hash, usdc: res.usdc, practica: false });
    setPaso("listo");
    return null;
  }

  function salir() {
    bloquear();
    setPaso("inicio"); setDestino(null); setPesos(0); setResultado(null); setPractica(false); setSaldoPractica(SALDO_PRACTICA_INICIAL);
  }

  const enBilletera = destino && !["inicio", "billetera", "hub"].includes(paso);

  return (
    <main>
      {/* Siempre visible: esta prueba de concepto nunca usa dinero real. */}
      {practica
        ? <div className="franja-practica">🎓 Modo práctica: aquí no se mueve plata real</div>
        : <div className="franja-pruebas">🧪 Red de pruebas (Testnet): sin dinero real <QueSignifica t="testnet" /></div>}
      {paso !== "inicio" && (
        <nav className="navegacion" aria-label="Navegación">
          {enBilletera && <button onClick={() => setPaso("hub")} className="boton-nav">← Mi billetera</button>}
          <button onClick={salir} className="boton-nav salir">Salir ✕</button>
        </nav>
      )}
      {paso === "inicio" && <PantallaInicio alEmpezar={empezar} />}
      {paso === "billetera" && <PantallaBilletera practica={practica} alElegir={elegirBilletera} />}
      {paso === "hub" && destino && <MiBilletera destino={destino} practica={practica} saldoPractica={saldoPractica} ir={setPaso} />}
      {paso === "monto" && <PantallaMonto alElegir={(p) => { setPesos(p); setPaso("confirmar"); }} />}
      {paso === "confirmar" && destino && (
        <PantallaConfirmar practica={practica} pesos={pesos} destino={destino} alConfirmar={traerDesdeTuCop} alCambiar={() => setPaso("monto")} />
      )}
      {paso === "listo" && resultado && <PantallaListo r={resultado} alSeguir={() => setPaso("hub")} alSalida={() => setPaso("retiro")} />}
      {paso === "recibir" && destino && <PantallaRecibir destino={destino} />}
      {paso === "enviar" && destino && <PantallaEnviar destino={destino} alSeguridad={() => setPaso("seguridad")} practica={practica} saldoPractica={saldoPractica} alMoverPractica={(c) => setSaldoPractica((s) => moverPractica(s, c))} />}
      {paso === "cambiar" && destino && <PantallaCambiar destino={destino} alSeguridad={() => setPaso("seguridad")} practica={practica} saldoPractica={saldoPractica} alMoverPractica={(c) => setSaldoPractica((s) => moverPractica(s, c))} />}
      {paso === "retiro" && <PantallaRetiro alEnviar={() => setPaso("enviar")} alVolver={() => setPaso("hub")} />}
      {paso === "seguridad" && destino && <PantallaSeguridad destino={destino} practica={practica} alRecuperar={(d) => elegirBilletera({ direccion: d, billetera: "Mi Plata", creadaAqui: true })} />}
      {paso === "aprender" && <JuegoAprender alVolver={() => setPaso("hub")} />}
      <p className="pie">
        Prueba de concepto · Stellar Builder Day Medellín. El paso desde TuCOP (red Celo) está simulado.{" "}
        {practica
          ? "En el modo práctica todo es simulado: no se envía nada a Stellar."
          : "Lo demás se ejecuta en la red de pruebas de Stellar (Testnet), sin plata real. Mi Plata no está conectada con servicios financieros reales."}
      </p>
    </main>
  );
}
