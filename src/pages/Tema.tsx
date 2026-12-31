import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check, CircleCheck, Circle, ClipboardCheck, Clock, Lock, Play, TriangleAlert, Video as IconoVideo, type LucideIcon } from "lucide-react";
import Layout from "@/components/layout/Layout";
import Comic from "@/components/Comic";
import Video from "@/components/Video";
import { Isla } from "@/components/Dibujos";
import { temas } from "@/content/temas";
import { insigniasModulo } from "@/content/insignias";
import { useCamino } from "@/hooks/useCamino";
import { esDocente, guardarModulo, registrarEvento, sesionActual } from "@/lib/almacen";
import { esModulo } from "@/lib/progresos";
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

/* Página de un nivel: qué es, señales, qué hacer, video o cómic, el juego y, al final, el examen. */
export default function PaginaTema() {
  const { id } = useParams();
  const tema = temas.find((t) => t.id === id);
  const { camino, recargar } = useCamino();

  useEffect(() => {
    window.scrollTo({ top: 0 });
    const usuario = sesionActual();
    if (usuario && tema) registrarEvento(usuario, "abrir_tema", tema.id);
  }, [tema]);

  if (!tema || !esModulo(id)) return <NotFound />;

  const paso = camino?.[id];
  const insignia = insigniasModulo.find((x) => x.modulo === id);
  const hayMaterial = Boolean(tema.comic || tema.video);
  const siguiente = temas.find((t) => t.nivel === tema.nivel + 1);
  const materialVisto = async () => {
    const usuario = sesionActual();
    if (!usuario) return;
    await guardarModulo(usuario, id, { material: true });
    registrarEvento(usuario, "material_visto", id);
    recargar();
  };
  const pasos = [
    ...(hayMaterial ? [{ hecho: paso?.material, texto: tema.comic ? "Lee el cómic completo" : "Mira el video completo" }] : []),
    { hecho: paso?.juego, texto: tema.paraPasar },
    { hecho: paso?.aprobado, texto: "Aprueba el examen de 4 preguntas" },
  ];
  const listo = esDocente() || Boolean(paso?.juego && (paso.material || !hayMaterial));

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
        {!paso ? <p>Cargando…</p> : tema.comic
          ? <Comic titulo={`Cómic: ${tema.titulo}`} paginas={tema.comic} visto={paso?.material} alTerminar={materialVisto} />
          : tema.video
          ? <Video id={tema.video} titulo={tema.titulo} visto={paso?.material} alTerminar={materialVisto} />
          : (
            <div className="rounded-2xl aspect-video max-h-64 w-full flex flex-col items-center justify-center gap-2 text-white" style={{ background: "linear-gradient(160deg, #4A22C4, #1450B8)" }}>
              <IconoVideo className="h-14 w-14" aria-hidden="true" />
              <p className="font-bold">El video llega muy pronto</p>
            </div>
          )}
      </section>

      <section className="panel mb-5 text-center flex flex-col items-center">
        <h2 className="mb-2 text-[1.7rem] text-primary">{tema.juego ? "¿Vamos a jugar?" : "El juego llega muy pronto"}</h2>
        <p className="mb-4">{tema.comoSeJuega}</p>
        {tema.juego
          ? <Link to={tema.juego} className="btn-principal text-[1.3rem] min-h-[3.75rem] px-10"><Play className="h-6 w-6 fill-current" aria-hidden="true" /> Jugar</Link>
          : <span className="inline-flex items-center gap-2 rounded-full bg-navega-solClaro text-navega-sol font-bold px-6 min-h-[3rem]"><Clock className="h-5 w-5" aria-hidden="true" /> Muy pronto</span>}
      </section>

      {paso && insignia && (
        <section className="panel flex flex-col items-center text-center">
          <span className={`grid place-items-center h-24 w-24 mb-3 rounded-full text-white border-4 border-white shadow-lg ${paso.aprobado ? "flota" : "grayscale opacity-60"}`} style={{ background: insignia.color }}>
            <insignia.icono className="h-12 w-12" aria-hidden="true" />
          </span>
          <h2 className="text-[1.7rem] text-primary">{paso.aprobado ? `¡Tienes la insignia «${insignia.titulo}»!` : `Gana la insignia «${insignia.titulo}»`}</h2>
          <p className="mb-4">{siguiente ? (paso.aprobado ? `El nivel ${siguiente.nivel} ya está abierto.` : `Con ella se abre el nivel ${siguiente.nivel}.`) : (paso.aprobado ? "Tu diploma ya está listo." : "Con ella ganas tu diploma.")}</p>
          <ul className="mb-5 space-y-2 text-left">
            {pasos.map(({ hecho, texto }) => (
              <li key={texto} className={`flex items-center gap-3 ${hecho ? "font-bold text-navega-alga" : ""}`}>
                {hecho ? <CircleCheck className="h-7 w-7 shrink-0" aria-hidden="true" /> : <Circle className="h-7 w-7 shrink-0" aria-hidden="true" />}
                <span>{texto}<span className="sr-only">{hecho ? " (listo)" : " (pendiente)"}</span></span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap justify-center gap-3">
            {listo
              ? <Link to={`/examen/${id}`} className={paso.aprobado ? "btn-secundario" : "btn-principal text-[1.2rem] px-8"}><ClipboardCheck className="h-6 w-6" aria-hidden="true" /> {paso.aprobado ? "Repetir el examen" : "Presentar el examen"}</Link>
              : !paso.aprobado && <span className="inline-flex items-center gap-2 rounded-full bg-navega-solClaro text-navega-sol font-bold px-6 min-h-[3rem]"><Lock className="h-5 w-5" aria-hidden="true" /> Completa los pasos para abrir el examen</span>}
            {paso.aprobado && siguiente && <Link to={`/temas/${siguiente.id}`} className="btn-principal">Ir al nivel {siguiente.nivel}</Link>}
            {paso.aprobado && !siguiente && <Link to="/certificacion" className="btn-principal">Ver mi diploma</Link>}
          </div>
        </section>
      )}
    </Layout>
  );
}
