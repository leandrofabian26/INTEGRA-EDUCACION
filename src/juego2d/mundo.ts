/*
  La selva por dentro: movimiento, choques, poderes y dificultad. No dibuja nada,
  así se puede probar sin pantalla. Las medidas están en puntos del mundo.
*/
import { protecciones, type IdAmenaza, type IdProteccion } from "@/content/selva";
import { barajar, CADA_PAUSA, DURACION, PUNTOS_ENEMIGO, VIDA_MAXIMA } from "@/lib/selva";

type Andar = "seguir" | "volar" | "saltar" | "ondular" | "quieto";
type Especie = { desde: number; vida: number; velocidad: number; radio: number; andar: Andar; grupo: number };

/* `desde`: segundo en que aparece por primera vez. `grupo`: cuántos salen juntos. */
export const especies: Record<IdAmenaza, Especie> = {
  virus: { desde: 0, vida: 10, velocidad: 46, radio: 20, andar: "seguir", grupo: 1 },
  spam: { desde: 14, vida: 6, velocidad: 84, radio: 15, andar: "volar", grupo: 4 },
  gusano: { desde: 32, vida: 16, velocidad: 40, radio: 20, andar: "ondular", grupo: 2 },
  adware: { desde: 48, vida: 10, velocidad: 88, radio: 17, andar: "volar", grupo: 2 },
  spyware: { desde: 64, vida: 22, velocidad: 52, radio: 21, andar: "seguir", grupo: 1 },
  smishing: { desde: 80, vida: 16, velocidad: 92, radio: 19, andar: "saltar", grupo: 2 },
  keylogger: { desde: 96, vida: 14, velocidad: 78, radio: 19, andar: "seguir", grupo: 2 },
  phishing: { desde: 124, vida: 34, velocidad: 56, radio: 25, andar: "seguir", grupo: 1 },
  troyano: { desde: 140, vida: 42, velocidad: 50, radio: 26, andar: "seguir", grupo: 1 },
  wifi: { desde: 154, vida: 36, velocidad: 0, radio: 25, andar: "quieto", grupo: 1 },
  botnet: { desde: 168, vida: 18, velocidad: 60, radio: 19, andar: "seguir", grupo: 5 },
  suplantacion: { desde: 184, vida: 28, velocidad: 72, radio: 20, andar: "seguir", grupo: 2 },
  ransomware: { desde: 198, vida: 30, velocidad: 66, radio: 22, andar: "ondular", grupo: 2 },
  ingenieria: { desde: 212, vida: 26, velocidad: 80, radio: 21, andar: "ondular", grupo: 1 },
  "fuerza-bruta": { desde: 226, vida: 90, velocidad: 44, radio: 32, andar: "seguir", grupo: 1 },
  hackeo: { desde: 242, vida: 420, velocidad: 62, radio: 40, andar: "seguir", grupo: 1 },
};
const COMUNES = (Object.keys(especies) as IdAmenaza[]).filter((id) => id !== "hackeo");

/* Hasta dónde sube cada poder. Los de nivel 0 actúan una vez y se gastan. */
export const topes: Record<IdProteccion, number> = {
  contrasena: 1, "contrasena-segura": 1, "dos-pasos": 3, antivirus: 3, cortafuegos: 3, privacidad: 2,
  actualizacion: 4, bloqueo: 2, permisos: 2, "cerrar-sesion": 3, vpn: 2, copia: 1,
  cifrado: 0, ubicacion: 0, adulto: 0, reportar: 0,
};

export type Enemigo = { id: IdAmenaza; x: number; y: number; vida: number; vidaTotal: number; radio: number; velocidad: number; andar: Andar; fase: number; izquierda: boolean; golpeado: number; ultimaBala: number; orbita: number };
export type Bala = { n: number; x: number; y: number; vx: number; vy: number; queda: number; atraviesa: number };
export type Llave = { x: number; y: number; valor: number; atraida: boolean };
export type Ficha = { id: IdProteccion; x: number; y: number; queda: number };
export type Humo = { x: number; y: number; edad: number };

export type Evento =
  | { tipo: "enemigo" | "golpe"; id: IdAmenaza }
  | { tipo: "poder"; id: IdProteccion }
  | { tipo: "subir"; opciones: IdProteccion[] }
  | { tipo: "pausa"; numero: number }
  | { tipo: "fin"; gano: boolean };

export type Mundo = {
  t: number;
  x: number; y: number; andando: boolean;
  rumbo: number;         // hacia dónde mira: 0 es la derecha y sigue en el sentido del reloj, hasta 7
  vida: number; intocable: number; protegido: number; perdidos: number; escudo: number;
  poderes: Partial<Record<IdProteccion, number>>;
  copiaUsada: boolean;
  enemigos: Enemigo[]; balas: Bala[]; llaves: Llave[]; fichas: Ficha[]; humos: Humo[];
  disparo: number; apretado: boolean; pendiente: boolean; fuego: number; giro: number;
  nivel: number; reunidas: number; faltan: number;
  eliminados: number; puntos: number;
  aparecer: number; ficha: number; pausas: number; jefe: boolean; disparos: number;
  aparecidas: string[];
  golpes: string[];
  tope: number;          // máximo de enemigos a la vez
  radioVista: number;    // de aquí hacia afuera no se ve
  terminado: boolean;
  eventos: Evento[];
};

export const RADIO_FUEGO = [0, 120, 150, 185];
export const DURA_FUEGO = 0.5;
/* Segundos entre un disparo y el siguiente. */
const ENTRE_DISPAROS = 0.42;
export const OCTAVO = Math.PI / 4;
export const RADIO_ORBITA = 78;
export const balasAntivirus = (n: number) => (n ? n + 1 : 0);
export const RADIO_PRIVACIDAD = 165;
const nivelDe = (m: Mundo, id: IdProteccion) => m.poderes[id] ?? 0;
const alguno = <T,>(l: readonly T[]) => l[Math.floor(Math.random() * l.length)];

export function crearMundo(tope: number): Mundo {
  return {
    t: 0, x: 0, y: 0, andando: false, rumbo: 1,
    vida: VIDA_MAXIMA, intocable: 0, protegido: 0, perdidos: 0, escudo: 0,
    poderes: {}, copiaUsada: false,
    enemigos: [], balas: [], llaves: [], fichas: [], humos: [],
    disparo: 0, apretado: false, pendiente: false, fuego: 2, giro: 0,
    nivel: 1, reunidas: 0, faltan: 8, eliminados: 0, puntos: 0,
    aparecer: 0, ficha: 1.5, pausas: 0, jefe: false, disparos: 0,
    aparecidas: [], golpes: [], tope, radioVista: 700, terminado: false, eventos: [],
  };
}

/* ---------- poderes ---------- */
function disponibles(m: Mundo): IdProteccion[] {
  return protecciones.map((p) => p.id).filter((id) => {
    if (id === "contrasena-segura" && !nivelDe(m, "contrasena")) return false;
    if (id === "adulto" && m.vida >= VIDA_MAXIMA) return false;
    if (id === "copia" && m.copiaUsada) return false;
    return topes[id] === 0 || nivelDe(m, id) < topes[id];
  });
}

export function darPoder(m: Mundo, id: IdProteccion) {
  if (topes[id] > 0) m.poderes[id] = Math.min(topes[id], nivelDe(m, id) + 1);
  // La contraseña segura incluye a la sencilla.
  if (id === "contrasena-segura") m.poderes.contrasena = 1;
  if (id === "adulto") curar(m, 2);
  if (id === "cifrado") m.protegido = 6;
  if (id === "ubicacion") m.perdidos = 6;
  if (id === "bloqueo") m.escudo = 0;
  if (id === "reportar") {
    for (const e of [...m.enemigos]) if (Math.hypot(e.x - m.x, e.y - m.y) < m.radioVista) herir(m, e, 80);
    limpiar(m);
  }
  if (!m.aparecidas.includes(id)) m.aparecidas.push(id);
  m.puntos += 5;
  m.eventos.push({ tipo: "poder", id });
}
export const curar = (m: Mundo, medios: number) => { m.vida = Math.min(VIDA_MAXIMA, m.vida + medios); };

/* Al volver de una pausa hay un respiro: nadie golpea y los de encima se alejan. */
export function respiro(m: Mundo) {
  m.intocable = Math.max(m.intocable, 2);
  for (const e of m.enemigos) empujar(m, e, 130, 90);
}
function empujar(m: Mundo, e: Enemigo, cerca: number, cuanto: number) {
  const dx = e.x - m.x, dy = e.y - m.y, d = Math.hypot(dx, dy) || 1;
  if (d > cerca || e.andar === "quieto" || e.id === "hackeo") return;
  e.x += (dx / d) * cuanto; e.y += (dy / d) * cuanto;
}

/* ---------- enemigos ---------- */
function nacer(m: Mundo, id: IdAmenaza, angulo: number, lejos = m.radioVista + 40) {
  const s = especies[id];
  const vida = s.vida * (1 + (m.t / 60) * 0.6);
  m.enemigos.push({
    id, x: m.x + Math.cos(angulo) * lejos, y: m.y + Math.sin(angulo) * lejos, vida, vidaTotal: vida, radio: s.radio,
    velocidad: s.velocidad * (0.9 + Math.random() * 0.2) * (1 + m.t / 800), andar: s.andar, fase: Math.random() * 6.28, izquierda: false, golpeado: 0, ultimaBala: -1, orbita: 0,
  });
  if (!m.aparecidas.includes(id)) { m.aparecidas.push(id); m.eventos.push({ tipo: "enemigo", id }); }
}

/* Los más nuevos salen más seguido; así cada etapa se siente distinta. */
function especieAlAzar(m: Mundo): IdAmenaza {
  const abiertas = COMUNES.filter((id) => especies[id].desde <= m.t);
  const estrena = abiertas.find((id) => !m.aparecidas.includes(id));
  if (estrena) return estrena;
  const peso = (id: IdAmenaza) => {
    const edad = m.t - especies[id].desde;
    return (edad < 50 ? 3 : edad < 130 ? 1.2 : 0.5) / especies[id].grupo * (id === "wifi" || id === "fuerza-bruta" ? 0.4 : 1);
  };
  let azar = Math.random() * abiertas.reduce((s, id) => s + peso(id), 0);
  for (const id of abiertas) if ((azar -= peso(id)) <= 0) return id;
  return abiertas[0];
}

function aparecer(m: Mundo, dt: number) {
  m.aparecer -= dt;
  const deseados = Math.min(m.tope, 7 + m.t * 0.5);
  if (m.aparecer <= 0 && m.enemigos.length < deseados) {
    m.aparecer = Math.max(0.22, 0.95 - m.t * 0.0034);
    const id = especieAlAzar(m);
    const angulo = Math.random() * 6.28;
    for (let i = 0; i < especies[id].grupo && m.enemigos.length < m.tope; i++) nacer(m, id, angulo + i * 0.09, m.radioVista + 40 + (i % 2) * 45);
  }
  if (!m.jefe && m.t >= especies.hackeo.desde) { m.jefe = true; nacer(m, "hackeo", Math.random() * 6.28); }
}

function herir(m: Mundo, e: Enemigo, fuerza: number) {
  if (e.vida <= 0) return;
  e.vida -= fuerza * (1 + nivelDe(m, "actualizacion") * 0.3);
  e.golpeado = 0.12;
  if (e.vida > 0) return;
  m.eliminados++;
  m.puntos += e.id === "hackeo" ? 50 : PUNTOS_ENEMIGO;
  if (m.humos.length < 40) m.humos.push({ x: e.x, y: e.y, edad: 0 });
  const valor = e.id === "hackeo" ? 20 : e.vidaTotal > 60 ? 3 : 1;
  // Con muchas llaves en el suelo, la nueva se suma a una que ya está.
  if (m.llaves.length < 90) m.llaves.push({ x: e.x, y: e.y, valor, atraida: false });
  else alguno(m.llaves).valor += valor;
}
const limpiar = (m: Mundo) => { m.enemigos = m.enemigos.filter((e) => e.vida > 0); };

function moverEnemigos(m: Mundo, dt: number) {
  const lista = m.enemigos;
  const freno = [1, 0.68, 0.5][nivelDe(m, "privacidad")];
  const lejos = m.radioVista + 260;
  for (const e of lista) {
    e.fase += dt;
    e.golpeado = Math.max(0, e.golpeado - dt);
    e.orbita = Math.max(0, e.orbita - dt);
    let dx = m.x - e.x, dy = m.y - e.y;
    const d = Math.hypot(dx, dy) || 1;
    // El que se quedó atrás reaparece por delante.
    if (d > lejos) {
      const a = Math.random() * 6.28;
      e.x = m.x + Math.cos(a) * (m.radioVista + 40); e.y = m.y + Math.sin(a) * (m.radioVista + 40);
      continue;
    }
    dx /= d; dy /= d;
    if (e.andar === "quieto") continue;
    let v = e.velocidad * (d < RADIO_PRIVACIDAD ? freno : 1);
    if (m.perdidos > 0 && e.id !== "hackeo") { dx = Math.cos(e.fase * 0.8); dy = Math.sin(e.fase * 1.1); v *= 0.5; }
    else if (e.andar === "volar") { const o = Math.sin(e.fase * 4) * 0.7; [dx, dy] = [dx - dy * o, dy + dx * o]; }
    else if (e.andar === "ondular") { const o = Math.sin(e.fase * 2.4) * 0.8; [dx, dy] = [dx - dy * o, dy + dx * o]; }
    else if (e.andar === "saltar") v *= e.fase % 1.1 < 0.55 ? 1.9 : 0.1;
    e.x += dx * v * dt; e.y += dy * v * dt;
    e.izquierda = dx < 0;
  }
  // Que no se amontonen todos en el mismo punto.
  for (let i = 0; i < lista.length; i++) {
    const a = lista[i];
    for (let j = i + 1; j < lista.length; j++) {
      const b = lista[j];
      const dx = b.x - a.x, dy = b.y - a.y, min = (a.radio + b.radio) * 0.85;
      if (dx > min || dx < -min || dy > min || dy < -min) continue;
      const d2 = dx * dx + dy * dy;
      if (d2 >= min * min || d2 === 0) continue;
      const d = Math.sqrt(d2), f = ((min - d) / d) * 0.25;
      if (a.andar !== "quieto") { a.x -= dx * f; a.y -= dy * f; }
      if (b.andar !== "quieto") { b.x += dx * f; b.y += dy * f; }
    }
  }
}

/* ---------- ataques del jugador ---------- */
const alcance = (m: Mundo) => 440 + nivelDe(m, "vpn") * 90;
/* Diferencia entre dos ángulos, de -PI a PI. */
const entre = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

/* Mira hacia donde camina. Solo gira si el cambio es claro, para que no tiemble al jugar con el dedo. */
function girar(m: Mundo, dx: number, dy: number) {
  const a = Math.atan2(dy, dx);
  if (Math.abs(entre(a, m.rumbo * OCTAVO)) > 0.49) m.rumbo = (Math.round(a / OCTAVO) + 8) % 8;
}

/* El enemigo más cercano de los que están al frente. Con ocho direcciones no se puede apuntar fino, así que el juego ayuda un poco. */
export function blanco(m: Mundo): Enemigo | undefined {
  const frente = m.rumbo * OCTAVO;
  let mejor: Enemigo | undefined, menor = alcance(m);
  for (const e of m.enemigos) {
    const dx = e.x - m.x, dy = e.y - m.y, d = Math.hypot(dx, dy) - e.radio;
    if (d < menor && Math.abs(entre(Math.atan2(dy, dx), frente)) < (d < 70 ? 0.9 : 0.42)) { menor = d; mejor = e; }
  }
  return mejor;
}

/* Al apretar sale una bala. Si se deja apretado, siguen saliendo. */
export function apretar(m: Mundo, si: boolean) {
  if (si && !m.apretado) m.pendiente = true;
  m.apretado = si;
}
function disparar(m: Mundo, dt: number) {
  m.disparo = Math.max(0, m.disparo - dt);
  if (m.disparo > 0 || !(m.apretado || m.pendiente)) return;
  m.pendiente = false;
  m.disparo = ENTRE_DISPAROS;
  const cuantas = nivelDe(m, "contrasena-segura") ? 3 : nivelDe(m, "contrasena") ? 2 : 1, abre = cuantas === 3 ? 0.14 : 0.1;
  const e = blanco(m), v = 430 * (1 + nivelDe(m, "vpn") * 0.25);
  const hacia = e ? Math.atan2(e.y - m.y + 8, e.x - m.x) : m.rumbo * OCTAVO;
  for (let i = 0; i < cuantas; i++) {
    const a = hacia + (i - (cuantas - 1) / 2) * abre;
    m.balas.push({ n: m.disparos++, x: m.x, y: m.y - 8, vx: Math.cos(a) * v, vy: Math.sin(a) * v, queda: alcance(m) / v + 0.2, atraviesa: nivelDe(m, "dos-pasos") });
  }
}

function moverBalas(m: Mundo, dt: number) {
  for (const b of m.balas) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.queda -= dt;
    for (const e of m.enemigos) {
      const r = e.radio + 9;
      if (e.vida <= 0 || e.ultimaBala === b.n || Math.abs(e.x - b.x) > r || Math.abs(e.y - b.y) > r) continue;
      e.ultimaBala = b.n;
      herir(m, e, 12);
      if (b.atraviesa-- <= 0) { b.queda = 0; break; }
    }
  }
  m.balas = m.balas.filter((b) => b.queda > 0);
}

function otrosAtaques(m: Mundo, dt: number) {
  const orbes = balasAntivirus(nivelDe(m, "antivirus"));
  m.giro += dt * 2.6;
  for (let i = 0; i < orbes; i++) {
    const a = m.giro + (i / orbes) * 6.283;
    const x = m.x + Math.cos(a) * RADIO_ORBITA, y = m.y + Math.sin(a) * RADIO_ORBITA;
    for (const e of m.enemigos) if (e.orbita <= 0 && Math.hypot(e.x - x, e.y - y) < e.radio + 15) { e.orbita = 0.45; herir(m, e, 9); empujar(m, e, 200, 8); }
  }
  const fuego = nivelDe(m, "cortafuegos");
  if (fuego) {
    m.fuego -= dt;
    if (m.fuego <= 0) {
      m.fuego = 4.2 - fuego * 0.5;
      for (const e of m.enemigos) if (Math.hypot(e.x - m.x, e.y - m.y) < RADIO_FUEGO[fuego] + e.radio) { herir(m, e, 8 + fuego * 6); empujar(m, e, 400, 45); }
    }
  }
}

/* ---------- golpes y cosas del suelo ---------- */
function recibirGolpes(m: Mundo, dt: number) {
  m.intocable = Math.max(0, m.intocable - dt);
  m.protegido = Math.max(0, m.protegido - dt);
  m.perdidos = Math.max(0, m.perdidos - dt);
  m.escudo = Math.max(0, m.escudo - dt);
  if (m.intocable > 0 || m.protegido > 0) return;
  const e = m.enemigos.find((x) => Math.hypot(x.x - m.x, x.y - m.y) < x.radio + 11);
  if (!e) return;
  m.intocable = 1.3;
  const bloqueo = nivelDe(m, "bloqueo");
  if (bloqueo && m.escudo <= 0) { m.escudo = bloqueo === 2 ? 11 : 17; empujar(m, e, 200, 60); return; }
  m.vida--;
  if (!m.golpes.includes(e.id)) m.golpes.push(e.id);
  m.eventos.push({ tipo: "golpe", id: e.id });
  if (m.vida > 0) return;
  if (nivelDe(m, "copia") && !m.copiaUsada) {
    m.copiaUsada = true; m.poderes.copia = 0; m.vida = 4; m.intocable = 3;
    for (const x of m.enemigos) empujar(m, x, 260, 140);
    m.eventos.push({ tipo: "poder", id: "copia" });
    return;
  }
  m.terminado = true;
  m.eventos.push({ tipo: "fin", gano: false });
}

function recoger(m: Mundo, dt: number) {
  const iman = [62, 115, 175][nivelDe(m, "permisos")];
  for (const l of m.llaves) {
    const dx = m.x - l.x, dy = m.y - l.y, d = Math.hypot(dx, dy) || 1;
    if (d < iman) l.atraida = true;
    if (l.atraida) { const p = Math.min(d, 420 * dt); l.x += (dx / d) * p; l.y += (dy / d) * p; }
    if (d < 20) { m.reunidas += l.valor; l.valor = 0; }
  }
  m.llaves = m.llaves.filter((l) => l.valor > 0);

  m.ficha -= dt;
  if (m.ficha <= 0 && m.fichas.length < 3) {
    const enSuelo = m.fichas.map((f) => f.id);
    const libres = disponibles(m).filter((id) => !enSuelo.includes(id));
    // Primero la contraseña y, un poco después, la contraseña segura.
    const id = !nivelDe(m, "contrasena") && !enSuelo.includes("contrasena") ? "contrasena"
      : m.t > 25 && !nivelDe(m, "contrasena-segura") && libres.includes("contrasena-segura") ? "contrasena-segura"
      : m.vida <= 2 && libres.includes("adulto") ? "adulto" : alguno(libres);
    const a = Math.random() * 6.28, d = m.t < 5 ? 170 : 240 + Math.random() * 160;
    if (id) m.fichas.push({ id, x: m.x + Math.cos(a) * d, y: m.y + Math.sin(a) * d, queda: 32 });
    m.ficha = 13;
  }
  for (const f of m.fichas) {
    f.queda -= dt;
    if (Math.abs(f.x - m.x) < 58 && Math.abs(f.y - m.y) < 34) { f.queda = 0; darPoder(m, f.id); }
  }
  m.fichas = m.fichas.filter((f) => f.queda > 0);

  if (m.reunidas >= m.faltan) {
    m.reunidas -= m.faltan;
    m.nivel++;
    m.faltan = 8 + m.nivel * 6;
    const opciones = barajar(disponibles(m)).slice(0, 3);
    if (opciones.length) m.eventos.push({ tipo: "subir", opciones });
  }
}

/* Avanza el juego. `dx` y `dy` son hacia dónde quiere ir, de -1 a 1. */
export function paso(m: Mundo, dt: number, dx: number, dy: number) {
  if (m.terminado) return;
  m.t += dt;
  const largo = Math.hypot(dx, dy);
  m.andando = largo > 0.12;
  if (m.andando) {
    girar(m, dx, dy);
    const v = 148 * (1 + nivelDe(m, "cerrar-sesion") * 0.12) / Math.max(1, largo);
    m.x += dx * v * dt; m.y += dy * v * dt;
  }
  aparecer(m, dt);
  moverEnemigos(m, dt);
  disparar(m, dt);
  moverBalas(m, dt);
  otrosAtaques(m, dt);
  limpiar(m);
  recibirGolpes(m, dt);
  if (m.terminado) return;
  for (const h of m.humos) h.edad += dt;
  if (m.humos.length && m.humos[0].edad > 0.4) m.humos = m.humos.filter((h) => h.edad <= 0.4);
  // La actividad va antes que subir de nivel, para no abrir dos cosas a la vez.
  if (m.t >= (m.pausas + 1) * CADA_PAUSA) {
    m.pausas++;
    m.eventos.push({ tipo: "pausa", numero: m.pausas });
  } else if (!terminarSiAguanto(m)) recoger(m, dt);
}

/* Se gana cuando el contador llega a cero. Si ahí toca una actividad, primero se responde. */
export function terminarSiAguanto(m: Mundo): boolean {
  if (m.t < DURACION || m.terminado) return false;
  m.terminado = true;
  m.eventos.push({ tipo: "fin", gano: true });
  return true;
}
