import { describe, it, expect } from "vitest";
import { SALIDAS } from "../lib/salidas";

describe("¿Cómo necesitas tu plata?", () => {
  it("ofrece efectivo, banco o Bre-B, y otra billetera", () => {
    expect(SALIDAS.map((s) => s.id)).toEqual(["efectivo", "banco", "billetera"]);
  });

  it("toda opción externa dice en qué app se continúa y cita su fuente con fecha", () => {
    for (const s of SALIDAS)
      for (const o of s.opciones) {
        if (o.continuasEn) expect(o.fuentes.length).toBeGreaterThan(0);
        for (const f of o.fuentes) {
          expect(f.url).toMatch(/^https:\/\//);
          expect(f.consultada).toBe("2026-12-20");
        }
      }
  });

  it("no promete gratis ni garantiza operaciones", () => {
    const texto = JSON.stringify(SALIDAS).toLowerCase();
    expect(texto).not.toMatch(/garantiza|sin comisi[oó]n|gratis/);
  });

  it("avisa el mínimo documentado de Decaf para retirar a banco", () => {
    const banco = SALIDAS.find((s) => s.id === "banco")!;
    expect(JSON.stringify(banco)).toContain("10 USDC");
  });
});
