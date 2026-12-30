import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
const TablasPage = lazy(() => import('./pages/TablasPage'));
const TablaDetallePage = lazy(() => import('./pages/TablaDetallePage'));
const EscuelaPage = lazy(() => import('./pages/EscuelaPage'));
const ReservarPage = lazy(() => import('./pages/ReservarPage'));
const ConfirmacionPage = lazy(() => import('./pages/ConfirmacionPage'));
const ConsultarPage = lazy(() => import('./pages/ConsultarPage'));
const NosotrosPage = lazy(() => import('./pages/NosotrosPage'));
const FaqPage = lazy(() => import('./pages/FaqPage'));
const ContactoPage = lazy(() => import('./pages/ContactoPage'));
const PrivacidadPage = lazy(() => import('./pages/LegalPages').then((m) => ({ default: m.PrivacidadPage })));
const TerminosPage = lazy(() => import('./pages/LegalPages').then((m) => ({ default: m.TerminosPage })));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const MostradorPage = lazy(() => import('./pages/MostradorPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const CarritoPage = lazy(() => import('./pages/CarritoPage'));
const CreditosPage = lazy(() => import('./pages/CreditosPage'));
const ClubPage = lazy(() => import('./pages/ClubPage'));
const CuentaPage = lazy(() => import('./pages/CuentaPage'));
const IngresarPage = lazy(() => import('./pages/IngresarPage'));

export default function App() {
  return (
    // Solo la portada va en el paquete inicial: cada página se descarga al visitarla
    <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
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
    </Suspense>
  );
}
