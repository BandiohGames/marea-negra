import { useSyncExternalStore } from 'react';
import { TABLAS } from '../data';
import { calcularArriendo } from './precios';
import { fechaFinDe, hoyISO, unidadesLibres, type Ocupacion } from './reservas';

// Carrito de arriendos guardado en el navegador. Cada artículo es una tabla con sus fechas.
// Al confirmar, cada artículo se convierte en una reserva independiente con su propio código.

export interface ItemCarrito {
  id: string;
  slug: string;
  /** Unidad elegida (diseño). Opcional: si falta, se asigna una libre al reservar. */
  unidad?: string;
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
    const lista = raw ? (JSON.parse(raw) as ItemCarrito[]) : [];
    // Descarta artículos de tablas que ya no existen en el catálogo.
    return Array.isArray(lista) ? lista.filter((it) => TABLAS.some((t) => t.slug === it.slug)) : [];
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
  // Otra pestaña cambió el carrito: se sincroniza.
  const alCambiar = (e: StorageEvent) => {
    if (e.key === CLAVE) {
      estado = leer();
      cb();
    }
  };
  window.addEventListener('storage', alCambiar);
  return () => {
    suscriptores.delete(cb);
    window.removeEventListener('storage', alCambiar);
  };
}

export function useCarrito(): ItemCarrito[] {
  return useSyncExternalStore(suscribir, () => estado, () => estado);
}

export function fechaFinItem(it: Pick<ItemCarrito, 'modo' | 'dias' | 'inicio'>): string {
  return it.modo === 'medio' ? it.inicio : fechaFinDe(it.inicio, it.dias);
}

/** Agrega un artículo. Si ya hay uno idéntico (misma tabla y mismas fechas), no lo duplica. */
export function agregarAlCarrito(item: Omit<ItemCarrito, 'id'>): 'agregado' | 'ya-estaba' {
  const igual = estado.find(
    (it) => it.slug === item.slug && it.unidad === item.unidad && it.inicio === item.inicio && it.modo === item.modo && it.dias === item.dias,
  );
  if (igual) {
    guardar(estado.map((it) => (it.id === igual.id ? { ...it, traje: item.traje, botines: item.botines } : it)));
    return 'ya-estaba';
  }
  guardar([...estado, { ...item, id: Math.random().toString(36).slice(2, 10) }]);
  return 'agregado';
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

export function vaciarCarrito() {
  guardar([]);
}

export type ProblemaItem = 'fecha-pasada' | 'sin-stock' | 'choca-en-carrito' | 'unidad-ocupada' | null;

/**
 * Revisa cada artículo contra las fechas ocupadas y contra los artículos anteriores del mismo carrito.
 * Así se avisa antes de enviar si dos unidades de la misma tabla no caben en esas fechas.
 */
export function problemasDelCarrito(items: ItemCarrito[], ocupadas: Ocupacion[]): Record<string, ProblemaItem> {
  const hoy = hoyISO();
  const resultado: Record<string, ProblemaItem> = {};
  const delCarrito: Ocupacion[] = [];
  for (const it of items) {
    const fin = fechaFinItem(it);
    const libres = unidadesLibres(ocupadas, it.slug, it.inicio, fin);
    const libresAqui = unidadesLibres([...ocupadas, ...delCarrito], it.slug, it.inicio, fin);
    const asignada = it.unidad ?? libresAqui[0];
    resultado[it.id] =
      it.inicio < hoy ? 'fecha-pasada'
      : libres.length === 0 ? 'sin-stock'
      : libresAqui.length === 0 ? 'choca-en-carrito'
      : !libres.includes(asignada) ? 'unidad-ocupada'
      : !libresAqui.includes(asignada) ? 'choca-en-carrito'
      : null;
    if (!resultado[it.id]) delCarrito.push({ slug: it.slug, unidad: asignada, inicio: it.inicio, fin });
  }
  return resultado;
}

export function resumenItem(it: ItemCarrito) {
  const tabla = TABLAS.find((t) => t.slug === it.slug);
  const d = tabla ? calcularArriendo(tabla, { modo: it.modo, dias: it.dias, traje: it.traje, botines: it.botines }) : null;
  return { tabla, total: d?.total ?? 0, dias: d?.dias ?? 1 };
}
