# Navega Seguro

Juegos de ciudadanía digital y autocuidado en línea para niños y niñas de grado sexto, de 11 a 13 años aproximadamente, de una institución educativa de San José del Guaviare. Hace parte de un proyecto de investigación acción de la Maestría en Educación, Corporación Universitaria Iberoamericana.

## Estado

- **Listo:** identidad de la app, acceso de estudiantes, zona del docente, funcionamiento sin internet, puntos, insignias y los juegos de las tres primeras secciones (ciberacoso, desconocidos en los videojuegos y datos personales).
- **Siguiente:** el juego de la última sección (`src/content/temas.ts`): noticias falsas.

## Niveles

Hay 4 niveles, uno por tema. Cada uno tiene su página en `/temas/<id>`: explicación, video y, abajo, el juego. Los textos, el video y la ruta del juego están en `src/content/temas.ts`.

## Juego de parejas: ciberacoso

30 cartas con 15 palabras repetidas (`src/content/palabrasCiberacoso.ts`). Cada pareja da 10 puntos, y 5 más si viene seguida de otra. El juego ocupa toda la pantalla (`LayoutJuego`) y las cartas van numeradas, con figuras inspiradas en el arte rupestre de La Lindosa (`src/components/Pictogramas.tsx`). La partida queda guardada para continuarla después. Las reglas están en `src/lib/memoria.ts`.

## La ruta de las alertas: desconocidos en los videojuegos

Juego en 3D de 10 niveles (`/juegos/desconocidos`). Los obstáculos llevan escrito un riesgo y hay que esquivarlos. Hay un corazón por nivel y cada golpe quita medio (`VIDA_MAXIMA` en `src/lib/rio.ts`); las ayudas verdes devuelven medio. Al perder se repite solo ese nivel.

- **Niveles 1 a 3, en canoa:** además de árboles hay remolinos en la mitad y piedras que flotan hacia el niño. Se rema con la barra espaciadora o el botón de la pantalla, una remada por toque. Sin remar, la corriente lleva la canoa a la mitad de la velocidad y no alcanza el tiempo; con toque y medio por segundo sí.
- **Niveles 4 a 10, en bicicleta:** en la bajada hay que esquivar, también piedras pequeñas que solo frenan. En la subida hay que pedalear con la barra espaciadora o el botón de la pantalla; si un perro alcanza la bicicleta, la frena y la devuelve un poco. En todos los niveles la cuenta atrás es un límite: si se acaba antes de la meta, se pierde.

- Textos, tiempos y dificultad: `src/content/rio.ts`.
- Reglas: `src/lib/rio.ts`. Siempre queda un camino libre.
- Dibujo en 3D (Three.js): `src/juego3d/`. Se carga solo al entrar al juego y baja la nitidez si el equipo va lento.
- Para revisar todos los niveles sin pasarlos, en desarrollo: `/juegos/desconocidos?prueba`.

## La selva de los datos: mis datos personales

Juego en 2D de un solo nivel (`/juegos/datos`): hay que aguantar 5 minutos mientras llegan cada vez más enemigos, y más fuertes. Se dispara solo; el estudiante se mueve con las flechas, con W A S D o con el dedo. Las palabras que protegen dan poderes. Cada 2 minutos hay una pausa (`CADA_PAUSA` en `src/lib/selva.ts`) con una actividad al azar; si se equivoca ve la respuesta correcta y sigue, sin perder nada.

- Glosarios y las 50 actividades: `src/content/selva.ts`.
- Reglas, puntos y escogencia de actividades: `src/lib/selva.ts`. No se repite una actividad hasta que hayan salido todas las de su clase.
- Enemigos, poderes y dificultad: `src/juego2d/mundo.ts`. No dibuja, así que se puede simular sin pantalla.
- Dibujos y pantalla: `src/juego2d/dibujos.ts` y `escenaSelva.ts`. Hay un máximo de 130 enemigos (70 en modo ligero), y si el equipo va lento se quitan primero los adornos y después baja la nitidez.
- Imágenes: `src/assets/selva` (unos 900 KB, se descargan una vez y quedan guardadas). No se editan a mano: los personajes y las plantas son figuras con volumen escritas en `arte/selva`. Para cambiarlas, corre `node arte/selva/hornear.mjs`, abre http://localhost:8093 en un navegador con tarjeta gráfica y escribe `hornear()` en la consola. El juego nunca carga esa carpeta.
- Para revisar una parte avanzada, en desarrollo: `/juegos/datos?prueba=200` empieza en el segundo 200.

## Sonidos

`src/lib/sonidos.ts` fabrica los sonidos en el navegador: no hay archivos de audio que descargar. En un juego se usa `sonar("acierto")` para un sonido corto y `ambiente("rio")` para el fondo. El botón para silenciar está en `LayoutJuego`, así que sale en todos los juegos, y el equipo recuerda si quedó en silencio.

## Diseño

Para estudiantes de 11 a 13 años: colores intensos, una isla por sección, paneles de vidrio y movimiento. El fondo (`src/components/Fondo.tsx`) se detiene durante los juegos. Se respetan las opciones del equipo de reducir movimiento y transparencia. Los estilos están en `src/index.css` y las ilustraciones en `src/components/Dibujos.tsx`.

## Acceso

- **Estudiante:** un usuario inventado (3 a 15 letras o números) y una clave de 4 números. No se pide nombre, correo ni edad. Tras 5 intentos fallidos hay que esperar 30 segundos.
- **Docente** (`/docente`): la primera vez se crea una clave en cada equipo. **Hágalo antes de entregar el equipo a los estudiantes.** Permite dar una clave nueva a quien la olvidó y descargar el registro de uso.
- La sesión se cierra al cerrar la pestaña, porque los equipos se comparten.

### Límites

- Cada usuario funciona solo en el equipo y navegador donde se creó. Borrar los datos del navegador borra los usuarios y el registro.
- Una clave de 4 números evita que un compañero entre a la cuenta de otro, pero no protege frente a alguien con conocimientos técnicos y acceso al equipo. Por eso no se guardan datos personales.

## Datos

Todo queda en el navegador, en la base `navega-seguro` (IndexedDB). No hay servidor.

| Almacén | Contenido |
|---|---|
| `usuarios` | usuario inventado, clave protegida (PBKDF2 con sal) y fecha de creación |
| `juegos` | partida en curso, puntos, niveles superados, juegos terminados e insignias |
| `eventos` | crear usuario, entrar, salir, abrir temas, abrir y terminar juegos, insignias, cambio de clave por el docente y cambios de conexión |
| `ajustes` | clave protegida del docente |

## Desarrollo

```sh
npm install
npm run dev        # http://localhost:8080
npm run build      # genera dist/
npm run lint
```

La app debe abrirse desde `https` o `localhost`; en otra dirección el navegador no permite proteger las claves ni trabajar sin internet.

## Cómics

Un tema puede llevar un cómic en lugar del video (`comic` en `src/content/temas.ts`). Las páginas son imágenes WebP de 1600 px en `src/assets/comics/<tema>/` y sus textos están en `src/content/comics.ts`. Para pasar un PDF a páginas: `pdftoppm -r 80 -png comic.pdf pagina` (deben quedar de 1600 px o más) y luego guardarlas como WebP. El lector (`src/components/Comic.tsx`) baja solo la página actual y la siguiente.

## Equipos sencillos y muchos usuarios a la vez

- Todo lo nuevo se diseña para computadores de pocos recursos y unos 50 estudiantes a la vez.
- El juego corre en cada equipo; el servidor solo entrega archivos. La primera visita descarga unos 200 KB (sin contar los videos de YouTube) y después casi todo sale de lo guardado en el equipo.
- Cada página se carga aparte (`React.lazy` en `src/App.tsx`). Un juego nuevo debe entrar igual.
- Lo que se guarda de cada juego se define en `src/lib/progresos.ts`, sin importar ahí sus palabras ni preguntas: ese archivo se descarga al abrir la app.
- `src/lib/rendimiento.ts` activa la clase `ligero` si el equipo es muy sencillo o va a saltos: quita el desenfoque y detiene el fondo.
- `public/.htaccess` se copia a `dist/` y prepara Apache o LiteSpeed: https, direcciones de la app, compresión y archivos guardados.
