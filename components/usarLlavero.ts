"use client";
import { useEffect, useState } from "react";
import { alCambiar, estadoLlavero, type EstadoLlavero } from "@/lib/llavero";

/** Estado de la billetera guardada en este celular; se actualiza al bloquear o desbloquear. */
export function usarLlavero(): [EstadoLlavero | null, () => void] {
  const [estado, setEstado] = useState<EstadoLlavero | null>(null);
  const refrescar = () => setEstado(estadoLlavero());
  useEffect(() => { refrescar(); return alCambiar(refrescar); }, []);
  return [estado, refrescar];
}
