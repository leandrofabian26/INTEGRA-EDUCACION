import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Bike, Check, Dog, Flag, Heart, LifeBuoy, Lock, Map, Pause, Play, RotateCcw, Sailboat, TriangleAlert } from "lucide-react";
import Confeti from "@/components/Confeti";
import LayoutJuego from "@/components/layout/LayoutJuego";
import { Button } from "@/components/ui/button";
import { insigniasRio } from "@/content/insignias";
import { nivelesRio } from "@/content/rio";
import { crearEscenaRio, type EscenaRio, type Marcador } from "@/juego3d/escenaRio";
import { metrosTotales, proteccionPorId, riesgoPorId, terminarNivel, VIDA_MAXIMA, type Resultado } from "@/lib/rio";
import type { ProgresoRio } from "@/lib/progresos";
import { esDocente, guardarProgreso, leerProgreso, registrarEvento } from "@/lib/almacen";
import { ambiente, sonar } from "@/lib/sonidos";
import { useSesion } from "@/hooks/useSesion";

const JUEGO = "desconocidos";
const TOTAL = nivelesRio.length;
const VER_AVISO_MS = 3200;
type Fase = "mapa" | "cuenta" | "jugando" | "pausa" | "gano" | "perdio";
type Aviso = { tipo: "riesgo" | "proteccion" | "perro"; id: string; n: number };
const MORDISCO = { id: "perro", texto: "¡Te mordió el perro!", significado: "Te frenó y te devolvió un poco. Pedalea rápido para dejarlo atrás." };

/* El docente ve abiertos los 10 niveles. En desarrollo también se abren con ?prueba en la dirección. */
const todoAbierto = () => esDocente() || (import.meta.env.DEV && new URLSearchParams(location.search).has("prueba"));

const enCorazones = (vida: number) => (vida === 1 ? "medio corazón" : vida === 2 ? "1 corazón" : `${Math.floor(vida / 2)}${vida % 2 ? " y medio" : ""} corazones`);

function Corazones({ vida }: { vida: number }) {
  return (
    <span className="flex gap-0.5" role="img" aria-label={`Te queda ${enCorazones(vida)}`}>
      {Array.from({ length: VIDA_MAXIMA / 2 }, (_, i) => {
        const lleno = Math.max(0, Math.min(2, vida - i * 2)) * 50;
        return (
          <span key={`${i}-${lleno}`} className="late relative h-8 w-8" aria-hidden="true">
            <Heart className="absolute inset-0 h-8 w-8 text-[#8b93b8] fill-white" />
            <Heart className="absolute inset-0 h-8 w-8 text-[#d6204f] fill-[#ff3f6c]" style={{ clipPath: `inset(0 ${100 - lleno}% 0 0)` }} />
          </span>
        );
      })}
    </span>
  );
}

const COLOR_TRAMO = { rio: "#17a3b8", bajada: "#2f9447", subida: "#d9622f" };
const enBlanco = (i: number): Marcador => ({ segundos: nivelesRio[i].segundos, vida: VIDA_MAXIMA, puntos: 0, avance: 0, terreno: nivelesRio[i].tramos[0].tipo, fuerza: 0, perro: false });

/* Cuánto falta para la meta, con las bajadas en verde y las subidas en naranja. */
function Recorrido({ nivel, avance }: { nivel: number; avance: number }) {
  const { tramos, vehiculo } = nivelesRio[nivel];
  const Icono = vehiculo === "bici" ? Bike : Sailboat;
  return (
    <div className="vidrio relative z-10 pointer-events-none max-w-2xl mx-auto mb-2 rounded-full pl-5 pr-3 py-2 flex items-center gap-4" role="img" aria-label={`Llevas ${avance} de 100 del recorrido`}>
      <div className="relative flex-1 flex h-3 gap-0.5">
        {tramos.map((t, i) => <span key={i} className="h-full first:rounded-l-full last:rounded-r-full" style={{ width: `${(t.metros / metrosTotales(nivel)) * 100}%`, background: COLOR_TRAMO[t.tipo] }} />)}
        <span className="absolute top-1/2 grid place-items-center h-8 w-8 -ml-4 -mt-4 rounded-full bg-primary text-white" style={{ left: `${avance}%` }}><Icono className="h-5 w-5" /></span>
      </div>
      <Flag className="h-6 w-6 shrink-0 text-primary fill-current" />
    </div>
  );
}

/* Juego de Desconocidos: 10 niveles en 3D, en canoa y en bicicleta. Los obstáculos traen un riesgo escrito. */
export default function JuegoRio() {
  const { usuario } = useSesion();
  const nombre = usuario?.usuario;
  const [progreso, setProgreso] = useState<ProgresoRio | null>(null);
  const [fase, setFase] = useState<Fase>("mapa");
  const [nivel, setNivel] = useState(0);
  const [cuenta, setCuenta] = useState(3);
  const [marcador, setMarcador] = useState<Marcador>(() => enBlanco(0));
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [nuevas, setNuevas] = useState<string[]>([]);
  const [sin3D, setSin3D] = useState(false);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const escena = useRef<EscenaRio | null>(null);
  const tarjeta = useRef<HTMLElement>(null);
  const toque = useRef<number | null>(null);

  useEffect(() => {
    if (!nombre) return;
    leerProgreso(nombre, JUEGO).then(setProgreso);
    registrarEvento(nombre, "abrir_juego", JUEGO);
  }, [nombre]);

  // La escena se crea una sola vez; esto le da siempre la versión actual de lo que debe hacer al terminar.
  const alTerminar = useRef<(r: Resultado) => void>(() => {});
  alTerminar.current = (r) => {
    if (!nombre || !progreso) return;
    const siguiente = terminarNivel(progreso, nivel, r);
    const ganadas = siguiente.insignias.filter((x) => !progreso.insignias.includes(x));
    setProgreso(siguiente);
    setResultado(r);
    setNuevas(ganadas);
    setAviso(null);
    setFase(r.gano ? "gano" : "perdio");
    if (ganadas.length) setTimeout(() => sonar("insignia"), 700);
    guardarProgreso(nombre, JUEGO, siguiente);
    ganadas.forEach((x) => registrarEvento(nombre, "insignia", x));
    registrarEvento(nombre, r.gano ? "nivel_superado" : "nivel_perdido", `${JUEGO}: nivel ${nivel + 1}, ${r.puntos} puntos, ${enCorazones(r.vida)}`);
    if (r.gano && nivel === TOTAL - 1) registrarEvento(nombre, "juego_completado", `${JUEGO}: ${siguiente.puntos} puntos en total`);
  };

  const listo = Boolean(nombre && progreso);
  useEffect(() => {
    if (!listo || !lienzo.current) return;
    let activa = true;
    let n = 0;
    // Primero la letra: los letreros se dibujan una sola vez.
    Promise.all([document.fonts.load("600 80px Fredoka"), document.fonts.load("800 58px Nunito")]).catch(() => {}).then(() => {
      if (!activa || !lienzo.current) return;
      try {
        escena.current = crearEscenaRio(lienzo.current, {
          alCambiar: setMarcador,
          alGolpe: (id) => setAviso({ tipo: "riesgo", id, n: n++ }),
          alAyuda: (id) => setAviso({ tipo: "proteccion", id, n: n++ }),
          alMordisco: () => setAviso({ tipo: "perro", id: "perro", n: n++ }),
          alTerminar: (r) => alTerminar.current(r),
        });
      } catch {
        setSin3D(true);
      }
    });
    return () => { activa = false; escena.current?.destruir(); escena.current = null; };
  }, [listo]);

  // 3, 2, 1 y sale la canoa.
  useEffect(() => {
    if (fase !== "cuenta") return;
    sonar("cuenta");
    const t = setTimeout(() => {
      if (cuenta > 1) return setCuenta(cuenta - 1);
      sonar("salida");
      escena.current?.iniciar(nivel);
      setFase("jugando");
    }, 800);
    return () => clearTimeout(t);
  }, [fase, cuenta, nivel]);

  // El agua o el viento de fondo, solo mientras se juega.
  const { vehiculo } = nivelesRio[nivel];
  const suena = fase === "cuenta" || fase === "jugando";
  useEffect(() => { ambiente(!suena ? null : vehiculo === "bici" ? "bici" : "rio"); }, [suena, vehiculo]);

  // Los últimos segundos se oyen.
  const apura = fase === "jugando" && marcador.segundos <= 5 && marcador.segundos > 0;
  useEffect(() => { if (apura) sonar("tic"); }, [apura, marcador.segundos]);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), VER_AVISO_MS);
    return () => clearTimeout(t);
  }, [aviso]);

  const pausar = useCallback(() => {
    if (fase === "jugando") { escena.current?.pausar(true); setFase("pausa"); }
    if (fase === "cuenta") setFase("mapa");
  }, [fase]);
  const seguir = () => { escena.current?.pausar(false); setFase("jugando"); };

  // Teclas. Si el estudiante cambia de ventana, el juego se pausa solo.
  useEffect(() => {
    if (fase !== "jugando" && fase !== "cuenta") return;
    const tecla = (e: KeyboardEvent) => {
      const lado = ["ArrowLeft", "a", "A"].includes(e.key) ? -1 : ["ArrowRight", "d", "D"].includes(e.key) ? 1 : 0;
      if (lado) { e.preventDefault(); if (!e.repeat) escena.current?.girar(lado); }
      // Dejar la barra hundida no sirve: cada remada o pedalazo es un toque.
      else if (e.code === "Space") { e.preventDefault(); if (!e.repeat) escena.current?.impulsar(); }
      else if (["Escape", "p", "P"].includes(e.key)) pausar();
    };
    const oculta = () => { if (document.hidden) pausar(); };
    window.addEventListener("keydown", tecla);
    window.addEventListener("blur", pausar);
    document.addEventListener("visibilitychange", oculta);
    return () => {
      window.removeEventListener("keydown", tecla);
      window.removeEventListener("blur", pausar);
      document.removeEventListener("visibilitychange", oculta);
    };
  }, [fase, pausar]);

  useEffect(() => { if (fase === "gano" || fase === "perdio" || fase === "pausa") tarjeta.current?.focus(); }, [fase]);

  if (!progreso || !nombre) return <p className="p-8 text-white">Preparando la canoa…</p>;

  const empezar = (i: number) => {
    setNivel(i); setCuenta(3); setAviso(null); setResultado(null); setNuevas([]);
    setMarcador(enBlanco(i));
    escena.current?.preparar(i);
    (document.activeElement as HTMLElement | null)?.blur();
    setFase("cuenta");
  };
  const verMapa = () => { escena.current?.pasear(); setAviso(null); setFase("mapa"); };

  const datos = nivelesRio[nivel];
  const enRio = fase === "jugando" || fase === "cuenta" || fase === "pausa";
  const enBici = datos.vehiculo === "bici";
  const subiendo = fase === "jugando" && marcador.terreno === "subida";
  const conFuerza = !enBici || subiendo; // aquí avanza por su propio esfuerzo
  const animo = subiendo
    ? marcador.perro ? "¡Viene el perro! ¡Pedalea!" : marcador.fuerza < 4 ? "¡Subida! ¡Pedalea más rápido!" : "¡Subida! ¡Sigue pedaleando!"
    : !enBici && marcador.fuerza < 4 ? "¡Rema! ¡Rema más rápido!" : "";
  const accion = enBici ? (subiendo ? "¡Pedalea!" : "Pedalear") : "¡Rema!";
  const IconoAccion = enBici ? Bike : Sailboat;
  const letrero = aviso && (aviso.tipo === "perro" ? MORDISCO : (aviso.tipo === "riesgo" ? riesgoPorId : proteccionPorId)[aviso.id]);

  const flecha = (lado: -1 | 1) => (
    <button
      type="button"
      aria-label={lado < 0 ? "Girar a la izquierda" : "Girar a la derecha"}
      // Responde al tocar, no al soltar. El clic solo cuenta si viene del teclado.
      onPointerDown={() => escena.current?.girar(lado)}
      onClick={(e) => { if (e.detail === 0) escena.current?.girar(lado); }}
      className={`vidrio pointer-events-auto grid place-items-center rounded-full text-primary touch-manipulation select-none active:scale-90 transition-transform h-16 w-16 sm:h-20 sm:w-20`}
    >
      {lado < 0 ? <ArrowLeft className="h-10 w-10" aria-hidden="true" /> : <ArrowRight className="h-10 w-10" aria-hidden="true" />}
    </button>
  );

  return (
    <LayoutJuego en3D alAbrirMenu={pausar} cabecera={(
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
        <div className="text-white [text-shadow:0_1px_6px_rgb(20_10_80/0.85)]">
          {!enRio && <Link to="/temas/desconocidos" className="inline-flex items-center gap-1 text-white text-[0.95rem]"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Volver al tema</Link>}
          <h1 className="text-[1.25rem] md:text-[1.6rem]">{enRio ? `Nivel ${nivel + 1} de ${TOTAL}: ${datos.nombre}` : "La ruta de las alertas"}</h1>
        </div>
        {enRio && (
          <div className="flex items-center gap-2 shrink-0">
            <div className="vidrio rounded-2xl px-3 py-1.5"><Corazones vida={marcador.vida} /></div>
            <p className="vidrio rounded-2xl px-3 py-1 leading-tight text-center min-w-[5.5rem]">
              <span className="block text-[0.85rem]">Tiempo</span>
              <span className={`font-titulo text-[1.35rem] tabular-nums ${marcador.segundos <= 5 ? "text-[#b3123f]" : "text-primary"}`}>{marcador.segundos} s</span>
            </p>
            <p className="vidrio rounded-2xl px-3 py-1 leading-tight text-center min-w-[5rem] hidden sm:block"><span className="block text-[0.85rem]">Puntos</span><span className="font-titulo text-[1.35rem] text-primary tabular-nums">{marcador.puntos}</span></p>
          </div>
        )}
      </div>
    )}>
      <canvas ref={lienzo} className="fixed inset-0 z-[-1] h-full w-full" aria-hidden="true" />

      {sin3D ? (
        <section className="panel max-w-xl mx-auto mt-10 text-center">
          <h2 className="mb-2">Este equipo no puede mostrar el juego en 3D</h2>
          <p className="mb-4 mx-auto">Prueba con otro navegador, como Chrome o Edge, o avísale a tu docente.</p>
          <Link to="/temas/desconocidos" className="btn-secundario">Volver al tema</Link>
        </section>
      ) : fase === "mapa" ? (
        <section className="panel entra max-w-4xl mx-auto mt-2">
          <h2 className="mb-2 text-primary">Llega a la zona segura</h2>
          <p className="max-w-none mb-3">
            Rema por el río entre remolinos y piedras, y después monta en bicicleta por las vías del Guaviare, sin que el desconocido te alcance. Cada obstáculo trae escrito un <strong>riesgo de internet</strong>: gira hacia el otro lado para esquivarlo.
          </p>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 mb-4 text-[0.98rem] leading-snug">
            <li className="rounded-2xl bg-white/80 p-3 flex sm:flex-col gap-2"><span className="flex gap-1 shrink-0" aria-hidden="true"><kbd className="grid place-items-center h-8 w-8 rounded-lg bg-primary text-white"><ArrowLeft className="h-5 w-5" /></kbd><kbd className="grid place-items-center h-8 w-8 rounded-lg bg-primary text-white"><ArrowRight className="h-5 w-5" /></kbd></span>Gira con las flechas del teclado o con los botones.</li>
            <li className="rounded-2xl bg-white/80 p-3 flex sm:flex-col gap-2"><span className="flex gap-1 shrink-0 text-primary" aria-hidden="true"><Sailboat className="h-8 w-8" /><Bike className="h-8 w-8" /></span>Toca muchas veces la barra espaciadora o el botón para remar en el río y pedalear en las subidas, donde te persigue un perro.</li>
            <li className="rounded-2xl bg-white/80 p-3 flex sm:flex-col gap-2"><Heart className="h-8 w-8 shrink-0 text-[#d6204f] fill-[#ff3f6c]" aria-hidden="true" />Tienes un solo corazón. Con 2 golpes lo pierdes.</li>
            <li className="rounded-2xl bg-white/80 p-3 flex sm:flex-col gap-2"><LifeBuoy className="h-8 w-8 shrink-0 text-navega-alga" aria-hidden="true" />Las ayudas verdes te devuelven medio corazón.</li>
          </ul>
          <h3 className="mb-2">Elige un nivel</h3>
          <ol className="grid gap-2 grid-cols-2 sm:grid-cols-5">
            {nivelesRio.map((n, i) => {
              const abierto = todoAbierto() || i <= progreso.superados;
              const pasado = i < progreso.superados;
              return (
                <li key={n.nombre}>
                  <button
                    type="button"
                    disabled={!abierto}
                    onClick={() => empezar(i)}
                    aria-label={`Nivel ${i + 1}, en ${n.vehiculo === "bici" ? "bicicleta" : "canoa"}: ${n.nombre}, ${n.segundos} segundos${!abierto ? ". Cerrado: pasa el nivel anterior" : pasado ? ". Superado" : ""}`}
                    className={`w-full h-full min-h-[6.2rem] rounded-2xl p-2 flex flex-col items-center justify-center text-center text-white leading-tight transition-transform ${abierto ? "hover:scale-105" : ""}`}
                    style={{ background: !abierto ? "#5d6484" : pasado ? "linear-gradient(165deg, #1b8a5e, #0B5A43)" : "linear-gradient(165deg, #d8522a, #a3284f)" }}
                  >
                    <span className="flex items-center gap-1 font-titulo text-[1.5rem]">{i + 1}{!abierto ? <Lock className="h-5 w-5" aria-hidden="true" /> : pasado ? <Check className="h-6 w-6" aria-hidden="true" /> : <Play className="h-5 w-5 fill-current" aria-hidden="true" />}</span>
                    <span className="text-[0.9rem]">{n.nombre}</span>
                    <span className="flex items-center gap-1 text-[0.85rem]">{n.vehiculo === "bici" ? <Bike className="h-4 w-4" aria-hidden="true" /> : <Sailboat className="h-4 w-4" aria-hidden="true" />}{n.segundos} s</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      ) : enRio ? (
        <>
          {/* Zona para deslizar el dedo a los lados. */}
          <div
            className="fixed inset-0 z-0 touch-none"
            aria-hidden="true"
            onPointerDown={(e) => { toque.current = e.clientX; }}
            onPointerUp={(e) => {
              const d = toque.current === null ? 0 : e.clientX - toque.current;
              toque.current = null;
              if (Math.abs(d) > 30) escena.current?.girar(d < 0 ? -1 : 1);
            }}
          />
          <Recorrido nivel={nivel} avance={marcador.avance} />
          <div role="status" className="relative z-10 pointer-events-none">
            {letrero && fase === "jugando" && (
              <p key={aviso.n} className="vidrio entra max-w-2xl mx-auto rounded-3xl px-4 py-2.5 flex items-center gap-3 leading-snug">
                {aviso.tipo === "riesgo"
                  ? <TriangleAlert className="h-9 w-9 shrink-0 text-[#B3400A]" aria-hidden="true" />
                  : aviso.tipo === "perro" ? <Dog className="h-9 w-9 shrink-0 text-[#8a4a10]" aria-hidden="true" />
                  : <LifeBuoy className="h-9 w-9 shrink-0 text-navega-alga" aria-hidden="true" />}
                <span><strong>{letrero.texto}{aviso.tipo === "perro" ? "" : ":"}</strong> {letrero.significado}</span>
              </p>
            )}
          </div>
          {fase === "cuenta" && (
            <div className="relative z-10 mt-[12vh] text-center text-white [text-shadow:0_3px_16px_rgb(20_10_80/0.9)]" role="status">
              <p key={cuenta} className="late font-titulo text-[7rem] leading-none mx-auto">{cuenta}</p>
              <p className="font-titulo text-[1.6rem] mx-auto">{enBici ? "¡Ponte el casco!" : "¡Prepara el remo!"}</p>
            </div>
          )}
          {fase === "pausa" && (
            <section ref={tarjeta} tabIndex={-1} className="panel relative z-10 max-w-md mx-auto mt-[12vh] text-center">
              <h2 className="mb-4 text-primary">Juego en pausa</h2>
              <div className="flex flex-wrap justify-center gap-3">
                <Button size="lg" onClick={seguir}><Play aria-hidden="true" /> Seguir</Button>
                <Button size="lg" variant="outline" onClick={verMapa}><Map aria-hidden="true" /> Ver niveles</Button>
              </div>
            </section>
          )}
          {fase === "jugando" && (
            <>
              {animo && (
                <p className="fixed inset-x-0 bottom-32 sm:bottom-36 z-10 pointer-events-none text-center font-titulo text-[1.5rem] sm:text-[1.9rem] text-white max-w-none [text-shadow:0_2px_10px_rgb(20_10_80/0.95)]" role="status">
                  {animo}
                </p>
              )}
              <div className="fixed inset-x-0 bottom-4 z-10 px-4 flex items-end justify-between pointer-events-none">
                {/* Un pulgar gira y el otro rema o pedalea. */}
                <div className="flex gap-2">{flecha(-1)}{flecha(1)}</div>
                <button type="button" onClick={pausar} aria-label="Pausar" className="vidrio pointer-events-auto grid place-items-center h-12 w-12 rounded-full text-primary"><Pause className="h-6 w-6" aria-hidden="true" /></button>
                <button
                    type="button"
                    aria-label={enBici ? "Pedalear" : "Remar"}
                    onPointerDown={() => escena.current?.impulsar()}
                    onClick={(e) => { if (e.detail === 0) escena.current?.impulsar(); }}
                    className={`pointer-events-auto relative overflow-hidden grid place-items-center h-24 w-24 sm:h-28 sm:w-28 rounded-full border-4 border-white text-white leading-none touch-manipulation select-none active:scale-90 transition-transform ${conFuerza ? "bg-[#a3420f]" : "bg-[#5d6484]"}`}
                  >
                    {/* Se llena con la fuerza que lleva. */}
                    <span className="absolute inset-x-0 bottom-0 bg-[#18875a]" style={{ height: `${marcador.fuerza * 10}%` }} aria-hidden="true" />
                    <span className="relative flex flex-col items-center gap-1"><IconoAccion className="h-9 w-9" aria-hidden="true" /><span className="text-[0.95rem] font-bold">{accion}</span></span>
                </button>
              </div>
            </>
          )}
        </>
      ) : resultado && (
        <section ref={tarjeta} tabIndex={-1} className="panel entra relative max-w-2xl mx-auto mt-2 md:mt-6">
          {resultado.gano ? (
            <>
              <Confeti />
              <h2 className="mb-1 text-[1.8rem] text-primary">{nivel === TOTAL - 1 ? "¡Completaste toda la ruta!" : enBici ? "¡Llegaste a la zona segura!" : "¡Llegaste al puerto seguro!"}</h2>
              <p className="mb-3">Hiciste {resultado.puntos} puntos y terminaste con {enCorazones(resultado.vida)}.</p>
              <div className="rounded-2xl bg-navega-algaClaro p-4 mb-3"><h3 className="text-navega-alga">Para tu vida en línea</h3><p>{datos.consejo}</p></div>
            </>
          ) : (
            <>
              <h2 className="mb-1 text-[1.8rem] text-[#a3123f]">¡Te ha alcanzado el acosador!</h2>
              <p className="mb-3 max-w-none">{resultado.motivo === "tiempo" && `Se acabó el tiempo: ${enBici ? "en la subida, pedalea" : "rema"} con toques más rápidos. `}Esta vez no pudiste bloquearlo, pero puedes volver a intentarlo. Si algo así te pasa de verdad, <strong>no es tu culpa</strong> y sí hay qué hacer:</p>
              <ol className="grid gap-2 sm:grid-cols-2 mb-3">
                {["No le respondas más.", "Guarda capturas como prueba.", "Bloquéalo y repórtalo.", "Cuéntale a un adulto de confianza."].map((paso, i) => (
                  <li key={paso} className="rounded-2xl bg-white/80 p-2.5 flex items-center gap-3"><span className="grid place-items-center h-8 w-8 shrink-0 rounded-full bg-navega-alga text-white font-titulo">{i + 1}</span>{paso}</li>
                ))}
              </ol>
              <p className="mb-3 max-w-none">En Colombia también puedes llamar gratis a la <strong>línea 141</strong> del ICBF, a cualquier hora.</p>
            </>
          )}
          {nuevas.length > 0 && <p className="mb-3 font-bold text-navega-sol">¡Ganaste {nuevas.length === 1 ? "la insignia" : "las insignias"} {insigniasRio.filter((x) => nuevas.includes(x.id)).map((x) => `«${x.titulo}»`).join(" y ")}!</p>}
          {resultado.golpes.length > 0 && (
            <details className="mb-4 rounded-2xl bg-white/80 p-3">
              <summary className="cursor-pointer font-bold">Repasa los riesgos que te golpearon ({resultado.golpes.length})</summary>
              <ul className="mt-2 space-y-1.5">{resultado.golpes.map((id) => <li key={id}><strong>{riesgoPorId[id].texto}:</strong> {riesgoPorId[id].significado}</li>)}</ul>
            </details>
          )}
          <div className="flex flex-wrap gap-3">
            {resultado.gano && nivel < TOTAL - 1
              ? <Button size="lg" onClick={() => empezar(nivel + 1)}><ArrowRight aria-hidden="true" /> Nivel {nivel + 2}</Button>
              : <Button size="lg" onClick={() => empezar(nivel)}><RotateCcw aria-hidden="true" /> Intentar otra vez</Button>}
            <Button size="lg" variant="outline" onClick={verMapa}><Map aria-hidden="true" /> Ver niveles</Button>
            {resultado.gano && nivel === TOTAL - 1 && <Link to="/temas/desconocidos" className="btn-principal min-h-[3.5rem]">Seguir al examen</Link>}
            {resultado.gano && nivel === TOTAL - 1 && <Link to="/logros" className="btn-secundario min-h-[3.5rem]">Ver mis logros</Link>}
          </div>
        </section>
      )}
    </LayoutJuego>
  );
}
