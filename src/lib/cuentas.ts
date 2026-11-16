import { useSyncExternalStore } from 'react';
import type { Categoria } from '../data';
import { hoyISO } from './reservas';

// Cuentas de clientes y club de miembros. DEMOSTRACIÓN VISUAL: la cuenta vive en este navegador
// (localStorage), no se cobra nada, no se envían correos y los beneficios solo se muestran.
// Si el negocio se concreta, esto pasa al servidor (cuentas, pagos, correos y descuentos reales).
// Tener cuenta nunca es obligatorio para reservar.

// ---------- Planes del club ----------
export type IdPlan = 'quiver' | 'pro';
export interface Plan {
  id: IdPlan;
  nombre: string;
  mensual: number; // R$ por mes, mes a mes
  anual: number; // R$ por mes, con compromiso de 12 meses
  categorias: Categoria[];
  /** Con cuántos días de anticipación reserva un miembro: quien paga por día reserva primero. */
  anticipacion: number;
  maxDias: number;
  descuentoClases: number; // %
  lycraIncluida: boolean;
}
export const PLANES: Record<IdPlan, Plan> = {
  quiver: { id: 'quiver', nombre: 'Quiver Club', mensual: 189, anual: 159, categorias: ['Infantil', 'Softboard', 'Mid-Length', 'Longboard'], anticipacion: 3, maxDias: 2, descuentoClases: 15, lycraIncluida: false },
  pro: { id: 'pro', nombre: 'Quiver Pro', mensual: 299, anual: 249, categorias: ['Infantil', 'Softboard', 'Mid-Length', 'Longboard', 'Fish', 'Shortboard'], anticipacion: 7, maxDias: 4, descuentoClases: 25, lycraIncluida: true },
};

export const CUPON_BIENVENIDA = 'BIENVENIDA10';
/** Olas de regalo al crear la cuenta (100 Olas = R$ 10 de descuento). */
export const OLAS_BIENVENIDA = 150;
export const OLAS_POR_DESCUENTO = 100;

// ---------- Cuentas ----------
export interface Cuenta {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  clave: string; // hash SHA-256 con sal (en producción: argon2/bcrypt en el servidor)
  creadaEn: string;
  plan: IdPlan | null;
  planAnual: boolean;
  planRenueva?: string;
  olas: number;
  codigoAmigo: string;
  preferencias: { ofertas: boolean; olas: boolean; club: boolean };
}

const CLAVE_CUENTAS = 'quila-cuentas-v1';
const CLAVE_SESION = 'quila-sesion-v1';

function leerCuentas(): Cuenta[] {
  try {
    return JSON.parse(window.localStorage.getItem(CLAVE_CUENTAS) || '[]');
  } catch {
    return [];
  }
}
function guardarCuentas(lista: Cuenta[]) {
  try {
    window.localStorage.setItem(CLAVE_CUENTAS, JSON.stringify(lista));
  } catch {
    // sin almacenamiento: la demo sigue, pero no se guarda
  }
}
function fijarSesion(id: string | null) {
  try {
    if (id) window.localStorage.setItem(CLAVE_SESION, id);
    else window.localStorage.removeItem(CLAVE_SESION);
  } catch {
    // nada
  }
}

// Tienda reactiva: la cabecera y las páginas se actualizan al ingresar, salir o cambiar algo
const oyentes = new Set<() => void>();
let versionActual = 0;
let versionLeida = -1;
let cache: Cuenta | null = null;
function avisar() {
  versionActual++;
  oyentes.forEach((f) => f());
}
function obtener(): Cuenta | null {
  if (versionLeida !== versionActual) {
    let id: string | null = null;
    try {
      id = window.localStorage.getItem(CLAVE_SESION);
    } catch {
      id = null;
    }
    cache = id ? leerCuentas().find((c) => c.id === id) ?? null : null;
    versionLeida = versionActual;
  }
  return cache;
}
export function useCuenta(): Cuenta | null {
  return useSyncExternalStore(
    (f) => {
      oyentes.add(f);
      return () => oyentes.delete(f);
    },
    obtener,
    () => null,
  );
}

async function hash(texto: string) {
  const resumen = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
  return [...new Uint8Array(resumen)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function actualizar(id: string, cambio: (c: Cuenta) => Cuenta) {
  guardarCuentas(leerCuentas().map((c) => (c.id === id ? cambio(c) : c)));
  avisar();
}

export async function registrar(datos: { nombre: string; email: string; telefono: string; clave: string; preferencias: Cuenta['preferencias'] }) {
  const email = datos.email.trim().toLowerCase();
  const lista = leerCuentas();
  if (lista.some((c) => c.email === email)) return { ok: false as const, error: 'Ya existe una cuenta con ese correo. Ingresa con tu contraseña.' };
  const id = Math.random().toString(36).slice(2, 10);
  const primero = datos.nombre.trim().split(' ')[0].toUpperCase().normalize('NFD').replace(/[^A-Z]/g, '').slice(0, 6);
  const cuenta: Cuenta = {
    id,
    nombre: datos.nombre.trim(),
    email,
    telefono: datos.telefono.trim(),
    clave: await hash(`${id}:${datos.clave}`),
    creadaEn: new Date().toISOString(),
    plan: null,
    planAnual: false,
    olas: OLAS_BIENVENIDA, // regalo de bienvenida, para que la sección de Olas no se vea vacía en la demo
    codigoAmigo: `AMIGO-${primero}${Math.floor(10 + Math.random() * 89)}`,
    preferencias: datos.preferencias,
  };
  guardarCuentas([...lista, cuenta]);
  fijarSesion(id);
  avisar();
  return { ok: true as const };
}

export async function ingresar(email: string, clave: string) {
  const c = leerCuentas().find((x) => x.email === email.trim().toLowerCase());
  if (!c || c.clave !== (await hash(`${c.id}:${clave}`))) return { ok: false as const, error: 'Correo o contraseña incorrectos.' };
  fijarSesion(c.id);
  avisar();
  return { ok: true as const };
}

export function salir() {
  fijarSesion(null);
  avisar();
}

export function cambiarPreferencias(id: string, preferencias: Cuenta['preferencias']) {
  actualizar(id, (c) => ({ ...c, preferencias }));
}

/** Suscripción de demostración: no se cobra nada, solo se marca el plan en la cuenta. */
export function suscribir(id: string, plan: IdPlan, anual: boolean) {
  const d = new Date(`${hoyISO()}T12:00:00`);
  d.setMonth(d.getMonth() + (anual ? 12 : 1));
  actualizar(id, (c) => ({ ...c, plan, planAnual: anual, planRenueva: d.toISOString().slice(0, 10) }));
}
export function cancelarPlan(id: string) {
  actualizar(id, (c) => ({ ...c, plan: null }));
}
