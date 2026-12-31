import { esculpir } from "./comun.js";
import { enemigos, jugadores } from "./personajes.js";
import { objetos, pintados, plantas, suelo } from "./selva.js";

/* N: puntos de imagen por cada punto del mundo del juego. `mundo`: puntos del mundo por unidad de la figura. */
const N = 1.65, LADO = 2048, LADO_SUELO = 1024;
const TAMANO = { virus: 34, spam: 31, spyware: 35, phishing: 35, gusano: 33, troyano: 36, keylogger: 34, adware: 33, ransomware: 35, smishing: 33, botnet: 32, ingenieria: 35, suplantacion: 35, "fuerza-bruta": 40, wifi: 36, hackeo: 51 };
const mesa = document.getElementById("mesa");
const todos = [...jugadores.map((f) => ({ ...f, mundo: 37 })), ...enemigos.map((f) => ({ ...f, mundo: TAMANO[f.id] })), ...plantas, ...objetos];
const mostrar = (o) => { const c = document.createElement("canvas"); c.width = o.width; c.height = o.height; c.getContext("2d").drawImage(o, 0, 0); mesa.append(c); };
const respirar = () => new Promise((r) => { const m = new MessageChannel(); m.port1.onmessage = r; m.port2.postMessage(0); });

/* Para revisar: muestra las figuras pedidas en varios momentos de su animación. */
window.ver = async (ids, u = 100, fases = [0, 0.25, 0.5, 0.75]) => {
  mesa.replaceChildren();
  const errores = [];
  for (const f of todos.filter((x) => ids.includes(x.id))) {
    for (const t of fases) {
      try { mostrar(await esculpir(f, u, t)); await respirar(); } catch (e) { errores.push(e.message.slice(0, 500)); break; }
    }
  }
  return errores.length ? errores : "bien";
};
window.verPintados = () => { mesa.replaceChildren(); pintados(N).forEach((p) => mostrar(p.imagen)); mostrar(suelo(LADO_SUELO)); return "bien"; };

/* Quita lo transparente de los lados. */
function recortar(o) {
  const { width: w, height: h } = o, d = o.getContext("2d").getImageData(0, 0, w, h).data;
  let x0 = w, x1 = -1, y0 = h, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 6) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
const enviar = async (nombre, cuerpo) => { const r = await fetch(nombre, { method: "POST", body: cuerpo }); if (!r.ok) throw new Error(await r.text()); };

/* Esculpe todo, lo acomoda en una sola imagen y lo guarda con sus medidas. El avance queda en window.avance. */
window.hornear = async (calidad = 0.74) => {
  window.avance = "empezando";
  const piezas = [];
  for (const f of todos) {
    const u = f.mundo * N, total = f.cuadros ?? 1, lista = [];
    for (let i = 0; i < total; i++) lista.push(await esculpir(f, u, i / total));
    if (f.id.startsWith("jugador")) lista.push(await esculpir(f, u, 0.05, true), await esculpir(f, u, 0.5, true));
    lista.forEach((imagen, i) => piezas.push({ id: f.id, i, imagen, ancla: [-f.vista[0] * u, f.vista[3] * u], r: recortar(imagen) }));
    window.avance = f.id;
    await respirar();
  }
  for (const p of pintados(N)) piezas.push({ ...p, i: 0, r: recortar(p.imagen) });

  const orden = [...piezas].sort((a, b) => b.r.h - a.r.h);
  let x = 1, y = 1, fila = 0;
  for (const p of orden) {
    if (x + p.r.w + 2 > LADO) { x = 1; y += fila + 2; fila = 0; }
    p.x = x; p.y = y; x += p.r.w + 2; fila = Math.max(fila, p.r.h);
  }
  const alto = y + fila + 1, atlas = new OffscreenCanvas(LADO, alto), c = atlas.getContext("2d"), figuras = {};
  for (const p of piezas) {
    c.drawImage(p.imagen, p.r.x, p.r.y, p.r.w, p.r.h, p.x, p.y, p.r.w, p.r.h);
    // [x, y, ancho, alto] en la imagen, y dónde queda el punto de apoyo dentro del recorte.
    (figuras[p.id] ??= [])[p.i] = [p.x, p.y, p.r.w, p.r.h, Math.round(p.ancla[0] - p.r.x), Math.round(p.ancla[1] - p.r.y)];
  }
  const imagen = await atlas.convertToBlob({ type: "image/webp", quality: calidad });
  const pasto = await suelo(LADO_SUELO).convertToBlob({ type: "image/webp", quality: 0.62 });
  await enviar("atlas.webp", imagen); await enviar("suelo.webp", pasto);
  await enviar("medidas.json", JSON.stringify({ n: N, atlas: [LADO, alto], figuras }));
  mesa.replaceChildren(); mostrar(atlas);
  return (window.avance = `listo: ${LADO}x${alto}, atlas ${Math.round(imagen.size / 1024)} KB, suelo ${Math.round(pasto.size / 1024)} KB`);
};
