/*
  Textos y dificultad del juego de Desconocidos en los videojuegos: 3 niveles en
  canoa por el río y 7 en bicicleta por las vías del Guaviare.
  Para cambiar un letrero, un consejo o el tiempo de un nivel, basta con editar este archivo.
  Los letreros de los árboles deben ser cortos: máximo 2 palabras largas o 18 letras.
*/
export type Letrero = { id: string; texto: string; significado: string };

/* Lo que traen escrito los árboles, los remolinos y las piedras: hay que esquivarlos. */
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
  { id: "burla", texto: "Burla", significado: "Reírse de alguien para hacerlo sentir mal. Si le duele, no es un chiste." },
  { id: "insultos", texto: "Insultos", significado: "Nadie tiene derecho a insultarte en un juego. No respondas igual: silencia y reporta." },
  { id: "amenaza", texto: "Amenaza", significado: "Decirte que te harán daño. Guarda la captura y cuéntaselo ese mismo día a un adulto." },
  { id: "rumor", texto: "Rumor", significado: "Algo que se cuenta sin saber si es verdad. No lo reenvíes." },
  { id: "excluir", texto: "Excluir", significado: "Sacar a alguien del grupo a propósito para que se sienta solo. También es acoso." },
  { id: "suplantacion", texto: "Suplantación", significado: "Alguien usa tu nombre, tus fotos o tu cuenta y se hace pasar por ti." },
  { id: "miente-edad", texto: "Miente su edad", significado: "Dice que tiene tu edad, pero no lo puedes comprobar. Puede ser un adulto." },
  { id: "halagos", texto: "Te halaga mucho", significado: "Te dice cosas bonitas todo el tiempo para que confíes rápido. Es un truco común." },
  { id: "ubicacion", texto: "Pide tu ubicación", significado: "Con ella puede saber dónde estás ahora. No la compartas y apaga el GPS del juego." },
  { id: "camara", texto: "Prende la cámara", significado: "Quiere verte o ver tu casa. Déjala apagada y cuéntaselo a un adulto." },
  { id: "aislar", texto: "Solo yo te entiendo", significado: "Quiere alejarte de tu familia y tus amigos. Quien te quiere bien no hace eso." },
  { id: "afan", texto: "¡Decide ya!", significado: "Te mete afán para que no pienses. Para, respira y pregunta a alguien de confianza." },
  { id: "reto", texto: "Reto peligroso", significado: "Te invita a hacer algo que te puede lastimar. Puedes decir que no, aunque otros lo hagan." },
  { id: "dinero", texto: "Dinero fácil", significado: "Te ofrece plata por fotos, datos o favores. Siempre hay una trampa." },
  { id: "phishing", texto: "Phishing", significado: "Mensaje o página falsa que imita a un juego o empresa para pescar tus claves." },
  { id: "hackeo", texto: "Hackeo", significado: "Entrar sin permiso a tu cuenta. Cambia la clave y avísale a un adulto." },
  { id: "difundir", texto: "Publicar tus fotos", significado: "Nadie puede publicar fotos tuyas sin permiso. Repórtalas y pide ayuda: no es tu culpa." },
];

/* Las ayudas verdes: hay que recogerlas. */
export const protecciones: Letrero[] = [
  { id: "bloquear", texto: "Bloquear", significado: "Esa cuenta ya no puede escribirte." },
  { id: "contar", texto: "Contarle a un adulto", significado: "Un adulto de confianza te escucha y te ayuda." },
  { id: "pruebas", texto: "Guardar pruebas", significado: "Toma una captura del chat antes de bloquear." },
  { id: "no-responder", texto: "No responder", significado: "No tienes que dar explicaciones." },
  { id: "reportar", texto: "Reportar", significado: "Así el juego puede revisar esa cuenta." },
  { id: "decir-no", texto: "Decir que no", significado: "Puedes decir que no en cualquier momento, aunque antes hayas dicho que sí." },
  { id: "privada", texto: "Cuenta privada", significado: "Solo las personas que tú aceptas ven lo que publicas." },
  { id: "cambiar-clave", texto: "Cambiar la clave", significado: "Si crees que alguien la sabe, cámbiala enseguida." },
  { id: "silenciar", texto: "Silenciar el chat", significado: "Sigues jugando sin leer ni oír a quien molesta." },
  { id: "apoyar", texto: "Apoyar a un amigo", significado: "Si le pasa a alguien más, escúchalo y acompáñalo a pedir ayuda." },
];

/*
  Un nivel es una fila de tramos:
  - rio: hay que remar. Con unos 2 toques por segundo va de `velocidad` a `hasta`; sin remar, la corriente lo lleva a la mitad.
  - bajada: la velocidad es automática y va de `velocidad` a `hasta`.
  - subida: hay que pedalear. `velocidad` es solo el ritmo cómodo, para repartir los obstáculos.
*/
export type Tramo = {
  tipo: "rio" | "bajada" | "subida";
  metros: number;
  velocidad: number;
  hasta: number;
  separacion: number; // segundos entre un obstáculo y el siguiente
  dobles: number;     // de 0 a 1: cuántos obstáculos tapan dos de los tres caminos
};

export type NivelRio = {
  nombre: string;
  vehiculo: "canoa" | "bici";
  segundos: number;   // cuenta atrás
  pedalazo: number;   // cuánto empuja cada pedalazo: menos es una subida más dura
  perro: number;      // velocidad del perro que persigue en las subidas
  tramos: Tramo[];
  nuevos: string[];   // riesgos que aparecen por primera vez
  consejo: string;    // lo que se aprende al llegar a la meta
};
type Textos = Pick<NivelRio, "nombre" | "nuevos" | "consejo">;

/*
  `segundos` es lo que se demora remando a buen ritmo. La cuenta atrás da un poco más,
  y alcanza con toque y medio por segundo.
*/
const HOLGURA_RIO = 1.25;
function canoa(textos: Textos, segundos: number, velocidad: number, hasta: number, separacion: number, dobles: number): NivelRio {
  const metros = (segundos * (hasta - velocidad)) / Math.log(hasta / velocidad);
  return { ...textos, vehiculo: "canoa", segundos: Math.ceil(segundos * HOLGURA_RIO), pedalazo: 0, perro: 0, tramos: [{ tipo: "rio", metros, velocidad, hasta, separacion, dobles }] };
}

/*
  En bicicleta la cuenta atrás es un límite: hay que llegar antes de que se acabe.
  `metros` alterna bajada y subida. `ritmo` es la velocidad que hay que sostener al subir:
  con 2 toques por segundo se llega; con uno y medio, el perro alcanza al niño.
*/
function bici(textos: Textos, metros: number[], velocidad: number, separacion: number, dobles: number, pedalazo: number, ritmo: number): NivelRio {
  const tramos = metros.map((m, i): Tramo => (i % 2
    ? { tipo: "subida", metros: m, velocidad: 8, hasta: 8, separacion: 2.7, dobles: dobles / 2 }
    : { tipo: "bajada", metros: m, velocidad, hasta: velocidad * 1.15, separacion, dobles }));
  const segundos = Math.ceil(tramos.reduce((s, t) => s + t.metros / (t.tipo === "subida" ? ritmo : t.velocidad), 2));
  return { ...textos, vehiculo: "bici", segundos, pedalazo, perro: ritmo * 0.92, tramos };
}

export const nivelesRio: NivelRio[] = [
  canoa({ nombre: "Corriente viva", nuevos: ["ciberacoso", "grooming", "burla", "insultos", "excluir"], consejo: "En los juegos en línea puedes divertirte mucho. Habla solo del juego, nunca de tu vida privada." }, 28, 14, 18, 2.1, 0.15),
  canoa({ nombre: "El avatar misterioso", nuevos: ["perfil-falso", "miente-edad", "suplantacion", "rumor"], consejo: "Alguien puede decir que tiene 12 años y ser un adulto. Un avatar no prueba quién es." }, 32, 16, 21, 1.8, 0.3),
  canoa({ nombre: "Los raudales", nuevos: ["pide-datos", "estas-solo", "ubicacion", "halagos"], consejo: "Tu casa, tu colegio y si estás solo no se cuentan. Puedes decir: «Solo hablo del juego»." }, 36, 18, 24, 1.55, 0.4),
  bici({ nombre: "Primera bajada", nuevos: ["regalos", "dinero", "afan"], consejo: "Si un desconocido te regala monedas o skins, pregúntate qué va a pedir después." }, [300, 90], 19, 1.7, 0.25, 2.85, 5.4),
  bici({ nombre: "El desvío", nuevos: ["otro-chat", "aislar"], consejo: "Si te invita a otra aplicación, di que no. No tienes que dar explicaciones." }, [340, 100], 20, 1.6, 0.3, 2.85, 5.6),
  bici({ nombre: "La loma del secreto", nuevos: ["secreto", "reto"], consejo: "Si te piden guardar un secreto que te incomoda, cuéntalo. No es ser sapo: es cuidarte." }, [360, 120], 21, 1.5, 0.35, 2.85, 5.8),
  bici({ nombre: "Sin fotos", nuevos: ["pide-fotos", "camara", "difundir"], consejo: "Una foto enviada ya no se controla. Si te la piden, guarda la captura del chat, bloquea y cuéntalo." }, [250, 90, 220], 22, 1.45, 0.4, 2.85, 5.9),
  bici({ nombre: "Curvas tramposas", nuevos: ["pide-clave", "enlace", "phishing", "hackeo"], consejo: "Tus claves son solo tuyas. Si un enlace te da duda, no lo abras y pregunta a un adulto." }, [270, 100, 250], 23, 1.4, 0.45, 2.85, 6),
  bici({ nombre: "Doble subida", nuevos: ["verse", "chantaje", "amenaza"], consejo: "Si alguien te amenaza, la culpa es de quien amenaza, nunca tuya. Pide ayuda ese mismo día." }, [240, 90, 230, 90], 24, 1.35, 0.5, 2.85, 6),
  bici({ nombre: "Rumbo a La Lindosa", nuevos: [], consejo: "Ya conoces las señales. Ahora también puedes ayudar a un amigo: escúchalo y acompáñalo a contarle a un adulto." }, [300, 100, 280, 110], 26, 1.3, 0.55, 2.85, 6),
];
