import { useEffect, useSyncExternalStore } from 'react';
import { api } from './api';
import type { Disponibilidad } from './reservas';

// Fechas ocupadas y cupos, compartidos por la ficha, el carrito, la reserva y la escuela.
// Es una ayuda en pantalla: quien decide si se puede reservar es el servidor.

export interface EstadoDisponibilidad {
  estado: 'cargando' | 'listo' | 'error';
  datos: Disponibilidad;
}
const VACIA: Disponibilidad = { hoy: '', ocupadas: [], bloques: [] };
const VIGENCIA_MS = 20_000;

let actual: EstadoDisponibilidad = { estado: 'cargando', datos: VACIA };
let leidaEn = 0;
let enCurso: Promise<void> | null = null;
const oyentes = new Set<() => void>();

function fijar(nuevo: EstadoDisponibilidad) {
  actual = nuevo;
  oyentes.forEach((f) => f());
}

export function refrescarDisponibilidad(): Promise<void> {
  enCurso ??= api<Disponibilidad>('GET', '/disponibilidad')
    .then((datos) => {
      leidaEn = Date.now();
      fijar({ estado: 'listo', datos });
    })
    // Si ya había datos se conservan; si no, la página lo dice y la reserva se revisa al enviarla
    .catch(() => { if (actual.estado !== 'listo') fijar({ estado: 'error', datos: VACIA }); })
    .finally(() => { enCurso = null; });
  return enCurso;
}

export function useDisponibilidad(): EstadoDisponibilidad {
  useEffect(() => {
    if (Date.now() - leidaEn > VIGENCIA_MS) void refrescarDisponibilidad();
  }, []);
  return useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f); }, () => actual, () => actual);
}
