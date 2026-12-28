/*
  Dibujos propios del juego de la selva. Cada uno se pinta una sola vez en un
  lienzo aparte y después solo se copia: así el equipo trabaja muy poco.
*/
import { amenazas, protecciones, type IdAmenaza, type IdProteccion } from "@/content/selva";

type Lapiz = CanvasRenderingContext2D;
export type Dibujo = { imagen: HTMLCanvasElement; ancho: number; alto: number };
export type Dibujos = {
  enemigos: Record<IdAmenaza, { derecha: Dibujo; izquierda: Dibujo; nombre: Dibujo }>;
  jugador: { derecha: Dibujo[]; izquierda: Dibujo[] };
  fichas: Record<IdProteccion, Dibujo>;
  suelo: HTMLCanvasElement;
  arboles: Dibujo[];
  matas: Dibujo[];
  bala: Dibujo; llave: Dibujo; orbe: Dibujo; humo: Dibujo;
};

const TINTA = "#1c1b3a";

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

/* ---------- trazos ---------- */
function forma(c: Lapiz, d: string, relleno: string, borde = 3, tinta = TINTA) {
  const p = new Path2D(d);
  c.fillStyle = relleno; c.fill(p);
  if (borde) { c.lineWidth = borde; c.strokeStyle = tinta; c.stroke(p); }
}
function raya(c: Lapiz, d: string, color = TINTA, grosor = 3) { c.lineWidth = grosor; c.strokeStyle = color; c.stroke(new Path2D(d)); }
function bola(c: Lapiz, x: number, y: number, rx: number, ry: number, relleno: string, borde = 3) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.283);
  c.fillStyle = relleno; c.fill();
  if (borde) { c.lineWidth = borde; c.strokeStyle = TINTA; c.stroke(); }
}
function ojo(c: Lapiz, x: number, y: number, r = 5, iris = TINTA, blanco = "#fff") {
  bola(c, x, y, r, r, blanco, 2);
  bola(c, x + r * 0.3, y, r * 0.5, r * 0.5, iris, 0);
}
function ceja(c: Lapiz, x: number, y: number, a: number) { raya(c, `M${x - 6} ${y - a}L${x + 6} ${y + a}`, TINTA, 3); }

/* ---------- enemigos: cada uno en un cuadro de 80 × 80, mirando a la derecha ---------- */
const pintores: Record<IdAmenaza, (c: Lapiz) => void> = {
  virus: (c) => { // zombi
    forma(c, "M30 58v14h8V58M44 58v14h8V58", "#4d5a9c");
    forma(c, "M26 40h30v22H26Z", "#8a5fbf"); forma(c, "M48 42l20-2v8l-20 2ZM36 46l28 2v8l-28-2Z", "#8fd16a");
    bola(c, 41, 25, 18, 17, "#8fd16a"); forma(c, "M24 20c2-14 30-16 35-2-8-4-10 2-16-2-6 6-10-2-19 4Z", "#3b5d33");
    ojo(c, 36, 25, 5.5, "#c22"); ojo(c, 50, 25, 4, "#c22"); forma(c, "M34 34h18v5H34Z", "#fff", 2); raya(c, "M40 34v5M46 34v5", TINTA, 2);
  },
  spam: (c) => { // murciélago
    forma(c, "M34 36C22 16 10 18 2 30c8 0 8 8 12 10 4-4 8 0 10 6Z", "#7b4bd6"); forma(c, "M46 36c12-20 24-18 32-6-8 0-8 8-12 10-4-4-8 0-10 6Z", "#7b4bd6");
    forma(c, "M30 26l2-12 8 8 8-8 2 12Z", "#5a31ad"); bola(c, 40, 38, 14, 15, "#5a31ad");
    ojo(c, 35, 35, 5, "#c22"); ojo(c, 46, 35, 5, "#c22"); forma(c, "M35 44h3l1 5ZM43 44h3l-2 5Z", "#fff", 1);
  },
  spyware: (c) => { // momia espía
    forma(c, "M28 54v18h10V56h4v16h10V54Z", "#e9ddbd"); forma(c, "M24 36h32v24H24Z", "#f3ead0"); forma(c, "M50 40l20 0v8l-20 2Z", "#f3ead0");
    bola(c, 40, 24, 17, 17, "#f3ead0"); raya(c, "M25 17l28-5M24 32l30 4M26 43l28 4M25 54l29-4M30 62h8", "#a8976a", 2.5);
    forma(c, "M25 19h31v10H25Z", "#2b2340", 0); ojo(c, 45, 24, 7, "#e0341f", "#ffe27a"); raya(c, "M56 58c10 0 6 10 16 8", "#e9ddbd", 4);
  },
  phishing: (c) => { // caimán pescador
    forma(c, "M4 58c8-16 18-20 32-20h16v24H18c-6 0-12 0-14-4Z", "#3f9a4b"); forma(c, "M20 60v10h8V60M42 60v10h8V60", "#2f7a3a");
    forma(c, "M12 46l6-10 5 6 6-8 5 6 6-6 3 8Z", "#2f7a3a"); forma(c, "M44 30c4-6 12-6 14 0l20 6c2 4 0 6-2 7H46Z", "#4fb35c"); forma(c, "M46 46h30c0 6-6 9-12 9H48Z", "#4fb35c");
    forma(c, "M56 43l3 5 3-5 3 5 3-5 3 5 3-5Z", "#fff", 1.5); ojo(c, 51, 29, 5); raya(c, "M30 38L52 6", "#8a4b22", 4); raya(c, "M52 6c8 0 10 6 10 14", TINTA, 1.8); raya(c, "M62 20c0 6-6 6-6 1", "#d9264a", 3);
  },
  gusano: (c) => {
    for (const [x, y] of [[12, 56], [24, 50], [37, 54]]) bola(c, x, y, 12, 12, "#ff8ab0");
    bola(c, 55, 44, 18, 18, "#ff6f9d"); raya(c, "M48 27l-4-11M60 27l5-11"); bola(c, 44, 15, 3.5, 3.5, "#ffd23f", 2); bola(c, 65, 15, 3.5, 3.5, "#ffd23f", 2);
    ojo(c, 51, 41, 5.5); ojo(c, 64, 41, 5.5); ceja(c, 50, 33, 2); ceja(c, 65, 33, -2); forma(c, "M50 50h16c-2 8-14 8-16 0Z", "#7a1238", 2);
  },
  troyano: (c) => { // caballo de madera
    forma(c, "M10 64h58v4H10Z", "#6b3c1c"); bola(c, 20, 68, 7, 7, "#8a5328"); bola(c, 58, 68, 7, 7, "#8a5328");
    forma(c, "M16 40h38v22h-8V52H26v10H16Z", "#c98645"); forma(c, "M44 44l6-32 10-4 4 8 12 8-3 9-15-2-4 13Z", "#d99a58"); raya(c, "M18 46h34M50 20l-4 20", "#8a5328", 2);
    forma(c, "M50 10l-10 10 2 8-8 6 10 8Z", "#7a3f1b"); ojo(c, 61, 19, 4, "#c22"); forma(c, "M26 40h12v9H26Z", "#2b2340", 2); ojo(c, 32, 45, 3, "#c22", "#ffe27a");
  },
  keylogger: (c) => { // araña
    raya(c, "M28 44L10 30 4 40M28 48L8 48 4 58M30 54L14 64 14 72M52 44l18-14 6 10M52 48h20l4 10M50 54l16 10v8", TINTA, 4);
    bola(c, 40, 46, 18, 17, "#39406f"); forma(c, "M30 40h20v14H30Z", "#dfe5ff", 2); raya(c, "M33 44h3M39 44h3M45 44h2M33 49h3M39 49h3M45 49h2", TINTA, 2.5);
    bola(c, 40, 28, 13, 11, "#4b5493"); ojo(c, 35, 27, 4.5, "#c22"); ojo(c, 46, 27, 4.5, "#c22"); ojo(c, 40, 20, 2.6, "#c22");
  },
  adware: (c) => { // guacamaya
    forma(c, "M26 50L6 72l8 2 6-6 2 8 14-18Z", "#1f6fe0"); forma(c, "M24 30c0-16 26-22 32-6 4 14 2 34-14 38-14 0-18-16-18-32Z", "#e5322d");
    forma(c, "M26 34c-14-2-18 8-22 16 10 0 24 4 30-6Z", "#ffc928"); forma(c, "M24 40c-8 2-12 6-14 12 8 0 16 0 20-6Z", "#1f6fe0", 2);
    bola(c, 50, 25, 8, 9, "#fff", 2); ojo(c, 50, 23, 4.5); forma(c, "M56 20c12-2 16 6 14 14-4-4-8-3-14-3Z", "#2b2340"); forma(c, "M56 32c6 0 9 2 9 8-5 0-9-2-9-8Z", "#2b2340", 2); raya(c, "M72 18l6-4M75 26h5", "#ffc928", 3);
  },
  ransomware: (c) => { // fantasma con candado
    forma(c, "M16 66V34C16 6 64 6 64 34v32l-8-7-8 8-8-8-8 8-8-8Z", "#dff3ff"); ojo(c, 32, 28, 6, "#c22"); ojo(c, 50, 28, 6, "#c22"); ceja(c, 31, 19, 3); ceja(c, 51, 19, -3);
    raya(c, "M33 46v-4c0-9 14-9 14 0v4", "#6d6f86", 4); forma(c, "M28 45h24v17H28Z", "#ffc928"); bola(c, 40, 52, 2.6, 2.6, TINTA, 0); raya(c, "M40 53v5");
  },
  smishing: (c) => { // sapo mensajero
    forma(c, "M12 62c-4-12 4-16 10-14M66 62c6-12-2-16-8-14", "#4d9e2f"); bola(c, 40, 50, 26, 18, "#76c944"); bola(c, 40, 56, 17, 10, "#d8f2a0", 0);
    bola(c, 27, 30, 9, 9, "#76c944"); bola(c, 53, 30, 9, 9, "#76c944"); ojo(c, 28, 30, 5.5); ojo(c, 54, 30, 5.5); raya(c, "M24 46c8 7 24 7 32 0");
    forma(c, "M46 4h28v15H60l-6 6v-6h-8Z", "#fff", 2.5); raya(c, "M52 11h16", "#d9264a", 3);
  },
  botnet: (c) => { // robot
    raya(c, "M40 18V7"); bola(c, 40, 6, 4, 4, "#ff4f4f", 2); forma(c, "M22 18h36v24H22Z", "#aab6d8"); forma(c, "M27 24h26v10H27Z", "#1c1b3a", 0); bola(c, 34, 29, 3.5, 3.5, "#ff4f4f", 0); bola(c, 47, 29, 3.5, 3.5, "#ff4f4f", 0);
    forma(c, "M26 44h28v18H26Z", "#7f8dbb"); forma(c, "M12 44h12v8H12ZM56 44h12v8H56Z", "#aab6d8"); forma(c, "M28 62h9v9h-9ZM43 62h9v9h-9Z", "#5c6896"); raya(c, "M33 50h14M33 56h9", "#8ee8ff", 3);
  },
  ingenieria: (c) => { // serpiente hipnotizadora
    raya(c, "M8 64c14 12 24-8 38 0s22 2 20-8-16-8-18-18 4-16 8-18", TINTA, 17); raya(c, "M8 64c14 12 24-8 38 0s22 2 20-8-16-8-18-18 4-16 8-18", "#f28a1e", 11); raya(c, "M8 64c14 12 24-8 38 0s22 2 20-8-16-8-18-18 4-16 8-18", "#ffd23f", 3);
    bola(c, 54, 20, 17, 13, "#f28a1e"); for (const x of [48, 62]) { bola(c, x, 17, 6.5, 6.5, "#fff", 2); bola(c, x, 17, 4, 4, "#7b4bd6", 0); bola(c, x, 17, 1.6, 1.6, "#fff", 0); } raya(c, "M68 26l9 2m0 0l3-3m-3 3l2 4", "#d9264a", 2.5);
  },
  suplantacion: (c) => { // calavera con máscara
    forma(c, "M30 52h18v16H30Z", "#e8e4f2"); raya(c, "M30 57h18M30 62h18M39 52v16", TINTA, 2); forma(c, "M18 28C18 4 62 4 62 28c0 10-5 13-8 16v8H26v-8c-4-3-8-6-8-16Z", "#fbf8ff");
    bola(c, 31, 29, 6, 7, TINTA, 0); forma(c, "M40 12c10-4 22 0 24 6 2 16-4 28-16 30-6-4-8-12-8-20Z", "#ffc39a"); ojo(c, 53, 26, 4.5, "#1f6fe0"); raya(c, "M46 38c4 4 9 3 12-1", "#c2185b", 3); raya(c, "M62 20l10-6", TINTA, 2); raya(c, "M28 48v4M33 48v4", TINTA, 2);
  },
  "fuerza-bruta": (c) => { // ogro de piedra
    forma(c, "M24 56h13v18H22ZM43 56h13l2 18H43Z", "#6f6a80"); forma(c, "M14 30l12-8h28l12 8 2 30H12Z", "#8f8aa3"); forma(c, "M4 34l14-6 4 16-6 18H4ZM76 34l-14-6-4 16 6 18h12Z", "#a5a0ba");
    forma(c, "M24 8l16-5 16 5 2 20-8 8H30l-8-8Z", "#a5a0ba"); ojo(c, 33, 19, 5, "#c22", "#ffe27a"); ojo(c, 48, 19, 5, "#c22", "#ffe27a"); ceja(c, 32, 11, 3); ceja(c, 49, 11, -3); forma(c, "M32 28h16l-3 5H35Z", "#fff", 2);
    raya(c, "M30 44l8 6-4 8M54 40l-5 8", "#5a556b", 2.5); forma(c, "M16 28c6-4 8 2 12-2l-4 8Z", "#57c05a", 0);
  },
  wifi: (c) => { // planta carnívora
    raya(c, "M40 72c-4-10 2-16 0-24", "#2f7a3a", 7); forma(c, "M40 72C20 74 12 64 8 58c14-4 26 2 32 14ZM40 72c20 2 28-8 32-14-14-4-26 2-32 14Z", "#3fa34d");
    forma(c, "M14 34C14 12 66 12 66 34Z", "#c2267a"); forma(c, "M14 38c4 22 48 22 52 0Z", "#e0489a"); forma(c, "M16 34l5 8 5-8 5 8 5-8 5 8 5-8 5 8 5-8 4 8 4-8Z", "#fff", 1.5);
    raya(c, "M30 26c6-7 14-7 20 0M35 30c3-3 7-3 10 0", "#fff", 3); bola(c, 22, 26, 2.5, 2.5, "#ffd23f", 0); bola(c, 58, 26, 2.5, 2.5, "#ffd23f", 0);
  },
  hackeo: (c) => { // jefe encapuchado
    forma(c, "M12 74c0-26 8-34 28-34s28 8 28 34Z", "#2a2456"); forma(c, "M16 40C12 8 34 2 40 2s28 6 24 38c-8 8-40 8-48 0Z", "#3b3278"); forma(c, "M23 34c-2-20 10-24 17-24s19 4 17 24c-6 8-28 8-34 0Z", "#0d0b22", 2);
    forma(c, "M28 24l11 5-9 4ZM52 24l-11 5 9 4Z", "#5dff9b", 0); forma(c, "M20 52h40v18H20Z", "#9aa6d6"); forma(c, "M24 55h32v11H24Z", "#0d2b1c", 2); raya(c, "M28 59h8M28 63h14M46 59h6", "#5dff9b", 2.2); bola(c, 20, 62, 5, 5, "#ffc39a", 2); bola(c, 60, 62, 5, 5, "#ffc39a", 2);
  },
};
const TAMANO: Partial<Record<IdAmenaza, number>> = { spam: 48, adware: 56, phishing: 70, troyano: 72, wifi: 68, "fuerza-bruta": 86, hackeo: 118 };

function rotulo(c: Lapiz, texto: string, x: number, y: number, letra: number, fondo: string, tinta: string) {
  c.font = `800 ${letra}px Nunito, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle";
  const ancho = c.measureText(texto).width + letra;
  c.beginPath(); c.roundRect(x - ancho / 2, y - letra * 0.72, ancho, letra * 1.44, letra * 0.7); c.fillStyle = fondo; c.fill();
  c.fillStyle = tinta; c.fillText(texto, x, y + 1);
}

function enemigo(id: IdAmenaza, nitidez: number, volteado: boolean): Dibujo {
  const lado = TAMANO[id] ?? 60;
  return lienzo(lado, lado, nitidez, (c) => {
    if (volteado) { c.translate(lado, 0); c.scale(-1, 1); }
    c.scale(lado / 80, lado / 80);
    pintores[id](c);
  });
}
function nombre(id: IdAmenaza, texto: string, nitidez: number): Dibujo {
  const letra = id === "hackeo" ? 18 : 13, ancho = texto.length * letra * 0.66 + 22;
  return lienzo(ancho, letra * 1.6, nitidez, (c) => rotulo(c, texto, ancho / 2, letra * 0.8, letra, "#8f1034", "#fff"));
}
/* ---------- jugador: explorador con sombrero y morral ---------- */
const jugador = (nitidez: number, volteado: boolean, pie: number) => lienzo(64, 72, nitidez, (c) => {
  if (volteado) { c.translate(64, 0); c.scale(-1, 1); }
  forma(c, `M${22 - pie} 52h9v14h-10ZM${34 + pie} 52h9l1 14H34Z`, "#2f55c8"); forma(c, `M${19 - pie} 64h12v6H${19 - pie}ZM${33 + pie} 64h12v6H${33 + pie}Z`, "#8a3b1a", 2.5);
  forma(c, "M10 34c0-6 10-6 12-2v20H12Z", "#e07a1f"); forma(c, "M18 34h28v20H18Z", "#19b8a6"); forma(c, "M38 38l14 4-2 7-13-3Z", "#c98a5a", 2.5);
  bola(c, 33, 23, 15, 14, "#c98a5a"); ojo(c, 34, 24, 4); ojo(c, 44, 24, 4); raya(c, "M34 32c3 3 7 3 9 0", TINTA, 2.5);
  forma(c, "M8 16h50c2 5-52 5-50 0Z", "#ffd23f"); forma(c, "M18 15C18-2 48-2 48 15Z", "#ffd23f"); forma(c, "M18 11h30v4H18Z", "#d9264a", 1.5);
});

/* ---------- selva ---------- */
function crearSuelo(): HTMLCanvasElement {
  return lienzo(512, 512, 1, (c) => {
    c.fillStyle = "#3f9b4d"; c.fillRect(0, 0, 512, 512);
    let semilla = 7;
    const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
    // Cada mancha se repite en los bordes para que los cuadros casen sin que se note la unión.
    const repetir = (x: number, y: number, pintar: (x: number, y: number) => void) => { for (const i of [-512, 0, 512]) for (const j of [-512, 0, 512]) pintar(x + i, y + j); };
    for (let i = 0; i < 26; i++) { const r = 24 + azar() * 52, color = i % 3 ? "#48a856" : "#378c46"; repetir(azar() * 512, azar() * 512, (x, y) => bola(c, x, y, r, r * 0.6, color, 0)); }
    for (let i = 0; i < 60; i++) { const h = 6 + azar() * 6; repetir(azar() * 512, azar() * 512, (x, y) => raya(c, `M${x - 4} ${y}l-3 ${-h}M${x} ${y}v${-h - 2}M${x + 4} ${y}l3 ${-h}`, "#2e7d3c", 2)); }
    for (let i = 0; i < 16; i++) { const color = ["#ffd23f", "#ff8ab0", "#ffffff"][i % 3]; repetir(azar() * 512, azar() * 512, (x, y) => { for (const [a, b] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) bola(c, x + a, y + b, 2.6, 2.6, color, 0); bola(c, x, y, 2, 2, "#e07a1f", 0); }); }
  }).imagen;
}
const arboles = (n: number): Dibujo[] => [
  lienzo(150, 170, n, (c) => { // moriche
    bola(c, 75, 160, 34, 8, "rgb(10 50 30 / 0.35)", 0); forma(c, "M69 158c4-34 0-60 2-92h10c0 32 2 58 6 92Z", "#a56a3a");
    for (const g of [-170, -140, -110, -70, -40, -10, 20, 160]) { c.save(); c.translate(76, 62); c.rotate((g * Math.PI) / 180); forma(c, "M0-4C22-20 48-16 66 4 44 0 22 4 0 5Z", "#1f8a4c", 2.5); raya(c, "M4 0C24-9 44-8 58 0", "#46b86a", 2); c.restore(); }
    for (const [x, y] of [[66, 72], [76, 78], [86, 71]]) bola(c, x, y, 6, 6, "#c23b22", 2);
  }),
  lienzo(170, 180, n, (c) => { // ceiba
    bola(c, 85, 170, 46, 9, "rgb(10 50 30 / 0.35)", 0); forma(c, "M54 170c14-10 16-40 16-74h30c0 34 2 64 18 74-12 2-18-4-24-10-4 8-12 8-16 0-6 8-14 12-24 10Z", "#8a5a34");
    for (const [x, y, r, k] of [[48, 78, 34, "#1c7a42"], [122, 78, 34, "#1c7a42"], [85, 50, 44, "#279552"], [66, 40, 18, "#3cb468"], [108, 62, 14, "#3cb468"]] as const) bola(c, x, y, r, r * 0.86, k, k === "#3cb468" ? 0 : 3);
  }),
];
const matas = (n: number): Dibujo[] => [
  lienzo(70, 48, n, (c) => { for (const [d, k] of [["M35 46C6 40 2 22 4 12 22 18 34 30 35 46Z", "#1f8a4c"], ["M35 46c29-6 33-24 31-34C48 18 36 30 35 46Z", "#1f8a4c"], ["M35 46C22 30 24 12 35 2c11 10 13 28 0 44Z", "#2fae63"]]) forma(c, d, k, 2.5); }),
  lienzo(64, 44, n, (c) => { forma(c, "M6 40c-4-14 8-26 20-24 8-10 30-6 30 12 6 4 4 12 0 12Z", "#8d93a8", 2.5); forma(c, "M12 28c4-8 12-10 18-8-6 2-10 6-12 10Z", "#b5bacb", 0); forma(c, "M40 40c2-8 10-10 16-6v6Z", "#57c05a", 0); }),
  lienzo(60, 60, n, (c) => { raya(c, "M30 58V28", "#2f7a3a", 5); for (const g of [0, 72, 144, 216, 288]) { c.save(); c.translate(30, 22); c.rotate((g * Math.PI) / 180); bola(c, 0, -11, 7, 10, "#ff5c8a", 2); c.restore(); } bola(c, 30, 22, 6, 6, "#ffd23f", 2); forma(c, "M30 50c-14 0-18-8-20-12 10 0 18 4 20 12Z", "#2fae63", 2); }),
];

const ficha = (texto: string, n: number) => {
  const ancho = texto.length * 10 + 56;
  return lienzo(ancho, 48, n, (c) => {
    c.beginPath(); c.roundRect(3, 3, ancho - 6, 40, 20); c.fillStyle = "#0b6b4f"; c.fill(); c.lineWidth = 4; c.strokeStyle = "#ffd23f"; c.stroke();
    forma(c, "M25 11c5 3 8 4 12 4 0 11-3 17-12 21-9-4-12-10-12-21 4 0 7-1 12-4Z", "#ffd23f", 0); raya(c, "M20 23l4 4 7-8", "#0b6b4f", 3);
    c.font = "800 17px Nunito, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#fff"; c.fillText(texto, (ancho + 30) / 2, 24, ancho - 54);
  });
};

export function crearDibujos(nitidez: number): Dibujos {
  const n = Math.max(1, Math.min(2, nitidez));
  return {
    enemigos: Object.fromEntries(amenazas.map((a) => [a.id, { derecha: enemigo(a.id, n, false), izquierda: enemigo(a.id, n, true), nombre: nombre(a.id, a.texto, n) }])) as Dibujos["enemigos"],
    jugador: { derecha: [0, 5].map((p) => jugador(n, false, p)), izquierda: [0, 5].map((p) => jugador(n, true, p)) },
    fichas: Object.fromEntries(protecciones.map((p) => [p.id, ficha(p.texto, n)])) as Dibujos["fichas"],
    suelo: crearSuelo(),
    arboles: arboles(n), matas: matas(n),
    // Las balas son los asteriscos que se ven al escribir una clave.
    bala: lienzo(26, 26, n, (c) => { raya(c, "M13 4v18M5 8.500l16 9M5 17.500l16-9", TINTA, 8); raya(c, "M13 4v18M5 8.500l16 9M5 17.500l16-9", "#ffe04a", 4.5); }),
    llave: lienzo(26, 18, n, (c) => { raya(c, "M12 9h11M20 9v5M16 9v4", TINTA, 6); raya(c, "M12 9h11M20 9v5M16 9v4", "#8ee8ff", 3); bola(c, 8, 9, 5, 5, "#8ee8ff", 2); bola(c, 8, 9, 1.8, 1.8, TINTA, 0); }),
    orbe: lienzo(34, 36, n, (c) => { forma(c, "M17 3c5 3 9 4 13 4 0 14-4 21-13 26C8 28 4 21 4 7c4 0 8-1 13-4Z", "#3fd0ff"); raya(c, "M11 17l5 5 8-10", "#fff", 3.5); }),
    humo: lienzo(48, 48, n, (c) => { for (const [x, y, r] of [[24, 24, 13], [12, 20, 8], [36, 20, 8], [17, 35, 8], [32, 35, 9]]) bola(c, x, y, r, r, "#fffbe0", 0); }),
  };
}
