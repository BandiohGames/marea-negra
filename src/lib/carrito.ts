import { useSyncExternalStore } from 'react';

// Carrito de arriendos guardado en el navegador. Cada artículo es una tabla con sus fechas.
// Al confirmar, cada artículo se convierte en una reserva independiente con su propio código.

export interface ItemCarrito {
  id: string;
  slug: string;
  modo: 'medio' | 'dias';
  dias: number;
  inicio: string; // YYYY-MM-DD
  traje: boolean;
  talla: string;
  botines: boolean;
}

const CLAVE = 'quila-carrito-v1';
const suscriptores = new Set<() => void>();

function leer(): ItemCarrito[] {
  try {
    const raw = window.localStorage.getItem(CLAVE);
    return raw ? (JSON.parse(raw) as ItemCarrito[]) : [];
  } catch {
    return [];
  }
}

let estado: ItemCarrito[] = typeof window !== 'undefined' ? leer() : [];

function guardar(nuevo: ItemCarrito[]) {
  estado = nuevo;
  try {
    window.localStorage.setItem(CLAVE, JSON.stringify(nuevo));
  } catch {
    // Sin almacenamiento: el carrito dura hasta recargar la página.
  }
  suscriptores.forEach((cb) => cb());
}

function suscribir(cb: () => void) {
  suscriptores.add(cb);
  return () => suscriptores.delete(cb);
}

export function useCarrito(): ItemCarrito[] {
  return useSyncExternalStore(suscribir, () => estado, () => estado);
}

export function agregarAlCarrito(item: Omit<ItemCarrito, 'id'>) {
  guardar([...estado, { ...item, id: Math.random().toString(36).slice(2, 10) }]);
}

export function actualizarItem(id: string, cambios: Partial<ItemCarrito>) {
  guardar(estado.map((it) => (it.id === id ? { ...it, ...cambios } : it)));
}

export function quitarDelCarrito(id: string) {
  guardar(estado.filter((it) => it.id !== id));
}

export function quitarVarios(ids: string[]) {
  guardar(estado.filter((it) => !ids.includes(it.id)));
}
