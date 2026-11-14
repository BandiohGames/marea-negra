import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PIZARRA, TABLAS, type NivelSurf } from '../data';
import { useIdioma } from '../i18n/idioma';
import { nombreTabla, useEstatura, useUnidades } from '../lib/estatura';
import { TuYLaTabla } from './Silueta';
import { btnPrimario, Comparacion, Segmentos } from './ui';

const NIVELES: readonly (readonly [NivelSurf, string])[] = [
  ['Principiante', 'Principiante'],
  ['Intermedio', 'Intermedio'],
  ['Avanzado', 'Avanzado'],
];

// "La pizarra de hoy": reemplaza a los clásicos "tres pasos". Es lo primero que mira un turista
// (¿hay olas?, ¿a qué hora?, ¿qué me pongo?) y además conecta con el rack: la tabla del día
// se compara con tu estatura.
export function PizarraDelDia() {
  const { t, locale } = useIdioma();
  const u = useUnidades();
  const estatura = useEstatura();
  const [nivel, setNivel] = useState<NivelSurf>('Principiante');
  const decimal = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const imperial = u === 'imperial';

  const olas = imperial ? `${Math.round(PIZARRA.olas.alturaM * 3.281)} ft` : `${decimal.format(PIZARRA.olas.alturaM)} m`;
  const viento = imperial ? `${Math.round(PIZARRA.viento.kmh * 0.6214)} mph` : `${PIZARRA.viento.kmh} km/h`;
  const agua = imperial ? `${Math.round(PIZARRA.aguaC * 1.8 + 32)} °F` : `${PIZARRA.aguaC} °C`;
  const tabla = TABLAS.find((tb) => tb.slug === PIZARRA.recomendadas[nivel]) ?? TABLAS[0];

  const datos = [
    { etiqueta: t('Olas'), valor: olas, detalle: t('Período {s} s, del {dir}').replace('{s}', String(PIZARRA.olas.periodoS)).replace('{dir}', PIZARRA.olas.direccion) },
    { etiqueta: t('Viento'), valor: viento, detalle: `${t('Del {dir}').replace('{dir}', PIZARRA.viento.direccion)}. ${t(PIZARRA.viento.nota)}` },
    { etiqueta: t('Marea alta'), valor: PIZARRA.mareaAlta.hora, detalle: t('Baja a las {hora}').replace('{hora}', PIZARRA.mareaBaja.hora) },
    { etiqueta: t('Agua'), valor: agua, detalle: t('Lycra recomendada, UV {n} (muy alto)').replace('{n}', String(PIZARRA.uv)) },
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 md:py-20" aria-labelledby="titulo-pizarra">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <h2 id="titulo-pizarra" className="font-display text-[1.875rem] font-extrabold leading-[1.05] tracking-[-0.025em] md:text-[2.5rem]">
          {t('La pizarra de hoy')}
        </h2>
        <p className="ancho-condensado text-[0.9375rem] font-semibold text-roca">
          {t('Actualizada hoy a las {hora} por el equipo. Datos de demostración.').replace('{hora}', PIZARRA.actualizada)}
        </p>
      </div>

      <div data-revelar className="mt-8 grid gap-6 rounded-3xl bg-tinta p-4 text-arena sm:p-5 md:p-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        {/* Condiciones, escritas "con tiza" */}
        <div className="flex min-w-0 flex-col">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-7 sm:gap-x-6">
            {datos.map((d) => (
              <div key={d.etiqueta} className="min-w-0 border-t border-dashed border-arena/30 pt-3">
                <dt className="ancho-condensado text-[0.9375rem] font-bold text-sol">{d.etiqueta}</dt>
                <dd className="ancho-max mt-1 whitespace-nowrap text-[1.5rem] font-black leading-none tracking-[-0.02em] sm:text-[2rem] md:text-[2.5rem]">{d.valor}</dd>
                <dd className="mt-2 text-[0.875rem] leading-snug text-arena/75">{d.detalle}</dd>
              </div>
            ))}
          </dl>
          <figure className="mt-8 border-l-4 border-sol pl-4">
            <figcaption className="ancho-condensado text-[0.875rem] font-bold text-sol">{t('Nota del instructor')}</figcaption>
            <blockquote className="mt-1 text-[1rem] italic leading-relaxed text-arena/90">{t(PIZARRA.nota)}</blockquote>
          </figure>
        </div>

        {/* La tabla de hoy: tarjeta clara "clavada" en el pizarrón */}
        <div className="flex min-w-0 flex-col rounded-2xl bg-espuma p-4 text-tinta sm:p-5">
          <p className="font-display text-[1.25rem] font-extrabold">{t('La tabla de hoy')}</p>
          <p className="text-[0.875rem] text-roca">{t('Según tu nivel')}</p>
          <Segmentos nombre="nivel-pizarra" valor={nivel} opciones={NIVELES} onChange={setNivel} />
          <div className="mt-5 flex items-end gap-4">
            {/* Caja fija para que el texto no salte al cambiar de tabla */}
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
    </section>
  );
}
