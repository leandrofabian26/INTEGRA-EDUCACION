/* Pinta la selva y la mantiene andando. Las reglas están en mundo.ts. */
import type { IdAmenaza, IdProteccion } from "@/content/selva";
import { CADA_PAUSA, DURACION, type ResultadoSelva } from "@/lib/selva";
import { crearDibujos, type Dibujo } from "./dibujos";
import { balasAntivirus, crearMundo, curar, darPoder, DURA_FUEGO, paso, RADIO_FUEGO, RADIO_ORBITA, RADIO_PRIVACIDAD, respiro, terminarSiAguanto, type Enemigo, type Mundo } from "./mundo";

export type MarcadorSelva = { vida: number; segundos: number; puntos: number; avance: number; nivel: number; escudo: boolean; poderes: Partial<Record<IdProteccion, number>> };
export type EscenaSelva = {
  iniciar(desde?: number): void;
  pausar(si: boolean): void;
  mover(dx: number, dy: number): void;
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
  alPausa(minuto: number): void;
  alTerminar(r: Omit<ResultadoSelva, "respondidas" | "acertadas">): void;
};

const CELDA = 210;
const azarFijo = (x: number, y: number) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };

export function crearEscenaSelva(lienzo: HTMLCanvasElement, avisos: Avisos): EscenaSelva {
  const c = lienzo.getContext("2d", { alpha: false })!;
  const ligero = document.documentElement.classList.contains("ligero");
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let nitidez = Math.min(window.devicePixelRatio || 1, ligero ? 0.8 : 1.5);
  const d = crearDibujos(nitidez);
  const tope = ligero ? 70 : 130;
  let m: Mundo = crearMundo(tope);
  let andando = false, destruida = false, pedido = 0, antes = 0;
  let dx = 0, dy = 0, escala = 1, ancho = 0, alto = 0, ultimo = "";
  let lentos = 0, cuadros = 0, ondaFuego = 0;

  function ajustar() {
    const w = lienzo.clientWidth || innerWidth, h = lienzo.clientHeight || innerHeight;
    lienzo.width = Math.round(w * nitidez); lienzo.height = Math.round(h * nitidez);
    // En cualquier pantalla se ve más o menos la misma cantidad de selva.
    const zoom = Math.sqrt((w * h) / (1080 * 660));
    escala = zoom * nitidez; ancho = w / zoom; alto = h / zoom;
    m.radioVista = Math.hypot(ancho, alto) / 2;
    if (!andando) pintar();
  }

  /* Copia un dibujo con los pies en (x, y). */
  function poner(i: Dibujo, x: number, y: number, estirar = 1) {
    const h = i.alto * estirar;
    c.drawImage(i.imagen, x - i.ancho / 2, y - h, i.ancho, h);
  }

  function pintar() {
    const izq = m.x - ancho / 2, arr = m.y - alto / 2;
    c.setTransform(escala, 0, 0, escala, -izq * escala, -arr * escala);
    for (let x = Math.floor(izq / 512) * 512; x < izq + ancho; x += 512) for (let y = Math.floor(arr / 512) * 512; y < arr + alto; y += 512) c.drawImage(d.suelo, x, y, 512.6, 512.6);

    // La selva no se guarda: cada celda siempre da la misma mata o el mismo árbol.
    const arboles: [Dibujo, number, number][] = [];
    for (let i = Math.floor(izq / CELDA) - 1; i <= (izq + ancho) / CELDA + 1; i++) {
      for (let j = Math.floor(arr / CELDA) - 1; j <= (arr + alto) / CELDA + 1; j++) {
        const a = azarFijo(i, j), x = (i + azarFijo(i + 9, j)) * CELDA, y = (j + azarFijo(i, j + 9)) * CELDA;
        if (a < 0.3) { if (Math.hypot(x, y) > 130) arboles.push([d.arboles[a < 0.17 ? 0 : 1], x, y + 40]); }
        else if (a < 0.8) poner(d.matas[Math.floor(a * 60) % 3], x, y);
      }
    }
    arboles.sort((a, b) => a[2] - b[2]);
    for (const [i, x, y] of arboles) if (y <= m.y + 10) poner(i, x, y);

    if (m.poderes.privacidad) { c.beginPath(); c.arc(m.x, m.y, RADIO_PRIVACIDAD, 0, 6.283); c.fillStyle = "rgb(142 232 255 / 0.16)"; c.fill(); }
    if (ondaFuego > 0) {
      const r = RADIO_FUEGO[m.poderes.cortafuegos ?? 1] * (1 - ondaFuego / DURA_FUEGO);
      c.beginPath(); c.arc(m.x, m.y, Math.max(1, r), 0, 6.283); c.lineWidth = 16; c.strokeStyle = "rgb(255 122 30 / 0.75)"; c.stroke(); c.lineWidth = 6; c.strokeStyle = "#ffe04a"; c.stroke();
    }
    for (const l of m.llaves) c.drawImage(d.llave.imagen, l.x - 13, l.y - 9, 26, 18);

    // Los de más abajo tapan a los de más arriba.
    m.enemigos.sort((a, b) => a.y - b.y);
    let pintado = false;
    // Solo llevan nombre los más cercanos de cada clase: así se alcanza a leer.
    const cercanos = new Map<IdAmenaza, { e: Enemigo; d: number }>();
    const yo = () => {
      pintado = true;
      const lado = m.izquierda ? d.jugador.izquierda : d.jugador.derecha;
      c.globalAlpha = m.intocable > 0 && !m.protegido && Math.floor(m.t * 12) % 2 ? 0.45 : 1;
      poner(lado[m.andando && Math.floor(m.t * 8) % 2 ? 1 : 0], m.x, m.y + 28);
      c.globalAlpha = 1;
      const anillo = m.protegido > 0 ? "#ffe04a" : m.poderes.bloqueo && m.escudo <= 0 ? "#8ee8ff" : "";
      if (anillo) { c.beginPath(); c.arc(m.x, m.y - 6, 42, 0, 6.283); c.lineWidth = 4; c.strokeStyle = anillo; c.stroke(); }
    };
    for (const e of m.enemigos) {
      if (!pintado && e.y > m.y) yo();
      if (Math.abs(e.x - m.x) > ancho / 2 + 70 || Math.abs(e.y - m.y) > alto / 2 + 90) continue;
      const lejos = Math.hypot(e.x - m.x, e.y - m.y);
      if (lejos < (cercanos.get(e.id)?.d ?? Infinity)) cercanos.set(e.id, { e, d: lejos });
      const i = d.enemigos[e.id][e.izquierda ? "izquierda" : "derecha"];
      const brinco = quieto ? 0 : e.andar === "saltar" ? Math.max(0, Math.sin(((e.fase % 1.1) / 0.55) * Math.PI)) * 22 : e.andar === "volar" ? Math.sin(e.fase * 9) * 5 : 0;
      if (e.golpeado > 0) c.globalAlpha = 0.5;
      poner(i, e.x, e.y + e.radio + 6 - brinco, quieto ? 1 : 1 + Math.sin(e.fase * 7) * 0.04);
      c.globalAlpha = 1;
      if (e.vidaTotal > 90 && e.vida < e.vidaTotal) {
        const w = e.radio * 2.2, y = e.y - e.radio * 2.1;
        c.fillStyle = "#1c1b3a"; c.fillRect(e.x - w / 2 - 2, y - 2, w + 4, 10); c.fillStyle = "#ff5470"; c.fillRect(e.x - w / 2, y, w * Math.max(0, e.vida / e.vidaTotal), 6);
      }
    }
    if (!pintado) yo();
    for (const { e } of cercanos.values()) { const i = d.enemigos[e.id].nombre; poner(i, e.x, e.y + e.radio + 26); }

    const orbes = balasAntivirus(m.poderes.antivirus ?? 0);
    for (let i = 0; i < orbes; i++) { const a = m.giro + (i / orbes) * 6.283; c.drawImage(d.orbe.imagen, m.x + Math.cos(a) * RADIO_ORBITA - 17, m.y + Math.sin(a) * RADIO_ORBITA - 18, 34, 36); }
    for (const b of m.balas) c.drawImage(d.bala.imagen, b.x - 13, b.y - 13, 26, 26);
    for (const h of m.humos) { const s = 30 + h.edad * 70; c.globalAlpha = Math.max(0, 0.85 - h.edad * 2.1); c.drawImage(d.humo.imagen, h.x - s / 2, h.y - s / 2, s, s); }
    c.globalAlpha = 1;
    for (const [i, x, y] of arboles) {
      if (y <= m.y + 10) continue;
      // El árbol que tapa al jugador se vuelve transparente.
      c.globalAlpha = Math.abs(x - m.x) < 90 && y - m.y < 190 ? 0.4 : 0.92;
      poner(i, x, y);
    }
    c.globalAlpha = 1;
    if (m.perdidos > 0) { c.fillStyle = "rgb(60 40 160 / 0.18)"; c.fillRect(izq, arr, ancho, alto); }

    // Las palabras van encima de los árboles, para que nunca queden escondidas.
    for (const f of m.fichas) {
      if (f.queda < 5 && Math.floor(f.queda * 4) % 2) continue;
      const i = d.fichas[f.id];
      c.drawImage(i.imagen, f.x - i.ancho / 2, f.y - i.alto / 2 + (quieto ? 0 : Math.sin(m.t * 4) * 4), i.ancho, i.alto);
    }
    // Una flecha en el borde señala las palabras que no se ven.
    for (const f of m.fichas) {
      const x = f.x - m.x, y = f.y - m.y, k = Math.min((ancho / 2 - 46) / Math.abs(x || 1), (alto / 2 - 96) / Math.abs(y || 1));
      if (k >= 1) continue;
      c.save(); c.translate(m.x + x * k, m.y + y * k); c.rotate(Math.atan2(y, x));
      c.beginPath(); c.moveTo(22, 0); c.lineTo(-13, -17); c.lineTo(-5, 0); c.lineTo(-13, 17); c.closePath();
      c.fillStyle = "#ffd23f"; c.fill(); c.lineWidth = 4; c.strokeStyle = "#0b6b4f"; c.stroke(); c.restore();
    }
  }

  /* Solo le avisa a la pantalla cuando algo cambió. */
  function avisarMarcador() {
    const marcador: MarcadorSelva = { vida: m.vida, segundos: Math.max(0, Math.ceil(DURACION - m.t)), puntos: m.puntos, avance: Math.floor((m.reunidas / m.faltan) * 20) * 5, nivel: m.nivel, escudo: Boolean(m.poderes.bloqueo && m.escudo <= 0), poderes: { ...m.poderes } };
    const clave = JSON.stringify(marcador);
    if (clave !== ultimo) { ultimo = clave; avisos.alCambiar(marcador); }
  }

  function atender() {
    for (const e of m.eventos.splice(0)) {
      if (e.tipo === "subir") { andando = false; avisos.alSubir(e.opciones); }
      else if (e.tipo === "pausa") { andando = false; avisos.alPausa(e.minuto); }
      else if (e.tipo === "fin") { andando = false; avisos.alTerminar({ gano: e.gano, segundos: Math.min(DURACION, Math.floor(m.t)), eliminados: m.eliminados, puntos: m.puntos, golpes: [...m.golpes] }); }
      else avisos.alAviso(e.tipo, e.id);
    }
  }

  function cuadro(t: number) {
    if (destruida || !andando) return;
    const real = (t - antes) / 1000;
    antes = t;
    const dt = Math.min(0.05, Math.max(0.001, real));
    const fuegoAntes = m.fuego;
    paso(m, dt, dx, dy);
    ondaFuego = m.fuego > fuegoAntes ? DURA_FUEGO : Math.max(0, ondaFuego - dt);
    pintar();
    avisarMarcador();
    atender();
    // Si el equipo va a saltos, baja la nitidez y la cantidad de enemigos.
    if (real < 0.3) { cuadros++; lentos += real; }
    if (cuadros === 90) {
      if (lentos / cuadros > 0.026) { m.tope = Math.max(45, m.tope - 20); if (nitidez > 0.6) { nitidez = Math.max(0.6, nitidez - 0.2); ajustar(); } }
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
    iniciar(desde = 0) { m = crearMundo(tope); m.t = desde; m.minuto = Math.floor(desde / CADA_PAUSA); dx = dy = 0; ondaFuego = 0; ultimo = ""; ajustar(); avisarMarcador(); arrancar(); },
    pausar(si) { if (si) { andando = false; cancelAnimationFrame(pedido); } else arrancar(); },
    mover(x, y) { dx = x; dy = y; },
    elegir(id) { darPoder(m, id); respiro(m); atender(); avisarMarcador(); arrancar(); },
    premiar(puntos, corazon) { m.puntos += puntos; if (corazon) curar(m, 2); avisarMarcador(); },
    seguir() { respiro(m); if (terminarSiAguanto(m)) atender(); else arrancar(); },
    aparecidas: () => m.aparecidas,
    destruir() { destruida = true; andando = false; cancelAnimationFrame(pedido); observador.disconnect(); },
  };
}
