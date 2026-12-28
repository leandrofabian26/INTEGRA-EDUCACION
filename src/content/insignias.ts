import { Anchor, Brain, Flame, Shield, Sparkles, Trophy, Waves, Sailboat, type LucideIcon } from "lucide-react";

export type IdInsignia = "primera-pareja" | "racha-3" | "bolsillo-lleno" | "gran-memoria"
  | "primer-puerto" | "remo-firme" | "mitad-del-rio" | "guardian-del-rio";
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
  { id: "remo-firme", titulo: "Remo firme", como: "Termina un nivel con los 3 corazones llenos.", icono: Shield, color: "linear-gradient(160deg, #FF8A3D, #D9264A)" },
  { id: "mitad-del-rio", titulo: "Mitad del camino", como: "Supera el nivel 5 de la ruta de las alertas.", icono: Waves, color: "linear-gradient(160deg, #B06BFF, #5B3BE8)" },
  { id: "guardian-del-rio", titulo: "Guardián del Guaviare", como: "Supera los 10 niveles de la ruta de las alertas.", icono: Sailboat, color: "linear-gradient(160deg, #57C05A, #0E6B4F)" },
];
