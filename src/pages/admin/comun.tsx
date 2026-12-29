import type { Estado } from '../../lib/reservas';
import { useIdioma } from '../../i18n/idioma';

// Utilidades del panel del dueño. Las fechas siguen el idioma elegido en el panel
// (AdminPage llama a fijarLocalePanel en cada render, antes que sus hijos).
let LOCALE_PANEL = 'es-CL';
export const fijarLocalePanel = (locale: string) => {
  LOCALE_PANEL = locale;
};

export const fecha = (iso: string, opciones: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString(LOCALE_PANEL, opciones);

export const diaSemana = (iso: string) => fecha(iso, { weekday: 'short', day: 'numeric', month: 'short' });

export const ESTADOS: Estado[] = ['PENDIENTE', 'CONFIRMADA', 'ACTIVA', 'COMPLETADA', 'CANCELADA'];

export const NOMBRE_ESTADO: Record<Estado, string> = {
  PENDIENTE: 'Pendiente',
  CONFIRMADA: 'Confirmada',
  ACTIVA: 'En curso',
  COMPLETADA: 'Completada',
  CANCELADA: 'Cancelada',
};

/** Etiqueta de estado: ícono + texto, nunca solo color. */
export function EtiquetaEstado({ estado }: { estado: Estado }) {
  const { t } = useIdioma();
  const estilos: Record<Estado, string> = {
    PENDIENTE: 'text-aviso',
    CONFIRMADA: 'text-[#005f71]',
    ACTIVA: 'text-tinta',
    COMPLETADA: 'text-roca',
    CANCELADA: 'text-peligro',
  };
  const icono: Record<Estado, string> = { PENDIENTE: '◷', CONFIRMADA: '✓', ACTIVA: '●', COMPLETADA: '✓', CANCELADA: '✕' };
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap text-[0.8125rem] font-bold ${estilos[estado]}`}>
      <span aria-hidden="true">{icono[estado]}</span>
      {t(NOMBRE_ESTADO[estado])}
    </span>
  );
}

export function Tarjeta({ titulo, accion, children, className = '' }: { titulo?: string; accion?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-md border border-linea bg-espuma p-4 md:p-5 ${className}`}>
      {(titulo || accion) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          {titulo && <h2 className="font-display text-[1.0625rem] font-extrabold text-tinta">{titulo}</h2>}
          {accion}
        </div>
      )}
      {children}
    </section>
  );
}

/** Botones tipo segmento compactos para filtros (rango de fechas, etc.). */
export function Filtro<T extends string | number>({ valor, opciones, onCambio, etiqueta }: {
  valor: T;
  opciones: readonly (readonly [T, string])[];
  onCambio: (v: T) => void;
  etiqueta: string;
}) {
  const { t } = useIdioma();
  return (
    <div role="group" aria-label={etiqueta} className="flex rounded-md border border-linea bg-espuma p-0.5 md:inline-flex">
      {opciones.map(([v, nombre]) => (
        <button
          key={String(v)}
          type="button"
          aria-pressed={valor === v}
          onClick={() => onCambio(v)}
          className={`min-h-11 flex-1 whitespace-nowrap rounded px-3 md:min-h-9 md:flex-none text-[0.8125rem] font-bold transition-colors ${valor === v ? 'bg-tinta text-arena' : 'text-roca hover:text-tinta'}`}
        >
          {t(nombre)}
        </button>
      ))}
    </div>
  );
}

/** Qué significa cada estado, en el orden en que avanza una reserva. */
export function GuiaEstados() {
  const { t } = useIdioma();
  const pasos: [Estado, string][] = [
    ['PENDIENTE', 'la pidió el cliente; falta que el local la confirme'],
    ['CONFIRMADA', 'el local la confirmó (por WhatsApp)'],
    ['ACTIVA', 'retiró la tabla o está en la clase'],
    ['COMPLETADA', 'devolvió la tabla o terminó la clase'],
  ];
  return (
    <ol className="space-y-2 rounded-md bg-espuma px-4 py-3 text-[0.8125rem] text-roca md:flex md:flex-wrap md:items-center md:gap-x-2 md:gap-y-2 md:space-y-0">
      {pasos.map(([e, texto], i) => (
        <li key={e} className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-baseline gap-2 md:flex md:items-center">
          {i > 0 && <span aria-hidden="true" className="hidden text-roca/60 md:inline">→</span>}
          <EtiquetaEstado estado={e} />
          <span>{t(texto)}</span>
        </li>
      ))}
    </ol>
  );
}
