/* Lo que aparece en el camino: árboles caídos, rocas, remolinos, ayudas, la meta y las salpicaduras. */
import {
  BoxGeometry, BufferGeometry, CanvasTexture, Color, ConeGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, IcosahedronGeometry, InstancedMesh,
  Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, Quaternion, Shape, TorusGeometry, Vector3,
} from "three";
import type { Letrero } from "@/content/rio";
import { conBorde, crearSombra, facetar, figura, juntar, lienzo, palo, pinta, redondeado } from "./piezas";
import { ORILLA } from "./paisaje";

export const ANCHO_CAMINO = 3.2;

/* ---------- letreros ---------- */
const texturas = new Map<string, CanvasTexture>();

/* Tabla con el texto. Café con alerta para riesgos, verde con chulo para protecciones: no depende solo del color. */
function texturaLetrero({ id, texto }: Letrero, bueno: boolean) {
  const clave = `${bueno}${id}`;
  const lista = texturas.get(clave);
  if (lista) return lista;
  const t = lienzo(512, 208, (c) => {
    // marco de madera
    redondeado(c, 3, 3, 506, 202, 38);
    c.fillStyle = bueno ? "#6df0b0" : "#ffc247"; c.fill();
    redondeado(c, 16, 16, 480, 176, 28);
    c.fillStyle = bueno ? "#075a43" : "#6e2410"; c.fill();
    c.save(); c.clip();
    c.fillStyle = "rgba(255,255,255,.05)";
    for (let y = 30; y < 200; y += 44) c.fillRect(0, y, 512, 18);
    c.restore();
    // icono
    c.fillStyle = bueno ? "#6df0b0" : "#ffd23f";
    c.strokeStyle = c.fillStyle; c.lineWidth = 12; c.lineJoin = "round";
    c.beginPath();
    if (bueno) c.arc(74, 104, 36, 0, 7); else { c.moveTo(74, 66); c.lineTo(110, 136); c.lineTo(38, 136); c.closePath(); c.stroke(); }
    c.fill();
    c.fillStyle = bueno ? "#075a43" : "#6e2410";
    c.textAlign = "center"; c.textBaseline = "middle";
    c.font = "800 58px Nunito, Arial";
    c.fillText(bueno ? "✓" : "!", 74, bueno ? 108 : 112);
    // texto en una o dos líneas, tan grande como quepa
    const palabras = texto.split(" ");
    let lineas = [texto];
    if (texto.length > 11 && palabras.length > 1) {
      const cortes = palabras.slice(1).map((_, i) => [palabras.slice(0, i + 1).join(" "), palabras.slice(i + 1).join(" ")]);
      lineas = cortes.sort((a, b) => Math.max(...a.map((x) => x.length)) - Math.max(...b.map((x) => x.length)))[0];
    }
    let letra = 84;
    const cabe = () => { c.font = `600 ${letra}px Fredoka, Arial`; return lineas.every((l) => c.measureText(l).width <= 356); };
    while (!cabe() && letra > 30) letra -= 2;
    c.fillStyle = "#fff";
    lineas.forEach((l, i) => c.fillText(l, 306, 108 + (i - (lineas.length - 1) / 2) * letra * 1.02));
  });
  t.anisotropy = 4;
  texturas.set(clave, t);
  return t;
}

/* Espiral de agua oscura con espuma. */
function texturaRemolino() {
  const t = lienzo(256, 256, (l) => {
    const g = l.createRadialGradient(128, 128, 6, 128, 128, 126);
    g.addColorStop(0, "#071a4a"); g.addColorStop(0.3, "#0b4a92"); g.addColorStop(0.75, "#17a0c4"); g.addColorStop(0.94, "#8ff0ee"); g.addColorStop(1, "rgba(143,240,238,0)");
    l.fillStyle = g;
    l.fillRect(0, 0, 256, 256);
    l.lineCap = "round";
    for (let brazo = 0; brazo < 4; brazo++) for (let i = 0; i < 54; i++) {
      // El trazo se hace más grueso hacia afuera.
      const punto = (k: number) => { const a = (brazo * Math.PI) / 2 + k * 0.1, d = 14 + k * 1.85; return [128 + Math.cos(a) * d, 128 + Math.sin(a) * d] as const; };
      l.strokeStyle = brazo % 2 ? "rgba(130,235,240,.8)" : "rgba(255,255,255,.95)";
      l.lineWidth = 2 + i * 0.17;
      l.beginPath(); l.moveTo(...punto(i)); l.lineTo(...punto(i + 1)); l.stroke();
    }
  });
  texturas.set("remolino", t);
  return t;
}

/* ---------- figuras compartidas ---------- */
const roca = (s: number, x: number, y: number, z: number, giro: number, color = "#b3a9bd") =>
  pinta(facetar(new IcosahedronGeometry(s, 1).scale(1.15, 0.9, 1).rotateY(giro).rotateZ(giro * 0.4)), color, "#6d6480").translate(x, y, z);
const musgo = (s: number, x: number, y: number, z: number) => pinta(facetar(new IcosahedronGeometry(s, 0).scale(1.2, 0.35, 1)), "#9be35c", "#3fa050").translate(x, y, z);

/* Escudo con chulo, en bulto. */
function escudo() {
  const contorno = (s: number) => {
    const f = new Shape();
    f.moveTo(0, 0.95 * s);
    f.quadraticCurveTo(0.45 * s, 0.72 * s, 0.82 * s, 0.7 * s);
    f.quadraticCurveTo(0.86 * s, -0.45 * s, 0, -1 * s);
    f.quadraticCurveTo(-0.86 * s, -0.45 * s, -0.82 * s, 0.7 * s);
    f.quadraticCurveTo(-0.45 * s, 0.72 * s, 0, 0.95 * s);
    return f;
  };
  const capa = (s: number, grueso: number, a: string, b: string) => pinta(new ExtrudeGeometry(contorno(s), { depth: grueso, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -grueso / 2), a, b);
  const chulo = [0.17, -0.17].flatMap((z) => [pinta(palo([-0.34, 0.02, z], [-0.08, -0.26, z], 0.09), "#ffffff"), pinta(palo([-0.08, -0.28, z], [0.38, 0.32, z], 0.09), "#ffffff")]);
  return juntar([capa(1, 0.18, "#ffe04a", "#ffb52e"), capa(0.82, 0.28, "#2fdc8c", "#0c9a63"), ...chulo]);
}

const comunes = () => ({
  tabla: new PlaneGeometry(4.2, 1.7),
  postes: juntar([
    ...[-1.3, 1.3].flatMap((x) => [pinta(palo([x, -0.15, -0.1], [x, 1.1, -0.1], 0.1), "#a8713f", "#6b3f1f"), pinta(new TorusGeometry(0.11, 0.035, 3, 6).rotateX(Math.PI / 2).translate(x, 0.74, -0.1), "#ffe3a3")]),
  ]),
  salvavidas: juntar([
    pinta(new TorusGeometry(0.85, 0.28, 7, 16).rotateX(Math.PI / 2), "#ff7a33", "#f0480f"),
    ...[0, 1, 2, 3].map((i) => pinta(new TorusGeometry(0.85, 0.3, 7, 3, 0.5).rotateX(Math.PI / 2).rotateY((i * Math.PI) / 2), "#ffffff")),
  ]),
  escudo: escudo(),
  rocas: juntar([roca(0.95, -0.95, 0.1, 0, 0.3), roca(1.15, 0.1, 0.2, 0.1, 1.4, "#c4b9cc"), roca(0.8, 1.1, 0, -0.1, 2.2), musgo(0.55, 0, 1.13, 0), musgo(0.4, -1, 0.85, 0)]),
  piedra: juntar([roca(1.15, 0, 0.32, 0, 0.5, "#c4b9cc"), roca(0.5, 0.95, 0.12, 0.5, 1.7), roca(0.38, -0.95, 0.08, 0.55, 2.6), musgo(0.6, -0.1, 1.22, 0)]),
  piedritas: juntar(([[-0.75, 0.3, 0.32], [-0.2, -0.45, 0.4], [0.3, 0.35, 0.36], [0.8, -0.2, 0.31], [0.1, 0, 0.25]] as const).map(([x, z, s], i) => roca(s, x, s * 0.6, z, i * 1.3, i % 2 ? "#e6dcea" : "#c4b9cc"))),
  disco: new PlaneGeometry(4.5, 4.5).rotateX(-Math.PI / 2),
  espuma: juntar(Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8; return pinta(new IcosahedronGeometry(0.24 + (i % 3) * 0.07, 0).scale(1.3, 0.5, 1).translate(Math.cos(a) * 1.98, 0, Math.sin(a) * 1.98), "#ffffff", "#bff4f2"); })),
  aguaRemolino: new MeshBasicMaterial({ map: texturaRemolino(), transparent: true, depthWrite: false }),
  sombra: crearSombra(1, 1),
});
let c: ReturnType<typeof comunes> | null = null;
const troncos = new Map<string, BufferGeometry>();

function sombra(ancho: number, largo: number, x = 0) {
  const s = c!.sombra.clone();
  s.scale.set(ancho, 1, largo);
  s.position.set(x, 0.04, 0);
  return s;
}

function letrero(datos: Letrero, bueno: boolean) {
  const g = new Group();
  // Sin luz ni neblina: se lee bien desde lejos.
  const tabla = new Mesh(c!.tabla, new MeshBasicMaterial({ map: texturaLetrero(datos, bueno), fog: false, alphaTest: 0.5 }));
  tabla.userData.propio = true;
  tabla.position.y = 1.65;
  g.add(tabla, figura(c!.postes));
  return g;
}

/* ---------- obstáculos ---------- */
/* Hasta dónde llega el obstáculo: el mismo dato se usa para dibujarlo y para saber si choca. */
export function bordes(caminos: number[]): [number, number] {
  const libre = 1.25;
  if (caminos.length === 1 && caminos[0] === 1) return [-1.75, 1.75];
  return caminos.includes(0) ? [-ORILLA - 2, caminos.includes(1) ? 1.75 : -libre] : [caminos.includes(1) ? -1.75 : libre, ORILLA + 2];
}

/* Árbol caído, de `desde` a `hasta`; la copa queda en `hasta`. Sin copa es un tronco suelto. */
function troncoCaido(desde: number, hasta: number, copa: boolean) {
  const sentido = Math.sign(hasta - desde) || 1, largo = Math.abs(hasta - desde);
  const en = (d: number) => desde + sentido * d;
  const piezas = [pinta(palo([desde, 0, 0], [hasta, 0, 0], 0.58, copa ? 0.42 : 0.5, 9), "#a9713f", "#5c3620")];
  for (let d = 0.8; d < largo - 0.4; d += 1.5) piezas.push(pinta(new TorusGeometry(0.52, 0.06, 3, 8).rotateY(Math.PI / 2).translate(en(d), 0, 0), "#7a4a2a"));
  // Corte claro con anillos
  for (const [x, lado] of [[desde, -1], [hasta, 1]]) piezas.push(pinta(new CylinderGeometry(0.4, 0.4, 0.06, 9).rotateZ(Math.PI / 2).translate(x + lado * sentido * 0.02, 0, 0), "#f0c890"), pinta(new CylinderGeometry(0.2, 0.2, 0.08, 9).rotateZ(Math.PI / 2).translate(x + lado * sentido * 0.03, 0, 0), "#c98a4a"));
  for (const d of [largo * 0.3, largo * 0.62]) piezas.push(musgo(0.42, en(d), 0.5, 0.1), pinta(palo([en(d + 0.4), 0.3, 0.2], [en(d + 0.75), 0.95, 0.5], 0.12, 0.07, 5), "#8f5a36"));
  if (copa) {
    for (const [d, y, z, s] of [[-0.5, 0.25, -0.75, 0.8], [-0.9, -0.05, 0.6, 0.62], [-1.9, 0.25, -0.8, 0.7], [-0.1, 0.1, 0, 0.55]]) piezas.push(pinta(facetar(new IcosahedronGeometry(s, s > 0.7 ? 1 : 0)), "#9be35c", "#1d8a4b").translate(hasta + sentido * d, y, z));
    for (const [d, z] of [[-0.4, 0.75], [-1.5, -0.6], [-0.7, -0.9]]) piezas.push(pinta(new IcosahedronGeometry(0.13, 0), "#ff6fa8").translate(hasta + sentido * d, 0.85, z));
  }
  return juntar(piezas);
}

/* Un árbol caído o, en el centro de la vía, un montón de rocas. */
export function crearObstaculo(datos: Letrero, caminos: number[], enVia: boolean) {
  c ??= comunes();
  const [x1, x2] = bordes(caminos);
  const flota = x1 > -ORILLA && x2 < ORILLA; // tronco suelto en el centro
  const lado = flota ? 0 : x1 < -ORILLA ? -1 : 1;
  // El grupo gira desde la orilla: así el árbol se ve caer.
  const eje = new Group();
  const base = lado < 0 ? x1 : lado > 0 ? x2 : 0;
  eje.position.set(base, 0.35, 0);
  const punta = (lado < 0 ? x2 : x1) - base;
  const tabla = letrero(datos, false);
  if (flota && enVia) {
    eje.add(figura(c.rocas, conBorde()));
    tabla.position.set(0, 0.6, 0.9);
  } else {
    const clave = caminos.join();
    if (!troncos.has(clave)) troncos.set(clave, troncoCaido(flota ? x2 : 0, punta, !flota));
    eje.add(figura(troncos.get(clave)!, conBorde()));
    tabla.position.set(lado ? punta + lado * 2.15 : 0, 0.3, 0.45);
  }
  eje.add(tabla);
  const grupo = new Group();
  grupo.add(eje, sombra(x2 - x1 + 0.6, 2.6, (x1 + x2) / 2));
  return { grupo, eje, lado };
}

export function crearRemolino(datos: Letrero) {
  c ??= comunes();
  const grupo = new Group();
  const aro = new Group();
  aro.add(new Mesh(c.disco, c.aguaRemolino), figura(c.espuma));
  aro.position.y = 0.06;
  const tabla = letrero(datos, false);
  tabla.position.set(0, 0.25, -1.2);
  grupo.add(aro, tabla);
  return { grupo, aro };
}

/* Piedras pequeñas regadas en la bajada. */
export function crearPiedritas() {
  c ??= comunes();
  const grupo = new Group();
  grupo.add(figura(c.piedritas, conBorde()), sombra(2.8, 1.9));
  return { grupo };
}

/* Piedra que flota: `eje` se balancea con el agua. */
export function crearPiedra(datos: Letrero) {
  c ??= comunes();
  const grupo = new Group();
  const eje = new Group();
  const espuma = figura(c.espuma);
  espuma.scale.set(0.7, 0.8, 0.62);
  espuma.position.y = 0.05;
  const tabla = letrero(datos, false);
  tabla.position.set(0, 0.85, 0.2);
  tabla.scale.setScalar(0.85);
  eje.add(figura(c.piedra, conBorde()), tabla);
  grupo.add(eje, espuma);
  return { grupo, eje, lado: 0 };
}

/* Salvavidas en el río y escudo en la vía. */
export function crearAyuda(datos: Letrero, enVia: boolean) {
  c ??= comunes();
  const grupo = new Group();
  const aro = new Group();
  aro.add(figura(enVia ? c.escudo : c.salvavidas, conBorde()));
  aro.position.y = enVia ? 1.05 : 0.25;
  const tabla = letrero(datos, true);
  tabla.scale.setScalar(0.72);
  tabla.position.set(0, enVia ? 1.45 : 0.25, -0.3);
  grupo.add(aro, tabla, sombra(2.2, 1.6));
  return { grupo, aro };
}

/* ---------- la llegada ---------- */
export function crearMeta(texto: string) {
  const grupo = new Group();
  const FIESTA = ["#ff3d6e", "#ffd23f", "#19c4b4", "#8a3ffc", "#ff8a1f"];
  const piezas: BufferGeometry[] = [];
  for (const lado of [-1, 1]) {
    const x = lado * (ORILLA + 0.5);
    piezas.push(pinta(new CylinderGeometry(0.3, 0.38, 7.4, 9).translate(x, 3.4, 0), "#c98a4a", "#8a5630"), pinta(new BoxGeometry(2.6, 0.3, 6).translate(lado * (ORILLA + 0.1), 0.42, -2), "#c98a4a"));
    for (let i = 0; i < 6; i++) piezas.push(pinta(new CylinderGeometry(0.37, 0.37, 0.4, 9).translate(x, 1 + i * 0.95, 0), FIESTA[i % 5]));
    piezas.push(pinta(new IcosahedronGeometry(0.55, 1).translate(x, 7.4, 0), "#ffd23f", "#ff8a1f"));
  }
  // Banderines colgados en curva
  for (let i = 0; i < 13; i++) {
    const t = i / 12, x = (t - 0.5) * 11.4, y = 4.95 - Math.sin(t * Math.PI) * 0.75;
    piezas.push(pinta(new ConeGeometry(0.34, 0.75, 3).scale(1, 1, 0.12).rotateX(Math.PI).translate(x, y - 0.35, 0.1), FIESTA[i % 5]));
    if (i) { const s = (i - 1) / 12; piezas.push(pinta(palo([(s - 0.5) * 11.4, 4.95 - Math.sin(s * Math.PI) * 0.75, 0.1], [x, y, 0.1], 0.03, 0.03, 4), "#fff7e0")); }
  }
  // Línea de llegada a cuadros
  for (let i = 0; i < 24; i++) piezas.push(pinta(new BoxGeometry(0.95, 0.04, 0.7).translate(-5.2 + (i % 12) * 0.95, 0.05, i < 12 ? 0 : 0.7), (i + Math.floor(i / 12)) % 2 ? "#ffffff" : "#2d2838"));
  grupo.add(figura(juntar(piezas)));

  const cartel = lienzo(1024, 176, (l) => {
    redondeado(l, 4, 4, 1016, 168, 44); l.fillStyle = "#ffd23f"; l.fill();
    redondeado(l, 20, 20, 984, 136, 32); l.fillStyle = "#0a7a58"; l.fill();
    l.fillStyle = "#fff"; l.font = "600 100px Fredoka, Arial"; l.textAlign = "center"; l.textBaseline = "middle"; l.fillText(texto, 512, 94);
  });
  const tabla = new Mesh(new PlaneGeometry(12.4, 2.13), new MeshBasicMaterial({ map: cartel, fog: false, side: DoubleSide, alphaTest: 0.5 }));
  tabla.position.y = 6.1;
  grupo.add(tabla);
  return grupo;
}

/* ---------- gotas, polvo y chispas ---------- */
export function crearChispas(cuantas: number) {
  const malla = new InstancedMesh(new IcosahedronGeometry(1, 0), new MeshBasicMaterial(), cuantas);
  malla.frustumCulled = false;
  const lista = Array.from({ length: cuantas }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, vida: 0, dura: 1, t: 0 }));
  const m = new Matrix4(), lugar = new Vector3(), giro = new Quaternion(), talla = new Vector3(), color = new Color();
  for (let i = 0; i < cuantas; i++) { malla.setMatrixAt(i, m.makeScale(0, 0, 0)); malla.setColorAt(i, color.set("#ffffff")); }
  let turno = 0;
  return {
    malla,
    soltar(n: number, [x, y, z]: [number, number, number], colores: string[], fuerza: number, tamano: number) {
      for (let i = 0; i < n; i++) {
        const k = turno++ % cuantas, a = Math.random() * Math.PI * 2, v = fuerza * (0.5 + Math.random() * 0.6);
        Object.assign(lista[k], { x, y, z, vx: Math.cos(a) * v, vz: Math.sin(a) * v * 0.6, vy: v * (0.7 + Math.random() * 0.7), vida: 0, dura: 0.4 + Math.random() * 0.35, t: tamano * (0.6 + Math.random() * 0.8) });
        malla.setColorAt(k, color.set(colores[i % colores.length]));
      }
      malla.instanceColor!.needsUpdate = true;
    },
    mover(dt: number, avance: number) {
      let vivas = false;
      lista.forEach((p, i) => {
        if (p.vida >= p.dura) return;
        vivas = true;
        p.vida += dt;
        p.vy -= 13 * dt;
        p.x += p.vx * dt; p.y = Math.max(0.05, p.y + p.vy * dt); p.z += p.vz * dt + avance;
        malla.setMatrixAt(i, m.compose(lugar.set(p.x, p.y, p.z), giro, talla.setScalar(p.t * Math.max(0, 1 - p.vida / p.dura))));
      });
      malla.visible = vivas;
      if (vivas) malla.instanceMatrix.needsUpdate = true;
    },
  };
}

/* Se llama al salir del juego: libera la memoria de la tarjeta de video. */
export function olvidarComunes() {
  texturas.forEach((t) => t.dispose());
  texturas.clear();
  troncos.forEach((t) => t.dispose());
  troncos.clear();
  if (c) {
    const { sombra: s, ...resto } = c;
    s.geometry.dispose(); (s.material as MeshBasicMaterial).map?.dispose(); (s.material as MeshBasicMaterial).dispose();
    Object.values(resto).forEach((x) => x.dispose());
  }
  c = null;
}
