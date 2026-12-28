/*
  Modo ligero, para computadores de pocos recursos. Quita lo que más trabajo le
  da al equipo (el desenfoque del vidrio y el movimiento del fondo) y deja igual
  los colores, los textos y los juegos. Se activa solo:
  - al arrancar, si el equipo tiene muy poca memoria o procesador, o
  - después, si la pantalla se está moviendo a saltos.
  El resultado se recuerda unos días en el equipo para no volver a medir.
*/
const CLAVE = "navega-seguro:ligero";
const DIAS = 7;
const MINIMO_FPS = 45;
const VENTANA = 1500;

const activar = () => document.documentElement.classList.add("ligero");

function recordado(): boolean {
  try {
    const cuando = Number(localStorage.getItem(CLAVE));
    return cuando > 0 && Date.now() - cuando < DIAS * 86_400_000;
  } catch {
    return false;
  }
}

function equipoSencillo(): boolean {
  const { deviceMemory, hardwareConcurrency } = navigator as Navigator & { deviceMemory?: number };
  return (deviceMemory ?? 8) <= 2 || (hardwareConcurrency || 8) <= 2;
}

/* Cuenta cuadros por tramos. Con dos tramos lentos seguidos activa el modo ligero. */
function vigilar() {
  let inicio = 0, cuadros = 0, lentos = 0;
  const paso = (t: number) => {
    if (document.hidden || !inicio || t - inicio > VENTANA * 3) {
      // Recién arranca o la pestaña estuvo escondida: ese tramo no cuenta.
      inicio = t;
      cuadros = 0;
    } else {
      cuadros++;
      if (t - inicio >= VENTANA) {
        lentos = (cuadros * 1000) / (t - inicio) < MINIMO_FPS ? lentos + 1 : 0;
        inicio = t;
        cuadros = 0;
        if (lentos === 2) {
          activar();
          try { localStorage.setItem(CLAVE, String(Date.now())); } catch { /* sin almacenamiento */ }
          return;
        }
      }
    }
    requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}

/* Se llama una vez al arrancar la app. */
export function cuidarRendimiento() {
  if (recordado() || equipoSencillo()) activar();
  else setTimeout(vigilar, 2000); // deja pasar la carga, que siempre es más lenta
}
