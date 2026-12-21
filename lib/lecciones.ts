// Lecciones cortas del módulo "Aprende con Ama": pedir, enviar, cambiar y cuidarse de estafas.
import { MENSAJES } from "./estafas";

export type Tema = "pedir" | "enviar" | "cambiar" | "estafas";

/** porQueNo[i] explica por qué la opción i no es la correcta (la correcta queda vacía). */
export type Pregunta = { tema: Tema; pregunta: string; opciones: string[]; correcta: number; porque: string; porQueNo: string[] };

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
    porQueNo: ["", "Con tu clave secreta cualquiera puede sacar toda tu plata. Nunca se comparte.", "Para recibir plata no hace falta tu cédula, y compartirla te expone a fraudes."],
  },
  {
    tema: "pedir",
    pregunta: "¿Para qué sirve el QR de la pantalla «Recibir»?",
    opciones: ["Para que te envíen plata sin copiar letras", "Para entrar a tu billetera", "Para ganar premios"],
    correcta: 0,
    porque: "El QR lleva tu código para recibir. La otra persona lo escanea y te envía.",
    porQueNo: ["", "Para entrar a tu billetera se usa tu clave, no el QR. El QR solo sirve para recibir.", "El QR no da premios. Desconfía de quien te prometa premios con un QR."],
  },
  {
    tema: "pedir",
    pregunta: "Compartiste tu código para recibir por WhatsApp. ¿Alguien puede sacar plata de tu billetera con él?",
    opciones: ["No: con ese código solo pueden enviarte plata", "Sí: con el código pueden sacar toda tu plata", "Sí, si además tienen tu QR"],
    correcta: 0,
    porque: "Tu código para recibir y tu QR solo sirven para que te paguen. Para sacar plata hace falta tu clave.",
    porQueNo: ["", "Para sacar plata hace falta tu clave secreta, y esa no se comparte nunca.", "El QR lleva el mismo código para recibir: tampoco sirve para sacar plata."],
  },
  {
    tema: "enviar",
    pregunta: "Antes de tocar «Sí, enviar», ¿qué revisas?",
    opciones: ["A quién le envío y cuánto", "Nada, la app lo hace sola", "Que el celular tenga batería"],
    correcta: 0,
    porque: "Un envío no se puede devolver. Revisa siempre a quién y cuánto antes de confirmar.",
    porQueNo: ["", "La app te muestra los datos, pero eres tú quien confirma. Si hay un error, el envío no se devuelve.", "La batería no cambia a quién le llega la plata. Lo importante es revisar a quién y cuánto."],
  },
  {
    tema: "enviar",
    pregunta: "Te equivocaste de persona y ya enviaste. ¿Qué pasa?",
    opciones: ["La plata ya no se puede reversar sola: hay que pedirle a esa persona que la devuelva", "La app la devuelve en 24 horas", "El banco la recupera"],
    correcta: 0,
    porque: "En la red no hay botón de deshacer. Por eso la app siempre te pide confirmar.",
    porQueNo: ["", "La app no puede deshacer un envío: una vez confirmado, la plata ya está en la otra billetera.", "Aquí no hay un banco en el medio que pueda reversar el envío."],
  },
  {
    tema: "enviar",
    pregunta: "Pegaste el código de la persona, pero le falta una letra o tiene una mal escrita. ¿Qué pasa?",
    opciones: ["La app no te deja seguir y te avisa que el código no está completo", "La plata le llega a otra persona", "La plata se pierde para siempre"],
    correcta: 0,
    porque: "Los códigos traen una comprobación: si falta o sobra una letra, la app lo nota y no envía. Ojo: si pegas un código completo de otra persona, sí le llega a ella. Compara siempre las primeras y las últimas letras.",
    porQueNo: ["", "Un código incompleto o mal escrito no es válido, así que la app no envía nada.", "La app revisa el código antes de enviar: con un código malo, la plata no sale de tu billetera."],
  },
  {
    tema: "cambiar",
    pregunta: "Cambias dólares digitales a lumens y mañana valen menos. ¿Por qué?",
    opciones: ["Porque el precio de los lumens sube y baja", "Porque la app te cobró", "Porque se perdió la plata"],
    correcta: 0,
    porque: "Cada moneda tiene su precio y cambia. Los dólares digitales son los más estables.",
    porQueNo: ["", "El costo del cambio es casi cero. La diferencia viene de que el precio de los lumens se movió.", "La plata no se pierde: sigue en tu billetera, solo que su precio cambió."],
  },
  {
    tema: "cambiar",
    pregunta: "Antes de cambiar de moneda, ¿qué miras?",
    opciones: ["Cuánto voy a recibir a cambio", "Solo el color del botón", "Nada"],
    correcta: 0,
    porque: "La app te muestra cuánto recibes antes de confirmar. Si no te gusta, no cambias.",
    porQueNo: ["", "El color del botón no dice nada del precio. Mira cuánto vas a recibir.", "Si no miras cuánto recibes, puedes cambiar a un precio que no te conviene."],
  },
  {
    tema: "cambiar",
    pregunta: "Mientras confirmas un cambio, el precio se mueve mucho. ¿Qué pasa?",
    opciones: ["Si se mueve más de un 2 %, el cambio no se hace y tu plata queda como estaba", "Pierdes la plata", "La app pone la diferencia"],
    correcta: 0,
    porque: "La app pone un límite: si recibirías más de un 2 % menos de lo que te mostró, la red cancela el cambio y tu plata no se mueve.",
    porQueNo: ["", "Tu plata no se pierde: si el precio se mueve demasiado, el cambio simplemente no se hace.", "La app no pone plata: protege tu cambio cancelándolo si el precio se mueve demasiado."],
  },
  ...MENSAJES.map((m) => ({
    tema: "estafas" as const,
    pregunta: m.texto,
    opciones: ["Es real", "Es estafa"],
    correcta: m.esEstafa ? 1 : 0,
    porque: m.porque,
    porQueNo: m.esEstafa ? [m.porque, ""] : ["", m.porque],
  })),
];

export function preguntasDe(tema: Tema): Pregunta[] {
  return PREGUNTAS.filter((p) => p.tema === tema);
}

export function esCorrecta(p: Pregunta, opcion: number): boolean {
  return p.correcta === opcion;
}

// Puntos: acertar a la primera da 3, a la segunda 2. Tras dos fallos se muestra la correcta
// y hay que tocarla para seguir, sin puntos.
export const PUNTOS_POR_INTENTO = [3, 2] as const;
export const PUNTOS_MAXIMOS_POR_PREGUNTA = PUNTOS_POR_INTENTO[0];

export type EstadoPregunta = { fallidas: number[]; acertada: boolean };
export const ESTADO_INICIAL: EstadoPregunta = { fallidas: [], acertada: false };

export const debeMostrarCorrecta = (e: EstadoPregunta) => !e.acertada && e.fallidas.length >= 2;
export const puedeSeguir = (e: EstadoPregunta) => e.acertada;

/** Registra que la persona tocó una opción y devuelve el nuevo estado de la pregunta. */
export function responder(p: Pregunta, e: EstadoPregunta, opcion: number): EstadoPregunta {
  if (e.acertada || e.fallidas.includes(opcion)) return e;
  if (esCorrecta(p, opcion)) return { ...e, acertada: true };
  if (debeMostrarCorrecta(e)) return e; // ya se mostró la correcta: solo cuenta tocarla
  return { ...e, fallidas: [...e.fallidas, opcion] };
}

export function puntosDe(e: EstadoPregunta): number {
  return e.acertada ? (PUNTOS_POR_INTENTO[e.fallidas.length] ?? 0) : 0;
}
