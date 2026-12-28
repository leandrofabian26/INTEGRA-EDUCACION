import { Link } from "react-router-dom";
import { Barco, Isla } from "@/components/Dibujos";

export default function Welcome() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-5">
      <div className="w-full max-w-4xl grid md:grid-cols-2 items-center gap-6">
        <div className="relative mx-auto w-full max-w-[20rem] md:max-w-none md:order-2" aria-hidden="true">
          <Barco className="flota w-[70%] md:w-[88%] mx-auto" />
          <Isla tema="datos" className="flota absolute -left-2 top-0 w-[30%] [animation-delay:-2s]" />
          <Isla tema="ciberacoso" className="flota absolute -right-2 top-[12%] w-[32%] [animation-delay:-3.4s]" />
        </div>
        <div className="panel entra">
          <h1 className="text-[2.6rem] md:text-[3.1rem] text-primary mb-3">Navega Seguro</h1>
          <p className="text-[1.15rem] mb-6">Un juego de 4 niveles para aprender a cuidarte en internet, respetar a los demás y ganar insignias.</p>
          <div className="flex flex-col gap-3">
            <Link to="/registro" className="btn-principal text-[1.2rem] min-h-[3.5rem]">Es mi primera vez</Link>
            <Link to="/entrar" className="btn-secundario text-[1.2rem] min-h-[3.5rem]">Ya tengo usuario</Link>
          </div>
          <p className="mt-5 text-center"><Link to="/docente">Soy docente</Link></p>
        </div>
      </div>
    </main>
  );
}
