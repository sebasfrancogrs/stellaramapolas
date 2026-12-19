// La ruta completa de TuCOP a Stellar, y cuántos dólares recibe la persona.
import { cotizarCOPm, type CotizacionMento } from "./mento";
import { obtenerTrm } from "./trm";
import { pesosAUsdc } from "./pesos";

export type Ruta = {
  pesos: number;
  usdc: string;
  copPorUsd: number;
  fuente: "mento" | "trm";
  mento: { principal: CotizacionMento; pruebas: CotizacionMento };
};

/** Precio para la persona: el de Mento si responde (en cualquiera de las dos redes); si no, la TRM oficial. */
export function elegirPrecio(
  pesos: number,
  mento: { principal: CotizacionMento; pruebas: CotizacionMento },
  trm: number,
): Pick<Ruta, "usdc" | "copPorUsd" | "fuente"> {
  const cot = mento.principal.ok ? mento.principal : mento.pruebas.ok ? mento.pruebas : null;
  if (cot && cot.ok) return { usdc: (Math.floor(cot.usd * 100) / 100).toFixed(2), copPorUsd: cot.copPorUsd, fuente: "mento" };
  return { usdc: pesosAUsdc(pesos, trm), copPorUsd: trm, fuente: "trm" };
}

export async function calcularRuta(pesos: number): Promise<Ruta> {
  const [mento, tasa] = await Promise.all([cotizarCOPm(pesos), obtenerTrm()]);
  return { pesos, mento, ...elegirPrecio(pesos, mento, tasa.trm) };
}
