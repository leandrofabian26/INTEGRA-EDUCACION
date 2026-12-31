import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { ArrowRight, Lock, Printer } from "lucide-react";
import Confeti from "@/components/Confeti";
import Diploma from "@/components/Diploma";
import Layout from "@/components/layout/Layout";
import PageHeader from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { insigniasModulo } from "@/content/insignias";
import { useCamino } from "@/hooks/useCamino";
import { useSesion } from "@/hooks/useSesion";
import { esDocente, registrarEvento } from "@/lib/almacen";
import { ORDEN_MODULOS } from "@/lib/progresos";

const enPalabras = (iso?: string) => new Date(iso ?? Date.now()).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });

/* El diploma se abre al ganar las 4 insignias de nivel. El docente lo ve siempre, para revisarlo. */
export default function Certificacion() {
  const { usuario } = useSesion();
  const { camino } = useCamino();
  const nombre = usuario?.usuario;
  const faltan = camino ? ORDEN_MODULOS.filter((id) => !camino[id].aprobado) : [];
  const completo = Boolean(camino) && faltan.length === 0;
  const abierto = completo || esDocente();

  useEffect(() => { if (nombre && completo) registrarEvento(nombre, "ver_diploma"); }, [nombre, completo]);

  if (!camino || !nombre) return <Layout><p className="text-white">Cargando…</p></Layout>;

  if (!abierto) {
    return (
      <Layout>
        <PageHeader title="Certificación" />
        <section className="panel flex flex-col items-center text-center">
          <div className="relative w-full max-w-[34rem] mb-5" aria-hidden="true">
            <Diploma nombre={nombre} fecha="" className="w-full h-auto grayscale opacity-40" />
            <span className="absolute inset-0 grid place-items-center"><span className="grid place-items-center h-24 w-24 rounded-full bg-[#14213d] text-white border-4 border-white"><Lock className="h-12 w-12" /></span></span>
          </div>
          <h2 className="mb-2 text-[1.7rem] text-primary">{faltan.length === 1 ? "¡Te falta 1 insignia para tu diploma!" : `Te faltan ${faltan.length} insignias para tu diploma`}</h2>
          <p className="mb-5">Gana la insignia de cada nivel y aquí aparecerá tu diploma de Ciudadanía Digital.</p>
          <ul className="mb-6 flex flex-wrap justify-center gap-4">
            {insigniasModulo.map(({ id, modulo, titulo, color, icono: Icono }) => {
              const ganada = camino[modulo].aprobado;
              return (
                <li key={id} className="w-32 flex flex-col items-center gap-2 font-bold leading-tight">
                  <span className={`grid place-items-center h-16 w-16 rounded-full text-white border-4 border-white shadow-lg ${ganada ? "" : "grayscale opacity-60"}`} style={{ background: color }}><Icono className="h-8 w-8" aria-hidden="true" /></span>
                  {titulo}<span className="sr-only">{ganada ? " (ganada)" : " (por ganar)"}</span>
                </li>
              );
            })}
          </ul>
          <Link to={`/temas/${faltan[0]}`} className="btn-principal">Seguir con el nivel {ORDEN_MODULOS.indexOf(faltan[0]) + 1} <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
        </section>
      </Layout>
    );
  }

  // La fecha es la del último examen aprobado; así el diploma no cambia cada vez que se abre.
  const fecha = enPalabras(completo ? ORDEN_MODULOS.map((id) => camino[id].fecha).filter(Boolean).sort().pop() : undefined);
  const imprimir = () => { registrarEvento(nombre, "imprimir_diploma"); window.print(); };

  return (
    <Layout ancho="max-w-[1000px]">
      <PageHeader title="Certificación" description={completo ? `¡Felicitaciones, ${nombre}! Este es tu diploma.` : "Vista de revisión: los estudiantes lo ven al ganar las 4 insignias."} />
      <div className="relative mb-6">
        <Diploma nombre={nombre} fecha={fecha} className="entra block w-full h-auto rounded-[3%] shadow-2xl" />
        {completo && <Confeti />}
      </div>
      <section className="panel flex flex-wrap items-center gap-4">
        <Button size="lg" onClick={imprimir}><Printer aria-hidden="true" /> Imprimir o guardar</Button>
        <p className="flex-1 min-w-[14rem]">Para guardarlo, escoge «Guardar como PDF» en la ventana que se abre.</p>
      </section>
      {/* Copia que solo existe en el papel: ver «impresión» en index.css. */}
      {createPortal(<div className="hoja-diploma"><Diploma nombre={nombre} fecha={fecha} /></div>, document.body)}
    </Layout>
  );
}
