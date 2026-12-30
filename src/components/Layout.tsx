import { Suspense, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { useUnidades } from '../lib/estatura';
import { cardinal, usePronostico } from '../lib/pronostico';
import { Link, NavLink, UNSAFE_LocationContext, useLocation, useNavigationType, useOutlet } from 'react-router-dom';
import { CircleUserRound, Menu, Moon, ShoppingBag, Sparkles, Sun, Sunset, Volume1, Volume2, VolumeX, X } from 'lucide-react';
import { LUZ, MUESTRA, TEMAS, useTema, type Tema } from '../lib/tema';
import { sonarPasoOla, useSonido, useVolumen } from '../lib/sonido';
import { useTituloPagina } from '../lib/tituloPagina';
import { useDeslizables } from '../lib/deslizables';
import { enlaceWhatsApp } from '../lib/whatsapp';
import { CONDICIONES, NEGOCIO } from '../data';
import { useAbiertoAhora } from '../lib/horario';
import { Isotipo, Logo } from './Logo';
import { animacionesActivas, useAnimaciones } from '../lib/animaciones';
import { useIdioma, type Idioma, type Moneda } from '../i18n/idioma';
import { useCarrito } from '../lib/carrito';
import { useCuenta } from '../lib/cuentas';
import { IconoWhatsApp } from './IconoWhatsApp';
import { SimboloOla } from './SimboloOla';

const NAV = [
  { to: '/tablas', label: 'Arriendo de tablas' },
  { to: '/escuela', label: 'Escuela de surf' },
  { to: '/club', label: 'Membresía' },
  { to: '/nosotros', label: 'El club' },
];
// En escritorio el menú queda corto; Preguntas y Contacto siguen en el menú del celular y en el pie.
const NAV_MOVIL = [...NAV, { to: '/preguntas-frecuentes', label: 'Preguntas' }, { to: '/contacto', label: 'Contacto' }];

const subirArriba = () => window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
/** Con un ancla en la dirección (/#titulo-pizarra) baja hasta ella cuando ya está dibujada; si no, arriba. */
const irAlInicioOAncla = (hash: string, suave = false) => {
  if (!hash) return subirArriba();
  const ir = () => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ block: 'start', behavior: suave ? 'smooth' : ('instant' as ScrollBehavior) });
  requestAnimationFrame(() => requestAnimationFrame(ir));
};
// Sin movimiento: el sistema lo pide o la persona pausó las animaciones (botón de la barra)
const sinMovimiento = () => typeof window !== 'undefined' && (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !animacionesActivas());

// La ola sube y cubre (animación CSS de 440 ms; se espera su fin real, con este tope por si el
// navegador no avisa), espera tapando hasta que la página nueva está dibujada (con tope) y sigue de largo.
const ENTRA_TOPE_MS = 700;
const CUBIERTA_TOPE_MS = 1600;
const SALE_MS = 640;

/** Avisa cuando su Suspense terminó de cargar y React dibujó la página (va dentro del mismo límite). */
function AvisoListo({ ruta, alListo }: { ruta: string; alListo: (ruta: string) => void }) {
  useEffect(() => { alListo(ruta); }, [ruta, alListo]);
  return null;
}
/** Espera a que las imágenes que ya se ven en pantalla estén decodificadas (con tope). */
function imagenesVisibles(tope: number) {
  const alto = window.innerHeight;
  const imgs = Array.from(document.querySelectorAll<HTMLImageElement>('main img')).filter((im) => {
    const r = im.getBoundingClientRect();
    return r.bottom > 0 && r.top < alto && r.width > 0 && im.loading !== 'lazy';
  });
  const todas = Promise.all(imgs.map((im) => (im.complete ? Promise.resolve() : im.decode().catch(() => undefined))));
  return Promise.race([todas, new Promise((ok) => window.setTimeout(ok, tope))]);
}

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
  const ubicacion = useLocation();
  const { pathname } = ubicacion;
  const tipoNavegacion = useNavigationType();
  const outlet = useOutlet();
  const [rutaMostrada, setRutaMostrada] = useState(pathname);
  const [fase, setFase] = useState<'quieta' | 'entra' | 'cubierta' | 'sale'>('quieta');
  const contextoVivo = useContext(UNSAFE_LocationContext);
  // Último contenido vivo de la página que se está mostrando (y su ubicación): es lo que se ve
  // mientras sube la ola. La ubicación se congela para que esa página no lea la dirección nueva
  // (si no, por ejemplo, "Ingresar" perdía su ?volver= y redirigía a otro lado).
  const ultimo = useRef(outlet);
  const ubicacionVieja = useRef(ubicacion);
  if (pathname === rutaMostrada) {
    ultimo.current = outlet;
    ubicacionVieja.current = ubicacion;
  }

  useEffect(() => {
    if (pathname === rutaMostrada) return;
    if (sinMovimiento()) {
      setRutaMostrada(pathname);
      irAlInicioOAncla(ubicacion.hash);
      return;
    }
    // si ya estaba tapando (clic durante la transición), no vuelve a subir: cambia ahí mismo
    if (fase === 'cubierta' || fase === 'sale') {
      cubrir.current();
      return;
    }
    setFase('entra');
    sonarPasoOla();
    const tope = window.setTimeout(() => cubrir.current(), ENTRA_TOPE_MS);
    return () => window.clearTimeout(tope);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // La ola cubre: se cambia la página por debajo y se espera a que esté lista antes de destapar
  const cubrir = useRef(() => {});
  cubrir.current = () => {
    // una sola vez por cambio (avisan el fin de la animación y el tope)
    if (fase !== 'entra' && pathname === rutaMostrada) return;
    setRutaMostrada(pathname);
    irAlInicioOAncla(ubicacion.hash);
    setFase('cubierta');
  };
  const [lista, setLista] = useState('');
  useEffect(() => {
    if (fase !== 'cubierta') return;
    let vivo = true;
    const destapar = () => { if (vivo) setFase('sale'); };
    const tope = window.setTimeout(destapar, CUBIERTA_TOPE_MS);
    if (lista === rutaMostrada) {
      // dos cuadros para que el navegador pinte la página nueva, y sus imágenes a la vista
      requestAnimationFrame(() => requestAnimationFrame(() => {
        void imagenesVisibles(450).then(() => requestAnimationFrame(destapar));
      }));
    }
    return () => { vivo = false; window.clearTimeout(tope); };
  }, [fase, lista, rutaMostrada]);
  useEffect(() => {
    if (fase !== 'sale') return;
    const fin = window.setTimeout(() => setFase('quieta'), SALE_MS + 40);
    return () => window.clearTimeout(fin);
  }, [fase]);

  // Ancla dentro de la misma página (por ejemplo, desde el pie en el inicio): baja suave hasta ella
  useEffect(() => {
    if (ubicacion.hash && pathname === rutaMostrada) irAlInicioOAncla(ubicacion.hash, !sinMovimiento());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ubicacion.hash, ubicacion.key]);

  // Si la ruta mostrada es la actual se usa el contenido vivo; si no, el último de la página anterior
  // con su ubicación congelada. El envoltorio es SIEMPRE el mismo (solo cambia su valor): si cambiara,
  // React volvía a montar la página vieja al hacer clic y se veía un destello (la portada se redibujaba).
  const vigente = pathname === rutaMostrada;
  const contenido = (
    <UNSAFE_LocationContext.Provider value={vigente ? contextoVivo : { location: ubicacionVieja.current, navigationType: tipoNavegacion }}>
      {/* mientras carga la página nueva (rutas en trozos aparte) la ola la tapa; avisa al estar lista */}
      <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
        <AvisoListo key={rutaMostrada} ruta={rutaMostrada} alListo={setLista} />
        {vigente ? outlet : ultimo.current}
      </Suspense>
    </UNSAFE_LocationContext.Provider>
  );

  return (
    <>
      {contenido}
      {fase !== 'quieta' && (
        <div
          className={`paso-ola no-imprimir paso-ola--${fase}`}
          aria-hidden="true"
          onAnimationEnd={(e) => {
            // fin real de la subida de la capa delantera (no las crestas, que se deslizan en bucle)
            if (fase === 'entra' && e.animationName === 'ola-entra' && (e.target as HTMLElement).classList.contains('paso-ola__capa--delante')) cubrir.current();
          }}
        >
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
/** Lo que está fuera de pantalla no se anima: las animaciones CSS se pausan y vuelven un poco
 *  antes de entrar (margen de 200 px), así no se nota el corte al subir o bajar. */
function PausaFueraDeVista() {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const SEL = '.ola-animada, .sombra-palmera';
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.target.classList.toggle('en-pausa', !e.isIntersecting)),
      { rootMargin: '200px 0px' },
    );
    const vistos = new WeakSet<Element>();
    const observar = () =>
      document.querySelectorAll(SEL).forEach((el) => {
        if (!vistos.has(el)) { vistos.add(el); io.observe(el); }
      });
    observar();
    const mo = new MutationObserver(observar);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, []);
  return null;
}

function Revelador() {
  const [activas] = useAnimaciones();
  useEffect(() => {
    if (!activas || sinMovimiento() || !('IntersectionObserver' in window)) return;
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
  }, [activas]);
  return null;
}

const MONEDAS: { valor: Moneda; simbolo: string; nombre: string }[] = [
  { valor: 'BRL', simbolo: 'R$', nombre: 'Real brasileño' },
  { valor: 'USD', simbolo: 'US$', nombre: 'Dólar de EE. UU.' },
  { valor: 'CLP', simbolo: '$', nombre: 'Peso chileno' },
];

/**
 * Selector de moneda propio (el menú nativo del sistema no se puede estilizar y se veía genérico).
 * Patrón "listbox": botón con aria-expanded, lista con aria-selected; flechas, Enter y Esc;
 * se cierra al hacer clic fuera.
 */
export function MenuMoneda({ claro = false }: { claro?: boolean }) {
  const { moneda, cambiarMoneda, t } = useIdioma();
  const [abierto, setAbierto] = useState(false);
  const [activa, setActiva] = useState(0);
  const caja = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const opciones = useRef<(HTMLLIElement | null)[]>([]);
  const idLista = useId();
  const actual = MONEDAS.find((m) => m.valor === moneda) ?? MONEDAS[0];

  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: MouseEvent) => { if (!caja.current?.contains(e.target as Node)) setAbierto(false); };
    document.addEventListener('mousedown', fuera);
    return () => document.removeEventListener('mousedown', fuera);
  }, [abierto]);
  useEffect(() => { if (abierto) opciones.current[activa]?.focus(); }, [abierto, activa]);

  function abrir() {
    setActiva(Math.max(0, MONEDAS.findIndex((m) => m.valor === moneda)));
    setAbierto(true);
  }
  function elegir(i: number) {
    cambiarMoneda(MONEDAS[i].valor);
    setAbierto(false);
    boton.current?.focus();
  }
  function teclas(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActiva((i) => (i + 1) % MONEDAS.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActiva((i) => (i - 1 + MONEDAS.length) % MONEDAS.length); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); elegir(activa); }
    else if (e.key === 'Escape' || e.key === 'Tab') { setAbierto(false); boton.current?.focus(); }
  }

  // Símbolo y código juntos dentro de la píldora amarilla: se leen como una sola etiqueta
  const ficha = 'inline-flex h-7 shrink-0 items-center justify-center gap-1 rounded-md bg-sol px-2.5 text-[0.8125rem] font-black tabular-nums text-tinta';
  // En la píldora basta "$" + código: "R$ BRL" o "US$ USD" repetían la moneda dos veces.
  // (En los precios del sitio sí va el símbolo completo, R$ 85, para no confundirlos.)
  const contenido = (m: (typeof MONEDAS)[number]) => (
    <>
      <span>$</span>
      <span>{m.valor}</span>
    </>
  );
  return (
    <div ref={caja} className="relative">
      <button
        ref={boton}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={abierto}
        aria-controls={idLista}
        aria-label={`${t('Moneda')}: ${t(actual.nombre)}`}
        onClick={() => (abierto ? setAbierto(false) : abrir())}
        onKeyDown={(e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); abrir(); } }}
        className={`inline-flex min-h-11 items-center gap-1.5 rounded-md py-1 pl-1.5 pr-2.5 text-[0.8125rem] font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sol ${
          claro ? 'border border-tinta text-tinta hover:bg-arena-profunda' : `text-arena ${abierto ? 'bg-arena/15' : 'hover:bg-arena/10'}`
        }`}
      >
        <span className={ficha} aria-hidden="true">{contenido(actual)}</span>
        <svg aria-hidden="true" viewBox="0 0 12 12" className={`h-3 w-3 transition-transform ${abierto ? 'rotate-180' : ''}`}>
          <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {abierto && (
        <ul
          id={idLista}
          role="listbox"
          aria-label={t('Moneda')}
          onKeyDown={teclas}
          className={`zona-oscura aviso-entra absolute z-50 mt-2 w-[17rem] overflow-hidden rounded-md border border-arena/15 bg-tinta p-1.5 text-arena shadow-[0_14px_40px_rgba(15,42,48,0.35)] right-0`}
        >
          {MONEDAS.map((m, i) => {
            const elegida = m.valor === moneda;
            return (
              <li
                key={m.valor}
                ref={(el) => { opciones.current[i] = el; }}
                role="option"
                aria-selected={elegida}
                tabIndex={-1}
                onClick={() => elegir(i)}
                onMouseEnter={() => setActiva(i)}
                className={`flex cursor-pointer items-center gap-3 rounded-md px-2.5 py-2 text-[0.875rem] outline-none ${i === activa ? 'bg-arena/15' : ''}`}
              >
                {/* Ancho fijo en la lista para que los nombres queden alineados */}
                <span className={`${ficha} w-[5.5rem]`} aria-hidden="true">{contenido(m)}</span>
                <span className="flex-1 whitespace-nowrap text-[0.8125rem] font-semibold">{t(m.nombre)}</span>
                {elegida && (
                  <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 text-sol">
                    <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// Selectores de idioma y moneda: van en la barra superior, fuera del camino principal.
// sinAjustesEnCelular: en barras angostas (mostrador) luz, sonido y animaciones se ocultan bajo sm para que idioma y moneda quepan.
export function SelectoresUtiles({ claro = false, sinAjustesEnCelular = false }: { claro?: boolean; sinAjustesEnCelular?: boolean }) {
  const { idioma, cambiar, t } = useIdioma();
  const idiomas: { valor: Idioma; etiqueta: string; nombre: string }[] = [
    { valor: 'es', etiqueta: 'ES', nombre: 'Español' },
    { valor: 'pt', etiqueta: 'PT', nombre: 'Português' },
    { valor: 'en', etiqueta: 'EN', nombre: 'English' },
  ];
  return (
    // en el menú del celular (claro) la fila no cabe entera: pasa a dos líneas en vez de perder botones
    <div className={`flex items-center ${claro ? 'flex-wrap gap-x-3 gap-y-2' : 'gap-4'}`}>
      <div role="group" aria-label={t('Idioma')} className="flex items-center">
        {idiomas.map((o, i) => (
          <span key={o.valor} className="flex items-center">
          {/* Punto separador entre idiomas (decorativo) */}
          {i > 0 && <span aria-hidden="true" className={`select-none text-[0.875rem] font-black ${claro ? 'text-tinta/35' : 'text-arena/40'}`}>·</span>}
          <button
            type="button"
            lang={o.valor === 'pt' ? 'pt-BR' : o.valor === 'en' ? 'en' : 'es-CL'}
            aria-pressed={idioma === o.valor}
            aria-label={o.nombre}
            onClick={() => cambiar(o.valor)}
            className={`min-h-11 min-w-11 rounded-full px-2 text-[0.8125rem] font-bold ${claro ? (idioma === o.valor ? 'bg-tinta text-arena' : 'text-tinta hover:bg-arena-profunda') : idioma === o.valor ? 'text-sol' : 'text-arena/75 hover:text-arena'}`}
          >
            {o.etiqueta}
          </button>
          </span>
        ))}
      </div>
      <MenuMoneda claro={claro} />
      {/* luz, sonido y animaciones van juntos: si la fila se parte, bajan los tres */}
      <div className={`${sinAjustesEnCelular ? 'hidden sm:flex' : 'flex'} items-center ${claro ? 'gap-3' : 'gap-4'}`}>
        <MenuTema claro={claro} />
        <BotonSonido claro={claro} />
        <BotonAnimaciones claro={claro} />
      </div>
    </div>
  );
}

/** Interruptor con nombre para el menú del celular (role="switch"). */
function Interruptor({ encendido, alCambiar, etiqueta }: { encendido: boolean; alCambiar: (v: boolean) => void; etiqueta: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={encendido}
      aria-label={etiqueta}
      onClick={() => alCambiar(!encendido)}
      className="inline-flex h-11 shrink-0 items-center"
    >
      <span className={`relative h-7 w-12 rounded-full transition-colors ${encendido ? 'bg-tinta' : 'bg-tinta/20'}`} aria-hidden="true">
        <span className={`absolute top-1 h-5 w-5 rounded-full bg-arena shadow transition-[left] ${encendido ? 'left-6' : 'left-1'}`} />
      </span>
    </button>
  );
}

/**
 * Ajustes del menú del celular: en escritorio van en la barra superior como íconos con menús que se
 * despliegan, pero dentro del menú del celular esos desplegables quedaban cortados por su scroll (el de
 * tema ni se veía). Aquí todo va a la vista y con nombre: idioma, moneda, luz, sonido y animaciones.
 * Además, el resumen de la barra superior (que en el celular no aparece) para no perder esos datos.
 */
function AjustesMovil() {
  const { t, idioma, cambiar, moneda, cambiarMoneda, locale } = useIdioma();
  const [tema, cambiarTema] = useTema();
  const [sonando, cambiarSonido] = useSonido();
  const [volumen, cambiarVol] = useVolumen();
  const [animadas, cambiarAnimaciones] = useAnimaciones();
  const abierto = useAbiertoAhora();
  const hoy = usePronostico().dias[0];
  const m = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(hoy.olasM);
  const nivel = sonando ? volumen : 0;
  const titulo = 'ancho-condensado mb-2 text-[0.9375rem] font-bold text-roca';
  const opcion = (activa: boolean) =>
    `flex min-h-11 items-center justify-center rounded px-3 text-[0.875rem] font-bold transition-colors ${activa ? 'bg-tinta text-arena' : 'text-tinta hover:bg-arena-profunda'}`;
  const idiomas: { valor: Idioma; nombre: string; lang: string }[] = [
    { valor: 'es', nombre: 'Español', lang: 'es-CL' },
    { valor: 'pt', nombre: 'Português', lang: 'pt-BR' },
    { valor: 'en', nombre: 'English', lang: 'en' },
  ];
  return (
    <div className="space-y-6 pb-6 pt-2">
      {/* Hoy en la playa: lo que en escritorio dice la barra de arriba */}
      <section aria-labelledby="ajustes-hoy" className="rounded-md bg-arena-profunda/60 p-4">
        <h2 id="ajustes-hoy" className={titulo}>{t('Hoy en la playa')} · {t(NEGOCIO.ciudad)}</h2>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-[0.9375rem]">
          <div><dt className="text-[0.8125rem] text-roca">{t('Agua')}</dt><dd className="font-bold">{hoy.aguaC} °C</dd></div>
          <div><dt className="text-[0.8125rem] text-roca">Swell</dt><dd className="font-bold">{cardinal(hoy.olasDir, idioma)} {m} m · {hoy.periodoS} s</dd></div>
          <div className="col-span-2"><dt className="text-[0.8125rem] text-roca">{t('Lycra')}</dt><dd className="font-bold first-letter:uppercase">{t(CONDICIONES.traje)}</dd></div>
          <div className="col-span-2">
            <dt className="text-[0.8125rem] text-roca">{t('Horario')}</dt>
            <dd className="flex items-center gap-2 font-bold">
              {CONDICIONES.horario}
              <span className={`text-[0.875rem] font-bold ${abierto ? 'text-cochayuyo' : 'text-roca'}`}>
                {abierto ? t('Abierto ahora') : t('Cerrado ahora')}
              </span>
            </dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="ajustes-idioma">
        <h2 id="ajustes-idioma" className={titulo}>{t('Idioma')}</h2>
        <div role="group" aria-labelledby="ajustes-idioma" className="grid grid-cols-3 gap-1 rounded-md border border-linea p-1">
          {idiomas.map((o) => (
            <button key={o.valor} type="button" lang={o.lang} aria-pressed={idioma === o.valor} onClick={() => cambiar(o.valor)} className={opcion(idioma === o.valor)}>
              {o.nombre}
            </button>
          ))}
        </div>
      </section>

      <section aria-labelledby="ajustes-moneda">
        <h2 id="ajustes-moneda" className={titulo}>{t('Moneda')}</h2>
        <div role="group" aria-labelledby="ajustes-moneda" className="grid grid-cols-3 gap-2">
          {MONEDAS.map((x) => (
            <button
              key={x.valor}
              type="button"
              aria-pressed={moneda === x.valor}
              aria-label={t(x.nombre)}
              onClick={() => cambiarMoneda(x.valor)}
              className={`flex min-h-11 items-center justify-center rounded-md border text-[0.875rem] font-black tabular-nums transition-colors ${moneda === x.valor ? 'border-sol bg-sol text-tinta' : 'border-linea text-tinta hover:bg-arena-profunda'}`}
            >
              {x.valor}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[0.8125rem] text-roca">{t(MONEDAS.find((x) => x.valor === moneda)?.nombre ?? '')}</p>
      </section>

      <section aria-labelledby="ajustes-luz">
        <h2 id="ajustes-luz" className={titulo}>{t('Iluminación')}</h2>
        <div role="group" aria-labelledby="ajustes-luz" className="grid grid-cols-4 gap-2">
          {TEMAS.map((x) => {
            const I = ICONO_TEMA[x];
            const activa = tema === x;
            return (
              <button key={x} type="button" aria-pressed={activa} onClick={() => cambiarTema(x)} className="flex min-h-11 flex-col items-center gap-1.5 rounded-md py-1.5">
                <span className={`relative h-11 w-11 overflow-hidden rounded-full ring-2 ring-offset-2 ring-offset-arena ${activa ? 'ring-tinta' : 'ring-transparent'}`} aria-hidden="true">
                  <span className="absolute inset-0" style={{ background: MUESTRA[x] }} />
                  <I size={17} strokeWidth={2.3} className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 ${x === 'dia' ? 'text-[#0F2A30]' : 'text-white'}`} />
                </span>
                <span className={`text-[0.8125rem] ${activa ? 'font-bold text-tinta' : 'font-semibold text-roca'}`}>{t(NOMBRE_TEMA[x])}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="ajustes-sonido" className="space-y-1">
        <div className="flex items-center justify-between gap-4">
          <h2 id="ajustes-sonido" className="text-[0.9375rem] font-bold text-tinta">{t('Sonido de playa')}</h2>
          <Interruptor encendido={sonando} alCambiar={cambiarSonido} etiqueta={t('Sonido de playa')} />
        </div>
        {/* barra horizontal a lo ancho: con el dedo es más cómoda que la vertical del escritorio */}
        <label className="flex min-h-11 items-center gap-3">
          <span className="sr-only">{t('Volumen')}</span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(nivel * 100)}
            onChange={(e) => {
              const v = Number(e.target.value) / 100;
              if (v === 0) { cambiarSonido(false); return; }
              cambiarVol(v);
              if (!sonando) cambiarSonido(true);
            }}
            className="h-11 w-full cursor-pointer accent-copihue"
          />
          <span className="w-10 text-right text-[0.8125rem] font-bold tabular-nums text-roca" aria-hidden="true">{Math.round(nivel * 100)}</span>
        </label>
      </section>

      <div className="flex items-center justify-between gap-4">
        <span className="text-[0.9375rem] font-bold text-tinta" id="ajustes-animaciones">{t('Animaciones')}</span>
        <Interruptor encendido={animadas} alCambiar={cambiarAnimaciones} etiqueta={t('Animaciones')} />
      </div>
    </div>
  );
}

/** Iluminación del sitio (día, atardecer, noche, neón): la misma playa con otra luz. Se guarda. */
const NOMBRE_TEMA: Record<Tema, string> = { dia: 'Día', atardecer: 'Atardecer', noche: 'Noche', neon: 'Neón' };
const ICONO_TEMA: Record<Tema, typeof Sun> = { dia: Sun, atardecer: Sunset, noche: Moon, neon: Sparkles };
function MenuTema({ claro = false }: { claro?: boolean }) {
  const { t } = useIdioma();
  const [tema, cambiar] = useTema();
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: MouseEvent) => { if (!caja.current?.contains(e.target as Node)) setAbierto(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setAbierto(false); };
    document.addEventListener('mousedown', fuera);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', fuera); document.removeEventListener('keydown', esc); };
  }, [abierto]);
  const Icono = ICONO_TEMA[tema];
  return (
    <div ref={caja} className="relative">
      <button
        type="button"
        aria-expanded={abierto}
        aria-label={`${t('Iluminación')}: ${t(NOMBRE_TEMA[tema])}`}
        title={t('Iluminación')}
        onClick={() => setAbierto(!abierto)}
        className={`flex min-h-11 items-center rounded-md px-1.5 ${claro ? 'text-tinta hover:bg-arena-profunda' : 'text-arena/80 hover:text-arena'}`}
      >
        <span className={`flex h-7 w-7 items-center justify-center rounded-full ${claro ? 'bg-tinta/10' : 'bg-arena/15'}`} aria-hidden="true">
          <Icono size={15} strokeWidth={2.2} />
        </span>
      </button>
      {abierto && (
        <div role="group" aria-label={t('Iluminación')} className="zona-oscura aviso-entra absolute right-0 z-50 mt-2 w-52 rounded-md border border-arena/15 bg-tinta p-1.5 text-arena shadow-[0_14px_40px_rgba(15,42,48,0.35)]">
          {TEMAS.map((x) => {
            const I = ICONO_TEMA[x];
            return (
              <button
                key={x}
                type="button"
                aria-pressed={tema === x}
                onClick={() => { cambiar(x); setAbierto(false); }}
                className={`flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-left text-[0.875rem] font-semibold hover:bg-arena/15 ${tema === x ? 'bg-arena/15' : ''}`}
              >
                {/* muestra de la luz: el color de la capa sobre la arena */}
                <span className="relative h-6 w-6 shrink-0 overflow-hidden rounded-full bg-[#e6ece9] ring-1 ring-arena/30" aria-hidden="true">
                  <span className="absolute inset-0" style={{ background: MUESTRA[x] }} />
                  <I size={13} strokeWidth={2.4} className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 ${x === 'dia' ? 'text-[#0F2A30]' : 'text-white'}`} />
                </span>
                <span className="flex-1">{t(NOMBRE_TEMA[x])}</span>
                {tema === x && <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 text-sol"><path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** La capa de luz del tema, fija sobre todo el sitio (sin modos de fusión: barata de pintar). */
function CapaLuz() {
  const [tema] = useTema();
  return (
    <div
      aria-hidden="true"
      // z-35: sobre el contenido, bajo el menú (z-40, ya tiene los colores del tema). Las fotos que
      // deben verse tal cual (FotoPlaya) suben a z-36
      className="pointer-events-none fixed inset-0 z-[35] transition-opacity duration-700"
      style={{ background: LUZ[tema] === 'none' ? 'transparent' : LUZ[tema], opacity: tema === 'dia' ? 0 : 1 }}
    />
  );
}

/** Sonido ambiente de playa (olas y gaviotas). Apagado por defecto; la elección y el nivel se guardan.
 *  El botón abre una barra vertical que cuelga de él: se arrastra con el dedo o el mouse (toda la
 *  columna es zona de toque, no solo la perilla), con flechas del teclado, o se toca un punto.
 *  En escritorio también se abre al pasar el mouse. Abrirlo con el sonido apagado lo enciende. */
function BotonSonido({ claro = false }: { claro?: boolean }) {
  const { t } = useIdioma();
  const [encendido, cambiar] = useSonido();
  const [volumen, cambiarVol] = useVolumen();
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const riel = useRef<HTMLDivElement>(null);
  const cierre = useRef<number>(0);
  const tipo = useRef('');
  const circulo = useRef<HTMLSpanElement>(null);
  // La barra es el mismo botón que se alarga: una pastilla del color del círculo que lo envuelve
  // (MARGEN px alrededor) y baja desde él. Va fija a la pantalla para que ningún contenedor con
  // scroll la recorte (el menú del celular); si abajo no cabe, se alarga hacia arriba.
  const MARGEN = 3;
  const [pos, setPos] = useState<{ x: number; y: number; ancho: number; arriba: boolean } | null>(null);
  useLayoutEffect(() => {
    if (!abierto) return;
    const ubicar = () => {
      const r = circulo.current?.getBoundingClientRect();
      if (!r) return;
      const ALTO = 200;
      const arriba = r.bottom + ALTO > window.innerHeight - 8 && r.top - ALTO > 8;
      setPos({ x: r.left + r.width / 2, y: arriba ? r.bottom + MARGEN : r.top - MARGEN, ancho: r.width + MARGEN * 2, arriba });
    };
    ubicar();
    window.addEventListener('scroll', ubicar, true);
    window.addEventListener('resize', ubicar);
    return () => { window.removeEventListener('scroll', ubicar, true); window.removeEventListener('resize', ubicar); };
  }, [abierto]);
  const nivel = encendido ? volumen : 0;
  const Icono = nivel === 0 ? VolumeX : nivel < 0.5 ? Volume1 : Volume2;
  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: PointerEvent) => { if (!caja.current?.contains(e.target as Node)) setAbierto(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setAbierto(false); };
    document.addEventListener('pointerdown', fuera);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', fuera); document.removeEventListener('keydown', esc); };
  }, [abierto]);
  const fijar = (v: number) => {
    const x = Math.round(Math.min(1, Math.max(0, v)) * 100) / 100;
    if (x === 0) { cambiar(false); return; }
    cambiarVol(x);
    if (!encendido) cambiar(true);
  };
  const desdePuntero = (y: number) => {
    const r = riel.current?.getBoundingClientRect();
    if (r) fijar(1 - (y - r.top) / r.height);
  };
  const raton = (e: React.PointerEvent) => e.pointerType === 'mouse';
  return (
    <div
      ref={caja}
      className="relative"
      onPointerEnter={(e) => { if (raton(e)) { window.clearTimeout(cierre.current); setAbierto(true); } }}
      onPointerLeave={(e) => { if (raton(e)) cierre.current = window.setTimeout(() => setAbierto(false), 60); }}
    >
      <button

        type="button"
        aria-expanded={abierto}
        aria-label={`${t('Sonido de playa')}: ${nivel === 0 ? t('apagado') : `${Math.round(nivel * 100)} %`}`}
        title={t('Sonido de playa')}
        onPointerDown={(e) => { tipo.current = e.pointerType; }}
        onClick={() => {
          // con mouse la barra ya está abierta (hover): el clic enciende o silencia, como siempre.
          // Con el dedo (o teclado), el toque abre o cierra la barra; si estaba en silencio, suena.
          if (tipo.current === 'mouse') { cambiar(!encendido); return; }
          if (!abierto && !encendido) cambiar(true);
          setAbierto(!abierto);
        }}
        // abierta, el botón queda por encima de la pastilla (que dibuja su fondo) y se funden
        className={`relative flex min-h-11 items-center rounded-md px-1.5 ${abierto ? 'z-[61]' : ''} ${claro ? `text-tinta ${abierto ? '' : 'hover:bg-arena-profunda'}` : 'text-arena/80 hover:text-arena'}`}
      >
        <span
          ref={circulo}
          className={`flex h-7 w-7 items-center justify-center rounded-full ${abierto ? (claro ? 'text-arena' : 'text-arena') : encendido ? (claro ? 'bg-tinta text-arena' : 'bg-arena/15') : claro ? 'bg-tinta/10' : 'bg-arena/10'}`}
          aria-hidden="true"
        >
          <Icono size={15} strokeWidth={2.2} />
        </span>
      </button>
      {abierto && pos && (
        <div
          className={`zona-oscura fixed z-[60] flex items-center gap-0.5 rounded-full pb-1 text-arena shadow-[0_12px_28px_rgba(10,25,30,0.35)] ${pos.arriba ? 'flex-col-reverse pb-0 pt-1' : 'flex-col'}`}
          style={{
            left: pos.x,
            top: pos.y,
            width: pos.ancho,
            transform: `translateX(-50%)${pos.arriba ? ' translateY(-100%)' : ''}`,
            // en la barra oscura: el mismo tono del círculo encendido, pero opaco; en el menú claro, tinta
            background: claro ? 'rgb(var(--c-tinta))' : 'color-mix(in srgb, rgb(var(--c-arena)) 15%, rgb(var(--c-tinta)))',
          }}
        >
          {/* el hueco donde queda el botón (va por encima) */}
          <span className="block shrink-0" style={{ height: pos.ancho }} aria-hidden="true" />
            <span className="text-[0.625rem] font-bold tabular-nums text-arena/75" aria-hidden="true">{Math.round(nivel * 100)}</span>
            <div
              ref={riel}
              role="slider"
              tabIndex={0}
              aria-orientation="vertical"
              aria-label={t('Volumen')}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(nivel * 100)}
              aria-valuetext={nivel === 0 ? t('apagado') : `${Math.round(nivel * 100)} %`}
              onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); desdePuntero(e.clientY); }}
              onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) desdePuntero(e.clientY); }}
              onKeyDown={(e) => {
                const paso = { ArrowUp: 0.05, ArrowRight: 0.05, ArrowDown: -0.05, ArrowLeft: -0.05, PageUp: 0.2, PageDown: -0.2 }[e.key];
                if (paso !== undefined) { e.preventDefault(); fijar(nivel + paso); }
                else if (e.key === 'Home') { e.preventDefault(); fijar(0); }
                else if (e.key === 'End') { e.preventDefault(); fijar(1); }
              }}
              // la zona de toque es toda la columna (44 px de ancho); el riel visible es angosto
              className="relative flex h-28 w-full cursor-pointer touch-none justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-sol"
            >
              <span className="absolute inset-y-2 w-1.5 rounded-full bg-arena/20" aria-hidden="true" />
              <span className="absolute bottom-2 w-1.5 rounded-full bg-sol" style={{ height: `calc((100% - 1rem) * ${nivel})` }} aria-hidden="true" />
              <span
                className="absolute h-3.5 w-3.5 -translate-y-1/2 rounded-full bg-sol shadow-[0_1px_3px_rgba(0,0,0,0.4)]"
                style={{ top: `calc(0.5rem + (100% - 1rem) * ${1 - nivel})` }}
                aria-hidden="true"
              />
            </div>
            {/* sin botón de silenciar aquí: el botón de arriba ya lo hace (y bajar la barra a 0 también) */}
        </div>
      )}
    </div>
  );
}

/** Interruptor de las animaciones de todo el sitio (la primera vez se decide según el equipo). */
function BotonAnimaciones({ claro = false }: { claro?: boolean }) {
  const { t } = useIdioma();
  const [activas, cambiar] = useAnimaciones();
  return (
    <button
      type="button"
      aria-pressed={!activas}
      aria-label={t('Pausar animaciones')}
      onClick={() => cambiar(!activas)}
      title={activas ? t('Pausar animaciones') : t('Activar animaciones')}
      className={`flex min-h-11 items-center gap-1.5 rounded-md px-1.5 ${claro ? 'text-tinta hover:bg-arena-profunda' : 'text-arena/80 hover:text-arena'}`}
    >
      {/* Pausa / reproducir: el símbolo que todos conocen para el movimiento */}
      <span className={`flex h-7 w-7 items-center justify-center rounded-full ${activas ? (claro ? 'bg-tinta text-arena' : 'bg-arena/15') : claro ? 'bg-tinta/10' : 'bg-arena/10'}`} aria-hidden="true">
        {activas ? (
          <svg viewBox="0 0 12 12" className="h-3 w-3"><rect x="2" y="1.5" width="2.6" height="9" rx="0.8" fill="currentColor" /><rect x="7.4" y="1.5" width="2.6" height="9" rx="0.8" fill="currentColor" /></svg>
        ) : (
          <svg viewBox="0 0 12 12" className="ml-0.5 h-3 w-3"><path d="M3 1.6v8.8a.6.6 0 0 0 .9.5l7-4.4a.6.6 0 0 0 0-1L3.9 1.1a.6.6 0 0 0-.9.5Z" fill="currentColor" /></svg>
        )}
      </span>
    </button>
  );
}

function BarraCondiciones() {
  const { t, idioma, locale } = useIdioma();
  // Mismo pronóstico que la pizarra (Open-Meteo, guardado una hora); sin conexión, datos de ejemplo
  const hoy = usePronostico().dias[0];
  const abierto = useAbiertoAhora();
  const m = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(hoy.olasM);
  const datos = [
    { id: 'ciudad', texto: t(NEGOCIO.ciudad) },
    { id: 'agua', texto: `${t('Agua')} ${hoy.aguaC} °C` },
    { id: 'lycra', texto: `${t('Lycra')} ${t(CONDICIONES.traje)}` },
    { id: 'swell', texto: `Swell ${cardinal(hoy.olasDir, idioma)} ${m} m · ${hoy.periodoS} s` },
    { id: 'horario', texto: abierto ? `${t('Abierto')} ${CONDICIONES.horario}` : t('Cerrado, abre a las {hora}').replace('{hora}', CONDICIONES.horario.split('–')[0].trim()) },
  ];
  const PRIORIDAD = ['lycra', 'swell', 'agua', 'ciudad']; // orden en que se esconden
  const fila = useRef<HTMLDivElement>(null);
  const [ocultos, setOcultos] = useState<Set<string>>(() => new Set(['lycra']));
  const clave = datos.map((d) => d.texto).join('|');
  useLayoutEffect(() => {
    const el = fila.current;
    if (!el) return;
    const medir = () => {
      // ancho de cada dato a tamaño natural (todos se miden, también los ocultos)
      const gap = 20;
      const anchos = new Map<string, number>();
      el.querySelectorAll<HTMLElement>('[data-dato]').forEach((n) => {
        const antes = n.className;
        n.className = 'shrink-0';
        anchos.set(n.dataset.dato!, n.getBoundingClientRect().width);
        n.className = antes;
      });
      const disponible = el.getBoundingClientRect().width;
      const visibles = new Set(datos.map((d) => d.id));
      const total = () => [...visibles].reduce((s2, id) => s2 + (anchos.get(id) ?? 0), 0) + gap * (visibles.size - 1);
      const fuera = new Set<string>();
      // en el celular la ciudad se va antes que el agua y las olas
      for (const id of disponible < 420 ? ['lycra', 'ciudad', 'swell', 'agua'] : PRIORIDAD) {
        if (total() <= disponible) break;
        visibles.delete(id);
        fuera.add(id);
      }
      setOcultos((prev) => (prev.size === fuera.size && [...fuera].every((x) => prev.has(x)) ? prev : fuera));
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave]);
  return (
    <div className="zona-oscura bg-tinta text-arena">
      <div className="mx-auto flex max-w-6xl flex-nowrap items-center justify-between gap-x-4 px-4 text-[0.8125rem] font-semibold md:gap-x-6 md:py-1">
        {/* Una sola fila. Si falta espacio se ocultan datos ENTEROS, por prioridad (nunca uno cortado
            a la mitad ni los selectores): primero la lycra, después el swell, el agua y la ciudad. El
            horario es lo último que se va. */}
        <div ref={fila} className="flex min-w-0 flex-1 gap-x-5 overflow-hidden whitespace-nowrap">
          {datos.map((d, i) => (
            <span key={d.id} data-dato={d.id} className={ocultos.has(d.id) ? 'hidden' : 'shrink-0'} style={{ order: i }}>{d.texto}</span>
          ))}
        </div>
        {/* pr-1: el último botón queda centrado con el carrito / menú de la barra de abajo */}
        {/* en el celular los selectores van en el menú, y acá queda lo que más se busca: reservar */}
        <Link to="/reservar" className="inline-flex min-h-11 shrink-0 items-center font-bold text-sol underline decoration-2 underline-offset-4 md:hidden">
          {t('Reservar ahora')}
        </Link>
        <div className="hidden shrink-0 pr-1 md:block">
          <SelectoresUtiles />
        </div>
      </div>
    </div>
  );
}

// Acceso a la cuenta (opcional: se puede reservar sin cuenta). Con sesión, muestra la inicial y,
// desde tablet, el saldo de Olas en la misma pastilla (en celular no cabe junto al logo, el carrito y el menú).
function IconoCuenta() {
  const { t } = useIdioma();
  const cuenta = useCuenta();
  if (!cuenta) {
    return (
      <Link to="/cuenta/ingresar" aria-label={t('Ingresar')} className="inline-flex h-12 w-11 items-center justify-center rounded-full text-tinta hover:bg-arena-profunda min-[390px]:w-12">
        <CircleUserRound size={23} strokeWidth={1.9} aria-hidden="true" />
      </Link>
    );
  }
  // Una pastilla chica: el saldo y la inicial juntos, del alto de los demás botones del menú
  return (
    <Link
      to="/cuenta"
      aria-label={`${t('Mi cuenta')}: ${cuenta.nombre}, ${t('Tienes {n} Olas').replace('{n}', String(cuenta.olas))}`}
      className="inline-flex h-12 items-center"
    >
      <span className="inline-flex h-9 items-center gap-2 rounded-md border border-linea bg-espuma p-1 text-tinta transition-colors hover:border-tinta sm:pl-3">
        <span className="hidden items-center gap-1.5 whitespace-nowrap text-[0.8125rem] font-bold tabular-nums sm:inline-flex" aria-hidden="true">
          <SimboloOla size={16} className="text-cochayuyo" />
          {cuenta.olas}
        </span>
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-tinta text-[0.8125rem] font-black text-sol" aria-hidden="true">
          {cuenta.nombre.trim().charAt(0).toUpperCase()}
        </span>
      </span>
    </Link>
  );
}

function IconoCarrito() {
  const { t } = useIdioma();
  const items = useCarrito();
  return (
    <Link to="/carrito" aria-label={`${t('Carrito')}: ${items.length}`} className="relative inline-flex h-12 w-11 items-center justify-center rounded-full text-tinta hover:bg-arena-profunda min-[390px]:w-12">
      <ShoppingBag size={22} aria-hidden="true" />
      {items.length > 0 && (
        <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-md bg-copihue px-1 text-[0.8125rem] font-bold text-espuma" aria-hidden="true">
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

  // En el celular la franja de condiciones (44 px) se va al bajar y solo el menú queda pegado.
  // Con el teléfono acostado no se pega nada: taparía media pantalla.
  return (
    <header className="sticky -top-11 z-40 md:top-0 [@media(max-height:500px)]:static border-b border-linea bg-arena">
      <BarraCondiciones />
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5 min-[390px]:gap-4 md:py-3">
        <Link to="/" aria-label={t('Quila Surf Club, inicio')} className="shrink-0">
          <Logo />
        </Link>

        <nav aria-label={t('Principal')} className="hidden items-center gap-0.5 xl:flex">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                `whitespace-nowrap border-b-[3px] px-2.5 py-2 text-[0.9063rem] font-semibold text-tinta transition-colors ${isActive ? 'border-copihue' : 'border-transparent hover:border-linea'}`
              }
            >
              {t(n.label)}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 xl:flex">
          <Link to="/consultar" className="whitespace-nowrap rounded-md px-3 py-2.5 text-[0.875rem] font-bold text-tinta underline decoration-2 underline-offset-4 hover:decoration-copihue">
            {t('Consultar reserva')}
          </Link>
          <Link to="/reservar" className="whitespace-nowrap rounded-md bg-copihue px-5 py-2.5 text-[0.875rem] font-bold text-espuma hover:bg-copihue-oscuro">
            {t('Reservar ahora')}
          </Link>
          <IconoCuenta />
          <IconoCarrito />
        </div>

        <div className="flex items-center gap-0 sm:gap-1 xl:hidden">
          {/* En celular y tablet va aquí y no flotando: sin márgenes a los lados, flotando siempre tapaba
              algo. En los teléfonos muy angostos no cabe: queda en el menú y en el pie */}
          <a
            href={enlaceWhatsApp(t('Hola, tengo una consulta.'))}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('Escribir por WhatsApp')}
            className="hidden h-12 w-11 items-center justify-center text-whatsapp min-[360px]:inline-flex"
          >
            <IconoWhatsApp size={24} />
          </a>
          <IconoCuenta />
          <IconoCarrito />
          <button
            type="button"
            className="inline-flex h-12 w-11 items-center justify-center text-tinta min-[390px]:w-12"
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
        <div id="menu-movil" className="max-h-[calc(100dvh-7.25rem)] overflow-y-auto border-t border-linea bg-arena xl:hidden">
          <nav aria-label={t('Móvil')} className="mx-auto flex max-w-6xl flex-col px-4 py-2">
            {NAV_MOVIL.map((n) => (
              <Link key={n.to} to={n.to} className="flex min-h-14 items-center border-b border-linea font-display text-lg font-bold text-tinta">
                {t(n.label)}
              </Link>
            ))}
            <Link to="/consultar" className="flex min-h-14 items-center border-b border-linea font-display text-lg font-bold text-tinta">
              {t('Consultar reserva')}
            </Link>
            <a href={enlaceWhatsApp(t('Hola, tengo una consulta.'))} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center border-b border-linea font-display text-lg font-bold text-tinta">
              {t('Escribir por WhatsApp')}
            </a>
            <Link to="/reservar" className="my-4 flex min-h-12 items-center justify-center rounded-md bg-copihue text-base font-bold text-espuma">
              {t('Reservar ahora')}
            </Link>
            <AjustesMovil />
          </nav>
        </div>
      )}
    </header>
  );
}

function PieDePagina() {
  const { t, locale, idioma } = useIdioma();
  const u = useUnidades();
  const hoy = usePronostico().dias[0];
  const imperial = u === 'imperial';
  const dec = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const alta = hoy.mareas.find((m) => m.alto && m.hora >= '06:00') ?? hoy.mareas.find((m) => m.alto);
  const abierto = useAbiertoAhora();
  const enlace = 'inline-flex min-h-10 items-center text-arena/85 underline-offset-4 hover:text-sol hover:underline';
  // Agrupadas por lo que la persona viene a hacer (antes: dos filas largas separadas por puntos)
  const columnas: [string, [string, string][]][] = [
    ['Arrendar', [['/tablas', 'Arriendo de tablas'], ['/reservar', 'Reservar'], ['/consultar', 'Consultar reserva'], ['/carrito', 'Carrito']]],
    ['Aprender', [['/escuela', 'Escuela de surf'], ['/club', 'Membresía'], ['/nosotros', 'Nosotros']]],
    ['Ayuda', [['/preguntas-frecuentes', 'Preguntas frecuentes'], ['/contacto', 'Contacto'], ['/terminos', 'Términos y condiciones'], ['/privacidad', 'Privacidad'], ['/creditos', 'Créditos de fotos']]],
  ];
  const tituloCol = 'ancho-condensado mb-2 text-[1.0625rem] font-bold text-sol';
  const dato = (etiqueta: string, valor: string) => (
    <span className="whitespace-nowrap">
      <span className="text-[#f6d97c]">{etiqueta}</span> {valor}
    </span>
  );

  return (
    <footer className="zona-oscura overflow-hidden bg-tinta text-arena">
      {/* Franja de pizarra: lo último que mira alguien antes de decidir si viene hoy */}
      <div className="border-b-4 border-[#6b4529]" style={{ background: 'var(--pizarra-pie)' }}>
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-5 font-['Patrick_Hand',cursive] text-[1.1875rem] leading-snug text-[#f2efe6] md:flex-row md:items-center md:justify-between">
          <p className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span className="font-['Cabin_Sketch',cursive] text-[1.375rem] font-bold text-[#f2efe6]">{t('Hoy en el agua')}</span>
            {dato(t('Olas'), imperial ? `${dec.format(hoy.olasM * 3.281)} ft` : `${dec.format(hoy.olasM)} m`)}
            {dato(t('Viento'), `${imperial ? `${Math.round(hoy.vientoKmh * 0.6214)} mph` : `${hoy.vientoKmh} km/h`} ${t('del {dir}').replace('{dir}', cardinal(hoy.vientoDir, idioma))}`)}
            {dato(t('Agua'), imperial ? `${Math.round(hoy.aguaC * 1.8 + 32)} °F` : `${hoy.aguaC} °C`)}
            {alta && dato(t('Marea alta'), alta.hora)}
          </p>
          <Link to="/#titulo-pizarra" className="inline-flex min-h-11 shrink-0 items-center gap-1 text-[#f6d97c] underline decoration-[#f6d97c]/60 decoration-2 underline-offset-4 hover:decoration-[#f6d97c]">
            {t('Ver la pizarra completa')} →
          </Link>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-8 gap-y-10 px-4 pt-12 sm:grid-cols-3 lg:grid-cols-[1fr_1fr_1fr_1.35fr]">
        {columnas.map(([titulo, lista]) => (
          <nav key={titulo} aria-label={t(titulo)} className={titulo === 'Ayuda' ? 'col-span-2 sm:col-span-1' : ''}>
            <p className={tituloCol}>{t(titulo)}</p>
            {/* En celular, Ayuda (la lista más larga) va a todo el ancho en dos columnas */}
            <ul className={`text-[0.9375rem] ${titulo === 'Ayuda' ? 'grid grid-cols-2 gap-x-6 sm:block' : ''}`}>
              {lista.map(([a, n]) => (
                <li key={a}><Link className={enlace} to={a}>{t(n)}</Link></li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="col-span-2 text-[0.9375rem] text-arena/85 sm:col-span-3 lg:col-span-1">
          <p className={tituloCol}>{t('El local')}</p>
          <p>{t(NEGOCIO.direccion)}</p>
          <p className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="whitespace-nowrap">{CONDICIONES.horario}</span>
            <span className={`inline-flex items-center gap-1.5 text-[0.875rem] font-bold ${abierto ? 'text-[#9fe0bb]' : 'text-arena/70'}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${abierto ? 'bg-[#9fe0bb]' : 'bg-arena/50'}`} aria-hidden="true" />
              {abierto ? t('Abierto ahora') : t('Cerrado ahora')}
            </span>
          </p>
          <p className="mt-2">{t(NEGOCIO.telefono)}</p>
          <p className="mt-1 break-words">{t(NEGOCIO.email)}</p>
          <a data-whatsapp href={enlaceWhatsApp(t('Hola, tengo una consulta.'))} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-md bg-whatsapp px-4 font-bold text-white hover:brightness-110">
            <IconoWhatsApp size={20} /> WhatsApp
          </a>
        </div>
      </div>

      {/* Barra final: la marca a la izquierda y el aviso de demostración con los accesos internos a
          la derecha. Una sola línea separadora (antes había dos). */}
      <div className="mt-12 border-t border-arena/15">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 md:flex-row md:items-center md:justify-between">
          <Link to="/" className="inline-flex shrink-0 items-center gap-3" aria-label={NEGOCIO.nombre}>
            <Isotipo size={32} />
            <span className="leading-none">
              <span className="block font-display text-[1.125rem] font-extrabold text-arena">Quila</span>
              <span className="mt-1 block text-[0.8125rem] font-semibold text-arena/60">Surf Club · Brasil</span>
            </span>
          </Link>
          <p className="text-[0.8125rem] text-arena/70 md:text-right">
            © {new Date().getFullYear()} {NEGOCIO.nombre}. {t('Demostración: el negocio, las personas y los precios son ficticios.')}{' '}
            <Link to="/admin" className="underline underline-offset-2 hover:text-arena">{t('Panel del dueño')}</Link>{' · '}
            <Link to="/mostrador" className="underline underline-offset-2 hover:text-arena">{t('Mostrador')}</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

// Botón flotante de WhatsApp, solo en pantallas anchas: ahí cabe en el margen, al lado del contenido.
// En las demás va en la barra de arriba. En la ficha, el carrito y la reserva hay enlaces propios,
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
    // Con la transición de ola, la página nueva aparece un poco después del cambio de ruta (cuánto
    // depende de lo que tarde en cargar): se vuelve a mirar al cubrir y al destapar a más tardar.
    const despues = [520, 1200, ENTRA_TOPE_MS + CUBIERTA_TOPE_MS + 50].map((ms) => window.setTimeout(observar, ms));
    return () => {
      despues.forEach((t) => window.clearTimeout(t));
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
      className={`no-imprimir fixed bottom-6 right-3 z-30 hidden h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-[0_6px_20px_rgba(15,42,48,0.35)] transition duration-200 hover:brightness-110 xl:inline-flex min-[1360px]:right-6 ${otroVisible ? 'pointer-events-none translate-y-4 opacity-0' : 'opacity-100'}`}
    >
      <IconoWhatsApp size={26} />
    </a>
  );
}

export default function Layout() {
  const { t } = useIdioma();
  useTituloPagina();
  useDeslizables(useLocation().pathname);
  return (
    <div className="flex min-h-dvh flex-col bg-arena text-tinta">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-tinta focus:px-4 focus:py-2 focus:text-arena"
      >
        {t('Saltar al contenido')}
      </a>
      <Revelador />
      <PausaFueraDeVista />
      <Cabecera />
      <main id="contenido" className="flex-1">
        <TransicionOla />
      </main>
      <PieDePagina />
      <WhatsAppFlotante />
      <CapaLuz />
    </div>
  );
}
