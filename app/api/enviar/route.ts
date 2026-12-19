import { enviarUsdc, consultarSaldo } from "@/lib/stellar-server";
import { esDireccionValida } from "@/lib/billeteras";
import { MONTO_MINIMO, MONTO_MAXIMO } from "@/lib/pesos";
import { calcularRuta } from "@/lib/ruta";

// Lleva los pesos de la persona a su billetera en Stellar.
// Precio real de Mento (Celo) para COPm → dólar; el puente lo hace la app con su reserva; el pago en Stellar es real en testnet.
export async function POST(req: Request) {
  const cuerpo = (await req.json().catch(() => ({}))) as { destino?: string; pesos?: number };
  const destino = cuerpo.destino?.trim() ?? "";
  const pesos = Number(cuerpo.pesos);

  if (!esDireccionValida(destino)) return Response.json({ error: "La dirección de la billetera no es válida." }, { status: 400 });
  if (!(pesos >= MONTO_MINIMO && pesos <= MONTO_MAXIMO))
    return Response.json({ error: "El monto debe estar entre $2.000 y $200.000." }, { status: 400 });

  try {
    const saldo = await consultarSaldo(destino);
    if (!saldo.existe) return Response.json({ error: "Esa billetera todavía no está activa." }, { status: 409 });
    if (!saldo.aceptaUsdc)
      return Response.json({ error: "Tu billetera todavía no acepta dólares digitales (USDC). Actívalos y vuelve a intentar." }, { status: 409 });

    const ruta = await calcularRuta(pesos);
    const hash = await enviarUsdc(destino, ruta.usdc);
    return Response.json({ hash, usdc: ruta.usdc, pesos, trm: ruta.copPorUsd, fuenteTasa: ruta.fuente, mento: ruta.mento });
  } catch (e) {
    console.error("enviar", e);
    return Response.json({ error: "No pudimos confirmar el envío. Revisa tu saldo antes de intentar de nuevo." }, { status: 502 });
  }
}
