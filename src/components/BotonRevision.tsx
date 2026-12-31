import { Link } from "react-router-dom";
import { LockOpen, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { temas } from "@/content/temas";
import { cambiarRevision, enRevision } from "@/lib/revision";

/* Panel para revisar toda la app sin pasar los niveles. Solo aparece en la copia de prueba. */
export default function BotonRevision({ alCambiar }: { alCambiar: () => void }) {
  const encendido = enRevision();
  const cambiar = () => { cambiarRevision(!encendido); alCambiar(); };

  return (
    <section className="panel mb-7 border-4 border-[#FFD23F]" aria-label="Modo de revisión">
      <h2 className="mb-1">Para el docente: revisar todo</h2>
      <p className="mb-4 max-w-none">
        {encendido
          ? "Los 4 niveles están abiertos. Escoge qué quieres ver. Las insignias de nivel no se guardan mientras revisas."
          : "Este botón abre los 4 niveles sin pasar los juegos ni los exámenes. Solo existe en esta copia de prueba."}
      </p>
      <Button size="lg" variant={encendido ? "outline" : "default"} onClick={cambiar}>
        {encendido ? <Lock aria-hidden="true" /> : <LockOpen aria-hidden="true" />} {encendido ? "Volver a poner los candados" : "Abrir todos los niveles"}
      </Button>
      {encendido && (
        <ul className="mt-5 grid gap-3">
          {temas.map((t) => (
            <li key={t.id} className="rounded-2xl bg-white p-3 flex flex-wrap items-center gap-2">
              <span className="flex-1 min-w-[13rem] font-bold">{t.nivel}. {t.titulo}</span>
              <Link to={`/temas/${t.id}`} className="btn-secundario px-4">Página</Link>
              {t.juego && <Link to={t.juego} className="btn-secundario px-4">Juego</Link>}
              <Link to={`/examen/${t.id}`} className="btn-secundario px-4">Examen</Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
