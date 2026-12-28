/* Reglas del juego de parejas. Funciones puras: no guardan ni dibujan nada. */
import { INTENTOS_GRAN_MEMORIA, type IdInsignia } from "@/content/insignias";

export const PUNTOS_PAREJA = 10;
export const PUNTOS_RACHA = 5; // extra por cada pareja seguida después de la primera

export type Partida = {
  cartas: string[];       // id de la palabra en cada posición
  encontradas: string[];  // el bolsillo, en orden
  intentos: number;
  racha: number;
  puntos: number;
};

/* Lo que se guarda por estudiante y juego. */
export type ProgresoJuego = {
  partida: Partida | null;
  puntos: number;                 // suma de todas las partidas
  completados: number;
  menosIntentos: number | null;
  insignias: IdInsignia[];
};

export const progresoVacio = (): ProgresoJuego => ({ partida: null, puntos: 0, completados: 0, menosIntentos: null, insignias: [] });

export function nuevaPartida(ids: string[]): Partida {
  const cartas = [...ids, ...ids];
  for (let i = cartas.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cartas[i], cartas[j]] = [cartas[j], cartas[i]];
  }
  return { cartas, encontradas: [], intentos: 0, racha: 0, puntos: 0 };
}

export const terminada = (p: Partida) => p.encontradas.length * 2 === p.cartas.length;

/* Aplica el resultado de voltear dos cartas. */
export function jugar(progreso: ProgresoJuego, a: number, b: number): ProgresoJuego {
  const p = progreso.partida;
  if (!p || a === b) return progreso;
  const acierto = p.cartas[a] === p.cartas[b];
  const racha = acierto ? p.racha + 1 : 0;
  const ganados = acierto ? PUNTOS_PAREJA + (racha > 1 ? PUNTOS_RACHA : 0) : 0;
  const partida: Partida = {
    ...p,
    encontradas: acierto ? [...p.encontradas, p.cartas[a]] : p.encontradas,
    intentos: p.intentos + 1,
    racha,
    puntos: p.puntos + ganados,
  };
  const fin = terminada(partida);
  const logradas = new Set(progreso.insignias);
  if (acierto) logradas.add("primera-pareja");
  if (racha >= 3) logradas.add("racha-3");
  if (fin) logradas.add("bolsillo-lleno");
  if (fin && partida.intentos <= INTENTOS_GRAN_MEMORIA) logradas.add("gran-memoria");
  return {
    partida,
    puntos: progreso.puntos + ganados,
    completados: progreso.completados + (fin ? 1 : 0),
    menosIntentos: fin ? Math.min(progreso.menosIntentos ?? Infinity, partida.intentos) : progreso.menosIntentos,
    insignias: [...logradas],
  };
}
