import { comicDesconocidos, type PaginaComic } from "./comics";

/*
  Los 4 niveles de Navega Seguro. Cada tema tiene su página (src/pages/Tema.tsx):
  primero explica, luego muestra el video y abajo lleva al juego.
  - `juego`: ruta del juego. Sin ella, el botón dice «Muy pronto».
  - `video`: código del video en YouTube (lo que va después de youtu.be/).
    Sin él, se muestra el lugar reservado.
  - `comic`: páginas de un cómic (src/content/comics.ts). Ocupa el lugar del video.
*/
export type Tema = {
  id: string;
  nivel: number;
  titulo: string;
  frase: string; // el pilar dicho para un niño de sexto: es el título grande
  pilar: string; // nombre del pilar: va pequeño y entre comillas, debajo de la frase
  pregunta: string;
  color: string;
  comic?: PaginaComic[];
  queEs: string[];
  senales: { titulo: string; lista: string[] };
  queHacer: { titulo: string; lista: string[] };
  comoSeJuega: string;
  paraPasar: string; // qué cuenta como pasar el juego (la regla está en juegoPasado, src/lib/progresos.ts)
  juego?: string;
  video?: string;
};

export const temas: Tema[] = [
  {
    id: "ciberacoso",
    nivel: 1,
    titulo: "Ciberacoso",
    frase: "Trato bien a los demás",
    pilar: "Respeto",
    pregunta: "¿Qué haces si se burlan de alguien en un grupo?",
    color: "linear-gradient(160deg, #FFB03A, #FF5C8A)",
    queEs: [
      "El ciberacoso es cuando una o varias personas usan el celular, las redes o los juegos para molestar, humillar o asustar a alguien, una y otra vez.",
      "No es un chiste. Un chiste hace reír a todos; el ciberacoso hace sentir mal a alguien.",
    ],
    senales: {
      titulo: "Así se ve",
      lista: [
        "Crean un grupo para burlarse de un compañero.",
        "Publican una foto de alguien sin permiso para que otros se rían.",
        "Mandan insultos o amenazas muchas veces.",
        "Sacan a alguien del chat a propósito para hacerlo sentir solo.",
      ],
    },
    queHacer: {
      titulo: "Qué puedes hacer",
      lista: [
        "No respondas con insultos.",
        "Guarda una captura de pantalla como prueba.",
        "Bloquea y reporta a quien molesta.",
        "Cuéntale a un adulto de confianza. Pedir ayuda es de valientes.",
      ],
    },
    comoSeJuega: "Busca las 15 parejas de palabras escondidas en 30 cartas. Con cada pareja aprendes algo para frenar el ciberacoso.",
    paraPasar: "Encuentra las 15 parejas",
    juego: "/juegos/ciberacoso",
    video: "aivNmojFKAA",
  },
  {
    id: "desconocidos",
    nivel: 2,
    titulo: "Desconocidos en los videojuegos",
    frase: "No me quedo callado",
    pilar: "Participación",
    pregunta: "¿Qué haces si un jugador que no conoces quiere saber de ti?",
    color: "linear-gradient(160deg, #B06BFF, #5B4BEF)",
    comic: comicDesconocidos,
    queEs: [
      "En los juegos en línea puedes jugar con gente de todo el mundo. Muchas personas solo quieren divertirse, igual que tú.",
      "Pero detrás de un avatar puede haber cualquiera. Alguien puede decir que tiene 12 años y ser un adulto.",
    ],
    senales: {
      titulo: "Señales de alerta",
      lista: [
        "Te pregunta dónde vives, en qué colegio estudias o si estás solo.",
        "Te ofrece monedas, skins o regalos a cambio de algo.",
        "Quiere que sigan hablando por otra aplicación.",
        "Te pide fotos o que guardes un secreto.",
      ],
    },
    queHacer: {
      titulo: "Qué puedes hacer",
      lista: [
        "Habla solo del juego, nunca de tu vida privada.",
        "Di que no y deja de responder. No tienes que dar explicaciones.",
        "Bloquea y reporta a ese jugador.",
        "Cuéntale a un adulto, aunque te haya pedido guardar el secreto.",
      ],
    },
    comoSeJuega: "Rema por el río con la barra espaciadora o el botón, y después baja y sube en bicicleta por las vías del Guaviare. Esquiva los obstáculos: cada uno trae escrito un riesgo. Son 10 niveles con cuenta atrás y tienes un solo corazón.",
    paraPasar: "Supera los 10 niveles de la ruta",
    juego: "/juegos/desconocidos",
  },
  {
    id: "datos",
    nivel: 3,
    titulo: "Mis datos personales",
    frase: "Me cuido y pido ayuda",
    pilar: "Autocuidado",
    pregunta: "¿Qué puedes contar en internet y qué es mejor guardar?",
    color: "linear-gradient(160deg, #35D6C6, #1A8FE0)",
    queEs: [
      "Tus datos personales son la información que dice quién eres y cómo encontrarte: tu nombre completo, tu dirección, tu teléfono, tu colegio, tus fotos y tus claves.",
      "Son como un tesoro. Cuando publicas algo, otros pueden copiarlo y ya no lo controlas.",
    ],
    senales: {
      titulo: "Cuida este tesoro",
      lista: [
        "Tus claves: ni siquiera se las cuentes a tus amigos.",
        "Tu dirección, tu teléfono y el nombre de tu colegio.",
        "El lugar donde estás en este momento.",
        "Fotos tuyas o de otras personas.",
      ],
    },
    queHacer: {
      titulo: "Qué puedes hacer",
      lista: [
        "Antes de publicar, pregúntate: ¿se lo mostraría a un desconocido?",
        "Usa un apodo, como el que inventaste aquí.",
        "Pon tus cuentas en privado con ayuda de un adulto.",
        "Pide permiso antes de publicar fotos de otros.",
      ],
    },
    comoSeJuega: "Aguanta 5 minutos en la selva mientras llegan virus, spyware y otros enemigos que quieren tus datos. Dispara con la barra espaciadora o con el botón rojo. Recoge palabras que protegen para tener más poder. Cada 2 minutos hay una pausa con una pregunta.",
    paraPasar: "Aguanta los 5 minutos en la selva",
    juego: "/juegos/datos",
  },
  {
    id: "desinformacion",
    nivel: 4,
    titulo: "Noticias falsas",
    frase: "Pienso antes de creer y compartir",
    pilar: "Sentido crítico",
    pregunta: "¿Cómo sabes si algo que te llegó es verdad?",
    color: "linear-gradient(160deg, #FFD23F, #FF8A3D)",
    queEs: [
      "Una noticia falsa es información inventada o cambiada que parece verdadera. Puede ser un texto, una foto, un audio o un video.",
      "Algunas se hacen para engañar, asustar o ganar dinero. Si la compartes sin revisar, ayudas a que el engaño crezca.",
    ],
    senales: {
      titulo: "Pistas para sospechar",
      lista: [
        "El título es exagerado o te hace sentir mucha rabia o miedo.",
        "No dice quién la escribió ni cuándo.",
        "Te pide reenviarla rápido a todos.",
        "Ofrece premios increíbles.",
      ],
    },
    queHacer: {
      titulo: "Qué puedes hacer",
      lista: [
        "Para un momento y piensa antes de compartir.",
        "Busca si otras páginas confiables cuentan lo mismo.",
        "Mira la fecha: a veces es algo muy viejo.",
        "Si no estás seguro, no la reenvíes.",
      ],
    },
    comoSeJuega: "Entra a un concurso de televisión y responde 15 preguntas, cada vez más difíciles. Tres son sorpresa: te hacen recordar los otros niveles. Tienes 30 segundos para cada una y 6 ayudas, como el 50:50 y la llamada a un amigo.",
    paraPasar: "Responde bien 10 preguntas en una partida del concurso",
    juego: "/juegos/desinformacion",
  },
];
