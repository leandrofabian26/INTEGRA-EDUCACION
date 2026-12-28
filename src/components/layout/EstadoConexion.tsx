import { useEffect, useRef } from "react";
import { Wifi, WifiOff } from "lucide-react";
import { useConexion } from "@/hooks/useConexion";
import { registrarEvento, sesionActual } from "@/lib/almacen";

/* Indicador siempre visible. La app funciona igual con o sin internet. */
export default function EstadoConexion() {
  const enLinea = useConexion();
  const anterior = useRef(enLinea);

  useEffect(() => {
    if (anterior.current === enLinea) return;
    anterior.current = enLinea;
    registrarEvento(sesionActual() ?? "anonimo", "conexion", enLinea ? "recuperada" : "perdida");
  }, [enLinea]);

  return (
    <span
      role="status"
      className={`inline-flex items-center gap-2 vidrio rounded-full px-3 min-h-[2.5rem] whitespace-nowrap text-[0.9rem] font-bold ${
        enLinea ? "text-navega-alga" : "text-navega-sol"
      }`}
    >
      {enLinea ? <Wifi className="h-5 w-5" aria-hidden="true" /> : <WifiOff className="h-5 w-5" aria-hidden="true" />}
      <span className={enLinea ? "sr-only md:not-sr-only md:!whitespace-nowrap" : ""}>{enLinea ? "Con internet" : "Sin internet"}</span>
    </span>
  );
}
