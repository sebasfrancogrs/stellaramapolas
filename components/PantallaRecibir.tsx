"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Guia } from "./Guia";
import { enlaceCobro } from "@/lib/monedas";
import type { Destino } from "@/lib/recorrido";

export function PantallaRecibir({ destino }: { destino: Destino }) {
  const [svg, setSvg] = useState("");
  const [copiado, setCopiado] = useState(false);
  const valido = destino.direccion.length === 56;

  useEffect(() => {
    if (valido) QRCode.toString(enlaceCobro(destino.direccion), { type: "svg", margin: 1, width: 260 }).then(setSvg);
  }, [destino.direccion, valido]);

  async function copiar() {
    await navigator.clipboard.writeText(destino.direccion).catch(() => {});
    setCopiado(true);
  }

  async function compartir() {
    const texto = `Para enviarme plata por Stellar usa este código: ${destino.direccion}`;
    if (navigator.share) await navigator.share({ text: texto }).catch(() => {});
    else await copiar();
  }

  return (
    <>
      <h1>📥 Recibir plata</h1>
      <Guia>
        <p>Muéstrale este QR a quien te va a pagar, o compártele tu código.</p>
        <p>Tu código es como tu <strong>número de cuenta</strong>: se puede compartir. Tu <strong>clave</strong>, nunca.</p>
      </Guia>
      {valido ? (
        <>
          <div className="tarjeta" style={{ textAlign: "center" }} dangerouslySetInnerHTML={{ __html: svg }} aria-label="Código QR para recibir" />
          <p className="tarjeta" style={{ wordBreak: "break-all", fontFamily: "monospace", fontSize: "0.95rem" }}>{destino.direccion}</p>
          <button className="boton" onClick={compartir}>Compartir mi código</button>
          <button className="boton secundario" onClick={copiar}>{copiado ? "✅ Copiado" : "Copiar mi código"}</button>
        </>
      ) : (
        <p className="nota">En el modo práctica no hay un código real. Sal de la práctica y crea o elige tu billetera para verlo.</p>
      )}
    </>
  );
}
