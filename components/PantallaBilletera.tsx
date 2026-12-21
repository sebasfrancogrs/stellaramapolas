"use client";
import { QueSignifica } from "./QueSignifica";
import { useState } from "react";
import { Guia } from "./Guia";
import { BILLETERAS, esDireccionValida, acortarDireccion } from "@/lib/billeteras";
import type { Destino } from "@/lib/recorrido";
import { CrearContrasena } from "./Contrasena";
import { Recuperar } from "./Respaldo";
import { estadoLlavero, guardarProtegida } from "@/lib/llavero";
import { nuevaClave, aceptarUsdc } from "@/lib/stellar-cliente";

type Modo = "pregunta" | "tengo" | "crear" | "recuperar";

export function PantallaBilletera({ practica, alElegir }: { practica: boolean; alElegir: (d: Destino) => void }) {
  const [modo, setModo] = useState<Modo>("pregunta");
  const [billetera, setBilletera] = useState(BILLETERAS[0].id);
  const [direccion, setDireccion] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const [creada, setCreada] = useState<string | null>(null);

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

  /** Termina de abrir la billetera en testnet: la app paga la apertura y el celular firma que acepta USDC. */
  async function abrirEnLaRed(direccion: string) {
    const saldo = await fetch(`/api/saldo?direccion=${direccion}`).then((r) => r.json());
    if (saldo.error) throw new Error();
    if (!saldo.existe) {
      const res = await fetch("/api/billetera", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ direccion }) }).then((r) => r.json());
      if (res.error) throw new Error();
    }
    if (!saldo.aceptaUsdc) await aceptarUsdc(direccion);
  }

  async function usarGuardada() {
    const estado = estadoLlavero();
    if (estado.tipo === "ninguna") return;
    alElegir({ direccion: estado.direccion, billetera: "Mi Plata", creadaAqui: true });
  }

  async function crear(contrasena: string) {
    setError("");
    setCargando(true);
    try {
      // 1. La clave nace en este celular. 2. Se guarda solo cifrada (y se comprueba que abre).
      // 3. Recién entonces se abre la cuenta en la red de pruebas. El servidor solo ve la dirección.
      const { direccion, secreto } = await nuevaClave();
      await guardarProtegida(secreto, contrasena);
      setCreada(direccion);
      await abrirEnLaRed(direccion);
      alElegir({ direccion, billetera: "Mi Plata", creadaAqui: true });
    } catch {
      setError("Tu billetera quedó guardada y protegida, pero no pudimos terminar de abrirla en la red. Toca «Intentar de nuevo».");
    }
    setCargando(false);
  }

  async function reintentar() {
    if (!creada) return;
    setCargando(true); setError("");
    try {
      await abrirEnLaRed(creada);
      alElegir({ direccion: creada, billetera: "Mi Plata", creadaAqui: true });
    } catch {
      setError("Todavía no se pudo. Si tu billetera está bloqueada, entra con tu contraseña desde «Mi seguridad» y vuelve a intentar.");
    }
    setCargando(false);
  }

  if (modo === "pregunta")
    return (
      <>
        <h1>¿Dónde quieres recibir tu plata?</h1>
        <Guia>
          <p>Una <strong>billetera</strong> es como un bolsillo en el celular para guardar tu plata digital.</p>
          <p>¿Ya tienes una? <QueSignifica t="billetera" /></p>
        </Guia>
        <button className="boton" onClick={() => setModo("tengo")}>Sí, ya tengo una</button>
        <button className="boton secundario" onClick={() => setModo("crear")}>No tengo. Quiero una nueva</button>
        {!practica && <button className="boton secundario" onClick={() => setModo("recuperar")}>📂 Tengo una copia de seguridad de Mi Plata</button>}
      </>
    );

  if (modo === "recuperar")
    return (
      <>
        <h1>Recuperar mi billetera</h1>
        <Recuperar alRecuperar={(d) => alElegir({ direccion: d, billetera: "Mi Plata", creadaAqui: true })} />
        <button className="boton secundario" onClick={() => setModo("pregunta")}>Volver</button>
      </>
    );

  if (modo === "crear") {
    const guardada = estadoLlavero();
    if (practica)
      return (
        <>
          <h1>Tu billetera de práctica</h1>
          <button className="boton" onClick={() => alElegir({ direccion: "GPRACTICA", billetera: "Mi Plata", creadaAqui: true })}>Usar la billetera de práctica</button>
        </>
      );
    if (guardada.tipo !== "ninguna" && !creada)
      return (
        <>
          <h1>Ya tienes una billetera aquí</h1>
          <Guia><p>En este celular ya hay una billetera de Mi Plata: <strong>{acortarDireccion(guardada.direccion)}</strong>. Úsala; no hace falta crear otra.</p></Guia>
          <button className="boton" onClick={usarGuardada}>Usar mi billetera</button>
          <button className="boton secundario" onClick={() => setModo("pregunta")}>Volver</button>
        </>
      );
    return (
      <>
        <h1>Tu billetera nueva</h1>
        <Guia>
          <p>Te creo una billetera en segundos. Su <strong>clave secreta</strong> se crea y se queda <strong>en este celular</strong>, cifrada con una contraseña que tú inventas.</p>
          <p>Con la contraseña la desbloqueas para enviar o cambiar. Si alguien toma tu celular, sin ella no puede mover tu plata.</p>
        </Guia>
        {error && <p className="error">{error}</p>}
        {creada
          ? <button className="boton" onClick={reintentar} disabled={cargando}>{cargando ? "Abriendo…" : "Intentar de nuevo"}</button>
          : <CrearContrasena textoBoton="Crear mi billetera protegida" ocupado={cargando} alListo={crear} />}
        <button className="boton secundario" onClick={() => setModo("pregunta")} disabled={cargando}>Volver</button>
      </>
    );
  }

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
