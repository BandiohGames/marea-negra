import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Logo } from './Logo';
import { CONDICIONES, NEGOCIO } from '../data';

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

function BarraCondiciones() {
  return (
    <div className="bg-basalto text-arena">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-6 gap-y-1 px-4 py-2 font-mono text-[0.75rem] uppercase tracking-[0.04em]">
        <span>Pichilemu</span>
        <span>Agua {CONDICIONES.agua}</span>
        <span className="hidden sm:inline">Traje {CONDICIONES.traje}</span>
        <span className="hidden md:inline">Swell {CONDICIONES.swell}</span>
        <span>Abierto {CONDICIONES.horario}</span>
        <span className="sr-only">Datos de ejemplo</span>
      </div>
    </div>
  );
}

function Cabecera() {
  const [abierto, setAbierto] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setAbierto(false), [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-linea bg-arena">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link to="/" aria-label="Marea Negra, inicio" className="shrink-0">
          <Logo variante="compacto" />
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-5 xl:flex">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                `whitespace-nowrap text-[0.9375rem] font-medium transition-colors hover:text-kelp ${isActive ? 'text-kelp underline underline-offset-8' : 'text-basalto'}`
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 xl:flex">
          <Link
            to="/consultar"
            className="whitespace-nowrap rounded-none border border-basalto px-4 py-2.5 text-[0.875rem] font-semibold tracking-[0.06em] text-basalto hover:bg-piedra"
          >
            Consultar reserva
          </Link>
          <Link
            to="/reservar"
            className="whitespace-nowrap rounded-none bg-basalto px-4 py-2.5 text-[0.875rem] font-semibold tracking-[0.06em] text-arena hover:bg-kelp"
          >
            Reservar ahora
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex h-12 w-12 items-center justify-center text-basalto xl:hidden"
          aria-expanded={abierto}
          aria-controls="menu-movil"
          aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setAbierto((v) => !v)}
        >
          {abierto ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {abierto && (
        <div id="menu-movil" className="border-t border-linea bg-arena xl:hidden">
          <nav aria-label="Móvil" className="mx-auto flex max-w-6xl flex-col px-4 py-2">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} className="flex min-h-12 items-center border-b border-linea text-lg font-medium text-basalto">
                {n.label}
              </Link>
            ))}
            <Link to="/consultar" className="flex min-h-12 items-center border-b border-linea text-lg font-medium text-basalto">
              Consultar reserva
            </Link>
            <Link to="/reservar" className="my-4 flex min-h-12 items-center justify-center bg-basalto text-base font-semibold text-arena">
              Reservar ahora
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

function PieDePagina() {
  return (
    <footer className="mt-24 border-t border-linea bg-piedra">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-4">
        <div className="md:col-span-1">
          <Logo />
          <p className="mt-5 max-w-xs text-[0.9375rem] leading-relaxed text-roca">
            Tablas bien mantenidas y clases para aprender a leer el mar frío de Pichilemu.
          </p>
        </div>

        <nav aria-label="Pie de página" className="grid grid-cols-2 gap-8 md:col-span-2">
          <div>
            <p className="mb-3 font-mono text-[0.75rem] uppercase tracking-[0.04em] text-roca">Servicios</p>
            <ul className="space-y-2 text-[0.9375rem]">
              <li><Link className="hover:text-kelp" to="/tablas">Arriendo de tablas</Link></li>
              <li><Link className="hover:text-kelp" to="/escuela">Escuela de surf</Link></li>
              <li><Link className="hover:text-kelp" to="/reservar">Reservar</Link></li>
            </ul>
          </div>
          <div>
            <p className="mb-3 font-mono text-[0.75rem] uppercase tracking-[0.04em] text-roca">Club</p>
            <ul className="space-y-2 text-[0.9375rem]">
              <li><Link className="hover:text-kelp" to="/nosotros">Nosotros</Link></li>
              <li><Link className="hover:text-kelp" to="/preguntas-frecuentes">Preguntas frecuentes</Link></li>
              <li><Link className="hover:text-kelp" to="/contacto">Contacto</Link></li>
              <li><Link className="hover:text-kelp" to="/privacidad">Privacidad</Link></li>
              <li><Link className="hover:text-kelp" to="/terminos">Términos y condiciones</Link></li>
            </ul>
          </div>
        </nav>

        <div className="text-[0.9375rem] text-roca">
          <p className="mb-3 font-mono text-[0.75rem] uppercase tracking-[0.04em]">Contacto</p>
          <p>{NEGOCIO.direccion}</p>
          <p className="mt-2">{NEGOCIO.telefono}</p>
          <p className="mt-1">{NEGOCIO.email}</p>
        </div>
      </div>
      <div className="border-t border-linea">
        <p className="mx-auto max-w-6xl px-4 py-5 text-[0.8125rem] text-roca">
          © {new Date().getFullYear()} {NEGOCIO.nombre}. Demostración: precios, datos y opiniones son ilustrativos.
        </p>
      </div>
    </footer>
  );
}

export default function Layout() {
  return (
    <div className="flex min-h-dvh flex-col bg-arena text-basalto">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-basalto focus:px-4 focus:py-2 focus:text-arena"
      >
        Saltar al contenido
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
