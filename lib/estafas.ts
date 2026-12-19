// Mensajes del minijuego "¿real o estafa?". Todos son inventados para practicar.
export type Mensaje = { texto: string; esEstafa: boolean; porque: string };

export const MENSAJES: Mensaje[] = [
  {
    texto: "📱 «Hola, soy de Mi Plata. Tu cuenta se va a bloquear. Mándame tu código de retiro para desbloquearla.»",
    esEstafa: true,
    porque: "Nadie de verdad te pide tu código ni tu clave. Si te apuran con miedo, es estafa.",
  },
  {
    texto: "📱 «¡Ganaste $500.000! Entra a este enlace y paga $20.000 para reclamar el premio.»",
    esEstafa: true,
    porque: "Si tienes que pagar para recibir un premio, es estafa.",
  },
  {
    texto: "🌺 En la app: «Vas a enviar $20.000 a tu billetera. ¿Confirmas?»",
    esEstafa: false,
    porque: "Es normal que la app te pida confirmar antes de mover tu plata, y lo hace dentro de la app, no por mensaje.",
  },
  {
    texto: "🌺 En la app, en «Recibir»: «Muéstrale este QR a quien te va a pagar, o compártele tu código.»",
    esEstafa: false,
    porque: "Es real: compartir tu código o tu QR para recibir es seguro, porque solo sirve para que te paguen. Lo que nunca se comparte es tu clave.",
  },
];

/** Cuántas respuestas fueron correctas. */
export function contarAciertos(respuestas: boolean[]): number {
  return respuestas.filter((r, i) => MENSAJES[i] && r === MENSAJES[i].esEstafa).length;
}
