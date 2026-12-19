// Tasa Representativa del Mercado (TRM) oficial de Colombia, desde datos.gov.co.
import { TRM_RESPALDO } from "./pesos";

const URL_TRM =
  "https://www.datos.gov.co/resource/32sa-8pi3.json?$order=vigenciadesde%20DESC&$limit=1";

export type Tasa = { trm: number; fuente: "oficial" | "respaldo"; vigente: string | null };

/** Devuelve la TRM vigente; si la consulta falla, usa la tasa de respaldo y lo dice. */
export async function obtenerTrm(): Promise<Tasa> {
  try {
    const res = await fetch(URL_TRM, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const [fila] = (await res.json()) as { valor: string; vigenciadesde: string }[];
    const trm = Number(fila?.valor);
    if (!Number.isFinite(trm) || trm <= 0) throw new Error("TRM inválida");
    return { trm, fuente: "oficial", vigente: fila.vigenciadesde.slice(0, 10) };
  } catch {
    return { trm: TRM_RESPALDO, fuente: "respaldo", vigente: null };
  }
}
