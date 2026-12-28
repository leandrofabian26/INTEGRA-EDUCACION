/* Reglas del juego de Desconocidos (canoa y bicicleta). Funciones puras: no guardan ni dibujan nada. */
import type { IdInsignia } from "@/content/insignias";
import { nivelesRio, protecciones, riesgos, type Tramo } from "@/content/rio";

export const VIDA_MAXIMA = 6; // medios corazones: 3 corazones, cada golpe quita uno
export const PUNTOS_ESQUIVAR = 10;
export const PUNTOS_AYUDA = 15;
export const PUNTOS_MEDIO_CORAZON = 10; // por cada uno que quede al llegar a la meta

/* Los tres caminos del recorrido: 0 izquierda, 1 centro, 2 derecha. */
export type Fila = { metros: number; tipo: "riesgo" | "ayuda"; id: string; caminos: number[] };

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

/* ---------- movimiento ---------- */
const FRENO_SUBIDA = 0.9;
export const VELOCIDAD_MAXIMA_SUBIDA = 12;

export const metrosTotales = (indice: number) => nivelesRio[indice].tramos.reduce((s, t) => s + t.metros, 0);

/* En qué tramo va, y qué parte de él ha hecho (de 0 a 1). */
export function tramoEn(indice: number, metros: number): { tramo: Tramo; parte: number } {
  let resto = Math.max(0, metros);
  const { tramos } = nivelesRio[indice];
  for (const tramo of tramos) {
    if (resto < tramo.metros) return { tramo, parte: resto / tramo.metros };
    resto -= tramo.metros;
  }
  return { tramo: tramos[tramos.length - 1], parte: 1 };
}
const ritmoEn = (t: Tramo, parte: number) => t.velocidad + (t.hasta - t.velocidad) * parte;

/* En la subida la bicicleta se va frenando sola; en lo demás acelera hasta su velocidad. */
export function nuevaVelocidad(actual: number, tramo: Tramo, parte: number, dt: number): number {
  if (tramo.tipo === "rio") return ritmoEn(tramo, parte);
  if (tramo.tipo === "bajada") return Math.min(ritmoEn(tramo, parte), actual + 11 * dt);
  return actual * Math.exp(-(actual > VELOCIDAD_MAXIMA_SUBIDA ? 2.5 : FRENO_SUBIDA) * dt);
}
export const pedalear = (actual: number, indice: number) => Math.max(actual, Math.min(VELOCIDAD_MAXIMA_SUBIDA, actual + nivelesRio[indice].pedalazo));

/*
  Decide qué aparece en el recorrido y en qué metro. Siempre queda al menos un
  camino libre, y casi siempre se tapa el camino donde conviene estar: así hay
  que moverse para no chocar.
*/
export function crearFilas(indice: number): Fila[] {
  const { tramos, nuevos } = nivelesRio[indice];
  const conocidos = nivelesRio.slice(0, indice).flatMap((n) => n.nuevos);
  // Los riesgos nuevos salen primero, para que siempre se alcancen a ver.
  let bolsa = [...barajar(nuevos), ...barajar(conocidos)];
  const filas: Fila[] = [];
  let libre = 1, n = 0, inicio = 0;
  for (const t of tramos) {
    const fin = inicio + t.metros - t.velocidad;
    for (let metros = inicio + t.velocidad * 3; metros < fin; n++) {
      if (!bolsa.length) bolsa = barajar([...nuevos, ...conocidos]);
      const tapar = Math.random() < 0.85 ? libre : alguno([0, 1, 2]);
      const caminos = Math.random() < t.dobles ? (tapar === 0 || (tapar === 1 && Math.random() < 0.5) ? [0, 1] : [1, 2]) : [tapar];
      filas.push({ metros, tipo: "riesgo", id: bolsa.shift()!, caminos });
      libre = alguno([0, 1, 2].filter((c) => !caminos.includes(c)));
      const paso = t.separacion * ritmoEn(t, (metros - inicio) / t.metros);
      if (n % 4 === 2 && metros + paso < fin) filas.push({ metros: metros + paso / 2, tipo: "ayuda", id: alguno(protecciones).id, caminos: [alguno([0, 1, 2])] });
      metros += paso;
    }
    inicio += t.metros;
  }
  return filas;
}

export type Resultado = { gano: boolean; motivo: "meta" | "golpes" | "tiempo"; vida: number; puntos: number; golpes: string[] };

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
