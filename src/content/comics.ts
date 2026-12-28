import pagina1 from "@/assets/comics/desconocidos/pagina-1.webp";
import pagina2 from "@/assets/comics/desconocidos/pagina-2.webp";
import pagina3 from "@/assets/comics/desconocidos/pagina-3.webp";
import pagina4 from "@/assets/comics/desconocidos/pagina-4.webp";
import pagina5 from "@/assets/comics/desconocidos/pagina-5.webp";

/*
  Páginas de los cómics, en orden. Las imágenes van en src/assets/comics/<tema>/.
  `texto` cuenta lo que se ve y se dice: lo leen los lectores de pantalla.
*/
export type PaginaComic = { imagen: string; ancho: number; alto: number; texto: string };

const medidas = { ancho: 1600, alto: 900 };

/* «Frena los engaños en videojuegos», de Leandro. */
export const comicDesconocidos: PaginaComic[] = [
  { ...medidas, imagen: pagina1, texto: "Mateo Morales, 11 años, fan de los videojuegos: «¡Subí de rango! ¡Mi nuevo amigo ProGamer_X12 me regaló equipo épico!». Sofía Rentería, 12 años, compañera de sexto: «¿Tu “mejor amigo” de 11 años? En línea cualquiera se esconde tras un avatar». En la sala abierta del videojuego, ProGamer_X12 escribe: «Aquí todos leen. Pásate a otra app privada y mándame una foto tuya». Mateo piensa: «¿Una foto… para qué?»." },
  { ...medidas, imagen: pagina2, texto: "Sofía detiene a Mateo: «¡Quieto! Eso se llama grooming: un adulto finge ser tu amigo para engañarte». Así funciona la trampa paso a paso: 1. Gana confianza con halagos y regalos. 2. Aísla en un chat privado sin testigos. 3. Pide fotos o datos personales para controlar. Mateo: «¿¡Su buena onda era solo el anzuelo!? ¡Casi caigo!»." },
  { ...medidas, imagen: pagina3, texto: "ProGamer_X12 escribe: «Si no confías en mí para ir a otra app, ya no jugamos más». Mateo duda: «¿Y si pierdo la partida…?». Puente seguro: el lobby público del juego, sin datos personales y con jugadores protegidos. Zona de riesgo: foto, colegio, dirección y ubicación en vivo. Reglas 1 y 2: lo público protege, lo privado expone. Sofía: «¡Es manipulación! Jamás saltes a otra app ni entregues fotos o datos»." },
  { ...medidas, imagen: pagina4, texto: "Mateo: «¡No vas a engañarme! ¡Hora del contraataque!». Paso 1: guarda captura como prueba. Paso 2: bloquea y reporta. «¡Técnica definitiva: captura y bloqueo total!». El avatar queda encadenado. Sofía: «Genial, pero no lo ocultes por miedo a castigos. ¡Avisa a un adulto!»." },
  { ...medidas, imagen: pagina5, texto: "La mamá de Mateo, adulta de confianza: «Hiciste bien en contarme. Revisemos juntos la privacidad de tus cuentas». La profe Camila, docente del colegio: «Enviamos las pruebas a Te Protejo (www.teprotejo.org) para proteger a más chicos». Te Protejo recibe reportes virtuales en Colombia cuando un menor corre riesgo en línea. Mateo: «¡Ahora juego tranquilo con amigos reales y privacidad segura!». Sofía: «Recuerda: cero apps privadas, cero datos, captura, bloquea y avisa»." },
];
