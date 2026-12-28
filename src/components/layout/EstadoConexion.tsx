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
      className={`inline-flex items-center gap-2 rounded-md px-3 py-1 text-base font-bold border-2 ${
        enLinea ? "bg-navega-algaClaro text-navega-alga border-navega-alga" : "bg-navega-solClaro text-navega-sol border-navega-sol"
      }`}
    >
      {enLinea ? <Wifi className="h-5 w-5" aria-hidden="true" /> : <WifiOff className="h-5 w-5" aria-hidden="true" />}
      {enLinea ? "Con internet" : "Sin internet: puedes seguir"}
    </span>
  );
}
