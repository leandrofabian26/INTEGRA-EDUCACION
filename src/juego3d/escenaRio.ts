/*
  Motor del juego del río: mueve el río, revisa los choques y avisa a la página.
  Todo lo que baja tiene una hora de llegada, así que su lugar depende solo del
  tiempo: en un equipo lento el juego se ve menos fluido, pero no es más difícil.
*/
import { DirectionalLight, Fog, Group, HemisphereLight, Material, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Scene, Texture, WebGLRenderer } from "three";
import { nivelesRio } from "@/content/rio";
import {
  crearFilas, proteccionPorId, PUNTOS_ESQUIVAR, PUNTOS_MEDIO_CORAZON, PUNTOS_SALVAVIDAS, riesgoPorId, VIDA_MAXIMA, type Fila, type Resultado,
} from "@/lib/rio";
import {
  ANCHO_CAMINO, bordes, crearAgua, crearArbolCaido, crearCerros, crearDesconocido, crearGuacamayas, crearNino, crearOrillas, crearPuerto, crearSalvavidas, crearTramo, LARGO_TRAMO, olvidarComunes, texturaCielo,
} from "./modelos";

export type Marcador = { segundos: number; vida: number; puntos: number };
export type Avisos = {
  alCambiar: (m: Marcador) => void;
  alGolpe: (riesgo: string) => void;
  alSalvavidas: (proteccion: string) => void;
  alTerminar: (r: Resultado) => void;
};

const LEJOS = 78;          // distancia a la que aparece cada cosa
const MEDIA_CANOA = 0.6;   // ancho para los choques, un poco menor que el dibujo
const VELOCIDAD_LADO = ANCHO_CAMINO / 0.24;
const VELOCIDAD_PASEO = 5;
const TRAMOS = 3;

type Cosa = { fila: Fila; grupo: Group; eje?: Group; lado?: number; aro?: Group; estado: "viene" | "chocada" | "pasada"; hundido: number };

export function crearEscenaRio(lienzo: HTMLCanvasElement, avisos: Avisos) {
  const calma = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Lo decide src/lib/rendimiento.ts: menos árboles y menos nitidez, el mismo juego.
  const ligero = document.documentElement.classList.contains("ligero");
  const renderer = new WebGLRenderer({ canvas: lienzo, antialias: !ligero, powerPreference: "high-performance" });
  let nitidez = Math.min(window.devicePixelRatio || 1, ligero ? 0.8 : 1.5);
  renderer.setPixelRatio(nitidez);

  const escena = new Scene();
  escena.background = texturaCielo();
  escena.fog = new Fog("#ffd9a0", 45, 118);
  escena.add(new HemisphereLight("#fff6e0", "#5a8f5a", 2.1));
  const sol = new DirectionalLight("#fff0cc", 2);
  sol.position.set(6, 12, 8);
  escena.add(sol);

  const agua = crearAgua();
  escena.add(agua.malla, crearOrillas(), crearCerros());
  const primero = crearTramo(ligero);
  const tramos = Array.from({ length: TRAMOS }, (_, i) => (i ? primero.clone() : primero));
  tramos[1].scale.x = -1; // el del medio va al revés, para que no se note que se repite
  escena.add(...tramos);
  const aves = crearGuacamayas();
  escena.add(aves.grupo);

  const { bote, cuerpo, remada } = crearNino();
  const estela = new Group();
  for (const lado of [-1, 1]) {
    const raya = new Mesh(new PlaneGeometry(0.16, 3.4).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.55 }));
    raya.position.set(lado * 0.85, 0.04, 1.5);
    raya.rotation.y = lado * 0.22;
    estela.add(raya);
  }
  escena.add(bote, estela);
  const desconocido = crearDesconocido();
  desconocido.position.set(0, 0, 12);
  escena.add(desconocido);
  const puerto = crearPuerto();
  puerto.visible = false;
  escena.add(puerto);

  const camara = new PerspectiveCamera(55, 1, 0.5, 160);

  let modo: "paseo" | "jugando" | "gano" | "perdio" = "paseo";
  let indice = 0, transcurrido = 0, vida = VIDA_MAXIMA, puntos = 0, golpes: string[] = [];
  let pendientes: Fila[] = [];
  let cosas: Cosa[] = [];
  let camino = 1, x = 0, golpe = 0, espera = 0;
  let distancia = 0, reloj = 0, pausa = false, ultimoSegundo = -1;

  const avisar = () => avisos.alCambiar({ segundos: Math.max(0, Math.ceil(nivelesRio[indice].segundos - transcurrido)), vida, puntos });

  const quitar = (cosa: Cosa) => {
    escena.remove(cosa.grupo);
    // Las figuras y texturas se comparten; solo el material del letrero es propio.
    cosa.grupo.traverse((o) => { if (o instanceof Mesh && o.material instanceof MeshBasicMaterial) o.material.dispose(); });
  };
  const limpiar = () => { cosas.forEach(quitar); cosas = []; pendientes = []; };

  const poner = (fila: Fila) => {
    const nueva = fila.tipo === "arbol" ? crearArbolCaido(riesgoPorId[fila.id], fila.caminos) : crearSalvavidas(proteccionPorId[fila.id]);
    if (fila.tipo === "salvavidas") nueva.grupo.position.x = (fila.caminos[0] - 1) * ANCHO_CAMINO;
    escena.add(nueva.grupo);
    cosas.push({ fila, ...nueva, estado: "viene", hundido: 0 });
  };

  const terminar = (gano: boolean) => {
    modo = gano ? "gano" : "perdio";
    espera = gano ? 1.1 : 1.4;
    if (gano) puntos += vida * PUNTOS_MEDIO_CORAZON;
    avisar();
  };

  const revisarChoque = (cosa: Cosa, z: number) => {
    if (modo !== "jugando" || cosa.estado !== "viene") return;
    const alcance = cosa.fila.tipo === "arbol" ? 1.5 : 1.7;
    if (z > alcance) {
      cosa.estado = "pasada";
      if (cosa.fila.tipo === "arbol") { puntos += PUNTOS_ESQUIVAR; avisar(); }
      return;
    }
    if (z < -alcance) return;
    if (cosa.fila.tipo === "salvavidas") {
      if (Math.abs(x - cosa.grupo.position.x) > 1.3) return;
      cosa.estado = "chocada";
      vida = Math.min(VIDA_MAXIMA, vida + 1);
      puntos += PUNTOS_SALVAVIDAS;
      avisos.alSalvavidas(cosa.fila.id);
      avisar();
      return;
    }
    const [x1, x2] = bordes(cosa.fila.caminos);
    if (x + MEDIA_CANOA < x1 || x - MEDIA_CANOA > x2) return;
    cosa.estado = "chocada";
    vida -= 1;
    golpe = 1;
    golpes.push(cosa.fila.id);
    avisos.alGolpe(cosa.fila.id);
    if (vida <= 0) terminar(false); else avisar();
  };

  const mover = (dt: number) => {
    reloj += dt;
    const nivel = nivelesRio[indice];
    const velocidad = modo === "jugando" || modo === "gano" ? nivel.velocidad : VELOCIDAD_PASEO;
    distancia += velocidad * dt;

    if (modo === "jugando") {
      transcurrido += dt;
      while (pendientes.length && (pendientes[0].tiempo - transcurrido) * velocidad < LEJOS) poner(pendientes.shift()!);
    } else if (modo === "gano") transcurrido += dt;

    for (const cosa of cosas) {
      // Al perder, lo que venía se queda flotando con la corriente lenta.
      const z = modo === "perdio" ? cosa.grupo.position.z + velocidad * dt : (transcurrido - cosa.fila.tiempo) * velocidad;
      cosa.grupo.position.z = z;
      if (cosa.eje) {
        // Los árboles caen desde la orilla mientras se acercan.
        const caida = Math.min(1, Math.max(0, (z + LEJOS) / 26));
        cosa.eje.rotation.z = cosa.lado ? -cosa.lado * (1 - caida * caida) * 1.25 : Math.sin(reloj * 2 + cosa.fila.tiempo) * 0.04;
      }
      if (cosa.aro) cosa.aro.rotation.y += dt * 1.5;
      if (cosa.estado === "chocada") { cosa.hundido += dt; cosa.grupo.position.y = -cosa.hundido * 16; }
      revisarChoque(cosa, z);
    }
    cosas = cosas.filter((cosa) => (cosa.grupo.position.z < 10 && cosa.grupo.position.y > -5) || (quitar(cosa), false));

    if (modo === "jugando") {
      const s = Math.ceil(nivel.segundos - transcurrido);
      if (s !== ultimoSegundo) { ultimoSegundo = s; avisar(); }
      if (transcurrido >= nivel.segundos) terminar(true);
    } else if (modo !== "paseo") {
      espera -= dt;
      if (espera <= 0) {
        const r: Resultado = { gano: modo === "gano", vida: Math.max(0, vida), puntos, golpes: [...new Set(golpes)] };
        modo = "paseo";
        limpiar();
        puerto.visible = false;
        avisos.alTerminar(r);
      }
    }

    // El puerto llega justo cuando la cuenta atrás marca cero.
    if (puerto.visible) puerto.position.z = (transcurrido - nivel.segundos) * velocidad;

    // Canoa
    const meta = (camino - 1) * ANCHO_CAMINO;
    const falta = meta - x;
    const paso = VELOCIDAD_LADO * dt;
    x = Math.abs(falta) <= paso ? meta : x + Math.sign(falta) * paso;
    golpe = Math.max(0, golpe - dt * 1.6);
    const giro = Math.max(-1, Math.min(1, falta / 2));
    const ladeo = calma ? 0 : Math.sin(golpe * 22) * golpe * 0.28;
    bote.position.set(x, Math.sin(reloj * 2.3) * 0.05, 0);
    bote.rotation.set(Math.sin(reloj * 1.9) * 0.02, bote.rotation.y + (-giro * 0.45 - bote.rotation.y) * Math.min(1, dt * 14), -giro * 0.12 + ladeo);
    estela.position.x = x;
    const ritmo = reloj * (modo === "paseo" ? 2.4 : 4.4);
    remada.rotation.set(0, Math.cos(ritmo) * 0.45, Math.sin(ritmo) * 0.42);
    cuerpo.rotation.z = Math.sin(ritmo) * 0.07;

    // El desconocido se acerca con cada golpe y al final alcanza la canoa.
    const cerca = modo === "perdio" ? 3.6 : modo === "jugando" && vida < VIDA_MAXIMA ? 5 + vida * 0.75 : 13;
    const ajuste = Math.min(1, dt * 2.2);
    desconocido.position.z += (cerca - desconocido.position.z) * ajuste;
    desconocido.position.x += (x - desconocido.position.x) * ajuste;
    desconocido.position.y = Math.sin(reloj * 2 + 1) * 0.05;

    // Paisaje
    agua.avanzar(distancia);
    tramos.forEach((t, i) => { t.position.z = ((distancia + i * LARGO_TRAMO) % (LARGO_TRAMO * TRAMOS)) - 125; });
    aves.aletear(reloj);
    aves.grupo.position.set(((reloj * 3.2) % 90) - 45, 10 + Math.sin(reloj) * 0.6, -34);

    camara.position.x = x * 0.4;
    camara.position.y = 5.4 + (calma ? 0 : Math.sin(golpe * 30) * golpe * 0.12);
    camara.lookAt(x * 0.3, 1.1, -9);
  };

  /* ---------- tamaño y calidad ---------- */
  const ajustarTamano = () => {
    const ancho = lienzo.clientWidth || 1, alto = lienzo.clientHeight || 1;
    renderer.setSize(ancho, alto, false);
    camara.aspect = ancho / alto;
    // En pantallas angostas se abre el lente para que siempre se vean las dos orillas.
    camara.fov = camara.aspect < 1.2 ? Math.min(88, 55 + (1.2 - camara.aspect) * 48) : 55;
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
      transcurrido = 0; vida = VIDA_MAXIMA; puntos = 0; golpes = []; camino = 1; ultimoSegundo = -1; pausa = false;
      pendientes = crearFilas(nuevo);
      puerto.visible = true;
      puerto.position.z = -nivelesRio[nuevo].segundos * nivelesRio[nuevo].velocidad;
      modo = "jugando";
    },
    /* -1 izquierda, 1 derecha */
    girar(lado: -1 | 1) { if (modo === "jugando" && !pausa) camino = Math.max(0, Math.min(2, camino + lado)); },
    pausar(si: boolean) { pausa = si; },
    /* Deja el nivel sin terminarlo. */
    pasear() { limpiar(); puerto.visible = false; modo = "paseo"; camino = 1; pausa = false; },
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
