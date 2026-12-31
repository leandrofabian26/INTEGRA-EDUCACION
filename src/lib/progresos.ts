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

/*
  ---------- el camino de los 4 niveles ----------
  Cada nivel se abre con la insignia del anterior. La insignia se gana con tres
  pasos: ver el video o cómic, pasar el juego y aprobar el examen.
*/
export const ORDEN_MODULOS = ["ciberacoso", "desconocidos", "datos", "desinformacion"] as const;
export type IdModulo = (typeof ORDEN_MODULOS)[number];
export const esModulo = (id?: string): id is IdModulo => (ORDEN_MODULOS as readonly string[]).includes(id ?? "");

export type ProgresoModulo = {
  material: boolean;     // ya vio el video o leyó el cómic
  aprobado: boolean;     // tiene la insignia del nivel
  fecha?: string;        // cuándo aprobó por primera vez
  intentos: number;      // exámenes empezados
  vistas: string[];      // preguntas que ya salieron, en orden
};
export const progresoModuloVacio = (): ProgresoModulo => ({ material: false, aprobado: false, intentos: 0, vistas: [] });

export type Paso = ProgresoModulo & { abierto: boolean; juego: boolean };
export type Camino = Record<IdModulo, Paso>;

/* En el concurso basta con llegar al segundo seguro (10 buenas); los demás juegos hay que terminarlos. */
export const juegoPasado = (id: IdModulo, p: { completados: number; insignias: IdInsignia[] }) =>
  id === "desinformacion" ? p.insignias.includes("lupa-de-plata") : p.completados > 0;

export const enReloj = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
