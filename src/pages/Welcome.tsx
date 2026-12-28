import { Link } from "react-router-dom";
import Marca from "@/components/Marca";

export default function Welcome() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6">
      <div className="max-w-xl w-full">
        <div className="mb-8"><Marca grande /></div>
        <h1 className="mb-4">Aprende a cuidarte en internet tomando tus propias decisiones.</h1>
        <p className="text-[1.15rem] mb-10">
          Aquí puedes probar, equivocarte y volver a intentar. Solo necesitas un usuario inventado y una clave de 4 números.
        </p>
        <div className="flex flex-col gap-4">
          <Link to="/registro" className="btn-principal text-[1.25rem] min-h-[3.75rem]">Es mi primera vez</Link>
          <Link to="/entrar" className="btn-secundario text-[1.25rem] min-h-[3.75rem]">Ya tengo usuario</Link>
        </div>
        <p className="mt-8 text-center text-base"><Link to="/docente">Soy docente</Link></p>
      </div>
    </main>
  );
}
