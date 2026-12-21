"use client";
import { useState } from "react";
import { Guia } from "./Guia";
import { irArriba } from "@/lib/arriba";
import { SALIDAS, type Salida } from "@/lib/salidas";

// "¿Cómo necesitas tu plata?": explica alternativas documentadas. Mi Plata no ejecuta retiros.
export function PantallaRetiro({ alEnviar, alVolver }: { alEnviar: () => void; alVolver: () => void }) {
  const [elegida, setElegida] = useState<Salida | null>(null);

  if (!elegida)
    return (
      <>
        <h1>¿Cómo necesitas tu plata?</h1>
        <Guia>
          <p>Tus dólares digitales ya están en tu billetera. Cuéntame cómo los quieres usar y te explico los caminos que conocemos.</p>
        </Guia>
        {SALIDAS.map((s) => (
          <button key={s.id} className="boton secundario" onClick={() => { setElegida(s); irArriba(); }}>
            {s.icono} {s.titulo}
          </button>
        ))}
        <p className="nota">
          ℹ️ Mi Plata es una prueba en la red de pruebas: <strong>no hace retiros</strong> ni está conectada con MoneyGram,
          Decaf o Meru. Esos servicios manejan dinero real y se usan desde su propia app.
        </p>
      </>
    );

  return (
    <>
      <nav className="navegacion"><button className="boton-nav" onClick={() => setElegida(null)}>← Otras opciones</button></nav>
      <h1>{elegida.icono} {elegida.titulo}</h1>
      {elegida.opciones.map((o) => (
        <div key={o.nombre} className="tarjeta">
          <h2>{o.nombre}</h2>
          <p className={o.continuasEn ? "insignia" : "insignia insignia-verde"}>
            {o.continuasEn ? `↗ Continúas en la app ${o.continuasEn}` : "✓ Se hace dentro de Mi Plata"}
          </p>
          <ol style={{ paddingLeft: 24 }}>{o.pasos.map((p) => <li key={p}>{p}</li>)}</ol>
          <p><strong>Lo que dice su información pública:</strong></p>
          <ul style={{ paddingLeft: 24 }}>{o.condiciones.map((c) => <li key={c}>{c}</li>)}</ul>
          <p className="chico"><strong>Lo que no está publicado o no hemos comprobado:</strong></p>
          <ul className="chico" style={{ paddingLeft: 24 }}>{o.noDocumentado.map((c) => <li key={c}>{c}</li>)}</ul>
          {o.fuentes.length > 0 && (
            <p className="chico">
              Fuente{o.fuentes.length > 1 ? "s" : ""} (consultada{o.fuentes.length > 1 ? "s" : ""} el 20 de diciembre de 2026):{" "}
              {o.fuentes.map((f, i) => <span key={f.url}>{i > 0 && " · "}<a href={f.url} target="_blank" rel="noreferrer">{f.nombre}</a></span>)}
            </p>
          )}
          {!o.continuasEn && <button className="boton" onClick={alEnviar}>Ir a «Enviar a alguien»</button>}
        </div>
      ))}
      <p className="nota">Las comisiones, mínimos y países pueden cambiar. Antes de confirmar, revisa siempre lo que te muestra la app del servicio.</p>
      {elegida.id === "efectivo" && (
        <p className="nota">🔒 El número de referencia de MoneyGram es solo tuyo. Nadie de Amapolas ni de MoneyGram te lo va a pedir por WhatsApp.</p>
      )}
      <button className="boton" onClick={alVolver}>Volver a mi billetera</button>
    </>
  );
}
