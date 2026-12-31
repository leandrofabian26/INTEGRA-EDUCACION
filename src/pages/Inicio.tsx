import { Link, useLocation } from "react-router-dom";
import { ArrowRight, Award, Lock } from "lucide-react";
import Layout from "@/components/layout/Layout";
import PageHeader from "@/components/layout/PageHeader";
import { Isla } from "@/components/Dibujos";
import { temas } from "@/content/temas";
import { insigniasModulo } from "@/content/insignias";
import { useCamino } from "@/hooks/useCamino";
import { esModulo } from "@/lib/progresos";
import PanelRevision from "@/components/PanelRevision";
import { esDocente } from "@/lib/almacen";
import { useSesion } from "@/hooks/useSesion";

const pasos = [
  { titulo: "Aprende", texto: "Lee de qué trata el nivel y mira el video o el cómic.", color: "#C2185B" },
  { titulo: "Juega", texto: "Pasa el juego del nivel.", color: "#6A35E8" },
  { titulo: "Gana", texto: "Aprueba el examen: ganas la insignia y se abre el siguiente nivel.", color: "#0B6E8F" },
];

export default function Inicio() {
  const { usuario } = useSesion();
  const { camino } = useCamino();
  const { state } = useLocation();
  const cerrado = temas.find((t) => t.id === (state as { cerrado?: string } | null)?.cerrado);

  return (
    <Layout>
      <PageHeader title={`¡Hola, ${usuario?.usuario}!`} />

      {cerrado && (
        <p role="status" className="panel mb-5 max-w-none flex items-center gap-3 font-bold text-navega-sol">
          <Lock className="h-7 w-7 shrink-0" aria-hidden="true" /> El nivel {cerrado.nivel} todavía está cerrado. Primero gana la insignia del nivel {cerrado.nivel - 1}.
        </p>
      )}

      {esDocente() && <PanelRevision />}

      {camino && Object.values(camino).every((p) => p.aprobado) && !esDocente() && (
        <section className="panel entra mb-7 flex flex-wrap items-center gap-4">
          <Award className="h-14 w-14 shrink-0 text-navega-sol" aria-hidden="true" />
          <div className="flex-1 min-w-[12rem]"><h2 className="text-primary">¡Ganaste tu diploma!</h2><p>Tienes las 4 insignias de Navega Seguro.</p></div>
          <Link to="/certificacion" className="btn-principal">Ver mi diploma</Link>
        </section>
      )}

      <section className="panel entra mb-7">
        <h2 className="mb-2 text-primary">¿Qué es Navega Seguro?</h2>
        <p className="mb-5 max-w-none">
          Es un juego de 4 niveles para aprender ciudadanía digital: cuidarte, respetar a los demás y tomar buenas decisiones cuando usas internet.
        </p>
        <ol className="grid gap-3 sm:grid-cols-3">
          {pasos.map(({ titulo, texto, color }, i) => (
            <li key={titulo} className="rounded-2xl bg-white/80 p-3 flex sm:flex-col items-center sm:text-center gap-3 sm:gap-1">
              <span className="grid place-items-center h-11 w-11 shrink-0 rounded-full text-white font-titulo text-[1.4rem]" style={{ background: color }}>{i + 1}</span>
              <span><strong className="block text-[1.1rem]">{titulo}</strong>{texto}</span>
            </li>
          ))}
        </ol>
      </section>

      <h2 className="mb-3 text-white text-[1.7rem]">Los 4 niveles</h2>
      <ul className="grid gap-5 sm:grid-cols-2">
        {temas.map(({ id, nivel, titulo, frase, pilar, pregunta, color, juego }, n) => {
          const paso = camino && esModulo(id) ? camino[id] : null;
          const abierto = Boolean(paso?.abierto);
          const insignia = paso?.aprobado ? insigniasModulo.find((x) => x.modulo === id) : undefined;
          return (
          <li key={id} className="panel entra p-3 md:p-3 flex flex-col" style={{ "--n": n } as React.CSSProperties}>
            <div className={`relative rounded-2xl flex justify-center pt-3 ${paso && !abierto ? "grayscale" : ""}`} style={{ background: color }}>
              <Isla tema={id} className={`h-40 ${abierto ? "flota" : "opacity-50"}`} />
              {paso && !abierto && <span className="absolute inset-0 grid place-items-center"><span className="grid place-items-center h-20 w-20 rounded-full bg-[#14213d] text-white border-4 border-white"><Lock className="h-10 w-10" aria-hidden="true" /></span></span>}
              {insignia && <span className="absolute top-2 right-2 grid place-items-center h-16 w-16 rounded-full text-white border-4 border-white shadow-lg" style={{ background: insignia.color }} title={insignia.titulo}><insignia.icono className="h-8 w-8" aria-hidden="true" /></span>}
            </div>
            <div className="p-3 flex flex-col flex-1">
              <p className="font-bold text-primary">Nivel {nivel} · {titulo}{juego ? "" : " · juego muy pronto"}</p>
              <h3 className="text-[1.4rem] leading-tight">{frase}</h3>
              <p className="mt-1 mb-2 text-[1rem] leading-snug text-muted-foreground">“{pilar}”</p>
              <p className="flex-1 mb-4">{pregunta}</p>
              {insignia && <p className="mb-3 font-bold text-navega-alga">Insignia ganada: {insignia.titulo}</p>}
              {paso && !abierto
                ? <p className="inline-flex items-center justify-center gap-2 rounded-full bg-secondary font-bold px-4 min-h-[3rem] text-center"><Lock className="h-5 w-5 shrink-0" aria-hidden="true" /> Gana la insignia del nivel {nivel - 1}</p>
                : <Link to={`/temas/${id}`} className={juego ? "btn-principal" : "btn-secundario"} aria-label={`Entrar al nivel ${nivel}: ${titulo}`}>
                Entrar <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>}
            </div>
          </li>
          );
        })}
      </ul>
    </Layout>
  );
}
