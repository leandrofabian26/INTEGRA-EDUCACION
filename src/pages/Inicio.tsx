import { Link } from "react-router-dom";
import { Clock, Play } from "lucide-react";
import Layout from "@/components/layout/Layout";
import PageHeader from "@/components/layout/PageHeader";
import { Isla } from "@/components/Dibujos";
import { temas } from "@/content/temas";
import { useSesion } from "@/hooks/useSesion";

export default function Inicio() {
  const { usuario } = useSesion();

  return (
    <Layout>
      <PageHeader title={`¡Hola, ${usuario?.usuario}!`} description="Elige una isla y juega. Cada una tiene su propio juego." />
      <ul className="grid gap-5 sm:grid-cols-2">
        {temas.map(({ id, titulo, pregunta, color, ruta }, n) => (
          <li key={id} className="panel entra p-3 md:p-3 flex flex-col" style={{ "--n": n } as React.CSSProperties}>
            <div className="rounded-2xl flex justify-center pt-3" style={{ background: color }}>
              <Isla tema={id} className="flota h-40" />
            </div>
            <div className="p-3 flex flex-col flex-1">
              <h2 className="mb-1">{titulo}</h2>
              <p className="flex-1 mb-4">{pregunta}</p>
              {ruta
                ? <Link to={ruta} className="btn-principal"><Play className="h-5 w-5 fill-current" aria-hidden="true" /> Jugar</Link>
                : <span className="inline-flex items-center justify-center gap-2 rounded-full bg-navega-solClaro text-navega-sol font-bold min-h-[3rem]"><Clock className="h-5 w-5" aria-hidden="true" /> Muy pronto</span>}
            </div>
          </li>
        ))}
      </ul>
    </Layout>
  );
}
