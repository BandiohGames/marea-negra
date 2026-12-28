import { useEffect, useState } from 'react';
import { api, crear, ErrorApi } from './api';
import { refrescarDisponibilidad } from './disponibilidad';
import type { ItemCarrito } from './carrito';
import type { Reserva } from './reservas';

// Reservas del visitante: se crean y consultan en el servidor. Este navegador recuerda solo los códigos
// (y con qué correo se hicieron, para mostrarlas en Mi cuenta).

const CLAVE = 'quila-mis-codigos-v1';
interface Recordado { codigo: string; email: string }

function leer(): Recordado[] {
  try {
    const lista = JSON.parse(window.localStorage.getItem(CLAVE) || '[]');
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}
export const misCodigos = (email: string) => leer().filter((r) => r.email === email).map((r) => r.codigo);

export type Pedido =
  | ({ tipo: 'arriendo' } & Pick<ItemCarrito, 'slug' | 'unidad' | 'modo' | 'dias' | 'inicio' | 'traje' | 'botines'> & { talla?: string })
  | { tipo: 'clase'; programa: string; fecha: string; horario: string; participantes: number; nivel: string; necesitaEquipo: boolean; talla?: string };

export async function enviarReservas(contacto: { nombre: string; email: string; telefono: string; notas?: string }, pedidos: Pedido[]): Promise<Reserva[]> {
  try {
    const hechas = await crear<Reserva[]>('/reservas', { ...contacto, pedidos });
    try {
      const nuevos = hechas.map((r) => ({ codigo: r.codigo, email: contacto.email }));
      window.localStorage.setItem(CLAVE, JSON.stringify([...nuevos, ...leer()].slice(0, 20)));
    } catch {
      // Sin almacenamiento: la reserva existe igual; se consulta con el código
    }
    return hechas;
  } finally {
    void refrescarDisponibilidad();
  }
}

export interface Consulta {
  estado: 'cargando' | 'listo' | 'error';
  reservas: Reserva[];
}
/** Reservas por código. Un código con formato inválido cuenta como no encontrado. */
export function useReservas(codigos: string[]): Consulta {
  const clave = codigos.join(',');
  const [consulta, setConsulta] = useState<Consulta & { clave: string }>({ clave: '', estado: 'cargando', reservas: [] });
  useEffect(() => {
    if (!clave) return;
    let vivo = true;
    const listo = (estado: Consulta['estado'], reservas: Reserva[]) => { if (vivo) setConsulta({ clave, estado, reservas }); };
    api<Reserva[]>('GET', `/reservas?codigos=${encodeURIComponent(clave)}`).then(
      (reservas) => listo('listo', reservas),
      (e) => listo(e instanceof ErrorApi && e.estado === 400 ? 'listo' : 'error', []),
    );
    return () => { vivo = false; };
  }, [clave]);
  if (!clave) return { estado: 'listo', reservas: [] };
  return consulta.clave === clave ? consulta : { estado: 'cargando', reservas: [] };
}
