import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check, Clock, Play, TriangleAlert, Video as IconoVideo, type LucideIcon } from "lucide-react";
import Layout from "@/components/layout/Layout";
import Comic from "@/components/Comic";
import Video from "@/components/Video";
import { Isla } from "@/components/Dibujos";
import { temas } from "@/content/temas";
import { registrarEvento, sesionActual } from "@/lib/almacen";
import NotFound from "./NotFound";

function Lista({ titulo, lista, icono: Icono, color, n }: { titulo: string; lista: string[]; icono: LucideIcon; color: string; n: number }) {
  return (
    <section className="panel entra" style={{ "--n": n } as React.CSSProperties}>
      <h2 className="mb-3">{titulo}</h2>
      <ul className="space-y-3">
        {lista.map((texto) => (
          <li key={texto} className="flex items-start gap-3">
            <span className="grid place-items-center h-8 w-8 shrink-0 rounded-full text-white" style={{ background: color }}><Icono className="h-5 w-5" aria-hidden="true" /></span>
            <span className="pt-1">{texto}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* Página de un nivel: qué es, señales, qué hacer, video o cómic y, abajo, el juego. */
export default function PaginaTema() {
  const { id } = useParams();
  const tema = temas.find((t) => t.id === id);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    const usuario = sesionActual();
    if (usuario && tema) registrarEvento(usuario, "abrir_tema", tema.id);
  }, [tema]);

  if (!tema) return <NotFound />;

  return (
    <Layout>
      <Link to="/inicio" className="inline-flex items-center gap-2 mb-3 text-white"><ArrowLeft className="h-5 w-5" aria-hidden="true" /> Volver a los niveles</Link>

      <section className="panel entra p-3 md:p-3 mb-5">
        <div className="rounded-2xl flex justify-center pt-3" style={{ background: tema.color }}><Isla tema={tema.id} className="flota h-44" /></div>
        <div className="p-3">
          <p className="font-bold text-primary">Nivel {tema.nivel} · {tema.titulo}</p>
          <h1>{tema.frase}</h1>
          <p className="mt-1 mb-3 text-muted-foreground">“{tema.pilar}”</p>
          {tema.queEs.map((p) => <p key={p} className="text-[1.1rem] mb-3 last:mb-0">{p}</p>)}
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-2 mb-5">
        <Lista n={1} {...tema.senales} icono={TriangleAlert} color="#C2410C" />
        <Lista n={2} {...tema.queHacer} icono={Check} color="#0B6B4F" />
      </div>

      <section className="panel mb-5">
        <h2 className="mb-3">{tema.comic ? "Lee el cómic" : "Mira el video"}</h2>
        {tema.comic
          ? <Comic titulo={`Cómic: ${tema.titulo}`} paginas={tema.comic} />
          : tema.video
          ? <Video id={tema.video} titulo={tema.titulo} />
          : (
            <div className="rounded-2xl aspect-video max-h-64 w-full flex flex-col items-center justify-center gap-2 text-white" style={{ background: "linear-gradient(160deg, #4A22C4, #1450B8)" }}>
              <IconoVideo className="h-14 w-14" aria-hidden="true" />
              <p className="font-bold">El video llega muy pronto</p>
            </div>
          )}
      </section>

      <section className="panel text-center flex flex-col items-center">
        <h2 className="mb-2 text-[1.7rem] text-primary">{tema.juego ? "¿Vamos a jugar?" : "El juego llega muy pronto"}</h2>
        <p className="mb-4">{tema.comoSeJuega}</p>
        {tema.juego
          ? <Link to={tema.juego} className="btn-principal text-[1.3rem] min-h-[3.75rem] px-10"><Play className="h-6 w-6 fill-current" aria-hidden="true" /> Jugar</Link>
          : <span className="inline-flex items-center gap-2 rounded-full bg-navega-solClaro text-navega-sol font-bold px-6 min-h-[3rem]"><Clock className="h-5 w-5" aria-hidden="true" /> Muy pronto</span>}
      </section>
    </Layout>
  );
}
