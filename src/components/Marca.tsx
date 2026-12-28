import { Link } from "react-router-dom";
import { Barco } from "./Dibujos";

/* Nombre e icono de la app. */
export default function Marca() {
  return (
    <Link to="/" className="inline-flex items-center gap-2 no-underline text-foreground">
      <Barco className="h-11 w-11" />
      <span className="font-titulo text-[1.35rem] leading-none">Navega Seguro</span>
    </Link>
  );
}
