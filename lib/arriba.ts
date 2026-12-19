// Cada pantalla nueva empieza desde arriba, para que la persona no se pierda.

/** Lleva la página al principio, sin animación (en celulares modestos es más claro). */
export function irArriba() {
  if (typeof window !== "undefined") window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
}

/** Al abrir o recargar la app, el navegador no debe recordar dónde iba la página. */
export function empezarSiempreArriba() {
  if (typeof window === "undefined") return;
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  irArriba();
}
