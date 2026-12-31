/* El cielo, el río, la vía y la selva del Guaviare. */
import {
  BoxGeometry, BufferAttribute, BufferGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, Euler, Group, IcosahedronGeometry, InstancedMesh,
  Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, OctahedronGeometry, PlaneGeometry, Quaternion, RepeatWrapping, SphereGeometry, Vector3,
} from "three";
import { animalesDeOrilla } from "./personajes";
import { caricatura, facetar, figura, juntar, lienzo, miembro, palo, pinta, pintado } from "./piezas";

export const ORILLA = 5.6;
export const LARGO_TRAMO = 70;
export const NEBLINA = "#ffd3a6";

/* ---------- cielo ---------- */
export const texturaCielo = () => lienzo(16, 512, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, "#2f3fd6"); g.addColorStop(0.1, "#6a63ee"); g.addColorStop(0.19, "#e98ad0"); g.addColorStop(0.27, "#ffac8c"); g.addColorStop(0.33, NEBLINA); g.addColorStop(1, NEBLINA);
  c.fillStyle = g;
  c.fillRect(0, 0, 16, 512);
});

const sinNeblina = () => new MeshBasicMaterial({ vertexColors: true, fog: false });

/* Los tepuyes de la serranía de La Lindosa: paredes de piedra en capas y monte encima. */
export function crearCerros() {
  const grupo = new Group();
  const datos: [number, number, number, number, string, string, string][] = [
    [-66, 25, 23, -160, "#8f7ae0", "#d99ad0", "#7f86d8"], [44, 27, 25, -160, "#8f7ae0", "#d99ad0", "#7f86d8"], [-14, 17, 13, -162, "#a78ae6", "#eaa9cf", "#8f95e0"],
    [-34, 17, 17, -148, "#6a50c4", "#c077b8", "#3f8f86"], [27, 15, 13, -146, "#6a50c4", "#c077b8", "#3f8f86"], [76, 22, 21, -148, "#5f48b8", "#b56fb2", "#378378"], [-92, 24, 19, -148, "#5f48b8", "#b56fb2", "#378378"],
  ];
  const piezas = datos.flatMap(([x, ancho, alto, z, sombra, luz, monte], n) => {
    const roca = new CylinderGeometry(ancho * 0.72, ancho * 1.05, alto + 45, 12, 5, true), p = roca.attributes.position;
    for (let i = 0; i < p.count; i++) {
      // Cada capa entra o sale un poco, como la piedra gastada.
      const a = Math.round(((Math.atan2(p.getZ(i), p.getX(i)) + Math.PI) / (Math.PI * 2)) * 12) % 12, piso = Math.round(p.getY(i) / 3);
      const k = 1 + Math.sin(a * 2.3 + n) * 0.09 + Math.sin(piso * 2.1 + n) * 0.045;
      p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k * 0.5);
    }
    const tapa = new SphereGeometry(ancho * 0.76, 12, 3, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.13, 0.5);
    // Bajan mucho más allá del suelo, para que en las bajadas no se vea el vacío.
    return [pinta(roca.translate(x, alto / 2 - 23, z), luz, sombra), pinta(tapa.translate(x, alto - 0.8, z), monte)];
  });
  grupo.add(new Mesh(juntar(piezas), sinNeblina()));

  const halo = lienzo(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 14, 64, 64, 64);
    g.addColorStop(0, "#fffbe0"); g.addColorStop(0.37, "#fff3b8"); g.addColorStop(0.4, "rgba(255,232,150,.5)"); g.addColorStop(1, "rgba(255,190,140,0)");
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  });
  const sol = new Mesh(new PlaneGeometry(48, 48), new MeshBasicMaterial({ map: halo, transparent: true, fog: false, depthWrite: false }));
  sol.position.set(11, 21, -130);
  grupo.add(sol);
  return grupo;
}

export function crearNubes() {
  const lugares: [number, number, number][] = [[-70, 27, 1.2], [-34, 34, 0.9], [16, 32, 1.1], [52, 27, 1.3], [92, 35, 1], [-108, 34, 1.1]];
  const piezas = lugares.flatMap(([x, y, s], n) => [[-6, 0, 3.4], [-2, 1.4, 4.4], [3, 0.6, 3.9], [7.5, -0.3, 2.7]].map(([dx, dy, r], i) => pinta(new SphereGeometry(r * s, 8, 5).scale(1.25, 0.62, 0.5).translate(x + dx * s, y + dy * s, -140 - (n % 2) * 4 - i * 0.2), "#fffaf2", "#ffb9b0")));
  return new Mesh(juntar(piezas), sinNeblina());
}

/* ---------- suelo ---------- */
const VECES = 9; // veces que se repite el dibujo a lo largo
function suelo(pintar: (c: CanvasRenderingContext2D) => void) {
  const textura = lienzo(512, 512, pintar);
  textura.wrapT = RepeatWrapping;
  textura.repeat.set(1, VECES);
  textura.anisotropy = 4;
  const malla = new Mesh(new PlaneGeometry(ORILLA * 2 + 1, 170), new MeshLambertMaterial({ map: textura }));
  malla.position.z = -65;
  malla.rotation.x = -Math.PI / 2;
  return { malla, avanzar: (distancia: number) => { textura.offset.y = (distancia * VECES) / 170 % 1; } };
}
// Lo que se dibuja cerca del borde se repite corrido, para que no se note la unión.
const repetido = (y: number, dibujar: (y: number) => void) => [-512, 0, 512].forEach((d) => dibujar(y + d));

/* Orilla ondulada que calza al repetirse. */
function franja(c: CanvasRenderingContext2D, color: string, ancho: number, onda: number, fase: number) {
  c.fillStyle = color;
  for (const lado of [0, 1]) {
    const x = (v: number) => (lado ? 512 - v : v);
    c.beginPath();
    c.moveTo(x(0), 0);
    for (let y = 0; y <= 512; y += 8) c.lineTo(x(ancho + Math.sin((y / 512) * Math.PI * 8 + fase + lado * 2) * onda + Math.sin((y / 512) * Math.PI * 18 + fase) * onda * 0.45), y);
    c.lineTo(x(0), 512);
    c.fill();
  }
}

export const crearAgua = () => suelo((c) => {
  const g = c.createLinearGradient(0, 0, 512, 0);
  g.addColorStop(0, "#5fe0cf"); g.addColorStop(0.16, "#22bfc6"); g.addColorStop(0.5, "#0f8fc0"); g.addColorStop(0.84, "#22bfc6"); g.addColorStop(1, "#5fe0cf");
  c.fillStyle = g;
  c.fillRect(0, 0, 512, 512);
  franja(c, "rgba(190,255,240,.45)", 46, 9, 1);
  franja(c, "#f4fffb", 31, 7, 0);
  c.lineCap = "round";
  for (let i = 0; i < 40; i++) {
    const x = 62 + (i * 151) % 390, y = (i * 211) % 512, largo = 22 + (i * 13) % 34;
    c.strokeStyle = i % 4 === 0 ? "rgba(255,255,255,.75)" : i % 2 ? "rgba(140,240,240,.55)" : "rgba(8,84,150,.32)";
    c.lineWidth = 4 + (i % 3) * 2;
    repetido(y, (v) => { c.beginPath(); c.moveTo(x, v); c.bezierCurveTo(x + 9, v + largo * 0.3, x - 7, v + largo * 0.7, x + 3, v + largo); c.stroke(); });
  }
});

/* Vía destapada de tierra roja, con las huellas de las llantas y pasto en los bordes. */
export const crearVia = () => suelo((c) => {
  c.fillStyle = "#d9793f";
  c.fillRect(0, 0, 512, 512);
  // Manchas suaves: nada que se confunda con las piedras que sí hay que esquivar.
  for (let i = 0; i < 26; i++) {
    const x = (i * 197) % 512, y = (i * 311) % 512;
    c.fillStyle = i % 2 ? "rgba(255,190,120,.11)" : "rgba(150,62,28,.1)";
    repetido(y, (v) => { c.beginPath(); c.ellipse(x, v, 22 + (i % 5) * 7, 38 + (i % 4) * 14, 0, 0, 7); c.fill(); });
  }
  for (const x of [122, 256, 390]) for (const d of [-22, 22]) {
    c.fillStyle = "rgba(140,60,26,.2)"; c.fillRect(x + d - 7, 0, 14, 512);
    c.fillStyle = "rgba(120,46,18,.1)"; for (let y = 0; y < 512; y += 16) c.fillRect(x + d - 7, y, 14, 7);
  }
  franja(c, "#b85c2c", 54, 8, 2);
  franja(c, "#7fce4e", 36, 9, 0);
  c.fillStyle = "#4fae46";
  for (let i = 0; i < 64; i++) {
    const lado = i % 2, x = 14 + (i * 7) % 26, y = i * 8;
    c.beginPath(); c.moveTo(lado ? 512 - x : x, y); c.lineTo(lado ? 512 - x - 15 : x + 15, y - 5); c.lineTo(lado ? 512 - x : x, y + 7); c.fill();
  }
});

/* Una franja que sube desde el agua (con playa) o desde la vía (con pasto) hacia la selva. */
export function crearOrillas(enVia: boolean) {
  const perfil: [number, number, string][] = [
    [ORILLA - 0.4, -0.3, enVia ? "#7fce4e" : "#e8bd74"], [ORILLA + 0.5, 0.2, enVia ? "#86d653" : "#ffe3a3"], [ORILLA + 1.3, 0.42, enVia ? "#74cb50" : "#ffdc92"],
    [ORILLA + 1.7, 0.55, "#7bd152"], [ORILLA + 7, 1, "#35a552"], [ORILLA + 16, 1.6, "#1f8a50"], [60, 3, "#1a7a4c"],
  ];
  const grupo = new Group();
  const material = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide });
  for (const lado of [-1, 1]) {
    const puntos: number[] = [], colores: number[] = [], caras: number[] = [];
    perfil.forEach(([x, y, color], i) => {
      const { r, g, b } = new Color(color);
      for (const z of [20, -150]) { puntos.push(x * lado, y, z); colores.push(r, g, b); }
      if (i) { const a = i * 2; caras.push(...(lado > 0 ? [a - 2, a, a - 1, a, a + 1, a - 1] : [a - 2, a - 1, a, a, a - 1, a + 1])); }
    });
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(puntos), 3));
    g.setAttribute("color", new BufferAttribute(new Float32Array(colores), 3));
    g.setIndex(caras);
    g.computeVertexNormals();
    grupo.add(new Mesh(g, material));
  }
  return grupo;
}

/* ---------- selva ---------- */
/* Pinturas en la roca: dibujos propios inspirados en el arte rupestre de La Lindosa. */
const PINTURAS = [
  "M12 34c2-6 8-8 16-8h12l6-8 8 3 3 5-8 3-3 8c-2 4-6 5-10 5H22c-6 0-10-3-10-8ZM17 38l-2 18h3l3-16ZM43 38l3 18h3l-3-19ZM48 17l-5-11 7 9 3-10-1 12Z",
  "M20 34c0-4 4-6 12-6s14 3 14 10c0 12-5 20-14 20S20 48 20 34ZM21 32 15 13h5l6 17ZM29 29V6h5v23ZM36 30l4-21h5l-4 22ZM43 34l7-16 5 2-8 17ZM24 46 7 34l3-4 14 9Z",
  "M32 5a6 6 0 1 1 0 13 6 6 0 0 1 0-13ZM24 21h16l-2 20H26ZM26 25 10 18 8 6h5l2 9 12 5ZM38 25l16-7 2-12h-5l-2 9-12 5ZM27 40l-7 10 2 10h4l-1-9 6-10ZM37 40l7 10-2 10h-4l1-9-6-10Z",
  "M6 32c8-13 26-16 38-3l13-10c-2 9-2 17 0 26L44 35C32 48 14 45 6 32Z",
];
const texturaRoca = () => lienzo(512, 320, (c) => {
  const g = c.createLinearGradient(0, 0, 60, 320);
  g.addColorStop(0, "#ffe2ab"); g.addColorStop(0.55, "#f0b26c"); g.addColorStop(1, "#c9783f");
  c.fillStyle = g;
  c.fillRect(0, 0, 512, 320);
  for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? "rgba(150,70,30,.16)" : "rgba(255,240,200,.25)"; c.fillRect(0, (i * 43) % 320, 512, 6 + (i % 3) * 6); }
  c.fillStyle = "#a8280f";
  [[14, 20, 2.3, 0], [165, 28, 1.9, 2], [292, 14, 2.4, 1], [410, 96, 1.5, 3], [40, 190, 1.7, 3], [170, 172, 2.1, 0], [330, 186, 1.8, 2]].forEach(([x, y, s, p]) => {
    c.save(); c.translate(x, y); c.scale(s, s); c.fill(new Path2D(PINTURAS[p])); c.restore();
  });
  for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(470, 200 + i * 12, 4, 0, 7); c.fill(); }
});

type Lugar = [number, number, number, number];

/* Muchas plantas iguales en una sola pasada; el tono cambia un poco el color de cada una. */
function sembrar(g: BufferGeometry, lugares: Lugar[], tonos: string[]) {
  const malla = new InstancedMesh(g, pintado, lugares.length);
  const m = new Matrix4(), giro = new Quaternion(), color = new Color();
  lugares.forEach(([x, y, z, s], i) => {
    malla.setMatrixAt(i, m.compose(new Vector3(x, y, z), giro.setFromEuler(new Euler(0, i * 1.7, 0)), new Vector3(s, s * (0.9 + (i % 3) * 0.12), s)));
    malla.setColorAt(i, color.set(tonos[i % tonos.length]));
  });
  malla.computeBoundingSphere();
  return malla;
}

const bulto = (r: number, x: number, y: number, z: number, detalle = 1, alto = 1) => new IcosahedronGeometry(r, detalle).scale(1, alto, 1).translate(x, y, z);
const TRONCO = "#8f5a36", RAIZ = "#5c3620";

/* Solo la bola grande lleva más caras; las del lado son sencillas. */
const arbolRedondo = () => juntar([
  pinta(new CylinderGeometry(0.22, 0.5, 4, 6, 1, true).translate(0, 2, 0), TRONCO, RAIZ), pinta(palo([0, 2.6, 0], [1.3, 4, 0.5], 0.16, 0.08, 5), TRONCO),
  pinta(facetar(juntar([bulto(2.2, 0, 5.4, 0), bulto(1.7, 1.6, 4.3, 0.5, 0), bulto(1.6, -1.5, 4.5, -0.3, 0)])), "#8be35c", "#16804a"),
]);
/* Ceiba: alta, con raíces como aletas y la copa en pisos. */
const ceiba = () => juntar([
  pinta(new CylinderGeometry(0.3, 0.55, 6.4, 6, 1, true).translate(0, 3.2, 0), "#b98f6c", "#7a5238"),
  ...[0, 1, 2, 3].map((i) => pinta(new ConeGeometry(0.55, 2.2, 3, 1, true).scale(1, 1, 0.3).translate(0.55, 1, 0).rotateY((i * Math.PI) / 2), "#a57c5a", "#6b4530")),
  pinta(facetar(juntar([bulto(3, 0, 7, 0, 1, 0.42), bulto(2, 0.5, 8.1, 0.2, 0, 0.5), bulto(1.6, -2, 6.1, 0.8, 0, 0.45)])), "#5fd06a", "#0f6a52"),
]);
/* Guayacán: el tono de cada árbol lo vuelve amarillo o rosado. */
const florido = () => juntar([
  pinta(new CylinderGeometry(0.17, 0.4, 3.6, 5, 1, true).translate(0, 1.8, 0), "#8a6a58", "#54382c"), pinta(palo([0, 2.2, 0], [-1.1, 3.6, 0.3], 0.13, 0.07, 5), "#8a6a58"),
  pinta(facetar(juntar([bulto(1.8, 0.2, 4.7, 0), bulto(1.4, -1.4, 4, 0.3, 0), bulto(1.3, 1.4, 3.9, -0.3, 0)])), "#ffffff", "#b98a8a"),
]);

/* Una hoja larga que se arquea con su peso. */
function hojaLarga(largo: number, ancho: number, caida: number) {
  const g = new ConeGeometry(ancho, largo, 3, 2, true).scale(1, 1, 0.22).translate(0, largo / 2, 0).rotateZ(-Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + p.getX(i) * 0.35 - p.getX(i) ** 2 * caida);
  g.computeVertexNormals();
  return g;
}
const palma = () => juntar([
  pinta(new CylinderGeometry(0.14, 0.26, 5.4, 5, 1, true).translate(0, 2.7, 0), "#d3a36c", "#8f6238"),
  ...[1.2, 2.6, 4].map((y) => pinta(new CylinderGeometry(0.25, 0.22, 0.12, 5, 1, true).translate(0, y, 0), "#7d5430")),
  ...Array.from({ length: 8 }, (_, i) => pinta(hojaLarga(2.9 - (i % 2) * 0.5, 0.42, 0.22).rotateY((i * Math.PI) / 4).translate(0, 5.3 + (i % 2) * 0.22, 0), i % 2 ? "#a4ea5a" : "#5fce55", "#1f8f52")),
  ...[0, 1, 2].map((i) => pinta(new OctahedronGeometry(0.23).translate(Math.cos(i * 2.1) * 0.28, 5.02, Math.sin(i * 2.1) * 0.28), "#ff8a2b")),
]);
const mata = () => pinta(facetar(juntar([bulto(1.05, 0, 0.35, 0, 0, 0.8), bulto(0.75, 0.85, 0.2, 0.2, 0, 0.8), bulto(0.65, -0.75, 0.2, 0.3, 0, 0.85)])), "#8fe05a", "#1d8a4b");
/* Platanillo: hojas anchas y flor roja con puntas amarillas. */
const platanillo = () => juntar([
  ...[0, 1, 2, 3, 4].map((i) => pinta(new SphereGeometry(1, 4, 3).scale(0.32, 0.95, 0.08).translate(0, 0.95, 0).rotateX(0.35 + (i % 2) * 0.25).rotateY(i * 1.26), "#6fdb5a", "#188a4c")),
  ...[0, 1, 2, 3].map((i) => pinta(new ConeGeometry(0.13, 0.5, 3, 1, true).rotateZ((i % 2 ? 1 : -1) * 1.15).translate((i % 2 ? -1 : 1) * 0.2, 1.35 + i * 0.22, 0.12), i === 3 ? "#ffd23f" : "#ff3b3b")),
]);
/* La flor del Guaviare: motas blancas y rosadas sobre un tallo fino. */
const florGuaviare = () => juntar([
  ...[0, 1, 2, 3, 4].map((i) => pinta(new ConeGeometry(0.06, 0.8, 3, 1, true).translate(0, 0.35, 0).rotateX(0.55).rotateY(i * 1.25), "#7ed957", "#2f9a4c")),
  ...([[0, 1, 0, 0.2], [0.34, 0.78, 0.1, 0.16], [-0.3, 0.84, 0.16, 0.17]] as const).flatMap(([x, y, z, r]) => [pinta(palo([x * 0.3, 0, z * 0.3], [x, y, z], 0.022, 0.022, 3), "#4fae46"), pinta(facetar(bulto(r * 1.1, x, y, z, 0)), "#ffffff", "#ff6fa8")]),
]);

function maloca() {
  const paredes = new CylinderGeometry(2.3, 2.3, 1.7, 14).translate(0, 0.85, 0);
  return [
    pinta(paredes, "#eab676", "#b9783f"), pinta(new CylinderGeometry(2.33, 2.33, 0.2, 14).translate(0, 1.05, 0), "#c23a1e"),
    // Techo de palma en tres capas
    ...[[3.3, 1.5, 2.2], [2.5, 1.5, 3.1], [1.5, 1.6, 4.1]].map(([r, h, y]) => pinta(facetar(new ConeGeometry(r, h, 12).translate(0, y, 0)), "#e8b45c", "#9a6530")),
    pinta(new BoxGeometry(1, 1.3, 0.2).translate(0, 0.65, 2.25), "#4a2814"), ...[-0.6, 0.6].map((x) => pinta(palo([x, 0, 2.4], [x, 1.45, 2.4], 0.08), "#7a4a2c")),
    ...[-1, 1].map((l) => pinta(new BoxGeometry(0.5, 0.45, 0.1).rotateY(l * 0.62).translate(l * 1.38, 0.98, 1.9), "#ffe08a")),
  ];
}

/* Un pedazo de selva de 70 m, que se repite para que el camino no termine nunca. Va en dos mitades: así no se dibuja la que ya quedó atrás. */
export function crearTramo(ligero: boolean) {
  const tramo = new Group();
  const mitades = [new Group(), new Group()];
  tramo.add(...mitades);
  // Ruido fijo: la selva se ve igual siempre y no depende de la suerte.
  const r = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
  const redondos: Lugar[] = [], ceibas: Lugar[] = [], floridos: Lugar[] = [], palmas: Lugar[] = [], matas: Lugar[] = [], platanillos: Lugar[] = [], flores: Lugar[] = [], piedras: Lugar[] = [];
  for (const lado of [-1, 1]) {
    const base = lado > 0 ? 500 : 0;
    for (let i = 0; i < 20; i += ligero ? 2 : 1) {
      const especie = i % 10 === 4 || i % 10 === 7 ? ceibas : i % 10 === 2 || i % 10 === 9 ? floridos : redondos;
      const lejos = especie === ceibas ? 9 : especie === floridos ? 4 : 5;
      especie.push([lado * (ORILLA + lejos + r(base + i) * (especie === floridos ? 5 : 15)), 0.6, -i * 3.5 - r(base + i + 40) * 3, 0.9 + r(base + i + 80) * 0.6]);
    }
    for (let i = 0; i < 6; i++) palmas.push([lado * (ORILLA + 2.8 + r(base + i + 120) * 2.2), 0.4, -i * 11.6 - r(base + i + 160) * 7, 0.85 + r(base + i + 200) * 0.45]);
    for (let i = 0; i < 18; i += ligero ? 3 : 1) matas.push([lado * (ORILLA + 2.4 + r(base + i + 240) * 5), 0.55, -i * 3.9 - r(base + i + 280) * 3, 0.5 + r(base + i + 320) * 0.7]);
    for (let i = 0; i < 9; i += ligero ? 2 : 1) platanillos.push([lado * (ORILLA + 2.2 + r(base + i + 360) * 2.4), 0.5, -i * 7.8 - r(base + i + 380) * 5, 0.75 + r(base + i + 400) * 0.4]);
    for (let i = 0; i < 18; i += ligero ? 2 : 1.5) flores.push([lado * (ORILLA + 1.5 + r(base + i + 420) * 1.6), 0.45, -i * 3.9 - r(base + i + 440) * 3, 0.75 + r(base + i + 460) * 0.45]);
    for (let i = 0; i < 10; i += ligero ? 2 : 1) piedras.push([lado * (ORILLA + 0.75 + r(base + i + 480) * 0.9), 0.22, -i * 7 - r(base + i + 490) * 5, 0.28 + r(base + i + 495) * 0.42]);
  }
  const plantas: [BufferGeometry, Lugar[], string[]][] = [
    [arbolRedondo(), redondos, ["#ffffff", "#c9f0d8", "#fff2b8", "#a9dcc8"]], [ceiba(), ceibas, ["#ffffff", "#d6f5c8"]],
    [florido(), floridos, ["#ffc928", "#ff86b8", "#ffb52e", "#d98cff"]], [palma(), palmas, ["#ffffff", "#e4f7c0"]],
    [mata(), matas, ["#ffffff", "#c4f0d0", "#ffe9a0"]], [platanillo(), platanillos, ["#ffffff"]], [florGuaviare(), flores, ["#ffffff", "#ffe6f2"]],
    [pinta(facetar(bulto(1.1, 0, 0, 0, 0, 0.7)), "#d3cbd6", "#8d8298"), piedras, ["#ffffff", "#e8d8c8"]],
  ];
  mitades.forEach((mitad, k) => plantas.forEach(([g, lugares, tonos]) => {
    const suyos = lugares.filter(([, , z]) => (z < -LARGO_TRAMO / 2) === (k === 1));
    if (suyos.length) mitad.add(sembrar(g, suyos, tonos));
  }));

  // Mural en la roca, con el borde irregular y monte encima.
  const pared = new BoxGeometry(11.5, 7, 3, 8, 5, 1), p = pared.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    p.setXYZ(i, x * (1 + Math.sin(y * 2.1) * 0.035), y + (y > 3 ? Math.sin(x * 0.9) * 0.45 : 0), p.getZ(i) + Math.sin(x * 1.7 + y * 1.3) * 0.22);
  }
  const mural = new Mesh(facetarConDibujo(pared), caricatura({ map: texturaRoca() }));
  mural.position.set(-ORILLA - 7.6, 3.6, -33);
  mural.rotation.y = 0.55;
  mitades[0].add(mural);

  const techo = [-4.6, -2.2, 0.4, 2.8, 4.9].map((x, i) => pinta(facetar(bulto(1.1 + (i % 2) * 0.35, x, 7.1 + Math.sin(x * 0.9) * 0.3, 0, 1, 0.6)), "#8fe05a", "#1d8a4b").rotateY(0.55).translate(-ORILLA - 7.6, 0, -33));
  const casa = juntar(maloca()).rotateY(-0.55).translate(ORILLA + 5.2, 0.7, -58);
  const cerca = [0, 1, 2, 3].map((i) => pinta(palo([ORILLA + 2.3, 0.4, -50 - i * 1.5], [ORILLA + 2.3, 1.5, -50 - i * 1.5], 0.08), "#a8743f"));
  cerca.push(pinta(miembro([ORILLA + 2.3, 1.15, -49.6], [ORILLA + 2.3, 1.15, -55], 0.05), "#c98a4a"));
  const { cerca: primeros, lejos: segundos } = animalesDeOrilla(ORILLA);
  mitades[0].add(figura(juntar([...techo, ...primeros])));
  mitades[1].add(figura(juntar([casa, ...cerca, ...segundos])));
  return tramo;
}

/* Como facetar, pero conserva el dibujo. */
function facetarConDibujo(g: BufferGeometry) {
  const q = g.toNonIndexed();
  q.computeVertexNormals();
  return q;
}
