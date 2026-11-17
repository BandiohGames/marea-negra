import { useMemo, useState } from 'react';
import { useForzarDia } from '../lib/tema';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarCheck, Delete, LayoutGrid, LogOut, PackageCheck, ScanLine } from 'lucide-react';
import { datosPanel, type UnidadPanel } from '../lib/simulacion';
import { PIN_DEMO } from '../lib/mostrador';
import { useIdioma } from '../i18n/idioma';
import { Isotipo, Logo } from '../components/Logo';
import { SelectoresUtiles } from '../components/Layout';
import { Devolucion, Disponibles, Hoy, NuevoArriendo } from './mostrador/Vistas';

// Mostrador: la vista del trabajador en el local, pensada para celular o tablet.
// DEMOSTRACIÓN: el PIN vive en el navegador y los datos también; con backend se comparten con el dueño.
const CLAVE_SESION = 'quila-mostrador-sesion';
const VISTAS = [
  { id: 'hoy', nombre: 'Hoy', icono: CalendarCheck },
  { id: 'arrendar', nombre: 'Arrendar', icono: ScanLine },
  { id: 'devolver', nombre: 'Recibir', icono: PackageCheck },
  { id: 'disponibles', nombre: 'Disponibles', icono: LayoutGrid },
] as const;
type Vista = (typeof VISTAS)[number]['id'];

function leerSesion() {
  try {
    return window.sessionStorage.getItem(CLAVE_SESION) === '1';
  } catch {
    return false;
  }
}

function Pin({ onEntrar }: { onEntrar: () => void }) {
  const { t } = useIdioma();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  function tecla(d: string) {
    setError(false);
    const nuevo = (pin + d).slice(0, 4);
    setPin(nuevo);
    if (nuevo.length === 4) {
      if (nuevo === PIN_DEMO) {
        try {
          window.sessionStorage.setItem(CLAVE_SESION, '1');
        } catch {
          // sin almacenamiento: entra igual, solo por esta vez
        }
        onEntrar();
      } else {
        setError(true);
        setPin('');
      }
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-tinta px-4 py-10 text-arena">
      <div className="w-full max-w-xs text-center">
        <span className="inline-block rounded-full bg-espuma px-3 py-1.5"><Logo /></span>
        <h1 className="mt-6 font-display text-[1.5rem] font-extrabold">{t('Mostrador')}</h1>
        <p className="mt-1 text-arena/75">{t('Ingresa tu PIN de trabajador')}</p>
        <div className="mt-6 flex justify-center gap-3" aria-live="polite" aria-label={t('{n} de 4 dígitos').replace('{n}', String(pin.length))}>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`h-4 w-4 rounded-full border-2 border-arena ${i < pin.length ? 'bg-sol' : ''}`} />
          ))}
        </div>
        <p className="mt-3 min-h-6 font-semibold text-[#ff9b8f]" role="alert">{error ? t('PIN incorrecto') : ''}</p>
        <div className="mt-2 grid grid-cols-3 gap-3">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button key={d} type="button" onClick={() => tecla(d)} className="h-16 rounded-2xl bg-arena/10 font-display text-[1.5rem] font-extrabold hover:bg-arena/20">{d}</button>
          ))}
          <span />
          <button type="button" onClick={() => tecla('0')} className="h-16 rounded-2xl bg-arena/10 font-display text-[1.5rem] font-extrabold hover:bg-arena/20">0</button>
          <button type="button" onClick={() => setPin(pin.slice(0, -1))} aria-label={t('Borrar')} className="flex h-16 items-center justify-center rounded-2xl hover:bg-arena/10"><Delete aria-hidden="true" /></button>
        </div>
        <p className="mt-8 rounded-xl bg-arena/10 px-3 py-2 text-[0.875rem] text-arena/80">{t('PIN de demostración:')} <span className="font-mono font-bold text-arena">{PIN_DEMO}</span></p>
        <Link to="/" className="mt-4 inline-block text-[0.875rem] font-semibold text-arena/75 underline underline-offset-4">{t('Volver al sitio')}</Link>
      </div>
    </div>
  );
}

export default function MostradorPage() {
  useForzarDia();
  const { t } = useIdioma();
  const [dentro, setDentro] = useState(leerSesion);
  const [params, setParams] = useSearchParams();
  const [version, setVersion] = useState(0);
  const [elegida, setElegida] = useState<UnidadPanel | null>(null);
  const vista = (VISTAS.some((v) => v.id === params.get('vista')) ? params.get('vista') : 'hoy') as Vista;
  const datos = useMemo(() => (version >= 0 ? datosPanel() : datosPanel()), [version]);

  if (!dentro) return <Pin onEntrar={() => setDentro(true)} />;

  const ir = (v: Vista) => setParams(v === 'hoy' ? {} : { vista: v });
  const cambio = () => setVersion((n) => n + 1);
  function salir() {
    try {
      window.sessionStorage.removeItem(CLAVE_SESION);
    } catch {
      // nada
    }
    setDentro(false);
  }

  return (
    <div className="min-h-dvh bg-arena pb-24 text-tinta md:pb-8">
      <header className="sticky top-0 z-30 bg-tinta text-arena">
        {/* En el celular idioma y moneda bajan a una segunda fila (luz, sonido y animaciones solo desde sm) */}
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-2 gap-y-1 px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="shrink-0 rounded-full bg-espuma p-1 sm:px-2"><span className="sm:hidden"><Isotipo size={36} /></span><span className="hidden sm:inline"><Logo /></span></span>
            <span className="truncate text-[0.875rem] font-semibold text-arena/80">{t('Mostrador · datos simulados')}</span>
          </div>
          <button type="button" onClick={salir} aria-label={t('Salir')} className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-3 text-[0.875rem] font-semibold text-arena/85 hover:bg-arena/10 hover:text-arena sm:order-last">
            <LogOut size={16} aria-hidden="true" /> <span className="hidden sm:inline">{t('Salir')}</span>
          </button>
          <div className="order-last flex w-full sm:order-none sm:ml-auto sm:w-auto">
            <SelectoresUtiles sinAjustesEnCelular />
          </div>
        </div>
      </header>

      {/* Pestañas: arriba en pantallas grandes, abajo (al alcance del pulgar) en el celular */}
      <nav aria-label={t('Secciones del mostrador')} className="fixed inset-x-0 bottom-0 z-30 border-t border-linea bg-espuma pb-[env(safe-area-inset-bottom)] md:static md:border-0 md:bg-transparent md:pb-0">
        <ul className="mx-auto grid max-w-6xl grid-cols-4 md:flex md:gap-2 md:px-4 md:pt-5">
          {VISTAS.map((v) => {
            const Icono = v.icono;
            const activa = v.id === vista;
            return (
              <li key={v.id}>
                <button
                  type="button"
                  aria-current={activa ? 'page' : undefined}
                  onClick={() => { setElegida(null); ir(v.id); }}
                  className={`flex min-h-16 w-full flex-col items-center justify-center gap-1 text-[0.8125rem] font-bold md:min-h-11 md:flex-row md:gap-2 md:rounded-full md:px-5 md:text-[0.9375rem] ${activa ? 'text-copihue md:bg-tinta md:text-arena' : 'text-roca md:bg-espuma md:text-tinta'}`}
                >
                  <Icono size={22} aria-hidden="true" /> {t(v.nombre)}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <main className="mx-auto max-w-6xl px-4 py-5">
        {vista === 'hoy' && <Hoy datos={datos} onCambio={cambio} />}
        {vista === 'arrendar' && <NuevoArriendo key={elegida?.clave ?? 'nuevo'} datos={datos} inicial={elegida} onCambio={cambio} onListo={() => { setElegida(null); ir('hoy'); }} />}
        {vista === 'devolver' && <Devolucion datos={datos} onCambio={cambio} />}
        {vista === 'disponibles' && <Disponibles datos={datos} onElegir={(u) => { setElegida(u); ir('arrendar'); }} />}
      </main>
    </div>
  );
}
