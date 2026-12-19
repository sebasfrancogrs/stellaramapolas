// Estado compartido del recorrido entre pantallas.
export type Destino = { direccion: string; billetera: string; creadaAqui: boolean };

export type Resultado = { hash: string; usdc: string; pesos: number; trm: number; fuenteTasa: string; practica: boolean };

export type Paso =
  | "inicio" | "billetera" | "hub" | "monto" | "confirmar" | "listo"
  | "recibir" | "enviar" | "cambiar" | "retiro" | "aprender";

export const CLAVE_LOCAL = "amapolas-billetera";

export const explorador = (hash: string) => `https://stellar.expert/explorer/testnet/tx/${hash}`;

const CLAVE_DESTINO = "amapolas-destino";

/** Recuerda en este celular cuál billetera usa la persona (solo la dirección pública). */
export function guardarDestino(d: Destino) {
  localStorage.setItem(CLAVE_DESTINO, JSON.stringify(d));
}

export function leerDestino(): Destino | null {
  const texto = localStorage.getItem(CLAVE_DESTINO);
  return texto ? (JSON.parse(texto) as Destino) : null;
}

/** Clave de la billetera creada en esta app (solo existe si se creó aquí). */
export function leerClave(): string | null {
  const texto = localStorage.getItem(CLAVE_LOCAL);
  return texto ? (JSON.parse(texto) as { clave: string }).clave : null;
}
