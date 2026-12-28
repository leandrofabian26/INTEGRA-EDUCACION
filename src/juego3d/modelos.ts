/*
  Piezas del río y de la vía en 3D, hechas con figuras simples para que funcione en equipos
  lentos: sin sombras, sin archivos que descargar y con pocas caras.
*/
import {
  BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CapsuleGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, Group,
  IcosahedronGeometry, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, Quaternion, RepeatWrapping,
  SphereGeometry, SRGBColorSpace, TorusGeometry, Vector3, Euler,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Letrero } from "@/content/rio";

export const ANCHO_CAMINO = 3.2;
export const ORILLA = 5.6;
export const LARGO_TRAMO = 70;

const mate = (color: string, extra = {}) => new MeshLambertMaterial({ color, flatShading: true, ...extra });
const pieza = (g: BufferGeometry, m: MeshLambertMaterial | MeshBasicMaterial, x = 0, y = 0, z = 0) => {
  const malla = new Mesh(g, m);
  malla.position.set(x, y, z);
  return malla;
};

function lienzo(ancho: number, alto: number, pintar: (c: CanvasRenderingContext2D) => void) {
  const el = document.createElement("canvas");
  el.width = ancho;
  el.height = alto;
  pintar(el.getContext("2d")!);
  const t = new CanvasTexture(el);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/* ---------- cielo y agua ---------- */
export const texturaCielo = () => lienzo(16, 512, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, "#4a35d8"); g.addColorStop(0.13, "#6f7cf2"); g.addColorStop(0.23, "#ffa98a"); g.addColorStop(0.31, "#ffd9a0"); g.addColorStop(1, "#ffd9a0");
  c.fillStyle = g;
  c.fillRect(0, 0, 16, 512);
});

export function crearAgua() {
  const textura = lienzo(256, 512, (c) => {
    c.fillStyle = "#17a3b8";
    c.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 46; i++) {
      const x = (i * 97) % 256, y = (i * 211) % 512, largo = 26 + (i * 13) % 50;
      c.strokeStyle = i % 3 ? "rgba(120,235,235,.55)" : "rgba(8,96,140,.4)";
      c.lineWidth = 3 + (i % 4) * 1.5;
      c.lineCap = "round";
      // Se pinta también corrido un lienzo, para que no se note la unión.
      for (const dy of [-512, 0, 512]) { c.beginPath(); c.moveTo(x, y + dy); c.quadraticCurveTo(x + 8, y + dy + largo / 2, x, y + dy + largo); c.stroke(); }
    }
  });
  textura.wrapS = textura.wrapT = RepeatWrapping;
  textura.repeat.set(3, 12);
  const malla = pieza(new PlaneGeometry(ORILLA * 2 + 1, 170), new MeshLambertMaterial({ map: textura }), 0, 0, -65);
  malla.rotation.x = -Math.PI / 2;
  return { malla, avanzar: (distancia: number) => { textura.offset.y = (distancia * 12) / 170 % 1; } };
}

/* Vía destapada de tierra roja, con las huellas de las llantas y piedras sueltas. */
export function crearVia() {
  const textura = lienzo(256, 512, (c) => {
    c.fillStyle = "#c9743c";
    c.fillRect(0, 0, 256, 512);
    for (const x of [42, 100, 156, 214]) { c.fillStyle = "rgba(120,55,20,.28)"; c.fillRect(x - 9, 0, 18, 512); }
    for (let i = 0; i < 90; i++) {
      const x = (i * 97) % 256, y = (i * 211) % 512, t = 2 + (i % 5);
      c.fillStyle = i % 3 ? "rgba(255,214,160,.6)" : "rgba(95,45,20,.5)";
      for (const dy of [-512, 0, 512]) { c.beginPath(); c.ellipse(x, y + dy, t * 0.8, t * 2, 0, 0, 7); c.fill(); }
    }
  });
  textura.wrapS = textura.wrapT = RepeatWrapping;
  textura.repeat.set(1, 12);
  const malla = pieza(new PlaneGeometry(ORILLA * 2 + 1, 170), new MeshLambertMaterial({ map: textura }), 0, 0, -65);
  malla.rotation.x = -Math.PI / 2;
  return { malla, avanzar: (distancia: number) => { textura.offset.y = (distancia * 12) / 170 % 1; } };
}

/* Una franja que sube desde el agua (con playa) o desde la vía (con pasto) hacia la selva. */
export function crearOrillas(enVia: boolean) {
  const perfil: [number, number, string][] = [[ORILLA - 0.4, -0.3, enVia ? "#a85a2c" : "#e9c27c"], [ORILLA + 0.9, 0.3, enVia ? "#86c552" : "#f3d797"], [ORILLA + 1.8, 0.5, "#5fbf4f"], [ORILLA + 7, 1, "#2f9447"], [60, 3, "#1f7a3f"]];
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

/* Cerros planos al fondo, como los de la serranía de La Lindosa. */
export function crearCerros() {
  const grupo = new Group();
  const datos: [number, number, number, string][] = [[-58, 26, 17, "#8a6bd0"], [-30, 20, 11, "#7a5cc8"], [34, 24, 14, "#8a6bd0"], [64, 30, 20, "#7a5cc8"], [4, 34, 7, "#9b7fdb"]];
  for (const [x, ancho, alto, color] of datos) {
    // Bajan mucho más allá del suelo, para que en las bajadas no se vea el vacío.
    const cerro = pieza(new CylinderGeometry(ancho * 0.42, ancho * 1.3, alto + 45, 7), new MeshLambertMaterial({ color, flatShading: true, fog: false }), x, alto / 2 - 23, -150);
    cerro.rotation.y = x;
    grupo.add(cerro);
  }
  const sol = pieza(new SphereGeometry(8, 20, 12), new MeshBasicMaterial({ color: "#fff0b0", fog: false }), 14, 17, -138);
  grupo.add(sol);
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
  g.addColorStop(0, "#f6d9a2"); g.addColorStop(1, "#d99a5b");
  c.fillStyle = g;
  c.fillRect(0, 0, 512, 320);
  c.fillStyle = "rgba(140,70,20,.14)";
  for (let i = 0; i < 9; i++) c.fillRect(0, (i * 43) % 320, 512, 5 + (i % 3) * 5);
  c.fillStyle = "#a02c12";
  [[14, 20, 2.3, 0], [165, 28, 1.9, 2], [292, 14, 2.4, 1], [410, 96, 1.5, 3], [40, 190, 1.7, 3], [170, 172, 2.1, 0], [330, 186, 1.8, 2]].forEach(([x, y, s, p]) => {
    c.save(); c.translate(x, y); c.scale(s, s); c.fill(new Path2D(PINTURAS[p])); c.restore();
  });
  for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(470, 200 + i * 12, 4, 0, 7); c.fill(); }
});

function sembrar(g: BufferGeometry, material: MeshLambertMaterial, lugares: [number, number, number, number][], colores: string[]) {
  const malla = new InstancedMesh(g, material, lugares.length);
  const m = new Matrix4(), giro = new Quaternion(), color = new Color();
  lugares.forEach(([x, y, z, s], i) => {
    malla.setMatrixAt(i, m.compose(new Vector3(x, y, z), giro.setFromEuler(new Euler(0, i * 1.7, 0)), new Vector3(s, s, s)));
    malla.setColorAt(i, color.set(colores[i % colores.length]));
  });
  malla.computeBoundingSphere();
  return malla;
}

/* Une varias figuras en una sola: el equipo las dibuja de una pasada. */
const juntar = (piezas: BufferGeometry[]) => mergeGeometries(piezas.map((p) => { const q = p.index ? p.toNonIndexed() : p; q.deleteAttribute("uv"); return q; }))!;

/* Un pedazo de selva de 70 m. Se repite para que el río no termine nunca. */
export function crearTramo(ligero: boolean) {
  const tramo = new Group();
  // Ruido fijo: la selva se ve igual siempre y no depende de la suerte.
  const r = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
  const arboles: [number, number, number, number][] = [], palmas: typeof arboles = [], matas: typeof arboles = [];
  for (const lado of [-1, 1]) {
    const base = lado > 0 ? 500 : 0;
    for (let i = 0; i < 20; i += ligero ? 2 : 1) arboles.push([lado * (ORILLA + 5 + r(base + i) * 17), 0.6, -i * 3.5 - r(base + i + 40) * 3, 0.95 + r(base + i + 80) * 0.75]);
    for (let i = 0; i < 7; i++) palmas.push([lado * (ORILLA + 2.8 + r(base + i + 120) * 1.8), 0.4, -i * 10 - r(base + i + 160) * 7, 0.85 + r(base + i + 200) * 0.4]);
    for (let i = 0; i < 18; i += ligero ? 3 : 1) matas.push([lado * (ORILLA + 2 + r(base + i + 240) * 4), 0.55, -i * 3.9 - r(base + i + 280) * 3, 0.5 + r(base + i + 320) * 0.6]);
  }
  const blanco = mate("#ffffff");
  const copa = juntar([new IcosahedronGeometry(2.3, 1).translate(0, 5.2, 0), new IcosahedronGeometry(1.7, 1).translate(1.5, 4.2, 0.6), new IcosahedronGeometry(1.6, 1).translate(-1.5, 4.4, -0.3)]);
  tramo.add(sembrar(new CylinderGeometry(0.25, 0.45, 4, 6).translate(0, 2, 0), blanco, arboles, ["#8a5a34", "#7a4a2c"]));
  tramo.add(sembrar(copa, blanco, arboles, ["#2fa34f", "#1f8a4c", "#57b845", "#178066", "#ff8fb0", "#3aa85a", "#1f8a4c", "#ffc23d"]));

  const hojas = Array.from({ length: 8 }, (_, i) => new ConeGeometry(0.34, 2.7, 4).scale(1, 1, 0.25).translate(0, 1.3, 0).rotateZ(-1.85).rotateY((i * Math.PI) / 4).translate(0, 5.1, 0));
  tramo.add(sembrar(new CylinderGeometry(0.13, 0.22, 5, 5).translate(0, 2.5, 0), blanco, palmas, ["#b98a5a"]));
  tramo.add(sembrar(juntar(hojas), blanco, palmas, ["#4cc255", "#2fae5a"]));
  tramo.add(sembrar(new IcosahedronGeometry(1, 0).scale(1.2, 0.8, 1), blanco, matas, ["#6fce4c", "#35b06a", "#ff6f9c", "#46b84f", "#ffb03a"]));

  const pared = pieza(new BoxGeometry(11, 6.6, 3), new MeshLambertMaterial({ map: texturaRoca() }), -ORILLA - 7.4, 3.4, -33);
  pared.rotation.y = 0.55;
  tramo.add(pared);

  // Maloca
  const maloca = new Group();
  maloca.add(pieza(new CylinderGeometry(1.9, 1.9, 1.5, 10), mate("#d9a066"), 0, 0.75, 0));
  maloca.add(pieza(new ConeGeometry(2.8, 2.7, 10), mate("#b8793a"), 0, 2.8, 0));
  maloca.add(pieza(new BoxGeometry(0.8, 1.1, 0.2), mate("#5a3418"), 0, 0.55, 1.85));
  maloca.position.set(ORILLA + 4.6, 0.7, -58);
  maloca.rotation.y = -0.5;
  tramo.add(maloca);
  return tramo;
}

/* Guacamayas que cruzan el cielo. */
export function crearGuacamayas() {
  const grupo = new Group();
  const alas: Group[] = [];
  const ala = new BoxGeometry(1.1, 0.06, 0.5).translate(0.55, 0, 0);
  [["#e8332e", "#2f6be0"], ["#ffb300", "#1f8fe0"], ["#e8332e", "#ffc400"]].forEach(([cuerpo, punta], i) => {
    const ave = new Group();
    ave.add(pieza(new ConeGeometry(0.2, 1.6, 5).rotateX(Math.PI / 2), mate(cuerpo)));
    for (const lado of [-1, 1]) {
      const giro = new Group();
      const m = new Mesh(ala, mate(punta));
      m.scale.x = lado;
      m.material.side = DoubleSide;
      giro.add(m);
      giro.userData.lado = lado;
      ave.add(giro);
      alas.push(giro);
    }
    ave.position.set(i * 1.9 - 2, i % 2, i * 1.3);
    grupo.add(ave);
  });
  return { grupo, aletear: (t: number) => alas.forEach((a, i) => { a.rotation.z = Math.sin(t * 9 + Math.floor(i / 2)) * 0.6 * a.userData.lado; }) };
}

/* ---------- canoas ---------- */
function casco(color: string, borde: string) {
  const g = new SphereGeometry(1, 14, 7, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i), punta = Math.abs(z) ** 3;
    p.setXYZ(i, p.getX(i) * 0.78, p.getY(i) * 0.6 + punta * 0.42, z * 2.1); // puntas levantadas
  }
  g.computeVertexNormals();
  const canoa = new Group();
  canoa.add(new Mesh(g, mate(color, { side: DoubleSide })));
  canoa.add(pieza(new PlaneGeometry(1.1, 2.9).rotateX(-Math.PI / 2), mate("#6b3f1f"), 0, -0.22, 0));
  const aro = new TorusGeometry(1, 0.06, 5, 28).rotateX(Math.PI / 2);
  const a = aro.attributes.position;
  for (let i = 0; i < a.count; i++) { const z = a.getZ(i); a.setXYZ(i, a.getX(i) * 0.78, a.getY(i) + Math.min(1, Math.abs(z)) ** 3 * 0.42, z * 2.1); }
  canoa.add(new Mesh(aro, mate(borde)));
  canoa.position.y = 0.42;
  return canoa;
}

/* El niño, de espaldas a la cámara, con chaleco. */
function crearCuerpo(piel: MeshLambertMaterial) {
  const chaleco = mate("#ffb300"), cinta = mate("#ffffff"), pelo = mate("#2a1a14"), gorra = mate("#2f49e6");
  const cuerpo = new Group();
  cuerpo.add(pieza(new CapsuleGeometry(0.36, 0.5, 3, 10), chaleco, 0, 0.45, 0));
  cuerpo.add(pieza(new CylinderGeometry(0.385, 0.385, 0.1, 10), cinta, 0, 0.42, 0));
  cuerpo.add(pieza(new SphereGeometry(0.33, 12, 9), piel, 0, 1.28, 0));
  cuerpo.add(pieza(new SphereGeometry(0.355, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), pelo, 0, 1.3, 0.04));
  cuerpo.add(pieza(new SphereGeometry(0.38, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.4), gorra, 0, 1.36, 0));
  cuerpo.add(pieza(new BoxGeometry(0.42, 0.05, 0.36), gorra, 0, 1.46, -0.42));
  cuerpo.add(pieza(new SphereGeometry(0.08, 6, 5), piel, -0.33, 1.24, 0), pieza(new SphereGeometry(0.08, 6, 5), piel, 0.33, 1.24, 0));
  return cuerpo;
}

export function crearNino() {
  const bote = new Group();
  bote.add(casco("#e8562e", "#ffd23f"));
  const piel = mate("#b8784e");
  const cuerpo = crearCuerpo(piel);

  // Remo y brazos giran juntos alrededor del pecho.
  const remada = new Group();
  remada.position.set(0, 0.62, -0.38);
  const vara = pieza(new CylinderGeometry(0.045, 0.045, 2.7, 6).rotateZ(Math.PI / 2), mate("#c98a4a"));
  remada.add(vara);
  for (const lado of [-1, 1]) {
    remada.add(pieza(new BoxGeometry(0.62, 0.05, 0.32), mate("#ffd23f"), lado * 1.55, 0, 0));
    const brazo = pieza(new CapsuleGeometry(0.09, 0.42, 2, 6), piel, lado * 0.45, 0.02, 0.2);
    brazo.rotation.set(1.25, 0, lado * -0.35);
    remada.add(brazo);
  }
  cuerpo.add(remada);
  cuerpo.position.set(0, 0.32, 0.2);
  bote.add(cuerpo);
  return { bote, cuerpo, remada };
}

/* ---------- bicicleta ---------- */
const RUEDA = 0.44;
const vara = (desde: [number, number, number], hasta: [number, number, number], grosor: number, m: MeshLambertMaterial) => {
  const a = new Vector3(...desde), b = new Vector3(...hasta);
  const malla = new Mesh(new CylinderGeometry(grosor, grosor, a.distanceTo(b), 6), m);
  malla.position.copy(a).add(b).multiplyScalar(0.5);
  malla.quaternion.setFromUnitVectors(ARRIBA, b.sub(a).normalize());
  return malla;
};
const ARRIBA = new Vector3(0, 1, 0);

function crearBici(color: string, piernas: MeshLambertMaterial) {
  const grupo = new Group();
  const marco = mate(color), negro = mate("#25232e"), metal = mate("#e6e9f2");
  const ruedas = [-0.72, 0.62].map((z) => {
    const rueda = new Group();
    rueda.add(new Mesh(new TorusGeometry(RUEDA, 0.075, 6, 18).rotateY(Math.PI / 2), negro));
    for (let i = 0; i < 3; i++) rueda.add(pieza(new BoxGeometry(0.03, RUEDA * 1.9, 0.04).rotateX((i * Math.PI) / 3), metal));
    rueda.position.set(0, RUEDA + 0.07, z);
    grupo.add(rueda);
    return rueda;
  });
  grupo.add(vara([0, 0.51, 0.62], [0, 0.98, 0.3], 0.045, marco), vara([0, 0.98, 0.3], [0, 1, -0.5], 0.05, marco), vara([0, 0.42, 0], [0, 1, -0.5], 0.05, marco), vara([0, 0.42, 0], [0, 0.98, 0.3], 0.045, marco), vara([0, 0.51, -0.72], [0, 1.2, -0.5], 0.045, marco));
  grupo.add(vara([-0.5, 1.22, -0.46], [0.5, 1.22, -0.46], 0.04, negro), pieza(new BoxGeometry(0.28, 0.08, 0.36), negro, 0, 1.02, 0.36));
  const pies = [-1, 1].map((lado) => {
    const pierna = new Mesh(new CylinderGeometry(0.11, 0.085, 1, 6), piernas);
    const zapato = pieza(new BoxGeometry(0.16, 0.1, 0.3), mate("#ffffff"));
    grupo.add(pierna, zapato);
    return { lado, pierna, zapato };
  });
  const desde = new Vector3(), hasta = new Vector3();
  return {
    grupo,
    rodar: (metros: number) => ruedas.forEach((x) => { x.rotation.x -= metros / RUEDA; }),
    /* Los pies siguen los pedales. */
    pedalear: (angulo: number) => pies.forEach(({ lado, pierna, zapato }) => {
      const g = angulo + (lado > 0 ? Math.PI : 0);
      desde.set(lado * 0.17, 1.05, 0.22);
      hasta.set(lado * 0.2, 0.44 + Math.sin(g) * 0.2, Math.cos(g) * 0.2);
      zapato.position.copy(hasta);
      pierna.position.copy(desde).add(hasta).multiplyScalar(0.5);
      pierna.scale.y = desde.distanceTo(hasta);
      pierna.quaternion.setFromUnitVectors(ARRIBA, desde.clone().sub(hasta).normalize());
    }),
  };
}

export function crearNinoEnBici() {
  const piel = mate("#b8784e");
  const bici = crearBici("#e8332e", piel);
  const cuerpo = crearCuerpo(piel);
  // Casco sobre la gorra: en la vía también se cuida.
  cuerpo.add(pieza(new SphereGeometry(0.42, 12, 7, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(0.95, 0.95, 1.12), mate("#2f49e6"), 0, 1.33, 0), pieza(new BoxGeometry(0.12, 0.06, 0.8), mate("#ffd23f"), 0, 1.72, 0));
  for (const lado of [-1, 1]) cuerpo.add(vara([lado * 0.3, 0.72, -0.05], [lado * 0.44, 0.2, -0.62], 0.08, piel));
  cuerpo.position.set(0, 1.08, 0.2);
  cuerpo.rotation.x = -0.18;
  bici.grupo.add(cuerpo);
  bici.pedalear(0);
  return { ...bici, cuerpo };
}

/* El desconocido: una cabeza de avatar con un «?». Misterioso, pero no da miedo. */
export function crearDesconocido(enBici: boolean) {
  const bote = new Group();
  const tela = mate("#5d4a96");
  const figura = new Group();
  if (enBici) {
    const bici = crearBici("#4a3a78", tela);
    bici.pedalear(0.6);
    bote.add(bici.grupo);
    figura.position.y = 0.72;
  } else bote.add(casco("#4a3a78", "#8f7bd6"));
  bote.add(figura);
  figura.add(pieza(new CapsuleGeometry(0.4, 0.4, 3, 8), tela, 0, 0.72, 0.1));
  const cara = lienzo(128, 128, (c) => {
    c.fillStyle = "#8f7bd6"; c.fillRect(0, 0, 128, 128);
    c.fillStyle = "#fff"; c.font = "600 104px Fredoka, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", 64, 70);
  });
  figura.add(pieza(new BoxGeometry(0.8, 0.8, 0.8), new MeshLambertMaterial({ map: cara }), 0, 1.6, 0.1));
  return bote;
}

/* Perro de caricatura que corre detrás de la bicicleta. */
export function crearPerro() {
  const grupo = new Group();
  const pelo = mate("#d9913f"), claro = mate("#fbe3b8"), negro = mate("#2a1a14");
  const cuerpo = new Group();
  cuerpo.add(
    pieza(new CapsuleGeometry(0.27, 0.6, 3, 8).rotateX(Math.PI / 2), pelo, 0, 0.68, 0.1),
    pieza(new SphereGeometry(0.31, 10, 8), pelo, 0, 1.02, -0.5),
    pieza(new BoxGeometry(0.26, 0.2, 0.32), claro, 0, 0.94, -0.82),
    pieza(new SphereGeometry(0.07, 6, 5), negro, 0, 1.02, -0.99),
    pieza(new TorusGeometry(0.24, 0.05, 5, 12).rotateX(Math.PI / 2.6), mate("#e8332e"), 0, 0.82, -0.36),
  );
  for (const lado of [-1, 1]) {
    const oreja = pieza(new ConeGeometry(0.13, 0.34, 5), negro, lado * 0.2, 1.34, -0.46);
    oreja.rotation.z = lado * -0.35;
    cuerpo.add(oreja, pieza(new SphereGeometry(0.05, 6, 5), negro, lado * 0.13, 1.1, -0.77));
  }
  const cola = pieza(new ConeGeometry(0.09, 0.5, 5).translate(0, 0.25, 0), claro, 0, 0.8, 0.62);
  cola.rotation.x = 0.7;
  cuerpo.add(cola);
  const pata = new CylinderGeometry(0.08, 0.07, 0.5, 5).translate(0, -0.25, 0);
  const patas = [[-0.17, -0.25], [0.17, -0.25], [-0.17, 0.45], [0.17, 0.45]].map(([x, z]) => {
    const p = pieza(pata, claro, x, 0.55, z);
    grupo.add(p);
    return p;
  });
  grupo.add(cuerpo);
  return {
    grupo,
    correr: (t: number) => {
      patas.forEach((p, i) => { p.rotation.x = Math.sin(t + (i < 2 ? 0 : 2.4) + (i % 2) * 0.5) * 0.9; });
      cuerpo.position.y = Math.abs(Math.sin(t)) * 0.12;
      cola.rotation.z = Math.sin(t * 1.7) * 0.6;
    },
  };
}

/* ---------- lo que aparece en el camino ---------- */
const texturas = new Map<string, CanvasTexture>();

/* Tabla con el texto. Café con alerta para riesgos, verde con chulo para protecciones: no depende solo del color. */
function texturaLetrero({ id, texto }: Letrero, bueno: boolean) {
  const clave = `${bueno}${id}`;
  const lista = texturas.get(clave);
  if (lista) return lista;
  const t = lienzo(512, 208, (c) => {
    c.fillStyle = bueno ? "#0b6b4f" : "#7a2f12";
    c.fillRect(0, 0, 512, 208);
    c.strokeStyle = bueno ? "#8ff0c4" : "#ffcf5a";
    c.lineWidth = 12;
    c.strokeRect(6, 6, 500, 196);
    // icono
    c.fillStyle = bueno ? "#8ff0c4" : "#ffcf5a";
    c.beginPath();
    if (bueno) c.arc(66, 104, 38, 0, 7); else { c.moveTo(66, 60); c.lineTo(108, 142); c.lineTo(24, 142); c.closePath(); }
    c.fill();
    c.fillStyle = bueno ? "#0b6b4f" : "#7a2f12";
    c.textAlign = "center"; c.textBaseline = "middle";
    c.font = "800 58px Nunito, Arial";
    c.fillText(bueno ? "✓" : "!", 66, bueno ? 108 : 114);
    // texto en una o dos líneas, tan grande como quepa
    const palabras = texto.split(" ");
    let lineas = [texto];
    if (texto.length > 11 && palabras.length > 1) {
      const cortes = palabras.slice(1).map((_, i) => [palabras.slice(0, i + 1).join(" "), palabras.slice(i + 1).join(" ")]);
      lineas = cortes.sort((a, b) => Math.max(...a.map((x) => x.length)) - Math.max(...b.map((x) => x.length)))[0];
    }
    let letra = 84;
    const cabe = () => { c.font = `600 ${letra}px Fredoka, Arial`; return lineas.every((l) => c.measureText(l).width <= 370); };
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
    g.addColorStop(0, "#04203f"); g.addColorStop(0.35, "#07507c"); g.addColorStop(0.9, "#1289a6"); g.addColorStop(1, "rgba(18,137,166,0)");
    l.fillStyle = g;
    l.fillRect(0, 0, 256, 256);
    l.strokeStyle = "rgba(225,252,255,.9)";
    l.lineCap = "round";
    for (let brazo = 0; brazo < 3; brazo++) {
      l.beginPath();
      for (let i = 0; i <= 60; i++) {
        const a = (brazo * Math.PI * 2) / 3 + i * 0.1, d = 12 + i * 1.75;
        l.lineTo(128 + Math.cos(a) * d, 128 + Math.sin(a) * d);
      }
      l.lineWidth = 8;
      l.stroke();
    }
  });
  texturas.set("remolino", t);
  return t;
}

const comunes = () => ({
  tronco: new CylinderGeometry(0.4, 0.55, 1, 8).rotateZ(Math.PI / 2),
  hojas: new IcosahedronGeometry(1, 0),
  tabla: new PlaneGeometry(4.2, 1.7),
  poste: new CylinderGeometry(0.09, 0.09, 1.1, 5),
  aro: new TorusGeometry(0.85, 0.26, 8, 20).rotateX(Math.PI / 2),
  franja: new TorusGeometry(0.85, 0.275, 8, 4, 0.5).rotateX(Math.PI / 2),
  roca: new IcosahedronGeometry(1, 0),
  escudo: new CylinderGeometry(0.85, 0.85, 0.16, 18).rotateX(Math.PI / 2),
  escudoCentro: new CylinderGeometry(0.55, 0.55, 0.2, 18).rotateX(Math.PI / 2),
  piedra: new IcosahedronGeometry(1, 1).scale(1.3, 0.85, 1.1),
  disco: new PlaneGeometry(4.4, 4.4).rotateX(-Math.PI / 2),
  espuma: new TorusGeometry(1.95, 0.13, 5, 26).rotateX(Math.PI / 2),
  aguaRemolino: new MeshLambertMaterial({ map: texturaRemolino(), transparent: true, depthWrite: false }),
  gris: mate("#8d93a3"), gris2: mate("#6f7588"), verde: mate("#18a06a"),
  corteza: mate("#8a5630"), hoja: mate("#3fae4f"), hoja2: mate("#7ccf4a"), naranja: mate("#ff6a2b"), blanco: mate("#ffffff"),
});
let c: ReturnType<typeof comunes> | null = null;

function letrero(datos: Letrero, bueno: boolean) {
  const g = new Group();
  // Sin luz ni neblina: se lee bien desde lejos.
  g.add(pieza(c!.tabla, new MeshBasicMaterial({ map: texturaLetrero(datos, bueno), fog: false }), 0, 1.65, 0));
  g.add(pieza(c!.poste, c!.corteza, -1.3, 0.45, -0.1), pieza(c!.poste, c!.corteza, 1.3, 0.45, -0.1));
  return g;
}

/* Hasta dónde llega el obstáculo: el mismo dato se usa para dibujarlo y para saber si choca. */
export function bordes(caminos: number[]): [number, number] {
  const libre = 1.25;
  if (caminos.length === 1 && caminos[0] === 1) return [-1.75, 1.75];
  return caminos.includes(0) ? [-ORILLA - 2, caminos.includes(1) ? 1.75 : -libre] : [caminos.includes(1) ? -1.75 : libre, ORILLA + 2];
}

/* Un árbol caído o, en el centro de la vía, un montón de rocas. */
export function crearObstaculo(datos: Letrero, caminos: number[], enVia: boolean) {
  c ??= comunes();
  const [x1, x2] = bordes(caminos);
  const largo = x2 - x1;
  const flota = x1 > -ORILLA && x2 < ORILLA; // tronco suelto en el centro
  const lado = flota ? 0 : x1 < -ORILLA ? -1 : 1;
  // El grupo gira desde la orilla: así el árbol se ve caer.
  const eje = new Group();
  const base = lado < 0 ? x1 : lado > 0 ? x2 : 0;
  eje.position.set(base, 0.35, 0);
  const centro = (x1 + x2) / 2 - base;
  const tronco = pieza(c.tronco, c.corteza, centro, 0, 0);
  tronco.scale.set(largo, 1, 1);
  eje.add(tronco);
  if (flota && enVia) {
    eje.remove(tronco);
    ([[-0.95, 0.1, 0, 0.95], [0.1, 0.2, 0.1, 1.15], [1.1, 0, -0.1, 0.8]] as const).forEach(([x, y, z, s], i) => {
      const roca = pieza(c!.roca, i % 2 ? c!.gris2 : c!.gris, x, y, z);
      roca.scale.setScalar(s);
      roca.rotation.set(i, i * 2, 0);
      eje.add(roca);
    });
    const tabla = letrero(datos, false);
    tabla.position.set(0, 0.5, 0.9);
    eje.add(tabla);
    const grupo = new Group();
    grupo.add(eje);
    return { grupo, eje, lado };
  }
  const punta = (lado < 0 ? x2 : x1) - base, hacia = lado || 1;
  const copa: [number, number, number, number][] = [[0.5, 0.25, -0.7, 0.75], [0.9, -0.1, 0.55, 0.6], [1.9, 0.2, -0.75, 0.65]];
  copa.forEach(([d, y, z, s], i) => {
    const mata = pieza(c!.hojas, i % 2 ? c!.hoja2 : c!.hoja, punta + hacia * d, y, z);
    mata.scale.setScalar(s);
    eje.add(mata);
  });
  const tabla = letrero(datos, false);
  tabla.position.set(lado ? punta + hacia * 2.15 : 0, 0.2, 0.3);
  eje.add(tabla);
  const grupo = new Group();
  grupo.add(eje);
  return { grupo, eje, lado };
}

export function crearRemolino(datos: Letrero) {
  c ??= comunes();
  const grupo = new Group();
  const aro = new Group();
  aro.add(new Mesh(c.disco, c.aguaRemolino), new Mesh(c.espuma, c.blanco));
  aro.position.y = 0.05;
  const tabla = letrero(datos, false);
  tabla.position.set(0, 0.25, -1.2);
  grupo.add(aro, tabla);
  return { grupo, aro };
}

/* Piedras pequeñas regadas en la bajada. */
export function crearPiedritas() {
  c ??= comunes();
  const grupo = new Group();
  ([[-0.75, 0.3, 0.3], [-0.2, -0.45, 0.38], [0.3, 0.35, 0.34], [0.8, -0.2, 0.29], [0.1, 0, 0.24]] as const).forEach(([x, z, s], i) => {
    const roca = pieza(c!.roca, i % 2 ? c!.gris2 : c!.gris, x, s * 0.55, z);
    roca.scale.setScalar(s);
    roca.rotation.set(i, i * 2, 0);
    grupo.add(roca);
  });
  return { grupo };
}

/* Piedra que flota: `eje` se balancea con el agua. */
export function crearPiedra(datos: Letrero) {
  c ??= comunes();
  const grupo = new Group();
  const eje = new Group();
  const espuma = pieza(c.espuma, c.blanco, 0, 0.05, 0);
  espuma.scale.set(0.72, 1, 0.62);
  const chica = pieza(c.roca, c.gris2, 0.75, 0.15, 0.55);
  chica.scale.setScalar(0.5);
  const tabla = letrero(datos, false);
  tabla.position.set(0, 0.75, 0.2);
  tabla.scale.setScalar(0.85);
  eje.add(pieza(c.piedra, c.gris, 0, 0.35, 0), chica, tabla);
  grupo.add(eje, espuma);
  return { grupo, eje, lado: 0 };
}

/* Salvavidas en el río y escudo en la vía. */
export function crearAyuda(datos: Letrero, enVia: boolean) {
  c ??= comunes();
  const grupo = new Group();
  const aro = new Group();
  if (enVia) aro.add(new Mesh(c.escudo, c.verde), new Mesh(c.escudoCentro, c.blanco));
  else {
    aro.add(new Mesh(c.aro, c.naranja));
    for (let i = 0; i < 4; i++) { const f = new Mesh(c.franja, c.blanco); f.rotation.y = (i * Math.PI) / 2; aro.add(f); }
  }
  aro.position.y = enVia ? 0.95 : 0.25;
  grupo.add(aro);
  const tabla = letrero(datos, true);
  tabla.scale.setScalar(0.72);
  tabla.position.set(0, enVia ? 1.3 : 0.2, -0.3);
  grupo.add(tabla);
  return { grupo, aro };
}

/* La llegada de cada nivel. */
export function crearMeta(texto: string) {
  const grupo = new Group();
  const madera = mate("#a86a35");
  for (const lado of [-1, 1]) {
    const poste = pieza(new CylinderGeometry(0.28, 0.34, 7, 7), madera, lado * (ORILLA + 0.5), 3.2, 0);
    grupo.add(poste, pieza(new BoxGeometry(2.4, 0.25, 6), madera, lado * (ORILLA - 0.1), 0.4, -2));
  }
  const cartel = lienzo(1024, 160, (l) => {
    l.fillStyle = "#0b6b4f"; l.fillRect(0, 0, 1024, 160);
    l.strokeStyle = "#ffd23f"; l.lineWidth = 12; l.strokeRect(6, 6, 1012, 148);
    l.fillStyle = "#fff"; l.font = "600 100px Fredoka, Arial"; l.textAlign = "center"; l.textBaseline = "middle"; l.fillText(texto, 512, 86);
  });
  grupo.add(pieza(new PlaneGeometry(12, 1.9), new MeshBasicMaterial({ map: cartel, fog: false, side: DoubleSide }), 0, 6, 0));
  return grupo;
}

/* Se llama al salir del juego: libera la memoria de la tarjeta de video. */
export function olvidarComunes() {
  texturas.forEach((t) => t.dispose());
  texturas.clear();
  if (c) Object.values(c).forEach((x) => x.dispose());
  c = null;
}
