"use client";
import { useEffect, useRef, useState } from "react";
import { GLOSARIO, type Termino } from "@/lib/glosario";

/**
 * Botón pequeño «¿Qué significa?» junto a un término. Abre la explicación de Ama encima de la pantalla;
 * al cerrarla todo sigue igual (no se pierde lo escrito ni el paso).
 */
export function QueSignifica({ t }: { t: Termino }) {
  const [abierto, setAbierto] = useState(false);
  const cerrar = useRef<HTMLButtonElement>(null);
  const g = GLOSARIO[t];

  useEffect(() => {
    if (!abierto) return;
    cerrar.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [abierto]);

  return (
    <>
      <button type="button" className="que-significa" onClick={() => setAbierto(true)} aria-label={`¿Qué significa ${g.termino}?`}>¿Qué significa?</button>
      {abierto && (
        <div className="fondo-marco" onClick={() => setAbierto(false)}>
          <div className="marco" role="dialog" aria-modal="true" aria-label={g.termino} onClick={(e) => e.stopPropagation()}>
            <p style={{ fontSize: 40, margin: 0 }} aria-hidden>🌺</p>
            <h2 style={{ marginTop: 4 }}>{g.termino}</h2>
            <p><strong style={{ color: "var(--rosa-oscuro)" }}>Ama dice:</strong> {g.explicacion}</p>
            <button ref={cerrar} className="boton" onClick={() => setAbierto(false)}>Entendido, seguir</button>
          </div>
        </div>
      )}
    </>
  );
}
