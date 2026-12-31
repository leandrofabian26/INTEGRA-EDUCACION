/* Pinta la selva y la mantiene andando. Las reglas están en mundo.ts. */
import type { IdAmenaza, IdProteccion } from "@/content/selva";
import { CADA_PAUSA, DURACION, type ResultadoSelva } from "@/lib/selva";
import { sonar } from "@/lib/sonidos";
import { crearDibujos, LADO_SUELO, type Dibujo, type Dibujos, type IdFigura, type IdPlanta, type Imagenes, type Recorte } from "./dibujos";
import { apretar, balasAntivirus, blanco, crearMundo, curar, darPoder, DURA_FUEGO, paso, RADIO_FUEGO, RADIO_ORBITA, RADIO_PRIVACIDAD, respiro, terminarSiAguanto, type Enemigo, type Mundo } from "./mundo";

export type MarcadorSelva = { vida: number; segundos: number; puntos: number; avance: number; nivel: number; escudo: boolean; poderes: Partial<Record<IdProteccion, number>> };
export type EscenaSelva = {
  iniciar(desde?: number): void;
  pausar(si: boolean): void;
  mover(dx: number, dy: number): void;
  /* Al apretar y al soltar el botón de disparar. */
  disparar(si: boolean): void;
  elegir(id: IdProteccion): void;
  /* Al cerrar la actividad: `puntos` y corazón si acertó. */
  premiar(puntos: number, corazon: boolean): void;
  seguir(): void;
  aparecidas(): string[];
  destruir(): void;
};
type Avisos = {
  alCambiar(m: MarcadorSelva): void;
  alAviso(tipo: "enemigo" | "golpe" | "poder", id: IdAmenaza | IdProteccion): void;
  alSubir(opciones: IdProteccion[]): void;
  alPausa(numero: number): void;
  alTerminar(r: Omit<ResultadoSelva, "respondidas" | "acertadas">): void;
};

const CELDA = 210;
const azarFijo = (x: number, y: number) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
/* Vueltas de la animación por segundo, según la forma de andar. */
const RITMO = { seguir: 1.35, volar: 2.4, saltar: 1 / 1.1, ondular: 1.1, quieto: 0.8 };
const BAJITAS: IdPlanta[] = ["helecho", "flor", "roca", "helecho", "platanillo", "tronco"];
type Planta = { id: IdPlanta; x: number; y: number; fase: number };
/* Las ocho direcciones del explorador, desde la derecha y en el sentido del reloj. `true`: la imagen va volteada. */
const VISTAS: [IdFigura, boolean][] = [["jugador-lado", false], ["jugador", false], ["jugador-frente", false], ["jugador", true], ["jugador-lado", true], ["jugador-espalda-lado", true], ["jugador-espalda", false], ["jugador-espalda-lado", false]];
// Lo decide src/lib/rendimiento.ts: menos enemigos, sin adornos y menos nitidez, el mismo juego.
const esLigero = () => document.documentElement.classList.contains("ligero");

export function crearEscenaSelva(lienzo: HTMLCanvasElement, avisos: Avisos, imagenes: Imagenes): EscenaSelva {
  const c = lienzo.getContext("2d", { alpha: false })!;
  let ligero = esLigero();
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let nitidez = Math.min(window.devicePixelRatio || 1, ligero ? 0.8 : 1.5);
  let adornos = !ligero;       // brillos, luciérnagas y hojas que se mecen
  let d: Dibujos, hechos = 0;
  const piso = document.createElement("canvas");
  const tope = () => (ligero ? 70 : 130);
  let m: Mundo = crearMundo(tope());
  let andando = false, destruida = false, pedido = 0, antes = 0;
  let dx = 0, dy = 0, escala = 1, ancho = 0, alto = 0, izq = 0, arr = 0, ultimo = "";
  let lentos = 0, cuadros = 0, ondaFuego = 0;

  function ajustar() {
    const w = lienzo.clientWidth || innerWidth, h = lienzo.clientHeight || innerHeight;
    lienzo.width = Math.round(w * nitidez); lienzo.height = Math.round(h * nitidez);
    // En cualquier pantalla se ve más o menos la misma cantidad de selva.
    const zoom = Math.sqrt((w * h) / (1230 * 752));
    escala = zoom * nitidez; ancho = w / zoom; alto = h / zoom;
    m.radioVista = Math.hypot(ancho, alto) / 2;
    // Las imágenes solo se rehacen si la pantalla cambió bastante de tamaño.
    if (!hechos || escala > hechos * 1.25 || escala < hechos * 0.6) { d = crearDibujos(imagenes, escala, RADIO_PRIVACIDAD); hechos = escala; }
    // El pasto llena toda la pantalla: se deja listo en su tamaño exacto para copiarlo sin volver a calcularlo.
    piso.width = piso.height = Math.round(LADO_SUELO * escala);
    piso.getContext("2d", { alpha: false })!.drawImage(d.suelo, 0, 0, piso.width, piso.height);
    if (!andando) pintar();
  }

  const mundoNormal = () => c.setTransform(escala, 0, 0, escala, -izq * escala, -arr * escala);
  /* Copia un letrero o una burbuja con el centro en (x, y). */
  const poner = (i: Dibujo, x: number, y: number) => c.drawImage(i.imagen, x - i.ancho / 2, y - i.alto / 2, i.ancho, i.alto);
  /* Copia una figura con los pies en (x, y). */
  function figura(r: Recorte, x: number, y: number, tam = 1) {
    c.drawImage(d.atlas, r.x, r.y, r.w, r.h, x - r.ax * tam, y - r.ay * tam, r.ancho * tam, r.alto * tam);
  }
  /* Igual, pero mirando a la izquierda, inclinada o girada. */
  function torcida(r: Recorte, x: number, y: number, a: number, b: number, k: number, f: number) {
    c.setTransform(a * escala, b * escala, k * escala, f * escala, (x - izq) * escala, (y - arr) * escala);
    c.drawImage(d.atlas, r.x, r.y, r.w, r.h, -r.ax, -r.ay, r.ancho, r.alto);
    mundoNormal();
  }
  function sombra(x: number, y: number, mitad: number) {
    const r = d.figuras.sombra[0], h = mitad * 0.85;
    c.drawImage(d.atlas, r.x, r.y, r.w, r.h, x - mitad, y - h / 2, mitad * 2, h);
  }

  /* La selva no se guarda: cada celda siempre da la misma planta. */
  function plantasCerca(): Planta[] {
    const lista: Planta[] = [];
    for (let i = Math.floor(izq / CELDA) - 1; i <= (izq + ancho) / CELDA + 1; i++) {
      for (let j = Math.floor(arr / CELDA) - 1; j <= (arr + alto) / CELDA + 2; j++) {
        const a = azarFijo(i, j), x = (i + azarFijo(i + 9, j)) * CELDA, y = (j + azarFijo(i, j + 9)) * CELDA;
        if (a < 0.2) { if (Math.hypot(x, y) > 170) lista.push({ id: a < 0.1 ? "moriche" : "ceiba", x, y: y + 40, fase: a * 60 }); }
        else if (a < 0.82) lista.push({ id: BAJITAS[Math.floor(a * 97) % BAJITAS.length], x, y, fase: a * 60 });
      }
    }
    return lista.sort((a, b) => a.y - b.y);
  }

  function pintar() {
    // La cámara avanza de a puntos completos de pantalla, para que el pasto no tiemble.
    const px = Math.round((m.x - ancho / 2) * escala), py = Math.round((m.y - alto / 2) * escala), lado = piso.width;
    izq = px / escala; arr = py / escala;
    const cx = izq + ancho / 2, cy = arr + alto / 2;
    c.setTransform(1, 0, 0, 1, 0, 0);
    for (let x = -(((px % lado) + lado) % lado); x < lienzo.width; x += lado) for (let y = -(((py % lado) + lado) % lado); y < lienzo.height; y += lado) c.drawImage(piso, x, y);
    mundoNormal();
    const T = 560;
    for (let i = Math.floor((izq - 200) / T); i <= (izq + ancho + 200) / T; i++) for (let j = Math.floor((arr - 120) / T); j <= (arr + alto + 120) / T; j++) if (azarFijo(i + 31, j + 17) < 0.6) figura(d.figuras.tierra[0], (i + azarFijo(i, j + 5) * 0.6) * T, (j + azarFijo(i + 5, j) * 0.6) * T);

    const plantas = plantasCerca();
    for (const p of plantas) sombra(p.x, p.y, p.id === "ceiba" ? 92 : p.id === "moriche" ? 66 : 46);
    for (const e of m.enemigos) if (Math.abs(e.x - m.x) < ancho / 2 + 60 && Math.abs(e.y - m.y) < alto / 2 + 60) sombra(e.x, e.y + e.radio + 3, e.radio * (e.andar === "volar" ? 0.95 : 1.35));
    sombra(cx, cy + 25, 25);
    // Un aro en el piso señala a quién le va a dar.
    const mira = andando ? blanco(m) : undefined;
    if (mira) {
      c.lineWidth = 3; c.strokeStyle = "rgb(255 244 170 / 0.9)";
      c.beginPath(); c.ellipse(mira.x, mira.y + mira.radio + 3, mira.radio * 1.25, mira.radio * 0.6, 0, 0, 6.283); c.stroke();
    }

    if (m.poderes.privacidad) poner(d.campo, m.x, m.y);
    if (ondaFuego > 0) {
      const v = 1 - ondaFuego / DURA_FUEGO, r = Math.max(1, RADIO_FUEGO[m.poderes.cortafuegos ?? 1] * v), f = d.figuras.fuego[0];
      c.globalAlpha = Math.min(1, (1 - v) * 2.2);
      c.save(); c.translate(m.x, m.y); c.rotate(v * 1.4); c.drawImage(d.atlas, f.x, f.y, f.w, f.h, -r * 1.35, -r * 1.35, r * 2.7, r * 2.7); c.restore();
      c.globalAlpha = 1;
    }
    for (const l of m.llaves) {
      if (adornos) figura(d.figuras["brillo-azul"][0], l.x, l.y);
      figura(d.figuras.llave[quieto ? 0 : Math.floor(m.t * 5 + Math.abs(l.x)) % 6], l.x, l.y + (quieto ? 0 : Math.sin(m.t * 3 + l.x) * 2));
    }

    // Lo que está más abajo tapa a lo que está más arriba: plantas, enemigos y el explorador.
    m.enemigos.sort((a, b) => a.y - b.y);
    // Solo llevan nombre los más cercanos de cada clase: así se alcanza a leer.
    const cercanos = new Map<IdAmenaza, { e: Enemigo; d: number }>();
    const yo = () => {
      const [vista, volteado] = VISTAS[m.rumbo], l = d.figuras[vista], r = l[m.andando ? Math.floor(m.t * (quieto ? 8 : 15)) % 8 : 8 + (quieto ? 0 : Math.floor(m.t * 1.6) % 2)];
      c.globalAlpha = m.intocable > 0 && !m.protegido && Math.floor(m.t * 12) % 2 ? 0.45 : 1;
      if (volteado) torcida(r, cx, cy + 26, -1, 0, 0, 1); else figura(r, cx, cy + 26);
      c.globalAlpha = 1;
      if (m.protegido > 0) poner(d.burbujaOro, m.x, m.y - 6);
      else if (m.poderes.bloqueo && m.escudo <= 0) poner(d.burbujaAzul, m.x, m.y - 6);
    };
    const bicho = (e: Enemigo) => {
      if (Math.abs(e.x - m.x) > ancho / 2 + 80 || Math.abs(e.y - m.y) > alto / 2 + 110) return;
      const lejos = Math.hypot(e.x - m.x, e.y - m.y);
      if (lejos < (cercanos.get(e.id)?.d ?? Infinity)) cercanos.set(e.id, { e, d: lejos });
      const l = d.figuras[e.id], r = l[Math.floor((e.fase * RITMO[e.andar] * l.length) % l.length)];
      const brinco = quieto ? 0 : e.andar === "saltar" ? Math.max(0, Math.sin(((e.fase % 1.1) / 0.55) * Math.PI)) * 22 : 0, y = e.y + e.radio + 4 - brinco;
      const copiar = () => { if (e.izquierda) torcida(r, e.x, y, -1, 0, 0, 1); else figura(r, e.x, y); };
      copiar();
      // Al recibir un golpe destella.
      if (e.golpeado > 0) { c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.7; copiar(); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; }
      if ((e.id === "hackeo" || e.id === "fuerza-bruta") && e.vida < e.vidaTotal) {
        const w = e.radio * 2.4, h = e.y + e.radio - r.ay - 12;
        c.fillStyle = "rgb(12 18 48 / 0.85)"; c.fillRect(e.x - w / 2 - 2, h - 2, w + 4, 10);
        c.fillStyle = "#ff3f6c"; c.fillRect(e.x - w / 2, h, w * Math.max(0, e.vida / e.vidaTotal), 6); c.fillStyle = "rgb(255 255 255 / 0.4)"; c.fillRect(e.x - w / 2, h, w * Math.max(0, e.vida / e.vidaTotal), 2);
      }
    };
    const planta = (p: Planta) => {
      const r = d.figuras[p.id][0], alta = p.id === "ceiba" || p.id === "moriche";
      if (p.x + r.ancho < izq || p.x - r.ancho > izq + ancho || p.y - r.alto > arr + alto) return;
      // Lo que tapa al explorador se vuelve transparente.
      if (p.y > m.y + 10 && Math.abs(p.x - m.x) < r.ancho * 0.62 && p.y - m.y < r.alto + 30) c.globalAlpha = alta ? 0.28 : 0.5;
      // Cada una con su tamaño, para que no se vean iguales, y mecida por el viento.
      const tam = 0.86 + (p.fase % 1) * 0.3, viento = adornos && !quieto && p.id !== "roca" && p.id !== "tronco" ? Math.sin(m.t * 1.3 + p.fase) * (alta ? 0.018 : 0.05) : 0;
      torcida(r, p.x, p.y, Math.floor(p.fase * 7) % 2 ? tam : -tam, 0, viento, tam);
      c.globalAlpha = 1;
    };
    let i = 0, j = 0, pintado = false;
    while (i < m.enemigos.length || j < plantas.length || !pintado) {
      const ye = i < m.enemigos.length ? m.enemigos[i].y + m.enemigos[i].radio : Infinity, yp = j < plantas.length ? plantas[j].y : Infinity, yy = pintado ? Infinity : m.y + 24;
      if (yy <= ye && yy <= yp) { pintado = true; yo(); } else if (ye <= yp) bicho(m.enemigos[i++]); else planta(plantas[j++]);
    }
    for (const { e } of cercanos.values()) {
      const y = e.y + e.radio + 17;
      // Un nombre nunca le tapa la cara al explorador.
      c.globalAlpha = Math.abs(e.x - m.x) < d.nombres[e.id].ancho / 2 + 16 && y < m.y + 28 && y > m.y - 62 ? 0.4 : 1;
      poner(d.nombres[e.id], e.x, y);
    }
    c.globalAlpha = 1;

    const orbes = balasAntivirus(m.poderes.antivirus ?? 0);
    for (let k = 0; k < orbes; k++) {
      const a = m.giro + (k / orbes) * 6.283, x = m.x + Math.cos(a) * RADIO_ORBITA, y = m.y + Math.sin(a) * RADIO_ORBITA;
      if (adornos) figura(d.figuras["brillo-azul"][0], x, y, 1.6);
      figura(d.figuras.escudo[0], x, y);
    }
    const bala = d.figuras.bala[0], luz = d.figuras.brillo[0], g = m.t * 9;
    for (const b of m.balas) {
      if (adornos) {
        figura(luz, b.x, b.y);
        c.globalAlpha = 0.35; figura(bala, b.x - b.vx * 0.035, b.y - b.vy * 0.035, 0.75); c.globalAlpha = 0.18; figura(bala, b.x - b.vx * 0.065, b.y - b.vy * 0.065, 0.55); c.globalAlpha = 1;
      }
      torcida(bala, b.x, b.y, Math.cos(g), Math.sin(g), -Math.sin(g), Math.cos(g));
    }
    for (const h of m.humos) figura(d.figuras.humo[Math.min(4, Math.floor(h.edad * 12.5))], h.x, h.y);
    if (m.perdidos > 0) { c.fillStyle = "rgb(60 40 160 / 0.2)"; c.fillRect(izq, arr, ancho, alto); }

    if (adornos) {
      if (!quieto) for (let k = 0; k < 14; k++) {
        // Luciérnagas: siempre las mismas, dando vueltas por la pantalla.
        const x = izq + ((((azarFijo(k, 3) * 1700 + Math.sin(m.t * 0.5 + k) * 60 - izq * 1.15) % (ancho + 60)) + ancho + 60) % (ancho + 60)) - 30, y = arr + ((((azarFijo(k, 8) * 1300 + Math.cos(m.t * 0.7 + k * 2) * 40 - arr * 1.15) % (alto + 60)) + alto + 60) % (alto + 60)) - 30;
        c.globalAlpha = 0.45 + 0.45 * Math.sin(m.t * 2 + k * 1.7); figura(luz, x, y, 0.36);
      }
      c.globalAlpha = 1;
    }

    // Las palabras van encima de los árboles, para que nunca queden escondidas.
    for (const f of m.fichas) {
      if (f.queda < 5 && Math.floor(f.queda * 4) % 2) continue;
      poner(d.fichas[f.id], f.x, f.y + (quieto ? 0 : Math.sin(m.t * 4) * 4));
    }
    // Una flecha en el borde señala las palabras que no se ven.
    for (const f of m.fichas) {
      const x = f.x - m.x, y = f.y - m.y, k = Math.min((ancho / 2 - 46) / Math.abs(x || 1), (alto / 2 - 96) / Math.abs(y || 1));
      if (k >= 1) continue;
      c.save(); c.translate(m.x + x * k, m.y + y * k); c.rotate(Math.atan2(y, x)); poner(d.flecha, 0, 0); c.restore();
    }
  }
  /* Solo le avisa a la pantalla cuando algo cambió. */
  function avisarMarcador() {
    const marcador: MarcadorSelva = { vida: m.vida, segundos: Math.max(0, Math.ceil(DURACION - m.t)), puntos: m.puntos, avance: Math.floor((m.reunidas / m.faltan) * 20) * 5, nivel: m.nivel, escudo: Boolean(m.poderes.bloqueo && m.escudo <= 0), poderes: { ...m.poderes } };
    const clave = JSON.stringify(marcador);
    if (clave !== ultimo) { ultimo = clave; avisos.alCambiar(marcador); }
  }

  /* Lo que se oye sale de comparar cómo estaba la selva antes y después de cada paso. */
  function sonarPaso(a: { disparos: number; eliminados: number; reunidas: number; nivel: number; escudo: number }) {
    if (m.disparos > a.disparos) sonar("disparo");
    if (m.eliminados > a.eliminados) sonar("derribo");
    if (m.reunidas > a.reunidas || m.nivel > a.nivel) sonar("llave");
    if (m.escudo > a.escudo) sonar("escudo");
  }

  function atender() {
    for (const e of m.eventos.splice(0)) {
      if (e.tipo === "fin") sonar(e.gano ? "victoria" : "derrota");
      else if (e.tipo === "enemigo") { if (e.id === "hackeo") sonar("jefe"); }
      else sonar(e.tipo === "golpe" ? "dano" : e.tipo === "pausa" ? "pregunta" : e.tipo);
      if (e.tipo === "subir") { andando = false; avisos.alSubir(e.opciones); }
      else if (e.tipo === "pausa") { andando = false; avisos.alPausa(e.numero); }
      else if (e.tipo === "fin") { andando = false; avisos.alTerminar({ gano: e.gano, segundos: Math.min(DURACION, Math.floor(m.t)), eliminados: m.eliminados, puntos: m.puntos, golpes: [...m.golpes] }); }
      else avisos.alAviso(e.tipo, e.id);
    }
  }

  function bajar() {
    m.tope = Math.max(45, m.tope - 20);
    if (nitidez > 0.6) { nitidez = Math.max(0.6, nitidez - 0.2); ajustar(); pintar(); }
  }

  function cuadro(t: number) {
    if (destruida || !andando) return;
    const real = (t - antes) / 1000;
    antes = t;
    const dt = Math.min(0.05, Math.max(0.001, real));
    const fuegoAntes = m.fuego, previo = { disparos: m.disparos, eliminados: m.eliminados, reunidas: m.reunidas, nivel: m.nivel, escudo: m.escudo };
    paso(m, dt, dx, dy);
    sonarPaso(previo);
    if (m.fuego > fuegoAntes) sonar("fuego");
    ondaFuego = m.fuego > fuegoAntes ? DURA_FUEGO : Math.max(0, ondaFuego - dt);
    pintar();
    avisarMarcador();
    atender();
    // Si el equipo va a saltos, primero quita los adornos y después baja la nitidez y la cantidad de enemigos.
    // Se revisa cada segundo y no cada tantos cuadros, porque un equipo lento tarda mucho en juntarlos.
    if (real < 0.3) { cuadros++; lentos += real; }
    if (lentos >= 1) {
      const promedio = lentos / cuadros;
      // Si va muy lento hace las dos cosas de una vez.
      if (promedio > (adornos ? 0.035 : 0.026)) bajar();
      if (promedio > 0.021) adornos = false;
      cuadros = 0; lentos = 0;
    }
    if (andando) pedido = requestAnimationFrame(cuadro);
  }
  function arrancar() {
    if (andando || m.terminado || destruida) return;
    andando = true; antes = performance.now(); cuadros = 0; lentos = 0;
    pedido = requestAnimationFrame(cuadro);
  }

  const observador = new ResizeObserver(ajustar);
  observador.observe(lienzo);
  ajustar();

  return {
    iniciar(desde = 0) {
      // Si el equipo pasó a modo ligero después de abrir la página, esta partida ya empieza liviana.
      if (!ligero && esLigero()) { ligero = true; adornos = false; nitidez = Math.min(nitidez, 0.8); }
      m = crearMundo(tope()); m.t = desde; m.pausas = Math.floor(desde / CADA_PAUSA);
      dx = dy = 0; ondaFuego = 0; ultimo = "";
      ajustar(); avisarMarcador(); arrancar();
    },
    pausar(si) { if (si) { andando = false; cancelAnimationFrame(pedido); } else arrancar(); },
    mover(x, y) { dx = x; dy = y; },
    disparar(si) { apretar(m, si); },
    elegir(id) { darPoder(m, id); respiro(m); atender(); avisarMarcador(); arrancar(); },
    premiar(puntos, corazon) { m.puntos += puntos; if (corazon) curar(m, 2); avisarMarcador(); },
    seguir() { respiro(m); if (terminarSiAguanto(m)) atender(); else arrancar(); },
    aparecidas: () => m.aparecidas,
    destruir() { destruida = true; andando = false; cancelAnimationFrame(pedido); observador.disconnect(); },
  };
}
