// Operaciones que firma el celular con la clave guardada en él (billeteras creadas en la app).
// La clave nunca sale del celular. El SDK se carga solo cuando hace falta, para no pesar en celulares modestos.
// Antes de firmar se comprueba que la clave corresponde a la billetera elegida (ver llavero.ts).
import { minimoConMargen, USDC_EMISOR, type CodigoMoneda } from "./monedas";
import { claveParaFirmar, ErrorFirma } from "./llavero";

const HORIZON = "https://horizon-testnet.stellar.org";

async function sdk() {
  return import("@stellar/stellar-sdk");
}

async function activo(codigo: CodigoMoneda) {
  const { Asset } = await sdk();
  return codigo === "XLM" ? Asset.native() : new Asset("USDC", USDC_EMISOR);
}

/** Firma con la clave de `direccion`. Si está bloqueada o es de otra billetera, no firma. */
async function firmarYEnviar(direccion: string, ops: unknown[], memo?: string): Promise<string> {
  const { Horizon, Keypair, TransactionBuilder, Networks, BASE_FEE, Memo, xdr } = await sdk();
  const server = new Horizon.Server(HORIZON);
  const yo = Keypair.fromSecret(await claveParaFirmar(direccion));
  if (yo.publicKey() !== direccion) throw new ErrorFirma("otra", "La clave no corresponde a la billetera elegida. No se firmó nada.");
  const cuenta = await server.loadAccount(yo.publicKey());
  const b = new TransactionBuilder(cuenta, { fee: BASE_FEE, networkPassphrase: Networks.TESTNET });
  ops.forEach((op) => b.addOperation(op as InstanceType<typeof xdr.Operation>));
  if (memo) b.addMemo(Memo.text(memo));
  const tx = b.setTimeout(60).build();
  tx.sign(yo);
  const res = await server.submitTransaction(tx);
  return res.hash;
}

/** Envía dólares digitales desde mi billetera a otra persona. */
export async function enviarDesdeMiBilletera(direccion: string, destino: string, usdc: string): Promise<string> {
  const { Operation } = await sdk();
  return firmarYEnviar(direccion, [Operation.payment({ destination: destino, asset: await activo("USDC"), amount: usdc })], "Mi Plata");
}

/** Cuánto recibiría al cambiar `monto` de una moneda a otra, según el mercado de testnet. */
export async function cotizarCambio(de: CodigoMoneda, a: CodigoMoneda, monto: string) {
  const { Horizon } = await sdk();
  const server = new Horizon.Server(HORIZON);
  const caminos = await server.strictSendPaths(await activo(de), monto, [await activo(a)]).call();
  const mejor = caminos.records[0];
  if (!mejor || Number(mejor.destination_amount) <= 0) return null;
  return { recibe: mejor.destination_amount, camino: mejor.path };
}

/** Cambia de una moneda a otra dentro de mi billetera (pago a mí misma por el mercado de Stellar). */
export async function cambiarMoneda(direccion: string, de: CodigoMoneda, a: CodigoMoneda, monto: string, cotizado: string) {
  const { Operation, Asset } = await sdk();
  const cotizacion = await cotizarCambio(de, a, monto);
  const camino = (cotizacion?.camino ?? []).map((p) =>
    p.asset_type === "native" ? Asset.native() : new Asset(p.asset_code, p.asset_issuer),
  );
  return firmarYEnviar(direccion, [
    Operation.pathPaymentStrictSend({
      sendAsset: await activo(de),
      sendAmount: monto,
      destination: direccion,
      destAsset: await activo(a),
      destMin: minimoConMargen(cotizado),
      path: camino,
    }),
  ]);
}

/**
 * Crea la clave de una billetera nueva AQUÍ, en el celular (el servidor nunca la ve).
 * Se devuelve para cifrarla de inmediato; no se guarda en texto plano.
 */
export async function nuevaClave(): Promise<{ direccion: string; secreto: string }> {
  const { Keypair } = await sdk();
  const kp = Keypair.random();
  return { direccion: kp.publicKey(), secreto: kp.secret() };
}

/** Después de que la app abre la cuenta, la billetera nueva acepta dólares digitales (USDC). La firma el celular. */
export async function aceptarUsdc(direccion: string): Promise<string> {
  const { Operation } = await sdk();
  return firmarYEnviar(direccion, [Operation.changeTrust({ asset: await activo("USDC") })]);
}
