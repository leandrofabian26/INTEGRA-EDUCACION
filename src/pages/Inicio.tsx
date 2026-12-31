import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Layout from "@/components/layout/Layout";
import PageHeader from "@/components/layout/PageHeader";
import { Isla } from "@/components/Dibujos";
import { temas } from "@/content/temas";
import { useSesion } from "@/hooks/useSesion";

const pasos = [
  { titulo: "Aprende", texto: "Lee de qué trata el nivel y mira el video.", color: "#C2185B" },
  { titulo: "Juega", texto: "Pon a prueba lo que aprendiste.", color: "#6A35E8" },
  { titulo: "Gana", texto: "Suma puntos y colecciona insignias.", color: "#0B6E8F" },
];

export default function Inicio() {
  const { usuario } = useSesion();

  return (
    <Layout>
      <PageHeader title={`¡Hola, ${usuario?.usuario}!`} />

      <section className="panel entra mb-7">
        <h2 className="mb-2 text-primary">¿Qué es Navega Seguro?</h2>
        <p className="mb-5 max-w-none">
          Es un juego de 4 niveles para aprender ciudadanía digital: cuidarte, respetar a los demás y tomar buenas decisiones cuando usas internet.
        </p>
        <ol className="grid gap-3 sm:grid-cols-3">
          {pasos.map(({ titulo, texto, color }, i) => (
            <li key={titulo} className="rounded-2xl bg-white/80 p-3 flex sm:flex-col items-center sm:text-center gap-3 sm:gap-1">
              <span className="grid place-items-center h-11 w-11 shrink-0 rounded-full text-white font-titulo text-[1.4rem]" style={{ background: color }}>{i + 1}</span>
              <span><strong className="block text-[1.1rem]">{titulo}</strong>{texto}</span>
            </li>
          ))}
        </ol>
      </section>

      <h2 className="mb-3 text-white text-[1.7rem]">Los 4 niveles</h2>
      <ul className="grid gap-5 sm:grid-cols-2">
        {temas.map(({ id, nivel, titulo, frase, pilar, pregunta, color, juego }, n) => (
          <li key={id} className="panel entra p-3 md:p-3 flex flex-col" style={{ "--n": n } as React.CSSProperties}>
            <div className="rounded-2xl flex justify-center pt-3" style={{ background: color }}>
              <Isla tema={id} className="flota h-40" />
            </div>
            <div className="p-3 flex flex-col flex-1">
              <p className="font-bold text-primary">Nivel {nivel} · {titulo}{juego ? "" : " · juego muy pronto"}</p>
              <h3 className="text-[1.4rem] leading-tight">{frase}</h3>
              <p className="mt-1 mb-2 text-[1rem] leading-snug text-muted-foreground">“{pilar}”</p>
              <p className="flex-1 mb-4">{pregunta}</p>
              <Link to={`/temas/${id}`} className={juego ? "btn-principal" : "btn-secundario"} aria-label={`Entrar al nivel ${nivel}: ${titulo}`}>
                Entrar <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </Layout>
  );
}
