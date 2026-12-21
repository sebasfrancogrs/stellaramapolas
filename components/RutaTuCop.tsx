import { formatearPesos } from "@/lib/pesos";
import type { Ruta } from "@/lib/ruta";

// Muestra los 3 pasos del camino TuCOP (Celo) → Stellar y qué tan real es cada uno.
export function RutaTuCop({ ruta, practica }: { ruta: Ruta; practica: boolean }) {
  const m = ruta.mento.principal.ok ? ruta.mento.principal : ruta.mento.pruebas;
  const deRedDePruebas = ruta.fuente === "mento" && !ruta.mento.principal.ok;
  return (
    <div className="tarjeta">
      <p className="chico">
        Precio usado: 1 dólar = {formatearPesos(ruta.copPorUsd)}{" "}
        {ruta.fuente === "mento" ? `(referencia de Mento en ${m.red})` : "(TRM oficial de hoy)"}.
        {deRedDePruebas
          ? " Es un precio de una red de pruebas: sirve para la demostración, no es un precio comercial garantizado."
          : " Es una referencia, no un precio garantizado: un servicio real puede darte otro."}
      </p>
      <ol style={{ paddingLeft: 24, margin: "8px 0 0" }}>
        <li>
          <strong>Tus pesos digitales (COPm) se cambian a dólares</strong> en la red Celo.
          <div className="chico">{ruta.fuente === "mento" ? "📈 Cotización consultada a Mento, el emisor de COPm. El cambio no se ejecuta en Celo." : "⚠️ Mento no respondió; se usa la TRM."}</div>
          {!ruta.mento.principal.ok && <div className="chico">En la red principal hoy: {ruta.mento.principal.motivo}.</div>}
        </li>
        <li>
          <strong>Mi Plata pasa los dólares de Celo a Stellar</strong> con su propia reserva.
          <div className="chico">🧪 Simulado: no hemos validado una ruta operativa entre Celo y Stellar compatible con los activos y montos de este prototipo.</div>
        </li>
        <li>
          <strong>Llegan a tu billetera en Stellar.</strong>
          <div className="chico">
            {practica
              ? "🎓 Simulado: en el modo práctica no se envía nada a Stellar. Solo cambia tu saldo de práctica."
              : "✅ Se ejecuta en la red de pruebas de Stellar (Testnet), sin plata real. Te damos el comprobante."}
          </div>
        </li>
      </ol>
    </div>
  );
}
