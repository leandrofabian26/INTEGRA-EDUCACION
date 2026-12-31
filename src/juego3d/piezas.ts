/*
  Herramientas para armar las figuras. Cada personaje o árbol se une en una sola malla con el
  color pintado en sus puntos: se ve con más detalle y el equipo la dibuja de una sola pasada.
*/
import {
  BackSide, BufferAttribute, BufferGeometry, CanvasTexture, CapsuleGeometry, Color, CylinderGeometry, DataTexture, Mesh, MeshBasicMaterial,
  MeshToonMaterial, NearestFilter, PlaneGeometry, RedFormat, SRGBColorSpace, Vector3, Quaternion,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type Punto = [number, number, number];

/* ---------- materiales ---------- */
// Luz en cuatro escalones, como en los dibujos animados.
const escalones = new DataTexture(new Uint8Array([105, 165, 215, 255]), 4, 1, RedFormat);
escalones.minFilter = escalones.magFilter = NearestFilter;
escalones.needsUpdate = true;

export const caricatura = (extra = {}) => new MeshToonMaterial({ gradientMap: escalones, ...extra });
export const pintado = caricatura({ vertexColors: true });

/* Borde oscuro: la misma figura, un poco más grande y vista por dentro. */
const borde = new MeshBasicMaterial({ color: "#2b1b3d", side: BackSide });
borde.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", "vec3 transformed = position + normal * 0.028;"); };

/* Los equipos lentos llevan borde solo en los personajes, no en los obstáculos. */
export const conBorde = () => !document.documentElement.classList.contains("ligero");

/* Una malla pintada. Con `contorno` lleva el borde de caricatura. */
export function figura(g: BufferGeometry, contorno = false) {
  const malla = new Mesh(g, pintado);
  if (contorno) malla.add(new Mesh(g, borde));
  return malla;
}

/* ---------- geometría ---------- */
const suelta = (g: BufferGeometry) => { const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute("uv"); return q; };

export const juntar = (piezas: BufferGeometry[]) => mergeGeometries(piezas.map(suelta))!;

/* Pinta toda la pieza; con dos colores hace un degradado de arriba hacia abajo. */
export function pinta(g: BufferGeometry, arriba: string, abajo = arriba) {
  const q = suelta(g);
  q.computeBoundingBox();
  const { min, max } = q.boundingBox!;
  const p = q.attributes.position, a = new Color(arriba), b = new Color(abajo), c = new Color();
  const colores = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) c.lerpColors(b, a, (p.getY(i) - min.y) / (max.y - min.y || 1)).toArray(colores, i * 3);
  q.setAttribute("color", new BufferAttribute(colores, 3));
  return q;
}

/* Caras planas, como papel doblado. */
export function facetar(g: BufferGeometry) {
  const q = suelta(g);
  q.computeVertexNormals();
  return q;
}

const ARRIBA = new Vector3(0, 1, 0);
const hacia = (a: Vector3, b: Vector3, q = new Quaternion()) => q.setFromUnitVectors(ARRIBA, b.clone().sub(a).normalize());

function entre(desde: Punto, hasta: Punto, crear: (largo: number) => BufferGeometry) {
  const a = new Vector3(...desde), b = new Vector3(...hasta);
  const medio = a.clone().add(b).multiplyScalar(0.5);
  return crear(a.distanceTo(b)).applyQuaternion(hacia(a, b)).translate(medio.x, medio.y, medio.z);
}
export const palo = (a: Punto, b: Punto, grosor: number, punta = grosor, lados = 6) => entre(a, b, (l) => new CylinderGeometry(punta, grosor, l, lados, 1, true));
export const miembro = (a: Punto, b: Punto, grosor: number) => entre(a, b, (l) => new CapsuleGeometry(grosor, l, 3, 8));

/* Pone una malla hecha a lo largo de Y entre dos puntos. */
export function unir(malla: Mesh, a: Vector3, b: Vector3) {
  malla.position.copy(a).add(b).multiplyScalar(0.5);
  hacia(a, b, malla.quaternion);
}

/* ---------- lienzos ---------- */
export function lienzo(ancho: number, alto: number, pintar: (c: CanvasRenderingContext2D) => void) {
  const el = document.createElement("canvas");
  el.width = ancho;
  el.height = alto;
  pintar(el.getContext("2d")!);
  const t = new CanvasTexture(el);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export function redondeado(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

/* Mancha redonda y suave: hace de sombra en el suelo sin calcular sombras de verdad. */
export function crearSombra(ancho: number, largo: number) {
  const mapa = lienzo(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 4, 32, 32, 31);
    g.addColorStop(0, "rgba(20,10,40,.5)"); g.addColorStop(0.6, "rgba(20,10,40,.32)"); g.addColorStop(1, "rgba(20,10,40,0)");
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  });
  const malla = new Mesh(new PlaneGeometry(ancho, largo).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: mapa, transparent: true, depthWrite: false }));
  malla.position.y = 0.03;
  return malla;
}
