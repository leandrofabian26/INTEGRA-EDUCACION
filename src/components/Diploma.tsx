import { useId } from "react";
import { Barco } from "@/components/Dibujos";
import { insigniasModulo } from "@/content/insignias";

const TITULO = "Fredoka, Nunito, sans-serif";
const TEXTO = "Nunito, sans-serif";
/* Dos colores por insignia, en el mismo orden de los niveles. */
const TONOS = [["#FFB03A", "#FF5C8A"], ["#B06BFF", "#5B4BEF"], ["#35D6C6", "#1A8FE0"], ["#FFC21F", "#FF7A2D"]];

/*
  El diploma, en una hoja horizontal. Es un dibujo (SVG): se ve nítido en
  cualquier pantalla y al imprimir, y no descarga ninguna imagen.
*/
export default function Diploma({ nombre, fecha, className = "" }: { nombre: string; fecha: string; className?: string }) {
  const id = useId().replace(/:/g, "");
  const visible = nombre.charAt(0).toUpperCase() + nombre.slice(1); // los usuarios se guardan en minúscula
  return (
    <svg viewBox="0 0 1123 794" className={className} role="img" aria-label={`Diploma de Ciudadanía Digital para ${nombre}, ${fecha}`}>
      <defs>
        <linearGradient id={`${id}fondo`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#E3EBFF" /></linearGradient>
        <linearGradient id={`${id}nombre`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#D61F62" /><stop offset="1" stopColor="#6A35E8" /></linearGradient>
        <radialGradient id={`${id}sol`}><stop offset="0" stopColor="#FFE27A" /><stop offset="1" stopColor="#FF8A3D" /></radialGradient>
        {TONOS.map(([a, b], i) => <linearGradient key={a} id={`${id}m${i}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>)}
        <clipPath id={`${id}hoja`}><rect width="1123" height="794" rx="34" /></clipPath>
      </defs>
      <g clipPath={`url(#${id}hoja)`}>
        <rect width="1123" height="794" fill={`url(#${id}fondo)`} />
        <circle cx="1030" cy="92" r="250" fill="#FFD23F" opacity=".16" /><circle cx="1030" cy="92" r="185" fill="#FF8A3D" opacity=".2" /><circle cx="1030" cy="92" r="122" fill={`url(#${id}sol)`} />

        {/* Mar, con el barco encima de la primera ola */}
        <path d="M0 668c140-44 260-40 400-8s270 34 420-6 220-38 303-20v160H0Z" fill="#2AC6E8" />
        <svg x="800" y="400" width="270" height="262" viewBox="0 0 220 210"><Barco /></svg>
        <path d="M0 700c150-34 280-22 420 4s280 22 430-10 200-26 273-14v114H0Z" fill="#1F5FD8" />
        <path d="M0 738c170-24 300-10 450 6s300 10 673-22v72H0Z" fill="#3A21B0" />

        <text x="76" y="112" fontFamily={TITULO} fontWeight="600" fontSize="38" fill="#1B3ED6">Diploma de</text>
        <text x="72" y="190" fontFamily={TITULO} fontWeight="600" fontSize="84" fill="#141F4D">Ciudadanía Digital</text>

        <text x="76" y="312" fontFamily={TITULO} fontWeight="600" fontSize={nombre.length > 11 ? 82 : 108} fill={`url(#${id}nombre)`}>{visible}</text>
        <text fontFamily={TEXTO} fontWeight="600" fontSize="27" fill="#141F4D">
          <tspan x="76" y="368">Recibes este reconocimiento porque pasaste los 4 niveles</tspan>
          <tspan x="76" y="404">y obtuviste las insignias suficientes para aprobar</tspan>
          <tspan x="76" y="440">Ciudadanía Digital. ¡Navegas seguro!</tspan>
        </text>

        {insigniasModulo.map(({ id: clave, titulo, icono: Icono }, i) => {
          const x = 128 + i * 172, corte = titulo.lastIndexOf(" ", titulo.length > 22 ? 9 : 99);
          return (
            <g key={clave}>
              <circle cx={x} cy="523" r="44" fill="#fff" /><circle cx={x} cy="523" r="38" fill={`url(#${id}m${i})`} />
              <Icono x={x - 20} y={503} width={40} height={40} color="#fff" />
              <text textAnchor="middle" fontFamily={TEXTO} fontWeight="800" fontSize="17" fill="#141F4D"><tspan x={x} y="588">{titulo.slice(0, corte)}</tspan><tspan x={x} y="608">{titulo.slice(corte + 1)}</tspan></text>
            </g>
          );
        })}

        <text x="76" y="772" fontFamily={TEXTO} fontWeight="800" fontSize="21" fill="#fff">{fecha}</text>
        <text x="1047" y="772" textAnchor="end" fontFamily={TITULO} fontWeight="600" fontSize="25" fill="#fff">Navega Seguro</text>
      </g>
    </svg>
  );
}
