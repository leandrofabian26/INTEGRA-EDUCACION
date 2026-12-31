import { useCallback, useEffect, useState } from "react";
import { leerCamino, sesionActual } from "@/lib/almacen";
import type { Camino } from "@/lib/progresos";

/* Qué niveles están abiertos y qué pasos lleva quien tiene la sesión. */
export function useCamino() {
  const [camino, setCamino] = useState<Camino | null>(null);
  const recargar = useCallback(async () => {
    const usuario = sesionActual();
    if (usuario) setCamino(await leerCamino(usuario));
  }, []);
  useEffect(() => { recargar(); }, [recargar]);
  return { camino, recargar };
}
