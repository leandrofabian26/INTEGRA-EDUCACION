/* Ilustraciones de la app. Son decorativas; el texto siempre va aparte. */

export function Barco({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 210" className={className} aria-hidden="true">
      <path d="M112 18v128" stroke="#7A4B2A" strokeWidth="7" strokeLinecap="round" />
      <path d="M118 24c44 26 66 66 70 106h-70Z" fill="#FF4F7B" /><path d="M118 70c26 6 48 8 62 16 5 14 8 29 8 44h-70Z" fill="#FFD23F" />
      <path d="M104 40C76 66 52 98 42 130h62Z" fill="#fff" /><path d="M104 98 60 102c-7 9-13 18-18 28h62Z" fill="#21D0C3" />
      <path d="M112 18 142 8l-8 13 8 11Z" fill="#FFD23F" />
      <path d="M22 146h178c-6 30-24 46-46 46H66c-24 0-38-18-44-46Z" fill="#6A35E8" /><path d="M22 146h178l-4 14H26Z" fill="#fff" opacity=".9" />
      {[80, 112, 144].map((x) => <circle key={x} cx={x} cy="174" r="7" fill="#8EE8FF" stroke="#fff" strokeWidth="3" />)}
      <path d="M6 184c17-8 33-8 50 0s34 8 52 0 34-8 52 0 36 8 54 0c-12 18-48 25-104 25S18 202 6 184Z" fill="#2AC6E8" />
    </svg>
  );
}

const base = (
  <>
    <ellipse cx="120" cy="150" rx="104" ry="11" fill="#fff" opacity=".35" />
    <path d="M34 122c8 26 40 34 86 34s80-10 86-34Z" fill="#C9743A" /><path d="M70 143c12 8 30 12 50 12s44-3 58-10c-26 2-78 6-108-2Z" fill="#94491F" />
    <path d="M26 118c16-18 52-24 94-24s78 6 94 24c-10 14-46 18-94 18s-84-4-94-18Z" fill="#FFD98A" />
    <path d="M44 112c18-14 46-18 78-18s56 4 74 16c-14 10-42 12-74 12s-64-2-78-10Z" fill="#3ED08A" />
  </>
);
const palma = (x: number, y: number, s: number) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0c-3-16-1-32 6-46" stroke="#8A4B22" strokeWidth="7" fill="none" strokeLinecap="round" />
    {[-150, -100, -40, 10].map((r) => <path key={r} d="M0 0c12-12 26-12 36 2-14-4-24-2-36-2Z" fill="#12A56B" transform={`translate(6 -46) rotate(${r})`} />)}
  </g>
);

const islas: Record<string, JSX.Element> = {
  ciberacoso: (
    <>
      {palma(196, 108, 0.8)}
      <path d="M50 28h76a14 14 0 0 1 14 14v26a14 14 0 0 1-14 14H88l-20 18 2-18H50a14 14 0 0 1-14-14V42a14 14 0 0 1 14-14Z" fill="#fff" />
      <path d="M88 72c-34-20-20-38-8-34 5 1 8 6 8 6s3-5 8-6c12-4 26 14-8 34Z" fill="#FF3F74" />
      <path d="M172 34c10 6 18 8 28 8 0 30-8 46-28 56-20-10-28-26-28-56 10 0 18-2 28-8Z" fill="#6A35E8" stroke="#fff" strokeWidth="4" /><path d="m160 66 9 9 16-18" stroke="#FFD23F" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  desconocidos: (
    <>
      {palma(44, 108, 0.75)}
      <path d="M84 52h72c22 0 34 30 32 48-1 14-18 14-26 2l-6-8H84l-6 8c-8 12-25 12-26-2-2-18 10-48 32-48Z" fill="#2B2F77" stroke="#fff" strokeWidth="4" />
      <path d="M88 64v20M78 74h20" stroke="#8EE8FF" strokeWidth="7" strokeLinecap="round" /><circle cx="146" cy="68" r="5" fill="#FF4F7B" /><circle cx="158" cy="77" r="5" fill="#FFD23F" /><circle cx="146" cy="86" r="5" fill="#3ED08A" />
      <circle cx="190" cy="32" r="22" fill="#FF8A3D" stroke="#fff" strokeWidth="4" /><path d="M183 26c1-9 16-8 15 1-1 6-8 6-8 12" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" /><circle cx="190" cy="46" r="3" fill="#fff" />
    </>
  ),
  datos: (
    <>
      {palma(202, 106, 0.8)}
      <path d="M62 62c0-30 100-30 100 0v10H62Z" fill="#B4531E" stroke="#fff" strokeWidth="4" /><path d="M62 70h100v36H62Z" fill="#DB6F2A" stroke="#fff" strokeWidth="4" />
      <path d="M78 45v61M146 45v61" stroke="#FFD23F" strokeWidth="8" /><path d="M100 62h24v26a12 12 0 0 1-24 0Z" fill="#FFD23F" /><circle cx="112" cy="74" r="5" fill="#2B2F77" /><path d="M112 76v10" stroke="#2B2F77" strokeWidth="4" strokeLinecap="round" />
      <g stroke="#8EE8FF" strokeWidth="6" fill="none" strokeLinecap="round"><circle cx="34" cy="50" r="11" /><path d="m42 58 20 20M52 68l-6 6" /></g>
    </>
  ),
  desinformacion: (
    <>
      {palma(40, 108, 0.75)}
      <g transform="rotate(-6 110 66)"><rect x="66" y="26" width="88" height="78" rx="8" fill="#fff" /><rect x="76" y="36" width="68" height="12" rx="4" fill="#2B2F77" /><rect x="76" y="56" width="30" height="24" rx="4" fill="#FF8A3D" /><path d="M114 60h30M114 70h30M114 80h22M76 91h60" stroke="#9AA6D6" strokeWidth="5" strokeLinecap="round" /></g>
      <circle cx="164" cy="66" r="25" fill="#8EE8FF" fillOpacity=".75" stroke="#FF4F7B" strokeWidth="8" /><path d="m182 86 18 20" stroke="#FF4F7B" strokeWidth="11" strokeLinecap="round" /><path d="M151 60a14 14 0 0 1 12-9" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
    </>
  ),
};

export function Isla({ tema, className = "" }: { tema: string; className?: string }) {
  return <svg viewBox="0 0 240 166" className={className} aria-hidden="true">{base}{islas[tema]}</svg>;
}
