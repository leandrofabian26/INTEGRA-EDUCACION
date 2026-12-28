/*
  Figuras para el dorso de las cartas, inspiradas en el arte rupestre de la
  serranía de La Lindosa (Guaviare): animales de la selva, manos, personas y
  formas geométricas en ocre. Son dibujos propios, no copias de las pinturas.
*/
const trazo = { fill: "none", stroke: "currentColor", strokeWidth: 4, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const figuras: JSX.Element[] = [
  // venado
  <g key="venado"><path d="M12 34c2-6 8-8 16-8h12l6-8 8 3 3 5-8 3-3 8c-2 4-6 5-10 5H22c-6 0-10-3-10-8Z" /><path {...trazo} strokeWidth="3.5" d="M17 40l-2 16M24 41l1 15M37 41l-1 15M43 39l3 17M12 33l-5-3M48 17l-4-10M48 17l4-11M45 11l-5-2M51 10l5-3" /></g>,
  // tortuga vista desde arriba
  <g key="tortuga"><ellipse cx="32" cy="33" rx="15" ry="18" /><circle cx="32" cy="9" r="5.5" /><path {...trazo} strokeWidth="5" d="M20 21 9 14M44 21l11-7M20 45 9 53M44 45l11 8M32 51v8" /><path d="M32 20v26M22 28l20 10M42 28 22 38" fill="none" stroke="var(--piedra)" strokeWidth="2.5" /></g>,
  // mano
  <g key="mano"><path d="M20 34c0-4 4-6 12-6s14 3 14 10c0 12-5 20-14 20S20 48 20 34Z" /><path {...trazo} strokeWidth="6.5" d="M23 32 17 14M31 29V7M38 30l4-20M44 34l8-15M22 44 9 33" /></g>,
  // mono
  <g key="mono"><circle cx="34" cy="13" r="7" /><path {...trazo} strokeWidth="6" d="M33 22c1 8-1 14-5 20" /><path {...trazo} d="M34 24l14-3 5-12M33 25 18 28l-6-11M28 42l12 5-3 11M27 42l-8 6 3 10M27 42C14 40 6 46 9 54c2 4 8 2 6-2" /></g>,
  // caimán visto desde arriba
  <g key="caiman"><path d="M32 3c4 5 5 10 5 15 4 6 4 16 0 24-1 7-3 13-5 20-2-7-4-13-5-20-4-8-4-18 0-24 0-5 1-10 5-15Z" /><path {...trazo} d="M26 22 14 18l-3 6M38 22l12-4 3 6M27 39l-12 4-2 7M37 39l12 4 2 7" /><path d="M32 22v22" stroke="var(--piedra)" strokeWidth="2.5" strokeDasharray="3 4" /></g>,
  // persona con los brazos en alto
  <g key="persona"><circle cx="32" cy="11" r="6.5" /><path d="M24 21h16l-2 20H26Z" /><path {...trazo} strokeWidth="5" d="M25 23 12 18l-1-12M39 23l13-5 1-12M28 41l-7 9 2 9M36 41l7 9-2 9" /></g>,
  // pez
  <g key="pez"><path d="M6 32c8-13 26-16 38-3l13-10c-2 9-2 17 0 26L44 35C32 48 14 45 6 32Z" /><circle cx="17" cy="30" r="2.5" fill="var(--piedra)" /><path d="M26 23v18M33 23v18" stroke="var(--piedra)" strokeWidth="2.5" /></g>,
  // murciélago
  <g key="murcielago"><path d="M32 20c3 0 5 3 5 7 6-9 14-12 24-10-6 5-7 11-6 18-5-3-9-2-11 2-3-2-5-1-7 3l-5 12-5-12c-2-4-4-5-7-3-2-4-6-5-11-2 1-7 0-13-6-18 10-2 18 1 24 10 0-4 2-7 5-7Z" /><path d="m27 22-2-9 7 6 7-6-2 9Z" /></g>,
  // garza
  <g key="garza"><path d="M14 38c6-10 20-12 30-4l8 8c-14 6-30 6-38-4Z" /><path {...trazo} d="M17 37c-6-8 6-12 2-20-1-3-4-4-7-2L4 18M28 43l-3 16-5 1M35 43l1 16-5 1" /></g>,
  // espiral y puntos
  <g key="espiral"><path {...trazo} d="M32 33c-3-3 1-8 6-6 8 3 6 15-3 17-12 2-20-8-17-19 3-12 17-17 28-11 8 5 11 13 10 22" />{[8, 20, 32, 44, 56].map((x) => <circle key={x} cx={x} cy="58" r="3" />)}</g>,
];

/* Roca, ocre, selva y río. `--piedra` es el fondo, para los detalles calados. */
const TONOS = [
  { fondo: "#FBE8C4, #E3B878", figura: "#9C2D12", piedra: "#EFD09C" },
  { fondo: "#D9622F, #8F2C12", figura: "#FFE9C2", piedra: "#B4461F" },
  { fondo: "#3FA35A, #0E5233", figura: "#FFEBC0", piedra: "#247A46" },
  { fondo: "#2FA6B4, #0B5168", figura: "#FFEBC0", piedra: "#1C7B8D" },
];
const GRANO = "radial-gradient(circle at 24% 14%, rgb(255 255 255 / .38), transparent 42%), radial-gradient(circle at 78% 82%, rgb(60 20 0 / .16), transparent 38%)";

/* Depende solo del lugar en la mesa, así que no da pistas sobre la palabra. */
export const tonoDorso = (lugar: number) => {
  const t = TONOS[(lugar + Math.floor(lugar / 10)) % TONOS.length];
  return { background: `${GRANO}, linear-gradient(165deg, ${t.fondo})`, color: t.figura, "--piedra": t.piedra } as React.CSSProperties;
};

export function Pictograma({ lugar, className = "" }: { lugar: number; className?: string }) {
  return <svg viewBox="0 0 64 64" fill="currentColor" className={className} aria-hidden="true">{figuras[(lugar * 7) % figuras.length]}</svg>;
}
