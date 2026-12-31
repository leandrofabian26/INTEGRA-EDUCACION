/*
  Lo que se guarda de cada juego. Va aparte de las reglas porque el almacén se
  carga al abrir la app: así las palabras y preguntas de los juegos no pesan en
  la primera carga.
*/
import type { IdInsignia } from "@/content/insignias";

export type Partida = {
  cartas: string[];       // id de la palabra en cada posición
  encontradas: string[];  // el bolsillo, en orden
  intentos: number;
  racha: number;
  puntos: number;
};

export type ProgresoJuego = {
  partida: Partida | null;
  puntos: number;                 // suma de todas las partidas
  completados: number;
  menosIntentos: number | null;
  insignias: IdInsignia[];
};

export const progresoVacio = (): ProgresoJuego => ({ partida: null, puntos: 0, completados: 0, menosIntentos: null, insignias: [] });

export type ProgresoRio = {
  puntos: number;       // suma de todas las partidas
  completados: number;  // veces que llegó al final del nivel 10
  superados: number;    // el nivel más alto que ha pasado, de 0 a 10
  insignias: IdInsignia[];
};

export const progresoRioVacio = (): ProgresoRio => ({ puntos: 0, completados: 0, superados: 0, insignias: [] });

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

export type ProgresoConcurso = {
  puntos: number;
  completados: number;   // veces que respondió bien las 15
  record: number;        // más puntos en una sola partida
  respondidas: number;
  acertadas: number;
  vistas: string[];      // preguntas que ya salieron, para no repetirlas
  insignias: IdInsignia[];
};
export const progresoConcursoVacio = (): ProgresoConcurso => ({ puntos: 0, completados: 0, record: 0, respondidas: 0, acertadas: 0, vistas: [], insignias: [] });

export const enReloj = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
