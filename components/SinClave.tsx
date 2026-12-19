// Para billeteras externas (Varial, Meru, Decaf): la app no tiene su clave, así que se explica cómo hacerlo allá.
import { Guia } from "./Guia";

export function SinClave({ accion, pasos }: { accion: string; pasos: string[] }) {
  return (
    <>
      <Guia>
        <p>Tu billetera es de otra app, así que <strong>{accion}</strong> se hace desde esa app. Es fácil:</p>
      </Guia>
      <ol className="tarjeta" style={{ paddingLeft: 36 }}>
        {pasos.map((p) => <li key={p}>{p}</li>)}
      </ol>
    </>
  );
}
