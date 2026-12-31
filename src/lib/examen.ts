/* Reglas del examen de cada nivel. Funciones puras: no guardan ni dibujan nada. */
import { examenes, type PreguntaExamen } from "@/content/examenes";
import type { IdModulo } from "./progresos";

export const PREGUNTAS = 4;        // por intento
export const PARA_APROBAR = 3;     // respuestas correctas
export const TIEMPO_EXAMEN = 180;  // segundos para todo el examen

export type EnExamen = { pregunta: PreguntaExamen; opciones: string[] };
export type ResultadoExamen = { buenas: number; aprobado: boolean };

function barajar<T>(lista: readonly T[]): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

/*
  Escoge las preguntas de un intento entre las que no han salido. Cuando se
  acaban, el banco vuelve a empezar, pero sin repetir las del intento anterior.
  Devuelve también la lista de vistas que hay que guardar, en orden de salida.
*/
export function armarExamen(modulo: IdModulo, vistas: string[]): { turno: EnExamen[]; vistas: string[] } {
  const banco = examenes[modulo];
  const libres = (v: string[]) => banco.filter((p) => !v.includes(p.id));
  const usadas = libres(vistas).length >= PREGUNTAS ? vistas : vistas.slice(-PREGUNTAS);
  const turno = barajar(libres(usadas)).slice(0, PREGUNTAS);
  return {
    turno: turno.map((pregunta) => ({ pregunta, opciones: barajar(pregunta.opciones) })),
    vistas: [...usadas, ...turno.map((p) => p.id)],
  };
}

/* La primera opción escrita en el banco es la correcta. */
export const acierta = (e: EnExamen, respuesta?: string) => respuesta === e.pregunta.opciones[0];

export function calificar(turno: EnExamen[], respuestas: (string | undefined)[]): ResultadoExamen {
  const buenas = turno.filter((e, i) => acierta(e, respuestas[i])).length;
  return { buenas, aprobado: buenas >= PARA_APROBAR };
}
