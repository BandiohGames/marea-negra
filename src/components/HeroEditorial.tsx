import { Link } from 'react-router-dom';
import { CONDICIONES } from '../data';
import { useIdioma } from '../i18n/idioma';
import { btnPrimario, btnSecundario, Etiqueta } from './ui';

// Portada editorial costera: texto y foto a sangre, con datos del mar en una franja de líneas finas.
export function HeroEditorial() {
  const { t } = useIdioma();
  const datos = [
    { etiqueta: t('Agua'), valor: CONDICIONES.agua },
    { etiqueta: t('Traje'), valor: t(CONDICIONES.traje) },
    { etiqueta: t('Abierto'), valor: CONDICIONES.horario },
  ];

  return (
    <section className="border-b border-tinta">
      <div className="mx-auto grid max-w-6xl lg:grid-cols-[1.05fr_1fr] lg:items-stretch">
        <div className="flex flex-col justify-end gap-8 px-4 pb-14 pt-14 lg:pb-20 lg:pr-12 lg:pt-24">
          <Etiqueta>{t('Temporada 2026 · Costa de ejemplo')}</Etiqueta>
          <h1 className="font-display text-[3rem] font-extrabold leading-[0.95] tracking-[-0.035em] text-tinta sm:text-[4.5rem] md:text-[5.5rem]">
            {t('Tablas con alma para olas de agua fría.')}
          </h1>
          <p className="max-w-lg text-[1.125rem] leading-[1.6] text-roca">
            {t('Arrienda tu quiver o aprende a leer el mar en la costa de ejemplo. Tablas revisadas, trajes sellados y clases con instructores que explican cada paso.')}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link to="/tablas" className={btnPrimario}>{t('Explorar quiver en arriendo')}</Link>
            <Link to="/escuela" className={btnSecundario}>{t('Ver programas de escuela')}</Link>
          </div>
        </div>

        <figure className="relative m-0 flex min-h-[60svh] flex-col bg-cochayuyo lg:min-h-0">
          <img
            src="/fotos/tabla-playa.jpg"
            alt={t('Tabla de surf sobre la playa')}
            className="h-full min-h-[60svh] w-full flex-1 object-cover object-[80%_95%] lg:min-h-0"
            width={1400}
            height={2100}
            fetchPriority="high"
          />
          <figcaption className="border-t border-tinta bg-arena px-4 py-3 text-[0.8125rem] text-roca">
            {t('Foto de ejemplo')}
          </figcaption>
        </figure>
      </div>

      <div className="bg-cochayuyo text-arena">
      <dl className="mx-auto grid max-w-6xl grid-cols-1 sm:grid-cols-3">
        {datos.map((d, i) => (
          <div key={d.etiqueta} className={`px-4 py-5 ${i > 0 ? 'sm:border-l sm:border-arena/30' : ''} ${i > 0 ? 'border-t border-arena/30 sm:border-t-0' : ''}`}>
            <dt className="text-[0.8125rem] font-semibold text-sol">{d.etiqueta}</dt>
            <dd className="mt-1 text-[1.0625rem] font-semibold text-arena">{d.valor}</dd>
          </div>
        ))}
      </dl>
      </div>
    </section>
  );
}
