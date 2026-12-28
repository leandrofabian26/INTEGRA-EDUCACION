/* Reglas del juego de «Mis datos personales». Funciones puras: no guardan ni dibujan nada. */
import type { IdInsignia } from "@/content/insignias";
import { actividades, type Actividad, type Letras } from "@/content/selva";

export const DURACION = 300;     // segundos de una partida
export const CADA_PAUSA = 60;    // cada cuánto se detiene el juego con una actividad
export const VIDA_MAXIMA = 6;    // medios corazones: 3 corazones, cada golpe quita medio
export const PUNTOS_ACTIVIDAD = 50;
export const PUNTOS_ENEMIGO = 1;
export const PUNTOS_FINAL = 100;
export const META_ENEMIGOS = 400;

export type ProgresoSelva = {
  puntos: number;
  completados: number;   // veces que aguantó hasta el final
  mejorTiempo: number;   // segundos
  respondidas: number;
  acertadas: number;
  vistas: string[];      // actividades que ya salieron, para no repetirlas
  insignias: IdInsignia[];
};
export const progresoSelvaVacio = (): ProgresoSelva => ({ puntos: 0, completados: 0, mejorTiempo: 0, respondidas: 0, acertadas: 0, vistas: [], insignias: [] });

export function barajar<T>(lista: readonly T[]): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

/* ---------- actividades ---------- */
type Clase = "opcion" | "completar" | "combinar";
/* Qué toca en cada pausa: primero una pregunta, después completar la palabra, luego combinar. */
const ORDEN: Clase[] = ["opcion", "completar", "combinar", "opcion", "completar"];
const claseDe = (a: Actividad): Clase => (a.tipo === "opcion" || a.tipo === "combinar" ? a.tipo : "completar");

/*
  Escoge al azar una que no haya salido. Prefiere las que usan palabras que ya
  aparecieron en la partida. Cuando se acaban las de una clase, esas vuelven a empezar.
*/
export function elegirActividad(minuto: number, vistas: string[], aparecidas: string[], enPartida: string[]): { actividad: Actividad; vistas: string[] } {
  const clase = ORDEN[(minuto - 1) % ORDEN.length];
  const deClase = actividades.filter((a) => claseDe(a) === clase);
  let quedan = deClase.filter((a) => !vistas.includes(a.id));
  let base = vistas;
  if (!quedan.length) {
    base = vistas.filter((id) => !deClase.some((a) => a.id === id));
    quedan = deClase.filter((a) => !enPartida.includes(a.id));
  }
  const conocidas = quedan.filter((a) => a.palabras.some((p) => aparecidas.includes(p)));
  const [actividad] = barajar(conocidas.length ? conocidas : quedan);
  return { actividad, vistas: [...base, actividad.id] };
}

const LETRAS = "ABCDEFGHILMNOPQRSTUV";
/* Las letras que faltan más tres que sobran. */
export function letrasParaEscoger(a: Letras): string[] {
  const buenas = a.faltan.map((i) => a.palabra[i]);
  const sobran = barajar([...LETRAS]).filter((l) => !buenas.includes(l)).slice(0, 3);
  return barajar([...buenas, ...sobran]);
}

/* ---------- final de la partida ---------- */
export type ResultadoSelva = {
  gano: boolean;
  segundos: number;
  eliminados: number;
  puntos: number;
  respondidas: number;
  acertadas: number;
  golpes: string[];      // amenazas que lo tocaron
};

export function terminarPartida(p: ProgresoSelva, r: ResultadoSelva): ProgresoSelva {
  const logradas = new Set(p.insignias);
  if (r.segundos >= 120) logradas.add("explorador-selva");
  if (r.eliminados >= META_ENEMIGOS) logradas.add("caza-amenazas");
  if (r.gano) logradas.add("guardian-datos");
  if (r.gano && r.respondidas > 0 && r.acertadas === r.respondidas) logradas.add("mente-protegida");
  return {
    ...p,
    puntos: p.puntos + r.puntos,
    completados: p.completados + (r.gano ? 1 : 0),
    mejorTiempo: Math.max(p.mejorTiempo, r.segundos),
    insignias: [...logradas],
  };
}

export const enReloj = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
