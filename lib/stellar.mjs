// Utilidades de Stellar compartidas por los scripts. Solo testnet.
import { rpc, Asset, Networks, TransactionBuilder, BASE_FEE } from "@stellar/stellar-sdk";

export const RPC_URL = process.env.STELLAR_RPC_URL ?? "https://soroban-testnet.stellar.org";
export const NETWORK_PASSPHRASE = Networks.TESTNET;
export const USDC = new Asset(
  process.env.USDC_CODE ?? "USDC",
  process.env.USDC_ISSUER ?? "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5",
);

export const server = new rpc.Server(RPC_URL);

/** Firma y envía una transacción con las operaciones dadas; devuelve el hash cuando se confirma. */
export async function submit(keypair, operations, memo) {
  const account = await server.getAccount(keypair.publicKey());
  const builder = new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase: NETWORK_PASSPHRASE });
  for (const op of operations) builder.addOperation(op);
  if (memo) builder.addMemo(memo);
  const tx = builder.setTimeout(60).build();
  tx.sign(keypair);
  const sent = await server.sendTransaction(tx);
  if (sent.status === "ERROR") {
    throw new Error(`Transacción rechazada: ${JSON.stringify(sent.errorResult ?? sent)}`);
  }
  const final = await server.pollTransaction(sent.hash);
  if (final.status !== "SUCCESS") throw new Error(`Transacción ${sent.hash} terminó en ${final.status}`);
  return sent.hash;
}

export const explorerUrl = (hash) => `https://stellar.expert/explorer/testnet/tx/${hash}`;
