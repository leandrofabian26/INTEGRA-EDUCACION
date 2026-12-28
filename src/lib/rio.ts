/* Reglas del juego del río. Funciones puras: no guardan ni dibujan nada. */
import type { IdInsignia } from "@/content/insignias";
import { nivelesRio, protecciones, riesgos } from "@/content/rio";

export const VIDA_MAXIMA = 6; // medios corazones: 3 corazones, cada golpe quita uno
export const PUNTOS_ESQUIVAR = 10;
export const PUNTOS_SALVAVIDAS = 15;
export const PUNTOS_MEDIO_CORAZON = 10; // por cada uno que quede al llegar al puerto

/* Los tres caminos del río: 0 izquierda, 1 centro, 2 derecha. */
export type Fila = { tiempo: number; tipo: "arbol" | "salvavidas"; id: string; caminos: number[] };

export type ProgresoRio = {
  puntos: number;       // suma de todas las partidas
  completados: number;  // veces que llegó al final del nivel 10
  superados: number;    // el nivel más alto que ha pasado, de 0 a 10
  insignias: IdInsignia[];
};

export const progresoRioVacio = (): ProgresoRio => ({ puntos: 0, completados: 0, superados: 0, insignias: [] });

function barajar<T>(lista: T[]): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}
const alguno = <T,>(lista: T[]) => lista[Math.floor(Math.random() * lista.length)];

/*
  Decide qué baja por el río y cuándo llega al niño. Siempre queda al menos un
  camino libre, y casi siempre se tapa el camino donde conviene estar: así hay
  que moverse para no chocar.
*/
export function crearFilas(indice: number): Fila[] {
  const { segundos, separacion, dobles, nuevos } = nivelesRio[indice];
  const conocidos = nivelesRio.slice(0, indice).flatMap((n) => n.nuevos);
  // Los riesgos nuevos salen primero, para que siempre se alcancen a ver.
  let bolsa = [...barajar(nuevos), ...barajar(conocidos)];
  const filas: Fila[] = [];
  let libre = 1;
  let n = 0;
  for (let tiempo = 3.4; tiempo < segundos - 1.2; tiempo += separacion, n++) {
    if (!bolsa.length) bolsa = barajar([...nuevos, ...conocidos]);
    const tapar = Math.random() < 0.8 ? libre : alguno([0, 1, 2]);
    const caminos = Math.random() < dobles ? (tapar === 0 || (tapar === 1 && Math.random() < 0.5) ? [0, 1] : [1, 2]) : [tapar];
    filas.push({ tiempo, tipo: "arbol", id: bolsa.shift()!, caminos });
    libre = alguno([0, 1, 2].filter((c) => !caminos.includes(c)));
    const haySitio = tiempo + separacion < segundos - 1.2;
    if (n % 4 === 2 && haySitio) filas.push({ tiempo: tiempo + separacion / 2, tipo: "salvavidas", id: alguno(protecciones).id, caminos: [alguno([0, 1, 2])] });
  }
  return filas;
}

export type Resultado = { gano: boolean; vida: number; puntos: number; golpes: string[] };

/* Suma lo logrado al terminar un nivel, se gane o se pierda. */
export function terminarNivel(progreso: ProgresoRio, indice: number, r: Resultado): ProgresoRio {
  const nivel = indice + 1;
  const logradas = new Set(progreso.insignias);
  if (r.gano) {
    logradas.add("primer-puerto");
    if (r.vida === VIDA_MAXIMA) logradas.add("remo-firme");
    if (nivel >= 5) logradas.add("mitad-del-rio");
    if (nivel === nivelesRio.length) logradas.add("guardian-del-rio");
  }
  return {
    puntos: progreso.puntos + r.puntos,
    completados: progreso.completados + (r.gano && nivel === nivelesRio.length ? 1 : 0),
    superados: r.gano ? Math.max(progreso.superados, nivel) : progreso.superados,
    insignias: [...logradas],
  };
}

export const riesgoPorId = Object.fromEntries(riesgos.map((r) => [r.id, r]));
export const proteccionPorId = Object.fromEntries(protecciones.map((p) => [p.id, p]));
