import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Logo } from './Logo';
import { CONDICIONES, NEGOCIO } from '../data';
import { useIdioma, type Idioma } from '../i18n/idioma';

const NAV = [
  { to: '/tablas', label: 'Arriendo de tablas' },
  { to: '/escuela', label: 'Escuela de surf' },
  { to: '/nosotros', label: 'El club' },
  { to: '/preguntas-frecuentes', label: 'Preguntas' },
  { to: '/contacto', label: 'Contacto' },
];

function ScrollAlCambiarRuta() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

function SelectorIdioma({ className = '' }: { className?: string }) {
  const { idioma, cambiar } = useIdioma();
  const opciones: { valor: Idioma; etiqueta: string; nombre: string }[] = [
    { valor: 'es', etiqueta: 'ES', nombre: 'Español' },
    { valor: 'pt', etiqueta: 'PT', nombre: 'Português' },
  ];
  return (
    <div role="group" aria-label="Idioma" className={`inline-flex border border-tinta ${className}`}>
      {opciones.map((o) => (
        <button
          key={o.valor}
          type="button"
          lang={o.valor === 'pt' ? 'pt-BR' : 'es-CL'}
          aria-pressed={idioma === o.valor}
          aria-label={o.nombre}
          onClick={() => cambiar(o.valor)}
          className={`min-h-10 min-w-12 px-3 font-sans text-[0.8125rem] font-bold tracking-[0.04em] transition-colors ${idioma === o.valor ? 'bg-tinta text-arena' : 'text-tinta hover:bg-arena-profunda'}`}
        >
          {o.etiqueta}
        </button>
      ))}
    </div>
  );
}

function BarraCondiciones() {
  const { t } = useIdioma();
  return (
    <div className="bg-tinta text-arena">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-6 gap-y-1 px-4 py-2 text-[0.8125rem] font-semibold">
        <span>Pichilemu</span>
        <span>{t('Agua')} {CONDICIONES.agua}</span>
        <span className="hidden sm:inline">{t('Traje')} {CONDICIONES.traje}</span>
        <span className="hidden md:inline">Swell {CONDICIONES.swell}</span>
        <span>{t('Abierto')} {CONDICIONES.horario}</span>
        <span className="sr-only">{t('Datos de ejemplo')}</span>
      </div>
    </div>
  );
}

function Cabecera() {
  const [abierto, setAbierto] = useState(false);
  const { pathname } = useLocation();
  const { t } = useIdioma();

  useEffect(() => setAbierto(false), [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-linea bg-arena">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link to="/" aria-label={t('Quila Surf Club, inicio')} className="shrink-0">
          <Logo variante="compacto" />
        </Link>

        <nav aria-label={t('Principal')} className="hidden items-center gap-5 xl:flex">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                `whitespace-nowrap text-[0.9375rem] font-medium transition-colors hover:text-cochayuyo ${isActive ? 'text-cochayuyo underline underline-offset-8' : 'text-tinta'}`
              }
            >
              {t(n.label)}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 xl:flex">
          <SelectorIdioma />
          <Link
            to="/consultar"
            className="whitespace-nowrap border border-tinta px-4 py-2.5 text-[0.875rem] font-semibold text-tinta hover:bg-arena-profunda"
          >
            {t('Consultar reserva')}
          </Link>
          <Link
            to="/reservar"
            className="whitespace-nowrap bg-copihue px-4 py-2.5 text-[0.875rem] font-semibold text-espuma hover:bg-copihue-oscuro"
          >
            {t('Reservar ahora')}
          </Link>
        </div>

        <div className="flex items-center gap-2 xl:hidden">
          <SelectorIdioma />
          <button
            type="button"
            className="inline-flex h-12 w-12 items-center justify-center text-tinta"
            aria-expanded={abierto}
            aria-controls="menu-movil"
            aria-label={abierto ? t('Cerrar menú') : t('Abrir menú')}
            onClick={() => setAbierto((v) => !v)}
          >
            {abierto ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {abierto && (
        <div id="menu-movil" className="border-t border-linea bg-arena xl:hidden">
          <nav aria-label={t('Móvil')} className="mx-auto flex max-w-6xl flex-col px-4 py-2">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} className="flex min-h-12 items-center border-b border-linea text-lg font-medium text-tinta">
                {t(n.label)}
              </Link>
            ))}
            <Link to="/consultar" className="flex min-h-12 items-center border-b border-linea text-lg font-medium text-tinta">
              {t('Consultar reserva')}
            </Link>
            <Link to="/reservar" className="my-4 flex min-h-12 items-center justify-center bg-copihue text-base font-semibold text-espuma">
              {t('Reservar ahora')}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

function PieDePagina() {
  const { t } = useIdioma();
  return (
    <footer className="mt-24 border-t border-linea bg-arena-profunda">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-4">
        <div className="md:col-span-1">
          <Logo />
          <p className="mt-5 max-w-xs text-[0.9375rem] leading-relaxed text-roca">
            {t('Tablas bien mantenidas y clases para aprender a leer el mar frío de Pichilemu.')}
          </p>
        </div>

        <nav aria-label={t('Pie de página')} className="grid grid-cols-2 gap-8 md:col-span-2">
          <div>
            <p className="mb-3 text-[0.8125rem] font-semibold uppercase tracking-[0.04em] text-roca">{t('Servicios')}</p>
            <ul className="space-y-2 text-[0.9375rem]">
              <li><Link className="hover:text-cochayuyo" to="/tablas">{t('Arriendo de tablas')}</Link></li>
              <li><Link className="hover:text-cochayuyo" to="/escuela">{t('Escuela de surf')}</Link></li>
              <li><Link className="hover:text-cochayuyo" to="/reservar">{t('Reservar')}</Link></li>
            </ul>
          </div>
          <div>
            <p className="mb-3 text-[0.8125rem] font-semibold uppercase tracking-[0.04em] text-roca">{t('Club')}</p>
            <ul className="space-y-2 text-[0.9375rem]">
              <li><Link className="hover:text-cochayuyo" to="/nosotros">{t('Nosotros')}</Link></li>
              <li><Link className="hover:text-cochayuyo" to="/preguntas-frecuentes">{t('Preguntas frecuentes')}</Link></li>
              <li><Link className="hover:text-cochayuyo" to="/contacto">{t('Contacto')}</Link></li>
              <li><Link className="hover:text-cochayuyo" to="/privacidad">{t('Privacidad')}</Link></li>
              <li><Link className="hover:text-cochayuyo" to="/terminos">{t('Términos y condiciones')}</Link></li>
            </ul>
          </div>
        </nav>

        <div className="text-[0.9375rem] text-roca">
          <p className="mb-3 text-[0.8125rem] font-semibold uppercase tracking-[0.04em]">{t('Contacto')}</p>
          <p>{t(NEGOCIO.direccion)}</p>
          <p className="mt-2">{t(NEGOCIO.telefono)}</p>
          <p className="mt-1">{t(NEGOCIO.email)}</p>
        </div>
      </div>
      <div className="border-t border-linea">
        <p className="mx-auto max-w-6xl px-4 py-5 text-[0.8125rem] text-roca">
          © {new Date().getFullYear()} {NEGOCIO.nombre}. {t('Demostración: precios, datos y opiniones son ilustrativos.')}
        </p>
      </div>
    </footer>
  );
}

export default function Layout() {
  const { t } = useIdioma();
  return (
    <div className="flex min-h-dvh flex-col bg-arena text-tinta">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-tinta focus:px-4 focus:py-2 focus:text-arena"
      >
        {t('Saltar al contenido')}
      </a>
      <ScrollAlCambiarRuta />
      <BarraCondiciones />
      <Cabecera />
      <main id="contenido" className="flex-1">
        <Outlet />
      </main>
      <PieDePagina />
    </div>
  );
}
