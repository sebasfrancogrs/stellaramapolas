import { calcularRuta } from "@/lib/ruta";
import { leerMontoPesos, MONTO_MINIMO, MONTO_MAXIMO } from "@/lib/pesos";

// Cotiza la ruta TuCOP (Celo) → Stellar para un monto en pesos.
export async function GET(req: Request) {
  const pesos = leerMontoPesos(new URL(req.url).searchParams.get("pesos") ?? "");
  if (!pesos || pesos < MONTO_MINIMO || pesos > MONTO_MAXIMO)
    return Response.json({ error: "Monto fuera de rango" }, { status: 400 });
  return Response.json(await calcularRuta(pesos));
}
