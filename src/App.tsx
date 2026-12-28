import { BrowserRouter, Routes, Route } from "react-router-dom";
import Welcome from "./pages/Welcome";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Inicio from "./pages/Inicio";
import PaginaTema from "./pages/Tema";
import JuegoCiberacoso from "./pages/JuegoCiberacoso";
import Logros from "./pages/Logros";
import Cuenta from "./pages/Cuenta";
import Ayuda from "./pages/Ayuda";
import Docente from "./pages/Docente";
import NotFound from "./pages/NotFound";
import { aplicarEscalaGuardada } from "@/lib/fontSize";
import Fondo from "@/components/Fondo";
import RutaProtegida from "@/components/layout/RutaProtegida";

aplicarEscalaGuardada();

const App = () => (
  <BrowserRouter>
    <Fondo />
    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route path="/entrar" element={<Login />} />
      <Route path="/registro" element={<Register />} />
      <Route path="/docente" element={<Docente />} />
      <Route path="/inicio" element={<RutaProtegida><Inicio /></RutaProtegida>} />
      <Route path="/temas/:id" element={<RutaProtegida><PaginaTema /></RutaProtegida>} />
      <Route path="/juegos/ciberacoso" element={<RutaProtegida><JuegoCiberacoso /></RutaProtegida>} />
      <Route path="/logros" element={<RutaProtegida><Logros /></RutaProtegida>} />
      <Route path="/cuenta" element={<RutaProtegida><Cuenta /></RutaProtegida>} />
      <Route path="/ayuda" element={<RutaProtegida><Ayuda /></RutaProtegida>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </BrowserRouter>
);

export default App;
