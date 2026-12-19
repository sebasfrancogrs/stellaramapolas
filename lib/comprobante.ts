// Traduce un comprobante de la red Stellar a frases cortas en español.
import { acortarDireccion } from "./billeteras";

export const HORIZON = "https://horizon-testnet.stellar.org";

export type Movimiento = { texto: string; detalle?: string };
export type Datos = { fecha: string; costo: string; movimientos: Movimiento[] };

export const numero = (n: string) => Number(n).toLocaleString("es-CO", { maximumFractionDigits: 4 });
const moneda = (o: Record<string, string>, prefijo = "") =>
  o[`${prefijo}asset_type`] === "native" ? "lumens (XLM)" : `${o[`${prefijo}asset_code`] === "USDC" ? "dólares digitales (USDC)" : o[`${prefijo}asset_code`]}`;

/** Traduce cada operación de la red a una frase corta en español. */
export function describir(o: Record<string, string>): Movimiento | null {
  if (o.type === "payment") return { texto: `Pago de ${numero(o.amount)} ${moneda(o)}`, detalle: `A ${acortarDireccion(o.to)}` };
  if (o.type.startsWith("path_payment"))
    return { texto: `Cambio de ${numero(o.source_amount)} ${moneda(o, "source_")} por ${numero(o.amount)} ${moneda(o)}` };
  if (o.type === "create_account") return { texto: `Billetera creada con ${numero(o.starting_balance)} lumens (XLM)` };
  if (o.type === "change_trust") return { texto: "La billetera aceptó dólares digitales (USDC)" };
  return null;
}

