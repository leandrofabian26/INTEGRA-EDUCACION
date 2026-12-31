/*
  Sonidos de los juegos. No hay archivos de audio: el navegador los fabrica en el momento,
  así no pesan en la descarga y funcionan sin internet.
  - sonar("acierto")   toca un sonido corto.
  - ambiente("rio")    deja un sonido de fondo; ambiente(null) lo apaga.
  Para crear un sonido nuevo se agrega una receta en `recetas`. Todos salen por el mismo
  volumen general, así que ninguno puede quedar más fuerte de la cuenta.
*/
const CLAVE = "navega-seguro:silencio";
const VOLUMEN = 0.6;
const TOPE_VOCES = 36; // más que esto a la vez no se distingue y pone lento al equipo

export type Motor = { c: BaseAudioContext; salida: AudioNode; ruido: AudioBuffer };
type Nota = { tipo?: OscillatorType; vol?: number; hasta?: number; ataque?: number };
type Soplo = { hasta?: number; vol?: number; q?: number; filtro?: BiquadFilterType; ataque?: number };

let voces = 0;
const contar = (n: AudioScheduledSourceNode) => { voces++; n.onended = () => { voces--; }; };

/* ---------- piezas ---------- */
/* Volumen que sube rápido y se apaga solo. */
function sobre(m: Motor, t: number, dura: number, vol: number, ataque: number) {
  const g = m.c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  g.connect(m.salida);
  return g;
}
/* Una nota. Con `hasta` se desliza de un tono a otro. `en` son los segundos que espera. */
function nota(m: Motor, en: number, tono: number, dura: number, { tipo = "sine", vol = 0.3, hasta, ataque = 0.006 }: Nota = {}) {
  const t = m.c.currentTime + en, o = m.c.createOscillator();
  o.type = tipo;
  o.frequency.setValueAtTime(tono, t);
  if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, t + dura);
  o.connect(sobre(m, t, dura, vol, ataque));
  contar(o);
  o.start(t); o.stop(t + dura + 0.02);
}
/* Aire, agua o golpe seco: ruido pasado por un filtro. */
function soplo(m: Motor, en: number, tono: number, dura: number, { hasta, vol = 0.3, q = 1, filtro = "bandpass", ataque = 0.008 }: Soplo = {}) {
  const t = m.c.currentTime + en, s = m.c.createBufferSource(), f = m.c.createBiquadFilter();
  s.buffer = m.ruido;
  f.type = filtro; f.Q.value = q;
  f.frequency.setValueAtTime(tono, t);
  if (hasta) f.frequency.exponentialRampToValueAtTime(hasta, t + dura);
  s.connect(f).connect(sobre(m, t, dura, vol * 2.2, ataque)); // el filtro se queda con buena parte de la fuerza
  contar(s);
  s.start(t, Math.random() * 1.2, dura + 0.02);
}
/* Tecla de marimba: suena a madera, como las del trópico. */
function marimba(m: Motor, en: number, tono: number, vol = 0.32) {
  nota(m, en, tono, 0.42, { vol });
  nota(m, en, tono * 3.98, 0.1, { vol: vol * 0.3, ataque: 0.002 });
}
const DO = 523.25, MI = 659.25, SOL = 783.99, LA = 880, DO2 = 1046.5, MI2 = 1318.5;

/* ---------- sonidos ---------- */
export const recetas = {
  // Para todos los juegos
  acierto: (m: Motor) => { marimba(m, 0, SOL); marimba(m, 0.1, DO2); nota(m, 0.2, MI2, 0.5, { vol: 0.16 }); nota(m, 0.2, MI2 * 2, 0.35, { vol: 0.05 }); },
  fallo: (m: Motor) => { nota(m, 0, 311, 0.2, { tipo: "triangle", vol: 0.34, hasta: 290 }); nota(m, 0.2, 233, 0.36, { tipo: "triangle", vol: 0.34, hasta: 196 }); },
  insignia: (m: Motor) => { [DO2, MI2, SOL * 2, DO2 * 2].forEach((f, i) => nota(m, i * 0.08, f, 0.5, { vol: 0.15 })); soplo(m, 0.05, 5200, 0.5, { vol: 0.03, hasta: 8000 }); },
  victoria: (m: Motor) => {
    [DO, MI, SOL].forEach((f, i) => marimba(m, i * 0.13, f));
    [DO, MI, SOL, DO2].forEach((f) => nota(m, 0.42, f, 0.95, { tipo: "triangle", vol: 0.13, ataque: 0.02 }));
    [DO2, MI2, SOL * 2].forEach((f, i) => nota(m, 0.6 + i * 0.09, f, 0.5, { vol: 0.09 }));
  },
  derrota: (m: Motor) => [392, 349, 294, 262].forEach((f, i) => nota(m, 0.2 + i * 0.19, f, i === 3 ? 0.7 : 0.26, { tipo: "triangle", vol: 0.26 })),
  cuenta: (m: Motor) => marimba(m, 0, DO, 0.3),
  salida: (m: Motor) => { marimba(m, 0, DO2, 0.34); nota(m, 0, SOL, 0.5, { tipo: "triangle", vol: 0.14 }); },
  tic: (m: Motor) => nota(m, 0, LA, 0.07, { tipo: "triangle", vol: 0.2 }),

  // Reloj del concurso: madera suave mientras hay tiempo, y más seco y agudo cuando falta poco
  relojTic: (m: Motor) => { soplo(m, 0, 2300, 0.06, { vol: 1.04, q: 5, ataque: 0.001 }); nota(m, 0, 1150, 0.07, { vol: 0.46, ataque: 0.001 }); },
  relojTac: (m: Motor) => { soplo(m, 0, 1650, 0.07, { vol: 1.04, q: 5, ataque: 0.001 }); nota(m, 0, 820, 0.05, { vol: 0.46, ataque: 0.001 }); },
  apuroTic: (m: Motor) => { soplo(m, 0, 2800, 0.07, { vol: 1.52, q: 4, ataque: 0.001 }); nota(m, 0, 1480, 0.06, { tipo: "triangle", vol: 0.80, ataque: 0.001 }); },
  apuroTac: (m: Motor) => { soplo(m, 0, 2000, 0.07, { vol: 1.56, q: 4, ataque: 0.001 }); nota(m, 0, 1110, 0.06, { tipo: "triangle", vol: 0.86, ataque: 0.001 }); },
  timbre: (m: Motor) => { for (let i = 0; i < 12; i++) nota(m, i * 0.055, i % 2 ? 1760 : 2090, 0.09, { vol: 0.13, ataque: 0.003 }); nota(m, 0.7, 233, 0.4, { tipo: "triangle", vol: 0.3, hasta: 196 }); },
  recuerdo: (m: Motor) => { [0, 0.24, 0.48].forEach((t, i) => nota(m, t, i % 2 ? 440 : 587, 0.24, { tipo: "triangle", vol: 0.22 })); marimba(m, 0.78, DO2, 0.26); },

  // Cartas
  voltear: (m: Motor) => { soplo(m, 0, 900, 0.13, { hasta: 2600, vol: 0.42 }); nota(m, 0.09, 420, 0.06, { tipo: "triangle", vol: 0.2, hasta: 260 }); },
  bolsillo: (m: Motor) => { soplo(m, 0, 2400, 0.22, { hasta: 500, vol: 0.2 }); nota(m, 0.16, 300, 0.16, { vol: 0.3, hasta: 620 }); },
  barajar: (m: Motor) => { for (let i = 0; i < 7; i++) soplo(m, i * 0.055, 1500 + (i % 3) * 500, 0.06, { vol: 0.32 }); },

  // Río
  remada: (m: Motor) => { soplo(m, 0, 500, 0.26, { hasta: 1500, vol: 0.34, q: 0.8, ataque: 0.05 }); nota(m, 0.12, 520, 0.09, { vol: 0.07, hasta: 900 }); },
  chapuzon: (m: Motor) => { nota(m, 0, 190, 0.24, { vol: 0.42, hasta: 70 }); soplo(m, 0.02, 1700, 0.5, { hasta: 420, vol: 0.4, q: 0.6 }); [0.24, 0.33, 0.45].forEach((t, i) => nota(m, t, 420 + i * 130, 0.07, { vol: 0.09, hasta: 800 + i * 150 })); },
  remolino: (m: Motor) => { [0, 0.16, 0.32].forEach((t) => soplo(m, t, 350, 0.24, { hasta: 1300, vol: 0.3, q: 2.5, ataque: 0.06 })); nota(m, 0, 520, 0.6, { vol: 0.14, hasta: 150 }); },
  ayuda: (m: Motor) => [DO, SOL, DO2].forEach((f, i) => marimba(m, i * 0.08, f, 0.26)),
  esquivar: (m: Motor) => soplo(m, 0, 700, 0.2, { hasta: 1900, vol: 0.14, ataque: 0.07 }),

  // Bicicleta
  giro: (m: Motor) => soplo(m, 0, 1300, 0.16, { hasta: 700, vol: 0.24, q: 0.8, ataque: 0.03 }),
  pedal: (m: Motor) => { nota(m, 0, 210, 0.07, { tipo: "triangle", vol: 0.24, hasta: 150 }); soplo(m, 0.02, 3200, 0.03, { vol: 0.1, q: 4 }); },
  choque: (m: Motor) => { nota(m, 0, 150, 0.2, { vol: 0.5, hasta: 60 }); soplo(m, 0, 900, 0.16, { hasta: 300, vol: 0.36 }); nota(m, 0.05, 1240, 0.35, { vol: 0.06 }); },
  piedritas: (m: Motor) => { for (let i = 0; i < 6; i++) soplo(m, i * 0.045 + Math.random() * 0.02, 1800 + Math.random() * 1500, 0.035, { vol: 0.5, q: 2 }); },
  ladrido: (m: Motor) => [0, 0.2].forEach((t) => { nota(m, t, 430, 0.13, { tipo: "sawtooth", vol: 0.2, hasta: 210 }); soplo(m, t, 1000, 0.12, { hasta: 550, vol: 0.3, q: 2 }); }),
  mordisco: (m: Motor) => { nota(m, 0, 270, 0.22, { tipo: "sawtooth", vol: 0.13, hasta: 110 }); soplo(m, 0.02, 1500, 0.07, { vol: 0.34 }); soplo(m, 0.13, 1100, 0.07, { vol: 0.34 }); },

  // Selva
  disparo: (m: Motor) => nota(m, 0, 820, 0.09, { vol: 0.09, hasta: 1250 }),
  derribo: (m: Motor) => { nota(m, 0, 480, 0.12, { vol: 0.13, hasta: 170 }); soplo(m, 0, 1200, 0.09, { hasta: 500, vol: 0.12 }); },
  llave: (m: Motor) => nota(m, 0, 1480 + Math.floor(Math.random() * 3) * 180, 0.12, { vol: 0.08 }),
  poder: (m: Motor) => { [DO, MI, SOL, DO2].forEach((f, i) => marimba(m, i * 0.06, f, 0.24)); soplo(m, 0.05, 1200, 0.4, { hasta: 5000, vol: 0.05 }); },
  subir: (m: Motor) => { nota(m, 0, 392, 0.34, { tipo: "triangle", vol: 0.2, hasta: 784 }); marimba(m, 0.3, DO2, 0.28); marimba(m, 0.4, MI2, 0.22); },
  dano: (m: Motor) => { nota(m, 0, 240, 0.2, { tipo: "triangle", vol: 0.42, hasta: 95 }); soplo(m, 0, 700, 0.1, { vol: 0.24 }); },
  escudo: (m: Motor) => { nota(m, 0, 1180, 0.3, { vol: 0.12 }); nota(m, 0, 1770, 0.22, { vol: 0.07 }); },
  fuego: (m: Motor) => soplo(m, 0, 260, 0.4, { hasta: 1100, vol: 0.2, q: 0.7, ataque: 0.06 }),
  jefe: (m: Motor) => [0, 0.26].forEach((t) => nota(m, t, 110, 0.34, { tipo: "sawtooth", vol: 0.13, hasta: 82 })),
  pregunta: (m: Motor) => { marimba(m, 0, MI); marimba(m, 0.14, LA); },
};
export type Sonido = keyof typeof recetas;

/* Los que se repiten mucho esperan un poco, para que no se vuelvan un zumbido. En milisegundos. */
const ESPERA: Partial<Record<Sonido, number>> = { disparo: 170, derribo: 110, llave: 70, dano: 250, escudo: 250, fuego: 400, esquivar: 200, pedal: 60, ladrido: 600 };

/* ---------- sonido de fondo ---------- */
export type Fondo = "rio" | "bici" | "selva";
export function encender(m: Motor, cual: Fondo) {
  const { c } = m, g = c.createGain(), fuentes: AudioScheduledSourceNode[] = [];
  g.gain.setValueAtTime(0.0001, c.currentTime);
  g.gain.exponentialRampToValueAtTime(1, c.currentTime + 0.8);
  g.connect(m.salida);
  const aire = (tono: number, q: number, vol: number, filtro: BiquadFilterType = "lowpass") => {
    const s = c.createBufferSource(), f = c.createBiquadFilter(), v = c.createGain();
    s.buffer = m.ruido; s.loop = true;
    f.type = filtro; f.frequency.value = tono; f.Q.value = q; v.gain.value = vol;
    s.connect(f).connect(v).connect(g);
    s.start(); fuentes.push(s);
    return { f, v };
  };
  /* Hace que algo suba y baje despacio. */
  const vaiven = (destino: AudioParam, cada: number, cuanto: number, tipo: OscillatorType = "sine") => {
    const o = c.createOscillator(), v = c.createGain();
    o.type = tipo; o.frequency.value = 1 / cada; v.gain.value = cuanto;
    o.connect(v).connect(destino);
    o.start(); fuentes.push(o);
  };
  if (cual === "rio") {
    aire(420, 0.5, 0.16);
    const espuma = aire(1500, 1.2, 0.035, "bandpass");
    vaiven(espuma.f.frequency, 3.1, 500); vaiven(espuma.v.gain, 4.7, 0.015);
  } else if (cual === "bici") {
    const viento = aire(650, 0.7, 0.07, "bandpass");
    vaiven(viento.f.frequency, 2.3, 220);
    aire(170, 0.5, 0.13);
  } else {
    const hojas = aire(900, 0.6, 0.035, "bandpass");
    vaiven(hojas.v.gain, 5.3, 0.018);
    // Grillos: un tono agudo que tiembla y se corta.
    const o = c.createOscillator(), v = c.createGain();
    o.frequency.value = 3900; v.gain.value = 0.004;
    o.connect(v).connect(g); o.start(); fuentes.push(o);
    vaiven(v.gain, 0.045, 0.004); vaiven(v.gain, 1.7, 0.003);
  }
  return {
    apagar() {
      const t = c.currentTime;
      g.gain.cancelScheduledValues(t);
      g.gain.setTargetAtTime(0.0001, t, 0.12);
      fuentes.forEach((s) => s.stop(t + 0.7));
    },
  };
}
/* Un pajarito que canta lejos. */
export function pajaro(m: Motor) {
  const tono = 1900 + Math.random() * 1100, veces = 2 + Math.floor(Math.random() * 3), sube = Math.random() < 0.5;
  for (let i = 0; i < veces; i++) nota(m, i * 0.15, tono * (sube ? 1 : 1.3), 0.11, { vol: 0.035, hasta: tono * (sube ? 1.35 : 0.95), ataque: 0.02 });
}

/* ---------- motor ---------- */
export function crearMotor(c: BaseAudioContext): Motor {
  const general = c.createGain(), freno = c.createDynamicsCompressor();
  general.gain.value = VOLUMEN;
  freno.threshold.value = -14; freno.ratio.value = 8;
  general.connect(freno).connect(c.destination);
  const ruido = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = ruido.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return { c, salida: general, ruido };
}

let motor: (Motor & { c: AudioContext }) | null = null;
let callado = false;
try { callado = localStorage.getItem(CLAVE) === "1"; } catch { /* sin almacenamiento: empieza con sonido */ }
const oyentes = new Set<() => void>();
const ultimo: Partial<Record<Sonido, number>> = {};
let fondo: { cual: Fondo; apagar: () => void } | null = null;
let pedido: Fondo | null = null;
let canto = 0;

/* El navegador solo deja sonar después de que el estudiante toca algo; antes de eso no se crea nada. */
function preparar() {
  if (motor) return motor;
  const activa = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
  if (activa && !activa.hasBeenActive) return null;
  try {
    const c = new AudioContext();
    motor = { ...crearMotor(c), c };
    document.addEventListener("visibilitychange", acomodar);
  } catch { /* equipo sin sonido: el juego sigue igual */ }
  return motor;
}
/* En silencio o con la pestaña escondida, el audio se detiene del todo y no gasta nada. */
function acomodar() {
  if (!motor) return;
  (callado || document.hidden ? motor.c.suspend() : motor.c.resume()).catch(() => {});
}

export function sonar(cual: Sonido) {
  if (callado || document.hidden) return;
  const m = preparar(), ahora = performance.now();
  if (!m || voces > TOPE_VOCES || ahora - (ultimo[cual] ?? -1e9) < (ESPERA[cual] ?? 0)) return;
  ultimo[cual] = ahora;
  if (m.c.state === "running") recetas[cual](m);
  // Recién despierta: si se demoró, ese sonido ya no viene al caso.
  else m.c.resume().then(() => { if (performance.now() - ahora < 250) recetas[cual](m); }).catch(() => {});
}

export function ambiente(cual: Fondo | null) {
  pedido = cual;
  if (fondo && (callado || fondo.cual !== cual)) { fondo.apagar(); fondo = null; clearInterval(canto); }
  if (!cual || callado || fondo) return;
  const m = preparar();
  if (!m) return;
  if (m.c.state !== "running") m.c.resume().catch(() => {});
  fondo = { cual, ...encender(m, cual) };
  clearInterval(canto);
  if (cual !== "bici") canto = window.setInterval(() => { if (m.c.state === "running" && Math.random() < 0.6) pajaro(m); }, 3500);
}

export const enSilencio = () => callado;
export function cambiarSilencio() {
  callado = !callado;
  try { localStorage.setItem(CLAVE, callado ? "1" : "0"); } catch { /* sin almacenamiento */ }
  acomodar();
  ambiente(pedido);
  if (!callado) sonar("cuenta"); // para oír de una vez cómo quedó
  oyentes.forEach((f) => f());
}
export function alCambiarSilencio(f: () => void) { oyentes.add(f); return () => { oyentes.delete(f); }; }
