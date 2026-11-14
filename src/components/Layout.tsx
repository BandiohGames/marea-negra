import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useOutlet } from 'react-router-dom';
import { MessageCircle, Menu, ShoppingBag, X } from 'lucide-react';
import { enlaceWhatsApp } from '../lib/whatsapp';
import { Logo } from './Logo';
import { CONDICIONES, NEGOCIO } from '../data';
import { useIdioma, type Idioma, type Moneda } from '../i18n/idioma';
import { useCarrito } from '../lib/carrito';

const NAV = [
  { to: '/tablas', label: 'Arriendo de tablas' },
  { to: '/escuela', label: 'Escuela de surf' },
  { to: '/nosotros', label: 'El club' },
  { to: '/preguntas-frecuentes', label: 'Preguntas' },
  { to: '/contacto', label: 'Contacto' },
];

const subirArriba = () => window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
const sinMovimiento = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const ENTRA_MS = 460; // la ola sube y cubre (animación de 440 ms)
const SALE_MS = 700; // la ola sigue de largo y deja ver la página nueva

/** Borde de ola para la transición (dos crestas por ancho, se desliza en horizontal). */
function BordeOla({ abajo = false, color }: { abajo?: boolean; color: string }) {
  const d = abajo
    ? 'M0 0 H2400 V40 C2250 75 2100 10 1800 40 C1500 75 1350 10 1200 40 C1050 75 900 10 600 40 C300 75 150 10 0 40 Z'
    : 'M0 80 V40 C150 5 300 70 600 40 C900 5 1050 70 1200 40 C1350 5 1500 70 1800 40 C2100 5 2250 70 2400 40 V80 Z';
  return (
    <svg className={abajo ? 'borde-abajo' : 'borde-arriba'} viewBox="0 0 2400 80" preserveAspectRatio="none" aria-hidden="true">
      <path d={d} fill={color} />
    </svg>
  );
}

/**
 * Cambio de página con una ola: al hacer clic, una ola sube y cubre la pantalla; justo cuando
 * cubre, se cambia el contenido (y se vuelve arriba), y la ola sigue de largo dejando ver la
 * página nueva. Mientras sube se sigue viendo la página anterior, así nada aparece de golpe.
 * Los cambios dentro de la misma página (filtros en la dirección) no la disparan.
 */
function TransicionOla() {
  const { pathname } = useLocation();
  const outlet = useOutlet();
  const [rutaMostrada, setRutaMostrada] = useState(pathname);
  const [fase, setFase] = useState<'quieta' | 'entra' | 'sale'>('quieta');
  // Último contenido vivo de la página que se está mostrando: es lo que se ve mientras sube la ola.
  const ultimo = useRef(outlet);
  if (pathname === rutaMostrada) ultimo.current = outlet;

  useEffect(() => {
    if (pathname === rutaMostrada) return;
    if (sinMovimiento()) {
      setRutaMostrada(pathname);
      subirArriba();
      return;
    }
    setFase('entra');
    const cubre = window.setTimeout(() => {
      setRutaMostrada(pathname);
      subirArriba();
      setFase('sale');
    }, ENTRA_MS);
    const termina = window.setTimeout(() => setFase('quieta'), ENTRA_MS + SALE_MS);
    return () => {
      window.clearTimeout(cubre);
      window.clearTimeout(termina);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Si la ruta mostrada es la actual se usa el contenido vivo; si no, el último de la página anterior.
  const contenido = pathname === rutaMostrada ? outlet : ultimo.current;

  return (
    <>
      {contenido}
      {fase !== 'quieta' && (
        <div className={`paso-ola no-imprimir ${fase === 'entra' ? 'paso-ola--entra' : 'paso-ola--sale'}`} aria-hidden="true">
          {/* Espuma detrás (asoma como cresta al subir y queda como estela al irse) y mar delante */}
          <div className="paso-ola__capa paso-ola__capa--atras">
            <BordeOla color="#F7F9F7" />
            <div className="paso-ola__cuerpo" style={{ background: '#F7F9F7' }} />
            <BordeOla abajo color="#F7F9F7" />
          </div>
          <div className="paso-ola__capa paso-ola__capa--delante">
            <BordeOla color="#2F6F7E" />
            <div className="paso-ola__cuerpo" style={{ background: '#2F6F7E' }} />
            <BordeOla abajo color="#2F6F7E" />
          </div>
        </div>
      )}
    </>
  );
}

/**
 * Apariciones al bajar: los elementos con data-revelar suben unos píxeles y se asientan
 * cuando entran en pantalla. Observa también los que aparecen después (filtros, cambios de página).
 */
function Revelador() {
  useEffect(() => {
    if (sinMovimiento() || !('IntersectionObserver' in window)) return;
    const raiz = document.documentElement;
    raiz.classList.add('revelar-on');
    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) {
            e.target.classList.add('visto');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    const observar = (base: ParentNode) =>
      base.querySelectorAll('[data-revelar]:not(.visto)').forEach((el) => io.observe(el));
    observar(document);
    const mo = new MutationObserver(() => observar(document));
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      raiz.classList.remove('revelar-on');
    };
  }, []);
  return null;
}

// Selectores de idioma y moneda: van en la barra superior, fuera del camino principal.
function SelectoresUtiles({ claro = false }: { claro?: boolean }) {
  const { idioma, cambiar, moneda, cambiarMoneda, t } = useIdioma();
  const idiomas: { valor: Idioma; etiqueta: string; nombre: string }[] = [
    { valor: 'es', etiqueta: 'ES', nombre: 'Español' },
    { valor: 'pt', etiqueta: 'PT', nombre: 'Português' },
    { valor: 'en', etiqueta: 'EN', nombre: 'English' },
  ];
  const monedas: Moneda[] = ['BRL', 'USD', 'CLP'];
  return (
    <div className="flex items-center gap-4">
      <div role="group" aria-label={t('Idioma')} className="flex">
        {idiomas.map((o) => (
          <button
            key={o.valor}
            type="button"
            lang={o.valor === 'pt' ? 'pt-BR' : o.valor === 'en' ? 'en' : 'es-CL'}
            aria-pressed={idioma === o.valor}
            aria-label={o.nombre}
            onClick={() => cambiar(o.valor)}
            className={`min-h-11 min-w-11 rounded-full px-2 text-[0.8125rem] font-bold ${claro ? (idioma === o.valor ? 'bg-tinta text-arena' : 'text-tinta hover:bg-arena-profunda') : idioma === o.valor ? 'text-sol' : 'text-arena/75 hover:text-arena'}`}
          >
            {o.etiqueta}
          </button>
        ))}
      </div>
      <label className="flex items-center gap-2 text-[0.8125rem] font-semibold">
        <span className="sr-only">{t('Moneda')}</span>
        <select
          value={moneda}
          onChange={(e) => cambiarMoneda(e.target.value as Moneda)}
          className={`min-h-11 rounded-full bg-transparent bg-none px-3 text-[0.8125rem] font-bold ${claro ? 'border border-tinta text-tinta' : 'text-arena'}`}
          aria-label={t('Moneda')}
        >
          {monedas.map((m) => <option key={m} value={m} className="text-tinta">{m}</option>)}
        </select>
      </label>
    </div>
  );
}

function BarraCondiciones() {
  const { t } = useIdioma();
  return (
    <div className="hidden bg-tinta text-arena md:block">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-1 text-[0.8125rem] font-semibold">
        <div className="flex flex-wrap gap-x-5 gap-y-1">
          <span>{t(NEGOCIO.ciudad)}</span>
          <span>{t('Agua')} {CONDICIONES.agua}</span>
          <span className="hidden lg:inline">{t('Lycra')} {t(CONDICIONES.traje)}</span>
          <span className="hidden lg:inline">Swell {CONDICIONES.swell}</span>
          <span>{t('Abierto')} {CONDICIONES.horario}</span>
          <span className="sr-only">{t('Datos de ejemplo')}</span>
        </div>
        <SelectoresUtiles />
      </div>
    </div>
  );
}

function IconoCarrito() {
  const { t } = useIdioma();
  const items = useCarrito();
  return (
    <Link to="/carrito" aria-label={`${t('Carrito')}: ${items.length}`} className="relative inline-flex h-12 w-12 items-center justify-center rounded-full text-tinta hover:bg-arena-profunda">
      <ShoppingBag size={22} aria-hidden="true" />
      {items.length > 0 && (
        <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-copihue px-1 text-[0.6875rem] font-bold text-espuma" aria-hidden="true">
          {items.length}
        </span>
      )}
    </Link>
  );
}

function Cabecera() {
  const [abierto, setAbierto] = useState(false);
  const { pathname } = useLocation();
  const { t } = useIdioma();

  useEffect(() => setAbierto(false), [pathname]);

  // Menú móvil: se cierra con Escape y la página no se desplaza detrás.
  useEffect(() => {
    if (!abierto) return;
    const alTeclear = (e: KeyboardEvent) => e.key === 'Escape' && setAbierto(false);
    document.addEventListener('keydown', alTeclear);
    const previo = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', alTeclear);
      document.body.style.overflow = previo;
    };
  }, [abierto]);

  return (
    <header className="sticky top-0 z-40 border-b border-linea bg-arena">
      <BarraCondiciones />
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 md:py-3">
        <Link to="/" aria-label={t('Quila Surf Club, inicio')} className="shrink-0">
          <Logo variante="compacto" />
        </Link>

        <nav aria-label={t('Principal')} className="hidden items-center gap-1 xl:flex">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-full px-3 py-2 text-[0.9375rem] font-semibold transition-colors ${isActive ? 'bg-tinta text-arena' : 'text-tinta hover:bg-arena-profunda'}`
              }
            >
              {t(n.label)}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 xl:flex">
          <Link to="/consultar" className="whitespace-nowrap rounded-full px-3 py-2.5 text-[0.875rem] font-bold text-tinta underline decoration-2 underline-offset-4 hover:decoration-copihue">
            {t('Consultar reserva')}
          </Link>
          <Link to="/reservar" className="whitespace-nowrap rounded-full bg-copihue px-5 py-2.5 text-[0.875rem] font-bold text-espuma hover:bg-copihue-oscuro">
            {t('Reservar ahora')}
          </Link>
          <IconoCarrito />
        </div>

        <div className="flex items-center gap-1 xl:hidden">
          <IconoCarrito />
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
        <div id="menu-movil" className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-linea bg-arena xl:hidden">
          <nav aria-label={t('Móvil')} className="mx-auto flex max-w-6xl flex-col px-4 py-2">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} className="flex min-h-14 items-center border-b border-linea font-display text-lg font-bold text-tinta">
                {t(n.label)}
              </Link>
            ))}
            <Link to="/consultar" className="flex min-h-14 items-center border-b border-linea font-display text-lg font-bold text-tinta">
              {t('Consultar reserva')}
            </Link>
            <Link to="/reservar" className="my-4 flex min-h-12 items-center justify-center rounded-full bg-copihue text-base font-bold text-espuma">
              {t('Reservar ahora')}
            </Link>
            <div className="pb-4">
              <SelectoresUtiles claro />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

function PieDePagina() {
  const { t } = useIdioma();
  const enlace = 'inline-flex min-h-9 items-center text-arena/85 hover:text-sol';
  return (
    <footer className="bg-tinta text-arena">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-4">
        <div>
          <span className="inline-flex rounded-full bg-arena py-1.5 pl-1.5 pr-4"><Logo variante="compacto" /></span>
          <p className="mt-5 max-w-xs text-[0.9375rem] leading-relaxed text-arena/80">
            {t('Tablas bien mantenidas y clases para aprender a leer el mar de la playa de ejemplo.')}
          </p>
        </div>

        <nav aria-label={t('Pie de página')} className="grid grid-cols-2 gap-8 md:col-span-2">
          <div>
            <p className="ancho-condensado mb-2 text-[0.9375rem] font-bold text-sol">{t('Servicios')}</p>
            <ul className="text-[0.9375rem]">
              <li><Link className={enlace} to="/tablas">{t('Arriendo de tablas')}</Link></li>
              <li><Link className={enlace} to="/escuela">{t('Escuela de surf')}</Link></li>
              <li><Link className={enlace} to="/reservar">{t('Reservar')}</Link></li>
              <li><Link className={enlace} to="/consultar">{t('Consultar reserva')}</Link></li>
              <li><Link className={enlace} to="/carrito">{t('Carrito')}</Link></li>
            </ul>
          </div>
          <div>
            <p className="ancho-condensado mb-2 text-[0.9375rem] font-bold text-sol">{t('Club')}</p>
            <ul className="text-[0.9375rem]">
              <li><Link className={enlace} to="/nosotros">{t('Nosotros')}</Link></li>
              <li><Link className={enlace} to="/preguntas-frecuentes">{t('Preguntas frecuentes')}</Link></li>
              <li><Link className={enlace} to="/contacto">{t('Contacto')}</Link></li>
              <li><Link className={enlace} to="/privacidad">{t('Privacidad')}</Link></li>
              <li><Link className={enlace} to="/terminos">{t('Términos y condiciones')}</Link></li>
              <li><Link className={enlace} to="/creditos">{t('Créditos de fotos')}</Link></li>
            </ul>
          </div>
        </nav>

        <div className="text-[0.9375rem] text-arena/85">
          <p className="ancho-condensado mb-2 text-[0.9375rem] font-bold text-sol">{t('Contacto')}</p>
          <p>{t(NEGOCIO.direccion)}</p>
          <p className="mt-2">{t(NEGOCIO.telefono)}</p>
          <p className="mt-1 break-words">{t(NEGOCIO.email)}</p>
          <a data-whatsapp href={enlaceWhatsApp(t('Hola, tengo una consulta.'))} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-whatsapp px-4 font-bold text-white hover:brightness-110">
            <MessageCircle size={18} aria-hidden="true" /> WhatsApp
          </a>
        </div>
      </div>
      <div className="border-t border-arena/15">
        <p className="mx-auto max-w-6xl px-4 py-5 text-[0.8125rem] text-arena/70">
          © {new Date().getFullYear()} {NEGOCIO.nombre}. {t('Demostración: precios, datos y opiniones son ilustrativos.')}
        </p>
      </div>
    </footer>
  );
}

// Botón flotante de WhatsApp. En la ficha, el carrito y la reserva hay enlaces propios,
// así que ahí se oculta para no tapar la calculadora, la barra inferior ni los botones.
// También se esconde mientras haya otro botón de WhatsApp a la vista (los marcados con
// data-whatsapp: el del pie y el del cierre de la portada), para no mostrar dos iguales.
function WhatsAppFlotante() {
  const { t } = useIdioma();
  const { pathname } = useLocation();
  const [otroVisible, setOtroVisible] = useState(false);
  useEffect(() => {
    const visibles = new Set<Element>();
    const obs = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) visibles.add(e.target);
        else visibles.delete(e.target);
      }
      setOtroVisible(visibles.size > 0);
    });
    const observar = () => {
      // Empieza de cero: los botones de la página anterior ya no están en pantalla.
      obs.disconnect();
      visibles.clear();
      setOtroVisible(false);
      document.querySelectorAll('[data-whatsapp]').forEach((el) => obs.observe(el));
    };
    observar();
    // Con la transición de ola, la página nueva aparece un poco después del cambio de ruta.
    const despues = window.setTimeout(observar, ENTRA_MS + 50);
    return () => {
      window.clearTimeout(despues);
      obs.disconnect();
    };
  }, [pathname]);
  const conBarra = pathname.startsWith('/tablas/') || pathname.startsWith('/carrito') || pathname.startsWith('/reservar');
  if (conBarra) return null;
  return (
    <a
      href={enlaceWhatsApp(t('Hola, tengo una consulta.'))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('Escribir por WhatsApp')}
      aria-hidden={otroVisible}
      tabIndex={otroVisible ? -1 : 0}
      className={`no-imprimir fixed bottom-4 right-4 z-30 inline-flex h-14 items-center gap-2 rounded-full bg-whatsapp px-4 font-bold text-white shadow-[0_6px_20px_rgba(15,42,48,0.35)] transition duration-200 hover:brightness-110 md:bottom-6 md:right-6 ${otroVisible ? 'pointer-events-none translate-y-4 opacity-0' : 'opacity-100'}`}
    >
      <MessageCircle size={24} aria-hidden="true" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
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
      <Revelador />
      <Cabecera />
      <main id="contenido" className="flex-1">
        <TransicionOla />
      </main>
      <PieDePagina />
      <WhatsAppFlotante />
    </div>
  );
}
