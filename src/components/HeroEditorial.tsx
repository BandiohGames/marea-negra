import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CONDICIONES, TABLAS } from '../data';
import { useIdioma } from '../i18n/idioma';
import { btnPrimario, btnSecundario, Comparacion, ControlEstatura } from './ui';
import { formatoLargo, nombreTabla, useEstatura, useUnidades } from '../lib/estatura';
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
  // La estatura es la misma en todo el sitio: la que elijas aquí la usan el catálogo y las fichas.
  const estatura = useEstatura();
  const u = useUnidades();
  const tabla = ORDENADAS.find((tb) => tb.slug === slug) ?? ORDENADAS[0];
  const altoRack = Math.ceil(ORDENADAS[ORDENADAS.length - 1].largoCm * escala) + 24;

  const datos = [
    { etiqueta: t('Agua'), valor: CONDICIONES.agua },
    { etiqueta: t('Lycra'), valor: t(CONDICIONES.traje) },
    { etiqueta: t('Abierto'), valor: CONDICIONES.horario },
  ];

  return (
    <section aria-labelledby="titulo-portada">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 pb-8 pt-8 md:grid-cols-[1.35fr_1fr] md:items-end md:gap-8 md:pb-10 md:pt-20">
        <h1
          id="titulo-portada"
          className="ancho-max text-[2.6rem] font-black leading-[0.92] tracking-[-0.03em] text-tinta sm:text-[3.75rem] lg:text-[4.75rem]"
        >
          {t('Tablas con alma para olas de agua tibia.')}
        </h1>
        <div className="space-y-6 md:pb-2">
          <p className="max-w-md text-[1.0625rem] leading-[1.6] text-roca">
            {t('Arrienda tu quiver o aprende a leer el mar en la playa de ejemplo. Tablas revisadas, lycras con protección UV y clases con instructores que explican cada paso.')}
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
        <ControlEstatura className="sm:w-[26rem]" />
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
                {t('Tú')}, {formatoLargo(estatura, u)}
              </span>
            </div>
            {ORDENADAS.map((tb, i) => {
              const activa = tb.slug === slug;
              // Altura del marcador (px desde el suelo del rack, que es el borde inferior del botón).
              // Normalmente va 6 px sobre la punta; si ahí lo cruzaría la línea de estatura, sube
              // por encima de ella, y en las primeras tablas también por encima de la etiqueta "Tú, ...".
              const ALTO_MARCADOR = 11;
              const linea = ALTO_ETIQUETA + estatura * escala;
              let marcador = ALTO_ETIQUETA + (tb.largoCm + 2) * escala + 6;
              if (marcador < linea + 6 && marcador + ALTO_MARCADOR > linea - 6) marcador = linea + 8;
              if (i <= 1 && marcador < linea + 28 && marcador + ALTO_MARCADOR > linea - 6) marcador = linea + 28;
              return (
                <button
                  key={tb.slug}
                  type="button"
                  aria-pressed={activa}
                  onClick={() => setSlug(tb.slug)}
                  className="tabla-rack relative flex flex-col items-center outline-offset-2"
                  style={{ '--i': i } as React.CSSProperties}
                >
                  <span className="sr-only">{nombreTabla(tb, u)}</span>
                  {/* Marcador "estás viendo esta" sobre la punta; no mueve la tabla */}
                  <span
                    className={`marcador-rack absolute left-1/2 -translate-x-1/2 ${activa ? 'opacity-100' : 'opacity-0'}`}
                    style={{ bottom: marcador, height: ALTO_MARCADOR }}
                    aria-hidden="true"
                  >
                    <svg className="block" width="16" height="11" viewBox="0 0 16 11"><path d="M1 1 H15 L8 10 Z" fill="#C93A2F" stroke="#C93A2F" strokeWidth="2" strokeLinejoin="round" /></svg>
                  </span>
                  <SiluetaVertical tabla={tb} escala={escala} resaltada={activa} />
                  <span className="flex items-center" style={{ height: ALTO_ETIQUETA }} aria-hidden="true">
                    <span
                      className={`ancho-condensado rounded-full px-2 py-0.5 text-[0.8125rem] tabular-nums transition-colors ${activa ? 'bg-tinta font-black text-arena' : 'font-semibold text-roca'}`}
                    >
                      {u === 'metrico' ? tb.largoCm : tb.largo}
                    </span>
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
              <p className="font-display text-[1.5rem] font-extrabold leading-tight">{nombreTabla(tabla, u)}</p>
              {tabla.unidades.some((u) => u.foto) && (
                <p className="text-[0.875rem] text-roca">{tabla.unidades.length} {tabla.unidades.length === 1 ? t('diseño') : t('diseños')}</p>
              )}
            </div>
          </div>
          <p className="text-[0.9375rem] text-tinta">
            {u === 'metrico' ? `${tabla.largoCm} × ${tabla.anchoCm} cm` : tabla.largo}, {tabla.litros} L. <Comparacion tabla={tabla} className="font-semibold" />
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
