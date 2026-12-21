import { describe, it, expect } from "vitest";
import { asignar, consejosDeAma, disponible, estadoDe, totalRepartido, REPARTO_INICIAL, PRESUPUESTO_TOTAL } from "../lib/presupuesto";

describe("Organiza tu plata", () => {
  it("los totales cuadran y no pasa del presupuesto", () => {
    let r = asignar(REPARTO_INICIAL, "mercado", 60_000);
    r = asignar(r, "servicios", 25_000);
    expect(totalRepartido(r)).toBe(85_000);
    expect(disponible(r)).toBe(15_000);
    r = asignar(r, "ahorro", 50_000); // pide más de lo que queda: se queda en lo disponible
    expect(r.ahorro).toBe(15_000);
    expect(totalRepartido(r)).toBe(PRESUPUESTO_TOTAL);
    expect(estadoDe(r)).toBe("completo");
  });

  it("no acepta valores negativos ni basura", () => {
    expect(asignar(REPARTO_INICIAL, "transporte", -5_000).transporte).toBe(0);
    expect(asignar(REPARTO_INICIAL, "transporte", Number.NaN).transporte).toBe(0);
    expect(asignar(REPARTO_INICIAL, "transporte", 7_400).transporte).toBe(5_000);
  });

  it("Ama orienta sin imponer un reparto único", () => {
    expect(estadoDe(REPARTO_INICIAL)).toBe("sin-empezar");
    const sinAhorro = asignar(REPARTO_INICIAL, "mercado", 50_000);
    expect(consejosDeAma(sinAhorro).join(" ")).toMatch(/Ahorrar aunque sea/);
    expect(consejosDeAma(sinAhorro).join(" ")).toMatch(/Te quedan/);
    const todo = asignar(asignar(asignar(asignar(REPARTO_INICIAL, "mercado", 50_000), "servicios", 20_000), "transporte", 20_000), "ahorro", 10_000);
    expect(consejosDeAma(todo).join(" ")).toMatch(/este reparto es tuyo/);
    expect(consejosDeAma(todo).join(" ")).not.toMatch(/mal|incorrect|error/i);
  });
});
