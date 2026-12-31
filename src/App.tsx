import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Welcome from "./pages/Welcome";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { aplicarEscalaGuardada } from "@/lib/fontSize";
import { cuidarRendimiento } from "@/lib/rendimiento";
import Fondo from "@/components/Fondo";
import RutaModulo from "@/components/layout/RutaModulo";
import RutaProtegida from "@/components/layout/RutaProtegida";

/* Cada página se descarga aparte: la primera carga solo trae la bienvenida y la entrada. */
const Inicio = lazy(() => import("./pages/Inicio"));
const PaginaTema = lazy(() => import("./pages/Tema"));
const JuegoCiberacoso = lazy(() => import("./pages/JuegoCiberacoso"));
// Trae el motor 3D, lo más pesado de la app: solo se descarga al entrar a este juego.
const JuegoRio = lazy(() => import("./pages/JuegoRio"));
const JuegoSelva = lazy(() => import("./pages/JuegoSelva"));
const JuegoConcurso = lazy(() => import("./pages/JuegoConcurso"));
const Examen = lazy(() => import("./pages/Examen"));
const Certificacion = lazy(() => import("./pages/Certificacion"));
const Logros = lazy(() => import("./pages/Logros"));
const Cuenta = lazy(() => import("./pages/Cuenta"));
const Ayuda = lazy(() => import("./pages/Ayuda"));
const Docente = lazy(() => import("./pages/Docente"));
const NotFound = lazy(() => import("./pages/NotFound"));

aplicarEscalaGuardada();
cuidarRendimiento();

const App = () => (
  <BrowserRouter>
    <Fondo />
    <Suspense fallback={<p role="status" className="p-8 text-center text-white">Cargando…</p>}>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/entrar" element={<Login />} />
        <Route path="/registro" element={<Register />} />
        <Route path="/docente" element={<Docente />} />
        <Route path="/inicio" element={<RutaProtegida><Inicio /></RutaProtegida>} />
        <Route path="/temas/:id" element={<RutaModulo><PaginaTema /></RutaModulo>} />
        <Route path="/examen/:id" element={<RutaModulo><Examen /></RutaModulo>} />
        <Route path="/juegos/ciberacoso" element={<RutaModulo modulo="ciberacoso"><JuegoCiberacoso /></RutaModulo>} />
        <Route path="/juegos/desconocidos" element={<RutaModulo modulo="desconocidos"><JuegoRio /></RutaModulo>} />
        <Route path="/juegos/datos" element={<RutaModulo modulo="datos"><JuegoSelva /></RutaModulo>} />
        <Route path="/juegos/desinformacion" element={<RutaModulo modulo="desinformacion"><JuegoConcurso /></RutaModulo>} />
        <Route path="/certificacion" element={<RutaProtegida><Certificacion /></RutaProtegida>} />
        <Route path="/logros" element={<RutaProtegida><Logros /></RutaProtegida>} />
        <Route path="/cuenta" element={<RutaProtegida><Cuenta /></RutaProtegida>} />
        <Route path="/ayuda" element={<RutaProtegida><Ayuda /></RutaProtegida>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  </BrowserRouter>
);

export default App;
