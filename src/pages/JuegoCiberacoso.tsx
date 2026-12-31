import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Backpack, RotateCcw } from "lucide-react";
import Confeti from "@/components/Confeti";
import { Barco } from "@/components/Dibujos";
import { Pictograma, tonoDorso } from "@/components/Pictogramas";
import LayoutJuego from "@/components/layout/LayoutJuego";
import { Button } from "@/components/ui/button";
import { palabrasCiberacoso } from "@/content/palabrasCiberacoso";
import { insignias } from "@/content/insignias";
import { jugar, nuevaPartida, terminada } from "@/lib/memoria";
import type { ProgresoJuego } from "@/lib/progresos";
import { guardarProgreso, leerProgreso, registrarEvento } from "@/lib/almacen";
import { sonar } from "@/lib/sonidos";
import { useSesion } from "@/hooks/useSesion";

const JUEGO = "ciberacoso";
const ids = palabrasCiberacoso.map((p) => p.id);
const porId = Object.fromEntries(palabrasCiberacoso.map((p) => [p.id, p]));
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
    // Primero se oye la carta y después si era la pareja o no.
    const s = setTimeout(() => sonar(pareja ? "acierto" : "fallo"), 260);
    const b = pareja ? setTimeout(() => sonar("bolsillo"), 850) : undefined;
    return () => { clearTimeout(t); clearTimeout(s); clearTimeout(b); };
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

  const acabaDeGanar = useRef(false);
  useEffect(() => {
    if (!fin) return;
    final.current?.focus();
    // Al abrir una partida que ya estaba terminada no suena.
    if (acabaDeGanar.current) sonar("victoria");
    acabaDeGanar.current = false;
  }, [fin]);
  useEffect(() => {
    if (!nuevas.length) return;
    const t = setTimeout(() => sonar("insignia"), acabaDeGanar.current ? 2700 : 1500); // después del acierto o de la victoria
    return () => clearTimeout(t);
  }, [nuevas]);

  if (!progreso || !partida || !nombre) return <p className="p-8 text-white">Preparando las cartas…</p>;

  const voltear = (i: number) => {
    if (partida.encontradas.includes(partida.cartas[i])) return; // ya va camino al bolsillo
    if (abiertas.length !== 1) { sonar("voltear"); setAbiertas([i]); return; }
    const primera = abiertas[0];
    if (primera === i) return;
    sonar("voltear");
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
      acabaDeGanar.current = true;
      registrarEvento(nombre, "juego_completado", `${JUEGO}: ${siguiente.partida.puntos} puntos, ${siguiente.partida.intentos} intentos`);
    }
  };

  const reiniciar = () => {
    sonar("barajar");
    const siguiente = { ...progreso, partida: nuevaPartida(ids) };
    setProgreso(siguiente);
    setAbiertas([]); setElegida(null); setNuevas([]);
    guardarProgreso(nombre, JUEGO, siguiente);
  };

  const marcador = [["Puntos", partida.puntos], ["Parejas", `${partida.encontradas.length} de ${ids.length}`], ["Intentos", partida.intentos]].map(([t, v]) => (
    <div key={t} className="vidrio rounded-2xl px-2 py-1">
      <dt className="text-[0.85rem] leading-tight">{t}</dt><dd key={v} className="late font-titulo text-[1.25rem] leading-tight text-primary">{v}</dd>
    </div>
  ));
  const palabra = elegida ? porId[elegida] : null;

  return (
    <LayoutJuego cabecera={(
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 lg:gap-6">
        <div className="text-white">
          <Link to="/temas/ciberacoso" className="inline-flex items-center gap-1 text-white text-[0.95rem]"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Volver al nivel 1</Link>
          <h1 className="text-[1.25rem] md:text-[1.8rem]">Parejas contra el ciberacoso</h1>
        </div>
        <dl className="hidden lg:grid grid-cols-3 gap-2 text-center w-[24rem] shrink-0">{marcador}</dl>
      </div>
    )}>
      <dl className="grid lg:hidden grid-cols-3 gap-2 mb-2 text-center">{marcador}</dl>

      {/* Se queda a la vista mientras se baja por las cartas en el celular. */}
      <div className="vidrio sticky top-2 z-30 rounded-3xl px-3 py-2 mb-2.5 min-h-[4rem] flex items-center gap-3 leading-snug">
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
            <Link to="/temas/ciberacoso" className="btn-principal">Seguir al examen</Link>
            <Link to="/logros" className="btn-secundario">Ver mis logros</Link>
          </div>
        </section>
      ) : (
        <ul ref={tablero} className="tablero grid gap-1.5 md:gap-2.5 mb-4" aria-label="Cartas">
          {partida.cartas.map((id, i) => {
            const abierta = abiertas.includes(i);
            const guardada = partida.encontradas.includes(id);
            if (guardada && !abierta) return <li key={i} className="alto-carta rounded-2xl border-2 border-dashed border-white/40 grid place-items-center font-titulo text-[1.3rem] text-white/50" aria-label={`Lugar ${i + 1}, vacío`}>{i + 1}</li>;
            const { texto, color, icono: Icono } = porId[id];
            const estado = !abierta ? "carta-tapada" : guardada ? "abierta guarda" : abiertas.length === 2 ? "abierta falla" : "abierta";
            return (
              <li key={i} className="[container-type:inline-size]">
                <button
                  type="button"
                  onClick={() => voltear(i)}
                  aria-label={abierta ? `Carta ${i + 1}: ${texto}` : `Carta ${i + 1}, tapada`}
                  className={`carta relative w-full alto-carta rounded-2xl flex flex-col items-center justify-center gap-1 font-bold ${abierta ? "text-white" : ""} ${estado}`}
                  style={abierta ? { background: color } : tonoDorso(i)}
                >
                  {abierta
                    ? <><span className="absolute top-1.5 left-2.5 font-titulo text-[0.95rem] leading-none opacity-90">{i + 1}</span><Icono className="h-9 w-9 lg:h-14 lg:w-14" aria-hidden="true" /><span style={{ fontSize: `min(1.4rem, ${Math.floor(150 / texto.length)}cqw)` }}>{texto}</span></>
                    : <><Pictograma lugar={i} className="w-[62%] max-w-[5.5rem] flex-1 min-h-0 mt-1.5" /><span className="font-titulo text-[1.35rem] md:text-[1.7rem] leading-none mb-1.5">{i + 1}</span></>}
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
    </LayoutJuego>
  );
}
