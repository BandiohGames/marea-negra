import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { TABLAS } from '../data';
import { useIdioma } from '../i18n/idioma';
import { formatoLargo, useUnidades } from '../lib/estatura';
import { contorno } from './Silueta';
import type { Tabla } from '../data';

/** Tabla de pie como pictograma: plana, sin contorno, del color de los pictogramas del tema. */
function TablaIcono({ tabla, escala }: { tabla: Tabla; escala: number }) {
  return (
    <svg viewBox={`0 0 ${tabla.anchoCm} ${tabla.largoCm}`} width={tabla.anchoCm * escala} height={tabla.largoCm * escala} className="block" aria-hidden="true" focusable="false">
      <path d={contorno(tabla)} style={{ fill: 'currentColor' }} />
    </svg>
  );
}

// Encabezados propios de las páginas interiores (antes los tres usaban la misma foto difuminada).

/** Catálogo: todo el quiver de pie, a escala, sobre una línea de arena. Cada tabla lleva a su ficha. */
export function QuiverDePie() {
  const { t } = useIdioma();
  const u = useUnidades();
  const ordenadas = [...TABLAS].sort((a, b) => a.largoCm - b.largoCm);
  const min = ordenadas[0], max = ordenadas[ordenadas.length - 1];
  // La escala se ajusta al ancho disponible para que las 13 quepan siempre, sin barra de desplazamiento
  // (en pantallas anchas se queda en 0,5 px por cm, como antes)
  const fila = useRef<HTMLDivElement>(null);
  const [escala, setEscala] = useState(0.5);
  const anchos = ordenadas.reduce((s, tb) => s + tb.anchoCm, 0);
  useEffect(() => {
    const el = fila.current;
    if (!el) return;
    const medir = () => {
      const hueco = el.clientWidth < 640 ? 6 : 12;
      const cabe = (el.clientWidth - hueco * (ordenadas.length - 1)) / anchos;
      setEscala(Math.max(0.2, Math.min(0.5, Math.floor(cabe * 1000) / 1000)));
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [anchos, ordenadas.length]);
  return (
    <figure className="m-0 min-w-0">
      {/* pt-3: al pasar el cursor la tabla sube 6 px; sin ese aire, las más largas se cortaban arriba */}
      <div ref={fila} className="pt-3">
        {/* Pictogramas, como la comparación de cada tarjeta: las tablas a la misma escala y del mismo
            color. Al pasar el cursor, la tabla toma el color de Reservar (index.css, .quiver-icono) */}
        <div className="flex items-end justify-center gap-1.5 border-b-[3px] border-[#d9c7b0] pb-0.5 sm:gap-3">
          {ordenadas.map((tb) => (
            <Link key={tb.slug} to={`/tablas/${tb.slug}`} aria-label={tb.nombre} title={tb.nombre} className="quiver-icono -mx-[3px] block shrink-0 px-[3px] transition-[transform,color,opacity] first:ml-0 first:pl-0 last:mr-0 last:pr-0 hover:-translate-y-1.5 sm:-mx-1.5 sm:px-1.5 sm:first:ml-0 sm:first:pl-0 sm:last:mr-0 sm:last:pr-0">
              <TablaIcono tabla={tb} escala={escala} />
            </Link>
          ))}
        </div>
      </div>
      <figcaption className="mt-2 flex justify-between gap-4 text-[0.8125rem] text-roca">
        <span className="whitespace-nowrap">{formatoLargo(min.largoCm, u)}</span>
        <span className="text-center">{t('Las {n} tablas a escala. Toca una para ver su ficha.').replace('{n}', String(TABLAS.length))}</span>
        <span className="whitespace-nowrap">{formatoLargo(max.largoCm, u)}</span>
      </figcaption>
    </figure>
  );
}

/** Escuela: el título en un letrero hecho con una tabla de surf vieja de madera (nariz en punta a la
 *  derecha, cola redondeada), con dos franjas pintadas y las letras pintadas a mano en crema.
 *  Cuelga de un clavo fijo con una cuerda amarrada por detrás. Al aparecer, la tabla cae un poco,
 *  la cuerda se tensa y queda quieta (una sola vez, sin oscilar). */
export function LetreroMadera({ children }: { children: React.ReactNode }) {
  const id = useId().replace(/:/g, '');
  const tabla = 'M10 62 C10 30 60 12 170 9 L470 7 C560 8 618 30 652 62 C618 94 560 116 470 117 L170 115 C60 112 10 94 10 62 Z';
  return (
    <div className="relative inline-block pt-14">
      {/* Clavo: fijo en la pared, no se mueve */}
      <span aria-hidden="true" className="absolute left-1/2 top-0 z-10 h-4 w-4 -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_35%_30%,#f4f1ea,#9a958b_45%,#4f4a43_80%)] shadow-[1px_3px_4px_rgba(0,0,0,0.45)] ring-1 ring-black/25" />
      {/* Lo que cuelga: gira alrededor del clavo */}
      <div className="letrero-cuelga" style={{ transformOrigin: '50% 0.5rem', marginTop: '-3.5rem', paddingTop: '3.5rem' }}>
        <svg viewBox="0 0 100 60" preserveAspectRatio="none" className="letrero-cuerda pointer-events-none absolute inset-x-[20%] top-[0.5rem] h-[5.5rem] w-[60%]" aria-hidden="true">
          <path d="M2 60 L50 1 L98 60" fill="none" stroke="#5b3d22" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          <path d="M2 60 L50 1 L98 60" fill="none" stroke="#d6b27a" strokeWidth="1.2" strokeDasharray="1.5 3.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="letrero-tabla relative py-5 pl-9 pr-11 max-[359px]:pl-7 max-[359px]:pr-8 sm:py-8 sm:pl-16 sm:pr-20 md:pl-20 md:pr-24 lg:py-10 lg:pl-28 lg:pr-32">
          <svg viewBox="0 0 660 124" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible drop-shadow-[0_16px_16px_rgba(15,42,48,0.45)]" aria-hidden="true">
            <defs>
              <clipPath id={`${id}-t`}><path d={tabla} /></clipPath>
              <linearGradient id={`${id}-canto`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity="0.32" />
                <stop offset="0.15" stopColor="#fff" stopOpacity="0" />
                <stop offset="0.78" stopColor="#000" stopOpacity="0" />
                <stop offset="1" stopColor="#000" stopOpacity="0.45" />
              </linearGradient>
              <linearGradient id={`${id}-luz`} x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#fff" stopOpacity="0" />
                <stop offset="0.35" stopColor="#fff" stopOpacity="0.16" />
                <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
            </defs>
            <g clipPath={`url(#${id}-t)`}>
              {/* Madera real (la del marco de la pizarra), algo más oscura y cálida */}
              <image href="/fotos/fondos/madera-marco.webp" x="-40" y="-260" width="740" height="640" preserveAspectRatio="xMidYMid slice" />
              <rect width="660" height="124" fill="#5a3216" opacity="0.28" style={{ mixBlendMode: 'multiply' }} />
              {/* Franjas pintadas cerca de la cola (como las tablas retro) */}
              <rect x="40" y="0" width="8" height="124" fill="#C93A2F" opacity="0.88" />
              <rect x="52" y="0" width="5" height="124" fill="#F4B63F" opacity="0.9" />
              {/* Alma de la tabla */}
              <path d="M12 62 H650" stroke="#2b1708" strokeWidth="1.2" opacity="0.45" vectorEffect="non-scaling-stroke" />
              <rect width="660" height="124" fill={`url(#${id}-luz)`} />
              <rect width="660" height="124" fill={`url(#${id}-canto)`} />
            </g>
            <path d={tabla} fill="none" stroke="#2b1708" strokeOpacity="0.55" strokeWidth="1.3" vectorEffect="non-scaling-stroke" />
          </svg>
          {/* Letras pintadas a mano: crema con una sombra fina oscura (la pintura sobre la madera) */}
          <div className="relative font-retro leading-[1.05] whitespace-nowrap text-[1.375rem] max-[359px]:text-[1.1875rem] text-[#fff1d6] [text-shadow:0_2px_0_rgba(40,20,6,0.55),0_0_1px_rgba(40,20,6,0.6)] min-[420px]:text-[2rem] sm:text-[2.25rem] md:text-[2.5rem] lg:text-[3rem]">{children}</div>
        </div>
      </div>
    </div>
  );
}

/** El club: sello de correo con las coordenadas de la playa de referencia y la hora local en vivo. */
export function SelloPlaya() {
  const { t, locale } = useIdioma();
  const [hora, setHora] = useState('');
  useEffect(() => {
    const poner = () => setHora(new Date().toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'America/Sao_Paulo' }));
    poner();
    const id = window.setInterval(poner, 30000);
    return () => window.clearInterval(id);
  }, [locale]);
  const texto = 'PRAIA DA FERRUGEM · 28°04′S 48°37′O · ';
  return (
    <div className="relative h-36 w-36 rotate-[8deg] sm:h-44 sm:w-44" role="img" aria-label={t('Sello: Praia da Ferrugem, playa de referencia; hora local {hora}').replace('{hora}', hora)}>
      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <path id="circulo-sello" d="M100 100 m-74 0 a74 74 0 1 1 148 0 a74 74 0 1 1 -148 0" />
        </defs>
        <circle cx="100" cy="100" r="96" fill="#fffaf2" fillOpacity="0.92" stroke="#A92B22" strokeWidth="3" strokeDasharray="3 4" />
        <circle cx="100" cy="100" r="88" fill="none" stroke="#A92B22" strokeWidth="2" />
        <circle cx="100" cy="100" r="58" fill="none" stroke="#A92B22" strokeWidth="1.5" />
        <text fill="#A92B22" fontSize="14" fontWeight="800" letterSpacing="2.2" textLength="452" lengthAdjust="spacing" fontFamily="Archivo, sans-serif">
          <textPath href="#circulo-sello">{texto}</textPath>
        </text>
        <path d="M66 116 C80 116 84 92 100 90 C114 88 118 104 110 108 C104 111 100 104 104 101" fill="none" stroke="#A92B22" strokeWidth="3" strokeLinecap="round" />
        <path d="M62 124 Q81 118 100 124 T138 124" fill="none" stroke="#A92B22" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <span className="absolute inset-x-0 top-[33%] text-center font-mono text-[0.9375rem] font-bold text-copihue-oscuro sm:text-[1.0625rem]">{hora}</span>
    </div>
  );
}
