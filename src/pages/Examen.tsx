import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Clock, ClipboardCheck, Lock, RotateCcw, X } from "lucide-react";
import Confeti from "@/components/Confeti";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { insigniasModulo } from "@/content/insignias";
import { temas } from "@/content/temas";
import { useCamino } from "@/hooks/useCamino";
import { esDocente, guardarModulo, registrarEvento, sesionActual } from "@/lib/almacen";
import { acierta, armarExamen, calificar, PARA_APROBAR, PREGUNTAS, TIEMPO_EXAMEN, type EnExamen, type ResultadoExamen } from "@/lib/examen";
import { sonar } from "@/lib/sonidos";
import { enReloj, esModulo, type IdModulo } from "@/lib/progresos";
import NotFound from "./NotFound";

export default function PaginaExamen() {
  const { id } = useParams();
  return esModulo(id) ? <Examen key={id} id={id} /> : <NotFound />;
}

/* Examen de un nivel: 4 preguntas al azar con tiempo. Se puede repetir y siempre cambian. */
function Examen({ id }: { id: IdModulo }) {
  const tema = temas.find((t) => t.id === id)!;
  const insignia = insigniasModulo.find((x) => x.modulo === id)!;
  const siguiente = temas.find((t) => t.nivel === tema.nivel + 1);
  const { camino, recargar } = useCamino();
  const [turno, setTurno] = useState<EnExamen[]>([]);
  const [respuestas, setRespuestas] = useState<string[]>([]); // una por pregunta ya contestada
  const [elegida, setElegida] = useState<string | null>(null);
  const [limite, setLimite] = useState(0); // a qué hora se acaba
  const [quedan, setQuedan] = useState(TIEMPO_EXAMEN);
  const [resultado, setResultado] = useState<(ResultadoExamen & { nueva: boolean; aTiempo: boolean }) | null>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const enCurso = turno.length > 0 && !resultado;
  const paso = camino?.[id];

  const terminar = useCallback(async (dadas: string[], aTiempo: boolean) => {
    const r = calificar(turno, dadas);
    const nueva = r.aprobado && !paso?.aprobado;
    setResultado({ ...r, nueva, aTiempo });
    sonar(nueva ? "insignia" : r.aprobado ? "victoria" : "fallo");
    const usuario = sesionActual();
    if (!usuario) return;
    const segundos = Math.min(TIEMPO_EXAMEN, Math.round(TIEMPO_EXAMEN - (limite - Date.now()) / 1000));
    const detalle = turno.map((e, i) => `${e.pregunta.id} ${acierta(e, dadas[i]) ? "bien" : dadas[i] ? "mal" : "sin responder"}`).join(", ");
    if (r.aprobado) await guardarModulo(usuario, id, nueva ? { aprobado: true, fecha: new Date().toISOString() } : { aprobado: true });
    await registrarEvento(usuario, r.aprobado ? "examen_aprobado" : "examen_por_repetir", `${id}: ${r.buenas} de ${PREGUNTAS}, ${segundos} segundos, ${detalle}`);
    if (nueva) await registrarEvento(usuario, "insignia", insignia.id);
    recargar();
  }, [turno, paso?.aprobado, limite, id, insignia.id, recargar]);

  useEffect(() => {
    if (!enCurso) return;
    const reloj = setInterval(() => {
      const falta = Math.max(0, Math.ceil((limite - Date.now()) / 1000));
      setQuedan(falta);
      if (falta === 0) terminar(respuestas, false);
    }, 250);
    return () => clearInterval(reloj);
  }, [enCurso, limite, respuestas, terminar]);

  // Al cambiar de pregunta o ver el resultado, el foco pasa al título nuevo.
  useEffect(() => {
    if (!turno.length) return;
    window.scrollTo({ top: 0 });
    titulo.current?.focus({ preventScroll: true });
  }, [turno, respuestas.length, resultado]);

  if (!paso) return <Layout><p className="text-white">Cargando…</p></Layout>;

  const faltaMaterial = Boolean(tema.comic || tema.video) && !paso.material;
  const volver = <Link to={`/temas/${id}`} className="inline-flex items-center gap-2 mb-3 text-white"><ArrowLeft className="h-5 w-5" aria-hidden="true" /> Volver al nivel {tema.nivel}</Link>;

  const empezar = async () => {
    const armado = armarExamen(id, paso.vistas);
    const usuario = sesionActual();
    // Se anotan al empezar: si se sale en la mitad, el próximo intento también trae otras.
    if (usuario) await guardarModulo(usuario, id, { vistas: armado.vistas, intentos: paso.intentos + 1 });
    recargar();
    setRespuestas([]);
    setElegida(null);
    setResultado(null);
    setQuedan(TIEMPO_EXAMEN);
    setLimite(Date.now() + TIEMPO_EXAMEN * 1000);
    setTurno(armado.turno);
  };

  const seguir = () => {
    if (!elegida) return;
    const dadas = [...respuestas, elegida];
    setRespuestas(dadas);
    setElegida(null);
    if (dadas.length === turno.length) terminar(dadas, true);
  };

  if (!esDocente() && (faltaMaterial || !paso.juego)) {
    return (
      <Layout>
        {volver}
        <section className="panel text-center flex flex-col items-center">
          <Lock className="h-14 w-14 mb-3 text-navega-sol" aria-hidden="true" />
          <h1 className="mb-3">Todavía no puedes presentar el examen</h1>
          <p className="mb-1">Antes te falta:</p>
          <ul className="mb-5 font-bold">
            {faltaMaterial && <li>{tema.comic ? "Leer el cómic completo" : "Mirar el video completo"}</li>}
            {!paso.juego && <li>{tema.paraPasar}</li>}
          </ul>
          <Link to={`/temas/${id}`} className="btn-principal">Ir al nivel {tema.nivel}</Link>
        </section>
      </Layout>
    );
  }

  if (resultado) {
    return (
      <Layout>
        {volver}
        <section className="panel relative mb-5 text-center flex flex-col items-center">
          {resultado.aprobado && <Confeti />}
          <span className={`grid place-items-center h-28 w-28 mb-3 rounded-full text-white border-4 border-white shadow-lg ${resultado.aprobado ? "flota" : "grayscale opacity-60"}`} style={{ background: insignia.color }}>
            <insignia.icono className="h-14 w-14" aria-hidden="true" />
          </span>
          <h1 ref={titulo} tabIndex={-1} className="mb-2 text-primary outline-none">
            {resultado.nueva ? `¡Ganaste la insignia «${insignia.titulo}»!` : resultado.aprobado ? "¡Aprobaste otra vez!" : resultado.aTiempo ? "¡Casi! Inténtalo otra vez" : "Se acabó el tiempo"}
          </h1>
          <p className="mb-5">
            Respondiste bien <strong>{resultado.buenas} de {PREGUNTAS}</strong>.{" "}
            {resultado.nueva ? (siguiente ? `Se abrió el nivel ${siguiente.nivel}: ${siguiente.titulo}.` : "Completaste los 4 niveles y ganaste tu diploma.")
              : !resultado.aprobado && `Necesitas ${PARA_APROBAR}. Puedes repetirlo las veces que quieras y las preguntas serán otras.`}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {resultado.aprobado
              ? siguiente ? <Link to={`/temas/${siguiente.id}`} className="btn-principal">Ir al nivel {siguiente.nivel} <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link> : <Link to="/certificacion" className="btn-principal">Ver mi diploma <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
              : <Button size="lg" onClick={empezar}><RotateCcw aria-hidden="true" /> Intentar otra vez</Button>}
            <Link to={`/temas/${id}`} className="btn-secundario">Repasar el nivel {tema.nivel}</Link>
          </div>
        </section>
        <section className="panel">
          <h2 className="mb-3">Tus respuestas</h2>
          <ol className="space-y-3">
            {turno.map((e, i) => {
              const bien = acierta(e, respuestas[i]);
              return (
                <li key={e.pregunta.id} className={`rounded-2xl p-4 flex gap-3 ${bien ? "bg-navega-algaClaro" : "bg-navega-solClaro"}`}>
                  <span className={`grid place-items-center h-8 w-8 shrink-0 rounded-full text-white ${bien ? "bg-[#0B6B4F]" : "bg-[#C2410C]"}`}>{bien ? <Check className="h-5 w-5" aria-hidden="true" /> : <X className="h-5 w-5" aria-hidden="true" />}</span>
                  <div>
                    <h3>{e.pregunta.pregunta}</h3>
                    <p>{respuestas[i] ? <>Respondiste: {respuestas[i]}{bien ? ". ¡Muy bien!" : "."}</> : "No alcanzaste a responderla."}</p>
                    {!bien && <p>La correcta es: <strong>{e.pregunta.opciones[0]}</strong></p>}
                    <p className="mt-1">{e.pregunta.explicacion}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </Layout>
    );
  }

  const n = respuestas.length;
  const actual = turno[n];
  if (!actual) {
    return (
      <Layout>
        {volver}
        <section className="panel text-center flex flex-col items-center">
          <ClipboardCheck className="h-16 w-16 mb-3 text-primary" aria-hidden="true" />
          <h1 className="mb-1">Examen del nivel {tema.nivel}</h1>
          <p className="mb-4 text-muted-foreground">{tema.titulo}</p>
          <ul className="mb-5 space-y-2 text-left list-disc pl-6">
            <li>Son {PREGUNTAS} preguntas y tienes {TIEMPO_EXAMEN / 60} minutos en total.</li>
            <li>Con {PARA_APROBAR} respuestas buenas ganas la insignia «{insignia.titulo}».</li>
            <li>Si no apruebas, lo repites las veces que necesites. Las preguntas cambian.</li>
          </ul>
          <Button size="lg" onClick={empezar}><ClipboardCheck aria-hidden="true" /> Empezar el examen</Button>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      <section className="panel">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <p className="font-bold text-primary">Pregunta {n + 1} de {turno.length}</p>
          <p role="timer" aria-label="Tiempo que queda" className={`inline-flex items-center gap-2 rounded-full px-4 py-1 font-titulo text-[1.3rem] ${quedan <= 30 ? "bg-[#ffe9ee] text-[#8f1034]" : "bg-secondary"}`}><Clock className="h-5 w-5" aria-hidden="true" /> {enReloj(quedan)}</p>
        </div>
        <h1 ref={titulo} tabIndex={-1} className="mb-4 text-[1.5rem] outline-none">{actual.pregunta.pregunta}</h1>
        <div className="grid gap-3 mb-5">
          {actual.opciones.map((o, i) => (
            <button key={o} type="button" aria-pressed={elegida === o} onClick={() => setElegida(o)} className={`rounded-2xl border-[3px] px-4 py-3 min-h-[3.25rem] flex items-center gap-3 text-left font-bold leading-snug ${elegida === o ? "border-primary bg-secondary" : "border-[#b9c4ee] bg-white hover:border-primary"}`}>
              <span className={`grid place-items-center h-8 w-8 shrink-0 rounded-full font-titulo ${elegida === o ? "bg-primary text-white" : "bg-secondary text-primary"}`} aria-hidden="true">{"ABCD"[i]}</span>{o}
            </button>
          ))}
        </div>
        <Button size="lg" disabled={!elegida} onClick={seguir}>{n === turno.length - 1 ? "Terminar el examen" : "Siguiente"} <ArrowRight aria-hidden="true" /></Button>
      </section>
    </Layout>
  );
}
