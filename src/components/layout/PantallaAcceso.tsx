import { ReactNode } from "react";
import Marca from "@/components/Marca";
import MensajeError from "@/components/MensajeError";
import { accesoDisponible } from "@/lib/almacen";

/* Marco de las pantallas sin menú: entrar, crear usuario y docente. */
export default function PantallaAcceso({ children, ancho = "max-w-md" }: { children: ReactNode; ancho?: string }) {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6">
      <div className={`panel entra w-full ${ancho}`}>
        <div className="mb-5"><Marca /></div>
        {accesoDisponible() ? children : (
          <MensajeError texto="Desde esta dirección no se pueden proteger las claves. Pide al docente que abra la app desde una dirección que empiece por https o desde localhost." />
        )}
      </div>
    </main>
  );
}
