import { useMemo, useState, type FormEvent } from 'react';
import { useForzarDia } from '../lib/tema';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarDays, ClipboardList, LayoutDashboard, LogOut, QrCode, Waves } from 'lucide-react';
import { datosPanel } from '../lib/simulacion';
import { useIdioma } from '../i18n/idioma';
import { fijarLocalePanel } from './admin/comun';
import { Logo } from '../components/Logo';
import { SelectoresUtiles } from '../components/Layout';
import { campo, btnPrimario } from '../components/ui';
import Resumen from './admin/Resumen';
import Agenda from './admin/Agenda';
import Arriendos from './admin/Arriendos';
import Reservas from './admin/Reservas';
import Etiquetas from './admin/Etiquetas';

// Panel del dueño. DEMOSTRACIÓN: el "login" vive solo en el navegador (sessionStorage) y no protege
// nada de verdad; con backend, la sesión la valida el servidor y los datos salen de la base.
const DEMO = { correo: 'dueno@quilasurf.demo', clave: 'olas2026' };
const CLAVE_SESION = 'quila-admin-sesion';

function sesionActiva() {
  try {
    return window.sessionStorage.getItem(CLAVE_SESION) === '1';
  } catch {
    return false;
  }
}

function Login({ onEntrar }: { onEntrar: () => void }) {
  const { t } = useIdioma();
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  function entrar(e: FormEvent) {
    e.preventDefault();
    if (correo.trim().toLowerCase() !== DEMO.correo || clave !== DEMO.clave) {
      setError(t('Correo o contraseña incorrectos.'));
      return;
    }
    try {
      window.sessionStorage.setItem(CLAVE_SESION, '1');
    } catch {
      // sin almacenamiento: la sesión dura hasta recargar
    }
    onEntrar();
  }
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[linear-gradient(180deg,#002b5a_0%,#00376f_60%,#e3d3c8_100%)] px-4 py-10">
      <form onSubmit={entrar} className="w-full max-w-sm rounded-3xl bg-espuma p-6 shadow-[0_20px_60px_rgba(0,20,45,0.35)] md:p-8" aria-labelledby="titulo-login">
        <Logo />
        <h1 id="titulo-login" className="mt-6 font-display text-[1.5rem] font-extrabold">{t('Panel del dueño')}</h1>
        <p className="mt-1 text-[0.9375rem] text-roca">{t('Ventas, agenda de clases y tablas en arriendo.')}</p>
        <label htmlFor="correo" className="mt-6 block text-[0.875rem] font-semibold">{t('Correo')}</label>
        <input id="correo" type="email" autoComplete="username" className={campo} value={correo} onChange={(e) => setCorreo(e.target.value)} />
        <label htmlFor="clave" className="mt-4 block text-[0.875rem] font-semibold">{t('Contraseña')}</label>
        <input id="clave" type="password" autoComplete="current-password" className={campo} value={clave} onChange={(e) => setClave(e.target.value)} />
        {error && <p className="mt-3 text-[0.875rem] font-semibold text-peligro" role="alert">{error}</p>}
        <button type="submit" className={`${btnPrimario} mt-6 w-full`}>{t('Entrar')}</button>
        <div className="mt-5 rounded-xl bg-sol/25 p-3 text-[0.8125rem] text-tinta">
          <p className="font-bold">{t('Acceso de demostración')}</p>
          <p className="mt-0.5">{t('Correo:')}{' '}<code className="font-semibold">{DEMO.correo}</code></p>
          <p>{t('Contraseña:')}{' '}<code className="font-semibold">{DEMO.clave}</code></p>
          <p className="mt-1.5 text-roca">{t('Los datos son simulados. Este acceso no protege nada de verdad: con un servidor, la sesión se valida allá.')}</p>
        </div>
        <Link to="/" className="mt-5 inline-block text-[0.875rem] font-semibold underline underline-offset-4">{t('Volver al sitio')}</Link>
      </form>
    </div>
  );
}

const VISTAS = [
  { id: 'resumen', nombre: 'Resumen', icono: LayoutDashboard },
  { id: 'agenda', nombre: 'Agenda de clases', icono: CalendarDays },
  { id: 'arriendos', nombre: 'Arriendos', icono: Waves },
  { id: 'reservas', nombre: 'Reservas', icono: ClipboardList },
  { id: 'etiquetas', nombre: 'Etiquetas', icono: QrCode },
] as const;
type Vista = (typeof VISTAS)[number]['id'];

export default function AdminPage() {
  useForzarDia();
  const { t, locale } = useIdioma();
  fijarLocalePanel(locale);
  const [dentro, setDentro] = useState(sesionActiva);
  const [params, setParams] = useSearchParams();
  const [version, setVersion] = useState(0);
  const vista = (VISTAS.some((v) => v.id === params.get('vista')) ? params.get('vista') : 'resumen') as Vista;
  // Se recalcula al cambiar un estado (version); los datos simulados se generan una sola vez.
  const datos = useMemo(() => (version >= 0 ? datosPanel() : datosPanel()), [version]);

  if (!dentro) return <Login onEntrar={() => setDentro(true)} />;

  function salir() {
    try {
      window.sessionStorage.removeItem(CLAVE_SESION);
    } catch {
      // nada
    }
    setDentro(false);
  }

  return (
    <div className="min-h-dvh bg-arena text-tinta">
      <header className="sticky top-0 z-30 bg-tinta text-arena">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-espuma px-2 py-1"><Logo /></span>
            <span className="hidden text-[0.875rem] font-semibold text-arena/80 sm:inline">{t('Panel del dueño · datos simulados')}</span>
          </div>
          <div className="flex items-center gap-1">
            {/* Idioma del panel y moneda en que se muestran todos los montos */}
            <SelectoresUtiles />
            <Link to="/" className="min-h-10 rounded-full px-3 py-2 text-[0.875rem] font-semibold text-arena/85 hover:text-arena">{t('Ver sitio')}</Link>
            <button type="button" onClick={salir} className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-[0.875rem] font-semibold text-arena/85 hover:bg-arena/10 hover:text-arena">
              <LogOut size={16} aria-hidden="true" /> {t('Salir')}
            </button>
          </div>
        </div>
        <nav aria-label={t('Secciones del panel')} className="mx-auto max-w-7xl overflow-x-auto px-4">
          <ul className="flex gap-1">
            {VISTAS.map((v) => {
              const Icono = v.icono;
              const activa = v.id === vista;
              return (
                <li key={v.id}>
                  <button
                    type="button"
                    aria-current={activa ? 'page' : undefined}
                    onClick={() => setParams(v.id === 'resumen' ? {} : { vista: v.id })}
                    className={`inline-flex min-h-11 items-center gap-2 whitespace-nowrap border-b-[3px] px-3 text-[0.9375rem] font-bold transition-colors ${activa ? 'border-sol text-arena' : 'border-transparent text-arena/70 hover:text-arena'}`}
                  >
                    <Icono size={17} aria-hidden="true" /> {t(v.nombre)}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 md:py-8">
        {vista === 'resumen' && <Resumen datos={datos} />}
        {vista === 'agenda' && <Agenda hoy={datos.hoy} reservas={datos.reservas} />}
        {vista === 'arriendos' && <Arriendos hoy={datos.hoy} reservas={datos.reservas} unidades={datos.unidades} />}
        {vista === 'reservas' && <Reservas reservas={datos.reservas} onCambio={() => setVersion((n) => n + 1)} />}
        {vista === 'etiquetas' && <Etiquetas unidades={datos.unidades} />}
      </main>
    </div>
  );
}
