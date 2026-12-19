"use client";
import { useState } from "react";
import { Guia } from "./Guia";
import { BILLETERAS, esDireccionValida, acortarDireccion } from "@/lib/billeteras";
import { CLAVE_LOCAL, type Destino } from "@/lib/recorrido";

type Modo = "pregunta" | "tengo" | "crear";

export function PantallaBilletera({ practica, alElegir }: { practica: boolean; alElegir: (d: Destino) => void }) {
  const [modo, setModo] = useState<Modo>("pregunta");
  const [billetera, setBilletera] = useState(BILLETERAS[0].id);
  const [direccion, setDireccion] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function usarLaMia() {
    setError("");
    const limpia = direccion.trim();
    if (!esDireccionValida(limpia)) {
      setError("Esa dirección no parece completa. Debe empezar con G y tener 56 letras y números. Cópiala otra vez.");
      return;
    }
    if (practica) return alElegir({ direccion: limpia, billetera, creadaAqui: false });
    setCargando(true);
    const res = await fetch(`/api/saldo?direccion=${limpia}`).then((r) => r.json()).catch(() => null);
    setCargando(false);
    if (!res || res.error) return setError("No pudimos revisar tu billetera. Intenta de nuevo.");
    if (!res.existe) return setError("Esa billetera todavía no está activa. Ábrela en tu app y vuelve a intentar.");
    if (!res.aceptaUsdc)
      return setError("Tu billetera todavía no acepta dólares digitales (USDC). En tu app busca «Agregar activo» y elige USDC.");
    alElegir({ direccion: limpia, billetera, creadaAqui: false });
  }

  async function crear() {
    setError("");
    const guardada = localStorage.getItem(CLAVE_LOCAL);
    if (guardada) {
      const { direccion: d } = JSON.parse(guardada) as { direccion: string };
      return alElegir({ direccion: d, billetera: "Mi Plata", creadaAqui: true });
    }
    if (practica) return alElegir({ direccion: "GPRACTICA", billetera: "Mi Plata", creadaAqui: true });
    setCargando(true);
    const res = await fetch("/api/billetera", { method: "POST" }).then((r) => r.json()).catch(() => null);
    setCargando(false);
    if (!res || res.error) return setError(res?.error ?? "No pudimos crear tu billetera. Intenta de nuevo.");
    localStorage.setItem(CLAVE_LOCAL, JSON.stringify({ direccion: res.direccion, clave: res.clave }));
    alElegir({ direccion: res.direccion, billetera: "Mi Plata", creadaAqui: true });
  }

  if (modo === "pregunta")
    return (
      <>
        <h1>¿Dónde quieres recibir tu plata?</h1>
        <Guia>
          <p>Una <strong>billetera</strong> es como un bolsillo en el celular para guardar tu plata digital.</p>
          <p>¿Ya tienes una?</p>
        </Guia>
        <button className="boton" onClick={() => setModo("tengo")}>Sí, ya tengo una</button>
        <button className="boton secundario" onClick={() => setModo("crear")}>No tengo. Quiero una nueva</button>
      </>
    );

  if (modo === "crear")
    return (
      <>
        <h1>Tu billetera nueva</h1>
        <Guia>
          <p>Te creo una billetera en segundos. No necesitas llenar nada ni aprender palabras raras.</p>
          <p>Queda guardada <strong>en este celular</strong>. No compartas tu celular desbloqueado con desconocidos.</p>
        </Guia>
        {error && <p className="error">{error}</p>}
        <button className="boton" onClick={crear} disabled={cargando}>{cargando ? "Creando…" : "Crear mi billetera"}</button>
        <button className="boton secundario" onClick={() => setModo("pregunta")}>Volver</button>
      </>
    );

  return (
    <>
      <h1>¿Cuál billetera tienes?</h1>
      {BILLETERAS.map((b) => (
        <label key={b.id} className="tarjeta" style={{ display: "block", cursor: "pointer", border: billetera === b.id ? "3px solid var(--rosa)" : "3px solid transparent" }}>
          <input type="radio" name="billetera" value={b.id} checked={billetera === b.id} onChange={() => setBilletera(b.id)} style={{ width: 24, height: 24, marginRight: 10 }} />
          <strong>{b.nombre}</strong>
          <div className="chico">{b.descripcion}</div>
        </label>
      ))}
      <h2>Pega tu dirección</h2>
      <Guia>
        <p>En tu billetera busca <strong>«Recibir»</strong>. Verás un código largo que empieza con <strong>G</strong>. Cópialo y pégalo aquí.</p>
      </Guia>
      <input type="text" value={direccion} onChange={(e) => setDireccion(e.target.value)} placeholder="G…" autoComplete="off" spellCheck={false} aria-label="Dirección de tu billetera" />
      {direccion && esDireccionValida(direccion) && <p className="chico">✅ Dirección completa: {acortarDireccion(direccion.trim())}</p>}
      {error && <p className="error">{error}</p>}
      <button className="boton" onClick={usarLaMia} disabled={cargando}>{cargando ? "Revisando…" : "Usar esta billetera"}</button>
      <button className="boton secundario" onClick={() => setModo("pregunta")}>Volver</button>
    </>
  );
}
