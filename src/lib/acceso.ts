/*
  Reglas del acceso fácil: un usuario inventado (nunca el nombre real) y una
  clave de 4 números. Aquí solo hay reglas; guardar es tarea de almacen.ts.
*/
export const LARGO_CLAVE = 4;

const ANIMALES = [
  "jaguar", "delfin", "tucan", "colibri", "tortuga", "nutria", "mono", "aguila",
  "iguana", "venado", "garza", "puma", "danta", "loro", "rana", "buho",
];

/* "  Delfín27 " y "delfin27" son el mismo usuario. */
export function normalizarUsuario(texto: string): string {
  return texto.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/*
  Cuenta con la que el docente revisa todo sin candados. No tiene clave propia:
  se entra desde /docente. El espacio y las mayúsculas impiden que un
  estudiante cree un usuario igual.
*/
export const USUARIO_DOCENTE = "Docente Águila";
export const pareceDocente = (texto: string) => ["docente", "docenteaguila"].includes(normalizarUsuario(texto).replace(/\s/g, ""));

export function sugerirUsuario(): string {
  const animal = ANIMALES[Math.floor(Math.random() * ANIMALES.length)];
  return `${animal}${10 + Math.floor(Math.random() * 90)}`;
}

export function errorDeUsuario(texto: string): string | null {
  const u = normalizarUsuario(texto);
  if (!u) return "Falta tu usuario. Escribe uno o toca «Dame una idea».";
  if (u.length < 3) return "Tu usuario debe tener al menos 3 letras o números.";
  if (u.length > 15) return "Tu usuario es muy largo. Usa máximo 15 letras o números.";
  if (!/^[a-z0-9]+$/.test(u)) return "Usa solo letras y números, sin espacios. Por ejemplo: jaguar27";
  if (u.startsWith("docente")) return "Ese nombre es para los docentes. Inventa otro, por ejemplo: jaguar27";
  if (/^\d+$/.test(u)) return "Agrega alguna letra. No uses tu número de documento ni tu teléfono.";
  return null;
}

export function errorDeClave(clave: string): string | null {
  if (!clave) return "Falta tu clave. Inventa 4 números.";
  if (!/^\d{4}$/.test(clave)) return "Tu clave debe tener 4 números.";
  const muyFacil = /^(\d)\1{3}$/.test(clave) || "0123456789".includes(clave) || "9876543210".includes(clave);
  if (muyFacil) return "Esa clave es muy fácil de adivinar. Prueba con otros 4 números.";
  return null;
}
