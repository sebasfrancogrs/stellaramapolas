"use client";
import { useState } from "react";
import { Guia } from "./Guia";
import { MENSAJES, contarAciertos } from "@/lib/estafas";

export function JuegoEstafas({ alTerminar }: { alTerminar: () => void }) {
  const [respuestas, setRespuestas] = useState<boolean[]>([]);
  const i = respuestas.length;
  const anterior = i > 0 ? MENSAJES[i - 1] : null;
  const acerto = anterior ? respuestas[i - 1] === anterior.esEstafa : null;

  if (i >= MENSAJES.length) {
    const aciertos = contarAciertos(respuestas);
    return (
      <>
        <h1>¡Terminaste!</h1>
        <div className="tarjeta" style={{ textAlign: "center" }}>
          <p className="monto-grande">{aciertos} de {MENSAJES.length}</p>
          <p><span className="insignia">🛡️ Ojo de águila</span></p>
        </div>
        <Guia><p>Recuerda: tu clave y tu código de retiro <strong>no se comparten con nadie</strong>. Si dudas, pregúntale a alguien de confianza de Amapolas.</p></Guia>
        <button className="boton" onClick={alTerminar}>Volver al inicio</button>
      </>
    );
  }

  return (
    <>
      <h1>¿Real o estafa?</h1>
      <p className="chico">Mensaje {i + 1} de {MENSAJES.length}</p>
      {anterior && (
        <p className={acerto ? "nota" : "error"}>{acerto ? "✅ ¡Bien!" : "❌ Casi."} {anterior.porque}</p>
      )}
      <div className="tarjeta"><p>{MENSAJES[i].texto}</p></div>
      <div className="fila">
        <button className="boton secundario" onClick={() => setRespuestas([...respuestas, false])}>Es real</button>
        <button className="boton" onClick={() => setRespuestas([...respuestas, true])}>Es estafa</button>
      </div>
    </>
  );
}
