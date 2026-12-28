import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import Layout from "@/components/layout/Layout";
import PageHeader from "@/components/layout/PageHeader";
import { insignias } from "@/content/insignias";
import { leerProgreso } from "@/lib/almacen";
import { progresoVacio } from "@/lib/memoria";
import { useSesion } from "@/hooks/useSesion";

export default function Logros() {
  const { usuario } = useSesion();
  const [progreso, setProgreso] = useState(progresoVacio);
  useEffect(() => { if (usuario) leerProgreso(usuario.usuario, "ciberacoso").then(setProgreso); }, [usuario]);

  return (
    <Layout>
      <PageHeader title="Mis logros" />
      <section className="panel mb-6 flex flex-wrap gap-x-10 gap-y-3">
        <p><span className="block font-titulo text-[2.2rem] text-primary leading-tight">{progreso.puntos}</span> puntos en total</p>
        <p><span className="block font-titulo text-[2.2rem] text-primary leading-tight">{progreso.completados}</span> juegos terminados</p>
        {progreso.menosIntentos !== null && <p><span className="block font-titulo text-[2.2rem] text-primary leading-tight">{progreso.menosIntentos}</span> intentos en tu mejor juego</p>}
      </section>
      <h2 className="mb-4 text-white">Insignias: {progreso.insignias.length} de {insignias.length}</h2>
      <ul className="grid gap-4 sm:grid-cols-2">
        {insignias.map(({ id, titulo, como, color, icono: Icono }, n) => {
          const ganada = progreso.insignias.includes(id);
          return (
            <li key={id} className="panel entra flex items-center gap-4" style={{ "--n": n } as React.CSSProperties}>
              <span
                className={`grid place-items-center h-20 w-20 shrink-0 rounded-full text-white border-4 border-white shadow-lg ${ganada ? "flota" : "grayscale opacity-60"}`}
                style={{ background: color }}
              >
                {ganada ? <Icono className="h-10 w-10" aria-hidden="true" /> : <Lock className="h-9 w-9" aria-hidden="true" />}
              </span>
              <div>
                <h3>{titulo}</h3>
                <p>{como}</p>
                <p className="font-bold">{ganada ? "¡Ganada!" : "Por ganar"}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </Layout>
  );
}
