import { Link } from 'react-router-dom';
import { CONDICIONES } from '../data';
import { useIdioma } from '../i18n/idioma';
import { CapaOla } from './Olas';
import { btnPrimario, btnSecundario, Etiqueta } from './ui';

// Portada "Sol de enero": el sol de la marca sale desde el mar.
// El texto va en el flujo normal y el mar es un bloque propio al final, así nunca tapa botones.
export function HeroSol() {
  const { t } = useIdioma();
  return (
    <section className="relative isolate flex min-h-[72svh] flex-col overflow-hidden border-b border-linea bg-arena">
      {/* Sol: sube desde el mar una sola vez al cargar. Su parte baja queda oculta por el mar. */}
      <div
        aria-hidden="true"
        className="sol-sube pointer-events-none absolute -right-[20vw] bottom-28 -z-0 aspect-square w-[88vw] max-w-[600px] rounded-full bg-sol md:-right-[4vw] md:bottom-44 md:w-[52vw]"
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-16 pt-14 md:pt-24">
        <Etiqueta>{t('Temporada 2026 · La Puntilla, Pichilemu')}</Etiqueta>
        <h1 className="mt-5 max-w-3xl font-display text-[3rem] font-extrabold leading-[0.95] tracking-[-0.035em] text-tinta sm:text-[4.5rem] md:text-[5.75rem]">
          {t('Tablas con alma para olas de agua fría.')}
        </h1>
        <p className="mt-6 max-w-lg text-[1.125rem] leading-[1.6] text-tinta">
          {t('Arrienda tu quiver o aprende a leer el mar en Pichilemu. Tablas revisadas, trajes sellados y clases con instructores que explican cada paso.')}
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link to="/tablas" className={btnPrimario}>{t('Explorar quiver en arriendo')}</Link>
          <Link to="/escuela" className={btnSecundario}>{t('Ver programas de escuela')}</Link>
        </div>
      </div>

      {/* Mar: bloque propio al final de la portada, con cresta animada */}
      <div className="relative mt-auto h-36 bg-cochayuyo md:h-48">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-7 h-14 overflow-hidden md:-top-9 md:h-20">
          <CapaOla color="#1F4A3D" duracion={16} />
        </div>
        <p className="relative z-10 mx-auto max-w-6xl px-4 pt-10 text-[0.9375rem] font-semibold text-arena md:pt-12">
          {t('Agua')} {CONDICIONES.agua} · {t('traje')} {CONDICIONES.traje}
        </p>
      </div>
    </section>
  );
}
