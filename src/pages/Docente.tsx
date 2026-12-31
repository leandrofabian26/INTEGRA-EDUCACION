import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Download, Eye, Film, KeyRound } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import CampoClave from "@/components/CampoClave";
import MensajeError from "@/components/MensajeError";
import PantallaAcceso from "@/components/layout/PantallaAcceso";
import { palabrasCiberacoso } from "@/content/palabrasCiberacoso";
import { insignias, insigniasConcurso, insigniasRio, insigniasSelva } from "@/content/insignias";
import { nivelesRio } from "@/content/rio";
import { temas } from "@/content/temas";
import { USUARIO_DOCENTE } from "@/lib/acceso";
import { enReloj, esModulo, ORDEN_MODULOS } from "@/lib/progresos";
import {
  accesoDisponible, cambiarClave, crearDocente, entrarComoDocente, eventosACSV, guardarModulo, hayDocente, leerEventos, listarProgresos, listarUsuarios, registrarEvento, validarDocente, type FilaJuego, type Usuario,
} from "@/lib/almacen";

/* Zona del docente. El permiso vive solo en esta pantalla: al salir o recargar se pide la clave otra vez. */
export default function Docente() {
  const [existe, setExiste] = useState<boolean | null>(null);
  const [dentro, setDentro] = useState(false);
  const [clave, setClave] = useState("");
  const [repetida, setRepetida] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => { hayDocente().then(setExiste); }, []);

  const entrar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!existe && clave !== repetida) return setError("Las dos claves no son iguales.");
    setError("");
    setEnviando(true);
    const r = existe ? await validarDocente(clave) : await crearDocente(clave);
    setEnviando(false);
    if (r.ok === false) return setError(existe && r.error.startsWith("El usuario") ? "La clave no es correcta." : r.error);
    setDentro(true);
  };

  if (accesoDisponible() && existe === null) return <p className="p-8 text-white">Cargando…</p>;
  if (dentro) return <PanelDocente />;

  return (
    <PantallaAcceso>
      <h1 className="mb-2">Zona del docente</h1>
      <p className="mb-6">
        {existe
          ? "Escriba su clave para revisar todos los niveles y ver los usuarios de este equipo."
          : "Es la primera vez en este equipo. Cree una clave antes de entregarlo a los estudiantes y guárdela bien: no se puede recuperar."}
      </p>
      <form onSubmit={entrar} className="space-y-5" noValidate>
        <div className="space-y-2">
          <Label htmlFor="clave-docente">{existe ? "Clave del docente" : "Clave nueva (mínimo 8 caracteres)"}</Label>
          <Input id="clave-docente" type="password" autoComplete="off" value={clave} onChange={(e) => setClave(e.target.value)} />
        </div>
        {!existe && (
          <div className="space-y-2">
            <Label htmlFor="clave-repetida">Escríbala otra vez</Label>
            <Input id="clave-repetida" type="password" autoComplete="off" value={repetida} onChange={(e) => setRepetida(e.target.value)} />
          </div>
        )}
        <MensajeError texto={error} />
        <Button type="submit" className="w-full" size="lg" disabled={enviando}>{existe ? "Entrar" : "Guardar clave y entrar"}</Button>
      </form>
      <p className="mt-6"><Link to="/">Volver</Link></p>
    </PantallaAcceso>
  );
}

function PanelDocente() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [seguimiento, setSeguimiento] = useState<FilaJuego[]>([]);
  const [elegido, setElegido] = useState<string | null>(null);
  const [clave, setClave] = useState("");
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const navigate = useNavigate();
  const revisar = async () => { await entrarComoDocente(); navigate("/inicio"); };

  useEffect(() => {
    listarUsuarios().then(setUsuarios);
    listarProgresos().then(setSeguimiento);
  }, []);

  // Cuando el video se proyecta para el grupo o no carga en el equipo.
  const videos = temas.filter((t) => t.video).map((t) => t.id).filter(esModulo);
  const faltanVideos = (u: Usuario) => videos.filter((id) => !u.modulos?.[id]?.material);
  const darPorVistos = async (u: Usuario) => {
    for (const id of faltanVideos(u)) {
      await guardarModulo(u.usuario, id, { material: true });
      await registrarEvento(u.usuario, "material_marcado_por_docente", id);
    }
    setUsuarios(await listarUsuarios());
    setAviso(`Los videos quedaron como vistos para ${u.usuario}.`);
  };
  const resumenNiveles = ({ modulos }: Usuario) => {
    const ganadas = ORDEN_MODULOS.filter((id) => modulos?.[id]?.aprobado).length;
    const intentos = ORDEN_MODULOS.map((id) => modulos?.[id]?.intentos ?? 0);
    return `Insignias de nivel: ${ganadas} de ${ORDEN_MODULOS.length} · exámenes presentados por nivel: ${intentos.join(", ")}`;
  };

  const resumen = (u: string) => {
    const filas = seguimiento.filter((f) => f.usuario === u);
    if (!filas.length) return ["Todavía no ha jugado."];
    return filas.map((s) => s.juego === "desconocidos"
      ? `Desconocidos: ${s.puntos} puntos · ${s.superados} de ${nivelesRio.length} niveles superados · insignias: ${s.insignias.length} de ${insigniasRio.length}`
      : s.juego === "datos"
      ? `Mis datos personales: ${s.puntos} puntos · respuestas correctas: ${s.acertadas} de ${s.respondidas} · mejor tiempo: ${enReloj(s.mejorTiempo)} · insignias: ${s.insignias.length} de ${insigniasSelva.length}`
      : s.juego === "desinformacion"
      ? `Noticias falsas: ${s.puntos} puntos · respuestas correctas: ${s.acertadas} de ${s.respondidas} · récord: ${s.record} puntos · insignias: ${s.insignias.length} de ${insigniasConcurso.length}`
      : `Ciberacoso: ${s.puntos} puntos · ${s.partida?.encontradas.length ?? 0} de ${palabrasCiberacoso.length} parejas en su juego actual · juegos terminados: ${s.completados} · insignias: ${s.insignias.length} de ${insignias.length}`);
  };

  const elegir = (u: string | null) => { setElegido(u); setClave(""); setError(""); setAviso(""); };

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!elegido) return;
    const r = await cambiarClave(elegido, clave);
    if (r.ok === false) return setError(r.error);
    await registrarEvento(elegido, "clave_cambiada_por_docente");
    elegir(null);
    setAviso(`${elegido} ya puede entrar con la clave nueva.`);
  };

  const descargar = async () => {
    const eventos = await leerEventos();
    const url = URL.createObjectURL(new Blob(["\uFEFF" + eventosACSV(eventos)], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `navega-seguro-registros-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setAviso(`Se descargó un archivo con ${eventos.length} registros.`);
  };

  return (
    <PantallaAcceso ancho="max-w-2xl">
      <h1 className="mb-6">Zona del docente</h1>
      {aviso && <p role="status" className="rounded-2xl p-4 bg-navega-algaClaro text-navega-alga font-bold mb-5">{aviso}</p>}

      <section className="rounded-2xl bg-white/70 p-4 mb-5">
        <h2 className="mb-2">Revisar todos los niveles</h2>
        <p className="mb-4">Entre como «{USUARIO_DOCENTE}» para ver los videos, los juegos y los exámenes de los 4 niveles, sin candados y sin afectar el avance de los estudiantes.</p>
        <Button size="lg" onClick={revisar}><Eye aria-hidden="true" /> Entrar como {USUARIO_DOCENTE}</Button>
      </section>

      <section className="rounded-2xl bg-white/70 p-4 mb-5">
        <h2 className="mb-4">Usuarios de este equipo ({usuarios.length})</h2>
        {usuarios.length === 0 && <p>Todavía nadie ha creado un usuario aquí.</p>}
        <ul className="space-y-3">
          {usuarios.map((fila) => { const { usuario } = fila; return (
            <li key={usuario} className="rounded-2xl border-2 border-border bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex-1 min-w-[12rem]">
                  <p className="font-bold text-[1.15rem]">{usuario}</p>
                  <p className="text-base font-bold">{resumenNiveles(fila)}</p>
                  {resumen(usuario).map((linea) => <p key={linea} className="text-base">{linea}</p>)}
                </div>
                {faltanVideos(fila).length > 0 && <Button variant="outline" onClick={() => darPorVistos(fila)}><Film aria-hidden="true" /> Dar por visto el video</Button>}
                <Button variant="outline" onClick={() => elegir(elegido === usuario ? null : usuario)}>
                  <KeyRound aria-hidden="true" /> {elegido === usuario ? "Cancelar" : "Cambiar clave"}
                </Button>
              </div>
              {elegido === usuario && (
                <form onSubmit={guardar} className="mt-4 space-y-4" noValidate>
                  <CampoClave etiqueta={`Clave nueva para ${usuario} (4 números)`} valor={clave} alCambiar={setClave} nueva error={error} />
                  <Button type="submit">Guardar clave</Button>
                </form>
              )}
            </li>
          ); })}
        </ul>
      </section>

      <section className="rounded-2xl bg-white/70 p-4 mb-5">
        <h2 className="mb-2">Registro de uso</h2>
        <p className="mb-4">Muestra cuándo se usó la app, los juegos terminados, los exámenes y las insignias ganadas en este equipo. Se abre en Excel y no incluye claves.</p>
        <Button variant="outline" onClick={descargar}><Download aria-hidden="true" /> Descargar registro</Button>
      </section>
      <Link to="/" className="btn-secundario">Salir</Link>
    </PantallaAcceso>
  );
}
