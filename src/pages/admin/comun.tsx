import type { Estado } from '../../lib/reservas';

// Utilidades del panel del dueño (en español: el panel es para el negocio, no para turistas).

export const fecha = (iso: string, opciones: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('es-CL', opciones);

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
  const estilos: Record<Estado, string> = {
    PENDIENTE: 'bg-sol/30 text-tinta',
    CONFIRMADA: 'bg-[#00869F]/10 text-[#005f71]',
    ACTIVA: 'bg-[#00869F] text-white',
    COMPLETADA: 'bg-arena text-roca',
    CANCELADA: 'bg-peligro/10 text-peligro',
  };
  const icono: Record<Estado, string> = { PENDIENTE: '◷', CONFIRMADA: '✓', ACTIVA: '●', COMPLETADA: '✓', CANCELADA: '✕' };
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[0.75rem] font-bold ${estilos[estado]}`}>
      <span aria-hidden="true">{icono[estado]}</span>
      {NOMBRE_ESTADO[estado]}
    </span>
  );
}

export function Tarjeta({ titulo, accion, children, className = '' }: { titulo?: string; accion?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-linea bg-espuma p-4 md:p-5 ${className}`}>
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
  return (
    <div role="group" aria-label={etiqueta} className="inline-flex rounded-full border border-linea bg-espuma p-0.5">
      {opciones.map(([v, nombre]) => (
        <button
          key={String(v)}
          type="button"
          aria-pressed={valor === v}
          onClick={() => onCambio(v)}
          className={`min-h-9 rounded-full px-3 text-[0.8125rem] font-bold transition-colors ${valor === v ? 'bg-tinta text-arena' : 'text-roca hover:text-tinta'}`}
        >
          {nombre}
        </button>
      ))}
    </div>
  );
}
