// Cotización real del primer tramo: COPm → dólar (USDm) en el protocolo Mento, que emite COPm en Celo.
// Solo lectura: no firma ni mueve nada. Direcciones de https://docs.mento.org/mento-v3/build/deployments/addresses.md
import { createPublicClient, http, parseAbi, parseUnits, formatUnits, type Address, type Hex } from "viem";
import { celo, celoSepolia } from "viem/chains";

type Red = {
  nombre: "Celo" | "Celo Sepolia";
  chain: typeof celo | typeof celoSepolia;
  rpc: string;
  copm: Address;
  usdm: Address;
  broker: Address;
  poolManager: Address;
};

export const REDES: Red[] = [
  {
    nombre: "Celo",
    chain: celo,
    rpc: "https://forno.celo.org",
    copm: "0x8a567e2ae79ca692bd748ab832081c45de4041ea",
    usdm: "0x765DE816845861e75A25fCA122bb6898B8B1282a",
    broker: "0x777A8255cA72412f0d706dc03C9D1987306B4CaD",
    poolManager: "0x22d9db95E6Ae61c104A7B6F6C78D7993B94ec901",
  },
  {
    nombre: "Celo Sepolia",
    chain: celoSepolia,
    rpc: "https://forno.celo-sepolia.celo-testnet.org",
    copm: "0x5F8d55c3627d2dc0a2B4afa798f877242F382F67",
    usdm: "0xdE9e4C3ce781b4bA68120d6261cbad65ce0aB00b",
    broker: "0xB9Ae2065142EB79b6c5EB1E8778F883fad6B07Ba",
    poolManager: "0xeCB3C656C131fCd9bB8D1d80898716bD684feb78",
  },
];

const abiPoolManager = parseAbi(["function getExchanges() view returns ((bytes32 exchangeId, address[] assets)[])"]);
const abiBroker = parseAbi(["function getAmountOut(address,bytes32,address,address,uint256) view returns (uint256)"]);

export type CotizacionMento =
  | { ok: true; red: Red["nombre"]; usd: number; copPorUsd: number }
  | { ok: false; red: Red["nombre"]; motivo: string };

/** COP por dólar implícito en una cotización. */
export function tasaImplicita(pesos: number, usd: number): number {
  if (!(usd > 0)) throw new Error("La cotización debe ser mayor que cero");
  return Math.round((pesos / usd) * 100) / 100;
}

/** Cuántos USDm da Mento por `pesos` COPm en la red indicada. */
export async function cotizarEnMento(red: Red, pesos: number): Promise<CotizacionMento> {
  const cliente = createPublicClient({
    chain: red.chain,
    transport: http(red.rpc, { timeout: 8000, fetchOptions: { headers: { "User-Agent": "stellar-amapolas" } } }),
  });
  try {
    const pares = await cliente.readContract({ address: red.poolManager, abi: abiPoolManager, functionName: "getExchanges" });
    const par = pares.find((p) => {
      const activos = p.assets.map((a) => a.toLowerCase());
      return activos.includes(red.copm.toLowerCase()) && activos.includes(red.usdm.toLowerCase());
    });
    if (!par) return { ok: false, red: red.nombre, motivo: "No hay par COPm/USDm" };
    const salida = await cliente.readContract({
      address: red.broker,
      abi: abiBroker,
      functionName: "getAmountOut",
      args: [red.poolManager, par.exchangeId as Hex, red.copm, red.usdm, parseUnits(String(pesos), 18)],
    });
    const usd = Number(formatUnits(salida, 18));
    return { ok: true, red: red.nombre, usd, copPorUsd: tasaImplicita(pesos, usd) };
  } catch (e) {
    const motivo = (e as { shortMessage?: string }).shortMessage ?? "Sin respuesta";
    return { ok: false, red: red.nombre, motivo: motivo.includes("no valid median") ? "El oráculo de precios no tiene datos frescos" : motivo };
  }
}

/** Consulta las dos redes a la vez. */
export async function cotizarCOPm(pesos: number) {
  const [principal, pruebas] = await Promise.all(REDES.map((r) => cotizarEnMento(r, pesos)));
  return { principal, pruebas };
}
