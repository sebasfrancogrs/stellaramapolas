"use client";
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
import { pesosAUsdc, TRM_RESPALDO } from "@/lib/pesos";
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

  async function traerDesdeTuCop(): Promise<string | null> {
    if (!destino) return "Falta elegir la billetera.";
    if (practica) {
      setResultado({ hash: "", usdc: pesosAUsdc(pesos, TRM_RESPALDO), pesos, trm: TRM_RESPALDO, fuenteTasa: "respaldo", practica: true });
      setPaso("listo");
      return null;
    }
    const res = await fetch("/api/enviar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ destino: destino.direccion, pesos }),
    }).then((r) => r.json()).catch(() => null);
    if (!res || res.error) return res?.error ?? "No pudimos confirmar el envío. Revisa tu saldo antes de intentar de nuevo.";
    setResultado({ ...res, practica: false });
    setPaso("listo");
    return null;
  }

  function salir() {
    setPaso("inicio"); setDestino(null); setPesos(0); setResultado(null); setPractica(false);
  }

  const enBilletera = destino && !["inicio", "billetera", "hub"].includes(paso);

  return (
    <main>
      {practica && <div className="franja-practica">🎓 Modo práctica: aquí no se mueve plata real</div>}
      {paso !== "inicio" && (
        <nav className="navegacion" aria-label="Navegación">
          {enBilletera && <button onClick={() => setPaso("hub")} className="boton-nav">← Mi billetera</button>}
          <button onClick={salir} className="boton-nav salir">Salir ✕</button>
        </nav>
      )}
      {paso === "inicio" && <PantallaInicio alEmpezar={empezar} />}
      {paso === "billetera" && <PantallaBilletera practica={practica} alElegir={elegirBilletera} />}
      {paso === "hub" && destino && <MiBilletera destino={destino} practica={practica} ir={setPaso} />}
      {paso === "monto" && <PantallaMonto alElegir={(p) => { setPesos(p); setPaso("confirmar"); }} />}
      {paso === "confirmar" && destino && (
        <PantallaConfirmar pesos={pesos} destino={destino} alConfirmar={traerDesdeTuCop} alCambiar={() => setPaso("monto")} />
      )}
      {paso === "listo" && resultado && <PantallaListo r={resultado} alSeguir={() => setPaso("hub")} />}
      {paso === "recibir" && destino && <PantallaRecibir destino={destino} />}
      {paso === "enviar" && <PantallaEnviar practica={practica} />}
      {paso === "cambiar" && destino && <PantallaCambiar destino={destino} practica={practica} />}
      {paso === "retiro" && <PantallaRetiro alSeguir={() => setPaso("aprender")} />}
      {paso === "aprender" && <JuegoAprender alVolver={() => setPaso("hub")} />}
      <p className="pie">
        Prueba de concepto · Stellar Builder Day Medellín. El paso desde TuCOP (red Celo) está simulado;
        lo demás ocurre de verdad en la red de pruebas de Stellar, sin plata real.
      </p>
    </main>
  );
}
