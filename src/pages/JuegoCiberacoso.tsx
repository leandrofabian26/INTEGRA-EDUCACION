import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Backpack, RotateCcw, Sailboat } from "lucide-react";
import Confeti from "@/components/Confeti";
import { Barco } from "@/components/Dibujos";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { palabrasCiberacoso } from "@/content/palabrasCiberacoso";
import { insignias } from "@/content/insignias";
import { jugar, nuevaPartida, terminada, type ProgresoJuego } from "@/lib/memoria";
import { guardarProgreso, leerProgreso, registrarEvento } from "@/lib/almacen";
import { useSesion } from "@/hooks/useSesion";

const JUEGO = "ciberacoso";
const ids = palabrasCiberacoso.map((p) => p.id);
const porId = Object.fromEntries(palabrasCiberacoso.map((p) => [p.id, p]));
// Los colores del dorso dependen del lugar en la mesa, así que no dan pistas.
const BRILLO = "radial-gradient(circle at 22% 12%, rgb(255 255 255 / .55), transparent 40%), repeating-radial-gradient(circle at 50% 130%, transparent 0 11px, rgb(255 255 255 / .16) 11px 15px)";
const DORSOS = ["#FF5C8A, #C2185B", "#A06BFF, #5B2FD6", "#2CC5E0, #0B6FB8", "#FFA63D, #E0521B", "#3AD29F, #0B7F6B"].map((c) => `linear-gradient(160deg, ${c})`);
const VER_PAREJA_MS = 1150; // incluye el vuelo al bolsillo (ver .carta.guarda)
const VER_FALLO_MS = 1300;

/* Juego de parejas: 30 cartas, 15 palabras repetidas. Las parejas se van al bolsillo. */
export default function JuegoCiberacoso() {
  const { usuario } = useSesion();
  const nombre = usuario?.usuario;
  const [progreso, setProgreso] = useState<ProgresoJuego | null>(null);
  const [abiertas, setAbiertas] = useState<number[]>([]);
  const [elegida, setElegida] = useState<string | null>(null);
  const [nuevas, setNuevas] = useState<string[]>([]);
  const bolsillo = useRef<HTMLSpanElement>(null);
  const tablero = useRef<HTMLUListElement>(null);
  const final = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!nombre) return;
    leerProgreso(nombre, JUEGO).then((p) => {
      // Una partida guardada con otras cartas (de una versión anterior) no se puede continuar.
      const sirve = p.partida?.cartas.length === ids.length * 2 && p.partida.cartas.every((id) => id in porId);
      setProgreso({ ...p, partida: sirve ? p.partida : nuevaPartida(ids) });
      registrarEvento(nombre, "abrir_juego", JUEGO);
    });
  }, [nombre]);

  const partida = progreso?.partida;
  const fin = Boolean(partida && terminada(partida) && abiertas.length === 0);

  // Con dos cartas abiertas, se cierran (o se van al bolsillo) después de un momento.
  useEffect(() => {
    if (abiertas.length < 2 || !partida) return;
    const pareja = partida.cartas[abiertas[0]] === partida.cartas[abiertas[1]];
    const t = setTimeout(() => setAbiertas([]), pareja ? VER_PAREJA_MS : VER_FALLO_MS);
    return () => clearTimeout(t);
  }, [abiertas, partida]);

  // Le dice a cada carta ganadora hacia dónde volar.
  const apuntarAlBolsillo = (posiciones: number[]) => {
    const meta = bolsillo.current?.getBoundingClientRect();
    if (!meta) return;
    for (const i of posiciones) {
      const li = tablero.current?.children[i] as HTMLElement | undefined;
      if (!li) continue;
      const c = li.getBoundingClientRect();
      li.style.setProperty("--dx", `${meta.left + meta.width / 2 - c.left - c.width / 2}px`);
      li.style.setProperty("--dy", `${meta.top + meta.height / 2 - c.top - c.height / 2}px`);
    }
  };

  useEffect(() => { if (fin) final.current?.focus(); }, [fin]);

  if (!progreso || !partida || !nombre) return <Layout><p className="text-white">Preparando las cartas…</p></Layout>;

  const voltear = (i: number) => {
    if (partida.encontradas.includes(partida.cartas[i])) return; // ya va camino al bolsillo
    if (abiertas.length !== 1) { setAbiertas([i]); return; }
    const primera = abiertas[0];
    if (primera === i) return;
    const siguiente = jugar(progreso, primera, i);
    setAbiertas([primera, i]);
    setProgreso(siguiente);
    guardarProgreso(nombre, JUEGO, siguiente);
    if (partida.cartas[primera] === partida.cartas[i]) {
      setElegida(partida.cartas[i]);
      apuntarAlBolsillo([primera, i]);
    }
    const ganadas = siguiente.insignias.filter((x) => !progreso.insignias.includes(x));
    setNuevas(ganadas);
    ganadas.forEach((x) => registrarEvento(nombre, "insignia", x));
    if (siguiente.partida && terminada(siguiente.partida)) {
      registrarEvento(nombre, "juego_completado", `${JUEGO}: ${siguiente.partida.puntos} puntos, ${siguiente.partida.intentos} intentos`);
    }
  };

  const reiniciar = () => {
    const siguiente = { ...progreso, partida: nuevaPartida(ids) };
    setProgreso(siguiente);
    setAbiertas([]); setElegida(null); setNuevas([]);
    guardarProgreso(nombre, JUEGO, siguiente);
  };

  const palabra = elegida ? porId[elegida] : null;

  return (
    <Layout ancho="max-w-[1200px]">
      <div className="lg:flex items-center justify-between gap-6">
        <div className="mb-3 text-white">
          <Link to="/temas/ciberacoso" className="inline-flex items-center gap-2 text-white"><ArrowLeft className="h-5 w-5" aria-hidden="true" /> Volver al nivel 1</Link>
          <h1>Parejas contra el ciberacoso</h1>
        </div>

        <dl className="grid grid-cols-3 gap-2 md:gap-3 mb-3 text-center lg:w-[24rem] shrink-0">
          {[["Puntos", partida.puntos], ["Parejas", `${partida.encontradas.length} de ${ids.length}`], ["Intentos", partida.intentos]].map(([t, v]) => (
            <div key={t} className="vidrio rounded-2xl px-2 py-1.5">
              <dt className="text-[0.9rem]">{t}</dt><dd key={v} className="late font-titulo text-[1.35rem] leading-tight text-primary">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Se queda a la vista mientras se baja por las cartas en el celular. */}
      <div className="vidrio sticky top-2 z-30 rounded-3xl px-3 py-2 mb-3 min-h-[4.6rem] flex items-center gap-3 leading-snug">
        <span ref={bolsillo} key={partida.encontradas.length} className="late shrink-0 grid place-items-center h-12 w-12 rounded-2xl text-white bg-gradient-to-b from-[#FF8A3D] to-[#D9480F] [animation-delay:1s]">
          <Backpack className="h-7 w-7" aria-hidden="true" />
        </span>
        <div role="status">
          {nuevas.length > 0 && (
            <p className="max-w-none font-bold text-navega-sol">
              ¡Ganaste {nuevas.length === 1 ? "la insignia" : "las insignias"} {insignias.filter((x) => nuevas.includes(x.id)).map((x) => `«${x.titulo}»`).join(" y ")}!
            </p>
          )}
          <p className="max-w-none">
            {palabra ? <><strong>{palabra.texto}:</strong> {palabra.significado}</> : "Voltea dos cartas. Si tienen la misma palabra, se van a tu bolsillo y aquí verás qué significa."}
          </p>
        </div>
      </div>

      {fin ? (
        <section ref={final} tabIndex={-1} className="panel entra relative mb-5 text-center flex flex-col items-center">
          <Confeti />
          <Barco className="flota h-36 mb-2" />
          <h2 className="mb-2 text-[1.8rem] text-primary">¡Encontraste las {ids.length} parejas!</h2>
          <p className="mb-5">Hiciste {partida.puntos} puntos en {partida.intentos} intentos.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="lg" onClick={reiniciar}><RotateCcw aria-hidden="true" /> Jugar otra vez</Button>
            <Link to="/logros" className="btn-secundario">Ver mis logros</Link>
          </div>
        </section>
      ) : (
        <ul ref={tablero} className="grid grid-cols-5 lg:grid-cols-6 gap-1.5 md:gap-2.5 mb-4" aria-label="Cartas">
          {partida.cartas.map((id, i) => {
            const abierta = abiertas.includes(i);
            const guardada = partida.encontradas.includes(id);
            if (guardada && !abierta) return <li key={i} className="alto-carta rounded-2xl border-2 border-dashed border-white/30" aria-label={`Lugar ${i + 1}, vacío`} />;
            const { texto, color, icono: Icono } = porId[id];
            const estado = !abierta ? "carta-tapada" : guardada ? "abierta guarda" : abiertas.length === 2 ? "abierta falla" : "abierta";
            return (
              <li key={i} className="[container-type:inline-size]">
                <button
                  type="button"
                  onClick={() => voltear(i)}
                  aria-label={abierta ? `Carta ${i + 1}: ${texto}` : `Carta ${i + 1}, tapada`}
                  className={`carta relative w-full alto-carta rounded-2xl flex flex-col items-center justify-center gap-1 font-bold text-white ${estado}`}
                  style={{ background: abierta ? color : `${BRILLO}, ${DORSOS[(i * 7) % DORSOS.length]}` }}
                >
                  {abierta
                    ? <><Icono className="h-9 w-9 lg:h-11 lg:w-11" aria-hidden="true" /><span style={{ fontSize: `min(1.25rem, ${Math.floor(150 / texto.length)}cqw)` }}>{texto}</span></>
                    : <Sailboat className="h-9 w-9 lg:h-11 lg:w-11" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <section className="panel" aria-label="Mi bolsillo">
        <h2 className="mb-1">Mi bolsillo</h2>
        <p className="max-w-none mb-3">{partida.encontradas.length ? "Toca una palabra para recordar qué significa." : "Aquí se guardan las parejas que encuentres."}</p>
        <ul className="flex flex-wrap gap-2">
          {partida.encontradas.map((id) => {
            const { texto, color, icono: Icono } = porId[id];
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => setElegida(id)}
                  aria-pressed={elegida === id}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 min-h-[2.75rem] font-bold text-white transition-transform hover:scale-105 ${elegida === id ? "ring-4 ring-[#FFD23F]" : ""}`}
                  style={{ background: color }}
                >
                  <Icono className="h-5 w-5" aria-hidden="true" /> {texto}
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </Layout>
  );
}
