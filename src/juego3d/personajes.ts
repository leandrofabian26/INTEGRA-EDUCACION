/* El niño, la canoa, la bicicleta, el perro y el desconocido. Miran hacia -Z: la cámara los ve de espaldas. */
import {
  BoxGeometry, BufferGeometry, CapsuleGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Group, Mesh, OctahedronGeometry, PlaneGeometry, Shape, SphereGeometry,
  TorusGeometry, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { caricatura, crearSombra, facetar, figura, juntar, lienzo, miembro, palo, pinta, unir, type Punto } from "./piezas";

const PIEL = "#b8784e", PELO = "#2a1a14", BLANCO = "#fffaf0", NEGRO = "#25202e";
const LADOS = [-1, 1];

// Las bolas chicas llevan menos caras: de lejos no se nota.
const bola = (r: number, x: number, y: number, z: number, color: string, ex = 1, ey = 1, ez = 1) => pinta(new SphereGeometry(r, r < 0.13 ? 6 : r < 0.3 ? 8 : 12, r < 0.13 ? 4 : r < 0.3 ? 6 : 8).scale(ex, ey, ez).translate(x, y, z), color);
const caja = (w: number, h: number, d: number, x: number, y: number, z: number, color: string, r = 0.05) => pinta((Math.min(w, h, d) < 0.12 ? new BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 1, r)).translate(x, y, z), color);

function estrella(radio: number, x: number, y: number, z: number, color: string) {
  const s = new Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? radio * 0.48 : radio;
    if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return pinta(new ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false }).translate(x, y, z), color);
}

/* ---------- canoa ---------- */
function casco(fuera: string, franja: string, borde: string) {
  const forma = (escala: number) => {
    const g = new SphereGeometry(1, 16, 5, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i), punta = Math.abs(z) ** 3;
      p.setXYZ(i, p.getX(i) * 0.82 * escala, p.getY(i) * 0.6 * escala + punta * 0.55, z * 2.15 * escala); // puntas levantadas
    }
    return g;
  };
  // Por dentro es otra cáscara, volteada para que se vea la madera.
  const dentro = forma(0.93).toNonIndexed(), d = dentro.attributes.position;
  for (let i = 0; i < d.count; i += 3) { const [x, y, z] = [d.getX(i), d.getY(i), d.getZ(i)]; d.setXYZ(i, d.getX(i + 1), d.getY(i + 1), d.getZ(i + 1)); d.setXYZ(i + 1, x, y, z); }
  dentro.computeVertexNormals();
  const cuerpo = forma(1);
  cuerpo.computeVertexNormals();
  const aro = (radio: number, grosor: number, baja: number) => {
    const g = new TorusGeometry(radio, grosor, 5, 24).rotateX(Math.PI / 2), a = g.attributes.position;
    for (let i = 0; i < a.count; i++) { const z = a.getZ(i); a.setXYZ(i, a.getX(i) * 0.82, a.getY(i) - baja + Math.min(1, Math.abs(z)) ** 3 * 0.55, z * 2.15); }
    return g;
  };
  const piezas = [pinta(cuerpo, fuera, "#7a3b1c"), pinta(dentro, "#c98a4e", "#7d4a26"), pinta(aro(1, 0.075, 0), borde), pinta(aro(0.985, 0.05, 0.14), franja)];
  for (const z of [-1.05, 0.95]) piezas.push(caja(1.35, 0.07, 0.34, 0, -0.08, z, "#e2a864", 0.03));
  // Costillas de madera
  for (const z of [-0.6, 0.45]) piezas.push(caja(0.8, 0.05, 0.09, 0, -0.38 + Math.abs(z) * 0.07, z, "#6b3f1f", 0.02));
  return juntar(piezas).translate(0, 0.42, 0);
}

/* Un tucán que viaja de pasajero en el borde. */
function tucan() {
  return juntar([
    pinta(new SphereGeometry(0.17, 10, 8).scale(0.9, 1.35, 1).rotateX(0.35), "#2b2740", "#15131f"),
    bola(0.13, 0, 0.27, -0.07, "#2b2740"), bola(0.1, 0, 0.17, -0.13, "#ffe04a", 1, 1.1, 0.8),
    pinta(new ConeGeometry(0.085, 0.42, 8).rotateX(-Math.PI / 2).translate(0, 0.27, -0.36), "#ff9d1c", "#ff5a2b"),
    ...LADOS.flatMap((l) => [bola(0.045, l * 0.1, 0.31, -0.13, "#46c8ff"), bola(0.022, l * 0.135, 0.315, -0.145, "#111")]),
    pinta(new BoxGeometry(0.13, 0.05, 0.34).rotateX(0.6).translate(0, -0.2, 0.22), "#15131f"), bola(0.07, 0, -0.17, 0.06, "#ff4b3e"),
  ]);
}

/* ---------- el niño ---------- */
/* Del cuello hacia arriba; igual en la canoa y en la bicicleta. */
function cabeza(sombrero: BufferGeometry[]) {
  const y = 1.36;
  const piezas = [bola(0.4, 0, y, 0, PIEL, 1, 0.96, 0.96), pinta(new CylinderGeometry(0.13, 0.15, 0.2, 8).translate(0, 0.94, 0), PIEL), bola(0.05, 0, y - 0.04, -0.39, "#a5673f")];
  for (const l of LADOS) piezas.push(bola(0.1, l * 0.4, y - 0.05, 0.02, PIEL, 0.6, 1, 1), bola(0.075, l * 0.15, y + 0.03, -0.345, BLANCO, 1, 1.2, 0.6), bola(0.042, l * 0.15, y + 0.03, -0.385, "#1c1420", 1, 1.2, 0.6));
  piezas.push(pinta(new TorusGeometry(0.1, 0.022, 5, 8, Math.PI).rotateZ(Math.PI).translate(0, y - 0.13, -0.36), "#7a2b2b"));
  piezas.push(bola(0.4, 0, y - 0.02, 0.05, PELO, 0.98, 0.98, 0.98));
  // Crespos que asoman por debajo
  for (let i = 0; i < 9; i++) { const a = -0.35 + (i * (Math.PI + 0.7)) / 8; piezas.push(bola(0.125, Math.cos(a) * 0.34, y - 0.08 - (i % 2) * 0.07, Math.sin(a) * 0.33, PELO)); }
  return [...piezas, ...sombrero];
}

/* Gorra al revés: la visera queda hacia la cámara. */
const gorra = () => [
  pinta(new SphereGeometry(0.43, 14, 7, 0, Math.PI * 2, 0, Math.PI * 0.46).translate(0, 1.38, 0), "#3f5bff", "#2338c9"),
  pinta(new CylinderGeometry(0.3, 0.3, 0.05, 14).scale(1, 1, 0.85).rotateX(0.32).translate(0, 1.4, 0.42), "#ffd23f"),
  bola(0.06, 0, 1.81, 0, "#ffd23f"),
];
const cascoCiclista = () => [
  pinta(new SphereGeometry(0.47, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(0.96, 1, 1.14).translate(0, 1.38, 0.02), "#3f5bff", "#2338c9"),
  pinta(new TorusGeometry(0.46, 0.045, 6, 18).rotateX(Math.PI / 2).scale(0.96, 1, 1.14).translate(0, 1.39, 0.02), "#ffd23f"),
  ...[-0.2, 0, 0.2].map((x) => pinta(new TorusGeometry(0.47, 0.045, 5, 12, Math.PI * 0.72).rotateY(Math.PI / 2).rotateX(-0.44).scale(1, 1 - Math.abs(x) * 0.5, 1.12).translate(x, 1.4, 0.02), x ? "#1a2a9c" : "#ffd23f")),
  caja(0.2, 0.09, 0.06, 0, 1.47, 0.55, "#ff3b3b", 0.025),
];

/* Dos puntas de pañoleta que ondean con el viento. */
function panoleta() {
  const grupo = new Group();
  const puntas = LADOS.map((l) => {
    const g = new ConeGeometry(0.11, 0.62, 4).scale(1, 1, 0.3).rotateX(Math.PI).translate(0, -0.31, 0);
    const m = figura(pinta(g, "#ff3d6e", "#ff8a3d"));
    m.position.set(l * 0.07, 0.98, 0.26);
    grupo.add(m);
    return m;
  });
  return { grupo, ondear: (t: number, viento: number) => puntas.forEach((p, i) => { p.rotation.set(-0.35 - viento * 0.9 + Math.sin(t * 11 + i * 1.4) * 0.16, 0, (i ? 1 : -1) * 0.28 + Math.sin(t * 8 + i) * 0.13); }) };
}

const hombros = () => pinta(new TorusGeometry(0.2, 0.085, 6, 14).rotateX(Math.PI / 2).translate(0, 0.92, 0), "#ff3d6e");

export function crearNino() {
  const bote = new Group();
  bote.add(figura(casco("#e8562e", "#19c4b4", "#ffd23f"), true), crearSombra(3, 6));
  const ave = figura(tucan(), true);
  ave.position.set(-0.62, 0.86, 1.25);
  ave.scale.setScalar(0.8);
  ave.rotation.y = 0.9;
  bote.add(ave);

  const cuerpo = new Group();
  const chaleco = new CapsuleGeometry(0.4, 0.42, 4, 12).scale(1, 1, 0.86).translate(0, 0.48, 0);
  cuerpo.add(figura(juntar([
    ...cabeza(gorra()), hombros(), pinta(chaleco, "#ff8a1f", "#f2600f"),
    ...[0.34, 0.6].map((y) => pinta(new CylinderGeometry(0.415, 0.415, 0.085, 14).scale(1, 1, 0.88).translate(0, y, 0), "#fff3b0")),
    estrella(0.15, 0, 0.47, 0.35, BLANCO),
    ...LADOS.map((l) => pinta(miembro([l * 0.2, 0.05, 0], [l * 0.24, 0.02, -0.75], 0.15), "#2b56b8")),
  ]), true));
  const tela = panoleta();
  cuerpo.add(tela.grupo);

  // Remo y brazos giran juntos alrededor del pecho.
  const remada = new Group();
  remada.position.set(0, 0.62, -0.38);
  const piezas = [pinta(palo([-1.35, 0, 0], [1.35, 0, 0], 0.045), "#c98a4a")];
  for (const l of LADOS) {
    piezas.push(pinta(new SphereGeometry(0.36, 12, 8).scale(1.05, 0.12, 0.52).translate(l * 1.62, 0, 0), "#ffd23f"), pinta(new CylinderGeometry(0.06, 0.06, 0.1, 8).rotateZ(Math.PI / 2).translate(l * 1.22, 0, 0), "#e8562e"));
    piezas.push(pinta(miembro([l * 0.34, 0.16, 0.36], [l * 0.62, -0.04, 0.24], 0.115), "#19c4b4"), pinta(miembro([l * 0.62, -0.04, 0.24], [l * 0.52, 0, 0.02], 0.085), PIEL), bola(0.1, l * 0.5, 0, 0, PIEL));
  }
  remada.add(figura(juntar(piezas), true));
  cuerpo.add(remada);
  cuerpo.position.set(0, 0.32, 0.2);
  bote.add(cuerpo);
  return { bote, cuerpo, remada, ondear: tela.ondear };
}

/* ---------- bicicleta ---------- */
const RUEDA = 0.46, HUESO = 0.47;

function crearBici(color: string, claro: string, pantalon: string, piel: string) {
  const grupo = new Group();
  const eje = RUEDA + 0.09;
  const partes = [pinta(new TorusGeometry(RUEDA, 0.1, 6, 18).rotateY(Math.PI / 2), "#2d2838"), pinta(new TorusGeometry(RUEDA - 0.09, 0.03, 4, 18).rotateY(Math.PI / 2), claro), pinta(new CylinderGeometry(0.07, 0.07, 0.16, 8).rotateZ(Math.PI / 2), "#e6e9f2")];
  for (let i = 0; i < 4; i++) partes.push(pinta(new BoxGeometry(0.025, RUEDA * 1.8, 0.03).rotateX((i * Math.PI) / 4), "#e6e9f2"));
  // Tacos de la llanta: así se nota que gira.
  for (let i = 0; i < 12; i++) partes.push(pinta(new BoxGeometry(0.17, 0.05, 0.09).translate(0, RUEDA + 0.09, 0).rotateX((i * Math.PI) / 6), "#4a4358"));
  const llanta = juntar(partes);
  const ruedas = [-0.74, 0.64].map((z) => {
    const rueda = figura(llanta);
    rueda.position.set(0, eje, z);
    grupo.add(rueda);
    return rueda;
  });

  const guarda = (z: number, giro: number) => pinta(new TorusGeometry(RUEDA + 0.17, 0.075, 5, 12, 1.9).rotateY(Math.PI / 2).scale(1.35, 1, 1).rotateX(giro).translate(0, eje, z), claro);
  const marco: [Punto, Punto, number][] = [
    [[0, 0.44, 0], [0, 1, 0.32], 0.055], [[0, 1, 0.32], [0, 1.04, -0.5], 0.06], [[0, 0.44, 0], [0, 1.04, -0.5], 0.065],
    ...LADOS.flatMap((l): [Punto, Punto, number][] => [[[l * 0.1, eje, 0.64], [l * 0.04, 0.98, 0.32], 0.035], [[l * 0.1, eje, 0.64], [l * 0.05, 0.44, 0], 0.035], [[l * 0.1, eje, -0.74], [l * 0.04, 1.2, -0.5], 0.04]]),
  ];
  grupo.add(figura(juntar([
    ...marco.map(([a, b, r]) => pinta(palo(a, b, r), color)),
    guarda(0.64, -1.05), guarda(-0.74, -2.1),
    pinta(palo([-0.52, 1.3, -0.42], [0.52, 1.3, -0.42], 0.04), "#e6e9f2"), pinta(palo([0, 1.02, -0.5], [0, 1.3, -0.42], 0.05), "#e6e9f2"),
    ...LADOS.map((l) => pinta(palo([l * 0.42, 1.3, -0.42], [l * 0.62, 1.3, -0.36], 0.06), NEGRO)),
    caja(0.32, 0.1, 0.42, 0, 1.06, 0.36, NEGRO, 0.045),
    caja(0.17, 0.12, 0.06, 0, 0.93, 0.98, "#ff3b3b", 0.025), pinta(new CylinderGeometry(0.13, 0.13, 0.06, 12).rotateZ(Math.PI / 2).translate(0.09, 0.44, 0), "#ffc83d"),
    bola(0.1, 0, 1.2, -0.62, "#fff6c2"),
  ]), true));

  // Cada pierna dobla la rodilla.
  const muslo = pinta(new CapsuleGeometry(0.135, HUESO - 0.08, 3, 9), pantalon);
  const canilla = juntar([pinta(new CapsuleGeometry(0.095, HUESO - 0.08, 3, 8), piel), pinta(new CylinderGeometry(0.108, 0.105, 0.16, 8).translate(0, -HUESO / 2 + 0.1, 0), BLANCO)]);
  const tenis = juntar([caja(0.2, 0.13, 0.4, 0, 0.02, -0.06, claro, 0.055), caja(0.21, 0.05, 0.42, 0, -0.05, -0.06, BLANCO, 0.02)]);
  const pies = LADOS.map((lado) => {
    const pierna = { lado, muslo: figura(muslo, true), canilla: figura(canilla, true), tenis: figura(tenis, true) };
    grupo.add(pierna.muslo, pierna.canilla, pierna.tenis);
    return pierna;
  });
  const cadera = new Vector3(), pie = new Vector3(), rodilla = new Vector3(), tramo = new Vector3();
  return {
    grupo,
    rodar: (metros: number) => ruedas.forEach((x) => { x.rotation.x -= metros / RUEDA; }),
    /* Los pies siguen los pedales y las rodillas se doblan hacia adelante. */
    pedalear: (angulo: number) => pies.forEach((p) => {
      const g = angulo + (p.lado > 0 ? Math.PI : 0);
      cadera.set(p.lado * 0.18, 1.14, 0.24);
      pie.set(p.lado * 0.23, 0.46 + Math.sin(g) * 0.19, Math.cos(g) * 0.19);
      tramo.copy(pie).sub(cadera);
      const d = tramo.length(), dobla = Math.sqrt(Math.max(0.0001, HUESO ** 2 - (d / 2) ** 2));
      // Perpendicular a la línea cadera-pie, hacia adelante y un poco hacia afuera.
      rodilla.set(p.lado * 0.12, -tramo.z, tramo.y).normalize().multiplyScalar(dobla);
      rodilla.add(cadera).addScaledVector(tramo, 0.5);
      unir(p.muslo, rodilla, cadera);
      unir(p.canilla, pie, rodilla);
      p.tenis.position.copy(pie).y -= 0.06;
    }),
  };
}

export function crearNinoEnBici() {
  const bici = crearBici("#ff3b3b", "#ffd23f", "#2b56b8", PIEL);
  bici.grupo.add(crearSombra(1.8, 3.4));
  const cuerpo = new Group();
  const maleta = [
    caja(0.7, 0.72, 0.34, 0, 0.55, 0.42, "#8a3ffc", 0.14), caja(0.52, 0.3, 0.14, 0, 0.36, 0.6, "#ff5fa2", 0.06),
    pinta(new TorusGeometry(0.09, 0.025, 5, 10, Math.PI).translate(0, 0.9, 0.44), "#5a22b8"), estrella(0.15, 0, 0.72, 0.585, "#ffe04a"),
    ...LADOS.map((l) => caja(0.1, 0.56, 0.62, l * 0.24, 0.6, 0.02, "#5a22b8", 0.045)), ...LADOS.map((l) => caja(0.12, 0.3, 0.2, l * 0.38, 0.36, 0.42, "#19c4b4", 0.05)),
  ];
  const brazos = LADOS.flatMap((l) => [pinta(miembro([l * 0.34, 0.76, -0.04], [l * 0.53, 0.44, -0.24], 0.12), "#19c4b4"), pinta(miembro([l * 0.53, 0.44, -0.24], [l * 0.5, 0.26, -0.6], 0.085), PIEL), bola(0.105, l * 0.5, 0.24, -0.62, "#ffd23f")]);
  cuerpo.add(figura(juntar([
    ...cabeza(cascoCiclista()), hombros(), ...maleta, ...brazos,
    pinta(new CapsuleGeometry(0.36, 0.42, 4, 12).scale(1, 1, 0.84).translate(0, 0.5, 0), "#1fd6c2", "#12a89c"), bola(0.33, 0, 0.12, 0.02, "#2b56b8", 1.05, 0.75, 0.95),
  ]), true));
  const tela = panoleta();
  tela.grupo.position.set(0, 0.03, 0.05);
  cuerpo.add(tela.grupo);
  cuerpo.position.set(0, 1.08, 0.2);
  cuerpo.rotation.x = -0.18;

  // Banderín de seguridad en la rueda de atrás.
  const asta = figura(pinta(palo([0.13, 0.55, 0.68], [0.42, 2.15, 1.05], 0.018), BLANCO));
  const bandera = figura(pinta(new ConeGeometry(0.17, 0.42, 4).scale(1, 1, 0.16).rotateZ(-Math.PI / 2).translate(0.23, 0, 0), "#ff8a1f", "#ffc83d"));
  bandera.position.set(0.41, 2.02, 1.03);
  bici.grupo.add(cuerpo, asta, bandera);
  bici.pedalear(0);
  return { ...bici, cuerpo, ondear: (t: number, viento: number) => { tela.ondear(t, viento); bandera.rotation.set(0, -0.5 - viento * 0.5 + Math.sin(t * 9) * 0.3, Math.sin(t * 7) * 0.1); } };
}

/* ---------- el desconocido ---------- */
/* Un avatar de cabeza cuadrada con un «?», que se deshace en cuadritos. Misterioso, pero no da miedo. */
export function crearDesconocido(enBici: boolean) {
  const bote = new Group();
  const persona = new Group();
  if (enBici) {
    const bici = crearBici("#4a3a78", "#8f7bd6", "#3d2f66", "#5d4a96");
    bici.pedalear(0.6);
    bote.add(bici.grupo, crearSombra(1.8, 3.4));
    persona.position.y = 0.84;
  } else bote.add(figura(casco("#4a3a78", "#c65bff", "#8f7bd6"), true), crearSombra(3, 6));
  persona.add(figura(juntar([
    pinta(new CapsuleGeometry(0.42, 0.42, 4, 12).translate(0, 0.72, 0.1), "#6b55ad", "#3d2f66"),
    pinta(new TorusGeometry(0.36, 0.14, 7, 16).rotateX(Math.PI / 2).translate(0, 1.13, 0.1), "#4a3a78"), caja(0.5, 0.26, 0.1, 0, 0.6, 0.5, "#4a3a78", 0.05),
    ...LADOS.map((l) => pinta(miembro([l * 0.42, 0.95, 0.05], [l * 0.52, 0.5, -0.45], 0.13), "#5d4a96")),
  ]), true));
  const cara = lienzo(128, 128, (c) => {
    c.fillStyle = "#4a3a78"; c.fillRect(0, 0, 128, 128);
    c.fillStyle = "#a78bff"; c.fillRect(8, 8, 112, 112);
    c.fillStyle = "#b9a2ff"; for (const [x, y] of [[8, 8], [40, 8], [88, 24], [8, 72], [104, 88], [72, 104]]) c.fillRect(x, y, 16, 16);
    c.fillStyle = "#fff"; c.font = "600 104px Fredoka, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", 64, 70);
  });
  const cabezaCuadrada = new Mesh(new BoxGeometry(0.92, 0.92, 0.92), caricatura({ map: cara }));
  cabezaCuadrada.position.set(0, 1.68, 0.1);
  const cuadritos = figura(juntar(Array.from({ length: 9 }, (_, i) => {
    const a = i * 2.4, d = 0.72 + (i % 3) * 0.14, t = 0.09 + (i % 3) * 0.045;
    return pinta(new BoxGeometry(t, t, t).translate(Math.cos(a) * d, -0.35 + i * 0.12, Math.sin(a) * d), i % 2 ? "#c65bff" : "#8f7bd6");
  })));
  cuadritos.position.copy(cabezaCuadrada.position);
  persona.add(cabezaCuadrada, cuadritos);
  bote.add(persona);
  return { bote, cuadritos };
}

/* ---------- el perro ---------- */
/* Perro criollo de caricatura que corre detrás de la bicicleta. */
export function crearPerro() {
  const grupo = new Group();
  const PELAJE = "#e8a04a", CREMA = "#fff0cf", CAFE = "#7a4522";
  const cuerpo = new Group();
  cuerpo.add(figura(juntar([
    pinta(new CapsuleGeometry(0.3, 0.52, 4, 12).rotateX(Math.PI / 2).translate(0, 0.72, 0.1), PELAJE, CREMA),
    bola(0.3, 0, 0.78, -0.26, PELAJE, 1.05, 1.1, 0.95), bola(0.24, 0, 0.66, -0.4, CREMA), bola(0.23, 0.08, 0.86, 0.2, CAFE, 1, 0.7, 1.15),
  ]), true));
  const cara = new Group();
  cara.position.set(0, 1.02, -0.45);
  cara.add(figura(juntar([
    bola(0.35, 0, 0.12, -0.05, PELAJE, 1.05, 0.95, 0.95), bola(0.2, 0, 0, -0.34, CREMA, 1.05, 0.8, 1.1), bola(0.08, 0, 0.08, -0.55, NEGRO, 1.2, 0.9, 0.8),
    caja(0.13, 0.05, 0.24, 0, -0.15, -0.42, "#ff6f8f", 0.02),
    pinta(new TorusGeometry(0.27, 0.06, 6, 14).rotateX(Math.PI / 2.5).translate(0, -0.17, 0.08), "#ff2f4f"), bola(0.075, 0, -0.32, -0.16, "#ffd23f"),
    ...LADOS.flatMap((l) => [
      bola(0.085, l * 0.15, 0.2, -0.32, BLANCO, 1, 1.15, 0.7), bola(0.048, l * 0.14, 0.2, -0.37, "#1c1420", 1, 1.15, 0.7),
      caja(0.15, 0.045, 0.05, l * 0.15, 0.32, -0.34, CAFE, 0.02),
    ]),
    bola(0.15, 0.19, 0.27, -0.12, CAFE, 1, 0.8, 1),
  ]), true));
  const oreja = pinta(new SphereGeometry(0.15, 10, 8).scale(0.75, 1.5, 0.4).translate(0, 0.17, 0), CAFE);
  const orejas = LADOS.map((l) => { const o = figura(oreja, true); o.position.set(l * 0.25, 0.3, 0.02); cara.add(o); return o; });
  const cola = figura(juntar([pinta(miembro([0, 0, 0], [0, 0.32, 0.1], 0.075), PELAJE), pinta(miembro([0, 0.32, 0.1], [0, 0.5, -0.03], 0.07), CREMA)]), true);
  cola.position.set(0, 0.84, 0.6);
  cuerpo.add(cara, cola);
  const pata = juntar([pinta(new CylinderGeometry(0.1, 0.075, 0.46, 8).translate(0, -0.21, 0), PELAJE), bola(0.105, 0, -0.45, -0.03, CREMA, 1, 0.75, 1.25)]);
  const patas = [[-0.18, -0.25], [0.18, -0.25], [-0.18, 0.45], [0.18, 0.45]].map(([x, z]) => {
    const p = figura(pata, true);
    p.position.set(x, 0.55, z);
    grupo.add(p);
    return p;
  });
  grupo.add(cuerpo, crearSombra(1.3, 2.2));
  return {
    grupo,
    correr: (t: number) => {
      patas.forEach((p, i) => { p.rotation.x = Math.sin(t + (i < 2 ? 0 : 2.4) + (i % 2) * 0.5) * 0.95; });
      cuerpo.position.y = Math.abs(Math.sin(t)) * 0.14;
      cuerpo.rotation.x = Math.sin(t * 2) * 0.07;
      cara.rotation.x = -Math.sin(t * 2) * 0.09;
      orejas.forEach((o, i) => { o.rotation.set(-0.5 + Math.sin(t * 2) * 0.35, 0, (i ? -1 : 1) * 0.75); });
      cola.rotation.z = Math.sin(t * 1.7) * 0.7;
    },
  };
}

/* ---------- animales del paisaje ---------- */
// Orejas, ojos y hocico: muy pocas caras, porque se ven de lejos.
const punto = (r: number, x: number, y: number, z: number, color: string, ex = 1, ey = 1, ez = 1) => pinta(new OctahedronGeometry(r).scale(ex, ey, ez).translate(x, y, z), color);
const chiguiro = () => juntar([
  pinta(new CapsuleGeometry(0.42, 0.6, 3, 8).rotateX(Math.PI / 2).translate(0, 0.68, 0), "#b9783f", "#8a5228"), bola(0.27, 0, 1.02, -0.68, "#b9783f"),
  pinta(new BoxGeometry(0.34, 0.32, 0.42).translate(0, 0.98, -0.9), "#b0713f", "#8a5228"), punto(0.08, 0, 1.06, -1.12, "#3a2216", 1.8, 0.8, 0.6),
  ...LADOS.flatMap((l) => [punto(0.1, l * 0.18, 1.27, -0.58, "#7a4522"), punto(0.06, l * 0.19, 1.1, -0.85, "#1c1420"), ...[-0.36, 0.36].map((z) => pinta(new CylinderGeometry(0.1, 0.09, 0.45, 5, 1, true).translate(l * 0.22, 0.22, z), "#7a4522"))]),
]);
const garza = () => juntar([
  bola(0.26, 0, 1.15, 0, BLANCO, 0.8, 0.8, 1.4), pinta(palo([0, 1.15, -0.26], [0, 1.95, -0.38], 0.08, 0.06, 5), BLANCO), bola(0.12, 0, 1.95, -0.4, BLANCO),
  pinta(new ConeGeometry(0.05, 0.42, 6).rotateX(-Math.PI / 2).translate(0, 1.94, -0.7), "#ffb300"), ...LADOS.map((l) => pinta(palo([l * 0.08, 1, 0], [l * 0.08, 0, 0], 0.03, 0.03, 3), "#3a3340")),
]);
/* No se mueven: se unen con la mitad del paisaje en la que están. */
export const animalesDeOrilla = (orilla: number) => ({
  cerca: [chiguiro().rotateY(-0.7).translate(orilla + 1.7, 0.42, -14), chiguiro().scale(0.6, 0.6, 0.6).rotateY(-1.5).translate(orilla + 2.7, 0.5, -11.8), garza().rotateY(0.9).translate(-orilla - 1.1, 0.25, -21)],
  lejos: [chiguiro().scale(0.9, 0.9, 0.9).rotateY(1.2).translate(-orilla - 2.1, 0.48, -52), garza().rotateY(-1.4).translate(orilla + 1.2, 0.28, -41)],
});

/* Tonina, el delfín rosado del río Guaviare. */
export function crearTonina() {
  const g = juntar([
    pinta(new SphereGeometry(0.42, 14, 10).scale(0.95, 0.95, 2.6), "#ff8fb3", "#ffd9e4"), bola(0.24, 0, 0.16, -0.86, "#ff9fbe"),
    pinta(new CapsuleGeometry(0.075, 0.5, 3, 8).rotateX(Math.PI / 2).translate(0, -0.02, -1.35), "#ff9fbe"),
    pinta(new ConeGeometry(0.2, 0.36, 4).scale(0.35, 1, 1).translate(0, 0.46, 0.15), "#f0709a"), pinta(new SphereGeometry(0.3, 10, 6).scale(1.9, 0.16, 0.75).translate(0, 0, 1.2), "#f0709a"),
    ...LADOS.flatMap((l) => [pinta(new SphereGeometry(0.2, 8, 6).scale(1.5, 0.2, 0.8).rotateZ(l * -0.5).translate(l * 0.5, -0.2, -0.35), "#f0709a"), bola(0.04, l * 0.24, 0.1, -0.98, "#1c1420")]),
  ]);
  return figura(g, true);
}

/* Guacamayas que cruzan el cielo. */
export function crearGuacamayas() {
  const grupo = new Group();
  const alas: Mesh[] = [];
  const colores = [["#f0322e", "#2f6be0", "#ffd23f"], ["#ffb300", "#1f8fe0", "#1f8fe0"], ["#f0322e", "#ffc400", "#2f6be0"]];
  colores.forEach(([cuerpo, ala, punta], i) => {
    const ave = new Group();
    ave.add(figura(juntar([
      bola(0.2, 0, 0, 0, cuerpo, 0.9, 0.9, 1.8), bola(0.17, 0, 0.09, -0.42, cuerpo), pinta(new ConeGeometry(0.08, 0.2, 6).rotateX(-2).translate(0, 0.03, -0.6), "#2a2530"),
      pinta(new ConeGeometry(0.13, 1.1, 4).scale(1, 1, 0.3).rotateX(Math.PI / 2).translate(0, 0, 0.8), punta, cuerpo),
    ])));
    const plano = new PlaneGeometry(1.15, 0.55, 3, 1).rotateX(-Math.PI / 2).translate(0.62, 0, 0), p = plano.attributes.position;
    for (let k = 0; k < p.count; k++) p.setZ(k, p.getZ(k) * (1.15 - p.getX(k) * 0.55) + p.getX(k) * 0.25);
    // Dos caras, para que el ala se vea por arriba y por abajo.
    const reves = plano.clone().rotateX(Math.PI).translate(0, -0.02, 0);
    const geo = juntar([pinta(facetar(plano), ala), pinta(facetar(reves), punta)]);
    for (const lado of LADOS) {
      const a = figura(geo);
      a.scale.x = lado;
      a.userData.lado = lado;
      ave.add(a);
      alas.push(a);
    }
    ave.position.set(i * 1.9 - 2, i % 2, i * 1.3);
    ave.scale.setScalar(1.25);
    grupo.add(ave);
  });
  return { grupo, aletear: (t: number) => alas.forEach((a, i) => { a.rotation.z = Math.sin(t * 9 + Math.floor(i / 2)) * 0.6 * a.userData.lado; }) };
}
