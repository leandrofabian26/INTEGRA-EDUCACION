/* Reglas del juego de Desconocidos (canoa y bicicleta). Funciones puras: no guardan ni dibujan nada. */
import { nivelesRio, protecciones, riesgos, type Tramo } from "@/content/rio";
import type { ProgresoRio } from "./progresos";

export const VIDA_MAXIMA = 2; // medios corazones: un solo corazón, que aguanta 2 golpes
export const PUNTOS_ESQUIVAR = 10;
export const PUNTOS_AYUDA = 15;
export const PUNTOS_MEDIO_CORAZON = 10; // por cada uno que quede al llegar a la meta

/* Lo que aparece en el recorrido. Las piedritas de la bajada no traen palabra: frenan, pero no quitan vida. */
/* Los tres caminos del recorrido: 0 izquierda, 1 centro, 2 derecha. */
/*
  En el río también hay remolinos, siempre en la mitad, y piedras que flotan hacia
  el niño: `caminos` de una piedra es solo donde aparece, después lo busca.
*/
export type Forma = "arbol" | "remolino" | "piedra";
export type Fila = { forma: Forma; metros: number; tipo: "riesgo" | "ayuda" | "piedritas"; id: string; caminos: number[] };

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
export const ritmoEn = (t: Tramo, parte: number) => t.velocidad + (t.hasta - t.velocidad) * parte;

/*
  El río: cada remada empuja y el agua va frenando la canoa hasta dejarla a la
  velocidad de la corriente. Todo va en proporción al ritmo del tramo.
*/
const CORRIENTE = 0.5, TOPE_REMO = 1.15, EMPUJE_REMO = 0.225, FRENO_AGUA = 0.9;
export const remar = (actual: number, tramo: Tramo, parte: number) => { const r = ritmoEn(tramo, parte); return Math.max(actual, Math.min(r * TOPE_REMO, actual + r * EMPUJE_REMO)); };
/* De 0 (lo lleva la corriente) a 1 (rema lo más rápido posible). */
export const fuerzaRemo = (actual: number, tramo: Tramo, parte: number) => { const r = ritmoEn(tramo, parte); return Math.max(0, Math.min(1, (actual / r - CORRIENTE) / (TOPE_REMO - CORRIENTE))); };

/* En la subida la bicicleta se va frenando sola; en la bajada acelera hasta su velocidad. */
export function nuevaVelocidad(actual: number, tramo: Tramo, parte: number, dt: number): number {
  if (tramo.tipo === "rio") { const corriente = ritmoEn(tramo, parte) * CORRIENTE; return corriente + (actual - corriente) * Math.exp(-FRENO_AGUA * dt); }
  if (tramo.tipo === "bajada") return Math.min(ritmoEn(tramo, parte), actual + 11 * dt);
  return actual * Math.exp(-(actual > VELOCIDAD_MAXIMA_SUBIDA ? 2.5 : FRENO_SUBIDA) * dt);
}
export const pedalear = (actual: number, indice: number) => Math.max(actual, Math.min(VELOCIDAD_MAXIMA_SUBIDA, actual + nivelesRio[indice].pedalazo));

/* ---------- el perro de las subidas ---------- */
export const DISTANCIA_PERRO = 5;       // metros detrás del niño, lo más lejos que se queda
export const EMPUJON_MORDISCO = -5;     // al morder, la bicicleta rueda un poco hacia atrás
/* Se acerca si el niño va más lento que él. */
export const distanciaPerro = (actual: number, velocidad: number, indice: number, dt: number) => Math.min(DISTANCIA_PERRO, actual + (velocidad - nivelesRio[indice].perro) * dt);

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
      const suerte = Math.random();
      const forma: Forma = t.tipo !== "rio" ? "arbol" : suerte < 0.28 ? "piedra" : suerte < 0.55 ? "remolino" : "arbol";
      const tapar = forma === "remolino" ? 1 : Math.random() < 0.85 ? libre : alguno([0, 1, 2]);
      const caminos = forma === "arbol" && Math.random() < t.dobles ? (tapar === 0 || (tapar === 1 && Math.random() < 0.5) ? [0, 1] : [1, 2]) : [tapar];
      filas.push({ forma, metros, tipo: "riesgo", id: bolsa.shift()!, caminos });
      libre = alguno([0, 1, 2].filter((c) => !caminos.includes(c)));
      const paso = t.separacion * ritmoEn(t, (metros - inicio) / t.metros);
      if (n % 4 === 2 && metros + paso < fin) filas.push({ forma: "arbol", metros: metros + paso / 2, tipo: "ayuda", id: alguno(protecciones).id, caminos: [alguno([0, 1, 2])] });
      else if (t.tipo === "bajada" && Math.random() < 0.6 && metros + paso < fin) filas.push({ forma: "arbol", metros: metros + paso / 2, tipo: "piedritas", id: "", caminos: [alguno([0, 1, 2])] });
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
