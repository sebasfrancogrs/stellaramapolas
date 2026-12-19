// Operaciones de Stellar que solo corren en el servidor (usan la clave de la app). Solo testnet.
import "server-only";
import { Keypair, Operation, Memo, TransactionBuilder, Networks, BASE_FEE, rpc, Asset } from "@stellar/stellar-sdk";

const RPC_URL = process.env.STELLAR_RPC_URL ?? "https://soroban-testnet.stellar.org";
const HORIZON_URL = process.env.STELLAR_HORIZON_URL ?? "https://horizon-testnet.stellar.org";
const USDC = new Asset(
  process.env.USDC_CODE ?? "USDC",
  process.env.USDC_ISSUER ?? "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5",
);
const server = new rpc.Server(RPC_URL);

function cuentaApp(): Keypair {
  const secreto = process.env.APP_SECRET_KEY;
  if (!secreto) throw new Error("Falta APP_SECRET_KEY en el servidor");
  return Keypair.fromSecret(secreto);
}

async function firmarYEnviar(ops: ReturnType<typeof Operation.payment>[], firmantes: Keypair[], memo?: Memo) {
  const app = cuentaApp();
  const cuenta = await server.getAccount(app.publicKey());
  const builder = new TransactionBuilder(cuenta, { fee: BASE_FEE, networkPassphrase: Networks.TESTNET });
  ops.forEach((op) => builder.addOperation(op));
  if (memo) builder.addMemo(memo);
  const tx = builder.setTimeout(60).build();
  tx.sign(app, ...firmantes);
  const enviado = await server.sendTransaction(tx);
  if (enviado.status === "ERROR") throw new Error("La red rechazó la transacción");
  const final = await server.pollTransaction(enviado.hash);
  if (final.status !== "SUCCESS") throw new Error(`La transacción terminó en ${final.status}`);
  return enviado.hash;
}

export type Saldo = { existe: boolean; aceptaUsdc: boolean; usdc: string; xlm: string };

/** Lee si la cuenta existe, si acepta USDC y cuánto tiene. */
export async function consultarSaldo(direccion: string): Promise<Saldo> {
  const res = await fetch(`${HORIZON_URL}/accounts/${direccion}`, { cache: "no-store" });
  if (res.status === 404) return { existe: false, aceptaUsdc: false, usdc: "0", xlm: "0" };
  if (!res.ok) throw new Error(`Horizon respondió ${res.status}`);
  const datos = (await res.json()) as { balances: { asset_type: string; asset_code?: string; asset_issuer?: string; balance: string }[] };
  const linea = datos.balances.find((b) => b.asset_code === USDC.getCode() && b.asset_issuer === USDC.getIssuer());
  const xlm = datos.balances.find((b) => b.asset_type === "native")?.balance ?? "0";
  return { existe: true, aceptaUsdc: Boolean(linea), usdc: linea?.balance ?? "0", xlm };
}

/**
 * Crea una billetera nueva: la app paga la apertura (XLM mínimo) y en la misma transacción
 * la nueva cuenta acepta USDC. Devuelve la dirección y la clave para guardarla en el celular.
 */
export async function crearBilletera(): Promise<{ direccion: string; clave: string; hash: string }> {
  const nueva = Keypair.random();
  const hash = await firmarYEnviar(
    [
      Operation.createAccount({ destination: nueva.publicKey(), startingBalance: "3.5" }),
      Operation.changeTrust({ asset: USDC, source: nueva.publicKey() }),
    ],
    [nueva],
  );
  return { direccion: nueva.publicKey(), clave: nueva.secret(), hash };
}

/** Envía USDC desde la app a la dirección indicada. La app paga la comisión. */
export async function enviarUsdc(destino: string, usdc: string): Promise<string> {
  return firmarYEnviar(
    [Operation.payment({ destination: destino, asset: USDC, amount: usdc })],
    [],
    Memo.text("Stellar Amapolas"),
  );
}
