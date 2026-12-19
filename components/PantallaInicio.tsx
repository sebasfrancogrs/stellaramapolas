import { Guia } from "./Guia";

export function PantallaInicio({ alEmpezar }: { alEmpezar: (practica: boolean) => void }) {
  return (
    <>
      <h1>Tu plata, a la mano</h1>
      <Guia>
        <p>¡Hola! Soy <strong>Ama</strong>. Te acompaño paso a paso para llevar tus pesos de TuCOP a una billetera donde puedes usarlos o sacarlos en efectivo.</p>
        <p>Nadie te va a cobrar nada sorpresa. Antes de mover tu plata, siempre te voy a preguntar.</p>
      </Guia>
      <button className="boton" onClick={() => alEmpezar(false)}>Empezar</button>
      <button className="boton secundario" onClick={() => alEmpezar(true)}>
        Primero quiero practicar
        <span className="subtitulo-boton">Modo práctica · sin plata real</span>
      </button>
    </>
  );
}
