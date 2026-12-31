/*
  Almacén local de Navega Seguro (IndexedDB). Nada sale de este equipo.
  - usuarios: usuario inventado, clave protegida y avance por los niveles. Sin nombre, correo ni edad.
  - eventos: registro de uso para la investigación (exportable a CSV)
  - juegos: partida en curso, puntos e insignias por estudiante
  - ajustes: la clave del docente
*/
import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import { juegoPasado, ORDEN_MODULOS, progresoConcursoVacio, progresoModuloVacio, progresoRioVacio, progresoSelvaVacio, progresoVacio, type Camino, type IdModulo, type ProgresoModulo, type ProgresoConcurso, type ProgresoJuego, type ProgresoRio, type ProgresoSelva } from "./progresos";
import { errorDeClave, errorDeUsuario, normalizarUsuario, USUARIO_DOCENTE } from "./acceso";

type Secreto = { sal: string; claveHash: string; fallos: number; bloqueadoHasta: number };
export type Usuario = Secreto & { usuario: string; creadoEn: string; modulos?: Partial<Record<IdModulo, ProgresoModulo>> };
export type Evento = { id?: number; usuario: string; tipo: string; detalle: string; fecha: string; enLinea: boolean };
export type Resultado = { ok: true } | { ok: false; error: string };

/* Lo que guarda cada juego. */
type Progresos = { ciberacoso: ProgresoJuego; desconocidos: ProgresoRio; datos: ProgresoSelva; desinformacion: ProgresoConcurso };
export type FilaJuego = { [J in keyof Progresos]: Progresos[J] & { clave: string; usuario: string; juego: J } }[keyof Progresos];
const vacios: { [J in keyof Progresos]: () => Progresos[J] } = { ciberacoso: progresoVacio, desconocidos: progresoRioVacio, datos: progresoSelvaVacio, desinformacion: progresoConcursoVacio };

interface Esquema extends DBSchema {
  usuarios: { key: string; value: Usuario };
  eventos: { key: number; value: Evento };
  juegos: { key: string; value: FilaJuego };
  ajustes: { key: string; value: Secreto & { id: string } };
}

let bd: Promise<IDBPDatabase<Esquema>> | null = null;

function abrir() {
  if (!bd) {
    bd = openDB<Esquema>("navega-seguro", 2, {
      upgrade(db, versionAnterior) {
        if (versionAnterior < 1) {
          db.createObjectStore("usuarios", { keyPath: "usuario" });
          db.createObjectStore("eventos", { keyPath: "id", autoIncrement: true });
          db.createObjectStore("ajustes", { keyPath: "id" });
        }
        if (versionAnterior < 2) db.createObjectStore("juegos", { keyPath: "clave" });
      },
    });
  }
  return bd;
}

const ahora = () => new Date().toISOString();

/* ---------- claves ---------- */
const FALLOS_PERMITIDOS = 5;
const ESPERA_MS = 30_000;
const hex = (b: Uint8Array) => Array.from(b).map((x) => x.toString(16).padStart(2, "0")).join("");

/* Solo existe en https o en localhost; sin él no se puede proteger una clave. */
export const accesoDisponible = () => Boolean(globalThis.crypto?.subtle);

async function calcularHash(clave: string, sal: string): Promise<string> {
  const texto = new TextEncoder();
  const base = await crypto.subtle.importKey("raw", texto.encode(clave), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: texto.encode(sal), iterations: 100_000 }, base, 256);
  return hex(new Uint8Array(bits));
}

async function crearSecreto(clave: string): Promise<Secreto> {
  const sal = hex(crypto.getRandomValues(new Uint8Array(16)));
  return { sal, claveHash: await calcularHash(clave, sal), fallos: 0, bloqueadoHasta: 0 };
}

/* Revisa la clave y devuelve los contadores que hay que guardar. */
async function revisarSecreto(s: Secreto, clave: string): Promise<{ resultado: Resultado; cambios: Pick<Secreto, "fallos" | "bloqueadoHasta"> }> {
  const falta = s.bloqueadoHasta - Date.now();
  if (falta > 0) {
    return {
      resultado: { ok: false, error: `Fueron muchos intentos. Espera ${Math.ceil(falta / 1000)} segundos y prueba otra vez.` },
      cambios: { fallos: s.fallos, bloqueadoHasta: s.bloqueadoHasta },
    };
  }
  if (s.claveHash === (await calcularHash(clave, s.sal))) return { resultado: { ok: true }, cambios: { fallos: 0, bloqueadoHasta: 0 } };
  const fallos = s.fallos + 1;
  const bloquear = fallos >= FALLOS_PERMITIDOS;
  return {
    resultado: { ok: false, error: bloquear ? "Fueron muchos intentos. Espera 30 segundos y prueba otra vez." : "El usuario o la clave no coinciden. Revisa y prueba otra vez." },
    cambios: { fallos: bloquear ? 0 : fallos, bloqueadoHasta: bloquear ? Date.now() + ESPERA_MS : 0 },
  };
}

/*
  ---------- sesión ----------
  Se borra al cerrar la pestaña: los computadores del colegio se comparten y
  así nadie queda dentro de la cuenta de otra persona.
*/
const CLAVE_SESION = "navega-seguro:sesion";
export const sesionActual = (): string | null => sessionStorage.getItem(CLAVE_SESION);
export const iniciarSesion = (usuario: string) => sessionStorage.setItem(CLAVE_SESION, usuario);
export const cerrarSesion = () => sessionStorage.removeItem(CLAVE_SESION);

/* Con la cuenta del docente todo está abierto: niveles, exámenes y los 10 tramos del río. */
export const esDocente = () => sesionActual() === USUARIO_DOCENTE;

/* ---------- usuarios ---------- */
export async function crearUsuario(nombre: string, clave: string): Promise<Resultado> {
  const error = errorDeUsuario(nombre) ?? errorDeClave(clave);
  if (error) return { ok: false, error };
  const nuevo: Usuario = { usuario: normalizarUsuario(nombre), creadoEn: ahora(), ...(await crearSecreto(clave)) };
  try {
    await (await abrir()).add("usuarios", nuevo); // add falla si el usuario ya existe
    return { ok: true };
  } catch (e) {
    if (e instanceof DOMException && e.name === "ConstraintError") return { ok: false, error: "Ese usuario ya está ocupado. Prueba con otro." };
    throw e;
  }
}

export async function validarUsuario(nombre: string, clave: string): Promise<Resultado> {
  const db = await abrir();
  const u = await db.get("usuarios", normalizarUsuario(nombre));
  if (!u) return { ok: false, error: "El usuario o la clave no coinciden. Revisa y prueba otra vez." };
  const { resultado, cambios } = await revisarSecreto(u, clave);
  await db.put("usuarios", { ...u, ...cambios });
  return resultado;
}

export async function obtenerUsuario(usuario: string) {
  return (await abrir()).get("usuarios", usuario);
}

export async function listarUsuarios(): Promise<Usuario[]> {
  return (await (await abrir()).getAll("usuarios")).filter((u) => u.usuario !== USUARIO_DOCENTE);
}

export async function cambiarClave(usuario: string, clave: string): Promise<Resultado> {
  const error = errorDeClave(clave);
  if (error) return { ok: false, error };
  const secreto = await crearSecreto(clave);
  const db = await abrir();
  const u = await db.get("usuarios", usuario);
  if (!u) return { ok: false, error: "Ese usuario no existe en este equipo." };
  await db.put("usuarios", { ...u, ...secreto });
  return { ok: true };
}

/* ---------- docente ---------- */
export async function hayDocente(): Promise<boolean> {
  return Boolean(await (await abrir()).get("ajustes", "docente"));
}

export async function crearDocente(clave: string): Promise<Resultado> {
  if (clave.length < 8) return { ok: false, error: "La clave del docente debe tener al menos 8 caracteres." };
  const secreto = await crearSecreto(clave);
  await (await abrir()).add("ajustes", { id: "docente", ...secreto });
  return { ok: true };
}

export async function validarDocente(clave: string): Promise<Resultado> {
  const db = await abrir();
  const d = await db.get("ajustes", "docente");
  if (!d) return { ok: false, error: "Todavía no hay una clave de docente en este equipo." };
  const { resultado, cambios } = await revisarSecreto(d, clave);
  await db.put("ajustes", { ...d, ...cambios });
  return resultado;
}

/* Entra a revisar la app. Se llama solo después de comprobar la clave del docente. */
export async function entrarComoDocente() {
  const db = await abrir();
  if (!(await db.get("usuarios", USUARIO_DOCENTE))) {
    await db.put("usuarios", { usuario: USUARIO_DOCENTE, creadoEn: ahora(), sal: "", claveHash: "", fallos: 0, bloqueadoHasta: 0 });
  }
  iniciarSesion(USUARIO_DOCENTE);
}

/* ---------- juegos ---------- */
export async function leerProgreso<J extends keyof Progresos>(usuario: string, juego: J): Promise<Progresos[J]> {
  return ((await (await abrir()).get("juegos", `${usuario}|${juego}`)) as unknown as Progresos[J] | undefined) ?? vacios[juego]();
}

export async function guardarProgreso<J extends keyof Progresos>(usuario: string, juego: J, progreso: Progresos[J]) {
  await (await abrir()).put("juegos", { ...progreso, clave: `${usuario}|${juego}`, usuario, juego } as FilaJuego);
}

export async function listarProgresos(): Promise<FilaJuego[]> {
  return (await abrir()).getAll("juegos");
}

/* ---------- niveles: material, examen e insignia ---------- */
/* Va dentro de `usuarios` para no cambiar la versión de la base de datos. */
export async function guardarModulo(usuario: string, id: IdModulo, cambios: Partial<ProgresoModulo>) {
  const tx = (await abrir()).transaction("usuarios", "readwrite");
  const u = await tx.store.get(usuario);
  if (u) await tx.store.put({ ...u, modulos: { ...u.modulos, [id]: { ...progresoModuloVacio(), ...u.modulos?.[id], ...cambios } } });
  await tx.done;
}

export async function leerCamino(usuario: string): Promise<Camino> {
  const guardado = (await obtenerUsuario(usuario))?.modulos;
  const juegos = await Promise.all(ORDEN_MODULOS.map((id) => leerProgreso(usuario, id)));
  let abierto = true; // el primero siempre lo está
  return Object.fromEntries(ORDEN_MODULOS.map((id, i) => {
    const paso = { ...progresoModuloVacio(), ...guardado?.[id], juego: juegoPasado(id, juegos[i]), abierto: abierto || usuario === USUARIO_DOCENTE };
    abierto = paso.aprobado;
    return [id, paso];
  })) as Camino;
}

/* ---------- eventos (registro de uso) ---------- */
export async function registrarEvento(usuario: string, tipo: string, detalle = "") {
  if (usuario === USUARIO_DOCENTE) return; // el registro es solo de los estudiantes
  try {
    await (await abrir()).add("eventos", { usuario, tipo, detalle, fecha: ahora(), enLinea: navigator.onLine });
  } catch { /* el registro nunca debe interrumpir al estudiante */ }
}

export async function leerEventos(): Promise<Evento[]> {
  return (await abrir()).getAll("eventos");
}

export function eventosACSV(eventos: Evento[]): string {
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const filas = eventos.map((e) => [e.fecha, e.usuario, e.tipo, e.detalle, e.enLinea ? "con conexión" : "sin conexión"].map(esc).join(";"));
  return ["fecha;usuario;evento;detalle;conexion", ...filas].join("\n");
}
