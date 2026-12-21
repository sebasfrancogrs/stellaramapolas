// Dónde vive la clave de la billetera creada en Mi Plata, y cuándo se puede usar para firmar.
// - Guardada: solo cifrada (ver boveda.ts). La contraseña nunca se guarda.
// - Desbloqueada: la clave queda en la memoria de la pestaña; se borra al bloquear, a los 5 minutos
//   sin usarla o al cerrar la app. Bloqueada, no se puede firmar nada.
// - Formato anterior (sin cifrar): se sigue pudiendo usar para no perder el acceso, hasta que la
//   persona la proteja. No se borra hasta comprobar que la versión cifrada se abre bien.
import { cifrar, descifrar, validarSobre, ErrorBoveda, type Sobre } from "./boveda";

export const CLAVE_ANTERIOR = "amapolas-billetera"; // formato viejo: { direccion, clave } sin cifrar
export const CLAVE_PROTEGIDA = "amapolas-billetera-protegida"; // Sobre cifrado
export const MINUTOS_BLOQUEO = 5;

export type Almacen = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export type EstadoLlavero =
  | { tipo: "ninguna" }
  | { tipo: "sin-proteger"; direccion: string }
  | { tipo: "protegida"; direccion: string; desbloqueada: boolean };

export class ErrorFirma extends Error {
  constructor(public codigo: "bloqueada" | "otra" | "sin-clave", mensaje: string) {
    super(mensaje);
  }
}

let abierta: { direccion: string; secreto: string } | null = null;
let temporizador: ReturnType<typeof setTimeout> | null = null;
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((f) => f());

/** Para que las pantallas se enteren cuando la billetera se bloquea o desbloquea. */
export function alCambiar(f: () => void) {
  oyentes.add(f);
  return () => { oyentes.delete(f); };
}

const almacen = (a?: Almacen): Almacen => a ?? localStorage;

/** La dirección pública que corresponde a una clave secreta (la calcula el SDK de Stellar). */
export async function direccionDe(secreto: string): Promise<string> {
  const { Keypair } = await import("@stellar/stellar-sdk");
  return Keypair.fromSecret(secreto).publicKey();
}

function leerAnterior(a: Almacen): { direccion: string; clave: string } | null {
  try {
    const t = a.getItem(CLAVE_ANTERIOR);
    return t ? (JSON.parse(t) as { direccion: string; clave: string }) : null;
  } catch {
    return null;
  }
}

export function leerSobre(a?: Almacen): Sobre | null {
  try {
    const t = almacen(a).getItem(CLAVE_PROTEGIDA);
    return t ? validarSobre(JSON.parse(t)) : null;
  } catch {
    return null;
  }
}

export function estadoLlavero(a?: Almacen): EstadoLlavero {
  const sobre = leerSobre(a);
  if (sobre) return { tipo: "protegida", direccion: sobre.direccion, desbloqueada: abierta?.direccion === sobre.direccion };
  const vieja = leerAnterior(almacen(a));
  if (vieja) return { tipo: "sin-proteger", direccion: vieja.direccion };
  return { tipo: "ninguna" };
}

function reiniciarTemporizador() {
  if (temporizador) clearTimeout(temporizador);
  temporizador = setTimeout(bloquear, MINUTOS_BLOQUEO * 60_000);
}

export function bloquear() {
  abierta = null;
  if (temporizador) clearTimeout(temporizador);
  temporizador = null;
  avisar();
}

function abrir(direccion: string, secreto: string) {
  abierta = { direccion, secreto };
  reiniciarTemporizador();
  avisar();
}

/** Comprueba la contraseña y deja la billetera lista para firmar. */
export async function desbloquear(contrasena: string, a?: Almacen) {
  const sobre = leerSobre(a);
  if (!sobre) throw new ErrorFirma("sin-clave", "En este celular no hay una billetera protegida.");
  const secreto = await descifrar(sobre, contrasena);
  if ((await direccionDe(secreto)) !== sobre.direccion)
    throw new ErrorBoveda("formato", "La clave guardada no corresponde a esta billetera.");
  abrir(sobre.direccion, secreto);
}

/**
 * Cifra, comprueba que se puede volver a abrir y recién entonces guarda.
 * Si ya hay otra billetera guardada, solo la reemplaza con `reemplazar: true`.
 */
export async function guardarProtegida(secreto: string, contrasena: string, opciones: { reemplazar?: boolean; a?: Almacen } = {}) {
  const a = almacen(opciones.a);
  const direccion = await direccionDe(secreto);
  const actual = estadoLlavero(a);
  if (actual.tipo !== "ninguna" && actual.direccion !== direccion && !opciones.reemplazar)
    throw new ErrorFirma("otra", "Ya hay otra billetera guardada en este celular.");
  const sobre = await cifrar(secreto, direccion, contrasena);
  if ((await descifrar(sobre, contrasena)) !== secreto) throw new ErrorBoveda("formato", "No pudimos comprobar la protección. No se cambió nada.");
  a.setItem(CLAVE_PROTEGIDA, JSON.stringify(sobre));
  // Se vuelve a leer lo guardado y se abre otra vez antes de quitar la versión sin cifrar.
  const releido = leerSobre(a);
  if (!releido || (await descifrar(releido, contrasena)) !== secreto) throw new ErrorBoveda("formato", "No pudimos comprobar la protección. Tu billetera anterior sigue igual.");
  a.removeItem(CLAVE_ANTERIOR);
  abrir(direccion, secreto);
  return sobre;
}

/** Protege una billetera guardada con el formato anterior (sin cifrar). */
export async function protegerAnterior(contrasena: string, a?: Almacen) {
  const vieja = leerAnterior(almacen(a));
  if (!vieja) throw new ErrorFirma("sin-clave", "No hay una billetera sin proteger.");
  if ((await direccionDe(vieja.clave)) !== vieja.direccion)
    throw new ErrorFirma("otra", "La clave guardada no corresponde a la billetera. No se cambió nada.");
  return guardarProtegida(vieja.clave, contrasena, { a });
}

/**
 * Entrega la clave para firmar SOLO si corresponde a la billetera elegida.
 * Bloqueada o de otra billetera: no entrega nada.
 */
export async function claveParaFirmar(direccionElegida: string, a?: Almacen): Promise<string> {
  const estado = estadoLlavero(a);
  if (estado.tipo === "ninguna") throw new ErrorFirma("sin-clave", "Mi Plata no tiene la clave de esta billetera.");
  if (estado.direccion !== direccionElegida)
    throw new ErrorFirma("otra", "La clave guardada es de otra billetera. Por seguridad no se usa.");
  let secreto: string;
  if (estado.tipo === "protegida") {
    if (!abierta || abierta.direccion !== direccionElegida) throw new ErrorFirma("bloqueada", "Tu billetera está bloqueada. Desbloquéala con tu contraseña.");
    secreto = abierta.secreto;
    reiniciarTemporizador();
  } else {
    secreto = leerAnterior(almacen(a))!.clave;
  }
  if ((await direccionDe(secreto)) !== direccionElegida) throw new ErrorFirma("otra", "La clave no corresponde a la billetera elegida. No se firmó nada.");
  return secreto;
}

/** Copia de seguridad: comprueba que la persona recuerda la contraseña y entrega el sobre cifrado como archivo. */
export async function crearCopia(contrasena: string, a?: Almacen): Promise<{ nombre: string; contenido: string }> {
  const sobre = leerSobre(a);
  if (!sobre) throw new ErrorFirma("sin-clave", "Primero protege tu billetera con una contraseña.");
  await descifrar(sobre, contrasena); // si la contraseña no abre, no se entrega una copia que luego no serviría
  return {
    nombre: `mi-plata-respaldo-PRUEBA-testnet-${sobre.direccion.slice(0, 6)}.json`,
    contenido: JSON.stringify(sobre, null, 2),
  };
}

/** Lee un archivo de respaldo y lo abre con la contraseña, todo en el celular. Comprueba la dirección. */
export async function abrirRespaldo(texto: string, contrasena: string): Promise<{ direccion: string; secreto: string }> {
  let json: unknown;
  try {
    json = JSON.parse(texto);
  } catch {
    throw new ErrorBoveda("formato", "Ese archivo no es una copia de seguridad de Mi Plata.");
  }
  const sobre = validarSobre(json);
  const secreto = await descifrar(sobre, contrasena);
  if ((await direccionDe(secreto)) !== sobre.direccion) throw new ErrorBoveda("formato", "La copia está dañada: la clave no corresponde a su dirección.");
  return { direccion: sobre.direccion, secreto };
}
