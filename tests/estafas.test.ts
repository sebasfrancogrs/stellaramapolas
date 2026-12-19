import { describe, it, expect } from "vitest";
import { MENSAJES, contarAciertos } from "../lib/estafas";

describe("minijuego de estafas", () => {
  it("tiene mensajes reales y estafas", () => {
    expect(MENSAJES.some((m) => m.esEstafa)).toBe(true);
    expect(MENSAJES.some((m) => !m.esEstafa)).toBe(true);
  });

  it("cuenta los aciertos", () => {
    expect(contarAciertos(MENSAJES.map((m) => m.esEstafa))).toBe(MENSAJES.length);
    expect(contarAciertos(MENSAJES.map((m) => !m.esEstafa))).toBe(0);
  });
});
