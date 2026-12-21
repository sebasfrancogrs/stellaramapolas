import { abrirCuenta } from "@/lib/stellar-server";

// Abre en testnet una billetera cuya clave se creó en el celular. La app paga la apertura.
// Solo recibe la dirección pública: la clave secreta nunca llega al servidor.
export async function POST(req: Request) {
  const { direccion } = (await req.json().catch(() => ({}))) as { direccion?: unknown };
  if (typeof direccion !== "string") return Response.json({ error: "Falta la dirección." }, { status: 400 });
  try {
    return Response.json({ hash: await abrirCuenta(direccion) });
  } catch (e) {
    console.error("abrirCuenta", e instanceof Error ? e.message : "error");
    return Response.json({ error: "No pudimos abrir tu billetera. Intenta de nuevo." }, { status: 502 });
  }
}
