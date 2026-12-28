import { Link } from "react-router-dom";
import { Sailboat } from "lucide-react";

/* Nombre e icono de la app. */
export default function Marca({ grande = false }: { grande?: boolean }) {
  return (
    <Link to="/" className="inline-flex items-center gap-3 no-underline text-foreground">
      <span className={`bg-primary rounded-lg ${grande ? "p-3" : "p-2"}`}>
        <Sailboat className={`text-white ${grande ? "h-12 w-12" : "h-6 w-6"}`} aria-hidden="true" />
      </span>
      <span className={`font-bold leading-tight ${grande ? "text-[2.2rem]" : "text-[1.3rem]"}`}>Navega Seguro</span>
    </Link>
  );
}
