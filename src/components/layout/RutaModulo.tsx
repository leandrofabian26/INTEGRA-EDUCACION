import { ReactNode } from "react";
import { Navigate, useParams } from "react-router-dom";
import { useCamino } from "@/hooks/useCamino";
import { esModulo } from "@/lib/progresos";
import RutaProtegida from "./RutaProtegida";

/* Solo en desarrollo: con ?prueba en la dirección se entra sin ganar la insignia anterior. */
const sinCandado = () => import.meta.env.DEV && new URLSearchParams(location.search).has("prueba");

function Candado({ id, children }: { id: string; children: ReactNode }) {
  const { camino } = useCamino();
  if (!esModulo(id) || sinCandado()) return <>{children}</>; // una dirección que no existe la resuelve la página
  if (!camino) return <p className="p-8 text-white text-[1.1rem]">Cargando…</p>;
  if (!camino[id].abierto) return <Navigate to="/inicio" replace state={{ cerrado: id }} />;
  return <>{children}</>;
}

/* Páginas de un nivel: además de la sesión, hay que tener la insignia del nivel anterior. */
export default function RutaModulo({ modulo, children }: { modulo?: string; children: ReactNode }) {
  const { id } = useParams();
  const actual = modulo ?? id ?? "";
  return <RutaProtegida><Candado key={actual} id={actual}>{children}</Candado></RutaProtegida>;
}
