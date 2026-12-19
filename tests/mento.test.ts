import { describe, it, expect } from "vitest";
import { tasaImplicita, cotizarEnMento, REDES } from "../lib/mento";

describe("mento", () => {
  it("calcula pesos por dólar de una cotización", () => {
    expect(tasaImplicita(20000, 5.7760198)).toBe(3462.59);
    expect(() => tasaImplicita(20000, 0)).toThrow();
  });

  it("tiene la red principal y la de pruebas", () => {
    expect(REDES.map((r) => r.nombre)).toEqual(["Celo", "Celo Sepolia"]);
  });
});

// Contra la red real de pruebas de Celo. Solo corre con TESTNET=1.
(process.env.TESTNET === "1" ? describe : describe.skip)("mento en Celo Sepolia", () => {
  it("cotiza 20.000 COPm a dólares", async () => {
    const c = await cotizarEnMento(REDES[1], 20000);
    console.log(c);
    expect(c.ok).toBe(true);
    if (c.ok) expect(c.copPorUsd).toBeGreaterThan(2000);
  }, 30_000);
});
