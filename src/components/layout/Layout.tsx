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
        <header className={`flex flex-wrap items-center gap-3 px-5 md:px-10 py-3 border-b-2 border-border bg-card ${esMovil ? "justify-between" : "justify-end"}`}>
          {esMovil && <Marca />}
          <div className="flex flex-wrap items-center gap-4">
            <EstadoConexion />
            <ControlLetra />
          </div>
        </header>
        <main className={`px-5 md:px-10 py-6 ${esMovil ? "pb-28" : ""}`}>
          <div className={ancho}>{children}</div>
        </main>
      </div>
    </div>
  );
}
