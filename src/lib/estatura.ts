import { useSyncExternalStore } from 'react';

// La estatura del visitante se elige una vez (en la portada, el catálogo o una ficha)
// y todas las tablas del sitio se comparan con ella. Vive en el navegador.

const CLAVE = 'quila-estatura-v1';
export const ESTATURA_MIN = 110;
export const ESTATURA_MAX = 200;
const POR_DEFECTO = 170;

function leer(): number {
  try {
    const v = Number(window.localStorage.getItem(CLAVE));
    if (v >= ESTATURA_MIN && v <= ESTATURA_MAX) return v;
  } catch {
    // Sin almacenamiento: se usa el valor por defecto.
  }
  return POR_DEFECTO;
}

let actual = typeof window !== 'undefined' ? leer() : POR_DEFECTO;
const oyentes = new Set<() => void>();

export function fijarEstatura(cm: number) {
  actual = Math.min(ESTATURA_MAX, Math.max(ESTATURA_MIN, Math.round(cm)));
  try {
    window.localStorage.setItem(CLAVE, String(actual));
  } catch {
    // Sin almacenamiento: dura hasta recargar.
  }
  oyentes.forEach((f) => f());
}

function suscribir(f: () => void) {
  oyentes.add(f);
  return () => oyentes.delete(f);
}

export function useEstatura(): number {
  return useSyncExternalStore(suscribir, () => actual, () => POR_DEFECTO);
}

// ---------- Unidades: métricas (cm, kg) o imperiales (pies y pulgadas, libras) ----------
// Por dentro todo se guarda en cm y kg; esto solo cambia cómo se muestra y se escribe.

export type Unidades = 'metrico' | 'imperial';
const CLAVE_UNIDADES = 'quila-unidades-v1';
export const CM_POR_PULGADA = 2.54;
export const KG_POR_LIBRA = 0.45359237;

function leerUnidades(): Unidades {
  try {
    return window.localStorage.getItem(CLAVE_UNIDADES) === 'imperial' ? 'imperial' : 'metrico';
  } catch {
    return 'metrico';
  }
}

let unidadesActual: Unidades = typeof window !== 'undefined' ? leerUnidades() : 'metrico';
const oyentesUnidades = new Set<() => void>();

export function fijarUnidades(u: Unidades) {
  unidadesActual = u;
  try {
    window.localStorage.setItem(CLAVE_UNIDADES, u);
  } catch {
    // Sin almacenamiento: dura hasta recargar.
  }
  oyentesUnidades.forEach((f) => f());
}

export function useUnidades(): Unidades {
  return useSyncExternalStore(
    (f) => {
      oyentesUnidades.add(f);
      return () => oyentesUnidades.delete(f);
    },
    () => unidadesActual,
    () => 'metrico' as Unidades,
  );
}

/** cm → { pies, pulgadas } redondeado a la pulgada. */
export function aPiesPulgadas(cm: number) {
  const total = Math.round(cm / CM_POR_PULGADA);
  return { pies: Math.floor(total / 12), pulgadas: total % 12 };
}

/** Un largo para mostrar: "74 cm" o "2'5"" (menos de un pie: "7""). */
export function formatoLargo(cm: number, u: Unidades): string {
  if (u === 'metrico') return `${Math.round(cm)} cm`;
  const { pies, pulgadas } = aPiesPulgadas(cm);
  return pies === 0 ? `${pulgadas}"` : `${pies}'${pulgadas}"`;
}

/**
 * Nombre de una tabla en las unidades elegidas. Los modelos se nombran por su largo
 * ("Softboard 198 cm"); en pies se usa la forma del surf: "Softboard 6'6"".
 * Lo que se guarda en reservas sigue siendo el nombre original, en cm.
 */
export function nombreTabla(tabla: { nombre: string; largo: string }, u: Unidades): string {
  const n = u === 'imperial' ? tabla.nombre.replace(/\b\d+ cm$/, tabla.largo) : tabla.nombre;
  // el número y su "cm" van juntos: nunca queda "cm" solo en otra línea (sí puede cortar antes del número)
  return n.replace(/ (\d+) cm$/, ' $1\u00a0cm');
}

/** Devuelve la función para nombrar tablas con las unidades actuales (se actualiza al cambiarlas). */
export function useNombreTabla() {
  const u = useUnidades();
  return (tabla: { nombre: string; largo: string }) => nombreTabla(tabla, u);
}

/** "Mide 74 cm más que tú", "Mide lo mismo que tú"... ya traducido y en las unidades elegidas. */
export function textoComparacion(t: (s: string) => string, largoCm: number, estatura: number, u: Unidades = 'metrico'): string {
  const d = largoCm - estatura;
  if (Math.abs(d) < 3) return t('Mide lo mismo que tú');
  return (d > 0 ? t('Mide {n} cm más que tú') : t('Mide {n} cm menos que tú')).replace('{n} cm', formatoLargo(Math.abs(d), u));
}

/** Las tres formas posibles con el número más ancho, para reservar su espacio. */
export function variantesComparacion(t: (s: string) => string, u: Unidades = 'metrico'): string[] {
  const ancho = u === 'metrico' ? '888 cm' : `8'88"`;
  return [t('Mide lo mismo que tú'), t('Mide {n} cm más que tú').replace('{n} cm', ancho), t('Mide {n} cm menos que tú').replace('{n} cm', ancho)];
}
