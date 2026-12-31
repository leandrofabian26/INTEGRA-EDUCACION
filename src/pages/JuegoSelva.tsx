import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft, BrickWall, Crosshair, EyeOff, Globe, Heart, HeartHandshake, KeyRound, KeySquare, ListChecks, Lock, LogOut, MapPinOff, Pause, Play, RefreshCw, RotateCcw, Save, Shield,
  ShieldCheck, Smartphone, UserX, type LucideIcon,
} from "lucide-react";
import Confeti from "@/components/Confeti";
import ActividadSelva from "@/components/ActividadSelva";
import LayoutJuego from "@/components/layout/LayoutJuego";
import { Button } from "@/components/ui/button";
import { insigniasSelva } from "@/content/insignias";
import { amenazas, protecciones, type Actividad, type IdProteccion } from "@/content/selva";
import { cargarImagenes, retrato, type IdFigura } from "@/juego2d/dibujos";
import { crearEscenaSelva, type EscenaSelva, type MarcadorSelva } from "@/juego2d/escenaSelva";
import { CADA_PAUSA, DURACION, elegirActividad, PUNTOS_ACTIVIDAD, PUNTOS_FINAL, terminarPartida, VIDA_MAXIMA, type ResultadoSelva } from "@/lib/selva";
import { enReloj, type ProgresoSelva } from "@/lib/progresos";
import { guardarProgreso, leerProgreso, registrarEvento } from "@/lib/almacen";
import { ambiente, sonar } from "@/lib/sonidos";
import { useSesion } from "@/hooks/useSesion";

const JUEGO = "datos";
const VER_AVISO_MS = 4200;
type Fase = "inicio" | "jugando" | "pausa" | "subir" | "actividad" | "gano" | "perdio";
type Aviso = { tipo: "enemigo" | "golpe" | "poder"; id: string; n: number };

const iconos: Record<IdProteccion, LucideIcon> = {
  contrasena: KeyRound, "contrasena-segura": KeySquare, "dos-pasos": ListChecks, antivirus: ShieldCheck, cortafuegos: BrickWall, cifrado: Lock, privacidad: EyeOff, ubicacion: MapPinOff,
  copia: Save, actualizacion: RefreshCw, bloqueo: Smartphone, permisos: Shield, adulto: HeartHandshake, reportar: UserX, "cerrar-sesion": LogOut, vpn: Globe,
};
const palabra = Object.fromEntries([...protecciones, ...amenazas].map((p) => [p.id, p]));
const proteccion = Object.fromEntries(protecciones.map((p) => [p.id, p]));
const enBlanco: MarcadorSelva = { vida: VIDA_MAXIMA, segundos: DURACION, puntos: 0, avance: 0, nivel: 1, escudo: false, poderes: {} };

/* Solo en desarrollo: con ?prueba=200 en la dirección la partida empieza en el segundo 200. */
const desdePrueba = import.meta.env.DEV ? Number(new URLSearchParams(location.search).get("prueba")) || 0 : 0;

const TECLAS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1] };
const nombreTecla = (k: string) => (k.length === 1 ? k.toLowerCase() : k);

/* Un personaje del juego, de adorno. */
const Retrato = ({ id, lado, className = "" }: { id: IdFigura; lado: number; className?: string }) => (
  <span className={`grid place-items-center shrink-0 ${className}`} style={{ width: lado, height: lado }} aria-hidden="true"><span className="block" style={retrato(id, lado)} /></span>
);

/* Juego de Mis datos personales: aguantar 5 minutos en la selva mientras llegan las amenazas. */
export default function JuegoSelva() {
  const { usuario } = useSesion();
  const nombre = usuario?.usuario;
  const [progreso, setProgreso] = useState<ProgresoSelva | null>(null);
  const [fase, setFase] = useState<Fase>("inicio");
  const [carga, setCarga] = useState<"cargando" | "lista" | "fallo">("cargando");
  const [marcador, setMarcador] = useState<MarcadorSelva>(enBlanco);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [opciones, setOpciones] = useState<IdProteccion[]>([]);
  const [actividad, setActividad] = useState<{ a: Actividad; final: boolean } | null>(null);
  const [resultado, setResultado] = useState<ResultadoSelva | null>(null);
  const [nuevas, setNuevas] = useState<string[]>([]);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const escena = useRef<EscenaSelva | null>(null);
  const tarjeta = useRef<HTMLElement>(null);
  const palanca = useRef<HTMLDivElement>(null);
  const toque = useRef<{ id: number; x: number; y: number } | null>(null);
  const partida = useRef<{ salidas: string[]; bien: number; falladas: string[] }>({ salidas: [], bien: 0, falladas: [] });
  const numeroAviso = useRef(0);

  useEffect(() => {
    if (!nombre) return;
    leerProgreso(nombre, JUEGO).then(setProgreso);
    registrarEvento(nombre, "abrir_juego", JUEGO);
  }, [nombre]);

  const guardar = (p: ProgresoSelva) => { setProgreso(p); if (nombre) guardarProgreso(nombre, JUEGO, p); };

  // La escena se crea una sola vez; aquí siempre encuentra la versión actual de cada respuesta.
  const alPausa = useRef<(numero: number) => void>(() => {});
  alPausa.current = (numero) => {
    if (!progreso) return;
    const r = elegirActividad(numero, progreso.vistas, escena.current?.aparecidas() ?? [], partida.current.salidas);
    partida.current.salidas.push(r.actividad.id);
    guardar({ ...progreso, vistas: r.vistas });
    setAviso(null);
    setActividad({ a: r.actividad, final: numero * CADA_PAUSA >= DURACION });
    setFase("actividad");
  };
  const alTerminar = useRef<(r: Omit<ResultadoSelva, "respondidas" | "acertadas">) => void>(() => {});
  alTerminar.current = (base) => {
    if (!nombre || !progreso) return;
    const r: ResultadoSelva = { ...base, puntos: base.puntos + (base.gano ? PUNTOS_FINAL : 0), respondidas: partida.current.salidas.length, acertadas: partida.current.bien };
    const siguiente = terminarPartida(progreso, r);
    const ganadas = siguiente.insignias.filter((x) => !progreso.insignias.includes(x));
    guardar(siguiente);
    setResultado(r); setNuevas(ganadas); setAviso(null); setActividad(null);
    setFase(r.gano ? "gano" : "perdio");
    if (ganadas.length) setTimeout(() => sonar("insignia"), 1500); // después de la victoria
    ganadas.forEach((x) => registrarEvento(nombre, "insignia", x));
    registrarEvento(nombre, r.gano ? "juego_completado" : "partida_perdida", `${JUEGO}: ${enReloj(r.segundos)}, ${r.puntos} puntos, ${r.acertadas} de ${r.respondidas} actividades bien`);
  };

  const listo = Boolean(nombre && progreso);
  useEffect(() => {
    if (!listo || carga !== "cargando") return;
    let activa = true;
    // Primero la letra: los letreros se dibujan una sola vez.
    Promise.all([cargarImagenes(), document.fonts.load("800 17px Nunito").catch(() => {})]).then(([imagenes]) => {
      if (!activa || !lienzo.current) return;
      escena.current = crearEscenaSelva(lienzo.current, {
        alCambiar: setMarcador,
        alAviso: (tipo, id) => setAviso({ tipo, id, n: numeroAviso.current++ }),
        alSubir: (o) => { setOpciones(o); setFase("subir"); },
        alPausa: (numero) => alPausa.current(numero),
        alTerminar: (r) => alTerminar.current(r),
      }, imagenes);
      setCarga("lista");
    }).catch(() => { if (activa) setCarga("fallo"); });
    return () => { activa = false; };
  }, [listo, carga]);
  useEffect(() => () => { escena.current?.destruir(); escena.current = null; }, []);

  // Los grillos y las hojas de fondo, solo mientras se juega.
  useEffect(() => { ambiente(fase === "jugando" ? "selva" : null); }, [fase]);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), VER_AVISO_MS);
    return () => clearTimeout(t);
  }, [aviso]);

  const pausar = useCallback(() => {
    if (fase !== "jugando") return;
    escena.current?.pausar(true);
    setFase("pausa");
  }, [fase]);

  // Teclas para moverse y disparar. Si el estudiante cambia de ventana, el juego se pausa solo.
  useEffect(() => {
    if (fase !== "jugando") return;
    const hundidas = new Set<string>();
    const mover = () => {
      let x = 0, y = 0;
      hundidas.forEach((k) => { x += TECLAS[k][0]; y += TECLAS[k][1]; });
      escena.current?.mover(Math.sign(x), Math.sign(y));
    };
    const baja = (e: KeyboardEvent) => {
      const k = nombreTecla(e.key);
      if (TECLAS[k]) { e.preventDefault(); hundidas.add(k); mover(); }
      else if (k === " ") { e.preventDefault(); escena.current?.disparar(true); }
      else if (k === "Escape" || k === "p") pausar();
    };
    const sube = (e: KeyboardEvent) => { if (e.key === " ") escena.current?.disparar(false); else if (hundidas.delete(nombreTecla(e.key))) mover(); };
    const oculta = () => { if (document.hidden) pausar(); };
    window.addEventListener("keydown", baja);
    window.addEventListener("keyup", sube);
    window.addEventListener("blur", pausar);
    document.addEventListener("visibilitychange", oculta);
    return () => {
      escena.current?.mover(0, 0);
      escena.current?.disparar(false);
      toque.current = null;
      window.removeEventListener("keydown", baja);
      window.removeEventListener("keyup", sube);
      window.removeEventListener("blur", pausar);
      document.removeEventListener("visibilitychange", oculta);
    };
  }, [fase, pausar]);

  const elegir = useCallback((id: IdProteccion) => { setFase("jugando"); escena.current?.elegir(id); }, []);
  useEffect(() => {
    if (fase !== "subir") return;
    const tecla = (e: KeyboardEvent) => { const id = opciones[Number(e.key) - 1]; if (id) elegir(id); };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [fase, opciones, elegir]);

  // Si la barra espaciadora sigue hundida al salir una pregunta, que no la responda sola.
  useEffect(() => {
    const sigue = (e: KeyboardEvent) => { if (e.key === " " && e.repeat) e.preventDefault(); };
    window.addEventListener("keydown", sigue, true);
    return () => window.removeEventListener("keydown", sigue, true);
  }, []);

  useEffect(() => { if (["gano", "perdio", "pausa", "subir"].includes(fase)) tarjeta.current?.focus(); }, [fase]);

  if (!progreso || !nombre) return <p className="p-8 text-white">Preparando la selva…</p>;

  const empezar = () => {
    partida.current = { salidas: [], bien: 0, falladas: [] };
    setAviso(null); setResultado(null); setNuevas([]);
    (document.activeElement as HTMLElement | null)?.blur();
    setFase("jugando");
    sonar("salida");
    escena.current?.iniciar(desdePrueba);
  };
  const responder = (bien: boolean) => {
    if (!actividad) return;
    sonar(bien ? "acierto" : "fallo");
    if (bien) { partida.current.bien++; escena.current?.premiar(PUNTOS_ACTIVIDAD, true); } else partida.current.falladas.push(...actividad.a.palabras);
    guardar({ ...progreso, respondidas: progreso.respondidas + 1, acertadas: progreso.acertadas + (bien ? 1 : 0) });
    registrarEvento(nombre, "actividad", `${JUEGO}: ${actividad.a.id}, ${bien ? "bien" : "por repasar"}`);
  };
  const seguirTrasActividad = () => { setActividad(null); setFase("jugando"); escena.current?.seguir(); };

  /* Palanca para tablet: aparece donde se apoya el dedo. */
  const alTocar = (e: React.PointerEvent<HTMLDivElement>) => {
    if (toque.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    toque.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    if (palanca.current) Object.assign(palanca.current.style, { display: "block", left: `${e.clientX}px`, top: `${e.clientY}px` });
    moverPalanca(0, 0);
  };
  const moverPalanca = (x: number, y: number) => {
    const largo = Math.hypot(x, y), tope = Math.min(1, 52 / (largo || 1));
    const boton = palanca.current?.firstElementChild as HTMLElement | null;
    if (boton) boton.style.transform = `translate(${x * tope}px, ${y * tope}px)`;
    escena.current?.mover(largo < 8 ? 0 : (x * tope) / 52, largo < 8 ? 0 : (y * tope) / 52);
  };
  const alArrastrar = (e: React.PointerEvent) => { if (toque.current?.id === e.pointerId) moverPalanca(e.clientX - toque.current.x, e.clientY - toque.current.y); };
  const alSoltar = (e: React.PointerEvent) => {
    if (toque.current?.id !== e.pointerId) return;
    toque.current = null;
    if (palanca.current) palanca.current.style.display = "none";
    escena.current?.mover(0, 0);
  };

  /* Tiene su propio dedo: el otro sigue moviendo la palanca. */
  const alApretar = (e: React.PointerEvent<HTMLDivElement>) => { e.currentTarget.setPointerCapture(e.pointerId); escena.current?.disparar(true); };
  const alAflojar = () => escena.current?.disparar(false);

  const enPartida = !["inicio", "gano", "perdio"].includes(fase);
  // Segundos hasta la próxima pregunta. En el último tramo ya no hay más.
  const paraPausa = CADA_PAUSA - ((DURACION - marcador.segundos) % CADA_PAUSA);
  const hayOtraPausa = paraPausa <= marcador.segundos;
  const letrero = aviso && palabra[aviso.id];
  const repaso = resultado ? [...new Set([...partida.current.falladas, ...resultado.golpes])].slice(0, 8) : [];
  const tenidos = protecciones.filter((p) => marcador.poderes[p.id] && !(p.id === "contrasena" && marcador.poderes["contrasena-segura"]));

  return (
    <LayoutJuego en3D alAbrirMenu={pausar} cabecera={(
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
        <div className="text-white [text-shadow:0_1px_6px_rgb(5_40_25/0.95)]">
          {!enPartida && <Link to="/temas/datos" className="inline-flex items-center gap-1 text-white text-[0.95rem]"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Volver al tema</Link>}
          <h1 className={`text-[1.25rem] md:text-[1.6rem] ${enPartida ? "hidden lg:block" : ""}`}>La selva de los datos</h1>
        </div>
        {enPartida && (
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:shrink-0">
            <div className="vidrio rounded-2xl px-2 py-1.5 flex gap-0.5" role="img" aria-label={`Te quedan ${marcador.vida / 2} corazones`}>
              {[0, 1, 2].map((i) => {
                const lleno = Math.max(0, Math.min(2, marcador.vida - i * 2)) * 50;
                return (
                  <span key={`${i}-${lleno}`} className="late relative h-7 w-7" aria-hidden="true">
                    <Heart className="absolute inset-0 h-7 w-7 text-[#8b93b8] fill-white" />
                    <Heart className="absolute inset-0 h-7 w-7 text-[#d6204f] fill-[#ff3f6c]" style={{ clipPath: `inset(0 ${100 - lleno}% 0 0)` }} />
                  </span>
                );
              })}
            </div>
            <p className="vidrio rounded-2xl px-3 py-1 leading-tight text-center"><span className="block text-[0.85rem]">Faltan</span><span className="font-titulo text-[1.35rem] text-primary tabular-nums">{enReloj(marcador.segundos)}</span></p>
            {hayOtraPausa && <p className="vidrio rounded-2xl px-3 py-1 leading-tight text-center"><span className="block text-[0.85rem]">Pregunta en</span><span className={`font-titulo text-[1.35rem] tabular-nums ${paraPausa <= 5 ? "text-[#b3123f]" : "text-primary"}`}>{paraPausa} s</span></p>}
            <p className="vidrio rounded-2xl px-3 py-1 leading-tight text-center hidden sm:block"><span className="block text-[0.85rem]">Puntos</span><span className="font-titulo text-[1.35rem] text-primary tabular-nums">{marcador.puntos}</span></p>
          </div>
        )}
      </div>
    )}>
      <canvas ref={lienzo} className="fixed inset-0 z-[-1] h-full w-full" aria-hidden="true" />

      {fase === "inicio" && (
        <section className="panel entra max-w-3xl mx-auto mt-2">
          <div className="flex items-end justify-between gap-3 mb-2">
            <h2 className="text-primary">Aguanta 5 minutos en la selva</h2>
            <div className="hidden sm:flex items-end gap-1"><Retrato id="jugador" lado={84} /><Retrato id="virus" lado={72} /><Retrato id="spyware" lado={72} /><Retrato id="spam" lado={62} /></div>
          </div>
          <p className="max-w-none mb-3">Los enemigos quieren robar tus datos y cada vez llegan más, y más fuertes. Muévete, esquívalos y recoge <strong>palabras que protegen</strong>: cada una te da un poder.</p>
          <ul className="grid gap-2 sm:grid-cols-2 mb-4 text-[0.98rem] leading-snug">
            <li className="rounded-2xl bg-white/80 p-3"><strong>Muévete</strong> con las flechas o con las letras W, A, S y D. En tablet, apoya el dedo y arrástralo.</li>
            <li className="rounded-2xl bg-white/80 p-3"><strong>Dispara</strong> con la barra espaciadora o con el botón rojo. La bala sale hacia donde miras, y un aro marca a quién le vas a dar.</li>
            <li className="rounded-2xl bg-white/80 p-3"><strong>Recoge las fichas verdes.</strong> La flecha amarilla te muestra dónde hay una. Con las llaves azules subes de nivel.</li>
            <li className="rounded-2xl bg-white/80 p-3"><strong>Cada 2 minutos hay una pausa</strong> con una pregunta. Si aciertas, ganas un corazón.</li>
          </ul>
          <div className="flex flex-wrap items-center gap-4">
            {carga === "fallo"
              ? <><p className="font-bold text-[#8f1034]">No se pudieron traer los dibujos. Revisa el internet.</p><Button size="lg" onClick={() => setCarga("cargando")}><RotateCcw aria-hidden="true" /> Intentar otra vez</Button></>
              : <Button size="lg" onClick={empezar} disabled={carga === "cargando"}><Play aria-hidden="true" /> {carga === "cargando" ? "Preparando la selva…" : "Entrar a la selva"}</Button>}
            {progreso.mejorTiempo > 0 && <p>Tu mejor tiempo: <strong>{enReloj(progreso.mejorTiempo)}</strong></p>}
          </div>
          <details className="mt-4 rounded-2xl bg-white/80 p-3">
            <summary className="cursor-pointer font-bold">Mira las palabras antes de jugar</summary>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              <div><h3 className="mb-2 text-navega-alga">Te protegen</h3><ul className="space-y-1.5">{protecciones.map((p) => <li key={p.id}><strong>{p.texto}:</strong> {p.significado}</li>)}</ul></div>
              <div><h3 className="mb-2 text-[#8f1034]">Te atacan</h3><ul className="space-y-1.5">{amenazas.map((p) => <li key={p.id} className="flex items-center gap-2"><Retrato id={p.id} lado={52} /><span><strong>{p.texto}:</strong> {p.significado}</span></li>)}</ul></div>
            </div>
          </details>
        </section>
      )}

      {fase === "jugando" && (
        <>
          <div className="fixed inset-0 z-0 touch-none" aria-hidden="true" onPointerDown={alTocar} onPointerMove={alArrastrar} onPointerUp={alSoltar} onPointerCancel={alSoltar} />
          <div ref={palanca} className="fixed z-10 hidden pointer-events-none h-32 w-32 -ml-16 -mt-16 rounded-full border-4 border-white/80 bg-white/25" aria-hidden="true"><span className="absolute left-8 top-8 h-14 w-14 rounded-full bg-white/90 border-4 border-primary" /></div>
          <div onPointerDown={alApretar} onPointerUp={alAflojar} onPointerCancel={alAflojar} onContextMenu={(e) => e.preventDefault()} aria-hidden="true"
            className="fixed z-20 right-4 bottom-20 md:right-8 md:bottom-24 grid place-content-center justify-items-center h-28 w-28 rounded-full border-4 border-white bg-gradient-to-b from-[#ff5b7f]/90 to-[#b3123f]/90 text-white shadow-lg touch-none select-none cursor-pointer active:scale-90 transition-transform">
            <Crosshair className="h-11 w-11" /><span className="font-titulo leading-none">Disparar</span>
          </div>
        </>
      )}

      {enPartida && (
        <div className="fixed inset-x-0 bottom-3 z-10 px-3 flex items-end gap-3 pointer-events-none">
          <button type="button" onClick={pausar} aria-label="Pausar" className="vidrio pointer-events-auto grid place-items-center h-12 w-12 shrink-0 rounded-full text-primary"><Pause className="h-6 w-6" aria-hidden="true" /></button>
          <div className="flex-1 min-w-0">
            <ul className="flex flex-wrap gap-1.5 mb-1.5" aria-label="Tus poderes">
              {tenidos.map(({ id, texto }) => { const Icono = iconos[id]; const n = marcador.poderes[id] ?? 1; return (
                <li key={`${id}-${n}`} className="late flex items-center gap-1 rounded-full border-2 border-[#ffd35a] bg-gradient-to-b from-[#12805e] to-[#07503d] text-white text-[0.85rem] font-bold px-2.5 py-0.5"><Icono className="h-4 w-4" aria-hidden="true" /><span className="sr-only md:not-sr-only">{texto}</span>{n > 1 && <span>×{n}</span>}</li>
              ); })}
            </ul>
            <div className="h-4 rounded-full bg-[#0c1230]/75 border-2 border-white overflow-hidden" role="img" aria-label={`Nivel ${marcador.nivel}, ${marcador.avance} de 100`}><div className="h-full rounded-full bg-gradient-to-b from-[#a5efff] to-[#1fa6f0]" style={{ width: `${marcador.avance}%` }} /></div>
          </div>
          <p className="vidrio rounded-full px-3 py-1 font-titulo text-primary">Nivel {marcador.nivel}</p>
        </div>
      )}

      <div role="status" className="relative z-10 pointer-events-none">
        {letrero && fase === "jugando" && (
          <p key={aviso.n} className={`entra max-w-xl mx-auto rounded-3xl px-4 py-2 flex items-center gap-3 leading-snug bg-white/95 border-[3px] ${aviso.tipo === "poder" ? "border-[#0b6b4f]" : "border-[#b3123f]"}`}>
            {aviso.tipo === "poder" ? <ShieldCheck className="h-8 w-8 shrink-0 text-navega-alga" aria-hidden="true" /> : <Retrato id={aviso.id as IdFigura} lado={52} />}
            <span><strong>{letrero.texto}:</strong> {letrero.significado}{aviso.tipo === "poder" && <span className="block text-navega-alga font-bold">{aviso.id === "copia" && !marcador.poderes.copia ? "¡Tu copia te salvó!" : proteccion[aviso.id].poder}</span>}</span>
          </p>
        )}
      </div>

      {fase === "pausa" && (
        <section ref={tarjeta} tabIndex={-1} className="panel relative z-20 max-w-md mx-auto mt-[12vh] text-center outline-none">
          <h2 className="mb-4 text-primary">Juego en pausa</h2>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="lg" onClick={() => { setFase("jugando"); escena.current?.pausar(false); }}><Play aria-hidden="true" /> Seguir</Button>
            <Button size="lg" variant="outline" onClick={empezar}><RotateCcw aria-hidden="true" /> Empezar de nuevo</Button>
          </div>
        </section>
      )}

      {fase === "subir" && (
        <section ref={tarjeta} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Subiste de nivel" className="panel entra relative z-20 max-w-4xl mx-auto mt-2 md:mt-[6vh] outline-none">
          <h2 className="mb-1 text-primary">¡Subiste al nivel {marcador.nivel}!</h2>
          <p className="mb-3">Elige una palabra para protegerte.</p>
          <div className="grid gap-3 md:grid-cols-3">
            {opciones.map((id, i) => { const p = proteccion[id]; const Icono = iconos[id]; return (
              <button key={id} type="button" onClick={() => elegir(id)} className="rounded-3xl border-4 border-[#0b6b4f] bg-white p-3 text-left leading-snug hover:scale-[1.03] active:scale-95 transition-transform">
                <span className="flex items-center gap-2 mb-1 font-titulo text-[1.15rem] text-navega-alga"><span className="grid place-items-center h-10 w-10 shrink-0 rounded-full border-2 border-[#ffd35a] bg-gradient-to-b from-[#17a076] to-[#07503d] text-white"><Icono className="h-6 w-6" aria-hidden="true" /></span>{i + 1}. {p.texto}</span>
                <span className="block mb-1.5">{p.significado}</span>
                <span className="block font-bold text-primary">{p.poder}</span>
              </button>
            ); })}
          </div>
        </section>
      )}

      {fase === "actividad" && actividad && <ActividadSelva key={actividad.a.id} actividad={actividad.a} final={actividad.final} alResponder={responder} alSeguir={seguirTrasActividad} />}

      {(fase === "gano" || fase === "perdio") && resultado && (
        <section ref={tarjeta} tabIndex={-1} className="panel entra relative z-10 max-w-2xl mx-auto mt-2 md:mt-6 outline-none">
          {resultado.gano && <Confeti />}
          <h2 className={`mb-1 text-[1.8rem] ${resultado.gano ? "text-primary" : "text-[#a3123f]"}`}>{resultado.gano ? "¡Protegiste tus datos!" : "¡Te robaron los datos!"}</h2>
          <p className="mb-3 max-w-none">
            {resultado.gano ? "Aguantaste los 5 minutos completos." : `Aguantaste ${enReloj(resultado.segundos)}. Puedes volver a intentarlo: recoge más palabras y no te quedes quieto.`} Sacaste a {resultado.eliminados} enemigos, hiciste {resultado.puntos} puntos{resultado.respondidas > 0 ? ` y respondiste bien ${resultado.acertadas} de ${resultado.respondidas}` : ""}.
          </p>
          <div className="rounded-2xl bg-navega-algaClaro p-4 mb-3">
            <h3 className="text-navega-alga">Para tu vida en línea</h3>
            <p className="max-w-none">{resultado.gano ? "Usa una contraseña larga y distinta en cada cuenta, activa la verificación en dos pasos y no compartas tus códigos." : "Si te pasa de verdad, no es tu culpa: cambia la contraseña y cuéntale a un adulto de confianza. En Colombia puedes llamar gratis a la línea 141 del ICBF."}</p>
          </div>
          {nuevas.length > 0 && <p className="mb-3 font-bold text-navega-sol">¡Ganaste {nuevas.length === 1 ? "la insignia" : "las insignias"} {insigniasSelva.filter((x) => nuevas.includes(x.id)).map((x) => `«${x.titulo}»`).join(", ")}!</p>}
          {repaso.length > 0 && (
            <details className="mb-4 rounded-2xl bg-white/80 p-3">
              <summary className="cursor-pointer font-bold">Repasa estas palabras ({repaso.length})</summary>
              <ul className="mt-2 space-y-1.5">{repaso.map((id) => <li key={id}><strong>{palabra[id].texto}:</strong> {palabra[id].significado}</li>)}</ul>
            </details>
          )}
          <div className="flex flex-wrap gap-3">
            <Button size="lg" onClick={empezar}><RotateCcw aria-hidden="true" /> Jugar otra vez</Button>
            {resultado.gano && <Link to="/temas/datos" className="btn-principal min-h-[3.5rem]">Seguir al examen</Link>}
            <Link to="/logros" className="btn-secundario min-h-[3.5rem]">Ver mis logros</Link>
          </div>
        </section>
      )}
    </LayoutJuego>
  );
}
