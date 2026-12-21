import { describe, it, expect } from "vitest";
import { igualCotizacion, leerUsdcEsperado, moverPractica, SALDO_PRACTICA_INICIAL, formatearLumens } from "../lib/cotizacion";

describe("coherencia de montos", () => {
  it("compara cotizaciones al centavo", () => {
    expect(igualCotizacion("5.77", "5.77")).toBe(true);
    expect(igualCotizacion("5.77", "5.79")).toBe(false);
  });

  it("solo acepta del navegador un monto positivo con máximo 2 decimales", () => {
    expect(leerUsdcEsperado("5.77")).toBe("5.77");
    expect(leerUsdcEsperado(5.7)).toBe("5.70");
    expect(leerUsdcEsperado("5.777")).toBeNull();
    expect(leerUsdcEsperado("-1")).toBeNull();
    expect(leerUsdcEsperado(undefined)).toBeNull();
    expect(leerUsdcEsperado("abc")).toBeNull();
  });
});

describe("saldo de práctica", () => {
  it("suma lo que llega desde TuCOP", () => {
    const s = moverPractica(SALDO_PRACTICA_INICIAL, { usdc: 5.77 });
    expect(s.usdc).toBe(20.28);
    expect(moverPractica(s, { usdc: 5.77 }).usdc).toBe(26.05);
  });

  it("resta lo enviado y no deja quedar en negativo", () => {
    expect(moverPractica(SALDO_PRACTICA_INICIAL, { usdc: -4.51 }).usdc).toBe(10);
    expect(() => moverPractica(SALDO_PRACTICA_INICIAL, { usdc: -20 })).toThrow();
  });

  it("cambia entre dólares y lumens", () => {
    const s = moverPractica(SALDO_PRACTICA_INICIAL, { usdc: -1, xlm: 9 });
    expect(s).toEqual({ usdc: 13.51, xlm: 12.5 });
  });
});

describe("comisión de la red", () => {
  it("muestra 100 stroops como 0,00001 lumens, no como 0", () => {
    expect(formatearLumens(100 / 1e7)).toBe("0,00001");
    expect(formatearLumens(2.5)).toBe("2,5");
  });
});
