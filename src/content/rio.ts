/*
  Textos y dificultad del juego del río (Desconocidos en los videojuegos).
  Para cambiar un letrero, un consejo o el tiempo de un nivel, basta con editar este archivo.
  Los letreros de los árboles deben ser cortos: máximo 2 palabras largas o 18 letras.
*/
export type Letrero = { id: string; texto: string; significado: string };

/* Lo que traen escrito los árboles caídos: hay que esquivarlos. */
export const riesgos: Letrero[] = [
  { id: "ciberacoso", texto: "Ciberacoso", significado: "Molestar o humillar a alguien una y otra vez por internet. Guarda pruebas y cuéntalo." },
  { id: "grooming", texto: "Grooming", significado: "Un adulto se hace pasar por amigo en internet para ganarse tu confianza y hacerte daño." },
  { id: "perfil-falso", texto: "Perfil falso", significado: "Alguien usa una foto o una edad que no es la suya. Un avatar no muestra quién es de verdad." },
  { id: "pide-datos", texto: "Pide tus datos", significado: "Quiere saber dónde vives o en qué colegio estudias. Habla solo del juego." },
  { id: "estas-solo", texto: "¿Estás solo?", significado: "Si un desconocido pregunta si estás solo, es una señal de alerta. No le respondas." },
  { id: "regalos", texto: "Regalos trampa", significado: "Ofrece monedas o skins gratis, pero después pide algo a cambio." },
  { id: "otro-chat", texto: "Vamos a otro chat", significado: "Quiere sacarte del juego para hablar donde nadie más vea. Quédate en el juego." },
  { id: "secreto", texto: "No le cuentes a nadie", significado: "Quien te pide guardar un secreto así no te está cuidando. Ese secreto sí se cuenta." },
  { id: "pide-fotos", texto: "Pide fotos", significado: "No mandes fotos ni prendas la cámara para alguien que no conoces en persona." },
  { id: "pide-clave", texto: "Pide tu clave", significado: "Nadie necesita tu clave para jugar contigo ni para darte un premio." },
  { id: "enlace", texto: "Enlace raro", significado: "Puede llevarte a una página que roba tu cuenta. No lo abras." },
  { id: "verse", texto: "Quiere verte", significado: "Nunca vayas a encontrarte con alguien que solo conoces por internet. Cuéntaselo a un adulto." },
  { id: "chantaje", texto: "Chantaje", significado: "Amenaza con contar o publicar algo si no le haces caso. No cedas y pide ayuda enseguida." },
];

/* Lo que traen los salvavidas: hay que recogerlos. */
export const protecciones: Letrero[] = [
  { id: "bloquear", texto: "Bloquear", significado: "Esa cuenta ya no puede escribirte." },
  { id: "contar", texto: "Contarle a un adulto", significado: "Un adulto de confianza te escucha y te ayuda." },
  { id: "pruebas", texto: "Guardar pruebas", significado: "Toma una captura del chat antes de bloquear." },
  { id: "no-responder", texto: "No responder", significado: "No tienes que dar explicaciones." },
  { id: "reportar", texto: "Reportar", significado: "Así el juego puede revisar esa cuenta." },
];

export type NivelRio = {
  nombre: string;
  segundos: number;   // cuenta atrás hasta el puerto
  velocidad: number;  // qué tan rápido baja el río
  separacion: number; // segundos entre un árbol y el siguiente
  dobles: number;     // de 0 a 1: cuántos árboles tapan dos de los tres caminos
  nuevos: string[];   // riesgos que aparecen por primera vez
  consejo: string;    // lo que se aprende al llegar al puerto
};

export const nivelesRio: NivelRio[] = [
  { nombre: "Aguas tranquilas", segundos: 25, velocidad: 11, separacion: 2.7, dobles: 0, nuevos: ["ciberacoso", "grooming"], consejo: "En los juegos en línea puedes divertirte mucho. Habla solo del juego, nunca de tu vida privada." },
  { nombre: "El avatar misterioso", segundos: 28, velocidad: 12, separacion: 2.5, dobles: 0.1, nuevos: ["perfil-falso"], consejo: "Alguien puede decir que tiene 12 años y ser un adulto. Un avatar no prueba quién es." },
  { nombre: "Preguntas curiosas", segundos: 30, velocidad: 13, separacion: 2.35, dobles: 0.2, nuevos: ["pide-datos", "estas-solo"], consejo: "Tu casa, tu colegio y si estás solo no se cuentan. Puedes decir: «Solo hablo del juego»." },
  { nombre: "Regalos en la orilla", segundos: 32, velocidad: 14, separacion: 2.2, dobles: 0.25, nuevos: ["regalos"], consejo: "Si un desconocido te regala monedas o skins, pregúntate qué va a pedir después." },
  { nombre: "El desvío", segundos: 34, velocidad: 15, separacion: 2.05, dobles: 0.3, nuevos: ["otro-chat"], consejo: "Si te invita a otra aplicación, di que no. No tienes que dar explicaciones." },
  { nombre: "La cueva del secreto", segundos: 36, velocidad: 16, separacion: 1.95, dobles: 0.35, nuevos: ["secreto"], consejo: "Si te piden guardar un secreto que te incomoda, cuéntalo. No es ser sapo: es cuidarte." },
  { nombre: "Sin fotos", segundos: 38, velocidad: 17, separacion: 1.85, dobles: 0.4, nuevos: ["pide-fotos"], consejo: "Una foto enviada ya no se controla. Si te la piden, guarda la captura del chat, bloquea y cuéntalo." },
  { nombre: "Rápidos tramposos", segundos: 40, velocidad: 18, separacion: 1.75, dobles: 0.45, nuevos: ["pide-clave", "enlace"], consejo: "Tus claves son solo tuyas. Si un enlace te da duda, no lo abras y pregunta a un adulto." },
  { nombre: "Corriente fuerte", segundos: 42, velocidad: 19, separacion: 1.65, dobles: 0.5, nuevos: ["verse", "chantaje"], consejo: "Si alguien te amenaza, la culpa es de quien amenaza, nunca tuya. Pide ayuda ese mismo día." },
  { nombre: "El gran río Guaviare", segundos: 45, velocidad: 20, separacion: 1.55, dobles: 0.55, nuevos: [], consejo: "Ya conoces las señales. Ahora también puedes ayudar a un amigo: escúchalo y acompáñalo a contarle a un adulto." },
];
