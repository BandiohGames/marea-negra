import { useEffect, useSyncExternalStore } from 'react';

// Iluminación del sitio: no es un "modo oscuro" que invierte colores, sino la luz del momento sobre
// la misma playa. Se pinta con UNA capa fija semitransparente (sin modos de fusión, que en equipos
// sin tarjeta gráfica trababan otros videos), así cambia todo a la vez: fotos, arena, pizarra y textos.
export type Tema = 'dia' | 'atardecer' | 'noche' | 'neon';
export const TEMAS: Tema[] = ['dia', 'atardecer', 'noche', 'neon'];

/** Capa de luz de cada tema (fondo CSS), ahora muy suave: el trabajo de verdad lo hacen la paleta
 *  de cada tema (index.css), la portada (lib/luzPortada) y las sombras. Esto solo entona las fotos
 *  (rack, ola, cosas de playa) para que no queden con luz de mediodía. Día: sin capa. */
export const LUZ: Record<Tema, string> = {
  dia: 'none',
  atardecer: 'linear-gradient(180deg, rgba(255,128,60,0.10) 0%, rgba(214,80,96,0.07) 100%)',
  noche: 'linear-gradient(180deg, rgba(6,16,52,0.20) 0%, rgba(4,12,40,0.24) 100%)',
  neon: 'linear-gradient(160deg, rgba(255,40,160,0.09) 0%, rgba(110,40,200,0.10) 50%, rgba(0,200,230,0.07) 100%)',
};
/** Muestra del menú de temas: cómo se ve el cielo en cada uno. */
export const MUESTRA: Record<Tema, string> = {
  dia: 'linear-gradient(180deg,#bfe3f2,#f4ecdf)',
  atardecer: 'linear-gradient(180deg,#5b2f78,#f2703f 60%,#ffcf7a)',
  noche: 'linear-gradient(180deg,#0a1430,#2a4a80)',
  neon: 'linear-gradient(180deg,#2a0a5a,#e0267a 70%,#2de2e6)',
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
  if (!forzadas) document.documentElement.dataset.tema = t;
  oyentes.forEach((f) => f());
}
if (typeof document !== 'undefined') document.documentElement.dataset.tema = actual;

export function useTema(): [Tema, (t: Tema) => void] {
  const t = useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f); }, () => actual, () => 'dia' as Tema);
  return [t, cambiarTema];
}

/** Herramientas de trabajo (panel del dueño, mostrador): siempre con luz de día mientras están abiertas. */
let forzadas = 0;
export function useForzarDia() {
  useEffect(() => {
    forzadas++;
    document.documentElement.dataset.tema = 'dia';
    return () => {
      forzadas--;
      if (!forzadas) document.documentElement.dataset.tema = actual;
    };
  }, []);
}
