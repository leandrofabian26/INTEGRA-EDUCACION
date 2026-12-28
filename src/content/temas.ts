/*
  Temas de Navega Seguro. Por ahora solo se anuncian en Inicio:
  las historias para decidir de cada tema se construyen en la siguiente etapa.
*/
import { Gamepad2, HeartHandshake, KeyRound, Newspaper, type LucideIcon } from "lucide-react";

export type Tema = { id: string; titulo: string; pregunta: string; icono: LucideIcon };

export const temas: Tema[] = [
  { id: "ciberacoso", titulo: "Ciberacoso", pregunta: "¿Qué haces si se burlan de alguien en un grupo?", icono: HeartHandshake },
  { id: "desconocidos", titulo: "Desconocidos en los videojuegos", pregunta: "¿Qué haces si un jugador que no conoces quiere saber de ti?", icono: Gamepad2 },
  { id: "datos", titulo: "Mis datos personales", pregunta: "¿Qué puedes contar en internet y qué es mejor guardar?", icono: KeyRound },
  { id: "desinformacion", titulo: "Noticias falsas", pregunta: "¿Cómo sabes si algo que te llegó es verdad?", icono: Newspaper },
];
