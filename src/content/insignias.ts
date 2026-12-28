import { Brain, Flame, Sparkles, Trophy, type LucideIcon } from "lucide-react";

export type IdInsignia = "primera-pareja" | "racha-3" | "bolsillo-lleno" | "gran-memoria";
export type Insignia = { id: IdInsignia; titulo: string; como: string; icono: LucideIcon };

export const INTENTOS_GRAN_MEMORIA = 75;

export const insignias: Insignia[] = [
  { id: "primera-pareja", titulo: "Primera pareja", como: "Encuentra tu primera pareja.", icono: Sparkles },
  { id: "racha-3", titulo: "En racha", como: "Encuentra 3 parejas seguidas sin fallar.", icono: Flame },
  { id: "bolsillo-lleno", titulo: "Bolsillo lleno", como: "Encuentra las 25 parejas.", icono: Trophy },
  { id: "gran-memoria", titulo: "Gran memoria", como: `Termina el juego en ${INTENTOS_GRAN_MEMORIA} intentos o menos.`, icono: Brain },
];
