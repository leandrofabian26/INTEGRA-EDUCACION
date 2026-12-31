import Layout from "@/components/layout/Layout";
import PageHeader from "@/components/layout/PageHeader";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const preguntas = [
  { p: "¿Cómo abro el siguiente nivel?", r: "Mira el video o lee el cómic, pasa el juego y aprueba el examen de 4 preguntas. Ganas la insignia del nivel y se abre el que sigue." },
  { p: "No aprobé el examen. ¿Lo puedo repetir?", r: "Sí, todas las veces que necesites. Cada intento trae otras preguntas." },
  { p: "Olvidé mi clave. ¿Qué hago?", r: "Cuéntale a tu docente. Puede ponerte una clave nueva en este mismo equipo." },
  { p: "¿Puedo entrar desde otro computador?", r: "Por ahora tu usuario solo funciona en el equipo donde lo creaste. Usa siempre el mismo." },
  { p: "¿Qué pasa si no hay internet?", r: "Si ya abriste la app antes en este equipo, puedes seguir usándola sin internet." },
  { p: "La letra se ve muy pequeña.", r: "Arriba están los botones A− y A+. Toca A+ hasta que leas bien." },
  { p: "Algo que me pasó en internet me hizo sentir mal.", r: "No es tu culpa y no tienes que resolverlo solo. Habla con un adulto de confianza: alguien de tu familia, tu docente o la persona de orientación del colegio. En Colombia también puedes llamar gratis, a cualquier hora, a la línea 141 del ICBF." },
];

export default function Ayuda() {
  return (
    <Layout>
      <PageHeader title="Ayuda" description="Toca una pregunta para ver la respuesta." />
      <Accordion type="single" collapsible className="space-y-3">
        {preguntas.map((item, i) => (
          <AccordionItem key={i} value={`p${i}`} className="panel p-0 md:p-0">
            <AccordionTrigger className="px-6 py-4 text-left text-[1.1rem] font-bold hover:no-underline [&_svg]:h-7 [&_svg]:w-7">{item.p}</AccordionTrigger>
            <AccordionContent className="px-6 pb-6 text-[1.05rem]">{item.r}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Layout>
  );
}
