import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CONDICIONES, TABLAS } from '../data';
import { useIdioma } from '../i18n/idioma';
import { btnPrimario, btnSecundario } from './ui';
import { SiluetaVertical } from './Silueta';

const ORDENADAS = [...TABLAS].sort((a, b) => a.largoCm - b.largoCm);
const ALTO_ETIQUETA = 44; // franja de arena bajo las tablas, en px

function useEscala() {
  const consulta = '(min-width: 768px)';
  const [ancho, setAncho] = useState(() => typeof window !== 'undefined' && window.matchMedia(consulta).matches);
  useEffect(() => {
    const mq = window.matchMedia(consulta);
    const cb = () => setAncho(mq.matches);
    mq.addEventListener('change', cb);
    return () => mq.removeEventListener('change', cb);
  }, []);
  return ancho ? 1.2 : 0.78;
}

// Portada: el rack completo dibujado a escala, con una línea que marca la estatura del visitante.
export function HeroEditorial() {
  const { t, precio } = useIdioma();
  const escala = useEscala();
  const [slug, setSlug] = useState('softboard-8-0');
  const [estatura, setEstatura] = useState(170);
  const tabla = ORDENADAS.find((tb) => tb.slug === slug) ?? ORDENADAS[0];
  const diferencia = tabla.largoCm - estatura;
  const altoRack = Math.ceil(ORDENADAS[ORDENADAS.length - 1].largoCm * escala) + 24;

  const comparacion =
    Math.abs(diferencia) < 3
      ? t('Mide lo mismo que tú')
      : (diferencia > 0 ? t('Mide {n} cm más que tú') : t('Mide {n} cm menos que tú')).replace('{n}', String(Math.abs(Math.round(diferencia))));

  const datos = [
    { etiqueta: t('Agua'), valor: CONDICIONES.agua },
    { etiqueta: t('Traje'), valor: t(CONDICIONES.traje) },
    { etiqueta: t('Abierto'), valor: CONDICIONES.horario },
  ];

  return (
    <section aria-labelledby="titulo-portada">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 pb-8 pt-8 md:grid-cols-[1.35fr_1fr] md:items-end md:gap-8 md:pb-10 md:pt-20">
        <h1
          id="titulo-portada"
          className="ancho-max text-[2.6rem] font-black leading-[0.92] tracking-[-0.03em] text-tinta sm:text-[3.75rem] lg:text-[4.75rem]"
        >
          {t('Tablas con alma para olas de agua fría.')}
        </h1>
        <div className="space-y-6 md:pb-2">
          <p className="max-w-md text-[1.0625rem] leading-[1.6] text-roca">
            {t('Arrienda tu quiver o aprende a leer el mar en la costa de ejemplo. Tablas revisadas, trajes sellados y clases con instructores que explican cada paso.')}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link to="/tablas" className={`${btnPrimario} whitespace-nowrap`}>{t('Explorar quiver en arriendo')}</Link>
            <Link to="/escuela" className={`${btnSecundario} whitespace-nowrap`}>{t('Ver programas de escuela')}</Link>
          </div>
        </div>
      </div>

      {/* El rack */}
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-[1.25rem] font-extrabold tracking-[-0.01em]">{t('El rack completo, a escala')}</h2>
          <p className="mt-1 max-w-xl text-[0.9375rem] text-roca">{t('Cada tabla está dibujada con su largo y ancho reales. Toca una para ver sus datos.')}</p>
          <p className="ancho-condensado mt-1 text-[0.875rem] font-bold text-cochayuyo md:hidden" aria-hidden="true">{t('Desliza para ver las 13 tablas')} →</p>
        </div>
        <label className="flex items-center gap-3 text-[0.9375rem] font-semibold">
          <span className="ancho-condensado whitespace-nowrap text-roca">{t('Tu estatura')}</span>
          <input
            type="range"
            min={110}
            max={200}
            value={estatura}
            onChange={(e) => setEstatura(Number(e.target.value))}
            className="h-11 w-full min-w-0 flex-1 accent-copihue sm:w-40 sm:flex-none"
            aria-valuetext={`${estatura} cm`}
          />
          <output className="w-16 shrink-0 tabular-nums">{estatura} cm</output>
        </label>
      </div>

      <div className="relative">
        <div className="absolute inset-x-0 bottom-0 bg-duna" style={{ height: ALTO_ETIQUETA }} aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl overflow-x-auto px-4 [scrollbar-width:thin]">
          <div className="relative flex min-w-max items-end gap-3 md:justify-between" style={{ height: altoRack + ALTO_ETIQUETA }}>
            {/* Línea de estatura */}
            <div
              className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-dashed border-tinta"
              style={{ bottom: ALTO_ETIQUETA + estatura * escala }}
              aria-hidden="true"
            >
              <span className="ancho-condensado absolute -top-6 left-0 bg-arena pr-2 text-[0.8125rem] font-bold">
                {t('Tú')}, {estatura} cm
              </span>
            </div>
            {ORDENADAS.map((tb, i) => {
              const activa = tb.slug === slug;
              return (
                <button
                  key={tb.slug}
                  type="button"
                  aria-pressed={activa}
                  onMouseEnter={() => setSlug(tb.slug)}
                  onFocus={() => setSlug(tb.slug)}
                  onClick={() => setSlug(tb.slug)}
                  className="tabla-rack flex flex-col items-center outline-offset-2"
                  style={{ '--i': i } as React.CSSProperties}
                >
                  <span className="sr-only">{tb.nombre}</span>
                  <SiluetaVertical tabla={tb} escala={escala} />
                  <span
                    className={`ancho-condensado flex items-center text-[0.8125rem] tabular-nums ${activa ? 'font-black text-tinta underline decoration-copihue decoration-[3px] underline-offset-4' : 'font-semibold text-roca'}`}
                    style={{ height: ALTO_ETIQUETA }}
                    aria-hidden="true"
                  >
                    {tb.largoCm}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Ficha breve de la tabla elegida, sobre la arena */}
      <div className="bg-duna">
        <div className="mx-auto grid max-w-6xl gap-4 px-4 pb-8 pt-4 md:grid-cols-[1.3fr_1fr_auto] md:items-center" aria-live="polite">
          <div className="flex items-center gap-4">
            {tabla.unidades[0]?.fotoChica && (
              <img key={tabla.slug} src={tabla.unidades[0].fotoChica} alt="" className="aviso-entra h-20 w-20 shrink-0 rounded-xl bg-espuma object-contain p-1" />
            )}
            <div>
              <p className="ancho-condensado text-[0.875rem] font-semibold text-roca">{t(tabla.categoria)}, {t(tabla.nivel).toLowerCase()}</p>
              <p className="font-display text-[1.5rem] font-extrabold leading-tight">{tabla.nombre}</p>
              {tabla.unidades.some((u) => u.foto) && (
                <p className="text-[0.875rem] text-roca">{tabla.unidades.length} {tabla.unidades.length === 1 ? t('diseño') : t('diseños')}</p>
              )}
            </div>
          </div>
          <p className="text-[0.9375rem] text-tinta">
            {tabla.largoCm} × {tabla.anchoCm} cm, {tabla.litros} L. <span className="font-semibold">{comparacion}.</span>
            <br />
            {t('Desde')} <span className="font-semibold">{precio(tabla.precioMedioDia)}</span> {t('por medio día')}
          </p>
          <Link to={`/tablas/${tabla.slug}`} className={btnPrimario}>{t('Ver esta tabla')}</Link>
        </div>
      </div>

      <div className="bg-cochayuyo text-arena">
        <dl className="mx-auto grid max-w-6xl grid-cols-3">
          {datos.map((d, i) => (
            <div key={d.etiqueta} className={`px-4 py-4 ${i > 0 ? 'border-l border-arena/25' : ''}`}>
              <dt className="ancho-condensado text-[0.8125rem] font-semibold text-sol">{d.etiqueta}</dt>
              <dd className="mt-0.5 text-[0.9375rem] font-semibold text-arena sm:text-[1.0625rem]">{d.valor}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
