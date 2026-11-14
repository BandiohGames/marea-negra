import { TABLAS } from '../data';

// Almacenamiento de demostración en el navegador (localStorage).
// Es local a este navegador: en producción esto vive en PostgreSQL y el servidor valida el stock.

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

const CLAVE = 'quila-surf-reservas-v1';

function leer(): Reserva[] {
  try {
    const raw = window.localStorage.getItem(CLAVE);
    return raw ? (JSON.parse(raw) as Reserva[]) : [];
  } catch {
    return [];
  }
}

function escribir(lista: Reserva[]) {
  try {
    window.localStorage.setItem(CLAVE, JSON.stringify(lista));
  } catch {
    // Almacenamiento bloqueado o lleno: la demo sigue, pero no se guarda.
  }
}

export function todasLasReservas(): Reserva[] {
  return leer().sort((a, b) => b.creadaEn.localeCompare(a.creadaEn));
}

export function buscarReserva(codigo: string): Reserva | undefined {
  const c = codigo.trim().toUpperCase();
  return leer().find((r) => r.codigo === c);
}

export function actualizarEstado(codigo: string, estado: Estado) {
  escribir(leer().map((r) => (r.codigo === codigo ? { ...r, estado } : r)));
}

function generarCodigo(tipo: 'arriendo' | 'clase', existentes: Set<string>): string {
  const prefijo = tipo === 'arriendo' ? 'QS-ARR' : 'QS-CLS';
  let codigo = '';
  do {
    codigo = `${prefijo}-${Math.floor(1000 + Math.random() * 9000)}`;
  } while (existentes.has(codigo));
  return codigo;
}

// Fecha local en formato YYYY-MM-DD (toISOString usa UTC y puede cambiar de día en Chile de noche).
export function aIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

export function hoyISO(): string {
  return aIso(new Date());
}

// Fechas inclusivas: el arriendo de 3 días desde el 10 ocupa 10, 11 y 12.
export function fechaFinDe(inicio: string, dias: number): string {
  const d = new Date(`${inicio}T12:00:00`);
  d.setDate(d.getDate() + Math.max(0, dias - 1));
  return aIso(d);
}

// Participantes ya inscritos en un programa para una fecha y horario (cupo máximo por bloque).
export function cupoUsado(referencia: string, fecha: string, horario: string): number {
  return leer()
    .filter((r) => r.tipo === 'clase' && r.referencia === referencia && r.fechaInicio === fecha && r.horario === horario && r.estado !== 'CANCELADA')
    .reduce((suma, r) => suma + (r.participantes ?? 1), 0);
}

// Hay traslape si el nuevo rango empieza antes de que termine otro y termina después de que empieza.
export function contarSuperpuestos(
  referencia: string,
  tipo: 'arriendo' | 'clase',
  inicio: string,
  fin: string,
): number {
  return leer().filter(
    (r) =>
      r.tipo === tipo &&
      r.referencia === referencia &&
      r.estado !== 'CANCELADA' &&
      inicio <= r.fechaFin &&
      fin >= r.fechaInicio,
  ).length;
}

/**
 * Unidades de un modelo que siguen libres en un rango de fechas.
 * Las reservas con unidad ocupan esa unidad; las antiguas sin unidad ocupan la primera que quede libre.
 */
export function unidadesLibres(slug: string, inicio: string, fin: string, extra: { unidad?: string }[] = []): string[] {
  const tabla = TABLAS.find((t) => t.slug === slug);
  if (!tabla) return [];
  const libres = tabla.unidades.map((u) => u.id);
  const superpuestas = [
    ...leer().filter((r) => r.tipo === 'arriendo' && r.referencia === slug && r.estado !== 'CANCELADA' && inicio <= r.fechaFin && fin >= r.fechaInicio),
    ...extra,
  ];
  const sinUnidad: number[] = [];
  superpuestas.forEach((r, i) => {
    const k = r.unidad ? libres.indexOf(r.unidad) : -1;
    if (k >= 0) libres.splice(k, 1);
    else sinUnidad.push(i);
  });
  return libres.slice(sinUnidad.length);
}

export type ResultadoGuardado =
  | { ok: true; reserva: Reserva; duplicada: boolean }
  | { ok: false; error: string };

export function guardarReserva(
  datos: Omit<Reserva, 'codigo' | 'creadaEn' | 'estado'>,
  stock?: number,
): ResultadoGuardado {
  const lista = leer();

  // Evita dobles envíos (doble clic, recarga): misma solicitud exacta en los últimos 2 minutos.
  // Compara también fechas y horario, para que dos tablas iguales en fechas distintas no se confundan.
  const reciente = Date.now() - 2 * 60 * 1000;
  const duplicada = lista.find(
    (r) =>
      r.email === datos.email &&
      r.referencia === datos.referencia &&
      r.tipo === datos.tipo &&
      r.fechaInicio === datos.fechaInicio &&
      r.fechaFin === datos.fechaFin &&
      r.horario === datos.horario &&
      r.modo === datos.modo &&
      r.estado !== 'CANCELADA' &&
      new Date(r.creadaEn).getTime() > reciente,
  );
  if (duplicada) return { ok: true, reserva: duplicada, duplicada: true };

  let unidad = datos.unidad;
  let unidadNombre = datos.unidadNombre;
  if (datos.tipo === 'arriendo') {
    const libres = unidadesLibres(datos.referencia, datos.fechaInicio, datos.fechaFin);
    const ocupados = contarSuperpuestos(datos.referencia, 'arriendo', datos.fechaInicio, datos.fechaFin);
    if (libres.length === 0 || (stock !== undefined && ocupados >= stock)) {
      return {
        ok: false,
        error: 'No quedan unidades de esta tabla para esas fechas. Prueba con otro rango de días.',
      };
    }
    if (unidad && !libres.includes(unidad)) {
      return { ok: false, error: 'Esa unidad ya está reservada para esas fechas. Elige otro diseño o cambia las fechas.' };
    }
    // Sin unidad elegida (reserva directa): se asigna la primera libre.
    if (!unidad) unidad = libres[0];
    unidadNombre = TABLAS.find((t) => t.slug === datos.referencia)?.unidades.find((u) => u.id === unidad)?.nombre ?? unidadNombre;
  }

  const reserva: Reserva = {
    ...datos,
    unidad,
    unidadNombre,
    codigo: generarCodigo(datos.tipo, new Set(lista.map((r) => r.codigo))),
    creadaEn: new Date().toISOString(),
    estado: 'PENDIENTE',
  };
  escribir([...lista, reserva]);
  return { ok: true, reserva, duplicada: false };
}
