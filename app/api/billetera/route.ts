import { crearBilletera } from "@/lib/stellar-server";

// Crea una billetera nueva en testnet. La app paga la apertura.
export async function POST() {
  try {
    return Response.json(await crearBilletera());
  } catch (e) {
    console.error("crearBilletera", e);
    return Response.json({ error: "No pudimos crear tu billetera. Intenta de nuevo." }, { status: 502 });
  }
}
