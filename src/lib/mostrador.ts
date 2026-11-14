import { calcularArriendo } from './precios';
import { actualizarEstado, fechaFinDe, guardarReserva, type Estado } from './reservas';
import { cambiarEstadoPanel, diasEntre, sumarDias, type ReservaPanel, type UnidadPanel } from './simulacion';

// Lógica del mostrador (el trabajador en el local). Demostración: todo queda en este navegador.
// Con backend, el mostrador y el panel del dueño verían los mismos datos en tiempo real.

export const PIN_DEMO = '1234';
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
  const ocupadaPor = suyas.find((r) => r.fechaInicio <= hoy && r.fechaFin >= hoy);
  const proxima = suyas.filter((r) => r.fechaInicio > hoy).sort((a, b) => a.fechaInicio.localeCompare(b.fechaInicio))[0];
  const maxDias = ocupadaPor ? 0 : proxima ? Math.min(MAX_DIAS, diasEntre(hoy, proxima.fechaInicio)) : MAX_DIAS;
  return { libre: !ocupadaPor, ocupadaPor, proxima, maxDias };
}

/** Arriendo que tiene la tabla ahora (para recibirla). */
export function arriendoActivo(u: UnidadPanel, reservas: ReservaPanel[]) {
  return reservas.find((r) => deUnidad(r, u) && r.estado === 'ACTIVA');
}

/** Cambia el estado de una reserva, sea simulada o hecha desde la web. */
export function cambiarEstado(r: ReservaPanel, estado: Estado) {
  if (r.origen === 'web') actualizarEstado(r.codigo, estado);
  else cambiarEstadoPanel(r.codigo, estado);
}

/** Registra un arriendo hecho en el local y lo deja "en curso" (la tabla sale en ese momento). */
export function registrarEnPersona(datos: {
  unidad: UnidadPanel;
  hoy: string;
  modo: 'medio' | 'dias';
  dias: number;
  traje: boolean;
  talla: string;
  botines: boolean;
  nombre: string;
  telefono: string;
  pago: FormaPago;
}) {
  const { unidad: u } = datos;
  const d = calcularArriendo(u.tabla, { modo: datos.modo, dias: datos.dias, traje: datos.traje, botines: datos.botines });
  const fin = datos.modo === 'medio' ? datos.hoy : fechaFinDe(datos.hoy, d.dias);
  const res = guardarReserva(
    {
      tipo: 'arriendo',
      referencia: u.tabla.slug,
      referenciaNombre: u.tabla.nombre,
      unidad: u.unidadId,
      nombre: datos.nombre.trim(),
      email: '',
      telefono: datos.telefono.trim(),
      notas: `En el local · pago: ${datos.pago}`,
      fechaInicio: datos.hoy,
      fechaFin: fin,
      modo: datos.modo,
      dias: d.dias,
      traje: datos.traje,
      tallaTraje: datos.traje ? datos.talla : undefined,
      botines: datos.botines,
      total: d.total,
    },
    u.tabla.stock,
  );
  if (res.ok) actualizarEstado(res.reserva.codigo, 'ACTIVA');
  return { res, total: d.total, fin };
}

export { sumarDias };
