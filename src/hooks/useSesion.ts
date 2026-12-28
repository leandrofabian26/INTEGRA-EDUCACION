import { useEffect, useState } from "react";
import { obtenerUsuario, sesionActual, type Usuario } from "@/lib/almacen";

/* Usuario que está usando el equipo. `cargando` evita parpadeos al entrar. */
export function useSesion() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const actual = sesionActual();
    if (!actual) { setCargando(false); return; }
    obtenerUsuario(actual).then((u) => { setUsuario(u ?? null); setCargando(false); });
  }, []);

  return { usuario, cargando };
}
