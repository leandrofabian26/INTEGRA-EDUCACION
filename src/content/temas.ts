/*
  Secciones de Navega Seguro. Cada una tiene su propio juego.
  Las que no tienen `ruta` todavía aparecen como «Muy pronto».
*/
export type Tema = { id: string; titulo: string; pregunta: string; color: string; ruta?: string };

export const temas: Tema[] = [
  { id: "ciberacoso", titulo: "Ciberacoso", pregunta: "¿Qué haces si se burlan de alguien en un grupo?", color: "linear-gradient(160deg, #FFB03A, #FF5C8A)", ruta: "/juegos/ciberacoso" },
  { id: "desconocidos", titulo: "Desconocidos en los videojuegos", pregunta: "¿Qué haces si un jugador que no conoces quiere saber de ti?", color: "linear-gradient(160deg, #B06BFF, #5B4BEF)" },
  { id: "datos", titulo: "Mis datos personales", pregunta: "¿Qué puedes contar en internet y qué es mejor guardar?", color: "linear-gradient(160deg, #35D6C6, #1A8FE0)" },
  { id: "desinformacion", titulo: "Noticias falsas", pregunta: "¿Cómo sabes si algo que te llegó es verdad?", color: "linear-gradient(160deg, #FFD23F, #FF8A3D)" },
];
