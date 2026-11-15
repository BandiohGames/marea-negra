import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TABLAS } from '../data';
import { useIdioma } from '../i18n/idioma';
import { formatoLargo, useUnidades } from '../lib/estatura';
import { SiluetaVertical } from './Silueta';

// Encabezados propios de las páginas interiores (antes los tres usaban la misma foto difuminada).

/** Catálogo: todo el quiver de pie, a escala, sobre una línea de arena. Cada tabla lleva a su ficha. */
export function QuiverDePie() {
  const { t } = useIdioma();
  const u = useUnidades();
  const ordenadas = [...TABLAS].sort((a, b) => a.largoCm - b.largoCm);
  const min = ordenadas[0], max = ordenadas[ordenadas.length - 1];
  return (
    <figure className="m-0 min-w-0">
      <div className="-mx-4 overflow-x-auto px-4 [scrollbar-width:thin]">
        <div className="flex min-w-max items-end gap-2 border-b-[3px] border-[#d9c7b0] pb-0.5 sm:gap-3">
          {ordenadas.map((tb) => (
            <Link key={tb.slug} to={`/tablas/${tb.slug}`} aria-label={tb.nombre} title={tb.nombre} className="block transition-transform hover:-translate-y-1.5">
              <SiluetaVertical tabla={tb} escala={0.5} />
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

const MADERA = {
  backgroundColor: '#7a5132',
  backgroundImage:
    'repeating-linear-gradient(90deg, rgba(0,0,0,0.08) 0 2px, transparent 2px 9px, rgba(255,255,255,0.05) 9px 11px, transparent 11px 23px), linear-gradient(180deg, #8d6140, #6b4529)',
};

/** Escuela: el título en un letrero de madera colgado de dos cuerdas. */
export function LetreroMadera({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative inline-block -rotate-[1.2deg] pt-10">
      {/* Cuerdas */}
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-[12%] top-0 h-10 w-[76%]" aria-hidden="true">
        <path d="M0 40 L50 2 L100 40" fill="none" stroke="#3b2a1c" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="relative rounded-md px-6 py-4 shadow-[0_10px_24px_-10px_rgba(15,42,48,0.7)] sm:px-9 sm:py-5" style={MADERA}>
        {[['left-3', 'top-3'], ['right-3', 'top-3']].map(([x, y]) => (
          <span key={x} aria-hidden="true" className={`absolute ${x} ${y} h-2.5 w-2.5 rounded-full bg-[#3b2a1c] shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]`} />
        ))}
        <div className="font-retro text-[2.25rem] leading-[1.05] text-[#fff4e0] [text-shadow:0_2px_0_rgba(0,0,0,0.25)] sm:text-[3rem]">{children}</div>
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
