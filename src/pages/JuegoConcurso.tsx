import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Hand, Mic, Pause, Phone, Play, RefreshCw, RotateCcw, ShieldCheck, Star, Users, X, type LucideIcon } from "lucide-react";
import "@/concurso.css";
import Confeti from "@/components/Confeti";
import { concursantes, Personaje, Publico, type Animo, type IdConcursante } from "@/components/Concursantes";
import LayoutJuego from "@/components/layout/LayoutJuego";
import { Button } from "@/components/ui/button";
import { insigniasConcurso } from "@/content/insignias";
import { temas } from "@/content/temas";
import type { Pregunta } from "@/content/concurso";
import {
  anotarVista, armarPartida, barajar, ganadoCon, grupoDe, llamarAmigo, PREMIOS, puntosAlTerminar, quedan, quitarMitad, seguroDe, SEGUROS, servir, terminarConcurso, TIEMPO, votarPublico,
  type EnJuego, type Final, type IdAyuda, type ResultadoConcurso,
} from "@/lib/concurso";
import type { ProgresoConcurso } from "@/lib/progresos";
import { sonar } from "@/lib/sonidos";
import { guardarProgreso, leerProgreso, registrarEvento } from "@/lib/almacen";
import { useSesion } from "@/hooks/useSesion";

const JUEGO = "desinformacion";
const LETRAS = ["A", "B", "C", "D"];
const TOTAL = PREMIOS.length;
/* Solo en desarrollo: con ?prueba en la dirección, la opción correcta lleva una marca para las pruebas. */
const enPrueba = import.meta.env.DEV && new URLSearchParams(location.search).has("prueba");

type Fase = "inicio" | "repaso" | "pregunta" | "ayuda" | "suspenso" | "revelada" | "pausa" | "retiro" | "final";
type Dicho = { quien: "tucan" | "robot"; texto: string; n: number };

const ayudas: { id: IdAyuda; nombre: string; que: string; icono?: LucideIcon }[] = [
  { id: "mitad", nombre: "50:50", que: "Quita dos opciones malas." },
  { id: "amigo", nombre: "Llamar a un amigo", que: "El robot Chispa te da la respuesta o descarta una mala.", icono: Phone },
  { id: "publico", nombre: "Público", que: "El público vota. Ojo: a veces la mayoría se equivoca.", icono: Users },
  { id: "cambio", nombre: "Cambiar pregunta", que: "Sale otra pregunta y el reloj vuelve a empezar.", icono: RefreshCw },
  { id: "doble", nombre: "Doble oportunidad", que: "Si fallas en esta pregunta, puedes intentar otra vez." },
  { id: "presentador", nombre: "Presentador", que: "Don Tucán te da una pista.", icono: Mic },
];

const ORDINALES = ["", "primer", "segundo", "tercer"];
const PRISA = 10; // segundos: desde aquí el reloj suena el doble de rápido

const alAzar = (lista: string[]) => barajar(lista)[0];
const saludos = ["Respira hondo y lee con calma.", "¡Ojo, que esta tiene truco!", "Mi pico no dice nada… ¡todavía!", "¿La sabes o te suena?", "Silencio en la selva, por favor.", "Me tiemblan hasta las plumas."];
const aciertos = ["¡Correctísimo! ¡Casi se me cae el sombrero!", "¡Eso, eso! ¡Qué olfato de detective!", "¡Respuesta correcta! ¡El público enloquece!", "¡Bien! Ni yo la tenía tan clara."];
const fallos = ["¡Ay, mi pico! Esa no era.", "¡Uy! Por poquito. Mira cuál era.", "¡Plumas y replumas! No era esa."];

function Reloj({ segundos, total }: { segundos: number; total: number }) {
  const apura = segundos <= 10;
  return (
    <div className={`reloj relative h-16 w-16 md:h-[4.5rem] md:w-[4.5rem] shrink-0 ${apura ? "apura" : ""}`} role="timer" aria-label={`Quedan ${segundos} segundos`}>
      <svg viewBox="0 0 80 80" className="h-full w-full" aria-hidden="true">
        <circle cx="40" cy="40" r="37" fill="#fff" /><circle cx="40" cy="40" r="32" fill="none" stroke="#dfe4f5" strokeWidth="9" />
        <circle className="reloj-aro" cx="40" cy="40" r="32" fill="none" stroke={apura ? "#d6204f" : "#0f9d6a"} strokeWidth="9" strokeLinecap="round" strokeDasharray="201" strokeDashoffset={201 * (1 - Math.min(1, segundos / total))} />
      </svg>
      <span className={`absolute inset-0 grid place-items-center font-titulo text-[1.5rem] md:text-[1.8rem] tabular-nums ${apura ? "text-[#b3123f]" : "text-foreground"}`} aria-hidden="true">{segundos}</span>
    </div>
  );
}

/* Los 15 premios, del más alto al más bajo. Solo en pantallas anchas. */
function Escalera({ actual, buenas }: { actual: number; buenas: number }) {
  return (
    <ol className="hidden lg:flex flex-col-reverse gap-[3px] w-48 shrink-0 rounded-3xl border-[3px] border-white/50 bg-[#1a0b4d]/85 p-2.5 text-white font-bold" aria-label="Premios">
      {PREMIOS.map((premio, i) => {
        const seguro = SEGUROS.includes(i + 1);
        return (
          <li key={premio} aria-current={i === actual ? "step" : undefined} className={`flex items-center gap-2 rounded-full px-3 leading-[1.6] tabular-nums ${i === actual ? "bg-[#ffcf4a] text-[#231942]" : i < buenas ? "bg-[#0f7a50]" : ""}`}>
            <span className="w-6 text-right opacity-90">{i + 1}</span><span className={`flex-1 text-right ${seguro && i !== actual ? "text-[#ffe07a]" : ""}`}>{premio}</span>
            <span className="w-5">{i < buenas ? <Check className="h-4 w-4" aria-label="lograda" /> : seguro ? <ShieldCheck className="h-4 w-4" aria-label="seguro" /> : i === TOTAL - 1 ? <Star className="h-4 w-4 fill-current" aria-hidden="true" /> : null}</span>
          </li>
        );
      })}
    </ol>
  );
}

/* Juego de Noticias falsas: concurso de 15 preguntas con reloj y seis ayudas. */
export default function JuegoConcurso() {
  const { usuario } = useSesion();
  const nombre = usuario?.usuario;
  const [progreso, setProgreso] = useState<ProgresoConcurso | null>(null);
  const alDia = useRef<ProgresoConcurso | null>(null);
  const [apodo, setApodo] = useState("");
  const [personaje, setPersonaje] = useState<IdConcursante>("mico");
  const [fase, setFase] = useState<Fase>("inicio");
  const [q, setQ] = useState<EnJuego | null>(null);
  const [numero, setNumero] = useState(0);          // pregunta actual, contando desde 0
  const [elegida, setElegida] = useState<number | null>(null);
  const [segundos, setSegundos] = useState(TIEMPO);
  const [usadas, setUsadas] = useState<IdAyuda[]>([]);
  const [votos, setVotos] = useState<number[] | null>(null);
  const [doble, setDoble] = useState(false);
  const [dicho, setDicho] = useState<Dicho>({ quien: "tucan", texto: "", n: 0 });
  const [revelado, setRevelado] = useState<"bien" | "mal" | "tiempo" | null>(null);
  const [resultado, setResultado] = useState<ResultadoConcurso | null>(null);
  const [nuevas, setNuevas] = useState<string[]>([]);
  const partida = useRef<ReturnType<typeof armarPartida> | null>(null);
  const restante = useRef(TIEMPO * 1000);
  const espera = useRef<ReturnType<typeof setTimeout>>();
  const definitiva = useRef<HTMLButtonElement>(null);
  const seguir = useRef<HTMLButtonElement>(null);
  const tarjeta = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!nombre) return;
    setApodo(nombre);
    leerProgreso(nombre, JUEGO).then((p) => { alDia.current = p; setProgreso(p); });
    registrarEvento(nombre, "abrir_juego", JUEGO);
  }, [nombre]);
  useEffect(() => () => clearTimeout(espera.current), []);

  const guardar = (p: ProgresoConcurso) => { alDia.current = p; setProgreso(p); if (nombre) guardarProgreso(nombre, JUEGO, p); };
  const decir = (texto: string, quien: Dicho["quien"] = "tucan") => setDicho((d) => ({ quien, texto, n: d.n + 1 }));
  const despues = (ms: number, f: () => void) => { clearTimeout(espera.current); espera.current = setTimeout(f, ms); };

  const mostrar = (p: Pregunta, i: number, frase?: string, cambiada = false) => {
    if (!alDia.current) return;
    guardar({ ...alDia.current, vistas: anotarVista(alDia.current.vistas, p) });
    setQ(servir(p)); setNumero(i); setElegida(null); setVotos(null); setDoble(false); setRevelado(null);
    restante.current = TIEMPO * 1000; setSegundos(TIEMPO);
    decir(frase ?? (i === TOTAL - 1 ? "¡La última pregunta! ¡No me desmayo porque soy un profesional!" : alAzar(saludos)));
    // Las de repaso se anuncian con la pantalla roja; al cambiar una por otra ya no hace falta.
    if (p.repaso && !cambiada) { sonar("recuerdo"); return setFase("repaso"); }
    if (i > 0) sonar("pregunta");
    setFase("pregunta");
  };

  const empezar = () => {
    if (!alDia.current) return;
    sonar("salida");
    const nombreLimpio = apodo.trim() || nombre || "";
    setApodo(nombreLimpio);
    partida.current = armarPartida(alDia.current.vistas);
    setUsadas([]); setResultado(null); setNuevas([]);
    mostrar(partida.current.turno[0], 0, `¡Luces, cámara, selva! ¡Un aplauso para ${nombreLimpio}!`);
  };

  /* Cierra la partida y guarda. `buenas` es cuántas preguntas respondió bien. */
  const cerrar = (final: Final, buenas: number) => {
    if (!nombre || !alDia.current) return;
    const antes = alDia.current;
    const r: ResultadoConcurso = { final, buenas, ayudas: usadas.length, puntos: puntosAlTerminar(final, buenas) };
    const siguiente = terminarConcurso(antes, r);
    const ganadas = siguiente.insignias.filter((x) => !antes.insignias.includes(x));
    guardar(siguiente);
    setResultado(r); setNuevas(ganadas);
    if (final === "gano") sonar("victoria");
    if (ganadas.length) setTimeout(() => sonar("insignia"), 1500);
    ganadas.forEach((x) => registrarEvento(nombre, "insignia", x));
    registrarEvento(nombre, final === "gano" ? "juego_completado" : "partida_terminada", `${JUEGO}: ${final}, ${buenas} de ${TOTAL} preguntas bien, ${r.puntos} puntos, ${r.ayudas} ayudas`);
  };

  const revelar = (como: "bien" | "mal" | "tiempo") => {
    if (!q || !nombre || !alDia.current) return;
    const bien = como === "bien";
    guardar({ ...alDia.current, respondidas: alDia.current.respondidas + 1, acertadas: alDia.current.acertadas + (bien ? 1 : 0) });
    registrarEvento(nombre, "actividad", `${JUEGO}: ${q.pregunta.id}, ${bien ? "bien" : como === "tiempo" ? "sin tiempo" : "por repasar"}`);
    setRevelado(como);
    if (como === "tiempo") sonar("timbre"); else if (!bien) sonar("fallo"); else if (numero < TOTAL - 1) sonar("acierto"); // la última trae la victoria
    decir(bien ? alAzar(aciertos) : como === "tiempo" ? "¡Riiing! Se acabó el tiempo. Mira cuál era." : alAzar(fallos));
    setFase("revelada");
    if (!bien) cerrar(como === "tiempo" ? "tiempo" : "fallo", numero);
    else if (numero === TOTAL - 1) cerrar("gano", TOTAL);
  };

  const confirmar = () => {
    if (!q || elegida === null || fase !== "pregunta") return;
    setFase("suspenso");
    decir("Respuesta definitiva… y la respuesta es…");
    despues(1500, () => {
      if (elegida === q.correcta) return revelar("bien");
      if (!doble) return revelar("mal");
      sonar("fallo");
      setDoble(false);
      setQ({ ...q, quitadas: [...q.quitadas, elegida] });
      setElegida(null);
      restante.current = Math.max(restante.current, 10_000);
      decir("¡Esa no era! Pero tienes doble oportunidad. ¡Otra vez!");
      setFase("pregunta");
    });
  };

  const usar = (id: IdAyuda) => {
    if (!q || !partida.current || !nombre || fase !== "pregunta" || usadas.includes(id)) return;
    setUsadas([...usadas, id]);
    sonar("poder");
    registrarEvento(nombre, "ayuda", `${JUEGO}: ${id} en ${q.pregunta.id}`);
    if (id === "mitad") {
      const n = quitarMitad(q);
      setQ(n);
      if (elegida !== null && n.quitadas.includes(elegida)) setElegida(null);
      decir("¡Zas! Quedan dos. Una es buena y la otra es pura mentira.");
    } else if (id === "cambio") {
      mostrar(partida.current.repuestos[grupoDe(q.pregunta)], numero, "¡Cambio! Esa pregunta se fue volando. Aquí va otra.", true);
    } else if (id === "doble") {
      setDoble(true);
      decir("Doble oportunidad: si fallas esta vez, puedes intentar de nuevo.");
    } else if (id === "presentador") {
      decir(`Aquí entre nos: ${q.pregunta.pista}`);
    } else if (id === "publico") {
      setFase("ayuda");
      decir("¡Público, a votar! No se copien del vecino.");
      despues(1700, () => { setVotos(votarPublico(q)); decir("Ya votaron. Recuerda: la mayoría no siempre tiene la razón."); setFase("pregunta"); });
    } else {
      setFase("ayuda");
      decir("Riiing… riiing… Bip bip, habla Chispa.", "robot");
      despues(1900, () => {
        const r = llamarAmigo(q);
        if (r.tipo === "descarta") {
          setQ({ ...q, quitadas: [...q.quitadas, r.opcion] });
          if (elegida === r.opcion) setElegida(null);
          decir(`¡Hola, ${apodo}! La ${LETRAS[r.opcion]} no es, bórrala. ${q.pregunta.pista}`, "robot");
        } else decir(`¡Hola, ${apodo}! Ya revisé: es la ${LETRAS[r.opcion]}. ${q.pregunta.pista}`, "robot");
        setFase("pregunta");
      });
    }
  };

  // Reloj de la pregunta: solo corre mientras el estudiante puede responder.
  const alAcabar = useRef(() => {});
  alAcabar.current = () => revelar("tiempo");
  useEffect(() => {
    if (fase !== "pregunta") return;
    let antes = performance.now();
    const t = setInterval(() => {
      const ya = performance.now();
      restante.current = Math.max(0, restante.current - (ya - antes));
      antes = ya;
      setSegundos(Math.ceil(restante.current / 1000));
      if (restante.current === 0) { clearInterval(t); alAcabar.current(); }
    }, 200);
    return () => clearInterval(t);
  }, [fase, q]);

  // Tictac de cada segundo. Con poco tiempo suena más seco y dos veces por segundo.
  useEffect(() => {
    if (fase !== "pregunta" || segundos < 1) return;
    if (segundos > PRISA) return sonar(segundos % 2 ? "relojTac" : "relojTic");
    sonar("apuroTic");
    const t = setTimeout(() => sonar("apuroTac"), 500);
    return () => clearTimeout(t);
  }, [fase, segundos]);

  // La pausa tapa la pregunta. Si el estudiante cambia de pestaña, se pausa solo.
  const pausar = useCallback(() => setFase((f) => (f === "pregunta" ? "pausa" : f)), []);
  useEffect(() => {
    const oculta = () => { if (document.hidden) pausar(); };
    document.addEventListener("visibilitychange", oculta);
    return () => document.removeEventListener("visibilitychange", oculta);
  }, [pausar]);

  useEffect(() => {
    if (fase !== "pregunta" || !q) return;
    const tecla = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toUpperCase();
      const i = LETRAS.includes(k) ? LETRAS.indexOf(k) : Number(e.key) - 1;
      if (i >= 0 && i < 4 && !q.quitadas.includes(i)) setElegida(i);
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [fase, q]);

  useEffect(() => { if (elegida !== null && fase === "pregunta") definitiva.current?.focus({ preventScroll: true }); }, [elegida, fase]);
  useEffect(() => {
    if (fase === "revelada") { seguir.current?.focus({ preventScroll: true }); seguir.current?.scrollIntoView({ block: "nearest" }); }
    if (["pausa", "retiro", "final", "repaso"].includes(fase)) tarjeta.current?.focus();
  }, [fase]);

  if (!progreso || !nombre) return <p className="p-8 text-white">Preparando el estudio…</p>;

  const buenas = numero + (revelado === "bien" ? 1 : 0);
  const enPartida = fase !== "inicio" && fase !== "final";
  const animoJugador: Animo = revelado === "bien" ? "feliz" : revelado ? "triste" : fase === "suspenso" || segundos <= 10 ? "nervioso" : "piensa";
  const animoOtro: Animo = revelado === "bien" ? "feliz" : revelado ? "triste" : fase === "suspenso" ? "nervioso" : fase === "ayuda" && dicho.quien === "robot" ? "piensa" : "normal";
  const recuerda = enPartida && q?.pregunta.repaso ? temas.find((t) => t.id === q.pregunta.repaso) : undefined;
  const continuar = () => {
    if (resultado) return setFase("final");
    if (partida.current) mostrar(partida.current.turno[numero + 1], numero + 1);
  };

  return (
    <LayoutJuego en3D alAbrirMenu={pausar} cabecera={(
      <div className="flex flex-wrap items-center justify-between gap-2 text-white">
        <div>
          {!enPartida && <Link to="/temas/desinformacion" className="inline-flex items-center gap-1 text-white text-[0.95rem]"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Volver al tema</Link>}
          <h1 className={`text-[1.25rem] md:text-[1.6rem] ${enPartida ? "hidden lg:block" : ""}`}>¿Quién quiere ser detective?</h1>
        </div>
        {enPartida && (
          <dl className="flex gap-2 text-center text-foreground leading-tight">
            <div className="vidrio rounded-2xl px-2.5 md:px-3 py-1"><dt className="text-[0.85rem]">Pregunta</dt><dd className="font-titulo text-[1.3rem] text-primary tabular-nums">{numero + 1}/{TOTAL}</dd></div>
            <div className="vidrio rounded-2xl px-2.5 md:px-3 py-1"><dt className="text-[0.85rem]">Puntos</dt><dd key={buenas} className="late font-titulo text-[1.3rem] text-primary tabular-nums">{ganadoCon(buenas)}</dd></div>
            <div className="hidden sm:block vidrio rounded-2xl px-2.5 md:px-3 py-1"><dt className="text-[0.85rem]">Seguros</dt><dd className="font-titulo text-[1.3rem] text-navega-alga tabular-nums">{seguroDe(buenas)}</dd></div>
          </dl>
        )}
      </div>
    )}>
      <div className={`estudio ${recuerda ? "alerta" : ""}`} aria-hidden="true">
        {[8, 37, 66].map((x, i) => <span key={x} className="rayo" style={{ left: `${x}%`, background: `linear-gradient(180deg, ${["#ffd23f", "#38c6f4", "#ff5c8a"][i]}, transparent 85%)`, animationDelay: `${i * -2.6}s` }} />)}
        {Array.from({ length: 14 }, (_, i) => <span key={i} className="estrella" style={{ left: `${(i * 37 + 5) % 100}%`, top: `${(i * 23 + 4) % 55}%`, width: 4 + (i % 3) * 2, height: 4 + (i % 3) * 2, "--n": i } as React.CSSProperties} />)}
      </div>

      {fase === "inicio" && (
        <section className="panel entra max-w-4xl mx-auto mt-2">
          <div className="flex items-center gap-4 mb-3">
            <Personaje tipo="tucan" animo="feliz" className="w-24 md:w-32 shrink-0" />
            <div>
              <h2 className="text-primary text-[1.5rem] mb-1">¡Soy Don Tucán y este es tu concurso!</h2>
              <p>Responde 15 preguntas: 12 sobre noticias falsas y 3 sorpresa para recordar los otros pilares. Tienes {TIEMPO} segundos para cada una y cada vez son más difíciles.</p>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-[15rem_1fr] mb-4">
            <div>
              <label htmlFor="apodo" className="block font-bold mb-1">Tu nombre en el concurso</label>
              <input id="apodo" value={apodo} maxLength={15} autoComplete="off" onChange={(e) => setApodo(e.target.value)} className="w-full rounded-2xl border-2 border-input bg-white px-4 min-h-[3rem] font-bold" />
              <p className="text-[0.95rem] mt-1 text-muted-foreground">Usa tu usuario o un apodo, no tu nombre completo.</p>
            </div>
            <fieldset>
              <legend className="font-bold mb-1">Elige tu personaje</legend>
              <div className="grid grid-cols-4 gap-2">
                {concursantes.map((c) => (
                  <label key={c.id} className={`cursor-pointer rounded-2xl border-4 bg-white p-1.5 text-center font-bold has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-[#14213d] ${personaje === c.id ? "border-[#e02f5f]" : "border-transparent"}`}>
                    <input type="radio" name="personaje" className="sr-only" checked={personaje === c.id} onChange={() => setPersonaje(c.id)} />
                    <Personaje tipo={c.id} animo={personaje === c.id ? "feliz" : "normal"} className="w-full max-w-[6.5rem] mx-auto" />{c.nombre}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
          <div className="flex flex-wrap items-center gap-4 mb-4">
            <Button size="lg" onClick={empezar}><Play aria-hidden="true" /> Salir al escenario</Button>
            {progreso.record > 0 && <p>Tu récord: <strong>{progreso.record} puntos</strong></p>}
          </div>
          <details className="rounded-2xl bg-white/80 p-3">
            <summary className="cursor-pointer font-bold">Cómo se juega y qué hacen las ayudas</summary>
            <ul className="mt-2 space-y-1.5">
              <li>Si fallas o se acaba el tiempo, termina la partida y te llevas los puntos seguros. Hay un seguro en la pregunta 5 ({PREMIOS[4]} puntos) y otro en la 10 ({PREMIOS[9]} puntos).</li>
              <li>También puedes retirarte y llevarte todos los puntos que tengas.</li>
              {ayudas.map((a) => <li key={a.id}><strong>{a.nombre}:</strong> {a.que}</li>)}
              <li>Cada ayuda sirve una sola vez por partida.</li>
            </ul>
          </details>
        </section>
      )}

      {fase === "repaso" && recuerda && (
        <section ref={tarjeta} tabIndex={-1} aria-label="Pregunta sorpresa" className="entra max-w-3xl mx-auto mt-[4vh] text-center text-white outline-none flex flex-col items-center">
          <Personaje tipo="tucan" animo="nervioso" className="h-40 md:h-52" />
          <h2 className="late font-titulo text-[2.1rem] md:text-[3rem] mt-3">¡Hoy vamos a recordar!</h2>
          <div className="mt-4 mb-5 rounded-3xl border-4 border-white bg-[#6d0820] px-6 py-4 md:px-10">
            <p className="mx-auto text-[1.15rem] md:text-[1.35rem]">Del {ORDINALES[recuerda.nivel]} pilar</p>
            <p className="mx-auto font-titulo text-[1.8rem] md:text-[2.5rem] leading-tight text-[#ffe07a]">“{recuerda.pilar}”</p>
            <p className="mx-auto text-[1.05rem] md:text-[1.2rem]">{recuerda.titulo}</p>
          </div>
          <Button size="lg" variant="outline" onClick={() => setFase("pregunta")}><Play aria-hidden="true" /> ¡Listo, lanza la pregunta!</Button>
        </section>
      )}

      {enPartida && fase !== "repaso" && q && (
        <div className="flex gap-4 max-w-[83rem] mx-auto">
          <div className={`flex-1 min-w-0 flex flex-col gap-2.5 ${fase === "suspenso" ? "suspenso" : ""}`}>
            <div className="escenario h-[10.9rem] md:h-[clamp(11.5rem,31vh,19.5rem)] flex items-end px-1 md:px-[7%] pb-3">
              <span className="cortina left-0" /><span className="cortina right-0" />
              <div className="relative h-full w-[29%] md:w-[24%] flex flex-col justify-end items-center">
                <div key={dicho.n} className="habla min-h-0 flex-1 flex items-end"><Personaje tipo={dicho.quien} animo={animoOtro} className="h-full max-w-full" /></div>
                <p className="tarima rounded-xl px-2 text-[0.85rem] md:text-base font-bold leading-tight py-0.5 whitespace-nowrap">{dicho.quien === "robot" ? "Chispa" : "Don Tucán"}</p>
              </div>
              <div className="relative flex-1 min-w-0 self-center z-10 mb-4 px-1.5" role="status">
                <p key={dicho.n} className="globo entra px-3 py-2 md:px-4 md:py-3 text-[0.92rem] md:text-[1.1rem] leading-snug">{dicho.texto}</p>
              </div>
              <div className="relative h-full w-[27%] md:w-[24%] flex flex-col justify-end items-center">
                <div className="min-h-0 flex-1 flex items-end"><Personaje tipo={personaje} animo={animoJugador} className="h-full max-w-full" /></div>
                <p className="tarima rounded-xl px-2 text-[0.85rem] md:text-base font-bold leading-tight py-0.5 max-w-full truncate">{apodo}</p>
              </div>
              <Publico celebra={revelado === "bien"} />
            </div>

            <div className="grid grid-cols-6 gap-1.5 md:gap-2" role="group" aria-label="Ayudas">
              {ayudas.map(({ id, nombre: titulo, que, icono: Icono }) => {
                const usada = usadas.includes(id);
                const sobra = quedan(q) <= 2 && (id === "mitad" || id === "doble");
                return (
                  <button key={id} type="button" onClick={() => usar(id)} disabled={usada || sobra || fase !== "pregunta"} title={que} aria-label={`${titulo}. ${usada ? "Ya la usaste." : que}`}
                    className={`relative rounded-2xl border-[3px] min-h-[3rem] px-1 flex flex-col lg:flex-row items-center justify-center lg:gap-2 font-bold leading-tight text-[0.85rem] ${usada ? "border-white/25 bg-[#1a0b4d]/70 text-white/60" : "border-white bg-[#ffcf4a] text-[#231942] hover:brightness-110 active:scale-95"} ${doble && id === "doble" ? "ring-4 ring-[#3ed08a]" : ""}`}>
                    {Icono ? <Icono className="h-6 w-6 shrink-0" aria-hidden="true" /> : <span className="font-titulo text-[1.05rem]" aria-hidden="true">{id === "mitad" ? "50:50" : "×2"}</span>}
                    {id !== "mitad" && <span className="hidden md:inline">{titulo}</span>}
                    {usada && <X className="absolute inset-0 m-auto h-10 w-10 text-[#ff5c8a]" strokeWidth={3} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>

            {fase === "pausa" || fase === "retiro" ? (
              <section ref={tarjeta} tabIndex={-1} className="panel text-center outline-none">
                <h2 className="mb-1 text-primary">{fase === "pausa" ? "Juego en pausa" : `¿Te retiras con ${ganadoCon(numero)} puntos?`}</h2>
                <p className="mb-4 mx-auto">{fase === "pausa" ? "El reloj está detenido y la pregunta está tapada." : "Termina la partida y te los llevas todos. Si sigues y fallas, te quedan los puntos seguros."}</p>
                <div className="flex flex-wrap justify-center gap-3">
                  <Button size="lg" onClick={() => setFase("pregunta")}><Play aria-hidden="true" /> Seguir jugando</Button>
                  {fase === "retiro" && <Button size="lg" variant="outline" onClick={() => { cerrar("retiro", numero); setFase("final"); }}><Hand aria-hidden="true" /> Sí, me retiro</Button>}
                </div>
              </section>
            ) : (
              <>
                <div className="rounded-3xl border-[3px] border-white/70 bg-[#1a0b4d]/90 text-white flex items-center gap-3 p-2.5 md:px-4">
                  <Reloj segundos={segundos} total={TIEMPO} />
                  <div className="flex-1">
                    {recuerda && <p className="inline-block rounded-full bg-[#ffe07a] text-[#6d0820] font-bold text-[0.9rem] px-3 mb-1">Recordemos: {recuerda.pilar}</p>}
                    <h2 className="text-[1.12rem] md:text-[1.4rem]">{q.pregunta.pregunta}</h2>
                  </div>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {q.opciones.map((o, i) => {
                    const fuera = q.quitadas.includes(i);
                    const buena = revelado && i === q.correcta;
                    const mala = revelado === "mal" && i === elegida;
                    return (
                      <button key={`${q.pregunta.id}-${i}`} type="button" disabled={fuera || fase !== "pregunta"} aria-pressed={i === elegida} onClick={() => setElegida(i)} data-correcta={enPrueba && i === q.correcta ? "" : undefined}
                        className={`opcion rounded-2xl min-h-[3.4rem] px-3 py-1.5 flex items-center gap-3 text-left font-bold leading-snug ${buena ? "buena" : mala ? "mala" : i === elegida ? "elegida" : ""} ${fuera ? "quitada" : ""}`}>
                        <span className="grid place-items-center h-9 w-9 shrink-0 rounded-full bg-white text-[#2430b8] font-titulo">{buena ? <Check className="h-6 w-6 text-navega-alga" aria-label="correcta" /> : mala ? <X className="h-6 w-6 text-[#b3123f]" aria-label="incorrecta" /> : LETRAS[i]}</span>
                        <span className="flex-1">{o}</span>
                        {votos && !fuera && <span className="late relative h-9 w-14 shrink-0 rounded-lg bg-white text-[#231942] grid place-items-center overflow-hidden tabular-nums"><span className="absolute inset-y-0 left-0 bg-[#7fe3b5]" style={{ width: `${votos[i]}%` }} aria-hidden="true" /><span className="relative text-[0.95rem]"><span className="sr-only">Votos del público: </span>{votos[i]}%</span></span>}
                      </button>
                    );
                  })}
                </div>

                {fase === "revelada" ? (
                  <section className="entra rounded-3xl bg-white p-3 md:px-5 flex flex-col sm:flex-row sm:items-center gap-3">
                    <p className="flex-1 max-w-none"><strong className={revelado === "bien" ? "text-navega-alga" : "text-[#a3123f]"}>{revelado === "bien" ? `¡Correcto! Llevas ${ganadoCon(buenas)} puntos${SEGUROS.includes(buenas) ? " y ya son seguros" : ""}.` : revelado === "tiempo" ? "Se acabó el tiempo." : "No era esa."}</strong> {q.pregunta.explicacion}</p>
                    <Button ref={seguir} onClick={continuar}>{resultado ? "Ver mi resultado" : "Siguiente pregunta"} <ArrowRight aria-hidden="true" /></Button>
                  </section>
                ) : (
                  <div className="sticky bottom-2 z-20 flex flex-wrap items-center justify-center gap-2 min-h-[3rem]">
                    {elegida !== null && fase === "pregunta" && <Button ref={definitiva} className="late" onClick={confirmar}><Check aria-hidden="true" /> ¡Respuesta definitiva!</Button>}
                    {fase === "pregunta" && <Button variant="outline" size="icon" className="p-0 w-12" onClick={pausar} aria-label="Pausar"><Pause aria-hidden="true" /></Button>}
                    {fase === "pregunta" && numero > 0 && <Button variant="outline" className="px-3 sm:px-4" onClick={() => setFase("retiro")}><Hand aria-hidden="true" /> <span className="sr-only sm:not-sr-only">Retirarme</span></Button>}
                  </div>
                )}
              </>
            )}
          </div>
          <Escalera actual={numero} buenas={buenas} />
        </div>
      )}

      {fase === "final" && resultado && q && (
        <section ref={tarjeta} tabIndex={-1} className="panel entra relative max-w-2xl mx-auto mt-2 md:mt-6 outline-none">
          {resultado.puntos > 0 && resultado.final !== "tiempo" && resultado.final !== "fallo" && <Confeti />}
          <div className="flex items-end justify-center gap-4 mb-2">
            <Personaje tipo="tucan" animo={resultado.buenas >= 5 ? "feliz" : "normal"} className="w-28 md:w-36" />
            <Personaje tipo={personaje} animo={resultado.final === "gano" || resultado.final === "retiro" || resultado.buenas >= 5 ? "feliz" : "triste"} className="w-28 md:w-36" />
          </div>
          <h2 className="mb-1 text-[1.8rem] text-primary text-center">{resultado.final === "gano" ? `¡${apodo}, eres detective de la verdad!` : resultado.final === "retiro" ? `¡Buena decisión, ${apodo}!` : `¡Gracias por jugar, ${apodo}!`}</h2>
          <p className="mb-3 max-w-none text-center">Respondiste bien <strong>{resultado.buenas} de {TOTAL}</strong> y te llevas <strong>{resultado.puntos} puntos</strong>. Tu récord es {progreso.record}.</p>
          {(resultado.final === "fallo" || resultado.final === "tiempo") && (
            <div className="rounded-2xl bg-white p-4 mb-3"><h3>Para la próxima</h3><p className="max-w-none">{q.pregunta.pregunta} <strong>{q.opciones[q.correcta]}.</strong></p></div>
          )}
          <div className="rounded-2xl bg-navega-algaClaro p-4 mb-3">
            <h3 className="text-navega-alga">Para tu vida en línea</h3>
            <p className="max-w-none">Antes de creer o compartir, hazte tres preguntas: ¿quién lo dice?, ¿de cuándo es? y ¿quién más lo cuenta?</p>
          </div>
          {nuevas.length > 0 && <p className="mb-3 font-bold text-navega-sol">¡Ganaste {nuevas.length === 1 ? "la insignia" : "las insignias"} {insigniasConcurso.filter((x) => nuevas.includes(x.id)).map((x) => `«${x.titulo}»`).join(", ")}!</p>}
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="lg" onClick={empezar}><RotateCcw aria-hidden="true" /> Jugar otra vez</Button>
            <Button size="lg" variant="outline" onClick={() => setFase("inicio")}>Cambiar personaje</Button>
            {resultado.buenas >= 10 && <Link to="/temas/desinformacion" className="btn-principal min-h-[3.5rem]">Seguir al examen</Link>}
            <Link to="/logros" className="btn-secundario min-h-[3.5rem]">Ver mis logros</Link>
          </div>
        </section>
      )}
    </LayoutJuego>
  );
}
