import { TABLAS } from '../data.ts';

// Tipos y cálculos de reservas que comparten la web y el servidor. Los datos viven en PostgreSQL.

export type Estado = 'PENDIENTE' | 'CONFIRMADA' | 'ACTIVA' | 'COMPLETADA' | 'CANCELADA';

export interface Reserva {
  codigo: string;
  tipo: 'arriendo' | 'clase';
  creadaEn: string;
  estado: Estado;
  referencia: string; // slug de tabla o programa
  referenciaNombre: string;
  nombre: string;
  email: string;
  telefono: string;
  fechaInicio: string; // YYYY-MM-DD
  fechaFin: string;
  // arriendo
  /** Unidad física arrendada (id dentro del modelo) y su nombre de diseño. */
  unidad?: string;
  unidadNombre?: string;
  modo?: 'medio' | 'dias';
  dias?: number;
  traje?: boolean;
  tallaTraje?: string;
  botines?: boolean;
  // clase
  horario?: string;
  participantes?: number;
  nivel?: string;
  necesitaEquipo?: boolean;
  total: number;
  notas: string;
}

/** Una tabla física ocupada entre dos fechas (inclusive), sin decir por quién. */
export interface Ocupacion {
  slug: string;
  unidad: string;
  inicio: string;
  fin: string;
}
/** Lugares tomados en un bloque de clase. */
export interface BloqueOcupado {
  programa: string;
  fecha: string;
  horario: string;
  ocupados: number;
}
export interface Disponibilidad {
  hoy: string;
  ocupadas: Ocupacion[];
  bloques: BloqueOcupado[];
}

// Fecha local en formato YYYY-MM-DD (toISOString usa UTC y puede cambiar de día de noche).
export function aIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

// El día del negocio es el de la playa (Brasil), esté donde esté el visitante o el servidor.
export function hoyISO(ahora = new Date()): string {
  return ahora.toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
}
/** Hora de la playa, "HH:MM". */
export function horaPlaya(ahora = new Date()): string {
  return ahora.toLocaleTimeString('en-GB', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
}

// Fechas inclusivas: el arriendo de 3 días desde el 10 ocupa 10, 11 y 12.
export function fechaFinDe(inicio: string, dias: number): string {
  const d = new Date(`${inicio}T12:00:00`);
  d.setDate(d.getDate() + Math.max(0, dias - 1));
  return aIso(d);
}

/** Unidades de un modelo que siguen libres en un rango. Orienta en pantalla: la última palabra es de la base. */
export function unidadesLibres(ocupadas: Ocupacion[], slug: string, inicio: string, fin: string): string[] {
  const tabla = TABLAS.find((t) => t.slug === slug);
  if (!tabla) return [];
  const tomadas = new Set(ocupadas.filter((o) => o.slug === slug && inicio <= o.fin && fin >= o.inicio).map((o) => o.unidad));
  return tabla.unidades.map((u) => u.id).filter((id) => !tomadas.has(id));
}
