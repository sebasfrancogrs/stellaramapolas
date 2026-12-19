import { describe, it, expect } from "vitest";
import { describir } from "../lib/comprobante";

// Formas tomadas de operaciones reales de Horizon testnet (2026-12-19).
const DESTINO = "GARYXTEZVOAQ7ALRF44ZQBYIBOZ3QFUPSZEH3TJHKETVWFI3WQF7CGUM";

describe("comprobante en español", () => {
  it("describe un pago en dólares digitales con destino acortado", () => {
    const m = describir({ type: "payment", asset_type: "credit_alphanum4", asset_code: "USDC", to: DESTINO, amount: "2.9000000" });
    expect(m?.texto).toBe("Pago de 2,9 dólares digitales (USDC)");
    expect(m?.detalle).toMatch(/^A GARY/);
  });

  it("describe un cambio de USDC a lumens", () => {
    const m = describir({ type: "path_payment_strict_send", source_asset_type: "credit_alphanum4", source_asset_code: "USDC", source_amount: "1.0000000", asset_type: "native", amount: "9.1234567" });
    expect(m?.texto).toBe("Cambio de 1 dólares digitales (USDC) por 9,1235 lumens (XLM)");
  });

  it("describe la creación de la billetera y la aceptación de USDC", () => {
    expect(describir({ type: "create_account", starting_balance: "2.5000000" })?.texto).toBe("Billetera creada con 2,5 lumens (XLM)");
    expect(describir({ type: "change_trust", asset_code: "USDC" })?.texto).toMatch(/aceptó dólares digitales/);
  });

  it("omite operaciones que no sabe explicar", () => {
    expect(describir({ type: "manage_data" })).toBeNull();
  });
});
