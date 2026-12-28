import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Backpack, RotateCcw, Sailboat, Trophy } from "lucide-react";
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
const VER_PAREJA_MS = 900;
const VER_FALLO_MS = 1300;

/* Juego de parejas: 50 cartas, 25 palabras repetidas. Las parejas se van al bolsillo. */
export default function JuegoCiberacoso() {
  const { usuario } = useSesion();
  const nombre = usuario?.usuario;
  const [progreso, setProgreso] = useState<ProgresoJuego | null>(null);
  const [abiertas, setAbiertas] = useState<number[]>([]);
  const [elegida, setElegida] = useState<string | null>(null);
  const [nuevas, setNuevas] = useState<string[]>([]);
  const final = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!nombre) return;
    leerProgreso(nombre, JUEGO).then((p) => {
      setProgreso({ ...p, partida: p.partida ?? nuevaPartida(ids) });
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

  useEffect(() => { if (fin) final.current?.focus(); }, [fin]);

  if (!progreso || !partida || !nombre) return <Layout><p>Preparando las cartas…</p></Layout>;

  const voltear = (i: number) => {
    if (abiertas.length !== 1) { setAbiertas([i]); return; }
    const primera = abiertas[0];
    if (primera === i) return;
    const siguiente = jugar(progreso, primera, i);
    setAbiertas([primera, i]);
    setProgreso(siguiente);
    guardarProgreso(nombre, JUEGO, siguiente);
    if (partida.cartas[primera] === partida.cartas[i]) setElegida(partida.cartas[i]);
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
      <h1 className="mb-1">Parejas contra el ciberacoso</h1>
      <p className="mb-4">Voltea dos cartas. Si tienen la misma palabra, se van a tu bolsillo.</p>

      <dl className="grid grid-cols-3 gap-3 mb-4 text-center">
        {[["Puntos", partida.puntos], ["Parejas", `${partida.encontradas.length} de ${ids.length}`], ["Intentos", partida.intentos]].map(([t, v]) => (
          <div key={t} className="rounded-lg border-2 border-border bg-card px-2 py-2">
            <dt className="text-base">{t}</dt><dd className="text-[1.3rem] font-bold leading-tight">{v}</dd>
          </div>
        ))}
      </dl>

      {/* Se queda a la vista mientras se baja por las cartas en el celular. */}
      <div role="status" className="sticky top-0 z-30 rounded-lg border-2 border-navega-sol bg-navega-solClaro px-4 py-2 mb-4 min-h-[4.4rem] flex flex-col justify-center text-base leading-snug">
        {nuevas.length > 0 && (
          <p className="max-w-none font-bold text-navega-sol">
            ¡Ganaste {nuevas.length === 1 ? "la insignia" : "las insignias"} {insignias.filter((x) => nuevas.includes(x.id)).map((x) => `«${x.titulo}»`).join(" y ")}!
          </p>
        )}
        <p className="max-w-none">
          {palabra ? <><strong>{palabra.texto}:</strong> {palabra.significado}</> : "Cuando encuentres una pareja, aquí verás qué significa."}
        </p>
      </div>

      {fin ? (
        <section ref={final} tabIndex={-1} className="panel border-navega-alga bg-navega-algaClaro mb-6 text-center flex flex-col items-center">
          <Trophy className="h-16 w-16 text-navega-alga mb-3" aria-hidden="true" />
          <h2 className="mb-2">¡Encontraste las 25 parejas!</h2>
          <p className="mb-5">Hiciste {partida.puntos} puntos en {partida.intentos} intentos.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="lg" onClick={reiniciar}><RotateCcw aria-hidden="true" /> Jugar otra vez</Button>
            <Link to="/logros" className="btn-secundario">Ver mis logros</Link>
          </div>
        </section>
      ) : (
        <ul className="grid grid-cols-5 lg:grid-cols-10 gap-1.5 md:gap-2 mb-4" aria-label="Cartas">
          {partida.cartas.map((id, i) => {
            const abierta = abiertas.includes(i);
            const guardada = partida.encontradas.includes(id);
            if (guardada && !abierta) return <li key={i} className="h-[4.2rem] rounded-lg border-2 border-dashed border-border" aria-label={`Lugar ${i + 1}, vacío`} />;
            const texto = porId[id].texto;
            return (
              <li key={i} className="[container-type:inline-size]">
                <button
                  type="button"
                  onClick={() => voltear(i)}
                  aria-label={abierta ? `Carta ${i + 1}: ${texto}` : `Carta ${i + 1}, tapada`}
                  className={`w-full h-[4.2rem] rounded-lg border-2 flex items-center justify-center font-bold ${
                    guardada ? "bg-navega-algaClaro border-navega-alga text-navega-alga"
                      : abierta ? "bg-navega-solClaro border-navega-sol text-foreground"
                        : "bg-primary border-primary text-white hover:bg-[#05425d]"
                  }`}
                >
                  {abierta
                    ? <span style={{ fontSize: `min(1rem, ${Math.floor(150 / texto.length)}cqw)` }}>{texto}</span>
                    : <Sailboat className="h-6 w-6" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <section className="panel p-4 bg-navega-solClaro border-navega-sol" aria-label="Mi bolsillo">
        <h2 className="flex items-center gap-2 mb-2"><Backpack className="h-7 w-7" aria-hidden="true" /> Mi bolsillo</h2>
        <p className="max-w-none mb-3">{partida.encontradas.length ? "Toca una palabra para recordar qué significa." : "Aquí se guardan las parejas que encuentres."}</p>
        <ul className="flex flex-wrap gap-2">
          {partida.encontradas.map((id) => (
            <li key={id}>
              <button type="button" onClick={() => setElegida(id)} aria-pressed={elegida === id} className={`rounded-md border-2 border-navega-sol px-3 min-h-[2.75rem] font-bold ${elegida === id ? "bg-navega-sol text-white" : "bg-card"}`}>
                {porId[id].texto}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </Layout>
  );
}
