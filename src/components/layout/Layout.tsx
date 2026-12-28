import { ReactNode } from "react";
import Navegacion from "./Navegacion";
import ControlLetra from "./ControlLetra";
import EstadoConexion from "./EstadoConexion";
import Marca from "@/components/Marca";
import { useIsMobile } from "@/hooks/use-mobile";

export default function Layout({ children, ancho = "max-w-[880px]" }: { children: ReactNode; ancho?: string }) {
  const esMovil = useIsMobile();

  return (
    <div className="flex min-h-screen">
      <Navegacion />
      <div className="flex-1 min-w-0">
        <header className={`flex flex-wrap items-center gap-3 px-4 md:px-8 pt-4 ${esMovil ? "justify-between" : "justify-end"}`}>
          {esMovil && <span className="vidrio rounded-full pl-1 pr-4 py-0.5"><Marca /></span>}
          <div className="flex flex-wrap items-center gap-2">
            <EstadoConexion />
            <ControlLetra />
          </div>
        </header>
        <main className={`px-4 md:px-8 py-5 ${esMovil ? "pb-28" : ""}`}>
          <div className={ancho}>{children}</div>
        </main>
      </div>
    </div>
  );
}
