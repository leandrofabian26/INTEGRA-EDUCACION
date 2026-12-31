import { Link } from "react-router-dom";
import { temas } from "@/content/temas";

/* Atajos de la cuenta del docente: todos los niveles, sin candados. */
export default function PanelRevision() {
  return (
    <section className="panel mb-7">
      <h2 className="mb-1">Revisar todos los niveles</h2>
      <p className="mb-4 max-w-none">Con esta cuenta todo está abierto. Los estudiantes siguen viendo los candados, y lo que haga aquí no se mezcla con el avance de ellos.</p>
      <ul className="grid gap-3">
        {temas.map((t) => (
          <li key={t.id} className="rounded-2xl bg-white p-3 flex flex-wrap items-center gap-2">
            <span className="flex-1 min-w-[13rem] font-bold">{t.nivel}. {t.titulo}</span>
            <Link to={`/temas/${t.id}`} className="btn-secundario px-4">{t.comic ? "Cómic" : "Video"}</Link>
            {t.juego && <Link to={t.juego} className="btn-secundario px-4">Juego</Link>}
            <Link to={`/examen/${t.id}`} className="btn-secundario px-4">Examen</Link>
          </li>
        ))}
        <li className="rounded-2xl bg-white p-3 flex flex-wrap items-center gap-2">
          <span className="flex-1 min-w-[13rem] font-bold">Certificación</span>
          <Link to="/certificacion" className="btn-secundario px-4">Diploma</Link>
        </li>
      </ul>
    </section>
  );
}
