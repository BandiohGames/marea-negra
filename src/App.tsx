import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import TablasPage from './pages/TablasPage';
import TablaDetallePage from './pages/TablaDetallePage';
import EscuelaPage from './pages/EscuelaPage';
import ReservarPage from './pages/ReservarPage';
import ConfirmacionPage from './pages/ConfirmacionPage';
import ConsultarPage from './pages/ConsultarPage';
import NosotrosPage from './pages/NosotrosPage';
import FaqPage from './pages/FaqPage';
import ContactoPage from './pages/ContactoPage';
import { PrivacidadPage, TerminosPage } from './pages/LegalPages';
import AdminPage from './pages/AdminPage';
import MostradorPage from './pages/MostradorPage';
import NotFoundPage from './pages/NotFoundPage';
import CarritoPage from './pages/CarritoPage';
import CreditosPage from './pages/CreditosPage';
import ClubPage from './pages/ClubPage';
import CuentaPage from './pages/CuentaPage';
import IngresarPage from './pages/IngresarPage';

export default function App() {
  return (
    <Routes>
      {/* El panel del dueño tiene su propia barra: va fuera del diseño público */}
      <Route path="admin" element={<AdminPage />} />
      <Route path="mostrador" element={<MostradorPage />} />
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="tablas" element={<TablasPage />} />
        <Route path="tablas/:slug" element={<TablaDetallePage />} />
        <Route path="escuela" element={<EscuelaPage />} />
        <Route path="reservar" element={<ReservarPage />} />
        <Route path="reserva-confirmada/:codigo" element={<ConfirmacionPage />} />
        <Route path="consultar" element={<ConsultarPage />} />
        <Route path="carrito" element={<CarritoPage />} />
        <Route path="nosotros" element={<NosotrosPage />} />
        <Route path="preguntas-frecuentes" element={<FaqPage />} />
        <Route path="contacto" element={<ContactoPage />} />
        <Route path="privacidad" element={<PrivacidadPage />} />
        <Route path="terminos" element={<TerminosPage />} />
        <Route path="creditos" element={<CreditosPage />} />
        <Route path="club" element={<ClubPage />} />
        <Route path="cuenta" element={<CuentaPage />} />
        <Route path="cuenta/ingresar" element={<IngresarPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
