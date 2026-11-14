import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus } from 'lucide-react';
import { useIdioma } from '../i18n/idioma';
import type { Programa, Tabla } from '../data';
import { SiluetaHorizontal } from './Silueta';

// Jerarquía de formas: las acciones son redondas como la nariz de una tabla (pill),
// los campos tienen esquina suave y los paneles una esquina algo mayor.
export const btnPrimario =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-copihue px-6 text-[0.9375rem] font-bold text-espuma transition-colors hover:bg-copihue-oscuro disabled:cursor-not-allowed disabled:opacity-50';
export const btnSecundario =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-tinta px-6 text-[0.9375rem] font-bold text-tinta transition-colors hover:bg-tinta hover:text-arena disabled:cursor-not-allowed disabled:opacity-50';
export const btnTexto =
  'inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-bold text-tinta underline decoration-2 underline-offset-[6px] hover:decoration-copihue';
export const campo =
  'mt-2 w-full min-h-12 rounded-lg border border-linea bg-espuma px-4 text-[1rem] text-tinta placeholder:text-roca focus:border-tinta disabled:opacity-60';
export const panel = 'rounded-2xl border border-linea bg-espuma';
export const etiquetaCampo = 'text-[0.875rem] font-semibold text-roca';

export function Etiqueta({ children }: { children: ReactNode }) {
  return <p className="ancho-condensado text-[0.9375rem] font-bold text-cochayuyo">{children}</p>;
}

export function Titulo({ children, className = '', as = 'h2' }: { children: ReactNode; className?: string; as?: 'h1' | 'h2' }) {
  const Etiqueta = as;
  return (
    <Etiqueta className={`font-display text-[1.875rem] font-extrabold leading-[1.05] tracking-[-0.025em] text-tinta md:text-[2.5rem] ${className}`}>
      {children}
    </Etiqueta>
  );
}

export function Seccion({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`mx-auto max-w-6xl px-4 py-14 md:py-20 ${className}`}>{children}</section>;
}

/** Selector de cantidad con botones − y +. Evita el campo numérico, que en móvil se borra al escribir. */
export function Contador({
  id,
  valor,
  min,
  max,
  onChange,
  disabled = false,
  sufijo,
}: {
  id: string;
  valor: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  disabled?: boolean;
  sufijo?: string;
}) {
  const { t } = useIdioma();
  const boton =
    'inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-tinta text-tinta transition-colors hover:bg-tinta hover:text-arena disabled:cursor-not-allowed disabled:border-linea disabled:text-linea disabled:hover:bg-transparent';
  return (
    <div className="mt-2 flex items-center gap-3">
      <button type="button" className={boton} onClick={() => onChange(Math.max(min, valor - 1))} disabled={disabled || valor <= min} aria-label={t('Restar')} aria-controls={id}>
        <Minus size={18} aria-hidden="true" />
      </button>
      <output id={id} aria-live="polite" className={`min-w-16 text-center text-[1.125rem] font-bold tabular-nums ${disabled ? 'text-roca' : ''}`}>
        {valor}{sufijo ? ` ${sufijo}` : ''}
      </output>
      <button type="button" className={boton} onClick={() => onChange(Math.min(max, valor + 1))} disabled={disabled || valor >= max} aria-label={t('Sumar')} aria-controls={id}>
        <Plus size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

/** Botones tipo segmento (radio). */
export function Segmentos<T extends string>({
  nombre,
  valor,
  opciones,
  onChange,
}: {
  nombre: string;
  valor: T;
  opciones: readonly (readonly [T, string])[];
  onChange: (v: T) => void;
}) {
  const { t } = useIdioma();
  return (
    <div className="mt-2 grid grid-flow-col gap-1 rounded-full border border-tinta p-1" style={{ gridAutoColumns: '1fr' }}>
      {opciones.map(([v, l]) => (
        <label
          key={v}
          className={`flex min-h-11 cursor-pointer items-center justify-center rounded-full px-3 text-center text-[0.9375rem] font-bold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 ${valor === v ? 'bg-tinta text-arena' : 'text-tinta hover:bg-arena-profunda'}`}
        >
          <input type="radio" name={nombre} value={v} checked={valor === v} onChange={() => onChange(v)} className="sr-only" />
          {t(l)}
        </label>
      ))}
    </div>
  );
}

export function TarjetaTabla({ tabla }: { tabla: Tabla }) {
  const { t, precio } = useIdioma();
  return (
    <Link
      to={`/tablas/${tabla.slug}`}
      className="group flex flex-col rounded-2xl border border-linea bg-espuma p-5 transition-colors hover:border-tinta"
    >
      <h3 className="font-display text-[1.125rem] font-extrabold leading-[1.2] text-tinta">{tabla.nombre}</h3>
      {tabla.stock === 1 && (
        <span className="ancho-condensado mt-2 w-fit rounded-full bg-sol px-2.5 py-0.5 text-[0.8125rem] font-bold text-tinta">{t('Última unidad')}</span>
      )}
      {tabla.unidades[0]?.fotoChica ? (
        <div className="mt-4 flex h-52 items-center justify-center overflow-hidden rounded-xl bg-arena">
          <img
            src={tabla.unidades[0].fotoChica}
            alt={`${tabla.nombre}, ${t(tabla.unidades[0].nombre)}`}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain p-2 transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </div>
      ) : (
        <div className="py-5">
          <SiluetaHorizontal tabla={tabla} />
          <p className="mt-2 text-[0.8125rem] text-roca">{t('Foto real pendiente')}</p>
        </div>
      )}
      {tabla.unidades.some((u) => u.fotoChica) && (
        <div className="mt-3 flex items-center gap-2">
          <span className="flex -space-x-2" aria-hidden="true">
            {tabla.unidades.filter((u) => u.fotoChica).map((u) => (
              <img key={u.id} src={u.fotoChica} alt="" loading="lazy" className="h-8 w-8 rounded-full border-2 border-espuma bg-arena object-cover" />
            ))}
          </span>
          <span className="text-[0.875rem] font-semibold text-tinta">
            {tabla.unidades.length} {tabla.unidades.length === 1 ? t('diseño') : t('diseños')}
          </span>
        </div>
      )}
      <p className="mt-3 text-[0.9375rem] text-roca">
        {tabla.largoCm} cm ({tabla.largo}), {tabla.litros} L. {t('Nivel')} {t(tabla.nivel).toLowerCase()}.
      </p>
      <p className="mt-auto flex items-baseline justify-between gap-3 pt-4">
        <span className="text-[0.9375rem] text-roca">
          {t('Desde')} <span className="text-[1.0625rem] font-bold text-tinta">{precio(tabla.precioMedioDia)}</span>
        </span>
        <span className="text-[0.875rem] font-bold text-tinta underline decoration-2 underline-offset-4 group-hover:decoration-copihue">{t('Ver ficha')}</span>
      </p>
    </Link>
  );
}

export function TarjetaPrograma({ programa }: { programa: Programa }) {
  const { t, precio } = useIdioma();
  const modalidad = t(programa.modalidad);
  const alumnos = programa.maxAlumnos === 1 ? t('alumno') : t('alumnos');
  return (
    <article className={`flex flex-col p-6 ${panel}`}>
      <p className="ancho-condensado text-[0.9375rem] font-bold text-cochayuyo">{t(programa.nivel)}</p>
      <h2 className="mt-1 font-display text-[1.375rem] font-extrabold leading-[1.2] text-tinta">{t(programa.nombre)}</h2>
      <p className="mt-1 text-[0.875rem] text-roca">
        {programa.duracionMin} min, {modalidad.toLowerCase()}, {t('máx.')} {programa.maxAlumnos} {alumnos}
      </p>
      <p className="mt-3 text-[0.9375rem] text-roca">{t(programa.resumen)}</p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-6">
        <p className="text-[1.125rem] font-bold text-tinta">{precio(programa.precioClp)} <span className="text-[0.8125rem] font-normal text-roca">{t('por persona')}</span></p>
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
    <div className="rounded-2xl border-2 border-dashed border-linea p-10 text-center">
      <Encabezado className="font-display text-xl font-extrabold text-tinta">{t(titulo)}</Encabezado>
      <p className="mt-2 text-roca">{t(texto)}</p>
    </div>
  );
}

export function AlertaError({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="rounded-lg border-l-4 border-peligro bg-espuma p-4 text-[0.9375rem] text-peligro">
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
