// Envía USDC desde la cuenta de la app a una billetera de destino y muestra el comprobante.
// Uso: npm run send:usdc -- <direccion G...> <monto>
import { Keypair, Operation, Memo } from "@stellar/stellar-sdk";
import { submit, USDC, explorerUrl } from "../lib/stellar.mjs";

const destination = process.argv[2] ?? process.env.DEMO_DESTINATION_PUBLIC_KEY;
const amount = process.argv[3] ?? "1";
if (!destination) throw new Error("Falta la dirección de destino (G...)");
if (!process.env.APP_SECRET_KEY) throw new Error("Falta APP_SECRET_KEY en .env: corre antes npm run setup:app");

const app = Keypair.fromSecret(process.env.APP_SECRET_KEY);
const hash = await submit(
  app,
  [Operation.payment({ destination, asset: USDC, amount })],
  Memo.text("Stellar Amapolas"),
);
console.log(`Enviados ${amount} USDC a ${destination}`);
console.log("Comprobante:", explorerUrl(hash));
