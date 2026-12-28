import { Link, useLocation, useNavigate } from "react-router-dom";
import { Home, HelpCircle, LogOut, Medal, User } from "lucide-react";
import Marca from "@/components/Marca";
import { cerrarSesion, registrarEvento, sesionActual } from "@/lib/almacen";
import { useIsMobile } from "@/hooks/use-mobile";

/* Menú principal, siempre con icono y texto. En computador va a la izquierda; en celular, abajo. */
const entradas = [
  { titulo: "Inicio", ruta: "/inicio", icono: Home },
  { titulo: "Logros", ruta: "/logros", icono: Medal },
  { titulo: "Usuario", ruta: "/cuenta", icono: User },
  { titulo: "Ayuda", ruta: "/ayuda", icono: HelpCircle },
];

export default function Navegacion() {
  const { pathname } = useLocation();
  const esMovil = useIsMobile();
  const navigate = useNavigate();

  const salir = async () => {
    const usuario = sesionActual();
    if (usuario) await registrarEvento(usuario, "salir");
    cerrarSesion();
    navigate("/");
  };

  if (esMovil) {
    const base = "w-full flex flex-col items-center justify-center gap-1 min-h-[4.25rem] px-1 no-underline text-[0.85rem] font-bold border-t-4";
    return (
      <nav aria-label="Menú principal" className="fixed bottom-0 left-0 right-0 bg-card border-t-2 border-border z-40">
        <ul className="flex justify-around items-stretch">
          {entradas.map(({ titulo, ruta, icono: Icono }) => {
            const activa = pathname === ruta;
            return (
              <li key={ruta} className="flex-1">
                <Link to={ruta} aria-current={activa ? "page" : undefined} className={`${base} ${activa ? "border-primary text-primary bg-secondary" : "border-transparent text-foreground"}`}>
                  <Icono className="h-7 w-7" aria-hidden="true" /> {titulo}
                </Link>
              </li>
            );
          })}
          <li className="flex-1">
            <button type="button" onClick={salir} className={`${base} border-transparent text-foreground`}>
              <LogOut className="h-7 w-7" aria-hidden="true" /> Salir
            </button>
          </li>
        </ul>
      </nav>
    );
  }

  return (
    <nav aria-label="Menú principal" className="w-72 shrink-0 h-screen sticky top-0 flex flex-col bg-card border-r-2 border-border">
      <div className="px-5 py-6 border-b-2 border-border"><Marca /></div>
      <ul className="flex flex-col gap-1 p-4 flex-1">
        {entradas.map(({ titulo, ruta, icono: Icono }) => {
          const activa = pathname === ruta;
          return (
            <li key={ruta}>
              <Link
                to={ruta}
                aria-current={activa ? "page" : undefined}
                className={`flex items-center gap-4 rounded-lg px-4 min-h-[3.5rem] no-underline text-[1.1rem] font-bold border-2 ${
                  activa ? "bg-primary text-primary-foreground border-primary" : "border-transparent text-foreground hover:bg-secondary"
                }`}
              >
                <Icono className="h-7 w-7 shrink-0" aria-hidden="true" /> {titulo}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="p-4 border-t-2 border-border">
        <button type="button" onClick={salir} className="w-full flex items-center gap-3 rounded-lg px-4 min-h-[3.25rem] text-foreground font-bold border-2 border-border hover:bg-secondary text-left">
          <LogOut className="h-6 w-6" aria-hidden="true" /> Salir
        </button>
      </div>
    </nav>
  );
}
