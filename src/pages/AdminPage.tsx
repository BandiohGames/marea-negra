import { useState, type FormEvent } from 'react';
import { useForzarDia } from '../lib/tema';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarDays, ClipboardList, LayoutDashboard, LogOut, QrCode, Waves } from 'lucide-react';
import { conDanos } from '../lib/mostrador';
import { unidadesPanel, type Dano, type ReservaPanel, type VisitasDia } from '../lib/simulacion';
import { usePantalla } from '../lib/sesion';
import { DEMO } from '../demo';
import { Esperando } from '../components/Esperando';
import { useIdioma } from '../i18n/idioma';
import { fijarLocalePanel } from './admin/comun';
import { Isotipo, Logo } from '../components/Logo';
import { SelectoresUtiles } from '../components/Layout';
import { campo, btnPrimario } from '../components/ui';
import Resumen from './admin/Resumen';
import Agenda from './admin/Agenda';
import Arriendos from './admin/Arriendos';
import Reservas from './admin/Reservas';
import Etiquetas from './admin/Etiquetas';

// Panel del dueño. El ingreso lo valida el servidor y los datos salen de la base. El acceso está a la
// vista porque es una demostración con datos simulados.
const UNIDADES = unidadesPanel();

function Login({ onEntrar }: { onEntrar: (acceso: object) => Promise<string | null> }) {
  const { t } = useIdioma();
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [entrando, setEntrando] = useState(false);
  async function entrar(e: FormEvent) {
    e.preventDefault();
    if (entrando) return;
    if (!correo.trim() || !clave) return setError('Correo o contraseña incorrectos.');
    setEntrando(true);
    const fallo = await onEntrar({ correo, clave });
    if (fallo) {
      setError(fallo);
      setEntrando(false);
    }
  }
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[linear-gradient(180deg,#002b5a_0%,#00376f_60%,#e3d3c8_100%)] px-4 py-10">
      <form onSubmit={entrar} className="w-full max-w-sm rounded-md bg-espuma p-6 shadow-[0_20px_60px_rgba(0,20,45,0.35)] md:p-8" aria-labelledby="titulo-login">
        <Logo />
        <h1 id="titulo-login" className="mt-6 font-display text-[1.5rem] font-extrabold">{t('Panel del dueño')}</h1>
        <p className="mt-1 text-[0.9375rem] text-roca">{t('Ventas, agenda de clases y tablas en arriendo.')}</p>
        <label htmlFor="correo" className="mt-6 block text-[0.875rem] font-semibold">{t('Correo')}</label>
        <input id="correo" type="email" autoComplete="username" className={campo} value={correo} onChange={(e) => setCorreo(e.target.value)} />
        <label htmlFor="clave" className="mt-4 block text-[0.875rem] font-semibold">{t('Contraseña')}</label>
        <input id="clave" type="password" autoComplete="current-password" className={campo} value={clave} onChange={(e) => setClave(e.target.value)} />
        {error && <p className="mt-3 text-[0.875rem] font-semibold text-peligro" role="alert">{t(error)}</p>}
        <button type="submit" disabled={entrando} className={`${btnPrimario} mt-6 w-full`}>{t('Entrar')}</button>
        <div className="mt-5 rounded-md bg-sol/25 p-3 text-[0.8125rem] text-tinta">
          <p className="font-bold">{t('Acceso de demostración')}</p>
          <p className="mt-0.5">{t('Correo:')}{' '}<code className="font-semibold">{DEMO.correo}</code></p>
          <p>{t('Contraseña:')}{' '}<code className="font-semibold">{DEMO.clave}</code></p>
          <p className="mt-1.5 text-roca">{t('Los datos simulados se renuevan cada día. Las reservas de visitantes se borran a las 24 horas.')}</p>
        </div>
        <Link to="/" className="mt-5 inline-block text-[0.875rem] font-semibold underline underline-offset-4">{t('Volver al sitio')}</Link>
      </form>
    </div>
  );
}

const VISTAS = [
  { id: 'resumen', nombre: 'Resumen', icono: LayoutDashboard },
  { id: 'agenda', nombre: 'Agenda de clases', corto: 'Agenda', icono: CalendarDays },
  { id: 'arriendos', nombre: 'Arriendos', icono: Waves },
  { id: 'reservas', nombre: 'Reservas', icono: ClipboardList },
  { id: 'etiquetas', nombre: 'Etiquetas', icono: QrCode },
] as const;
type Vista = (typeof VISTAS)[number]['id'];

export default function AdminPage() {
  useForzarDia();
  const { t, locale } = useIdioma();
  fijarLocalePanel(locale);
  const { estado, datos: leidos, recargar, entrar, salir } = usePantalla<{ hoy: string; reservas: ReservaPanel[]; danos: Record<string, Dano>; visitas: VisitasDia[] }>('dueno');
  const [params, setParams] = useSearchParams();
  const vista = (VISTAS.some((v) => v.id === params.get('vista')) ? params.get('vista') : 'resumen') as Vista;

  if (estado === 'fuera') return <Login onEntrar={entrar} />;
  if (!leidos) return <Esperando error={estado === 'error'} onReintentar={recargar} />;
  const datos = { ...leidos, unidades: conDanos(UNIDADES, leidos.danos) };

  return (
    <div className="min-h-dvh bg-arena text-tinta">
      {/* Solo las pestañas se quedan pegadas arriba: en celular la barra entera tapaba un quinto de la pantalla */}
      <header className="relative z-40 bg-tinta text-arena">
        {/* Bajo lg, idioma y moneda bajan a una segunda fila (luz, sonido y animaciones solo desde sm) */}
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-2.5">
          <div className="flex min-w-0 flex-1 items-center gap-3 lg:flex-none">
            <span className="shrink-0 rounded-md bg-espuma p-1 sm:px-2"><span className="sm:hidden"><Isotipo size={36} /></span><span className="hidden sm:inline"><Logo /></span></span>
            <span className="min-w-0 text-[0.875rem] font-semibold leading-tight text-arena/80">{t('Panel del dueño · datos simulados')}</span>
          </div>
          {/* Idioma del panel y moneda en que se muestran todos los montos */}
          <div className="order-last flex w-full lg:order-none lg:ml-auto lg:w-auto">
            <SelectoresUtiles sinAjustesEnCelular />
          </div>
          <div className="flex shrink-0 items-center">
            <Link to="/" className="inline-flex min-h-11 items-center rounded-md px-2 text-[0.875rem] font-semibold text-arena/85 hover:text-arena sm:px-3">{t('Ver sitio')}</Link>
            <button type="button" onClick={salir} aria-label={t('Salir')} className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md px-2 text-[0.875rem] font-semibold text-arena/85 hover:bg-arena/10 hover:text-arena sm:px-3">
              <LogOut size={16} aria-hidden="true" /> <span className="hidden sm:inline">{t('Salir')}</span>
            </button>
          </div>
        </div>
      </header>
      <nav aria-label={t('Secciones del panel')} className="no-imprimir sticky top-0 z-30 bg-tinta text-arena">
        {/* En celular las cinco caben a la vez: ícono arriba y nombre corto abajo */}
        <ul className="mx-auto grid max-w-7xl grid-cols-5 md:flex md:gap-1 md:px-4">
          {VISTAS.map((v) => {
            const Icono = v.icono;
            const activa = v.id === vista;
            return (
              <li key={v.id} className="min-w-0">
                <button
                  type="button"
                  aria-current={activa ? 'page' : undefined}
                  onClick={() => setParams(v.id === 'resumen' ? {} : { vista: v.id })}
                  className={`flex h-14 w-full flex-col items-center justify-center gap-1 whitespace-nowrap border-b-[3px] text-[0.75rem] font-bold transition-colors md:h-11 md:flex-row md:gap-2 md:px-3 md:text-[0.9375rem] ${activa ? 'border-sol text-arena' : 'border-transparent text-arena/70 hover:text-arena'}`}
                >
                  <Icono size={17} aria-hidden="true" />
                  {'corto' in v ? <><span className="md:hidden">{t(v.corto)}</span><span className="hidden md:inline">{t(v.nombre)}</span></> : t(v.nombre)}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <main className="mx-auto max-w-7xl px-4 py-6 md:py-8">
        {vista === 'resumen' && <Resumen datos={datos} onCambio={recargar} />}
        {vista === 'agenda' && <Agenda hoy={datos.hoy} reservas={datos.reservas} />}
        {vista === 'arriendos' && <Arriendos hoy={datos.hoy} reservas={datos.reservas} unidades={datos.unidades} />}
        {vista === 'reservas' && <Reservas reservas={datos.reservas} onCambio={recargar} />}
        {vista === 'etiquetas' && <Etiquetas unidades={datos.unidades} />}
      </main>
    </div>
  );
}
