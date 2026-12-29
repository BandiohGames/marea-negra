import { useSyncExternalStore } from 'react';

const CONSULTA = '(max-width: 767px)';
const suscribir = (avisar: () => void) => {
  const mq = window.matchMedia(CONSULTA);
  mq.addEventListener('change', avisar);
  return () => mq.removeEventListener('change', avisar);
};

/** true en celular (bajo md): para lo que cambia de contenido y no solo de estilo. */
export const usePantallaChica = () => useSyncExternalStore(suscribir, () => window.matchMedia(CONSULTA).matches, () => false);
