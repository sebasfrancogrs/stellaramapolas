"use client";
import { QueSignifica } from "./QueSignifica";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Guia } from "./Guia";
import { enlaceCobro, textoParaCompartir } from "@/lib/monedas";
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
    const texto = textoParaCompartir(destino.direccion);
    if (!navigator.share) return copiar();
    // Si el celular lo permite (WhatsApp, correo…), el QR va como imagen adjunta junto al código.
    const imagen = await imagenQr().catch(() => null);
    if (imagen && navigator.canShare?.({ files: [imagen] })) {
      await navigator.share({ text: texto, files: [imagen] }).catch(() => {});
      return;
    }
    await navigator.share({ text: texto }).catch(() => {});
  }

  /** Arma el QR como archivo PNG, con buen tamaño para que se lea desde otra pantalla. */
  async function imagenQr(): Promise<File> {
    const url = await QRCode.toDataURL(enlaceCobro(destino.direccion), { margin: 2, width: 600 });
    const datos = await fetch(url).then((r) => r.blob());
    return new File([datos], "mi-codigo-para-recibir.png", { type: "image/png" });
  }

  return (
    <>
      <h1>📥 Recibir plata</h1>
      <Guia>
        <p>Muéstrale este QR a quien te va a pagar, o compártele tu código. <QueSignifica t="direccion" /></p>
        <p>Tu código es como tu <strong>número de cuenta</strong>: se puede compartir. Tu <strong>clave</strong>, <strong>¡NUNCA!</strong></p>
      </Guia>
      {valido ? (
        <>
          <div className="tarjeta" style={{ textAlign: "center" }} dangerouslySetInnerHTML={{ __html: svg }} aria-label="Código QR para recibir" />
          <p className="tarjeta" style={{ wordBreak: "break-all", fontFamily: "monospace", fontSize: "0.95rem" }}>{destino.direccion}</p>
          <button className="boton" onClick={compartir}>Compartir mi código y QR</button>
          <button className="boton secundario" onClick={copiar}>{copiado ? "✅ Copiado" : "Copiar mi código"}</button>
        </>
      ) : (
        <p className="nota">En el modo práctica no hay un código real. Sal de la práctica y crea o elige tu billetera para verlo.</p>
      )}
    </>
  );
}
