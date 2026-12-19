// Lecciones cortas del juego "Aprende jugando": pedir, enviar, cambiar y cuidarse de estafas.
import { MENSAJES } from "./estafas";

export type Tema = "pedir" | "enviar" | "cambiar" | "estafas";

export type Pregunta = { tema: Tema; pregunta: string; opciones: string[]; correcta: number; porque: string };

export const TEMAS: Record<Tema, { titulo: string; icono: string }> = {
  pedir: { titulo: "Pedir plata", icono: "📥" },
  enviar: { titulo: "Enviar plata", icono: "📤" },
  cambiar: { titulo: "Cambiar de moneda", icono: "💱" },
  estafas: { titulo: "¿Real o estafa?", icono: "🛡️" },
};

export const PREGUNTAS: Pregunta[] = [
  {
    tema: "pedir",
    pregunta: "Doña Marta te quiere pagar una arepa. ¿Qué le compartes?",
    opciones: ["Mi código para recibir (el que empieza con G) o mi QR", "Mi clave secreta", "La foto de mi cédula"],
    correcta: 0,
    porque: "Tu código para recibir es como tu número de cuenta: se puede compartir. Tu clave, nunca.",
  },
  {
    tema: "pedir",
    pregunta: "¿Para qué sirve el QR de la pantalla «Recibir»?",
    opciones: ["Para que te envíen plata sin copiar letras", "Para entrar a tu billetera", "Para ganar premios"],
    correcta: 0,
    porque: "El QR lleva tu código para recibir. La otra persona lo escanea y te envía.",
  },
  {
    tema: "enviar",
    pregunta: "Antes de tocar «Sí, enviar», ¿qué revisas?",
    opciones: ["A quién le envío y cuánto", "Nada, la app lo hace sola", "Que el celular tenga batería"],
    correcta: 0,
    porque: "Un envío no se puede devolver. Revisa siempre a quién y cuánto antes de confirmar.",
  },
  {
    tema: "enviar",
    pregunta: "Te equivocaste de persona y ya enviaste. ¿Qué pasa?",
    opciones: ["La plata ya no se puede reversar sola: hay que pedirle a esa persona que la devuelva", "La app la devuelve en 24 horas", "El banco la recupera"],
    correcta: 0,
    porque: "En la red no hay botón de deshacer. Por eso la app siempre te pide confirmar.",
  },
  {
    tema: "cambiar",
    pregunta: "Cambias dólares digitales a lumens y mañana valen menos. ¿Por qué?",
    opciones: ["Porque el precio de los lumens sube y baja", "Porque la app te cobró", "Porque se perdió la plata"],
    correcta: 0,
    porque: "Cada moneda tiene su precio y cambia. Los dólares digitales son los más estables.",
  },
  {
    tema: "cambiar",
    pregunta: "Antes de cambiar de moneda, ¿qué miras?",
    opciones: ["Cuánto voy a recibir a cambio", "Solo el color del botón", "Nada"],
    correcta: 0,
    porque: "La app te muestra cuánto recibes antes de confirmar. Si no te gusta, no cambias.",
  },
  ...MENSAJES.map((m) => ({
    tema: "estafas" as const,
    pregunta: m.texto,
    opciones: ["Es real", "Es estafa"],
    correcta: m.esEstafa ? 1 : 0,
    porque: m.porque,
  })),
];

export function preguntasDe(tema: Tema): Pregunta[] {
  return PREGUNTAS.filter((p) => p.tema === tema);
}

export function esCorrecta(p: Pregunta, opcion: number): boolean {
  return p.correcta === opcion;
}
