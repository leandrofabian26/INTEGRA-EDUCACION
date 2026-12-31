import { Link, useLocation, useNavigate } from "react-router-dom";
import { Award, Home, HelpCircle, LogOut, Medal, User } from "lucide-react";
import Marca from "@/components/Marca";
import { cerrarSesion, registrarEvento, sesionActual } from "@/lib/almacen";
import { useIsMobile } from "@/hooks/use-mobile";

/* Menú principal, siempre con icono y texto. En computador va a la izquierda; en celular, abajo. */
const entradas = [
  { titulo: "Inicio", ruta: "/inicio", icono: Home },
  { titulo: "Logros", ruta: "/logros", icono: Medal },
  { titulo: "Certificación", corto: "Diploma", ruta: "/certificacion", icono: Award },
  { titulo: "Usuario", ruta: "/cuenta", icono: User },
  { titulo: "Ayuda", ruta: "/ayuda", icono: HelpCircle },
];

/* Con `cajon` va siempre en vertical, dentro del menú escondido de los juegos. */
export default function Navegacion({ cajon = false }: { cajon?: boolean }) {
  const { pathname } = useLocation();
  const esMovil = useIsMobile();
  const navigate = useNavigate();

  const salir = async () => {
    const usuario = sesionActual();
    if (usuario) await registrarEvento(usuario, "salir");
    cerrarSesion();
    navigate("/");
  };

  if (esMovil && !cajon) {
    const base = "w-full flex flex-col items-center justify-center gap-0.5 min-h-[3.6rem] rounded-3xl px-0.5 no-underline text-[0.75rem] font-bold";
    return (
      <nav aria-label="Menú principal" className="vidrio fixed bottom-3 left-3 right-3 rounded-[1.75rem] p-1.5 z-40">
        <ul className="flex justify-around items-stretch">
          {entradas.map(({ titulo, corto, ruta, icono: Icono }) => {
            const activa = pathname === ruta || (ruta === "/inicio" && /^\/(temas|juegos)\//.test(pathname));
            return (
              <li key={ruta} className="flex-1">
                <Link to={ruta} aria-current={activa ? "page" : undefined} className={`${base} ${activa ? "text-white bg-primary" : "text-foreground"}`}>
                  <Icono className="h-6 w-6" aria-hidden="true" /> {corto ?? titulo}
                </Link>
              </li>
            );
          })}
          <li className="flex-1">
            <button type="button" onClick={salir} className={`${base} text-foreground`}>
              <LogOut className="h-6 w-6" aria-hidden="true" /> Salir
            </button>
          </li>
        </ul>
      </nav>
    );
  }

  return (
    <nav aria-label="Menú principal" className={`vidrio rounded-[2rem] flex flex-col ${cajon ? "flex-1 min-h-0 overflow-y-auto" : "w-60 shrink-0 h-[calc(100vh-2rem)] sticky top-4 ml-4 my-4"}`}>
      <div className="px-4 pt-5 pb-2"><Marca /></div>
      <ul className="flex flex-col gap-1.5 p-3 flex-1">
        {entradas.map(({ titulo, ruta, icono: Icono }) => {
          const activa = pathname === ruta || (ruta === "/inicio" && /^\/(temas|juegos)\//.test(pathname));
          return (
            <li key={ruta}>
              <Link
                to={ruta}
                aria-current={activa ? "page" : undefined}
                className={`flex items-center gap-3 rounded-full px-4 min-h-[3.1rem] no-underline text-[1.05rem] font-bold transition-colors ${
                  activa ? "bg-primary text-white shadow-lg" : "text-foreground hover:bg-white"
                }`}
              >
                <Icono className="h-7 w-7 shrink-0" aria-hidden="true" /> {titulo}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="p-3">
        <button type="button" onClick={salir} className="w-full flex items-center gap-3 rounded-full px-4 min-h-[3.1rem] text-foreground font-bold hover:bg-white text-left">
          <LogOut className="h-6 w-6" aria-hidden="true" /> Salir
        </button>
      </div>
    </nav>
  );
}
