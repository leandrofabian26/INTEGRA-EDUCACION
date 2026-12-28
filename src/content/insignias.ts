import { Brain, Flame, Sparkles, Trophy, type LucideIcon } from "lucide-react";

export type IdInsignia = "primera-pareja" | "racha-3" | "bolsillo-lleno" | "gran-memoria";
export type Insignia = { id: IdInsignia; titulo: string; como: string; icono: LucideIcon; color: string };

export const INTENTOS_GRAN_MEMORIA = 75;

export const insignias: Insignia[] = [
  { id: "primera-pareja", titulo: "Primera pareja", como: "Encuentra tu primera pareja.", icono: Sparkles, color: "linear-gradient(160deg, #FFB03A, #FF5C8A)" },
  { id: "racha-3", titulo: "En racha", como: "Encuentra 3 parejas seguidas sin fallar.", icono: Flame, color: "linear-gradient(160deg, #FF8A3D, #D9264A)" },
  { id: "bolsillo-lleno", titulo: "Bolsillo lleno", como: "Encuentra las 25 parejas.", icono: Trophy, color: "linear-gradient(160deg, #35D6C6, #1A6FE0)" },
  { id: "gran-memoria", titulo: "Gran memoria", como: `Termina el juego en ${INTENTOS_GRAN_MEMORIA} intentos o menos.`, icono: Brain, color: "linear-gradient(160deg, #B06BFF, #5B3BE8)" },
];
