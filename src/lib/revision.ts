/*
  Modo de revisión: abre los 4 niveles, sus juegos y sus exámenes sin ganar las
  insignias. Existe solo con `npm run dev`; al publicar, `REVISABLE` es falso y
  el botón ni siquiera queda en los archivos. Mientras está encendido no se
  guardan material visto ni insignias de nivel, para poder comprobar los
  candados al apagarlo.
*/
export const REVISABLE = import.meta.env.DEV;
const CLAVE = "navega-seguro:revision";
export const enRevision = () => REVISABLE && localStorage.getItem(CLAVE) === "si";
export const cambiarRevision = (si: boolean) => (si ? localStorage.setItem(CLAVE, "si") : localStorage.removeItem(CLAVE));
