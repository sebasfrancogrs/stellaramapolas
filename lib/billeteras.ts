// Billeteras de Stellar que la persona puede elegir, y validación de direcciones.
import { StrKey } from "@stellar/stellar-sdk";

export type Billetera = { id: string; nombre: string; descripcion: string; enlace: string };

export const BILLETERAS: Billetera[] = [
  {
    id: "varial",
    nombre: "Varial",
    descripcion: "La billetera oficial de Stellar. Funciona en el navegador.",
    enlace: "https://www.varialwallet.com",
  },
  {
    id: "meru",
    nombre: "Meru",
    descripcion: "App para el celular. Permite retirar a tu cuenta bancaria.",
    enlace: "https://getmeru.com",
  },
  {
    id: "decaf",
    nombre: "Decaf",
    descripcion: "App para el celular. Permite retirar a tu cuenta bancaria.",
    enlace: "https://decaf.so",
  },
];

/** Una dirección de Stellar válida empieza con G y tiene 56 caracteres. */
export function esDireccionValida(texto: string): boolean {
  return StrKey.isValidEd25519PublicKey(texto.trim());
}

/** GCKQ4L…4BG6: versión corta para mostrar en pantalla. */
export function acortarDireccion(direccion: string): string {
  return `${direccion.slice(0, 6)}…${direccion.slice(-4)}`;
}
