const COLORES = ["#FF4F7B", "#FFD23F", "#21D0C3", "#6A35E8", "#FF8A3D", "#2F49E6"];

/* Lluvia de papelitos al terminar un juego. Se ve una sola vez. */
export default function Confeti() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-3xl motion-reduce:hidden" aria-hidden="true">
      {Array.from({ length: 48 }, (_, i) => (
        <span key={i} className="confeti" style={{
          left: `${(i * 37) % 100}%`, background: COLORES[i % COLORES.length],
          "--x": `${((i * 53) % 120) - 60}px`, "--t": `${2 + (i % 5) * 0.35}s`, "--d": `${(i % 9) * 0.12}s`,
        } as React.CSSProperties} />
      ))}
    </div>
  );
}
