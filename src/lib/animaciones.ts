import { useSyncExternalStore } from 'react';

// Animaciones de todo el sitio (oleaje de la portada, sombras de palmeras, dunas, olas, parallax).
// La primera vez se decide sola según el equipo; después manda lo que elija la persona.
//  - Preferencia del sistema "reducir movimiento" o "ahorro de datos": apagadas.
//  - Equipo muy modesto (≤ 2 núcleos o ≤ 2 GB de memoria): apagadas.
//  - Si no, se miden 2 s de cuadros: solo se apagan si el navegador no sostiene ~25 fps.
// El resultado de la medición se guarda (no se repite en cada visita); la elección manual también.
const CLAVE_ELEGIDA = 'quila-animaciones-v1';
const CLAVE_AUTO = 'quila-animaciones-auto-v2'; // v2: medición menos estricta

type Valor = 'si' | 'no';
const leer = (k: string): Valor | null => {
  try {
    const v = window.localStorage.getItem(k);
    return v === 'si' || v === 'no' ? v : null;
  } catch {
    return null;
  }
};
const guardar = (k: string, v: Valor) => {
  try {
    window.localStorage.setItem(k, v);
  } catch {
    // sin almacenamiento: vale solo para esta visita
  }
};

const reducir = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function equipoModesto() {
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (n.connection?.saveData) return true;
  if (n.hardwareConcurrency && n.hardwareConcurrency <= 2) return true;
  if (n.deviceMemory && n.deviceMemory <= 2) return true;
  return false;
}

let elegida: Valor | null = typeof window !== 'undefined' ? leer(CLAVE_ELEGIDA) : null;
let auto: Valor = (() => {
  if (typeof window === 'undefined') return 'no';
  if (reducir() || equipoModesto()) return 'no';
  return leer(CLAVE_AUTO) ?? 'si';
})();
const oyentes = new Set<() => void>();
const avisar = () => {
  aplicar();
  oyentes.forEach((f) => f());
};
export const animacionesActivas = () => (elegida ?? auto) === 'si';

/** Marca <html class="sin-animaciones"> (el CSS apaga las animaciones con eso). */
function aplicar() {
  if (typeof document !== 'undefined') document.documentElement.classList.toggle('sin-animaciones', !animacionesActivas());
}

// Medición en la primera visita: solo si nada la decidió antes
if (typeof window !== 'undefined' && !elegida && auto === 'si' && !leer(CLAVE_AUTO)) {
  const medir = () => {
    const tiempos: number[] = [];
    let previo = 0;
    const inicio = performance.now();
    const paso = (ahora: number) => {
      if (previo) tiempos.push(ahora - previo);
      previo = ahora;
      if (ahora - inicio < 2000 && document.visibilityState === 'visible') return void requestAnimationFrame(paso);
      if (tiempos.length < 20) return; // pestaña oculta o en segundo plano: se mide otra vez
      // la mediana (no el peor cuadro: un tirón suelto al cargar no debe apagar nada)
      tiempos.sort((a, b) => a - b);
      const mediana = tiempos[Math.floor(tiempos.length / 2)];
      auto = mediana > 40 ? 'no' : 'si';
      guardar(CLAVE_AUTO, auto);
      avisar();
    };
    requestAnimationFrame(paso);
  };
  // después de que la página termine de cargar, para no medir el arranque
  if (document.readyState === 'complete') setTimeout(medir, 1200);
  else window.addEventListener('load', () => setTimeout(medir, 1200), { once: true });
}
aplicar();

export function useAnimaciones() {
  const activas = useSyncExternalStore(
    (f) => (oyentes.add(f), () => oyentes.delete(f)),
    animacionesActivas,
    () => false,
  );
  const cambiar = (si: boolean) => {
    elegida = si ? 'si' : 'no';
    guardar(CLAVE_ELEGIDA, elegida);
    avisar();
  };
  return [activas, cambiar] as const;
}
