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
