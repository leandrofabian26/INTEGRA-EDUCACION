import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Check, Lightbulb, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Actividad } from "@/content/selva";
import { barajar, letrasParaEscoger } from "@/lib/selva";

const COLORES = ["#1450b8", "#8a2be0", "#0b6b4f"];
const ficha = "rounded-2xl border-[3px] px-4 py-3 min-h-[3.25rem] text-left font-bold leading-snug transition-transform active:scale-95 disabled:cursor-default";
const colorDe = (respondida: boolean, buena: boolean, escogida: boolean) =>
  !respondida ? "border-[#b9c4ee] bg-white hover:border-primary" : buena ? "border-[#0b6b4f] bg-navega-algaClaro text-navega-alga" : escogida ? "border-[#b3123f] bg-[#ffe9ee] text-[#8f1034]" : "border-[#dfe4f5] bg-white text-muted-foreground";

type Parte<A> = { a: A; respondida: boolean; alResponder: (bien: boolean) => void };

/* Una pregunta con opciones o la palabra que falta: se responde con un toque o con los números 1 a 4. */
function Opciones({ a, respondida, alResponder }: Parte<Extract<Actividad, { opciones: string[] }>>) {
  const opciones = useMemo(() => barajar(a.opciones), [a]);
  const [escogida, setEscogida] = useState<string | null>(null);
  const escoger = (o: string) => { if (escogida) return; setEscogida(o); alResponder(o === a.opciones[0]); };
  const actual = useRef(escoger);
  actual.current = escoger;
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => { const o = opciones[Number(e.key) - 1]; if (o) actual.current(o); };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [opciones]);

  return (
    <>
      {a.tipo === "opcion"
        ? <h3 className="mb-4 text-[1.3rem]">{a.pregunta}</h3>
        : <h3 className="mb-4 text-[1.3rem] leading-relaxed">{a.frase.split("___")[0]}<span className={`inline-block min-w-[7rem] px-2 border-b-4 text-center ${respondida ? "border-[#0b6b4f] text-navega-alga" : "border-primary"}`}>{respondida ? a.opciones[0] : "?"}</span>{a.frase.split("___")[1]}</h3>}
      <div className="grid gap-2.5 sm:grid-cols-2">
        {opciones.map((o, i) => (
          <button key={o} type="button" disabled={respondida} onClick={() => escoger(o)} className={`${ficha} flex items-center gap-3 ${colorDe(respondida, o === a.opciones[0], o === escogida)}`}>
            <span className="grid place-items-center h-8 w-8 shrink-0 rounded-full bg-primary text-white font-titulo" aria-hidden="true">{respondida && o === a.opciones[0] ? <Check className="h-5 w-5" /> : respondida && o === escogida ? <X className="h-5 w-5" /> : i + 1}</span>{o}
          </button>
        ))}
      </div>
    </>
  );
}

/* Primero se toca una palabra y después su pareja. */
function Combinar({ a, respondida, alResponder }: Parte<Extract<Actividad, { tipo: "combinar" }>>) {
  const palabras = useMemo(() => barajar(a.pares.map((p) => p[0])), [a]);
  const parejas = useMemo(() => barajar(a.pares.map((p) => p[1])), [a]);
  const [elegida, setElegida] = useState<string | null>(null);
  const [unidas, setUnidas] = useState<Record<string, string>>({});
  const buenas = Object.fromEntries(a.pares);
  const vista = respondida ? buenas : unidas;
  const color = (palabra?: string) => (palabra ? COLORES[palabras.indexOf(palabra)] : undefined);

  const unir = (pareja: string) => {
    if (!elegida || respondida) return;
    const nuevas = { ...Object.fromEntries(Object.entries(unidas).filter(([, p]) => p !== pareja)), [elegida]: pareja };
    setUnidas(nuevas);
    setElegida(null);
    if (Object.keys(nuevas).length === a.pares.length) alResponder(a.pares.every(([p, s]) => nuevas[p] === s));
  };
  const caja = (c?: string) => (c ? { borderColor: c, background: c, color: "#fff" } : undefined);
  const numero = (palabra?: string) => (palabra ? <span className="grid place-items-center h-7 w-7 shrink-0 rounded-full bg-white text-primary font-titulo">{palabras.indexOf(palabra) + 1}</span> : null);

  return (
    <>
      <h3 className="mb-1 text-[1.3rem]">{a.pregunta}</h3>
      <p className="mb-3">{respondida ? "Así quedan bien unidas:" : elegida ? `Ahora toca la pareja de «${elegida}».` : "Toca una palabra y después su pareja."}</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-2.5">
          {palabras.map((p) => (
            <button key={p} type="button" disabled={respondida} aria-pressed={elegida === p} onClick={() => setElegida(p)} className={`${ficha} flex items-center gap-2 bg-white ${elegida === p ? "ring-4 ring-[#ffd23f] border-primary" : "border-[#b9c4ee]"}`} style={caja(vista[p] ? color(p) : undefined)}>{vista[p] && numero(p)}{p}</button>
          ))}
        </div>
        <div className="grid gap-2.5">
          {parejas.map((s) => {
            const p = Object.keys(vista).find((x) => vista[x] === s);
            return <button key={s} type="button" disabled={respondida || !elegida} onClick={() => unir(s)} className={`${ficha} flex items-center gap-2 bg-white border-[#b9c4ee]`} style={caja(color(p))}>{numero(p)}{s}</button>;
          })}
        </div>
      </div>
    </>
  );
}

/* Faltan letras de la palabra: se llenan en orden tocándolas. */
function Letras({ a, respondida, alResponder }: Parte<Extract<Actividad, { tipo: "letras" }>>) {
  const letras = useMemo(() => letrasParaEscoger(a), [a]);
  const [usadas, setUsadas] = useState<number[]>([]);
  const poner = (i: number) => {
    if (respondida || usadas.includes(i)) return;
    const nuevas = [...usadas, i];
    setUsadas(nuevas);
    if (nuevas.length === a.faltan.length) alResponder(a.faltan.every((lugar, n) => a.palabra[lugar] === letras[nuevas[n]]));
  };
  return (
    <>
      <h3 className="mb-1 text-[1.3rem]">Completa la palabra</h3>
      <p className="mb-3 text-[1.1rem]">{a.pista}</p>
      <p className="flex flex-wrap justify-center gap-1.5 mb-4 max-w-none" aria-label={respondida ? a.palabra : `Palabra de ${a.palabra.length} letras, faltan ${a.faltan.length}`}>
        {[...a.palabra].map((l, i) => {
          const hueco = a.faltan.indexOf(i);
          const puesta = hueco < 0 || respondida ? l : usadas[hueco] === undefined ? "" : letras[usadas[hueco]];
          return <span key={i} aria-hidden="true" className={`grid place-items-center h-11 w-9 sm:h-14 sm:w-11 rounded-xl border-[3px] font-titulo text-[1.5rem] ${hueco < 0 ? "border-[#dfe4f5] bg-white" : respondida ? "border-[#0b6b4f] bg-navega-algaClaro text-navega-alga" : "border-primary bg-[#eef2ff] text-primary"}`}>{puesta}</span>;
        })}
      </p>
      {!respondida && (
        <div className="flex flex-wrap justify-center gap-2.5">
          {letras.map((l, i) => <button key={i} type="button" disabled={usadas.includes(i)} onClick={() => poner(i)} aria-label={`Letra ${l}`} className="grid place-items-center h-14 w-14 rounded-2xl bg-primary text-white font-titulo text-[1.6rem] active:scale-90 transition-transform disabled:opacity-30">{l}</button>)}
          <Button variant="outline" className="h-14" disabled={!usadas.length} onClick={() => setUsadas(usadas.slice(0, -1))}>Borrar</Button>
        </div>
      )}
    </>
  );
}

/* La pausa con una actividad. Si se equivoca, ve la respuesta correcta y sigue: no pierde nada. */
export default function ActividadSelva({ actividad, final, alResponder, alSeguir }: { actividad: Actividad; final: boolean; alResponder: (bien: boolean) => void; alSeguir: () => void }) {
  const [bien, setBien] = useState<boolean | null>(null);
  const seccion = useRef<HTMLElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  useEffect(() => { seccion.current?.focus(); }, []);
  useEffect(() => { if (bien !== null) boton.current?.focus(); }, [bien]);
  const responder = (b: boolean) => { setBien(b); alResponder(b); };
  const partes = { respondida: bien !== null, alResponder: responder };

  return (
    <section ref={seccion} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Pausa para pensar" className="panel relative z-20 max-w-2xl mx-auto mt-2 outline-none">
      <p className="mb-2 inline-flex items-center gap-2 rounded-full bg-navega-solClaro text-navega-sol font-bold px-4 py-1"><Lightbulb className="h-5 w-5" aria-hidden="true" /> {final ? "Última pausa para pensar" : "Pausa para pensar"}</p>
      {actividad.tipo === "combinar" ? <Combinar a={actividad} {...partes} /> : actividad.tipo === "letras" ? <Letras a={actividad} {...partes} /> : <Opciones a={actividad} {...partes} />}
      <div role="status">
        {bien !== null && (
          <div className={`mt-4 rounded-2xl p-4 ${bien ? "bg-navega-algaClaro" : "bg-navega-solClaro"}`}>
            <p className={`font-titulo text-[1.25rem] ${bien ? "text-navega-alga" : "text-navega-sol"}`}>{bien ? "¡Muy bien! Ganas un corazón y 50 puntos." : "Casi. Mira la respuesta correcta."}</p>
            <p>{actividad.explicacion}</p>
          </div>
        )}
      </div>
      {bien !== null && <Button ref={boton} size="lg" className="mt-4" onClick={alSeguir}><ArrowRight aria-hidden="true" /> {final ? "Terminar" : "Seguir jugando"}</Button>}
    </section>
  );
}
