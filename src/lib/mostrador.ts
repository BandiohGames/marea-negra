import { api, crear } from './api';
import type { Estado } from './reservas';
import { diasEntre, type Dano, type ReservaPanel, type UnidadPanel } from './simulacion';

// Lógica del mostrador (el trabajador en el local). Los datos son los mismos que ve el dueño en su panel.

export const MAX_DIAS = 7;
export type FormaPago = 'efectivo' | 'pix' | 'tarjeta';

/** Normaliza lo que entrega el escáner o lo que se escribe: "sb 244 a" → "SB-244-A". */
export function normalizarCodigo(texto: string): string {
  const limpio = texto.trim().toUpperCase().replace(/[\s_]+/g, '-').replace(/-+/g, '-');
  const m = limpio.match(/^([A-Z]+)-?(\d{3})-?([A-Z])$/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : limpio;
}

const vigente = (r: ReservaPanel) => r.estado !== 'CANCELADA' && r.estado !== 'COMPLETADA';
const deUnidad = (r: ReservaPanel, u: UnidadPanel) => r.tipo === 'arriendo' && `${r.referencia}:${r.unidad}` === u.clave;

export interface Disponibilidad {
  libre: boolean;
  /** Si está fuera o reservada hoy, quién la tiene. */
  ocupadaPor?: ReservaPanel;
  /** Próxima reserva que la ocupa (si existe). */
  proxima?: ReservaPanel;
  /** Cuántos días seguidos se puede arrendar desde hoy (hasta MAX_DIAS). */
  maxDias: number;
}

/** ¿Se puede arrendar esta tabla física ahora mismo, y por cuántos días? */
export function disponibilidad(u: UnidadPanel, reservas: ReservaPanel[], hoy: string): Disponibilidad {
  const suyas = reservas.filter((r) => deUnidad(r, u) && vigente(r));
  const ocupadaPor = suyas.find((r) => r.estado === 'ACTIVA' || (r.fechaInicio <= hoy && r.fechaFin >= hoy));
  const proxima = suyas.filter((r) => r.fechaInicio > hoy).sort((a, b) => a.fechaInicio.localeCompare(b.fechaInicio))[0];
  const bloqueada = u.dano === 'reparar';
  const maxDias = ocupadaPor || bloqueada ? 0 : proxima ? Math.min(MAX_DIAS, diasEntre(hoy, proxima.fechaInicio)) : MAX_DIAS;
  return { libre: !ocupadaPor && !bloqueada, ocupadaPor, proxima, maxDias };
}

/** Arriendo que tiene la tabla ahora (para recibirla). */
export function arriendoActivo(u: UnidadPanel, reservas: ReservaPanel[]) {
  return reservas.find((r) => deUnidad(r, u) && r.estado === 'ACTIVA');
}

export function cambiarEstado(codigo: string, estado: Estado, dano?: Dano) {
  return api<ReservaPanel>('PATCH', `/reservas/${codigo}`, { estado, dano });
}
export function marcarReparada(codigo: string) {
  return api<void>('POST', `/tablas/${codigo}/reparada`);
}
/** Suma a cada tabla cómo volvió, según el servidor. */
export const conDanos = (unidades: UnidadPanel[], danos: Record<string, Dano> = {}) => unidades.map((u) => ({ ...u, dano: danos[u.clave] }));

/** Registra un arriendo hecho en el local: parte hoy y queda "en curso" (la tabla sale en ese momento). */
export function registrarEnPersona(d: {
  unidad: UnidadPanel;
  modo: 'medio' | 'dias';
  dias: number;
  traje: boolean;
  talla: string;
  botines: boolean;
  nombre: string;
  telefono: string;
  pago: FormaPago;
}) {
  return crear<ReservaPanel>('/mostrador/arriendos', {
    nombre: d.nombre.trim(),
    telefono: d.telefono.trim(),
    pago: d.pago,
    pedido: { slug: d.unidad.tabla.slug, unidad: d.unidad.unidadId, modo: d.modo, dias: d.dias, traje: d.traje, talla: d.traje ? d.talla : undefined, botines: d.botines },
  });
}
