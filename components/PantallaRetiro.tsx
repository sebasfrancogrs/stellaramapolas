import { Guia } from "./Guia";

// Guía para sacar la plata en efectivo. En esta prueba el retiro no se ejecuta.
export function PantallaRetiro({ alSeguir }: { alSeguir: () => void }) {
  return (
    <>
      <h1>Sacar tu plata en efectivo</h1>
      <Guia>
        <p>Puedes retirar en un punto <strong>MoneyGram</strong>. En Medellín, por ejemplo, en <strong>Oro Express</strong>.</p>
      </Guia>
      <ol className="tarjeta" style={{ paddingLeft: 36 }}>
        <li>En tu billetera toca <strong>«Retirar en efectivo»</strong> y elige MoneyGram.</li>
        <li>Escribe cuánto quieres sacar. Te muestra cuántos pesos recibes.</li>
        <li>Te dan un <strong>código de retiro</strong>.</li>
        <li>Ve al punto con tu <strong>cédula</strong> y el código. Te entregan los pesos.</li>
      </ol>
      <p className="nota">🔒 El código de retiro es solo tuyo. <strong>Nadie</strong> de Amapolas ni de MoneyGram te lo va a pedir por WhatsApp.</p>
      <button className="boton" onClick={alSeguir}>Aprende jugando</button>
    </>
  );
}
