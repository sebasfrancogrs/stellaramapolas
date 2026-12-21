"use client";
import { useEffect, useState } from "react";
import { Guia } from "./Guia";
import { InsigniaDorada } from "./InsigniaDorada";
import { OrganizaTuPlata } from "./OrganizaTuPlata";
import { irArriba } from "@/lib/arriba";
import {
  TEMAS, preguntasDe, esCorrecta, responder, puntosDe, debeMostrarCorrecta, puedeSeguir,
  ESTADO_INICIAL, PUNTOS_MAXIMOS_POR_PREGUNTA, type Tema, type EstadoPregunta,
} from "@/lib/lecciones";

// Aprende con Ama: el orden de las opciones se mezcla para que no sea siempre la primera.
function mezclar(n: number, semilla: number): number[] {
  const orden = Array.from({ length: n }, (_, i) => i);
  return orden.sort((a, b) => ((a * 7 + semilla) % n) - ((b * 7 + semilla) % n));
}

const CLAVE_PUNTOS = "amapolas-puntos";
type Puntajes = Partial<Record<Tema, number>>;
const maximoDe = (t: Tema) => preguntasDe(t).length * PUNTOS_MAXIMOS_POR_PREGUNTA;

export function JuegoAprender({ alVolver }: { alVolver: () => void }) {
  const [tema, setTema] = useState<Tema | null>(null);
  const [presupuesto, setPresupuesto] = useState(false);
  const [i, setI] = useState(0);
  const [estado, setEstado] = useState<EstadoPregunta>(ESTADO_INICIAL);
  const [puntosTema, setPuntosTema] = useState(0);
  const [puntajes, setPuntajes] = useState<Puntajes>({});

  // Los puntos de cada tema se recuerdan en este celular (la última vez que se jugó).
  useEffect(() => {
    const guardado = localStorage.getItem(CLAVE_PUNTOS);
    if (guardado) setPuntajes(JSON.parse(guardado));
  }, []);

  function guardarPuntaje(t: Tema, puntos: number) {
    const nuevos = { ...puntajes, [t]: puntos };
    setPuntajes(nuevos);
    localStorage.setItem(CLAVE_PUNTOS, JSON.stringify(nuevos));
  }

  function empezarTema(t: Tema) {
    setTema(t); setI(0); setEstado(ESTADO_INICIAL); setPuntosTema(0); irArriba();
  }

  const temas = Object.keys(TEMAS) as Tema[];
  const total = temas.reduce((suma, t) => suma + (puntajes[t] ?? 0), 0);
  const totalMaximo = temas.reduce((suma, t) => suma + maximoDe(t), 0);
  // Insignia dorada: los 4 temas jugados con todos los puntos.
  const perfecto = temas.every((t) => puntajes[t] === maximoDe(t));

  if (presupuesto) return <OrganizaTuPlata alVolver={() => { setPresupuesto(false); irArriba(); }} />;

  if (!tema)
    return (
      <>
        <h1>🌺 Aprende con Ama</h1>
        <Guia>
          <p>Un taller corto para manejar tu plata con confianza. Vas a tu ritmo: no hay tiempo límite.</p>
        </Guia>
        <h2>Practica con tu presupuesto</h2>
        <button className="boton" onClick={() => { setPresupuesto(true); irArriba(); }}>
          🧺 Organiza tu plata
          <span className="subtitulo-boton">Reparte $100.000 de mentiras entre mercado, servicios, transporte y ahorro</span>
        </button>
        <h2>Preguntas de la vida diaria</h2>
        <Guia>
          <p>Si aciertas a la primera sumas 3 puntos; a la segunda, 2. Si no aciertas, te explico por qué y lo intentas otra vez.</p>
        </Guia>
        {perfecto ? <InsigniaDorada /> : <p className="tarjeta" style={{ textAlign: "center" }}><strong>Tus puntos: {total} de {totalMaximo}</strong></p>}
        {!perfecto && <p className="chico" style={{ textAlign: "center" }}>Con todos los puntos ganas la insignia dorada de Stellar.</p>}
        {temas.map((t) => (
          <button key={t} className="boton secundario" onClick={() => empezarTema(t)}>
            {TEMAS[t].icono} {TEMAS[t].titulo}
            <span className="subtitulo-boton">
              {puntajes[t] === undefined ? "Sin jugar" : `${puntajes[t]} de ${maximoDe(t)} puntos`} {puntajes[t] === maximoDe(t) ? "🏅" : ""}
            </span>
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
          <p className="monto-grande">{puntosTema} de {maximoDe(tema)} puntos</p>
          {puntosTema === maximoDe(tema) && <p><span className="insignia">🏅 {TEMAS[tema].titulo}</span></p>}
        </div>
        {perfecto && <InsigniaDorada />}
        <button className="boton" onClick={() => { setTema(null); irArriba(); }}>{perfecto ? "Ver mis puntos" : "Elegir otro tema"}</button>
      </>
    );

  const p = preguntas[i];
  const orden = mezclar(p.opciones.length, i + tema.length);
  const ultimaFallida = estado.fallidas.at(-1);
  const mostrarCorrecta = debeMostrarCorrecta(estado);

  function tocar(o: number) {
    const nuevo = responder(p, estado, o);
    if (nuevo === estado) return;
    setEstado(nuevo);
    if (nuevo.acertada) setPuntosTema(puntosTema + puntosDe(nuevo));
  }

  function siguiente() {
    const fin = i + 1 >= preguntas.length;
    if (fin) guardarPuntaje(tema!, puntosTema);
    setI(i + 1); setEstado(ESTADO_INICIAL); irArriba();
  }

  return (
    <>
      <nav className="navegacion"><button className="boton-nav" onClick={() => setTema(null)}>← Otros temas</button></nav>
      <h1>{TEMAS[tema].icono} {TEMAS[tema].titulo}</h1>
      <p className="chico">Pregunta {i + 1} de {preguntas.length} · {puntosTema} puntos</p>
      <div className="tarjeta"><p>{p.pregunta}</p></div>
      {orden.map((o) => {
        const fallida = estado.fallidas.includes(o);
        const verde = (estado.acertada || mostrarCorrecta) && esCorrecta(p, o);
        return (
          <button
            key={o}
            className={`boton ${verde ? "correcta" : fallida ? "incorrecta" : "secundario"}`}
            disabled={estado.acertada || fallida}
            onClick={() => tocar(o)}
          >
            {fallida ? "✗ " : verde ? "✓ " : ""}{p.opciones[o]}
          </button>
        );
      })}
      {estado.acertada && (
        <p className="nota">
          ✅ ¡Bien! {puntosDe(estado) > 0 ? `+${puntosDe(estado)} puntos.` : "Esta vez sin puntos, pero ya la aprendiste."} {p.porque}
        </p>
      )}
      {!estado.acertada && ultimaFallida !== undefined && (
        <p className="error">
          ❌ {p.porQueNo[ultimaFallida]}{" "}
          {mostrarCorrecta ? <>La respuesta correcta es «{p.opciones[p.correcta]}». Está en verde: tócala para seguir.</> : <>Tienes una oportunidad más.</>}
        </p>
      )}
      {puedeSeguir(estado) && <button className="boton" onClick={siguiente}>Siguiente</button>}
    </>
  );
}
