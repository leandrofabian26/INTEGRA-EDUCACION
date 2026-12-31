import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import CampoClave from "@/components/CampoClave";
import MensajeError from "@/components/MensajeError";
import PantallaAcceso from "@/components/layout/PantallaAcceso";
import { LARGO_CLAVE, normalizarUsuario, pareceDocente } from "@/lib/acceso";
import { iniciarSesion, registrarEvento, validarUsuario } from "@/lib/almacen";

export default function Login() {
  const [usuario, setUsuario] = useState("");
  const [clave, setClave] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();

  const entrar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuario.trim()) return setError("Escribe tu usuario.");
    if (pareceDocente(usuario)) return navigate("/docente");
    if (clave.length !== LARGO_CLAVE) return setError("Tu clave tiene 4 números.");
    setError("");
    setEnviando(true);
    const r = await validarUsuario(usuario, clave);
    setEnviando(false);
    if (r.ok === false) { setClave(""); return setError(r.error); }
    const u = normalizarUsuario(usuario);
    iniciarSesion(u);
    await registrarEvento(u, "entrar");
    navigate("/inicio");
  };

  return (
    <PantallaAcceso>
      <h1 className="mb-6">Entrar</h1>
      <form onSubmit={entrar} className="space-y-5" noValidate>
        <div className="space-y-2">
          <Label htmlFor="usuario">Usuario</Label>
          <Input id="usuario" autoComplete="off" autoCapitalize="none" spellCheck={false} value={usuario} onChange={(e) => setUsuario(e.target.value)} />
        </div>
        <CampoClave etiqueta="Clave de 4 números" valor={clave} alCambiar={setClave} />
        <MensajeError texto={error} />
        <Button type="submit" className="w-full" size="lg" disabled={enviando}>{enviando ? "Entrando…" : "Entrar"}</Button>
      </form>
      <p className="mt-6">¿Es tu primera vez? <Link to="/registro">Crear mi usuario</Link></p>
      <p className="mt-2">¿Olvidaste tu clave? Tu docente puede darte una nueva.</p>
      <p className="mt-2">¿Eres docente? <Link to="/docente">Entra por aquí</Link></p>
    </PantallaAcceso>
  );
}
