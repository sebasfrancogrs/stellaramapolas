"use client";
import { useState } from "react";
import { problemaContrasena } from "@/lib/boveda";
import { desbloquear } from "@/lib/llavero";
import { Guia } from "./Guia";

/** Pide una contraseña nueva dos veces y revisa que sea robusta. */
export function CrearContrasena({ textoBoton, ocupado, alListo }: { textoBoton: string; ocupado?: boolean; alListo: (c: string) => void }) {
  const [c1, setC1] = useState("");
  const [c2, setC2] = useState("");
  const [error, setError] = useState("");
  const [ver, setVer] = useState(false);

  function seguir() {
    const problema = problemaContrasena(c1);
    if (problema) return setError(problema);
    if (c1 !== c2) return setError("Las dos contraseñas no son iguales. Escríbelas otra vez.");
    setError("");
    alListo(c1);
  }

  return (
    <>
      <label className="chico" htmlFor="c1">Contraseña (mínimo 12 caracteres; una frase sirve)</label>
      <input id="c1" type={ver ? "text" : "password"} value={c1} onChange={(e) => setC1(e.target.value)} autoComplete="new-password" />
      <label className="chico" htmlFor="c2">Escríbela otra vez</label>
      <input id="c2" type={ver ? "text" : "password"} value={c2} onChange={(e) => setC2(e.target.value)} autoComplete="new-password" />
      <label className="chico" style={{ display: "block", margin: "8px 0" }}>
        <input type="checkbox" checked={ver} onChange={(e) => setVer(e.target.checked)} /> Mostrar lo que escribo
      </label>
      <p className="nota">Si olvidas esta contraseña, <strong>nadie la puede recuperar</strong>, ni Mi Plata. Anótala en papel y guárdala en un lugar seguro.</p>
      {error && <p className="error">{error}</p>}
      <button className="boton" onClick={seguir} disabled={ocupado}>{ocupado ? "Protegiendo… (tarda unos segundos)" : textoBoton}</button>
    </>
  );
}

/** Desbloquea la billetera protegida. Una contraseña incorrecta no la abre. */
export function Desbloquear({ alListo }: { alListo?: () => void }) {
  const [c, setC] = useState("");
  const [error, setError] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function abrir() {
    setOcupado(true); setError("");
    try {
      await desbloquear(c);
      setC("");
      alListo?.();
    } catch {
      setError("La contraseña no es correcta. Revisa mayúsculas y espacios.");
    }
    setOcupado(false);
  }

  return (
    <>
      <Guia><p>🔒 Tu billetera está <strong>bloqueada</strong>. Escribe tu contraseña para poder enviar o cambiar. Se vuelve a bloquear sola a los 5 minutos.</p></Guia>
      <input type="password" value={c} onChange={(e) => setC(e.target.value)} aria-label="Contraseña de tu billetera" autoComplete="current-password"
        onKeyDown={(e) => e.key === "Enter" && abrir()} />
      {error && <p className="error">{error}</p>}
      <button className="boton" onClick={abrir} disabled={ocupado || !c}>{ocupado ? "Revisando…" : "🔓 Desbloquear"}</button>
    </>
  );
}
