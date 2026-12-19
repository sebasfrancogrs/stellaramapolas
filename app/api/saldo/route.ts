import { consultarSaldo } from "@/lib/stellar-server";
import { esDireccionValida } from "@/lib/billeteras";

export async function GET(req: Request) {
  const direccion = new URL(req.url).searchParams.get("direccion")?.trim() ?? "";
  if (!esDireccionValida(direccion)) return Response.json({ error: "Dirección no válida" }, { status: 400 });
  try {
    return Response.json(await consultarSaldo(direccion));
  } catch (e) {
    console.error("consultarSaldo", e);
    return Response.json({ error: "No pudimos consultar el saldo" }, { status: 502 });
  }
}
