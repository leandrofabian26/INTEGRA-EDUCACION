import { useEffect, useRef, useState } from "react";
import { CircleCheck, WifiOff } from "lucide-react";
import { useConexion } from "@/hooks/useConexion";

const PARTE_NECESARIA = 0.9; // cuánto hay que ver para que cuente

/* Lo que usamos del reproductor oficial de YouTube (https://developers.google.com/youtube/iframe_api_reference). */
type Reproductor = { getCurrentTime?: () => number; getDuration?: () => number; getPlayerState?: () => number; destroy: () => void };
type ApiYouTube = { Player: new (iframe: HTMLIFrameElement, opciones: { events: { onReady: () => void } }) => Reproductor };
type VentanaYT = Window & { YT?: ApiYouTube; onYouTubeIframeAPIReady?: () => void };
const TERMINADO = 0;
const REPRODUCIENDO = 1;
const VELOCIDAD_MAXIMA = 2; // la más rápida que ofrece YouTube

let api: Promise<ApiYouTube> | null = null;
function cargarApi() {
  api ??= new Promise<ApiYouTube>((resolver, fallar) => {
    const w = window as VentanaYT;
    if (w.YT?.Player) return resolver(w.YT);
    w.onYouTubeIframeAPIReady = () => resolver(w.YT!);
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.onerror = () => { api = null; s.remove(); fallar(new Error("YouTube no responde")); };
    document.head.append(s);
  });
  return api;
}

/*
  Video de YouTube dentro de la página, en el modo que no deja cookies hasta
  darle play. Con `alTerminar` cuenta los segundos vistos de verdad: adelantar
  el video no suma.
*/
export default function Video({ id, titulo, visto = false, alTerminar }: { id: string; titulo: string; visto?: boolean; alTerminar?: () => void }) {
  const enLinea = useConexion();
  const marco = useRef<HTMLIFrameElement>(null);
  const terminar = useRef(alTerminar);
  terminar.current = alTerminar;
  const [parte, setParte] = useState(0);
  const [falla, setFalla] = useState(false);

  useEffect(() => {
    if (!enLinea || visto || !marco.current) return;
    let vivo = true;
    let reloj = 0;
    const segundos = new Set<number>();
    let anterior = -1; // segundo del video en la última revisión
    let revisado = 0;  // a qué hora fue
    setFalla(false);
    const espera = window.setTimeout(() => { if (vivo) setFalla(true); }, 20_000);

    cargarApi().then((YT) => {
      if (!vivo || !marco.current) return;
      const r = new YT.Player(marco.current, { events: { onReady: () => { clearTimeout(espera); if (vivo) setFalla(false); } } });
      reloj = window.setInterval(() => {
        const estado = r.getPlayerState?.();
        if (estado !== REPRODUCIENDO && !(estado === TERMINADO && anterior >= 0)) { anterior = -1; return; }
        const t = r.getCurrentTime?.() ?? 0;
        const total = r.getDuration?.() ?? 0;
        if (!total) return;
        // Si avanzó más de lo que pudo sonar en este rato, es que adelantó: solo cuenta el segundo al
        // que llegó. Se compara con el reloj porque el navegador revisa menos si la pestaña está oculta.
        const ahora = performance.now();
        const posible = ((ahora - revisado) / 1000) * VELOCIDAD_MAXIMA + 1;
        const desde = anterior >= 0 && t >= anterior && t - anterior <= posible ? Math.floor(anterior) : Math.floor(t);
        for (let s = desde; s <= t; s++) segundos.add(s);
        anterior = estado === TERMINADO ? -1 : t;
        revisado = ahora;
        const lleva = Math.min(1, segundos.size / total / PARTE_NECESARIA);
        setParte(lleva);
        if (lleva >= 1) { clearInterval(reloj); terminar.current?.(); }
      }, 1000);
    }).catch(() => { if (vivo) setFalla(true); });

    return () => { vivo = false; clearTimeout(espera); clearInterval(reloj); };
  }, [id, enLinea, visto]);

  if (!enLinea) {
    return (
      <div className="rounded-2xl aspect-video max-h-64 w-full flex flex-col items-center justify-center gap-2 p-4 text-center bg-navega-solClaro text-navega-sol">
        <WifiOff className="h-12 w-12" aria-hidden="true" />
        <p className="font-bold">Para ver el video necesitas internet. Mientras tanto puedes seguir leyendo y jugar.</p>
      </div>
    );
  }

  return (
    <>
      <iframe
        ref={marco}
        src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&hl=es&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`}
        title={`Video: ${titulo}`}
        className="w-full aspect-video rounded-2xl bg-black"
        referrerPolicy="strict-origin-when-cross-origin"
        allow="encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
      {visto
        ? <p className="mt-3 flex items-center gap-2 font-bold text-navega-alga"><CircleCheck className="h-6 w-6" aria-hidden="true" /> Ya viste este video.</p>
        : falla
        ? <p className="mt-3 max-w-none font-bold text-navega-sol">El video no carga en este equipo. Cuéntale a tu docente: puede ponerlo para todo el grupo y marcarlo como visto.</p>
        : (
          <>
            <p className="mt-3 max-w-none">Míralo completo aquí mismo, sin adelantarlo, para poder presentar el examen.</p>
            <div className="mt-2 h-4 rounded-full bg-secondary overflow-hidden" role="progressbar" aria-label="Cuánto has visto del video" aria-valuenow={Math.floor(parte * 100)} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-[#0B6B4F] transition-[width]" style={{ width: `${parte * 100}%` }} />
            </div>
          </>
        )}
    </>
  );
}
