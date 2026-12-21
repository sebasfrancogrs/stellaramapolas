// "Organiza tu plata": presupuesto con plata ficticia. No hay una única respuesta correcta;
// Ama orienta sin castigar. No hace ninguna operación en Stellar.

export const PRESUPUESTO_TOTAL = 100_000;
export const PASO = 5_000;
export const CATEGORIAS = [
  { id: "mercado", nombre: "Mercado", icono: "🛒" },
  { id: "servicios", nombre: "Servicios (agua, luz, gas)", icono: "💡" },
  { id: "transporte", nombre: "Transporte", icono: "🚌" },
  { id: "ahorro", nombre: "Ahorro", icono: "🐷" },
] as const;

export type Categoria = (typeof CATEGORIAS)[number]["id"];
export type Reparto = Record<Categoria, number>;

export const REPARTO_INICIAL: Reparto = { mercado: 0, servicios: 0, transporte: 0, ahorro: 0 };

export const totalRepartido = (r: Reparto) => Object.values(r).reduce((s, v) => s + v, 0);
export const disponible = (r: Reparto, total = PRESUPUESTO_TOTAL) => total - totalRepartido(r);

/** Pone un valor en una categoría sin pasar de 0 ni de lo que queda disponible. Redondea al paso. */
export function asignar(r: Reparto, c: Categoria, valor: number, total = PRESUPUESTO_TOTAL): Reparto {
  const limpio = Number.isFinite(valor) ? Math.round(valor / PASO) * PASO : 0;
  const maximo = r[c] + disponible(r, total);
  return { ...r, [c]: Math.min(Math.max(limpio, 0), maximo) };
}

export type EstadoPresupuesto = "sin-empezar" | "repartiendo" | "completo";

export function estadoDe(r: Reparto, total = PRESUPUESTO_TOTAL): EstadoPresupuesto {
  const usado = totalRepartido(r);
  if (usado === 0) return "sin-empezar";
  return usado === total ? "completo" : "repartiendo";
}

/** Lo que dice Ama según el reparto. Orienta, no regaña: no hay un reparto único correcto. */
export function consejosDeAma(r: Reparto, total = PRESUPUESTO_TOTAL): string[] {
  const estado = estadoDe(r, total);
  if (estado === "sin-empezar") return ["Empieza por lo que no puede faltar en tu casa. Usa los botones + y −."];
  const consejos: string[] = [];
  if (r.mercado === 0) consejos.push("Todavía no apartaste nada para el mercado. ¿Lo cubre otra plata este mes?");
  if (r.servicios === 0) consejos.push("¿Y los servicios? Si se atrasan, a veces cobran reconexión.");
  if (r.ahorro === 0) consejos.push("Ahorrar aunque sea $5.000 ayuda para una emergencia. Tú decides cuánto.");
  else consejos.push(`Apartaste ${Math.round((r.ahorro / total) * 100)} % para ahorro. ¡Bien por pensar en el futuro!`);
  if (r.mercado > total * 0.7) consejos.push("El mercado se lleva casi todo. Es normal en muchos hogares; mira si queda algo para imprevistos.");
  if (estado === "repartiendo") consejos.push(`Te quedan ${disponible(r, total).toLocaleString("es-CO")} pesos por repartir.`);
  else consejos.push("Repartiste todo tu presupuesto. Cada hogar es distinto: este reparto es tuyo.");
  return consejos;
}
