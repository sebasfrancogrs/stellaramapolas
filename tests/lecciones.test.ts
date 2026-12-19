import { describe, it, expect } from "vitest";
import { PREGUNTAS, TEMAS, preguntasDe, esCorrecta, type Tema } from "../lib/lecciones";

describe("lecciones", () => {
  it("cada tema tiene al menos dos preguntas", () => {
    for (const tema of Object.keys(TEMAS) as Tema[]) expect(preguntasDe(tema).length).toBeGreaterThanOrEqual(2);
  });

  it("cada respuesta correcta existe entre las opciones", () => {
    for (const p of PREGUNTAS) expect(p.opciones[p.correcta]).toBeDefined();
  });

  it("revisa la respuesta", () => {
    const p = preguntasDe("pedir")[0];
    expect(esCorrecta(p, p.correcta)).toBe(true);
    expect(esCorrecta(p, p.correcta + 1)).toBe(false);
  });
});

import { responder, puntosDe, ESTADO_INICIAL, debeMostrarCorrecta, puedeSeguir } from "../lib/lecciones";

describe("puntos y segundo intento", () => {
  const p = preguntasDe("pedir")[0];
  const mala = p.correcta === 0 ? 1 : 0;
  const otraMala = [0, 1, 2].find((o) => o !== p.correcta && o !== mala)!;

  it("acertar a la primera da 3 puntos", () => {
    const e = responder(p, ESTADO_INICIAL, p.correcta);
    expect(puedeSeguir(e)).toBe(true);
    expect(puntosDe(e)).toBe(3);
  });

  it("acertar a la segunda da 2 puntos", () => {
    const e = responder(p, responder(p, ESTADO_INICIAL, mala), p.correcta);
    expect(puntosDe(e)).toBe(2);
  });

  it("dos fallos muestran la correcta, dan 0 puntos y no deja seguir sin tocarla", () => {
    const e = responder(p, responder(p, ESTADO_INICIAL, mala), otraMala);
    expect(debeMostrarCorrecta(e)).toBe(true);
    expect(puedeSeguir(e)).toBe(false);
    const fin = responder(p, e, p.correcta);
    expect(puedeSeguir(fin)).toBe(true);
    expect(puntosDe(fin)).toBe(0);
  });

  it("después de dos fallos solo cuenta tocar la correcta", () => {
    const e = responder(p, responder(p, ESTADO_INICIAL, mala), otraMala);
    expect(responder(p, e, mala)).toEqual(e);
  });

  it("cada opción equivocada explica por qué no es", () => {
    for (const q of PREGUNTAS)
      q.opciones.forEach((_, o) => { if (o !== q.correcta) expect(q.porQueNo[o]?.length).toBeGreaterThan(10); });
  });
});

describe("preguntas por tema", () => {
  it("pedir, enviar y cambiar tienen 3 preguntas; real o estafa tiene 4, con 2 reales", () => {
    expect(preguntasDe("pedir")).toHaveLength(3);
    expect(preguntasDe("enviar")).toHaveLength(3);
    expect(preguntasDe("cambiar")).toHaveLength(3);
    const estafas = preguntasDe("estafas");
    expect(estafas).toHaveLength(4);
    expect(estafas.filter((p) => p.correcta === 0)).toHaveLength(2);
  });
});
