import { Guia } from "./Guia";
import { formatearPesos } from "@/lib/pesos";
import { explorador, type Resultado } from "@/lib/recorrido";

export function PantallaListo({ r, alSeguir }: { r: Resultado; alSeguir: () => void }) {
  return (
    <>
      <p style={{ fontSize: 64, textAlign: "center", margin: 0 }} aria-hidden>🎉</p>
      <h1 style={{ textAlign: "center" }}>¡Listo!</h1>
      <div className="tarjeta" style={{ textAlign: "center" }}>
        <p>Ya tienes en tu billetera</p>
        <p className="monto-grande">{formatearPesos(r.pesos)}</p>
        <p className="chico">Equivale a {r.usdc} dólares digitales (USDC), con el dólar a {formatearPesos(r.trm)}{r.fuenteTasa === "mento" ? " (precio real de Mento)" : r.fuenteTasa === "oficial" || r.fuenteTasa === "trm" ? " (TRM oficial de hoy)" : " (tasa aproximada)"}.</p>
        <p><span className="insignia">🏅 Primer envío</span></p>
      </div>
      {r.practica ? (
        <p className="nota">Esto fue una práctica: no se movió plata de verdad.</p>
      ) : (
        <a className="boton secundario" href={explorador(r.hash)} target="_blank" rel="noreferrer">Ver el comprobante</a>
      )}
      <Guia><p>¡Lo hiciste muy bien! En tu billetera puedes ver tu saldo, enviar, cambiar o sacar en efectivo.</p></Guia>
      <button className="boton" onClick={alSeguir}>Ir a mi billetera</button>
    </>
  );
}
