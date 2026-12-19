import { obtenerTrm } from "@/lib/trm";

export async function GET() {
  return Response.json(await obtenerTrm());
}
