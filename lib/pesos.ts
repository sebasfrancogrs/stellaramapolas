// Conversión y formato de dinero. La interfaz siempre habla en pesos colombianos.

/** Tasa de respaldo si no se puede consultar la TRM oficial (COP por 1 USD). */
export const TRM_RESPALDO = 3450;

const formatoPesos = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

/** 20000 → "$ 20.000" */
export function formatearPesos(pesos: number): string {
  return formatoPesos.format(Math.round(pesos));
}

/** Pesos → USDC con 2 decimales, redondeando hacia abajo para nunca prometer de más. */
export function pesosAUsdc(pesos: number, trm: number): string {
  if (!Number.isFinite(pesos) || pesos <= 0) throw new Error("El monto debe ser mayor que cero");
  if (!Number.isFinite(trm) || trm <= 0) throw new Error("La tasa debe ser mayor que cero");
  const centavos = Math.floor((pesos / trm) * 100);
  return (centavos / 100).toFixed(2);
}

/** USDC → pesos (para mostrar saldos). */
export function usdcAPesos(usdc: string | number, trm: number): number {
  return Math.round(Number(usdc) * trm);
}

/** Lee un monto escrito por la persona ("20.000", "$20000", "20 000") y devuelve pesos enteros. */
export function leerMontoPesos(texto: string): number | null {
  const limpio = texto.replace(/[^\d]/g, "");
  if (!limpio) return null;
  const valor = Number(limpio);
  return valor > 0 ? valor : null;
}

export const MONTO_MINIMO = 2000;
export const MONTO_MAXIMO = 200000;

/** Como usdcAPesos, pero devuelve 0 si el saldo no es un número válido. */
export function usdcAAPesosSeguro(usdc: string | number, trm: number): number {
  const n = Number(usdc);
  return Number.isFinite(n) ? usdcAPesos(n, trm) : 0;
}
