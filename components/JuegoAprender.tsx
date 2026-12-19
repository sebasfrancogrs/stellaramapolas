"use client";
import { useState } from "react";
import { Guia } from "./Guia";
import { TEMAS, preguntasDe, esCorrecta, type Tema } from "@/lib/lecciones";

// Aprende jugando: el orden de las opciones se mezcla para que no sea siempre la primera.
function mezclar(n: number, semilla: number): number[] {
  const orden = Array.from({ length: n }, (_, i) => i);
  return orden.sort((a, b) => ((a * 7 + semilla) % n) - ((b * 7 + semilla) % n));
}

export function JuegoAprender({ alVolver }: { alVolver: () => void }) {
  const [tema, setTema] = useState<Tema | null>(null);
  const [i, setI] = useState(0);
  const [elegida, setElegida] = useState<number | null>(null);
  const [aciertos, setAciertos] = useState(0);
  const [insignias, setInsignias] = useState<Tema[]>([]);

  if (!tema)
    return (
      <>
        <h1>Aprende jugando</h1>
        <Guia><p>Elige un tema. Son preguntas cortas, de 2 minutos.</p></Guia>
        {(Object.keys(TEMAS) as Tema[]).map((t) => (
          <button key={t} className="boton secundario" onClick={() => { setTema(t); setI(0); setElegida(null); setAciertos(0); }}>
            {TEMAS[t].icono} {TEMAS[t].titulo} {insignias.includes(t) ? "🏅" : ""}
          </button>
        ))}
        <button className="boton" onClick={alVolver}>Volver a mi billetera</button>
      </>
    );

  const preguntas = preguntasDe(tema);
  if (i >= preguntas.length)
    return (
      <>
        <h1>{TEMAS[tema].icono} ¡Terminaste!</h1>
        <div className="tarjeta" style={{ textAlign: "center" }}>
          <p className="monto-grande">{aciertos} de {preguntas.length}</p>
          <p><span className="insignia">🏅 {TEMAS[tema].titulo}</span></p>
        </div>
        <button className="boton" onClick={() => { if (!insignias.includes(tema)) setInsignias([...insignias, tema]); setTema(null); }}>Elegir otro tema</button>
      </>
    );

  const p = preguntas[i];
  const orden = mezclar(p.opciones.length, i + tema.length);
  return (
    <>
      <h1>{TEMAS[tema].icono} {TEMAS[tema].titulo}</h1>
      <p className="chico">Pregunta {i + 1} de {preguntas.length}</p>
      <div className="tarjeta"><p>{p.pregunta}</p></div>
      {orden.map((o) => (
        <button
          key={o}
          className={`boton ${elegida === null || o !== p.correcta ? "secundario" : ""}`}
          disabled={elegida !== null}
          onClick={() => { setElegida(o); if (esCorrecta(p, o)) setAciertos(aciertos + 1); }}
        >
          {p.opciones[o]}
        </button>
      ))}
      {elegida !== null && (
        <>
          <p className={esCorrecta(p, elegida) ? "nota" : "error"}>{esCorrecta(p, elegida) ? "✅ ¡Bien!" : "❌ Casi."} {p.porque}</p>
          <button className="boton" onClick={() => { setI(i + 1); setElegida(null); }}>Siguiente</button>
        </>
      )}
    </>
  );
}
