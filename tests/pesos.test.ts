import { describe, it, expect } from "vitest";
import { formatearPesos, pesosAUsdc, usdcAPesos, leerMontoPesos } from "../lib/pesos";

describe("pesos", () => {
  it("formatea pesos colombianos sin decimales", () => {
    expect(formatearPesos(20000).replace(/\s/g, " ")).toBe("$ 20.000");
  });

  it("convierte pesos a USDC redondeando hacia abajo", () => {
    expect(pesosAUsdc(20000, 3445.69)).toBe("5.80");
    expect(pesosAUsdc(3445.69, 3445.69)).toBe("1.00");
  });

  it("rechaza montos o tasas inválidas", () => {
    expect(() => pesosAUsdc(0, 3445)).toThrow();
    expect(() => pesosAUsdc(1000, 0)).toThrow();
  });

  it("convierte USDC a pesos", () => {
    expect(usdcAPesos("5", 3445.69)).toBe(17228);
  });

  it("lee montos escritos de varias formas", () => {
    expect(leerMontoPesos("20.000")).toBe(20000);
    expect(leerMontoPesos("$ 20000")).toBe(20000);
    expect(leerMontoPesos("abc")).toBeNull();
    expect(leerMontoPesos("0")).toBeNull();
  });
});
