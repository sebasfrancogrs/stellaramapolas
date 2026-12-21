// Protección de la clave secreta con una contraseña, usando solo Web Crypto (API estándar del navegador).
// Sin criptografía propia: PBKDF2-HMAC-SHA256 (600 000 iteraciones, valor de OWASP) deriva una llave
// AES-GCM de 256 bits (cifrado autenticado). Todo ocurre en el celular: ni la contraseña ni la clave
// van al servidor. Es una prueba de concepto: no reemplaza una auditoría de seguridad.

export const FORMATO = "mi-plata-respaldo";
export const VERSION = 1;
export const ITERACIONES = 600_000;
const ITERACIONES_MAXIMAS = 5_000_000;
export const LARGO_MINIMO = 12;

export type Sobre = {
  formato: typeof FORMATO;
  version: typeof VERSION;
  aviso: string;
  red: "testnet";
  direccion: string;
  creado: string;
  kdf: { nombre: "PBKDF2"; hash: "SHA-256"; iteraciones: number; sal: string };
  cifrado: { nombre: "AES-GCM"; iv: string; datos: string };
};

export class ErrorBoveda extends Error {
  constructor(public codigo: "contrasena" | "formato", mensaje: string) {
    super(mensaje);
  }
}

const aB64 = (b: Uint8Array) => btoa(String.fromCharCode(...b));
const deB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const texto = new TextEncoder();

/** Qué le falta a una contraseña para protegerla bien. Devuelve null si sirve. */
export function problemaContrasena(c: string): string | null {
  if (c.length < LARGO_MINIMO) return `Usa al menos ${LARGO_MINIMO} letras, números o espacios. Una frase sirve: «mi mata de café florece».`;
  if (new Set(c).size < 5) return "Tiene muy pocas letras distintas. Usa una frase que solo tú conozcas.";
  if (/^(\d)\1+$|^1234|^abcd|contrasena|contraseña|password/i.test(c)) return "Esa contraseña es muy fácil de adivinar.";
  return null;
}

/** Datos que se atan al cifrado: si alguien cambia la dirección o la red del archivo, no se puede abrir. */
const datosAtados = (s: Pick<Sobre, "formato" | "version" | "red" | "direccion">) =>
  texto.encode(`${s.formato}|${s.version}|${s.red}|${s.direccion}`);

async function llave(contrasena: string, sal: Uint8Array, iteraciones: number) {
  const base = await crypto.subtle.importKey("raw", texto.encode(contrasena), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt: sal as BufferSource, iterations: iteraciones },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

/** Cifra la clave secreta de una billetera de testnet con la contraseña. */
export async function cifrar(secreto: string, direccion: string, contrasena: string, iteraciones = ITERACIONES): Promise<Sobre> {
  const problema = problemaContrasena(contrasena);
  if (problema) throw new ErrorBoveda("contrasena", problema);
  const sal = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12)); // nuevo en cada cifrado: nunca se repite con la misma llave
  const base = { formato: FORMATO, version: VERSION, red: "testnet", direccion } as const;
  const datos = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: iv as BufferSource, additionalData: datosAtados(base) as BufferSource },
    await llave(contrasena, sal, iteraciones),
    texto.encode(secreto),
  );
  return {
    ...base,
    aviso: "Copia de seguridad DE PRUEBA de Mi Plata. Solo red de pruebas (Testnet) de Stellar, sin dinero real. Necesitas tu contraseña para abrirla.",
    creado: new Date().toISOString(),
    kdf: { nombre: "PBKDF2", hash: "SHA-256", iteraciones, sal: aB64(sal) },
    cifrado: { nombre: "AES-GCM", iv: aB64(iv), datos: aB64(new Uint8Array(datos)) },
  };
}

/** Revisa que un archivo tenga la forma de un respaldo de Mi Plata. No lo abre. */
export function validarSobre(x: unknown): Sobre {
  const mal = (m: string) => new ErrorBoveda("formato", m);
  if (!x || typeof x !== "object") throw mal("Ese archivo no es una copia de seguridad de Mi Plata.");
  const s = x as Partial<Sobre>;
  if (s.formato !== FORMATO) throw mal("Ese archivo no es una copia de seguridad de Mi Plata.");
  if (s.version !== VERSION) throw mal("Esa copia es de una versión de Mi Plata que no conocemos.");
  if (s.red !== "testnet") throw mal("Mi Plata solo acepta copias de la red de pruebas (Testnet).");
  if (typeof s.direccion !== "string" || !/^G[A-Z2-7]{55}$/.test(s.direccion)) throw mal("La copia no trae un código para recibir válido.");
  const k = s.kdf, c = s.cifrado;
  if (!k || k.nombre !== "PBKDF2" || k.hash !== "SHA-256" || typeof k.sal !== "string") throw mal("La copia está dañada.");
  if (!Number.isInteger(k.iteraciones) || k.iteraciones < ITERACIONES || k.iteraciones > ITERACIONES_MAXIMAS) throw mal("La copia está dañada.");
  if (!c || c.nombre !== "AES-GCM" || typeof c.iv !== "string" || typeof c.datos !== "string") throw mal("La copia está dañada.");
  try {
    if (deB64(k.sal).length !== 16 || deB64(c.iv).length !== 12 || deB64(c.datos).length < 17) throw 0;
  } catch {
    throw mal("La copia está dañada.");
  }
  return s as Sobre;
}

/** Abre el sobre con la contraseña. Si la contraseña es otra o el archivo fue alterado, falla. */
export async function descifrar(sobre: Sobre, contrasena: string): Promise<string> {
  const s = validarSobre(sobre);
  try {
    const claro = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: deB64(s.cifrado.iv) as BufferSource, additionalData: datosAtados(s) as BufferSource },
      await llave(contrasena, deB64(s.kdf.sal), s.kdf.iteraciones),
      deB64(s.cifrado.datos) as BufferSource,
    );
    return new TextDecoder().decode(claro);
  } catch {
    throw new ErrorBoveda("contrasena", "La contraseña no es correcta o la copia fue modificada.");
  }
}
