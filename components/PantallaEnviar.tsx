"use client";
import { useEffect, useState } from "react";
import { Guia } from "./Guia";
import { BotonComprobante } from "./Comprobante";
import { irArriba } from "@/lib/arriba";
import { NotaDolar } from "./NotaDolar";
import { SinClave } from "./SinClave";
import { esDireccionValida, acortarDireccion } from "@/lib/billeteras";
import { formatearPesos, leerMontoPesos, pesosAUsdc } from "@/lib/pesos";
import { enviarDesdeMiBilletera } from "@/lib/stellar-cliente";
import { leerClave } from "@/lib/recorrido";

export function PantallaEnviar({ practica }: { practica: boolean }) {
  const [clave, setClave] = useState<string | null>(null);
  const [trm, setTrm] = useState(3445);
  const [para, setPara] = useState("");
  const [texto, setTexto] = useState("");
  const [revisando, setRevisando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [hash, setHash] = useState("");
  const pesos = leerMontoPesos(texto);

  useEffect(() => {
    setClave(leerClave());
    fetch("/api/tasa").then((r) => r.json()).then((t) => setTrm(t.trm)).catch(() => {});
  }, []);

  if (!practica && !clave)
    return (
      <>
        <h1>📤 Enviar plata</h1>
        <SinClave accion="enviar plata" pasos={["Abre tu app de billetera.", "Toca «Enviar».", "Pega el código de la persona (empieza con G).", "Elige USDC, escribe el monto y revisa antes de confirmar."]} />
      </>
    );

  function revisar() {
    setError("");
    if (!esDireccionValida(para)) return setError("El código de la persona no está completo. Debe empezar con G y tener 56 letras y números.");
    if (!pesos || pesos < 1000) return setError("Escribe un monto de $1.000 o más.");
    setRevisando(true); irArriba();
  }

  async function enviar() {
    setEnviando(true);
    setError("");
    try {
      const h = practica ? "practica" : await enviarDesdeMiBilletera(clave!, para.trim(), pesosAUsdc(pesos!, trm));
      setHash(h);
      irArriba();
    } catch {
      setError("No se pudo enviar. Revisa que tengas saldo y que la otra billetera acepte dólares digitales.");
    }
    setEnviando(false);
  }

  if (hash)
    return (
      <>
        <h1>✅ ¡Enviado!</h1>
        <div className="tarjeta" style={{ textAlign: "center" }}>
          <p className="monto-grande">{formatearPesos(pesos!)}</p>
          <p>a {acortarDireccion(para.trim())}</p>
        </div>
        {practica ? <p className="nota">Fue una práctica: no se movió plata.</p> : <BotonComprobante hash={hash} />}
      </>
    );

  if (revisando)
    return (
      <>
        <h1>Revisa antes de enviar</h1>
        <div className="tarjeta">
          <p className="chico">Vas a enviar</p>
          <p className="monto-grande">{formatearPesos(pesos!)}</p>
          <p><strong>A:</strong> {acortarDireccion(para.trim())}</p>
          <p><strong>Costo del envío:</strong> menos de 1 peso colombiano</p>
          <p className="chico">Se paga con una parte muy pequeña de tus lumens (XLM), no con tus dólares digitales.</p>
        </div>
        <Guia><p>Un envío <strong>no se puede devolver</strong>. ¿Es la persona correcta?</p></Guia>
        {error && <p className="error">{error}</p>}
        <button className="boton" onClick={enviar} disabled={enviando}>{enviando ? "Enviando…" : "Sí, enviar"}</button>
        <button className="boton secundario" onClick={() => setRevisando(false)} disabled={enviando}>Cambiar</button>
      </>
    );

  return (
    <>
      <h1>📤 Enviar plata</h1>
      <Guia><p>Pídele a la persona su <strong>código para recibir</strong> (empieza con G) y pégalo aquí.</p></Guia>
      <input type="text" value={para} onChange={(e) => setPara(e.target.value)} placeholder="Código de la persona: G…" aria-label="Código de la persona" autoComplete="off" spellCheck={false} />
      <input inputMode="numeric" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="¿Cuánto? ej. 5.000" aria-label="Monto en pesos" style={{ marginTop: 12 }} />
      {error && <p className="error">{error}</p>}
      <button className="boton" onClick={revisar}>Seguir</button>
      <NotaDolar />
    </>
  );
}
