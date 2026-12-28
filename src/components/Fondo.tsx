import { useLocation } from "react-router-dom";

/* Una ola que se repite dos veces para poder moverse sin que se note el corte. */
const OLA = "M0 40 C 100 0 200 0 300 40 S 500 80 600 40 S 800 0 900 40 S 1100 80 1200 40 V 200 H 0 Z";
const burbujas = [[6, 26, 13, 0], [17, 14, 17, -6], [31, 34, 15, -9], [47, 18, 19, -3], [63, 28, 14, -11], [76, 16, 18, -7], [90, 32, 16, -2]];

function Nube({ top, t, d, ancho }: { top: string; t: number; d: number; ancho: number }) {
  return (
    <svg className="nube" viewBox="0 0 120 50" style={{ top, width: ancho, "--t": `${t}s`, "--d": `${d}s` } as React.CSSProperties}>
      <path d="M22 46a16 16 0 0 1 2-32 24 24 0 0 1 44-5 18 18 0 0 1 28 10 14 14 0 0 1 2 27Z" fill="#fff" opacity=".22" />
    </svg>
  );
}

/* Cielo, sol, nubes, olas y burbujas. Es decorativo: los lectores de pantalla lo ignoran. */
export default function Fondo() {
  const quieto = useLocation().pathname.startsWith("/juegos");
  return (
    <div className={`fondo ${quieto ? "quieto" : ""}`} aria-hidden="true">
      <svg viewBox="0 0 200 200" className="absolute -right-20 -top-24 w-[13rem] md:-right-24 md:w-[22rem]">
        <defs><radialGradient id="sol"><stop offset="0" stopColor="#FFE27A" /><stop offset=".55" stopColor="#FF9A3D" /><stop offset="1" stopColor="#FF5C7A" /></radialGradient></defs>
        <circle cx="100" cy="100" r="98" fill="#FF7A9C" opacity=".18" /><circle cx="100" cy="100" r="80" fill="#FF9A6B" opacity=".25" /><circle cx="100" cy="100" r="60" fill="url(#sol)" />
      </svg>
      <Nube top="9%" t={70} d={-15} ancho={210} /><Nube top="24%" t={95} d={-60} ancho={150} /><Nube top="42%" t={80} d={-38} ancho={250} />
      {[["#17A9C9", 28, "9vh", 0.55], ["#1B63D8", 20, "2vh", 0.85], ["#123A9E", 14, "-7vh", 1]].map(([color, t, bottom, opacity]) => (
        <svg key={color} className="ola" viewBox="0 0 1200 200" preserveAspectRatio="none" style={{ bottom, opacity, "--t": `${t}s` } as React.CSSProperties}>
          <path d={OLA} fill={String(color)} />
        </svg>
      ))}
      {burbujas.map(([x, r, t, d]) => (
        <span key={x} className="burbuja" style={{ left: `${x}%`, width: r, height: r, "--t": `${t}s`, "--d": `${d}s` } as React.CSSProperties} />
      ))}
    </div>
  );
}
