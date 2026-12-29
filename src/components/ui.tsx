import { useId, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus } from 'lucide-react';
import { useIdioma } from '../i18n/idioma';
import type { Programa, Tabla } from '../data';
import {
  aPiesPulgadas,
  CM_POR_PULGADA,
  ESTATURA_MAX,
  ESTATURA_MIN,
  fijarEstatura,
  fijarUnidades,
  formatoLargo,
  textoComparacion,
  useEstatura,
  useUnidades,
  variantesComparacion,
  type Unidades,
} from '../lib/estatura';

/**
 * Campo numérico que deja escribir tranquilo: mientras tiene el foco no se pisa con el valor
 * externo, así escribir "1", "17", "178" no salta al mínimo en el primer dígito.
 * Solo avisa con `onValor` cuando lo escrito está dentro de [min, max].
 */
export function CampoNumero({
  id,
  valor,
  min,
  max,
  onValor,
  className = '',
  ...resto
}: {
  id?: string;
  valor: number | '';
  min: number;
  max: number;
  onValor: (n: number) => void;
  className?: string;
  'aria-label'?: string;
  placeholder?: string;
}) {
  const [borrador, setBorrador] = useState<string | null>(null);
  return (
    <input
      id={id}
      type="number"
      inputMode="numeric"
      min={min}
      max={max}
      value={borrador ?? String(valor)}
      onFocus={(e) => { setBorrador(String(valor)); e.target.select(); }}
      onChange={(e) => {
        setBorrador(e.target.value);
        const n = Number(e.target.value);
        if (e.target.value !== '' && n >= min && n <= max) onValor(n);
      }}
      onBlur={() => setBorrador(null)}
      onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
      className={`[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${className}`}
      {...resto}
    />
  );
}

/**
 * Cambio de unidades: hace de sufijo del campo ("cm | ft", "kg | lb").
 * La elección vale para todo el sitio y se recuerda.
 */
export function SelectorUnidades({ metrico, imperial }: { metrico: string; imperial: string }) {
  const { t } = useIdioma();
  const u = useUnidades();
  const boton = (valor: Unidades, texto: string) => (
    <button
      type="button"
      aria-pressed={u === valor}
      onClick={() => fijarUnidades(valor)}
      className={`min-h-10 min-w-10 rounded px-2.5 text-[0.8125rem] font-bold transition-colors ${u === valor ? 'bg-tinta text-arena' : 'text-roca hover:text-tinta'}`}
    >
      {texto}
    </button>
  );
  return (
    <span role="group" aria-label={t('Unidades')} className="inline-flex shrink-0 items-center rounded-md border border-linea bg-espuma p-0.5">
      {boton('metrico', metrico)}
      {boton('imperial', imperial)}
    </span>
  );
}

const campoChico =
  'h-10 rounded-md border border-linea bg-espuma px-1 text-center text-[1rem] font-bold tabular-nums text-tinta focus:border-tinta';

/** Control de tu estatura. Es la misma en todo el sitio: moverlo aquí cambia todas las comparaciones. */
export function ControlEstatura({ className = '' }: { className?: string }) {
  const { t } = useIdioma();
  const estatura = useEstatura();
  const u = useUnidades();
  const idCampo = useId();
  const { pies, pulgadas } = aPiesPulgadas(estatura);
  const desdeImperial = (p: number, pul: number) => fijarEstatura((p * 12 + pul) * CM_POR_PULGADA);

  return (
    // En celular la etiqueta va en su propia línea: etiqueta + barra + número + cm|ft no caben en 360 px.
    <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.9375rem] font-semibold ${className}`}>
      <label htmlFor={idCampo} className="ancho-condensado mr-1 basis-full whitespace-nowrap text-roca sm:basis-auto">{t('Tu estatura')}</label>
      <input
        type="range"
        min={ESTATURA_MIN}
        max={ESTATURA_MAX}
        value={estatura}
        onChange={(e) => fijarEstatura(Number(e.target.value))}
        className="h-11 w-full min-w-0 flex-1 accent-copihue"
        aria-label={t('Tu estatura')}
        aria-valuetext={formatoLargo(estatura, u)}
      />
      {u === 'metrico' ? (
        <CampoNumero id={idCampo} valor={estatura} min={ESTATURA_MIN} max={ESTATURA_MAX} onValor={fijarEstatura} className={`${campoChico} w-[3.75rem]`} />
      ) : (
        <span className="flex shrink-0 items-center gap-0.5">
          <CampoNumero id={idCampo} aria-label={t('Pies')} valor={pies} min={3} max={6} onValor={(p) => desdeImperial(p, pulgadas)} className={`${campoChico} w-9`} />
          <span className="text-roca">'</span>
          <CampoNumero aria-label={t('Pulgadas')} valor={pulgadas} min={0} max={11} onValor={(pul) => desdeImperial(pies, pul)} className={`${campoChico} w-10`} />
          <span className="text-roca">"</span>
        </span>
      )}
      <SelectorUnidades metrico="cm" imperial="ft" />
    </div>
  );
}

/** "Mide 74 cm más que tú", con el espacio reservado para que no salte al mover la estatura. */
export function Comparacion({ tabla, className = '' }: { tabla: Tabla; className?: string }) {
  const { t } = useIdioma();
  const estatura = useEstatura();
  const u = useUnidades();
  return (
    <AnchoEstable variantes={variantesComparacion(t, u)} className={className}>
      {textoComparacion(t, tabla.largoCm, estatura, u)}
    </AnchoEstable>
  );
}

// Jerarquía de formas: todo lo recto lleva la misma esquina corta (rounded-md);
// el círculo queda para lo que es redondo de verdad: iconos sueltos, perillas y marcadores.
export const btnPrimario =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-copihue px-6 text-[0.9375rem] font-bold text-espuma transition-colors hover:bg-copihue-oscuro disabled:cursor-not-allowed disabled:opacity-50';
export const btnSecundario =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-md border-2 border-tinta px-6 text-[0.9375rem] font-bold text-tinta transition-colors hover:bg-tinta hover:text-arena disabled:cursor-not-allowed disabled:opacity-50';
export const btnTexto =
  'inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-bold text-tinta underline decoration-2 underline-offset-[6px] hover:decoration-copihue';
export const campo =
  'mt-2 w-full min-h-12 rounded-md border border-linea bg-espuma px-4 text-[1rem] text-tinta placeholder:text-roca focus:border-tinta disabled:opacity-60';
export const panel = 'rounded-md border border-linea bg-espuma';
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

/**
 * Reserva el espacio (ancho y alto) de la más grande de sus `variantes`, para que
 * cambiar de una a otra no empuje nada. Las variantes quedan invisibles en la misma celda.
 */
export function AnchoEstable({ variantes, children, className = '' }: { variantes: ReactNode[]; children: ReactNode; className?: string }) {
  return (
    <span className={`inline-grid ${className}`}>
      {variantes.map((v, i) => (
        <span key={i} aria-hidden="true" className="invisible pointer-events-none col-start-1 row-start-1">{v}</span>
      ))}
      <span className="col-start-1 row-start-1">{children}</span>
    </span>
  );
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
    'inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-tinta text-tinta transition-colors hover:bg-tinta hover:text-arena disabled:cursor-not-allowed disabled:border-linea disabled:text-linea disabled:hover:bg-transparent';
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
    <div className="mt-2 grid grid-flow-col gap-1 rounded-md border border-tinta p-1" style={{ gridAutoColumns: '1fr' }}>
      {opciones.map(([v, l]) => (
        <label
          key={v}
          className={`flex min-h-11 min-w-0 cursor-pointer items-center justify-center rounded px-2 text-center text-[0.875rem] font-bold sm:px-3 sm:text-[0.9375rem] transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 ${valor === v ? 'bg-tinta text-arena' : 'text-tinta hover:bg-arena-profunda'}`}
        >
          <input type="radio" name={nombre} value={v} checked={valor === v} onChange={() => onChange(v)} className="sr-only" />
          {t(l)}
        </label>
      ))}
    </div>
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
        <p className="text-[1.125rem] font-bold text-tinta">{precio(programa.precioBrl)} <span className="text-[0.8125rem] font-normal text-roca">{t('por persona')}</span></p>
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
    <div className="rounded-md border-2 border-dashed border-linea p-10 text-center">
      <Encabezado className="font-display text-xl font-extrabold text-tinta">{t(titulo)}</Encabezado>
      <p className="mt-2 text-roca">{t(texto)}</p>
    </div>
  );
}

export function AlertaError({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="rounded-md border-l-4 border-peligro bg-espuma p-4 text-[0.9375rem] text-peligro">
      {children}
    </div>
  );
}

