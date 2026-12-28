import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Shuffle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import CampoClave from "@/components/CampoClave";
import MensajeError from "@/components/MensajeError";
import PantallaAcceso from "@/components/layout/PantallaAcceso";
import { errorDeClave, errorDeUsuario, normalizarUsuario, sugerirUsuario } from "@/lib/acceso";
import { crearUsuario, iniciarSesion, registrarEvento } from "@/lib/almacen";

export default function Register() {
  const [usuario, setUsuario] = useState("");
  const [clave, setClave] = useState("");
  // Cada error se muestra debajo de su propio campo.
  const [errorUsuario, setErrorUsuario] = useState("");
  const [errorClave, setErrorClave] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [creado, setCreado] = useState(false);
  const navigate = useNavigate();

  const crear = async (e: React.FormEvent) => {
    e.preventDefault();
    const malUsuario = errorDeUsuario(usuario) ?? "";
    const malClave = errorDeClave(clave) ?? "";
    setErrorUsuario(malUsuario);
    setErrorClave(malClave);
    if (malUsuario || malClave) {
      document.getElementById(malUsuario ? "usuario" : "clave")?.focus();
      return;
    }
    setEnviando(true);
    const r = await crearUsuario(usuario, clave);
    setEnviando(false);
    if (r.ok === false) return setErrorUsuario(r.error);
    const u = normalizarUsuario(usuario);
    iniciarSesion(u);
    await registrarEvento(u, "crear_usuario");
    setCreado(true);
  };

  if (creado) {
    return (
      <PantallaAcceso>
        <h1 className="mb-6">¡Listo! Guarda estos datos</h1>
        <dl className="panel bg-navega-solClaro border-navega-sol grid grid-cols-[6rem_1fr] items-baseline gap-4 mb-6">
          <dt className="font-bold">Usuario</dt><dd className="text-[1.6rem] font-bold break-all">{normalizarUsuario(usuario)}</dd>
          <dt className="font-bold">Clave</dt><dd className="text-[1.6rem] font-bold tracking-[0.3em]">{clave}</dd>
        </dl>
        <p className="mb-6">Escríbelos en tu cuaderno. No le cuentes tu clave a nadie, ni siquiera a tus amigos.</p>
        <Button size="lg" className="w-full" onClick={() => navigate("/inicio")}>Ya los guardé, empezar <ArrowRight aria-hidden="true" /></Button>
      </PantallaAcceso>
    );
  }

  return (
    <PantallaAcceso>
      <h1 className="mb-2">Crear mi usuario</h1>
      <p className="mb-6">Inventa un apodo. No uses tu nombre completo, tu teléfono ni tu documento.</p>
      <form onSubmit={crear} className="panel space-y-6" noValidate>
        <div className="space-y-2">
          <Label htmlFor="usuario">Usuario inventado</Label>
          <Input
            id="usuario" autoComplete="off" autoCapitalize="none" spellCheck={false}
            className={errorUsuario ? "border-destructive" : ""}
            aria-invalid={Boolean(errorUsuario)}
            aria-describedby={errorUsuario ? "error-usuario" : "ejemplo-usuario"}
            value={usuario}
            onChange={(e) => { setUsuario(e.target.value); setErrorUsuario(""); }}
          />
          <MensajeError id="error-usuario" texto={errorUsuario} />
          <p id="ejemplo-usuario" className="text-base">Letras y números, sin espacios. Por ejemplo: jaguar27</p>
          <Button type="button" variant="outline" className="w-full" onClick={() => { setUsuario(sugerirUsuario()); setErrorUsuario(""); }}>
            <Shuffle aria-hidden="true" /> Dame una idea
          </Button>
        </div>
        <CampoClave etiqueta="Inventa una clave de 4 números" valor={clave} alCambiar={(v) => { setClave(v); setErrorClave(""); }} nueva error={errorClave} />
        <Button type="submit" className="w-full" size="lg" disabled={enviando}>{enviando ? "Creando…" : "Crear mi usuario"}</Button>
      </form>
      <p className="mt-6">¿Ya tienes usuario? <Link to="/entrar">Entrar</Link></p>
    </PantallaAcceso>
  );
}
