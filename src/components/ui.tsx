import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useIdioma } from '../i18n/idioma';
import type { Programa, Tabla } from '../data';
import { OlaTarjeta } from './Olas';

export const btnPrimario =
  'inline-flex min-h-12 items-center justify-center bg-copihue px-6 text-[0.875rem] font-semibold text-espuma transition-colors hover:bg-copihue-oscuro disabled:cursor-not-allowed disabled:opacity-50';
export const btnSecundario =
  'inline-flex min-h-12 items-center justify-center border border-tinta px-6 text-[0.875rem] font-semibold text-tinta transition-colors hover:bg-arena-profunda';
export const campo =
  'mt-2 w-full min-h-12 border border-linea bg-espuma px-4 text-[1rem] text-tinta placeholder:text-roca focus:border-tinta';

export function Etiqueta({ children }: { children: ReactNode }) {
  return <p className="text-[0.875rem] font-semibold text-cochayuyo">{children}</p>;
}

export function Titulo({ children, className = '', as = 'h2' }: { children: ReactNode; className?: string; as?: 'h1' | 'h2' }) {
  const Etiqueta = as;
  return (
    <Etiqueta className={`font-display text-[1.75rem] font-bold leading-[1.15] tracking-[-0.02em] text-tinta md:text-[2.25rem] ${className}`}>
      {children}
    </Etiqueta>
  );
}

export function Seccion({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section className={`mx-auto max-w-6xl px-4 py-16 md:py-24 ${className}`}>{children}</section>
  );
}

// Silueta de tabla: forma de almendra con quilla central. Es un dibujo, no una foto.
export function SiluetaTabla({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 60" className={className} aria-hidden="true" focusable="false">
      <path d="M4 30 C 40 4, 160 4, 196 30 C 160 56, 40 56, 4 30 Z" fill="#FCF5E9" stroke="#1B1A18" strokeWidth="1.5" />
      <path d="M14 30 L186 30" stroke="#1B1A18" strokeWidth="0.75" strokeDasharray="3 3" opacity="0.5" />
    </svg>
  );
}

// Foto de la tabla (de ejemplo, no del modelo exacto) con la silueta de respaldo.
export function PanelTabla({ tabla, altura = 'h-44', conOla = false }: { tabla: Tabla; altura?: string; conOla?: boolean }) {
  const { t } = useIdioma();
  return (
    <div className={`relative overflow-hidden ${altura}`} style={{ backgroundColor: tabla.acento }}>
      <img
        src={tabla.foto}
        alt=""
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
      />
      {conOla && <OlaTarjeta />}
      <span className="absolute bottom-2 right-2 bg-espuma/90 px-2 py-0.5 text-[0.6875rem] font-semibold text-roca">
        {t('Foto de ejemplo')}
      </span>
    </div>
  );
}

export function TarjetaTabla({ tabla }: { tabla: Tabla }) {
  const { t, clp } = useIdioma();
  return (
    <Link
      to={`/tablas/${tabla.slug}`}
      className="group flex flex-col border border-linea bg-espuma transition-colors hover:border-tinta"
    >
      <PanelTabla tabla={tabla} conOla />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[1.125rem] font-bold leading-[1.3] text-tinta">{tabla.nombre}</h3>
          {tabla.stock === 1 && (
            <span className="shrink-0 text-[0.8125rem] font-semibold text-aviso">{t('Última unidad')}</span>
          )}
        </div>
        <p className="text-[0.875rem] text-roca">
          {tabla.largo} · {tabla.litros} L · {t(tabla.nivel)}
        </p>
        <p className="mt-auto pt-2 text-[0.9375rem] text-roca">
          {t('Desde')} <span className="font-semibold text-tinta">{clp(tabla.precioMedioDia)}</span> {t('por medio día')}
        </p>
        <span className="text-[0.875rem] font-semibold text-cochayuyo underline-offset-4 group-hover:underline">
          {t('Ver ficha')} →
        </span>
      </div>
    </Link>
  );
}

export function TarjetaPrograma({ programa }: { programa: Programa }) {
  const { t, clp } = useIdioma();
  const modalidad = t(programa.modalidad);
  const alumnos = programa.maxAlumnos === 1 ? t('alumno') : t('alumnos');
  return (
    <article className="flex flex-col border border-linea bg-espuma p-6">
      <p className="text-[0.875rem] text-roca">
        {modalidad} · {programa.duracionMin} min · {t('máx.')} {programa.maxAlumnos} {alumnos}
      </p>
      <h2 className="mt-3 text-[1.25rem] font-bold leading-[1.3] text-tinta">{t(programa.nombre)}</h2>
      <p className="mt-2 text-[0.9375rem] text-roca">{t(programa.resumen)}</p>
      <p className="mt-5 text-[0.875rem] font-semibold text-cochayuyo">{t('Nivel')}: {t(programa.nivel)}</p>
      <div className="mt-auto flex items-end justify-between gap-4 border-t border-linea pt-5">
        <p className="text-[1.125rem] font-semibold text-tinta">{clp(programa.precioClp)}</p>
        <Link to={`/reservar?tipo=clase&ref=${programa.slug}`} className={btnPrimario}>
          {t('Reservar clase')}
        </Link>
      </div>
    </article>
  );
}

export function EstadoVacio({ titulo, texto, as = 'p' }: { titulo: string; texto: string; as?: 'p' | 'h1' | 'h2' }) {
  const { t } = useIdioma();
  const Encabezado = as;
  return (
    <div className="border border-dashed border-linea p-10 text-center">
      <Encabezado className="font-display text-xl font-bold text-tinta">{t(titulo)}</Encabezado>
      <p className="mt-2 text-roca">{t(texto)}</p>
    </div>
  );
}

export function AlertaError({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="border-l-4 border-peligro bg-espuma p-4 text-[0.9375rem] text-peligro">
      {children}
    </div>
  );
}

export function Migaja({ items }: { items: { to?: string; label: string }[] }) {
  const { t } = useIdioma();
  return (
    <nav aria-label={t('Ruta de navegación')} className="text-[0.875rem] text-roca">
      <ol className="flex flex-wrap gap-2">
        {items.map((it, i) => (
          <li key={it.label} className="flex gap-2">
            {it.to && i < items.length - 1 ? (
              <Link to={it.to} className="underline-offset-4 hover:underline">{t(it.label)}</Link>
            ) : (
              <span aria-current="page" className="text-tinta">{t(it.label)}</span>
            )}
            {i < items.length - 1 && <span aria-hidden="true">/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
