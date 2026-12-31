/*
  Personajes del concurso de Noticias falsas. Son SVG: pesan muy poco y se ven
  nítidos en cualquier pantalla. `animo` cambia los ojos, la boca y el gesto.
*/
export type Animo = "normal" | "piensa" | "feliz" | "triste" | "nervioso";
export type IdConcursante = "mico" | "rana" | "jaguar" | "danta";
export type IdPersonaje = IdConcursante | "tucan" | "robot";

// eslint-disable-next-line react-refresh/only-export-components
export const concursantes: { id: IdConcursante; nombre: string }[] = [
  { id: "mico", nombre: "Mico" }, { id: "rana", nombre: "Rana" }, { id: "jaguar", nombre: "Jaguar" }, { id: "danta", nombre: "Danta" },
];

const TINTA = "#231942";

function Ojo({ x, y, r, animo, lado }: { x: number; y: number; r: number; animo: Animo; lado: -1 | 1 }) {
  if (animo === "feliz") return <path d={`M${x - r * 0.8} ${y + r * 0.3}q${r * 0.8} ${-r * 1.5} ${r * 1.6} 0`} stroke={TINTA} strokeWidth={r * 0.38} fill="none" strokeLinecap="round" />;
  const [dx, dy, pupila] = { normal: [0, 0, 0.56], piensa: [0.3, -0.38, 0.5], triste: [0, 0.28, 0.56], nervioso: [0, 0, 0.26] }[animo];
  return (
    <g className="parpadea">
      <circle cx={x} cy={y} r={r} fill="#fff" stroke={TINTA} strokeWidth="2.5" />
      <circle cx={x + dx * r} cy={y + dy * r} r={pupila * r} fill={TINTA} />
      <circle cx={x + dx * r - r * 0.18} cy={y + dy * r - r * 0.2} r={r * 0.16} fill="#fff" />
      {animo === "triste" && <path d={`M${x - lado * r} ${y - r * 1.55}l${lado * r * 2} ${r * 0.75}`} stroke={TINTA} strokeWidth="4.5" strokeLinecap="round" />}
      {animo === "piensa" && lado === 1 && <path d={`M${x - r} ${y - r * 1.5}q${r} ${-r * 0.8} ${r * 2} ${-r * 0.1}`} stroke={TINTA} strokeWidth="4.5" fill="none" strokeLinecap="round" />}
    </g>
  );
}

function Boca({ x, y, w, animo }: { x: number; y: number; w: number; animo: Animo }) {
  const linea = { stroke: TINTA, strokeWidth: 4.5, fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
  if (animo === "feliz") return <g><path d={`M${x - w} ${y - 4}h${w * 2}c0 ${w * 1.5} ${-w * 2} ${w * 1.5} ${-w * 2} 0Z`} fill="#7A1033" stroke={TINTA} strokeWidth="3.5" strokeLinejoin="round" /><ellipse cx={x} cy={y + w * 0.72} rx={w * 0.55} ry={w * 0.28} fill="#FF7A9C" /></g>;
  if (animo === "triste") return <path d={`M${x - w * 0.8} ${y + 9}q${w * 0.8} -16 ${w * 1.6} 0`} {...linea} />;
  if (animo === "piensa") return <path d={`M${x - w * 0.5} ${y + 5}q${w * 0.6} -7 ${w * 1.1} -4`} {...linea} />;
  if (animo === "nervioso") return <path d={`M${x - w} ${y + 3}l${w * 0.4} -6 ${w * 0.4} 8 ${w * 0.4} -8 ${w * 0.4} 8 ${w * 0.4} -6`} {...linea} />;
  return <path d={`M${x - w * 0.9} ${y - 2}q${w * 0.9} ${w * 0.9} ${w * 1.8} 0`} {...linea} />;
}

const cuerpo = (color: string, sombra: string) => <><path d="M30 224c0-46 26-68 70-68s70 22 70 68Z" fill={color} /><path d="M138 164c20 10 32 30 32 60h-20c2-26-2-44-12-60Z" fill={sombra} /></>;
const cara = (x1: number, x2: number, y: number, r: number, animo: Animo) => <><Ojo x={x1} y={y} r={r} animo={animo} lado={-1} /><Ojo x={x2} y={y} r={r} animo={animo} lado={1} /></>;

const dibujos: Record<IdPersonaje, (a: Animo) => JSX.Element> = {
  /* El presentador: Don Tucán, con sombrero, corbatín y pico enorme. */
  tucan: (a) => (
    <>
      {cuerpo("#6A1BB8", "#4F1290")}
      <path d="M78 158h44l-22 44Z" fill="#fff" /><path d="M100 168 78 156v26Zm0 0 22-12v26Z" fill="#FF3F74" stroke="#fff" strokeWidth="2" /><circle cx="100" cy="169" r="6" fill="#FFD23F" />
      <ellipse cx="100" cy="100" rx="56" ry="58" fill="#1F2140" /><path d="M56 112c0-34 18-52 44-52s44 18 44 52-20 42-44 42-44-8-44-42Z" fill="#FFF3CF" />
      <circle cx="76" cy="88" r="21" fill="#38C6F4" /><circle cx="124" cy="88" r="21" fill="#38C6F4" />
      {cara(76, 124, 88, 15, a)}
      <g className={a === "piensa" ? undefined : "pico"}>
        {a === "feliz" && <path d="M66 124c10 32 58 32 68 0Z" fill="#7A1033" />}
        <path d="M58 118c4-22 30-26 58-20 34 6 60 14 66 38-16-8-34-10-60-8-28 2-56 6-64-10Z" fill="#FF9F1C" /><path d="M58 118c4-22 30-26 58-20 14 3 26 6 38 11-30-4-70-4-96 9Z" fill="#FFD23F" />
        <path d="M150 107c18 6 29 15 32 29-9-5-18-7-29-8 2-7 1-14-3-21Z" fill="#23203F" /><path d="M74 108l8-2" stroke="#B4531E" strokeWidth="4" strokeLinecap="round" />
      </g>
      <path d="M50 50h100l-6 12H56Z" fill="#23203F" /><path d="M66 8h68l-5 44H71Z" fill="#23203F" /><path d="m70 38 60 0-1 12H71Z" fill="#FF3F74" />
      <g><path d="M160 224v-52" stroke="#2B2F77" strokeWidth="9" strokeLinecap="round" /><circle cx="160" cy="164" r="15" fill="#C9D3F7" stroke="#2B2F77" strokeWidth="4" /><path d="M147 160h26M147 168h26M156 151v26M164 151v26" stroke="#7C88C4" strokeWidth="2.5" /></g>
    </>
  ),
  /* Mico con gorra de hélice. */
  mico: (a) => (
    <>
      {cuerpo("#FF5C8A", "#DB3A6C")}<path d="M84 160l16 18 16-18Z" fill="#fff" />
      <circle cx="38" cy="102" r="22" fill="#8A4B22" /><circle cx="38" cy="102" r="12" fill="#F6C28B" /><circle cx="162" cy="102" r="22" fill="#8A4B22" /><circle cx="162" cy="102" r="12" fill="#F6C28B" />
      <circle cx="100" cy="100" r="58" fill="#8A4B22" /><path d="M100 72c10-14 42-12 42 16 0 16-6 20-6 34 0 20-18 30-36 30s-36-10-36-30c0-14-6-18-6-34 0-28 32-30 42-16Z" fill="#F6C28B" />
      {cara(80, 120, 92, 15, a)}<ellipse cx="100" cy="112" rx="8" ry="5" fill="#5E2E10" /><Boca x={100} y={128} w={19} animo={a} />
      <path d="M52 66c4-34 92-34 96 0-30-10-66-10-96 0Z" fill="#2F49E6" /><path d="M76 48c8-10 40-10 48 0l4 11c-18-4-38-4-56 0Z" fill="#FFD23F" /><path d="M100 41V24" stroke={TINTA} strokeWidth="5" />
      <g className="helice"><ellipse cx="79" cy="23" rx="21" ry="7" fill="#21D0C3" /><ellipse cx="121" cy="23" rx="21" ry="7" fill="#FF4F7B" /></g><circle cx="100" cy="23" r="5" fill="#FFD23F" />
    </>
  ),
  /* Rana con audífonos. */
  rana: (a) => (
    <>
      {cuerpo("#FF8A3D", "#D9661A")}<path d="M70 164h60M62 180h76" stroke="#FFE3B0" strokeWidth="7" />
      <circle cx="66" cy="66" r="27" fill="#4CC552" /><circle cx="134" cy="66" r="27" fill="#4CC552" /><ellipse cx="100" cy="112" rx="68" ry="50" fill="#4CC552" /><ellipse cx="100" cy="132" rx="50" ry="28" fill="#C9F29B" />
      <circle cx="44" cy="96" r="6" fill="#2E9A3C" /><circle cx="156" cy="96" r="6" fill="#2E9A3C" /><circle cx="150" cy="82" r="4" fill="#2E9A3C" />
      {cara(66, 134, 64, 19, a)}<circle cx="94" cy="104" r="2.6" fill={TINTA} /><circle cx="106" cy="104" r="2.6" fill={TINTA} /><Boca x={100} y={122} w={30} animo={a} />
      <circle cx="50" cy="126" r="9" fill="#FF7A9C" opacity=".6" /><circle cx="150" cy="126" r="9" fill="#FF7A9C" opacity=".6" />
      <path d="M32 104C20 0 180 0 168 104" stroke="#6A35E8" strokeWidth="9" fill="none" /><rect x="20" y="88" width="24" height="40" rx="11" fill="#6A35E8" stroke="#fff" strokeWidth="3" /><rect x="156" y="88" width="24" height="40" rx="11" fill="#6A35E8" stroke="#fff" strokeWidth="3" />
    </>
  ),
  /* Jaguar con gafas de sol en la frente. */
  jaguar: (a) => (
    <>
      {cuerpo("#21B8AC", "#138A80")}<path d="M82 158l18 26 18-26Z" fill="#FFB03A" /><path d="M100 184v40" stroke="#fff" strokeWidth="4" strokeDasharray="7 6" />
      <circle cx="54" cy="58" r="21" fill="#FFB03A" /><circle cx="54" cy="58" r="11" fill="#5E2E10" /><circle cx="146" cy="58" r="21" fill="#FFB03A" /><circle cx="146" cy="58" r="11" fill="#5E2E10" />
      <ellipse cx="100" cy="102" rx="62" ry="56" fill="#FFB03A" />
      <g fill="#5E2E10"><circle cx="48" cy="92" r="6" /><circle cx="46" cy="110" r="5" /><circle cx="56" cy="126" r="5" /><circle cx="152" cy="92" r="6" /><circle cx="154" cy="110" r="5" /><circle cx="144" cy="126" r="5" /></g>
      <ellipse cx="84" cy="126" rx="21" ry="18" fill="#FFF3CF" /><ellipse cx="116" cy="126" rx="21" ry="18" fill="#FFF3CF" /><path d="M89 109h22l-11 12Z" fill="#E0506E" />
      {cara(77, 123, 92, 15, a)}<Boca x={100} y={132} w={17} animo={a} />
      <path d="M58 124H26M60 132l-31 8M142 124h32M140 132l31 8" stroke={TINTA} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M46 62h108" stroke="#23203F" strokeWidth="6" /><path d="M58 52h36v12c0 16-36 16-36 0ZM106 52h36v12c0 16-36 16-36 0Z" fill="#23203F" transform="translate(0 -3)" /><path d="m66 53-5 11M114 53l-5 11" stroke="#8EE8FF" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  /* Danta con gafas de estudiosa y flor. */
  danta: (a) => (
    <>
      {cuerpo("#FFD23F", "#E5AE12")}<path d="M76 160c8 14 40 14 48 0" stroke="#fff" strokeWidth="7" fill="none" />
      <path d="M46 72c-18-20-12-42 4-46 14 4 22 22 18 40Z" fill="#6E5A78" /><path d="M154 72c18-20 12-42-4-46-14 4-22 22-18 40Z" fill="#6E5A78" /><path d="M50 34c6 6 10 16 9 26M150 34c-6 6-10 16-9 26" stroke="#F2B7C6" strokeWidth="7" strokeLinecap="round" />
      <path d="M42 98c0-38 24-56 58-56s58 18 58 56-22 60-58 60-58-22-58-60Z" fill="#8A7396" />
      <Boca x={100} y={140} w={17} animo={a} />
      <path d="M84 92c2-10 30-10 32 0l6 26c4 20-14 26-22 14-8 12-26 6-22-14Z" fill="#A68DB3" /><ellipse cx="91" cy="122" rx="4" ry="5.5" fill={TINTA} /><ellipse cx="109" cy="122" rx="4" ry="5.5" fill={TINTA} />
      {cara(74, 126, 86, 15, a)}
      <g fill="none" stroke="#E0305F" strokeWidth="5"><circle cx="74" cy="86" r="22" /><circle cx="126" cy="86" r="22" /><path d="M96 84q4-5 8 0" /></g>
      <g transform="translate(140 40)"><g fill="#FF4F7B">{[0, 72, 144, 216, 288].map((r) => <circle key={r} cx="0" cy="-10" r="8" transform={`rotate(${r})`} />)}</g><circle r="6.5" fill="#FFD23F" /></g>
    </>
  ),
  /* El amigo del teléfono: un robot. */
  robot: (a) => (
    <>
      <path d="M46 224c0-34 16-54 54-54s54 20 54 54Z" fill="#8EA2F5" /><rect x="78" y="190" width="44" height="26" rx="8" fill="#2B2F77" /><circle cx="90" cy="203" r="5" fill="#FF4F7B" /><circle cx="110" cy="203" r="5" fill="#3ED08A" />
      <path d="M88 152h24v22H88Z" fill="#6276D9" /><path d="M100 42V22" stroke="#6276D9" strokeWidth="6" /><circle className="foco" cx="100" cy="17" r="10" fill="#FFD23F" />
      <rect x="20" y="82" width="18" height="40" rx="8" fill="#FF8A3D" /><rect x="162" y="82" width="18" height="40" rx="8" fill="#FF8A3D" />
      <rect x="32" y="40" width="136" height="116" rx="32" fill="#B9C7FF" /><rect x="44" y="54" width="112" height="88" rx="22" fill="#DDF7FF" stroke="#6276D9" strokeWidth="4" />
      {cara(78, 122, 90, 15, a)}<Boca x={100} y={120} w={18} animo={a} />
      <path d="M170 104c22 34 4 66-34 62" stroke="#2B2F77" strokeWidth="6" fill="none" strokeLinecap="round" /><circle cx="133" cy="165" r="8" fill="#2B2F77" />
    </>
  ),
};

/* Personaje de la cintura para arriba. Es decorativo: lo que dice va en texto aparte. */
export function Personaje({ tipo, animo = "normal", className = "" }: { tipo: IdPersonaje; animo?: Animo; className?: string }) {
  return (
    <svg viewBox="0 0 200 224" preserveAspectRatio="xMidYMax meet" className={`personaje ${animo} ${className}`} aria-hidden="true">
      <g className="gesto">{dibujos[tipo](animo)}</g>
      {animo === "nervioso" && <g className="sudor" fill="#5fd9ff" stroke="#fff" strokeWidth="2"><path d="M170 48c7 10 8 18 0 20-8-2-7-10 0-20Z" /><path d="M28 58c5 8 6 14 0 16-6-2-5-8 0-16Z" /></g>}
      {animo === "triste" && <path className="sudor" d="M52 104c6 9 7 16 0 18-7-2-6-9 0-18Z" fill="#5fd9ff" stroke="#fff" strokeWidth="2" />}
    </svg>
  );
}

const COLORES_PUBLICO = ["#FF8A3D", "#3ED08A", "#FF5C8A", "#38C6F4", "#FFD23F", "#B06BFF"];
/* Cabezas del público, vistas de espaldas. Saltan cuando hay una respuesta buena. */
export function Publico({ celebra }: { celebra: boolean }) {
  return (
    <div className={`publico ${celebra ? "celebra" : ""}`} aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => (
        <svg key={i} viewBox="0 0 60 50" style={{ "--n": i % 5 } as React.CSSProperties}>
          {i % 3 === 0 && <><circle cx="15" cy="13" r="9" /><circle cx="45" cy="13" r="9" /></>}
          {i % 3 === 1 && <path d="M12 22 14 0l14 12ZM48 22 46 0 32 12Z" />}
          {i % 3 === 2 && <path d="M30 12 22 0l8 5 8-5Z" />}
          <circle cx="30" cy="28" r="22" /><path d="M0 60c0-20 60-20 60 0Z" />
          <circle cx="30" cy="28" r="22" fill={COLORES_PUBLICO[i % 6]} opacity=".28" />
        </svg>
      ))}
    </div>
  );
}
