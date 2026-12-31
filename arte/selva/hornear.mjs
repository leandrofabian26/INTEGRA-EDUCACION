/*
  Fabrica las imágenes del juego de la selva (src/assets/selva).
  Uso: node arte/selva/hornear.mjs   y abrir http://localhost:8093 en un navegador con tarjeta gráfica.
*/
import { createServer } from "node:http";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const aqui = import.meta.dirname, salida = path.join(aqui, "../../src/assets/selva");
const tipos = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8" };
const permitidos = new Set(["atlas.webp", "suelo.webp", "medidas.json"]);
await mkdir(salida, { recursive: true });

createServer(async (pide, da) => {
  const nombre = path.basename(new URL(pide.url, "http://localhost").pathname) || "index.html";
  try {
    if (pide.method === "POST") {
      if (!permitidos.has(nombre)) throw new Error("nombre no permitido");
      const partes = [];
      for await (const p of pide) partes.push(p);
      await writeFile(path.join(salida, nombre), Buffer.concat(partes));
      da.end("guardado");
      return;
    }
    const texto = await readFile(path.join(aqui, nombre));
    da.writeHead(200, { "content-type": tipos[path.extname(nombre)] ?? "text/plain", "cache-control": "no-store" }).end(texto);
  } catch (e) { da.writeHead(404).end(String(e.message)); }
}).listen(8093, "127.0.0.1", () => console.log("Abre http://localhost:8093"));
