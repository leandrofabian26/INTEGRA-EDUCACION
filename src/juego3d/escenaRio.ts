/*
  Motor del juego de Desconocidos: mueve la canoa o la bicicleta, revisa los
  choques y avisa a la página. Cada obstáculo está en un metro fijo del recorrido;
  el que se mueve es el mundo, y el niño se queda siempre en el mismo sitio.
*/
import { DirectionalLight, Fog, Group, HemisphereLight, InstancedMesh, Material, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Scene, Texture, WebGLRenderer } from "three";
import { nivelesRio, type Tramo } from "@/content/rio";
import { sonar } from "@/lib/sonidos";
import {
  crearFilas, DISTANCIA_PERRO, distanciaPerro, EMPUJON_MORDISCO, fuerzaRemo, metrosTotales, nuevaVelocidad, pedalear, proteccionPorId, PUNTOS_AYUDA, PUNTOS_ESQUIVAR, PUNTOS_MEDIO_CORAZON, remar, riesgoPorId, ritmoEn, tramoEn,
  VELOCIDAD_MAXIMA_SUBIDA, VIDA_MAXIMA, type Fila, type Resultado,
} from "@/lib/rio";
import { ANCHO_CAMINO, bordes, crearAyuda, crearChispas, crearMeta, crearObstaculo, crearPiedra, crearPiedritas, crearRemolino, olvidarComunes } from "./obstaculos";
import { crearAgua, crearCerros, crearNubes, crearOrillas, crearTramo, crearVia, LARGO_TRAMO, NEBLINA, ORILLA, texturaCielo } from "./paisaje";
import { crearDesconocido, crearGuacamayas, crearNino, crearNinoEnBici, crearPerro, crearTonina } from "./personajes";

export type Marcador = {
  segundos: number; vida: number; puntos: number;
  avance: number;          // de 0 a 100, hasta la meta
  terreno: Tramo["tipo"];
  fuerza: number;          // de 0 a 10, en el río y en las subidas
  perro: boolean;          // el perro está por alcanzarlo
};
export type Avisos = {
  alCambiar: (m: Marcador) => void;
  alGolpe: (riesgo: string) => void;
  alAyuda: (proteccion: string) => void;
  alMordisco: () => void;
  alTerminar: (r: Resultado) => void;
};

const LEJOS = 88;          // distancia a la que aparece cada cosa
const MEDIO_NINO = 0.55;   // ancho para los choques, un poco menor que el dibujo
const VELOCIDAD_LADO = ANCHO_CAMINO / 0.2;
const VELOCIDAD_PASEO = 5;
const TRAMOS = 3;
const FIN_SELVA = 132;     // un poco después de donde la neblina lo tapa todo
const AVISO_PIEDRA = 0.95; // segundos antes de llegar en que la piedra deja de seguir al niño: el tiempo para esquivarla
const INCLINACION = { rio: 0, bajada: -0.13, subida: 0.15 };

type Cosa = { fila: Fila; grupo: Group; eje?: Group; lado?: number; aro?: Group; estado: "viene" | "chocada" | "pasada"; tiempo: number; fija?: boolean };

export function crearEscenaRio(lienzo: HTMLCanvasElement, avisos: Avisos) {
  const calma = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Lo decide src/lib/rendimiento.ts: menos árboles y menos nitidez, el mismo juego.
  // Puede cambiar mientras se juega, así que se vuelve a mirar al empezar cada nivel.
  const esLigero = () => document.documentElement.classList.contains("ligero");
  let ligero = esLigero();
  const renderer = new WebGLRenderer({ canvas: lienzo, antialias: !ligero, powerPreference: "high-performance" });
  let nitidez = Math.min(window.devicePixelRatio || 1, ligero ? 0.8 : 1.5);
  renderer.setPixelRatio(nitidez);

  const escena = new Scene();
  escena.background = texturaCielo();
  escena.fog = new Fog(NEBLINA, 50, 122);
  escena.add(new HemisphereLight("#fff4e6", "#7a9a86", 1.75));
  const sol = new DirectionalLight("#fff0d0", 1.9);
  sol.position.set(6, 12, 8);
  const aves = crearGuacamayas(), nubes = crearNubes();
  escena.add(sol, crearCerros(), nubes, aves.grupo);

  // Todo lo que se inclina en las bajadas y subidas va en el mundo.
  const mundo = new Group();
  escena.add(mundo);
  let tramos: Group[] = [];
  const sembrarSelva = () => {
    const primero = crearTramo(ligero);
    tramos = Array.from({ length: TRAMOS }, (_, i) => (i ? primero.clone() : primero));
    tramos[1].scale.x = -1; // el del medio va al revés, para que no se note que se repite
    mundo.add(...tramos);
  };
  const quitarSelva = () => {
    mundo.remove(...tramos);
    tramos.forEach((tramo) => tramo.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      o.geometry.dispose();
      if (o instanceof InstancedMesh) o.dispose();
      const { map } = o.material as Material & { map?: Texture };
      if (map) { map.dispose(); (o.material as Material).dispose(); } // el mural; el otro material lo comparten todos
    }));
  };
  sembrarSelva();

  // Hay dos ambientes completos y se muestra uno: canoa en el río o bicicleta en la vía.
  const agua = crearAgua(), nino = crearNino();
  const estela = new Group();
  for (const lado of [-1, 1]) {
    const raya = new Mesh(new PlaneGeometry(0.16, 3.4).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.55 }));
    raya.position.set(lado * 0.85, 0.04, 1.5);
    raya.rotation.y = lado * 0.22;
    estela.add(raya);
  }
  const tonina = crearTonina();
  tonina.visible = false;
  const via = crearVia(), bici = crearNinoEnBici();
  const ambientes = {
    canoa: { grupo: new Group(), suelo: agua, jugador: nino.bote, rival: crearDesconocido(false), ondear: nino.ondear, meta: crearMeta("Puerto seguro") },
    bici: { grupo: new Group(), suelo: via, jugador: bici.grupo, rival: crearDesconocido(true), ondear: bici.ondear, meta: crearMeta("Zona segura") },
  };
  ambientes.canoa.grupo.add(agua.malla, crearOrillas(false), estela, tonina);
  ambientes.bici.grupo.add(via.malla, crearOrillas(true));
  for (const a of Object.values(ambientes)) {
    a.rival.bote.position.z = 13;
    a.meta.visible = false;
    a.grupo.add(a.jugador, a.rival.bote, a.meta);
    mundo.add(a.grupo);
  }

  const perro = crearPerro();
  perro.grupo.visible = false;
  ambientes.bici.grupo.add(perro.grupo);

  const chispas = crearChispas(ligero ? 24 : 48);
  mundo.add(chispas.malla);

  const camara = new PerspectiveCamera(55, 1, 0.5, 190);
  let lente = 55, extra = 0;

  let modo: "paseo" | "jugando" | "gano" | "perdio" = "paseo";
  let motivo: Resultado["motivo"] = "meta";
  let indice = 0, transcurrido = 0, recorrido = 0, velocidad = VELOCIDAD_PASEO, vida = VIDA_MAXIMA, puntos = 0, golpes: string[] = [];
  let pendientes: Fila[] = [];
  let cosas: Cosa[] = [];
  let camino = 1, x = 0, golpe = 0, espera = 0;
  let distancia = 0, reloj = 0, pausa = false, ultimoAviso = "";
  let cercaPerro = DISTANCIA_PERRO, xPerro = 0, descansoPerro = 0, ladra = 0;
  let rumbo = 0, vuelta = 0; // hacia dónde mira, y el giro que da al caer en un remolino
  let pedal = 0, pedalMeta = 0, inclinacion = 0, polvo = 0;
  let brazada = 1, ladoRemo = 1; // la remada va de 0 a 1, una vez por cada lado

  let ambiente = ambientes.canoa;
  const vestir = (vehiculo: "canoa" | "bici") => {
    ambiente = ambientes[vehiculo];
    ambientes.canoa.grupo.visible = vehiculo === "canoa";
    ambientes.bici.grupo.visible = vehiculo === "bici";
  };
  vestir("canoa");

  // Solo avisa cuando cambia algo que se ve, para no redibujar la página en cada cuadro.
  const avisar = () => {
    const { tramo, parte } = tramoEn(indice, recorrido);
    const m: Marcador = {
      segundos: Math.max(0, Math.ceil(nivelesRio[indice].segundos - transcurrido)), vida: Math.max(0, vida), puntos,
      avance: Math.min(100, Math.round((recorrido / metrosTotales(indice)) * 50) * 2),
      terreno: tramo.tipo,
      fuerza: tramo.tipo === "subida" ? Math.max(0, Math.min(10, Math.round((velocidad / VELOCIDAD_MAXIMA_SUBIDA) * 10))) : tramo.tipo === "rio" ? Math.round(fuerzaRemo(velocidad, tramo, parte) * 10) : 0,
      perro: tramo.tipo === "subida" && cercaPerro < 4,
    };
    const clave = Object.values(m).join();
    if (clave === ultimoAviso) return;
    ultimoAviso = clave;
    avisos.alCambiar(m);
  };

  const quitar = (cosa: Cosa) => {
    mundo.remove(cosa.grupo);
    // Las figuras y texturas se comparten; solo el material del letrero es propio.
    cosa.grupo.traverse((o) => { if (o instanceof Mesh && o.userData.propio) (o.material as Material).dispose(); });
  };
  const limpiar = () => { cosas.forEach(quitar); cosas = []; pendientes = []; };

  const poner = (fila: Fila) => {
    const enVia = ambiente === ambientes.bici;
    const riesgo = riesgoPorId[fila.id];
    const nueva = fila.tipo === "piedritas" ? crearPiedritas() : fila.tipo === "ayuda" ? crearAyuda(proteccionPorId[fila.id], enVia)
      : fila.forma === "remolino" ? crearRemolino(riesgo)
      : fila.forma === "piedra" ? crearPiedra(riesgo)
      : crearObstaculo(riesgo, fila.caminos, enVia);
    if (fila.tipo !== "riesgo" || fila.forma === "piedra") nueva.grupo.position.x = (fila.caminos[0] - 1) * ANCHO_CAMINO;
    mundo.add(nueva.grupo);
    cosas.push({ fila, ...nueva, estado: "viene", tiempo: 0 });
  };

  const terminar = (por: Resultado["motivo"]) => {
    motivo = por;
    modo = por === "meta" ? "gano" : "perdio";
    espera = por === "meta" ? 1 : 1.4;
    sonar(por === "meta" ? "victoria" : "derrota");
    if (por === "meta") puntos += vida * PUNTOS_MEDIO_CORAZON;
  };

  const revisarChoque = (cosa: Cosa, z: number) => {
    if (modo !== "jugando" || cosa.estado !== "viene") return;
    const alcance = 1.5;
    if (z > alcance) {
      cosa.estado = "pasada";
      if (cosa.fila.tipo === "riesgo") { puntos += PUNTOS_ESQUIVAR; sonar("esquivar"); }
      return;
    }
    if (z < -alcance) return;
    if (cosa.fila.tipo === "ayuda") {
      if (Math.abs(x - cosa.grupo.position.x) > 1.3) return;
      cosa.estado = "chocada";
      vida = Math.min(VIDA_MAXIMA, vida + 1);
      chispas.soltar(12, [x, 1.2, -0.6], ["#6df0b0", "#ffe04a", "#ffffff"], 5, 0.17);
      puntos += PUNTOS_AYUDA;
      sonar("ayuda");
      avisos.alAyuda(cosa.fila.id);
      return;
    }
    if (cosa.fila.tipo === "piedritas") {
      if (Math.abs(x - cosa.grupo.position.x) > 1.35) return;
      cosa.estado = "chocada";
      velocidad *= 0.4;
      golpe = 0.7;
      sonar("piedritas");
      chispas.soltar(8, [x, 0.4, -0.6], ["#e6dcea", "#d9793f"], 4, 0.15);
      return;
    }
    const [x1, x2] = cosa.fila.forma === "piedra" ? [cosa.grupo.position.x - 1.2, cosa.grupo.position.x + 1.2] : bordes(cosa.fila.caminos);
    if (x + MEDIO_NINO < x1 || x - MEDIO_NINO > x2) return;
    if (cosa.fila.forma === "remolino" && !calma) vuelta = Math.PI * 2;
    cosa.estado = "chocada";
    vida -= 1;
    golpe = 1;
    sonar(cosa.fila.forma === "remolino" ? "remolino" : ambiente === ambientes.bici ? "choque" : "chapuzon");
    chispas.soltar(14, [x, 1, -1], ["#ffe04a", "#ff6a3d", "#ffffff"], 6, 0.2);
    if (ambiente === ambientes.bici) velocidad *= 0.6; // el golpe también frena la bicicleta
    golpes.push(cosa.fila.id);
    avisos.alGolpe(cosa.fila.id);
    if (vida <= 0) terminar("golpes");
  };

  /* Mete el remo al agua, una vez por cada lado. */
  const darRemada = () => {
    brazada = 0;
    ladoRemo = -ladoRemo;
    if (!calma) chispas.soltar(ligero ? 3 : 6, [x + ladoRemo * 1.7, 0.15, -0.5], ["#ffffff", "#9ff0ee"], 3.2, 0.14);
  };

  const mover = (dt: number) => {
    reloj += dt;
    const enBici = ambiente === ambientes.bici;
    const { tramo, parte } = tramoEn(indice, recorrido);
    const subiendo = modo === "jugando" && tramo.tipo === "subida";

    if (modo === "jugando") velocidad = nuevaVelocidad(velocidad, tramo, parte, dt);
    else if (modo === "perdio") velocidad += (2.5 - velocidad) * Math.min(1, dt * 3);
    else if (modo === "paseo") velocidad = VELOCIDAD_PASEO;
    else velocidad = Math.max(velocidad, 9); // cruza la meta con impulso
    distancia += velocidad * dt;

    // El perro sale en cada subida. Si alcanza la bicicleta la muerde: la frena y la devuelve un poco.
    if (subiendo) {
      descansoPerro = Math.max(0, descansoPerro - dt);
      if (!descansoPerro) cercaPerro = distanciaPerro(cercaPerro, velocidad, indice, dt);
      ladra -= dt;
      if (ladra <= 0 && !descansoPerro && cercaPerro < DISTANCIA_PERRO) { sonar("ladrido"); ladra = 1.5 + Math.random(); }
      if (cercaPerro <= 0.9) {
        velocidad = EMPUJON_MORDISCO;
        sonar("mordisco");
        golpe = 0.8;
        chispas.soltar(10, [xPerro, 0.8, 1], ["#ffe04a", "#ffffff"], 4, 0.15);
        cercaPerro = 1.6;
        descansoPerro = 2.2;
        avisos.alMordisco();
      } else if (descansoPerro) cercaPerro = Math.min(DISTANCIA_PERRO, cercaPerro + 2.5 * dt);
    } else cercaPerro = Math.min(DISTANCIA_PERRO + 5, cercaPerro + 9 * dt);

    if (modo !== "paseo") recorrido = Math.max(0, recorrido + velocidad * dt);
    if (modo === "jugando") {
      transcurrido += dt;
      while (pendientes.length && pendientes[0].metros - recorrido < LEJOS) poner(pendientes.shift()!);
    }

    for (const cosa of cosas) {
      const piedra = cosa.fila.forma === "piedra";
      // Las piedras bajan más rápido que el río, pero llegan en su metro como todo lo demás.
      const falta = recorrido - cosa.fila.metros;
      const z = falta * (piedra && falta < 0 ? 1.5 : 1);
      if (piedra && modo === "jugando" && cosa.estado === "viene") {
        const { position } = cosa.grupo;
        // Busca al niño y, cuando ya está cerca, sigue derecho por el camino que escogió.
        // Cuenta como si remara a buen ritmo, para que frenar o acelerar no cambie la decisión.
        cosa.fija ||= -falta <= Math.max(velocidad, ritmoEn(tramo, parte)) * AVISO_PIEDRA;
        const sigue = !cosa.fija;
        const hacia = sigue ? (camino - 1) * ANCHO_CAMINO : Math.round(position.x / ANCHO_CAMINO) * ANCHO_CAMINO;
        const paso = (sigue ? 3.4 : 9) * dt;
        position.x += Math.max(-paso, Math.min(paso, hacia - position.x));
      }
      cosa.grupo.position.z = z;
      if (cosa.eje) {
        // Los árboles caen desde la orilla mientras se acercan.
        const caida = Math.min(1, Math.max(0, (z + LEJOS) / 28));
        cosa.eje.rotation.z = cosa.lado ? -cosa.lado * (1 - caida * caida) * 1.25 : enBici ? 0 : Math.sin(reloj * 2 + cosa.fila.metros) * 0.04;
      }
      if (cosa.aro) cosa.aro.rotation.y += dt * (cosa.fila.forma === "remolino" ? 5 : 1.5);
      if (cosa.estado === "chocada" && cosa.fila.forma !== "remolino") {
        cosa.tiempo += dt;
        // En el río el árbol se hunde; lo demás salta y desaparece.
        if (cosa.fila.tipo === "riesgo" && !enBici) cosa.grupo.position.y = -cosa.tiempo * 16;
        else { cosa.grupo.position.y = cosa.tiempo * 12; cosa.grupo.scale.setScalar(Math.max(0.01, 1 - cosa.tiempo * 2.2)); }
      }
      revisarChoque(cosa, z);
    }
    cosas = cosas.filter((cosa) => (cosa.grupo.position.z < 10 && cosa.tiempo < 0.45) || (quitar(cosa), false));

    const meta = metrosTotales(indice);
    if (modo === "jugando") {
      if (recorrido >= meta) terminar("meta");
      else if (transcurrido >= nivelesRio[indice].segundos) terminar("tiempo");
      avisar();
    } else if (modo !== "paseo") {
      espera -= dt;
      if (espera <= 0) {
        const r: Resultado = { gano: motivo === "meta", motivo, vida: Math.max(0, vida), puntos, golpes: [...new Set(golpes)] };
        modo = "paseo";
        limpiar();
        ambiente.meta.visible = false;
        avisos.alTerminar(r);
      }
    }
    if (ambiente.meta.visible) ambiente.meta.position.z = recorrido - meta;

    // El niño
    const destino = (camino - 1) * ANCHO_CAMINO;
    const falta = destino - x;
    const paso = VELOCIDAD_LADO * dt;
    x = Math.abs(falta) <= paso ? destino : x + Math.sign(falta) * paso;
    golpe = Math.max(0, golpe - dt * 1.6);
    const giro = Math.max(-1, Math.min(1, falta / 2));
    const ladeo = calma ? 0 : Math.sin(golpe * 22) * golpe * 0.28;
    const { jugador } = ambiente;
    jugador.position.x = x;
    rumbo += (-giro * 0.45 - rumbo) * Math.min(1, dt * 14);
    vuelta = Math.max(0, vuelta - dt * 9);
    jugador.rotation.y = rumbo + vuelta;
    if (enBici) {
      jugador.rotation.z += (-giro * 0.32 + ladeo - jugador.rotation.z) * Math.min(1, dt * 16);
      bici.rodar(velocidad * dt);
      if (modo === "paseo") pedalMeta += dt * 5;
      pedal += (pedalMeta - pedal) * Math.min(1, dt * 12);
      bici.pedalear(pedal);
      // En la subida se para en los pedales; en la bajada se agacha.
      const postura = subiendo ? -0.42 : modo === "jugando" ? -0.5 : -0.18;
      bici.cuerpo.rotation.x += (postura - bici.cuerpo.rotation.x) * Math.min(1, dt * 4);
      bici.cuerpo.rotation.z = subiendo ? Math.sin(pedal) * 0.12 : 0;
    } else {
      jugador.position.y = Math.sin(reloj * 2.3) * 0.05;
      // En el menú rema solo; en el juego, una remada por cada toque.
      if (modo === "paseo" && brazada >= 1.9) darRemada();
      brazada += dt / 0.42;
      const parteRemo = Math.min(1, brazada), hala = Math.sin(parteRemo * Math.PI);
      // El remo entra adelante, va hacia atrás por el agua y el cuerpo lo acompaña.
      const sigueRemo = Math.min(1, dt * 24), { remada, cuerpo } = nino;
      const barre = brazada < 1 ? ladoRemo * (0.75 - parteRemo * 1.5) : 0;
      remada.rotation.y += (barre - remada.rotation.y) * sigueRemo;
      remada.rotation.z += (-ladoRemo * (0.1 + hala * 0.5) - remada.rotation.z) * sigueRemo;
      cuerpo.rotation.x += (hala * (0.5 - parteRemo) * -0.7 - cuerpo.rotation.x) * sigueRemo;
      cuerpo.rotation.z = -ladoRemo * hala * 0.1;
      jugador.position.z += ((calma ? 0 : hala * -0.45) - jugador.position.z) * Math.min(1, dt * 14);
      jugador.rotation.x = Math.sin(reloj * 1.9) * 0.02 + (calma ? 0 : hala * 0.05);
      jugador.rotation.z = -giro * 0.12 + ladeo - (calma ? 0 : ladoRemo * hala * 0.05);
      estela.position.x = x;
      estela.scale.z = modo === "jugando" ? 0.45 + fuerzaRemo(velocidad, tramo, parte) * 0.75 : 0.7;
      // La tonina salta cerca de una orilla, lejos del camino de la canoa.
      const salto = calma ? 9 : (reloj + 5) % 9, orilla = Math.floor((reloj + 5) / 9) % 2 ? 1 : -1;
      tonina.visible = salto < 1.5;
      if (tonina.visible) {
        const parte = salto / 1.5;
        tonina.position.set(orilla * (ORILLA - 0.7), Math.sin(parte * Math.PI) * 2.1 - 0.7, -17 - parte * 7);
        tonina.rotation.set(Math.cos(parte * Math.PI) * 0.95, orilla * 0.12, 0);
      }
    }
    ambiente.ondear(calma ? 0 : reloj, Math.min(1, Math.abs(velocidad) / 26));

    // Polvo de las llantas.
    polvo -= dt;
    if (!calma && enBici && polvo <= 0 && velocidad > 11) {
      polvo = 0.09;
      chispas.soltar(2, [x, 0.15, 1.2], ["#f0a468", "#ffd0a0"], 2.4, 0.1);
    }
    chispas.mover(dt, velocidad * dt);

    perro.grupo.visible = enBici && modo !== "paseo" && cercaPerro < DISTANCIA_PERRO + 3;
    if (perro.grupo.visible) {
      // Corre a un lado de la rueda, para que se vea venir.
      xPerro += (x + (x > 1 ? -0.95 : 0.95) - xPerro) * Math.min(1, dt * 5);
      perro.grupo.position.set(xPerro, 0, cercaPerro);
      perro.correr(reloj * 15);
    }

    // El desconocido se acerca con cada golpe. En las subidas le deja el lugar al perro.
    const cerca = modo === "perdio" ? 3.6 : modo === "jugando" && vida < VIDA_MAXIMA && !subiendo ? 5 + vida * 0.75 : 13;
    const ajuste = Math.min(1, dt * 2.2);
    const rival = ambiente.rival.bote;
    if (!calma) { ambiente.rival.cuadritos.rotation.y = reloj * 1.4; ambiente.rival.cuadritos.position.y = 1.68 + Math.sin(reloj * 3) * 0.08; }
    rival.position.z += (cerca - rival.position.z) * ajuste;
    rival.position.x += (x - rival.position.x) * ajuste;
    rival.position.y = enBici ? 0 : Math.sin(reloj * 2 + 1) * 0.05;

    // Paisaje
    ambiente.suelo.avanzar(distancia);
    tramos.forEach((t, i) => {
      t.position.z = ((distancia + i * LARGO_TRAMO) % (LARGO_TRAMO * TRAMOS)) - 125;
      // Lo que está más allá de la neblina no se dibuja.
      t.children.forEach((mitad, k) => { mitad.visible = t.position.z - (k * LARGO_TRAMO) / 2 > -FIN_SELVA; });
    });
    nubes.position.x = Math.sin(reloj * 0.02) * 14;
    aves.aletear(reloj);
    aves.grupo.position.set(((reloj * 3.2) % 90) - 45, 10 + Math.sin(reloj) * 0.6, -34);
    const terreno = modo === "paseo" ? 0 : INCLINACION[tramo.tipo];
    inclinacion += (terreno - inclinacion) * Math.min(1, dt * 2.4);
    mundo.rotation.x = inclinacion;

    camara.position.x = x * 0.4;
    camara.position.y = 5.4 + (calma ? 0 : Math.sin(golpe * 30) * golpe * 0.12);
    camara.lookAt(x * 0.3, 1.1 + Math.sin(inclinacion) * 6, -9);
    // Al ir rápido se abre el lente: da sensación de velocidad.
    const abrir = calma || modo !== "jugando" ? 0 : Math.min(11, Math.max(0, velocidad - 13) * 0.9);
    extra += (abrir - extra) * Math.min(1, dt * 3);
    if (Math.abs(camara.fov - lente - extra) > 0.05) { camara.fov = lente + extra; camara.updateProjectionMatrix(); }
  };

  /* ---------- tamaño y calidad ---------- */
  const ajustarTamano = () => {
    const ancho = lienzo.clientWidth || 1, alto = lienzo.clientHeight || 1;
    renderer.setSize(ancho, alto, false);
    camara.aspect = ancho / alto;
    // En pantallas angostas se abre el lente para que siempre se vean las dos orillas.
    lente = camara.aspect < 1.2 ? Math.min(84, 55 + (1.2 - camara.aspect) * 48) : 55;
    camara.fov = lente + extra;
    camara.position.z = 9;
    camara.updateProjectionMatrix();
  };
  const observador = new ResizeObserver(ajustarTamano);
  observador.observe(lienzo);
  ajustarTamano();

  // Si el equipo va lento, se baja la nitidez poco a poco en vez de trabar el juego.
  // Si bajarla no ayudó, la demora no viene de ahí: se devuelve y no se intenta más.
  let cuadros = 0, suma = 0, antes = 0, ayuda = true;
  const cambiarNitidez = (n: number) => { nitidez = n; renderer.setPixelRatio(n); ajustarTamano(); };
  const medir = (dt: number) => {
    cuadros++; suma += dt;
    if (cuadros < 45) return;
    const media = suma / cuadros;
    if (antes && media > antes * 0.92) { ayuda = false; cambiarNitidez(nitidez / 0.75); }
    antes = 0;
    if (ayuda && media > 0.028 && nitidez > 0.5) { antes = media; cambiarNitidez(nitidez * 0.75); }
    cuadros = 0; suma = 0;
  };

  /* Si el equipo pasó a modo ligero en mitad de un nivel, el siguiente ya empieza con menos plantas y menos nitidez. */
  const revisarModo = () => {
    if (ligero || !esLigero()) return;
    ligero = true;
    quitarSelva();
    sembrarSelva();
    if (nitidez > 0.8) cambiarNitidez(0.8);
    cuadros = 0; suma = 0; antes = 0;
  };

  let anterior = performance.now(), pedido = 0;
  const cuadro = (ahora: number) => {
    pedido = requestAnimationFrame(cuadro);
    const real = (ahora - anterior) / 1000;
    anterior = ahora;
    if (pausa) return;
    if (real < 0.5) medir(real);
    mover(Math.min(real, 0.1));
    renderer.render(escena, camara);
  };
  pedido = requestAnimationFrame(cuadro);

  return {
    iniciar(nuevo: number) {
      limpiar();
      indice = nuevo;
      vestir(nivelesRio[nuevo].vehiculo);
      transcurrido = 0; recorrido = 0; vida = VIDA_MAXIMA; puntos = 0; golpes = []; camino = 1; vuelta = 0; cercaPerro = DISTANCIA_PERRO + 5; descansoPerro = 0; ultimoAviso = ""; pausa = false;
      pendientes = crearFilas(nuevo);
      ambiente.rival.bote.position.z = 13;
      ambiente.meta.visible = true;
      modo = "jugando";
    },
    /* Muestra la canoa o la bicicleta mientras corre el 3, 2, 1. */
    preparar(nuevo: number) { revisarModo(); vestir(nivelesRio[nuevo].vehiculo); camino = 1; },
    /* -1 izquierda, 1 derecha */
    girar(lado: -1 | 1) {
      if (modo !== "jugando" || pausa) return;
      const nuevo = Math.max(0, Math.min(2, camino + lado));
      if (nuevo !== camino) sonar("giro");
      camino = nuevo;
    },
    /* Una remada o un pedalazo por cada toque. En las bajadas no hace falta. */
    impulsar() {
      if (modo !== "jugando" || pausa) return;
      const { tramo, parte } = tramoEn(indice, recorrido);
      if (tramo.tipo === "rio") {
        velocidad = remar(velocidad, tramo, parte);
        darRemada();
        sonar("remada");
      }
      if (tramo.tipo !== "subida") return;
      velocidad = pedalear(velocidad, indice);
      sonar("pedal");
      pedalMeta += Math.PI * 0.8;
    },
    pausar(si: boolean) { pausa = si; },
    /* Deja el nivel sin terminarlo. */
    pasear() { limpiar(); ambiente.meta.visible = false; modo = "paseo"; camino = 1; pausa = false; },
    destruir() {
      cancelAnimationFrame(pedido);
      observador.disconnect();
      limpiar();
      escena.traverse((o) => {
        if (!(o instanceof Mesh)) return;
        o.geometry.dispose();
        for (const m of [o.material].flat() as (Material & { map?: Texture })[]) { m.map?.dispose(); m.dispose(); }
      });
      (escena.background as Texture).dispose();
      olvidarComunes();
      renderer.dispose();
    },
  };
}

export type EscenaRio = ReturnType<typeof crearEscenaRio>;
