/*
  Imágenes del juego de la selva. Los personajes, las plantas y los objetos ya vienen
  dibujados en una sola imagen (`atlas.webp`), que se fabrica con arte/selva. Aquí solo
  se cargan, se ajustan al tamaño de la pantalla y se pintan los letreros y las burbujas.
*/
import { amenazas, protecciones, type IdAmenaza, type IdProteccion } from "@/content/selva";
import atlasUrl from "@/assets/selva/atlas.webp";
import sueloUrl from "@/assets/selva/suelo.webp";
import medidas from "@/assets/selva/medidas.json";

type Lapiz = CanvasRenderingContext2D;
/* Un letrero o una burbuja, con sus medidas en puntos del mundo. */
export type Dibujo = { imagen: HTMLCanvasElement; ancho: number; alto: number };
/* Un recorte de la imagen grande: de dónde sale, cuánto mide en el mundo y dónde apoya los pies. */
export type Recorte = { x: number; y: number; w: number; h: number; ancho: number; alto: number; ax: number; ay: number };
export type IdPlanta = "ceiba" | "moriche" | "platanillo" | "helecho" | "roca" | "flor" | "tronco";
export type IdFigura = IdAmenaza | IdPlanta | "jugador" | "jugador-frente" | "jugador-lado" | "jugador-espalda-lado" | "jugador-espalda" | "llave" | "escudo" | "bala" | "humo" | "sombra" | "brillo" | "brillo-azul" | "fuego" | "tierra";
export type Imagenes = { atlas: HTMLImageElement; suelo: HTMLImageElement };
export type Dibujos = {
  atlas: HTMLCanvasElement;
  suelo: HTMLCanvasElement;
  figuras: Record<IdFigura, Recorte[]>;
  nombres: Record<IdAmenaza, Dibujo>;
  fichas: Record<IdProteccion, Dibujo>;
  campo: Dibujo; burbujaOro: Dibujo; burbujaAzul: Dibujo; flecha: Dibujo;
};

const N = medidas.n;
const crudas = medidas.figuras as Record<string, number[][]>;
/* El cuadro de pasto se repite cada tantos puntos del mundo. */
export const LADO_SUELO = 640;

function cargar(url: string): Promise<HTMLImageElement> {
  const i = new Image();
  i.src = url;
  return i.decode().then(() => i);
}
export async function cargarImagenes(): Promise<Imagenes> {
  const [atlas, suelo] = await Promise.all([cargar(atlasUrl), cargar(sueloUrl)]);
  return { atlas, suelo };
}

/* Retrato quieto de un personaje, para las tarjetas y los avisos. `alto` y `ancho` son el espacio que hay. */
export function retrato(id: IdFigura, lado: number): React.CSSProperties {
  const [x, y, w, h] = crudas[id][0], e = Math.min(lado / w, lado / h);
  const [aw, ah] = medidas.atlas;
  return { width: w * e, height: h * e, backgroundImage: `url(${atlasUrl})`, backgroundSize: `${aw * e}px ${ah * e}px`, backgroundPosition: `${-x * e}px ${-y * e}px` };
}

function lienzo(ancho: number, alto: number, nitidez: number, pintar: (c: Lapiz) => void): Dibujo {
  const imagen = document.createElement("canvas");
  imagen.width = Math.ceil(ancho * nitidez);
  imagen.height = Math.ceil(alto * nitidez);
  const c = imagen.getContext("2d")!;
  c.scale(nitidez, nitidez);
  c.lineJoin = c.lineCap = "round";
  pintar(c);
  return { imagen, ancho, alto };
}
function reducir(i: HTMLImageElement, e: number): HTMLCanvasElement {
  return lienzo(i.naturalWidth * e, i.naturalHeight * e, 1, (c) => { c.imageSmoothingQuality = "high"; c.drawImage(i, 0, 0, i.naturalWidth * e, i.naturalHeight * e); }).imagen;
}
function degradado(c: Lapiz, alto: number, ...colores: string[]) {
  const g = c.createLinearGradient(0, 0, 0, alto);
  colores.forEach((k, i) => g.addColorStop(i / (colores.length - 1), k));
  return g;
}
const pastilla = (c: Lapiz, x: number, y: number, w: number, h: number) => { c.beginPath(); c.roundRect(x, y, w, h, h / 2); };

/* ---------- letreros ---------- */
function nombre(id: IdAmenaza, texto: string, n: number): Dibujo {
  const letra = id === "hackeo" ? 19 : 14, ancho = texto.length * letra * 0.64 + 22, alto = letra * 1.7;
  return lienzo(ancho, alto, n, (c) => {
    pastilla(c, 1.5, 1.5, ancho - 3, alto - 3);
    c.fillStyle = degradado(c, alto, "#b3123f", "#6d0a2c"); c.fill();
    c.lineWidth = 1.4; c.strokeStyle = "rgb(255 190 205 / 0.75)"; c.stroke();
    c.font = `800 ${letra}px Nunito, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillStyle = "#fff"; c.fillText(texto, ancho / 2, alto / 2 + 0.6, ancho - 12);
  });
}
/* Las palabras se ven un poco más grandes que lo demás, para que se lean aunque la cámara esté lejos. */
const MAS = 1.14;
const agrandar = (d: Dibujo): Dibujo => ({ ...d, ancho: d.ancho * MAS, alto: d.alto * MAS });
function ficha(texto: string, n: number): Dibujo {
  const ancho = texto.length * 10 + 66;
  return lienzo(ancho, 58, n, (c) => {
    c.shadowColor = "rgb(255 214 70 / 0.95)"; c.shadowBlur = 11 * n;
    pastilla(c, 9, 9, ancho - 18, 40); c.fillStyle = "#0a5a45"; c.fill();
    c.shadowColor = "transparent"; c.shadowBlur = 0;
    c.fillStyle = degradado(c, 58, "#19a878", "#0b6b4f", "#07503d"); c.fill();
    c.lineWidth = 3.5; c.strokeStyle = degradado(c, 58, "#fff0a8", "#ffc52e", "#e08a12"); c.stroke();
    pastilla(c, 16, 13, ancho - 32, 13); c.fillStyle = "rgb(255 255 255 / 0.13)"; c.fill();
    c.beginPath(); c.arc(29, 29, 14, 0, 6.283); c.fillStyle = degradado(c, 58, "#ffffff", "#ffe07a", "#ffb81f"); c.fill();
    c.strokeStyle = "#0b6b4f"; c.lineWidth = 4; c.beginPath(); c.moveTo(22.5, 29.5); c.lineTo(27.5, 34.5); c.lineTo(36, 24); c.stroke();
    c.font = "800 17px Nunito, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#fff"; c.fillText(texto, (ancho + 33) / 2, 30, ancho - 64);
  });
}

/* ---------- burbujas y señales ---------- */
function burbuja(n: number, claro: string, fuerte: string): Dibujo {
  return lienzo(112, 112, n, (c) => {
    const g = c.createRadialGradient(56, 56, 26, 56, 56, 54);
    g.addColorStop(0, `rgb(${claro} / 0.04)`); g.addColorStop(0.72, `rgb(${claro} / 0.24)`); g.addColorStop(0.92, `rgb(${fuerte} / 0.85)`); g.addColorStop(1, `rgb(${fuerte} / 0)`);
    c.fillStyle = g; c.fillRect(0, 0, 112, 112);
    c.strokeStyle = "rgb(255 255 255 / 0.85)"; c.lineWidth = 5; c.beginPath(); c.arc(56, 56, 40, 3.55, 4.35); c.stroke();
    c.lineWidth = 4; c.beginPath(); c.arc(56, 56, 40, 4.6, 4.72); c.stroke();
  });
}
const campo = (radio: number, n: number) => lienzo(radio * 2, radio * 2, n, (c) => {
  const g = c.createRadialGradient(radio, radio, radio * 0.3, radio, radio, radio);
  g.addColorStop(0, "rgb(120 225 255 / 0.05)"); g.addColorStop(0.86, "rgb(120 225 255 / 0.22)"); g.addColorStop(0.97, "rgb(190 245 255 / 0.55)"); g.addColorStop(1, "rgb(190 245 255 / 0)");
  c.fillStyle = g; c.fillRect(0, 0, radio * 2, radio * 2);
});
const flecha = (n: number) => lienzo(56, 52, n, (c) => {
  c.shadowColor = "rgb(5 40 30 / 0.7)"; c.shadowBlur = 6 * n;
  c.beginPath(); c.moveTo(50, 26); c.lineTo(11, 7); c.lineTo(20, 26); c.lineTo(11, 45); c.closePath();
  c.fillStyle = degradado(c, 52, "#fff3b0", "#ffc52e", "#f08f14"); c.fill();
  c.shadowColor = "transparent"; c.lineWidth = 3.5; c.strokeStyle = "#0b5a45"; c.stroke();
});

/* `escala`: puntos de pantalla por punto del mundo. Nunca se guarda más detalle del que se alcanza a ver. */
export function crearDibujos({ atlas, suelo }: Imagenes, escala: number, radioCampo: number): Dibujos {
  const n = Math.max(0.8, Math.min(2, escala)), e = Math.min(1, n / N);
  const recorte = ([x, y, w, h, ax, ay]: number[]): Recorte => ({ x: x * e, y: y * e, w: w * e, h: h * e, ancho: w / N, alto: h / N, ax: ax / N, ay: ay / N });
  return {
    atlas: reducir(atlas, e),
    suelo: reducir(suelo, Math.min(1, Math.ceil(LADO_SUELO * n) / suelo.naturalWidth)),
    figuras: Object.fromEntries(Object.entries(crudas).map(([id, l]) => [id, l.map(recorte)])) as Dibujos["figuras"],
    nombres: Object.fromEntries(amenazas.map((a) => [a.id, nombre(a.id, a.texto, n)])) as Dibujos["nombres"],
    fichas: Object.fromEntries(protecciones.map((p) => [p.id, agrandar(ficha(p.texto, n * MAS))])) as Dibujos["fichas"],
    campo: campo(radioCampo, n * 0.5), burbujaOro: burbuja(n, "255 236 130", "255 200 50"), burbujaAzul: burbuja(n, "150 230 255", "70 190 255"), flecha: flecha(n),
  };
}
