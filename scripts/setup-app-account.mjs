// Prepara la cuenta de la app en testnet: la crea si no existe, le da XLM con Friendbot,
// abre la línea de confianza (trustline) a USDC y compra USDC con XLM en el exchange de testnet.
// La clave secreta se guarda solo en .env (ignorado por git) y nunca se imprime.
import { appendFileSync, chmodSync } from "node:fs";
import { Keypair, Operation, Asset } from "@stellar/stellar-sdk";
import { server, submit, USDC, explorerUrl } from "../lib/stellar.mjs";

const USDC_TARGET = process.argv[2] ?? "100";

let keypair;
if (process.env.APP_SECRET_KEY) {
  keypair = Keypair.fromSecret(process.env.APP_SECRET_KEY);
} else {
  keypair = Keypair.random();
  appendFileSync(".env", `APP_SECRET_KEY=${keypair.secret()}\n`);
  chmodSync(".env", 0o600);
  console.log("Cuenta nueva creada; clave secreta guardada en .env");
}
console.log("Cuenta de la app:", keypair.publicKey());

try {
  await server.getAccount(keypair.publicKey());
  console.log("La cuenta ya existe en testnet");
} catch {
  await server.requestAirdrop(keypair.publicKey());
  console.log("Friendbot le dio XLM");
}

const hashTrust = await submit(keypair, [Operation.changeTrust({ asset: USDC })]);
console.log("Trustline a USDC:", explorerUrl(hashTrust));

const hashBuy = await submit(keypair, [
  Operation.pathPaymentStrictReceive({
    sendAsset: Asset.native(),
    sendMax: "1000",
    destination: keypair.publicKey(),
    destAsset: USDC,
    destAmount: USDC_TARGET,
  }),
]);
console.log(`Compró ${USDC_TARGET} USDC con XLM:`, explorerUrl(hashBuy));
