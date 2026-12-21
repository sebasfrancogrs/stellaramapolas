// Coherencia de montos: lo que se cotiza, lo que se confirma, lo que se envía y el saldo de práctica.

/** Dos cotizaciones en dólares digitales son la misma si coinciden al centavo. */
export function igualCotizacion(esperado: string, nuevo: string): boolean {
  return Number(esperado).toFixed(2) === Number(nuevo).toFixed(2);
}

/** Lee el monto que la persona aceptó en pantalla. El servidor solo lo usa para comparar, nunca para enviar. */
export function leerUsdcEsperado(valor: unknown): string | null {
  const texto = typeof valor === "number" ? String(valor) : typeof valor === "string" ? valor.trim() : "";
  if (!/^\d+(\.\d{1,2})?$/.test(texto)) return null;
  const n = Number(texto);
  return n > 0 ? n.toFixed(2) : null;
}

export type SaldoPractica = { usdc: number; xlm: number };
export const SALDO_PRACTICA_INICIAL: SaldoPractica = { usdc: 14.51, xlm: 3.5 };

/** Aplica un movimiento de práctica (positivo entra, negativo sale). No permite saldos negativos. */
export function moverPractica(s: SaldoPractica, cambio: Partial<SaldoPractica>): SaldoPractica {
  const usdc = Math.round((s.usdc + (cambio.usdc ?? 0)) * 100) / 100;
  const xlm = Math.round((s.xlm + (cambio.xlm ?? 0)) * 1e7) / 1e7;
  if (usdc < 0 || xlm < 0) throw new Error("No alcanza el saldo de práctica");
  return { usdc, xlm };
}

/** Lumens con hasta 7 decimales (la unidad mínima de Stellar), para que 0,00001 no se vea como 0. */
export function formatearLumens(n: number): string {
  return n.toLocaleString("es-CO", { maximumFractionDigits: 7 });
}
