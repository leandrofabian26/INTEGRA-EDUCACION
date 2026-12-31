/*
  Palabras y actividades del juego de «Mis datos personales» (la selva de los datos).
  Para corregir una palabra, una pregunta o una respuesta basta con editar este archivo.
  - `protecciones`: lo que el estudiante recoge. Cada palabra le da un poder.
  - `amenazas`: los enemigos. Cada uno lleva escrita su palabra.
  - `actividades`: el banco de 50. Salen al azar en las pausas, sin repetirse.
*/

export type IdProteccion =
  | "contrasena" | "contrasena-segura" | "dos-pasos" | "antivirus" | "cortafuegos" | "cifrado"
  | "privacidad" | "ubicacion" | "copia" | "actualizacion" | "bloqueo" | "permisos"
  | "adulto" | "reportar" | "cerrar-sesion" | "vpn";
export type IdAmenaza =
  | "virus" | "spam" | "spyware" | "phishing" | "gusano" | "troyano" | "keylogger" | "adware"
  | "ransomware" | "smishing" | "botnet" | "ingenieria" | "suplantacion" | "fuerza-bruta" | "wifi" | "hackeo";

export type Proteccion = { id: IdProteccion; texto: string; significado: string; poder: string };
export type Amenaza = { id: IdAmenaza; texto: string; significado: string; enemigo: string };

export const protecciones: Proteccion[] = [
  { id: "contrasena", texto: "Contraseña", significado: "Es la llave de tu cuenta. Es personal: no se comparte con amigos.", poder: "Disparas 2 balas a la vez." },
  { id: "contrasena-segura", texto: "Contraseña segura", significado: "Es larga, mezcla letras, números y símbolos, y no usa tu nombre ni tu cumpleaños.", poder: "Disparas 3 balas a la vez, como un abanico." },
  { id: "dos-pasos", texto: "Verificación en dos pasos", significado: "Además de la contraseña, la cuenta pide un código. Así no basta con robar la clave.", poder: "Cada bala golpea a más enemigos." },
  { id: "antivirus", texto: "Antivirus", significado: "Programa que busca y elimina programas dañinos en tu equipo.", poder: "Escudos que giran a tu alrededor y golpean." },
  { id: "cortafuegos", texto: "Cortafuegos", significado: "Barrera que bloquea conexiones peligrosas entre internet y tu equipo.", poder: "Un anillo de fuego empuja a los enemigos." },
  { id: "cifrado", texto: "Cifrado", significado: "Convierte un mensaje en un código secreto que solo se lee con la clave correcta.", poder: "Durante unos segundos nadie puede hacerte daño." },
  { id: "privacidad", texto: "Cuenta privada", significado: "Solo las personas que tú aceptas ven lo que publicas.", poder: "Los enemigos que se acercan van más lento." },
  { id: "ubicacion", texto: "Ubicación apagada", significado: "Si apagas el GPS, las aplicaciones no saben dónde estás en este momento.", poder: "Los enemigos se pierden y dejan de seguirte unos segundos." },
  { id: "copia", texto: "Copia de seguridad", significado: "Es guardar tus archivos también en otro lugar, por si se pierden o te los roban.", poder: "Si pierdes todos los corazones, vuelves una vez." },
  { id: "actualizacion", texto: "Actualización", significado: "Versión nueva de una aplicación. Corrige fallas que usan los atacantes.", poder: "Tus ataques hacen más daño." },
  { id: "bloqueo", texto: "Bloqueo de pantalla", significado: "PIN, patrón o huella para que nadie use tu celular sin permiso.", poder: "Un escudo detiene un golpe y se vuelve a cargar." },
  { id: "permisos", texto: "Revisar permisos", significado: "Mirar qué te pide una aplicación. Una linterna no necesita tus contactos.", poder: "Atraes las llaves desde más lejos." },
  { id: "adulto", texto: "Adulto de confianza", significado: "Tu mamá, tu papá, un familiar o un docente que te escucha y te ayuda.", poder: "Recuperas corazones." },
  { id: "reportar", texto: "Bloquear y reportar", significado: "La cuenta que molesta ya no puede escribirte y la aplicación puede revisarla.", poder: "Saca de la pantalla a los enemigos cercanos." },
  { id: "cerrar-sesion", texto: "Cerrar sesión", significado: "Salir de tu cuenta al terminar, sobre todo en un computador que usan otros.", poder: "Corres más rápido." },
  { id: "vpn", texto: "VPN", significado: "Conexión que cifra lo que envías. Ayuda cuando usas un wifi público.", poder: "Tus balas van más rápido y más lejos." },
];

export const amenazas: Amenaza[] = [
  { id: "virus", texto: "Virus", significado: "Programa dañino que se pega a los archivos y pasa de un equipo a otro.", enemigo: "Zombi" },
  { id: "spam", texto: "Spam", significado: "Mensajes que no pediste y llegan por montones. Algunos traen engaños.", enemigo: "Murciélago" },
  { id: "spyware", texto: "Spyware", significado: "Programa espía: mira lo que haces y copia tu información sin que lo sepas.", enemigo: "Momia espía" },
  { id: "phishing", texto: "Phishing", significado: "Mensaje o página falsa que imita a una empresa para pescar tus claves y datos.", enemigo: "Caimán pescador" },
  { id: "gusano", texto: "Gusano", significado: "Programa dañino que se copia solo y se riega por la red, sin que nadie lo abra.", enemigo: "Gusano gigante" },
  { id: "troyano", texto: "Troyano", significado: "Parece un juego o un programa bueno, pero por dentro trae algo dañino.", enemigo: "Caballo de madera" },
  { id: "keylogger", texto: "Keylogger", significado: "Programa que anota todo lo que escribes en el teclado, también tus claves.", enemigo: "Araña" },
  { id: "adware", texto: "Adware", significado: "Programa que te llena la pantalla de anuncios y puede recoger tus datos.", enemigo: "Guacamaya gritona" },
  { id: "ransomware", texto: "Ransomware", significado: "Secuestra tus archivos y pide dinero para devolverlos. Pagar no asegura nada.", enemigo: "Fantasma con candado" },
  { id: "smishing", texto: "Smishing", significado: "Engaño que llega por mensaje de texto, con un enlace o un aviso urgente.", enemigo: "Sapo mensajero" },
  { id: "botnet", texto: "Botnet", significado: "Muchos equipos infectados que un atacante controla a la distancia.", enemigo: "Robot" },
  { id: "ingenieria", texto: "Ingeniería social", significado: "Trucos para que tú mismo entregues tus datos: afán, miedo, regalos o confianza.", enemigo: "Serpiente hipnotizadora" },
  { id: "suplantacion", texto: "Suplantación", significado: "Alguien usa tu nombre, tus fotos o tu cuenta y se hace pasar por ti.", enemigo: "Calavera con máscara" },
  { id: "fuerza-bruta", texto: "Fuerza bruta", significado: "Un programa prueba miles de claves hasta acertar. Las claves cortas caen rápido.", enemigo: "Ogro de piedra" },
  { id: "wifi", texto: "Wifi trampa", significado: "Red gratis con nombre conocido, creada para ver lo que envías.", enemigo: "Planta carnívora" },
  { id: "hackeo", texto: "Hackeo", significado: "Entrar sin permiso a una cuenta o a un equipo para robar, cambiar o dañar datos.", enemigo: "Jefe encapuchado" },
];

/* ---------- las 50 actividades ---------- */
type Base = { id: string; palabras: string[]; explicacion: string };
/* La primera opción escrita es siempre la correcta; en el juego se barajan. */
export type Opcion = Base & { tipo: "opcion"; pregunta: string; opciones: string[] };
/* Unir cada palabra con su significado. */
export type Combinar = Base & { tipo: "combinar"; pregunta: string; pares: [string, string][] };
/* `frase` lleva ___ donde falta la palabra; la primera de `opciones` es la correcta. */
export type Rellenar = Base & { tipo: "rellenar"; frase: string; opciones: string[] };
/* `faltan`: posiciones de las letras que hay que completar, contando desde 0. */
export type Letras = Base & { tipo: "letras"; pista: string; palabra: string; faltan: number[] };
export type Actividad = Opcion | Combinar | Rellenar | Letras;

const opcion = (id: string, palabras: string[], pregunta: string, opciones: string[], explicacion: string): Opcion => ({ tipo: "opcion", id, palabras, pregunta, opciones, explicacion });
const combinar = (id: string, palabras: string[], pregunta: string, pares: [string, string][], explicacion: string): Combinar => ({ tipo: "combinar", id, palabras, pregunta, pares, explicacion });
const rellenar = (id: string, palabras: string[], frase: string, opciones: string[], explicacion: string): Rellenar => ({ tipo: "rellenar", id, palabras, frase, opciones, explicacion });
const letras = (id: string, palabras: string[], pista: string, palabra: string, faltan: number[], explicacion: string): Letras => ({ tipo: "letras", id, palabras, pista, palabra, faltan, explicacion });

export const actividades: Actividad[] = [
  /* Preguntas con opciones: 22 */
  opcion("o01", ["contrasena", "adulto", "hackeo"], "Crees que alguien se robó tu contraseña. ¿Qué haces primero?",
    ["Le cuento a un adulto de confianza y cambio la contraseña", "Espero unos días a ver qué pasa", "Escribo mi contraseña en el grupo para que me ayuden", "Borro la aplicación y no digo nada"],
    "Entre más rápido cambies la clave, menos tiempo tiene el ladrón. Un adulto te ayuda a recuperar la cuenta."),
  opcion("o02", ["contrasena-segura"], "¿Cuál de estas contraseñas es la más segura?",
    ["Tucan7!Rio-Nube42", "123456", "sofia2014", "contraseña"],
    "Es larga y mezcla letras, números y símbolos. Las otras son cortas, comunes o usan datos personales. Inventa la tuya: no copies esta."),
  opcion("o03", ["contrasena"], "Tu mejor amigo te pide la clave de tu juego para ayudarte a subir de nivel. ¿Qué haces?",
    ["Le digo que no, aunque sea mi amigo", "Se la doy, porque es mi mejor amigo", "Se la doy, pero solo por un día", "Se la cambio por la de él"],
    "La contraseña no se comparte con amigos. Un buen amigo entiende que le digas que no."),
  opcion("o04", ["phishing"], "Te llega un mensaje: «¡Ganaste un celular! Escribe tu clave aquí». ¿Qué es lo más seguro?",
    ["No abrir el enlace, borrarlo y contarle a un adulto", "Escribir la clave rápido, antes de que se acabe", "Reenviarlo a mis amigos para que también ganen", "Responder preguntando si es verdad"],
    "Es phishing: usa un premio y el afán para robar tu clave. Nadie serio te pide la clave para darte un premio."),
  opcion("o05", ["permisos"], "Una aplicación de linterna pide ver tus contactos, tus fotos y tu ubicación. ¿Qué piensas?",
    ["Pide más de lo que necesita: no le doy esos permisos", "Es normal, todas piden lo mismo", "Acepto todo para que alumbre más", "Le doy permiso solo a mis fotos"],
    "Una linterna solo necesita prender la luz. Si una aplicación pide de más, busca otra."),
  opcion("o06", ["ubicacion"], "Estás de paseo con tu familia y quieres publicar una foto. ¿Cuándo es más seguro hacerlo?",
    ["Al volver a casa y sin mostrar la ubicación", "En ese momento, con la ubicación prendida", "En ese momento, contando cuántos días no estaremos", "Antes de salir, con la dirección de la casa"],
    "Si publicas dónde estás ahora, también cuentas que tu casa está sola y dónde encontrarte."),
  opcion("o07", ["privacidad"], "¿Cuál de estos datos NO debes publicar nunca en internet?",
    ["La dirección de mi casa", "Mi color favorito", "El animal que más me gusta", "El nombre de mi canción preferida"],
    "La dirección dice dónde encontrarte. Es un dato personal, igual que tu teléfono y tu colegio."),
  opcion("o08", ["cerrar-sesion"], "Usaste tu cuenta en un computador del colegio. ¿Qué haces antes de irte?",
    ["Cierro la sesión", "Apago solo la pantalla", "Dejo la cuenta abierta para mañana", "Guardo la contraseña en ese computador"],
    "Si dejas la sesión abierta, la siguiente persona puede entrar a tu cuenta."),
  opcion("o09", ["dos-pasos"], "Alguien te escribe: «Te llegó un código por error, ¿me lo mandas?». ¿Qué haces?",
    ["No se lo mando: ese código abre mi cuenta", "Se lo mando, porque fue un error", "Se lo mando si me lo pide con amabilidad", "Le mando solo la mitad"],
    "Es el código de la verificación en dos pasos. Con él pueden robarte la cuenta. No lo compartas con nadie."),
  opcion("o10", ["ransomware", "copia"], "Un programa bloqueó los archivos de tu casa y pide dinero. ¿Qué es lo mejor?",
    ["No pagar, avisar a un adulto y usar la copia de seguridad", "Pagar rápido para que los devuelvan", "Mandarle fotos a cambio de los archivos", "Seguir usando el computador como si nada"],
    "Es ransomware. Pagar no asegura que devuelvan nada. Por eso sirve tener una copia guardada aparte."),
  opcion("o11", ["suplantacion", "reportar"], "Encuentras una cuenta con tu nombre y tus fotos, pero tú no la creaste. ¿Qué haces?",
    ["Guardo capturas, la reporto y le cuento a un adulto", "Peleo con esa persona en los comentarios", "No hago nada, seguro se cansa", "Creo una cuenta falsa de esa persona"],
    "Eso es suplantación. Las capturas son la prueba y al reportar, la aplicación puede cerrar esa cuenta."),
  opcion("o12", ["wifi", "vpn"], "Estás en un parque con wifi gratis y sin clave. ¿Qué es mejor NO hacer ahí?",
    ["Entrar a cuentas y escribir contraseñas", "Mirar el estado del clima", "Buscar una receta", "Leer una noticia"],
    "En una red abierta otra persona podría ver lo que envías. Deja tus cuentas para una red de confianza."),
  opcion("o13", ["actualizacion"], "Tu celular avisa que hay una actualización del sistema. ¿Para qué sirve?",
    ["Corrige fallas que los atacantes pueden usar", "Solo cambia los colores", "Borra todas mis fotos", "Hace que el celular pese menos"],
    "Muchas actualizaciones tapan huecos de seguridad. Hazla desde los ajustes del celular, no desde un anuncio."),
  opcion("o14", ["troyano", "antivirus"], "Quieres un juego pago y encuentras una página que lo da gratis y «sin límites». ¿Qué puede pasar?",
    ["Puede traer escondido un programa dañino", "Nada, si la página es bonita", "Me dan un premio por descargarlo", "El juego funciona mejor que el original"],
    "Puede ser un troyano: parece bueno, pero trae algo dañino. Descarga solo de la tienda oficial y con permiso de un adulto."),
  opcion("o15", ["bloqueo"], "Dejaste el celular en la mesa del salón. ¿Qué evita que otra persona lo revise?",
    ["El bloqueo de pantalla con PIN, patrón o huella", "Ponerle un forro de color", "Bajarle el volumen", "Tener muchas aplicaciones"],
    "Con el bloqueo, quien lo encuentre no puede ver tus mensajes ni tus fotos."),
  opcion("o16", ["ingenieria"], "Alguien te escribe: «Soy del juego. Dame tu clave YA o pierdes la cuenta». ¿Qué truco usa?",
    ["Me mete miedo y afán para que no piense", "Me da un consejo útil", "Me avisa de una actualización", "Me enseña a jugar mejor"],
    "Eso es ingeniería social. Cuando un mensaje te apura o te asusta, para, respira y pregunta a un adulto."),
  opcion("o17", ["fuerza-bruta", "contrasena-segura"], "¿Por qué una contraseña larga protege más que una corta?",
    ["Porque un programa tarda muchísimo más en adivinarla", "Porque se ve más bonita", "Porque así se me olvida", "Porque las aplicaciones la leen más rápido"],
    "En un ataque de fuerza bruta un programa prueba clave por clave. Cada letra de más lo demora mucho."),
  opcion("o18", ["contrasena-segura", "contrasena"], "¿Es buena idea usar la misma contraseña en todas tus cuentas?",
    ["No: si roban una, pueden entrar a todas", "Sí, así no se me olvida", "Sí, si es el nombre de mi mascota", "Sí, pero solo en los juegos"],
    "Cada cuenta necesita su propia clave. Un adulto te puede ayudar a guardarlas en un lugar seguro."),
  opcion("o19", ["privacidad", "adulto"], "Una inteligencia artificial te pide tu nombre completo, tu colegio y tu dirección. ¿Qué haces?",
    ["No le doy esos datos", "Se los doy, porque es una máquina", "Le doy solo la dirección", "Le doy los datos de un compañero"],
    "Lo que escribes en un chat automático puede quedar guardado. Pregúntale lo que quieras aprender, pero sin tus datos ni los de otros."),
  opcion("o20", ["privacidad"], "Quieres publicar una foto donde sale una compañera. ¿Qué haces antes?",
    ["Le pido permiso, y si dice que no, no la publico", "La publico y después le cuento", "La publico, pero sin etiquetarla", "Le pongo un chiste y la publico"],
    "La imagen de otra persona también es un dato personal. Ella decide."),
  opcion("o21", ["smishing"], "Llega un mensaje de texto: «Su paquete está detenido, pague en este enlace». Nadie espera un paquete. ¿Qué es?",
    ["Un engaño por mensaje de texto", "Un regalo sorpresa", "Una actualización del celular", "Un mensaje del colegio"],
    "Se llama smishing. No abras el enlace: muéstraselo a un adulto y bórralo."),
  opcion("o22", ["adulto", "reportar"], "Entraron a tu cuenta y sientes vergüenza de contarlo. ¿Qué debes recordar?",
    ["No es mi culpa, y pedir ayuda es lo correcto", "Es mejor guardar el secreto", "Me van a castigar, mejor no digo nada", "Debo solucionarlo sin ayuda"],
    "La culpa es de quien ataca. Cuéntale a un adulto de confianza. En Colombia también puedes llamar gratis a la línea 141 del ICBF."),

  /* Combinar cada palabra con su significado: 10 */
  combinar("c01", ["virus", "gusano", "troyano"], "Une cada programa dañino con lo que hace.",
    [["Virus", "Se pega a los archivos"], ["Gusano", "Se copia solo por la red"], ["Troyano", "Se disfraza de programa bueno"]],
    "Los tres son malware, es decir, programas hechos para dañar. Cambia la forma en que entran."),
  combinar("c02", ["contrasena", "dos-pasos", "bloqueo"], "Une cada protección con su trabajo.",
    [["Contraseña", "Es la llave de tu cuenta"], ["Dos pasos", "Pide además un código"], ["Bloqueo de pantalla", "Cierra tu celular"]],
    "Juntas son como tres puertas: si abren una, todavía quedan las otras."),
  combinar("c03", ["phishing", "smishing", "spam"], "Une cada mensaje con su descripción.",
    [["Phishing", "Página o correo falso que pide claves"], ["Smishing", "Engaño por mensaje de texto"], ["Spam", "Mensajes que no pediste"]],
    "Pista para acordarte: el «sm» de smishing viene de SMS, los mensajes de texto."),
  combinar("c04", ["spyware", "keylogger", "adware"], "Une cada programa con lo que busca.",
    [["Spyware", "Espía lo que haces"], ["Keylogger", "Anota lo que escribes"], ["Adware", "Te llena de anuncios"]],
    "Los tres pueden recoger tu información. El antivirus ayuda a encontrarlos."),
  combinar("c05", ["antivirus", "cortafuegos", "actualizacion"], "Une cada defensa del equipo con su trabajo.",
    [["Antivirus", "Busca y elimina programas dañinos"], ["Cortafuegos", "Bloquea conexiones peligrosas"], ["Actualización", "Corrige fallas"]],
    "Trabajan en equipo: una limpia, otra cierra el paso y otra tapa los huecos."),
  combinar("c06", ["ransomware", "suplantacion", "ubicacion"], "Une cada problema con lo que ayuda.",
    [["Ransomware", "Tener una copia de seguridad"], ["Suplantación", "Guardar capturas y reportar"], ["Saben dónde estás", "Apagar la ubicación"]],
    "Para cada problema hay algo que hacer. En todos ayuda contarle a un adulto."),
  combinar("c07", ["cifrado", "copia", "vpn"], "Une cada palabra con su significado.",
    [["Cifrado", "Vuelve el mensaje un código secreto"], ["Copia de seguridad", "Guarda tus archivos en otro lugar"], ["VPN", "Cifra tu conexión a internet"]],
    "El cifrado protege lo que envías; la copia protege lo que guardas."),
  combinar("c08", ["privacidad", "permisos", "cerrar-sesion"], "Une cada situación con lo que debes hacer.",
    [["Cualquiera ve mis fotos", "Poner la cuenta privada"], ["Una app pide mis contactos", "Revisar los permisos"], ["Usé un computador prestado", "Cerrar sesión"]],
    "Son tres hábitos rápidos que cuidan tus datos todos los días."),
  combinar("c09", ["ingenieria", "fuerza-bruta", "wifi"], "Une cada ataque con su truco.",
    [["Ingeniería social", "Te convence de dar tus datos"], ["Fuerza bruta", "Prueba miles de claves"], ["Wifi trampa", "Imita una red conocida"]],
    "Uno ataca tu confianza, otro tu clave y otro tu conexión."),
  combinar("c10", ["hackeo", "botnet", "reportar"], "Une cada palabra con su significado.",
    [["Hackeo", "Entrar sin permiso a una cuenta"], ["Botnet", "Equipos infectados y controlados"], ["Reportar", "Avisarle a la aplicación"]],
    "Reportar sirve para que la aplicación revise la cuenta que hace daño."),

  /* Rellenar la palabra que falta en una frase: 10 */
  rellenar("r01", ["contrasena", "hackeo"], "Si alguien entra a tu cuenta porque descubrió tu clave, fue un robo de ___.", ["contraseña", "pantalla", "teclado"],
    "Cámbiala enseguida, y también en las otras cuentas donde usabas la misma."),
  rellenar("r02", ["phishing"], "Un correo que imita a una empresa para robar tus datos se llama ___.", ["phishing", "cifrado", "antivirus"],
    "Suena como «fishing», pescar en inglés: lanzan un anzuelo y esperan a que piques."),
  rellenar("r03", ["spyware"], "El programa espía que copia tu información sin que lo sepas es el ___.", ["spyware", "cortafuegos", "wifi"],
    "«Spy» significa espía en inglés."),
  rellenar("r04", ["dos-pasos"], "La verificación en dos ___ pide un código además de la contraseña.", ["pasos", "juegos", "pantallas"],
    "Aunque roben tu clave, sin el código no pueden entrar."),
  rellenar("r05", ["copia"], "Para no perder tus archivos, guarda una ___ de seguridad en otro lugar.", ["copia", "foto", "cadena"],
    "Puede ser en una memoria o en la nube, con ayuda de un adulto."),
  rellenar("r06", ["ubicacion"], "Apaga la ___ para que las aplicaciones no sepan dónde estás.", ["ubicación", "cámara", "música"],
    "Préndela solo cuando la necesites, por ejemplo para usar un mapa."),
  rellenar("r07", ["privacidad"], "Con una cuenta ___, solo ven tus fotos las personas que tú aceptas.", ["privada", "pública", "prestada"],
    "Y acepta solo a personas que conoces de verdad."),
  rellenar("r08", ["suplantacion"], "Cuando alguien crea una cuenta con tu nombre y tus fotos, es una ___ de identidad.", ["suplantación", "actualización", "invitación"],
    "Guarda capturas, reporta la cuenta y cuéntale a un adulto."),
  rellenar("r09", ["cerrar-sesion"], "En un computador prestado, siempre debes ___ sesión al terminar.", ["cerrar", "compartir", "publicar"],
    "Así nadie más entra a tu cuenta después de ti."),
  rellenar("r10", ["adulto"], "Si algo en internet te asusta, cuéntale a un ___ de confianza.", ["adulto", "desconocido", "seguidor"],
    "Pedir ayuda a tiempo es una forma de protegerte."),

  /* Completar las letras de la palabra: 8 */
  letras("l01", ["contrasena"], "La llave de tu cuenta. No se comparte.", "CONTRASEÑA", [3, 6, 8], "Una buena contraseña es larga y distinta en cada cuenta."),
  letras("l02", ["antivirus"], "Programa que busca y elimina programas dañinos.", "ANTIVIRUS", [2, 4, 7], "Hay que mantenerlo actualizado para que reconozca las amenazas nuevas."),
  letras("l03", ["privacidad"], "Tu derecho a decidir quién ve tu información.", "PRIVACIDAD", [1, 5, 8], "Tú decides qué cuentas, a quién y cuándo."),
  letras("l04", ["cifrado"], "Convierte un mensaje en un código secreto.", "CIFRADO", [0, 2, 5], "Solo quien tiene la clave correcta puede leerlo."),
  letras("l05", ["troyano"], "Parece un programa bueno, pero trae algo dañino.", "TROYANO", [1, 3, 5], "Se llama así por el caballo de Troya, un regalo con soldados escondidos."),
  letras("l06", ["spam"], "Mensajes que no pediste y llegan por montones.", "SPAM", [1, 3], "No los respondas ni abras sus enlaces."),
  letras("l07", ["permisos"], "Lo que una aplicación te pide para usar tu cámara o tus contactos.", "PERMISOS", [2, 4, 7], "Puedes revisarlos y quitarlos en los ajustes del celular."),
  letras("l08", ["cortafuegos"], "Barrera que bloquea conexiones peligrosas.", "CORTAFUEGOS", [2, 5, 8], "En inglés se llama «firewall»."),
];
