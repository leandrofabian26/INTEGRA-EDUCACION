/* Reglas del concurso de Noticias falsas. Funciones puras: no guardan ni dibujan nada. */
import { preguntas, type Dificultad, type Pregunta } from "@/content/concurso";
import type { ProgresoConcurso } from "./progresos";

export const TIEMPO = 30;               // segundos por pregunta
/* Puntos acumulados al acertar cada pregunta. */
export const PREMIOS = [10, 20, 30, 40, 50, 80, 110, 140, 170, 200, 300, 400, 500, 700, 1000];
/* Preguntas (contando desde 1) que dejan un seguro: esos puntos ya no se pierden. */
export const SEGUROS = [5, 10];
const POR_DIFICULTAD = PREMIOS.length / 3;
const DIFICULTADES: Dificultad[] = [1, 2, 3];

export type IdAyuda = "mitad" | "amigo" | "publico" | "cambio" | "doble" | "presentador";
/* Una pregunta ya en pantalla: opciones barajadas y cuáles se han quitado. */
export type EnJuego = { pregunta: Pregunta; opciones: string[]; correcta: number; quitadas: number[] };

export function barajar<T>(lista: readonly T[]): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export function servir(pregunta: Pregunta): EnJuego {
  const opciones = barajar(pregunta.opciones);
  return { pregunta, opciones, correcta: opciones.indexOf(pregunta.opciones[0]), quitadas: [] };
}

/* 5 preguntas de cada dificultad, primero las que no ha visto, y una de repuesto de cada una para el cambio. */
export function armarPartida(vistas: string[]): { turno: Pregunta[]; repuestos: Record<Dificultad, Pregunta> } {
  const turno: Pregunta[] = [];
  const repuestos = {} as Record<Dificultad, Pregunta>;
  DIFICULTADES.forEach((d) => {
    const grupo = barajar(preguntas.filter((p) => p.dificultad === d));
    const orden = [...grupo.filter((p) => !vistas.includes(p.id)), ...grupo.filter((p) => vistas.includes(p.id))];
    turno.push(...orden.slice(0, POR_DIFICULTAD));
    repuestos[d] = orden[POR_DIFICULTAD];
  });
  return { turno, repuestos };
}

/* Anota la pregunta como vista. Cuando ya salieron todas las de su dificultad, esas vuelven a empezar. */
export function anotarVista(vistas: string[], p: Pregunta): string[] {
  const nuevas = vistas.includes(p.id) ? vistas : [...vistas, p.id];
  const grupo = preguntas.filter((x) => x.dificultad === p.dificultad).map((x) => x.id);
  return grupo.every((id) => nuevas.includes(id)) ? [...nuevas.filter((id) => !grupo.includes(id)), p.id] : nuevas;
}

const visibles = (q: EnJuego) => q.opciones.map((_, i) => i).filter((i) => !q.quitadas.includes(i));
const malas = (q: EnJuego) => barajar(visibles(q).filter((i) => i !== q.correcta));
export const quedan = (q: EnJuego) => visibles(q).length;

/* 50:50: deja la correcta y una mala. */
export const quitarMitad = (q: EnJuego): EnJuego => ({ ...q, quitadas: [...q.quitadas, ...malas(q).slice(1)] });

/* El amigo a veces da la correcta y a veces solo descarta una mala. Nunca se equivoca. */
export function llamarAmigo(q: EnJuego): { tipo: "respuesta" | "descarta"; opcion: number } {
  if (quedan(q) > 2 && Math.random() < 0.5) return { tipo: "descarta", opcion: malas(q)[0] };
  return { tipo: "respuesta", opcion: q.correcta };
}

/*
  Votos del público, en porcentaje. En las fáciles casi siempre gana la correcta;
  en las difíciles, una de cada cuatro veces gana una mala: la mayoría también se equivoca.
*/
export function votarPublico(q: EnJuego): number[] {
  const votos = q.opciones.map(() => 0);
  const otras = malas(q);
  const seEquivoca = q.pregunta.dificultad === 3 && Math.random() < 0.25;
  const favorita = seEquivoca ? otras[0] : q.correcta;
  const resto = visibles(q).filter((i) => i !== favorita);
  const base = [0, 66, 54, 44][q.pregunta.dificultad];
  votos[favorita] = Math.max(base, resto.length === 1 ? 56 : 0) + Math.floor(Math.random() * 12);
  let falta = 100 - votos[favorita];
  barajar(resto).forEach((i, n, lista) => {
    const parte = n === lista.length - 1 ? falta : Math.round((falta / (lista.length - n)) * (0.7 + Math.random() * 0.6));
    votos[i] = parte;
    falta -= parte;
  });
  return votos;
}

/* ---------- final de la partida ---------- */
export type Final = "gano" | "retiro" | "fallo" | "tiempo";
export type ResultadoConcurso = { final: Final; puntos: number; buenas: number; ayudas: number };

export const seguroDe = (buenas: number) => { const s = SEGUROS.filter((n) => n <= buenas).pop(); return s ? PREMIOS[s - 1] : 0; };
export const ganadoCon = (buenas: number) => (buenas ? PREMIOS[buenas - 1] : 0);
export const puntosAlTerminar = (final: Final, buenas: number) => (final === "gano" || final === "retiro" ? ganadoCon(buenas) : seguroDe(buenas));

export function terminarConcurso(p: ProgresoConcurso, r: ResultadoConcurso): ProgresoConcurso {
  const logradas = new Set(p.insignias);
  if (r.buenas >= 5) logradas.add("ojo-curioso");
  if (r.buenas >= 10) logradas.add("lupa-de-plata");
  if (r.buenas >= 5 && r.ayudas === 0) logradas.add("cabeza-propia");
  if (r.final === "gano") logradas.add("detective-verdad");
  return {
    ...p,
    puntos: p.puntos + r.puntos,
    completados: p.completados + (r.final === "gano" ? 1 : 0),
    record: Math.max(p.record, r.puntos),
    insignias: [...logradas],
  };
}
