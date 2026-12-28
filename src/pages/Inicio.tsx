import { Link } from "react-router-dom";
import { Clock, Play } from "lucide-react";
import Layout from "@/components/layout/Layout";
import { temas } from "@/content/temas";
import { useSesion } from "@/hooks/useSesion";

export default function Inicio() {
  const { usuario } = useSesion();

  return (
    <Layout>
      <h1 className="mb-2 break-words">¡Hola, {usuario?.usuario}!</h1>
      <p className="text-[1.1rem] mb-8">Elige una sección y juega. Cada una tiene su propio juego.</p>
      <ul className="grid gap-4 sm:grid-cols-2">
        {temas.map(({ id, titulo, pregunta, icono: Icono, ruta }) => (
          <li key={id} className="panel flex flex-col gap-3">
            <Icono className="h-10 w-10 text-primary" aria-hidden="true" />
            <h2>{titulo}</h2>
            <p className="flex-1">{pregunta}</p>
            {ruta ? <Link to={ruta} className="btn-principal self-start"><Play className="h-5 w-5" aria-hidden="true" /> Jugar</Link> : <span className="self-start inline-flex items-center gap-2 rounded-md border-2 border-navega-sol bg-navega-solClaro text-navega-sol font-bold text-base px-3 py-1">
              <Clock className="h-5 w-5" aria-hidden="true" /> Muy pronto
            </span>}
          </li>
        ))}
      </ul>
    </Layout>
  );
}
