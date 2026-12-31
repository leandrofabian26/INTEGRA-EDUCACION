import { ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Maximize, Menu, Minimize, Volume2, VolumeX, X } from "lucide-react";
import Navegacion from "./Navegacion";
import ControlLetra from "./ControlLetra";
import EstadoConexion from "./EstadoConexion";
import { alCambiarSilencio, ambiente, cambiarSilencio, enSilencio } from "@/lib/sonidos";

const boton = "vidrio grid place-items-center h-12 w-12 shrink-0 rounded-full text-primary";

/*
  Marco de los juegos: usa toda la pantalla. El menú queda escondido a la
  izquierda y se abre con el botón de las tres rayas.
*/
export default function LayoutJuego({ cabecera, children, alAbrirMenu, en3D }: { cabecera: ReactNode; children: ReactNode; alAbrirMenu?: () => void; en3D?: boolean }) {
  const [abierto, setAbierto] = useState(false);
  const [completa, setCompleta] = useState(Boolean(document.fullscreenElement));
  const callado = useSyncExternalStore(alCambiarSilencio, enSilencio);
  const cerrar = useRef<HTMLButtonElement>(null);
  const abrir = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const alCambiar = () => setCompleta(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", alCambiar);
    return () => document.removeEventListener("fullscreenchange", alCambiar);
  }, []);

  // Al salir del juego se apaga el fondo y se sale también de la pantalla completa.
  useEffect(() => () => { ambiente(null); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }, []);

  useEffect(() => {
    if (!abierto) return;
    cerrar.current?.focus();
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") ocultar(); };
    document.addEventListener("keydown", tecla);
    return () => document.removeEventListener("keydown", tecla);
  }, [abierto]);

  const ocultar = () => { setAbierto(false); abrir.current?.focus(); };
  const cambiarPantalla = () => {
    const cambio = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    cambio.catch(() => { /* el navegador no lo permite: el juego sigue igual */ });
  };

  return (
    <div className={`min-h-screen ${en3D ? "sin-desenfoque" : ""}`}>
      {abierto && <div className="fixed inset-0 z-40 bg-[#0a1050]/55" onClick={ocultar} aria-hidden="true" />}
      <div className={`cajon fixed inset-y-0 left-0 z-50 flex flex-col gap-3 p-3 w-[19rem] max-w-[88vw] ${abierto ? "abierto" : ""}`}>
        <div className="flex items-center justify-between gap-2">
          <button ref={cerrar} type="button" className={boton} onClick={ocultar} aria-label="Esconder el menú"><X className="h-6 w-6" aria-hidden="true" /></button>
          <div className="flex items-center gap-2"><EstadoConexion /><ControlLetra /></div>
        </div>
        <Navegacion cajon />
      </div>

      <div className="px-3 md:px-6 py-3">
        <header className="relative z-10 flex items-center gap-3 mb-3">
          <button ref={abrir} type="button" className={boton} onClick={() => { alAbrirMenu?.(); setAbierto(true); }} aria-label="Mostrar el menú" aria-expanded={abierto}><Menu className="h-6 w-6" aria-hidden="true" /></button>
          <div className="flex-1 min-w-0">{cabecera}</div>
          {/* Suelta el botón después del clic: si no, la barra espaciadora de la bicicleta lo volvería a oprimir. */}
          <button type="button" className={boton} onClick={(e) => { cambiarSilencio(); if (e.detail) e.currentTarget.blur(); }} aria-pressed={callado} aria-label="Silenciar los sonidos">
            {callado ? <VolumeX className="h-6 w-6" aria-hidden="true" /> : <Volume2 className="h-6 w-6" aria-hidden="true" />}
          </button>
          {document.fullscreenEnabled && (
            <button type="button" className={boton} onClick={cambiarPantalla} aria-label={completa ? "Salir de pantalla completa" : "Ver en pantalla completa"}>
              {completa ? <Minimize className="h-6 w-6" aria-hidden="true" /> : <Maximize className="h-6 w-6" aria-hidden="true" />}
            </button>
          )}
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}
