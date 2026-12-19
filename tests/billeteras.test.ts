import { describe, it, expect } from "vitest";
import { esDireccionValida, acortarDireccion, BILLETERAS } from "../lib/billeteras";

const VALIDA = "GCKQ4L2GB575PDJRFJ2O3UGYD6LURWBBQB77K6BFAMQZUD5CHVFV4BG6";

describe("billeteras", () => {
  it("acepta una dirección de Stellar válida, con espacios alrededor", () => {
    expect(esDireccionValida(VALIDA)).toBe(true);
    expect(esDireccionValida(`  ${VALIDA} `)).toBe(true);
  });

  it("rechaza direcciones mal copiadas", () => {
    expect(esDireccionValida(VALIDA.slice(0, 55))).toBe(false);
    expect(esDireccionValida(VALIDA.replace("G", "X"))).toBe(false);
    expect(esDireccionValida("")).toBe(false);
  });

  it("acorta la dirección para la pantalla", () => {
    expect(acortarDireccion(VALIDA)).toBe("GCKQ4L…4BG6");
  });

  it("ofrece Varial, Meru y Decaf", () => {
    expect(BILLETERAS.map((b) => b.id)).toEqual(["varial", "meru", "decaf"]);
  });
});
