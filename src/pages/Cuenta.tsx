import Layout from "@/components/layout/Layout";
import PageHeader from "@/components/layout/PageHeader";
import { useSesion } from "@/hooks/useSesion";

export default function Cuenta() {
  const { usuario } = useSesion();
  return (
    <Layout>
      <PageHeader title="Mi usuario" />
      <section className="panel mb-6">
        <p className="font-bold">Entras con este usuario:</p>
        <p className="text-[1.6rem] font-bold text-primary break-all">{usuario?.usuario}</p>
      </section>
      <section className="panel bg-navega-espuma">
        <h2 className="mb-2">Qué guardamos</h2>
        <p>
          Solo tu usuario inventado, tu clave protegida, tus puntos e insignias y cuándo usas la app. Queda en este equipo y lo puede ver tu docente. No guardamos tu nombre, tu correo ni tu edad.
        </p>
      </section>
    </Layout>
  );
}
