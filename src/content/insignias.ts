import { Anchor, Brain, Compass, Eye, Flame, Lightbulb, Lock, Medal, Search, Shield, Sparkles, Swords, Trophy, Waves, Sailboat, type LucideIcon } from "lucide-react";

export type IdInsignia = "primera-pareja" | "racha-3" | "bolsillo-lleno" | "gran-memoria"
  | "primer-puerto" | "remo-firme" | "mitad-del-rio" | "guardian-del-rio"
  | "explorador-selva" | "caza-amenazas" | "mente-protegida" | "guardian-datos"
  | "ojo-curioso" | "lupa-de-plata" | "cabeza-propia" | "detective-verdad";
export type Insignia = { id: IdInsignia; titulo: string; como: string; icono: LucideIcon; color: string };

export const INTENTOS_GRAN_MEMORIA = 40;

export const insignias: Insignia[] = [
  { id: "primera-pareja", titulo: "Primera pareja", como: "Encuentra tu primera pareja.", icono: Sparkles, color: "linear-gradient(160deg, #FFB03A, #FF5C8A)" },
  { id: "racha-3", titulo: "En racha", como: "Encuentra 3 parejas seguidas sin fallar.", icono: Flame, color: "linear-gradient(160deg, #FF8A3D, #D9264A)" },
  { id: "bolsillo-lleno", titulo: "Bolsillo lleno", como: "Encuentra las 15 parejas.", icono: Trophy, color: "linear-gradient(160deg, #35D6C6, #1A6FE0)" },
  { id: "gran-memoria", titulo: "Gran memoria", como: `Termina el juego en ${INTENTOS_GRAN_MEMORIA} intentos o menos.`, icono: Brain, color: "linear-gradient(160deg, #B06BFF, #5B3BE8)" },
];

/* Las del juego de Desconocidos en los videojuegos (canoa y bicicleta). */
export const insigniasRio: Insignia[] = [
  { id: "primer-puerto", titulo: "Primer puerto", como: "Llega al puerto seguro por primera vez.", icono: Anchor, color: "linear-gradient(160deg, #35D6C6, #1A6FE0)" },
  { id: "remo-firme", titulo: "Remo firme", como: "Termina un nivel con el corazón lleno.", icono: Shield, color: "linear-gradient(160deg, #FF8A3D, #D9264A)" },
  { id: "mitad-del-rio", titulo: "Mitad del camino", como: "Supera el nivel 5 de la ruta de las alertas.", icono: Waves, color: "linear-gradient(160deg, #B06BFF, #5B3BE8)" },
  { id: "guardian-del-rio", titulo: "Guardián del Guaviare", como: "Supera los 10 niveles de la ruta de las alertas.", icono: Sailboat, color: "linear-gradient(160deg, #57C05A, #0E6B4F)" },
];

/* Las del juego de Mis datos personales (la selva de los datos). */
export const insigniasSelva: Insignia[] = [
  { id: "explorador-selva", titulo: "Explorador de la selva", como: "Aguanta 2 minutos en la selva de los datos.", icono: Compass, color: "linear-gradient(160deg, #57C05A, #0E6B4F)" },
  { id: "caza-amenazas", titulo: "Cazador de amenazas", como: "Saca a 400 enemigos en una sola partida.", icono: Swords, color: "linear-gradient(160deg, #FF8A3D, #D9264A)" },
  { id: "mente-protegida", titulo: "Mente protegida", como: "Llega al final y responde bien todas las pausas.", icono: Lightbulb, color: "linear-gradient(160deg, #FFB03A, #FF5C8A)" },
  { id: "guardian-datos", titulo: "Guardián de los datos", como: "Aguanta los 5 minutos completos.", icono: Lock, color: "linear-gradient(160deg, #35D6C6, #1A6FE0)" },
];

/* Las del concurso de Noticias falsas (¿Quién quiere ser detective?). */
export const insigniasConcurso: Insignia[] = [
  { id: "ojo-curioso", titulo: "Ojo curioso", como: "Responde bien 5 preguntas en una partida del concurso.", icono: Eye, color: "linear-gradient(160deg, #FFB03A, #FF5C8A)" },
  { id: "lupa-de-plata", titulo: "Lupa de plata", como: "Responde bien 10 preguntas en una partida del concurso.", icono: Search, color: "linear-gradient(160deg, #35D6C6, #1A6FE0)" },
  { id: "cabeza-propia", titulo: "Cabeza propia", como: "Responde bien 5 preguntas o más sin usar ninguna ayuda.", icono: Brain, color: "linear-gradient(160deg, #57C05A, #0E6B4F)" },
  { id: "detective-verdad", titulo: "Detective de la verdad", como: "Responde bien las 15 preguntas del concurso.", icono: Medal, color: "linear-gradient(160deg, #B06BFF, #5B3BE8)" },
];
