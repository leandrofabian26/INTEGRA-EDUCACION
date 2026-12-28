/*
  Secciones de Navega Seguro. Cada una tiene su propio juego.
  Las que no tienen `ruta` todavía aparecen como «Muy pronto».
*/
import { Gamepad2, HeartHandshake, KeyRound, Newspaper, type LucideIcon } from "lucide-react";

export type Tema = { id: string; titulo: string; pregunta: string; icono: LucideIcon; ruta?: string };

export const temas: Tema[] = [
  { id: "ciberacoso", titulo: "Ciberacoso", pregunta: "¿Qué haces si se burlan de alguien en un grupo?", icono: HeartHandshake, ruta: "/juegos/ciberacoso" },
  { id: "desconocidos", titulo: "Desconocidos en los videojuegos", pregunta: "¿Qué haces si un jugador que no conoces quiere saber de ti?", icono: Gamepad2 },
  { id: "datos", titulo: "Mis datos personales", pregunta: "¿Qué puedes contar en internet y qué es mejor guardar?", icono: KeyRound },
  { id: "desinformacion", titulo: "Noticias falsas", pregunta: "¿Cómo sabes si algo que te llegó es verdad?", icono: Newspaper },
];
