import { useSyncExternalStore } from 'react';

// Iluminación del sitio: no es un "modo oscuro" que invierte colores, sino la luz del momento sobre
// la misma playa. Se pinta con UNA capa fija semitransparente (sin modos de fusión, que en equipos
// sin tarjeta gráfica trababan otros videos), así cambia todo a la vez: fotos, arena, pizarra y textos.
export type Tema = 'dia' | 'atardecer' | 'noche' | 'neon';
export const TEMAS: Tema[] = ['dia', 'atardecer', 'noche', 'neon'];

/** Capa de luz de cada tema (fondo CSS). Día: sin capa. */
export const LUZ: Record<Tema, string> = {
  dia: 'none',
  atardecer: 'linear-gradient(180deg, rgba(255,140,60,0.22) 0%, rgba(255,104,64,0.15) 55%, rgba(150,60,110,0.12) 100%)',
  // azul profundo con algo de luna (no gris): menos alfa arriba para que el cielo no quede plano
  noche: 'linear-gradient(180deg, rgba(6,22,78,0.40) 0%, rgba(10,30,90,0.36) 50%, rgba(4,14,52,0.42) 100%)',
  // atardecer de neón: rosa, violeta y cian (paleta propia, inspirada en la estética de Miami de los 80)
  neon: 'linear-gradient(160deg, rgba(255,64,160,0.16) 0%, rgba(124,58,210,0.13) 50%, rgba(0,214,226,0.11) 100%)',
};

const CLAVE = 'quila-tema';
const leer = (): Tema => {
  try {
    const v = localStorage.getItem(CLAVE) as Tema | null;
    return v && TEMAS.includes(v) ? v : 'dia';
  } catch {
    return 'dia';
  }
};
let actual: Tema = typeof window === 'undefined' ? 'dia' : leer();
const oyentes = new Set<() => void>();

export function cambiarTema(t: Tema) {
  actual = t;
  try { localStorage.setItem(CLAVE, t); } catch { /* sin almacenamiento: dura la visita */ }
  document.documentElement.dataset.tema = t;
  oyentes.forEach((f) => f());
}
if (typeof document !== 'undefined') document.documentElement.dataset.tema = actual;

export function useTema(): [Tema, (t: Tema) => void] {
  const t = useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f); }, () => actual, () => 'dia' as Tema);
  return [t, cambiarTema];
}
