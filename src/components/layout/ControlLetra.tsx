import { useEscalaLetra } from "@/lib/fontSize";

/* Botones A− / A+ para agrandar o reducir toda la interfaz. */
export default function ControlLetra() {
  const { aumentar, reducir, puedeAumentar, puedeReducir } = useEscalaLetra();

  const base =
    "min-w-[2.75rem] min-h-[2.5rem] rounded-full text-primary font-bold disabled:opacity-40 hover:enabled:bg-white";

  return (
    <div className="vidrio rounded-full flex items-center" role="group" aria-label="Tamaño de la letra">
      <button type="button" className={base} onClick={reducir} disabled={!puedeReducir} aria-label="Letra más pequeña">
        A−
      </button>
      <button type="button" className={base} onClick={aumentar} disabled={!puedeAumentar} aria-label="Letra más grande">
        A+
      </button>
    </div>
  );
}
