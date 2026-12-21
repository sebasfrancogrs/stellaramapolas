// "¿Qué significa?": cada término técnico con su nombre cotidiano y una frase corta de Ama.
export const GLOSARIO = {
  copm: { termino: "Pesos digitales (COPm)", explicacion: "Pesos colombianos en versión digital: 1 COPm vale 1 peso. Viven en la red Celo y los usas desde TuCOP." },
  usdc: { termino: "Dólares digitales (USDC)", explicacion: "Dólares en versión digital: 1 USDC vale 1 dólar. Por eso en pesos su valor cambia un poco cada día." },
  billetera: { termino: "Billetera digital (Wallet)", explicacion: "Una app o cuenta donde guardas tus monedas digitales. Tiene un código para recibir y una clave secreta para mover la plata." },
  direccion: { termino: "Código para recibir (Dirección pública)", explicacion: "Como tu número de cuenta: empieza con G y lo puedes compartir para que te paguen. Con él nadie puede sacar tu plata." },
  clave: { termino: "Clave secreta (Clave privada)", explicacion: "La que firma y mueve tu plata. Quien la tenga manda en tu billetera. Nunca la compartas, ni con quien diga ser de soporte." },
  testnet: { termino: "Red de pruebas (Testnet)", explicacion: "Una copia de Stellar para practicar. Todo funciona de verdad, pero las monedas no valen plata real." },
  comision: { termino: "Comisión de operación (Fee)", explicacion: "Lo que cobra la red por cada operación. En Stellar es muy poquito: unos 0,00001 lumens (XLM)." },
} as const;

export type Termino = keyof typeof GLOSARIO;
