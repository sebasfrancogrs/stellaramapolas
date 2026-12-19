import { describe, it, expect } from "vitest";
import { elegirPrecio } from "../lib/ruta";

const falla = (red: "Celo" | "Celo Sepolia") => ({ ok: false as const, red, motivo: "sin datos" });

describe("ruta", () => {
  it("usa el precio de Mento de la red de pruebas si la principal falla", () => {
    const r = elegirPrecio(20000, { principal: falla("Celo"), pruebas: { ok: true, red: "Celo Sepolia", usd: 5.7760198, copPorUsd: 3462.59 } }, 3445.69);
    expect(r).toEqual({ usdc: "5.77", copPorUsd: 3462.59, fuente: "mento" });
  });

  it("prefiere la red principal cuando responde", () => {
    const r = elegirPrecio(20000, { principal: { ok: true, red: "Celo", usd: 5.8, copPorUsd: 3448.28 }, pruebas: falla("Celo Sepolia") }, 3445.69);
    expect(r.fuente).toBe("mento");
    expect(r.usdc).toBe("5.80");
  });

  it("usa la TRM si Mento no responde en ninguna red", () => {
    const r = elegirPrecio(20000, { principal: falla("Celo"), pruebas: falla("Celo Sepolia") }, 3445.69);
    expect(r).toEqual({ usdc: "5.80", copPorUsd: 3445.69, fuente: "trm" });
  });
});
