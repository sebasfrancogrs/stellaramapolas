// Prueba de integración contra la red de pruebas de Stellar. Solo corre con TESTNET=1:
//   TESTNET=1 npx vitest run tests/cliente.testnet.test.ts
import { describe, it, expect } from "vitest";
import { Keypair, Operation, Asset, Horizon, TransactionBuilder, Networks, BASE_FEE } from "@stellar/stellar-sdk";
import { cotizarCambio, cambiarMoneda, enviarDesdeMiBilletera } from "../lib/stellar-cliente";
import { USDC_EMISOR } from "../lib/monedas";

const correr = process.env.TESTNET === "1" ? describe : describe.skip;
const horizon = new Horizon.Server("https://horizon-testnet.stellar.org");
const usdc = new Asset("USDC", USDC_EMISOR);

async function saldoUsdc(g: string) {
  const c = await horizon.loadAccount(g);
  return Number(c.balances.find((b) => "asset_code" in b && b.asset_code === "USDC")?.balance ?? 0);
}

correr("billetera creada en el celular (testnet)", () => {
  const yo = Keypair.random();
  const otra = Keypair.random();

  it("abre dos cuentas con Friendbot y activa USDC", async () => {
    for (const k of [yo, otra]) {
      await fetch(`https://friendbot.stellar.org?addr=${k.publicKey()}`);
      const cuenta = await horizon.loadAccount(k.publicKey());
      const tx = new TransactionBuilder(cuenta, { fee: BASE_FEE, networkPassphrase: Networks.TESTNET })
        .addOperation(Operation.changeTrust({ asset: usdc })).setTimeout(60).build();
      tx.sign(k);
      await horizon.submitTransaction(tx);
    }
    expect(await saldoUsdc(yo.publicKey())).toBe(0);
  }, 60_000);

  it("cotiza y cambia lumens a dólares digitales", async () => {
    const c = await cotizarCambio("XLM", "USDC", "50");
    expect(Number(c?.recibe)).toBeGreaterThan(0);
    const hash = await cambiarMoneda(yo.secret(), "XLM", "USDC", "50", c!.recibe);
    console.log("cambio:", hash);
    expect(await saldoUsdc(yo.publicKey())).toBeGreaterThan(0);
  }, 60_000);

  it("envía dólares digitales a otra persona", async () => {
    const hash = await enviarDesdeMiBilletera(yo.secret(), otra.publicKey(), "1");
    console.log("envío:", hash);
    expect(await saldoUsdc(otra.publicKey())).toBe(1);
  }, 60_000);
});
