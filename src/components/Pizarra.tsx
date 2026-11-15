import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PIZARRA, TABLAS, type NivelSurf } from '../data';
import { useIdioma } from '../i18n/idioma';
import { nombreTabla, useEstatura, useUnidades } from '../lib/estatura';
import { cardinal, notaDelDia, PLAYA, usePronostico, type Cielo, type Confianza, type DiaPronostico } from '../lib/pronostico';
import { TuYLaTabla } from './Silueta';
import { btnPrimario, Comparacion, Segmentos } from './ui';

const NIVELES: readonly (readonly [NivelSurf, string])[] = [
  ['Principiante', 'Principiante'],
  ['Intermedio', 'Intermedio'],
  ['Avanzado', 'Avanzado'],
];

// Colores de tiza (sobre la pizarra verde-negra todos superan 7:1)
const TIZA = '#f2efe6';
const TIZA_AMARILLA = '#f6d97c';
const TIZA_CELESTE = '#a9dcec';

// Superficie: verde pizarra con polvo de tiza (manchas suaves + grano)
const GRANO = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.09 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;
const SUPERFICIE = {
  backgroundColor: '#24322e',
  backgroundImage: `${GRANO}, radial-gradient(ellipse 40% 30% at 18% 22%, rgba(255,255,255,0.07), transparent 70%), radial-gradient(ellipse 35% 28% at 78% 70%, rgba(255,255,255,0.06), transparent 70%), radial-gradient(ellipse 60% 18% at 50% 96%, rgba(255,255,255,0.08), transparent 70%)`,
};
// Marco de madera
const MADERA = {
  backgroundColor: '#7a5132',
  backgroundImage:
    'repeating-linear-gradient(90deg, rgba(0,0,0,0.08) 0 2px, transparent 2px 9px, rgba(255,255,255,0.05) 9px 11px, transparent 11px 23px), linear-gradient(180deg, #8d6140, #6b4529)',
};
const trazo = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

/** Filtro que desordena un poco los bordes: el trazo parece de tiza y no de computador. */
function FiltroTiza() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <filter id="tiza" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="3" result="ruido" />
        <feDisplacementMap in="SourceGraphic" in2="ruido" scale="2.6" />
      </filter>
    </svg>
  );
}

function IconoCielo({ cielo, className = '' }: { cielo: Cielo; className?: string }) {
  const parcial = cielo === 'parcial';
  const cx = parcial ? 14 : 20, cy = parcial ? 11 : 15;
  return (
    <svg viewBox="0 0 40 34" className={className} aria-hidden="true" focusable="false">
      <g filter="url(#tiza)" {...trazo} strokeWidth={2}>
        {(cielo === 'despejado' || parcial) && (
          <g>
            <circle cx={cx} cy={cy} r="6" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
              const r = (a * Math.PI) / 180;
              return <line key={a} x1={cx + Math.cos(r) * 9} y1={cy + Math.sin(r) * 9} x2={cx + Math.cos(r) * 12} y2={cy + Math.sin(r) * 12} />;
            })}
          </g>
        )}
        {cielo !== 'despejado' && <path d="M10 26 h20 a6 6 0 0 0 -1 -12 a8 8 0 0 0 -15 2 a5 5 0 0 0 -4 10z" />}
        {(cielo === 'lluvia' || cielo === 'tormenta') && <path d="M14 29 l-2 3 M21 29 l-2 3 M28 29 l-2 3" />}
        {cielo === 'tormenta' && <path d="M21 26 l-3 4 h4 l-2 3" />}
        {cielo === 'neblina' && <path d="M8 29 h24 M11 32 h18" />}
      </g>
    </svg>
  );
}

function Puntos({ confianza }: { confianza: Confianza }) {
  const n = confianza === 'alta' ? 3 : confianza === 'media' ? 2 : 1;
  return (
    <span className="flex gap-1" aria-hidden="true">
      {[0, 1, 2].map((i) => <span key={i} className={`h-1.5 w-1.5 rounded-full ${i < n ? 'bg-[#f2efe6]' : 'border border-[#f2efe6]/50'}`} />)}
    </span>
  );
}

/** Curva de la marea del día, dibujada con tiza, con pleamares y bajamares marcadas. */
function CurvaMarea({ dia, esHoy }: { dia: DiaPronostico; esHoy: boolean }) {
  const W = 240, H = 74, n = dia.nivel.length;
  const min = Math.min(...dia.nivel), max = Math.max(...dia.nivel), rango = Math.max(0.05, max - min);
  const x = (h: number) => (h / 24) * W;
  // Margen arriba y abajo para que las horas de pleamar y bajamar no se corten
  const y = (v: number) => 18 + (1 - (v - min) / rango) * (H - 38);
  const ruta = dia.nivel.map((v, h) => `${h ? 'L' : 'M'}${x(h).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  const ahora = new Date();
  const hAhora = ahora.getHours() + ahora.getMinutes() / 60;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-1 h-auto w-full max-w-[16rem]" aria-hidden="true" focusable="false">
      <g style={{ color: TIZA_CELESTE }}>
        <path d={ruta} {...trazo} strokeWidth={2.2} filter="url(#tiza)" />
        {n > 1 &&
          dia.mareas.map((m) => {
            const [hh, mm] = m.hora.split(':').map(Number);
            const hx = hh + mm / 60;
            const v = dia.nivel[Math.min(n - 1, Math.round(hx))];
            return (
              <g key={m.hora}>
                <circle cx={x(hx)} cy={y(v)} r="3.2" fill="currentColor" />
                <text x={Math.min(W - 14, Math.max(14, x(hx)))} y={m.alto ? y(v) - 7 : y(v) + 15} textAnchor="middle" fill={TIZA} fontSize="13" fontFamily="'Patrick Hand', cursive">{m.hora}</text>
              </g>
            );
          })}
        {esHoy && <line x1={x(hAhora)} x2={x(hAhora)} y1="2" y2={H} stroke={TIZA_AMARILLA} strokeWidth="1.6" strokeDasharray="3 4" />}
      </g>
    </svg>
  );
}

function IconoOla() {
  return (
    <svg viewBox="0 0 48 28" className="h-7 w-12" aria-hidden="true" focusable="false">
      <g filter="url(#tiza)" {...trazo}>
        <path d="M3 22 c6 0 8 -16 18 -16 c7 0 9 8 4 10 c-3 1 -5 -2 -3 -4" />
        <path d="M3 26 c5 -2 9 -2 14 0 s9 2 14 0 s9 -2 14 0" />
      </g>
    </svg>
  );
}

/** Flecha que apunta hacia donde sopla el viento (viene de `deg`). */
function FlechaViento({ deg }: { deg: number }) {
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true" focusable="false">
      <g filter="url(#tiza)" {...trazo} transform={`rotate(${deg + 180} 16 16)`}>
        <path d="M16 27 V6 M9 12 L16 5 L23 12" />
      </g>
    </svg>
  );
}

function Termometro() {
  return (
    <svg viewBox="0 0 20 34" className="h-8 w-5" aria-hidden="true" focusable="false">
      <g filter="url(#tiza)" {...trazo}>
        <path d="M7 22 V6 a3 3 0 0 1 6 0 V22 a6 6 0 1 1 -6 0z" />
        <path d="M10 26 V12" strokeWidth={3.4} />
      </g>
    </svg>
  );
}

const MANO = "font-['Patrick_Hand',cursive]";
const SKETCH = "font-['Cabin_Sketch',cursive] font-bold";

export function PizarraDelDia() {
  const { t, locale, idioma } = useIdioma();
  const u = useUnidades();
  const estatura = useEstatura();
  const { fuente, dias } = usePronostico();
  const [indice, setIndice] = useState(0);
  const [nivel, setNivel] = useState<NivelSurf>('Principiante');
  const decimal = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const imperial = u === 'imperial';
  const d = dias[Math.min(indice, dias.length - 1)];
  const tabla = TABLAS.find((tb) => tb.slug === PIZARRA.recomendadas[nivel]) ?? TABLAS[0];

  const olas = imperial ? `${decimal.format(d.olasM * 3.281)} ft` : `${decimal.format(d.olasM)} m`;
  const viento = imperial ? `${Math.round(d.vientoKmh * 0.6214)} mph` : `${d.vientoKmh} km/h`;
  const agua = imperial ? `${Math.round(d.aguaC * 1.8 + 32)} °F` : `${d.aguaC} °C`;
  // La primera marea del día con luz (desde las 06:00); si no hay, la primera que haya
  const deDia = (alto: boolean) => d.mareas.find((m) => m.alto === alto && m.hora >= '06:00') ?? d.mareas.find((m) => m.alto === alto);
  const alta = deDia(true);
  const baja = deDia(false);
  const nombreDia = (i: number, fecha: string) => {
    if (i === 0) return t('Hoy');
    if (i === 1) return t('Mañana');
    return new Date(`${fecha}T12:00:00`).toLocaleDateString(locale, { weekday: 'short', day: 'numeric' });
  };
  const fechaLarga = new Date(`${d.fecha}T12:00:00`).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });
  const nombresCielo: Record<Cielo, string> = { despejado: 'Despejado', parcial: 'Parcial', nublado: 'Nublado', neblina: 'Neblina', lluvia: 'Lluvia', tormenta: 'Tormenta' };
  const nombresConfianza: Record<Confianza, string> = { alta: 'Confianza alta', media: 'Confianza media', baja: 'Confianza baja' };

  const datos = [
    { id: 'olas', etiqueta: t('Olas'), valor: olas, dibujo: <IconoOla />, detalle: t('Período {s} s, del {dir}').replace('{s}', String(d.periodoS)).replace('{dir}', cardinal(d.olasDir, idioma)) },
    {
      id: 'viento',
      etiqueta: t('Viento'),
      valor: viento,
      dibujo: <FlechaViento deg={d.vientoDir} />,
      detalle: `${t('Del {dir}').replace('{dir}', cardinal(d.vientoDir, idioma))}. ${d.terralHasta ? t('Terral hasta las {hora}').replace('{hora}', d.terralHasta) : t('Viento del mar')}`,
    },
    { id: 'marea', etiqueta: t('Marea alta'), valor: alta?.hora ?? '—', dibujo: null, detalle: baja ? t('Baja a las {hora}').replace('{hora}', baja.hora) : '' },
    { id: 'agua', etiqueta: t('Agua'), valor: agua, dibujo: <Termometro />, detalle: `${t('Lycra recomendada')} · UV ${d.uv}` },
  ];

  return (
    <section className="pb-14 pt-2 md:pb-20 md:pt-4" aria-labelledby="titulo-pizarra">
      <FiltroTiza />
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 sm:flex-row sm:items-end sm:justify-between">
        <h2 id="titulo-pizarra" className="scroll-mt-32 font-display text-[1.875rem] font-extrabold leading-[1.05] tracking-[-0.025em] md:text-[2.5rem]">
          {t('La pizarra')}
        </h2>
        <p className="ancho-condensado max-w-md text-[0.9375rem] font-semibold text-roca sm:text-right">
          {fuente === 'ejemplo'
            ? t('Sin conexión al pronóstico: datos de ejemplo.')
            : t('Pronóstico real de {playa} ({zona}), playa de referencia. Fuente: Open-Meteo.').replace('{playa}', PLAYA.nombre).replace('{zona}', PLAYA.zona)}
        </p>
      </div>

      {/* Marco de madera */}
      {/* La pizarra se abre más que el resto de la página: llega casi a los bordes */}
      <div className="mx-auto mt-6 max-w-[104rem] px-2 sm:px-4 lg:px-6">
      <div data-revelar className="rounded-[14px] p-2 shadow-[0_18px_40px_-20px_rgba(15,42,48,0.6)] sm:p-3.5" style={MADERA}>
        <div className="relative rounded-[6px] p-3 shadow-[inset_0_2px_10px_rgba(0,0,0,0.55)] sm:p-6 md:p-8" style={{ ...SUPERFICIE, color: TIZA }}>
          {/* Días: escritos con tiza; el elegido, encerrado en un óvalo */}
          <div role="tablist" aria-label={t('Día del pronóstico')} className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-2 [scrollbar-width:none] lg:grid lg:grid-cols-7 lg:overflow-visible">
            {dias.map((x, i) => (
              <button
                key={x.fecha}
                type="button"
                role="tab"
                aria-selected={i === indice}
                aria-label={`${nombreDia(i, x.fecha)}. ${t(nombresCielo[x.cielo])}. ${t(nombresConfianza[x.confianza])}`}
                onClick={() => setIndice(i)}
                className={`relative flex min-h-[4.75rem] min-w-[5.5rem] shrink-0 flex-col lg:min-w-0 items-center justify-center gap-0.5 rounded-xl px-2 text-[1.125rem] leading-none hover:bg-white/5 ${MANO}`}
              >
                {i === indice && (
                  <svg viewBox="0 0 100 60" preserveAspectRatio="none" className="pointer-events-none absolute inset-y-0 left-1/2 h-full w-[6.25rem] -translate-x-1/2" aria-hidden="true">
                    <path filter="url(#tiza)" d="M50 4 C82 3 97 15 96 31 C95 48 74 57 48 56 C20 55 4 46 4 29 C5 13 24 4 54 6" fill="none" stroke={TIZA_AMARILLA} strokeWidth="2.2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                  </svg>
                )}
                <span className={`first-letter:uppercase ${i === indice ? 'text-[#f6d97c]' : ''}`}>{nombreDia(i, x.fecha)}</span>
                <IconoCielo cielo={x.cielo} className="h-6 w-8" />
                <Puntos confianza={x.confianza} />
              </button>
            ))}
          </div>
          <p className={`mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[1.0625rem] text-[#f2efe6]/85 ${MANO}`}>
            <span className="first-letter:uppercase">{fechaLarga}</span>
            <span aria-hidden="true">·</span>
            <span>{t(nombresCielo[d.cielo])}, {imperial ? `${Math.round(d.tempC * 1.8 + 32)} °F` : `${d.tempC} °C`}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5"><Puntos confianza={d.confianza} /> {t(nombresConfianza[d.confianza])}</span>
          </p>

          <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] 2xl:grid-cols-[minmax(0,1.5fr)_minmax(0,0.85fr)_minmax(0,1fr)] 2xl:gap-10">
            {/* En pantallas anchas se reparte en tres columnas: datos, nota y tabla */}
            <div className="flex min-w-0 flex-col 2xl:contents">
              <dl className="grid grid-cols-2 gap-x-5 gap-y-7 sm:gap-x-8">
                {datos.map((x) => (
                  <div key={x.id} className="min-w-0">
                    <dt className={`flex items-center gap-2 text-[1.25rem] ${SKETCH}`} style={{ color: TIZA_AMARILLA }}>
                      {x.etiqueta}
                      {x.dibujo && <span style={{ color: TIZA }}>{x.dibujo}</span>}
                    </dt>
                    <dd className={`mt-1 whitespace-nowrap text-[2.125rem] leading-none sm:text-[2.75rem] md:text-[3.25rem] ${SKETCH}`}>{x.valor}</dd>
                    <dd className={`mt-2 text-[1.0625rem] leading-snug text-[#f2efe6]/85 ${MANO}`}>{x.detalle}</dd>
                    {x.id === 'marea' && <CurvaMarea dia={d} esHoy={indice === 0} />}
                  </div>
                ))}
              </dl>
              <figure className="mt-8 2xl:mt-0 2xl:border-l-2 2xl:border-dashed 2xl:border-[#f2efe6]/25 2xl:pl-8">
                <figcaption className={`text-[1.25rem] ${SKETCH}`} style={{ color: TIZA_AMARILLA }}>{t('Nota del instructor')}</figcaption>
                <blockquote className={`mt-1 text-[1.25rem] leading-relaxed ${MANO}`}>
                  {notaDelDia(d).map((k) => t(k).replace('{hora}', d.terralHasta ?? '')).join(' ')}
                </blockquote>
                <svg viewBox="0 0 300 10" preserveAspectRatio="none" className="mt-1 h-2.5 w-48" aria-hidden="true">
                  <path filter="url(#tiza)" d="M2 6 C60 2 120 8 180 4 S260 7 298 3" fill="none" stroke={TIZA_AMARILLA} strokeWidth="2" strokeLinecap="round" />
                </svg>
              </figure>
            </div>

            {/* La tabla recomendada: un papel pegado con cinta sobre la pizarra */}
            <div className="relative mt-3 flex min-w-0 rotate-[0.8deg] flex-col rounded-[3px] bg-[#fffaf2] p-3.5 text-tinta shadow-[0_10px_24px_-10px_rgba(0,0,0,0.7)] sm:p-5">
              <span aria-hidden="true" className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-2 bg-[#efe3c4]/85 shadow-sm" />
              <p className="font-display text-[1.25rem] font-extrabold">{t('La tabla del día')}</p>
              <p className="text-[0.875rem] text-roca">{t('Según tu nivel')}</p>
              <Segmentos nombre="nivel-pizarra" valor={nivel} opciones={NIVELES} onChange={setNivel} />
              <div className="mt-5 flex items-end gap-4">
                <span className="flex h-[150px] w-[80px] shrink-0 items-end">
                  <TuYLaTabla tabla={tabla} estatura={estatura} pxPorCm={0.5} />
                </span>
                <div className="min-w-0 pb-1">
                  <p className="font-display text-[1.25rem] font-extrabold leading-tight">{nombreTabla(tabla, u)}</p>
                  <p className="mt-1 text-[0.9375rem] font-semibold text-copihue-oscuro">
                    <Comparacion tabla={tabla} />
                  </p>
                </div>
              </div>
              <p className="mt-4 min-h-[3rem] text-[0.9375rem] text-roca">{t(PIZARRA.porque[nivel])}</p>
              <Link to={`/tablas/${tabla.slug}`} className={`${btnPrimario} mt-auto`}>{t('Ver esta tabla')}</Link>
            </div>
          </div>
        </div>
        {/* Repisa con tiza y borrador */}
        <div className="relative mx-3 mt-1.5 h-3 rounded-b-md bg-[#5e3d24]" aria-hidden="true">
          <span className="absolute -top-1.5 left-[12%] h-2 w-10 rounded-full bg-[#f2efe6]" />
          <span className="absolute -top-1.5 left-[18%] h-2 w-6 rotate-6 rounded-full bg-[#f6d97c]" />
          <span className="absolute -top-3 right-[14%] h-3.5 w-16 rounded-sm bg-[#3b3f46] shadow-[inset_0_-4px_0_#c9c4b8]" />
        </div>
      </div>
      </div>
    </section>
  );
}
