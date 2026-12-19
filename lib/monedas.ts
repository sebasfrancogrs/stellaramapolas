// Monedas que la persona puede tener en su billetera, con nombres sin jerga.
export type CodigoMoneda = "USDC" | "XLM";

export type Moneda = { codigo: CodigoMoneda; nombre: string; explicacion: string; emisor?: string };

export const USDC_EMISOR = "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5";

export const MONEDAS: Record<CodigoMoneda, Moneda> = {
  USDC: {
    codigo: "USDC",
    nombre: "Dólares digitales",
    explicacion: "Valen lo mismo que un dólar. Es la forma más estable de guardar tu plata.",
    emisor: USDC_EMISOR,
  },
  XLM: {
    codigo: "XLM",
    nombre: "Lumens",
    explicacion: "La moneda propia de la red Stellar. Su precio sube y baja mucho más que el dólar.",
  },
};

/** Cuánto XLM se deja siempre en la cuenta para que siga activa (reserva mínima de Stellar + margen). */
export const XLM_RESERVADO = 3;

/** Máximo que se puede cambiar de una moneda, dejando la reserva si es XLM. */
export function maximoCambiable(codigo: CodigoMoneda, saldo: number): number {
  const libre = codigo === "XLM" ? saldo - XLM_RESERVADO : saldo;
  return Math.max(0, Math.floor(libre * 100) / 100);
}

/** Mínimo aceptable al cambiar: protege de que el precio se mueva más de un 2 % mientras se confirma. */
export function minimoConMargen(cotizado: string, margen = 0.02): string {
  const valor = Number(cotizado) * (1 - margen);
  return (Math.floor(valor * 1e7) / 1e7).toFixed(7);
}

/** Construye el enlace de cobro SEP-7 (web+stellar:pay) para pedir plata con un QR. */
export function enlaceCobro(direccion: string, usdc?: string): string {
  const p = new URLSearchParams({ destination: direccion, asset_code: "USDC", asset_issuer: USDC_EMISOR });
  if (usdc) p.set("amount", usdc);
  return `web+stellar:pay?${p.toString()}`;
}

/** Mensaje para compartir el código: va solo en su línea para copiarlo y pegarlo fácil. */
export function textoParaCompartir(direccion: string): string {
  return `Para enviarme plata por Stellar usa este código:\n${direccion}`;
}
