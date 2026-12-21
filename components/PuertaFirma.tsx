"use client";
import { Guia } from "./Guia";
import { SinClave } from "./SinClave";
import { Desbloquear } from "./Contrasena";
import { usarLlavero } from "./usarLlavero";
import type { Destino } from "@/lib/recorrido";

type Props = { destino: Destino; practica: boolean; accion: string; pasos: string[]; alSeguridad: () => void; children: React.ReactNode };

/**
 * Solo deja firmar si la clave guardada en este celular es de la billetera elegida y está desbloqueada.
 * Billetera de otra app: explica cómo hacerlo allá. Bloqueada: pide la contraseña sin perder lo escrito.
 */
export function PuertaFirma({ destino, practica, accion, pasos, alSeguridad, children }: Props) {
  const [estado] = usarLlavero();
  if (practica) return <>{children}</>;
  if (!estado) return null;
  const esMia = estado.tipo !== "ninguna" && estado.direccion === destino.direccion;
  if (!esMia) return <SinClave accion={accion} pasos={pasos} />;
  const bloqueada = estado.tipo === "protegida" && !estado.desbloqueada;
  return (
    <>
      {estado.tipo === "sin-proteger" && (
        <Guia>
          <p>⚠️ Tu billetera <strong>todavía no está protegida</strong> con contraseña. Funciona, pero si alguien toma tu celular podría usarla.</p>
          <button className="boton secundario" onClick={alSeguridad}>🔒 Protegerla ahora</button>
        </Guia>
      )}
      {bloqueada && <Desbloquear />}
      <div hidden={bloqueada}>{children}</div>
    </>
  );
}
