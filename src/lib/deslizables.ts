import { useEffect } from 'react';
import { animacionesActivas } from './animaciones';

// Franjas que se deslizan de lado (rack de la portada, días y horas de la pizarra, categorías del
// catálogo, fotos de la ficha). Llevan la clase .pista-desliza y un data-pista con su nombre.
//  - Borde derecho esfumado mientras queda algo por deslizar (CSS en index.css); al llegar al final o
//    si no hay nada que deslizar, la clase .al-final lo quita.
//  - La PRIMERA vez que cada franja aparece en pantalla se desliza sola un poco hacia la izquierda y
//    vuelve, para que se entienda que se mueve con el dedo. Una vez por franja (se recuerda en este
//    navegador), nunca con las animaciones pausadas ni con "reducir movimiento", y se cancela si la
//    persona la toca antes.
const CLAVE = 'quila-pista-vista:';
const vista = (n: string) => { try { return localStorage.getItem(CLAVE + n) === '1'; } catch { return true; } };
const marcar = (n: string) => { try { localStorage.setItem(CLAVE + n, '1'); } catch { /* sin almacenamiento */ } };

function revisarFinal(el: HTMLElement) {
  el.classList.toggle('al-final', el.scrollLeft + el.clientWidth >= el.scrollWidth - 2);
}

function amagar(el: HTMLElement) {
  const nombre = el.dataset.pista;
  if (!nombre || vista(nombre)) return;
  const sobra = el.scrollWidth - el.clientWidth;
  if (sobra < 12) return; // no hay nada que deslizar: no se gasta la pista
  if (!animacionesActivas() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  marcar(nombre);
  let tocada = false;
  const tocar = () => { tocada = true; };
  el.addEventListener('pointerdown', tocar, { once: true });
  el.scrollTo({ left: Math.min(110, sobra), behavior: 'smooth' });
  window.setTimeout(() => {
    if (!tocada) el.scrollTo({ left: 0, behavior: 'smooth' });
    el.removeEventListener('pointerdown', tocar);
  }, 750);
}

/** Va en el Layout: revisa las franjas de cada página al entrar (y otra vez cuando terminan de dibujarse). */
export function useDeslizables(ruta: string) {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entradas) => entradas.forEach((e) => {
        if (e.isIntersecting) { amagar(e.target as HTMLElement); io.unobserve(e.target); }
      }),
      { threshold: 0.75 },
    );
    const vistos = new WeakSet<Element>();
    const buscar = () => document.querySelectorAll<HTMLElement>('.pista-desliza').forEach((el) => {
      revisarFinal(el);
      if (!vistos.has(el)) { vistos.add(el); io.observe(el); }
    });
    const alDeslizar = (ev: Event) => {
      const el = ev.target;
      if (el instanceof HTMLElement && el.classList.contains('pista-desliza')) revisarFinal(el);
    };
    // la página nueva aparece tras la ola de la transición, y algunas franjas miden su ancho al dibujarse
    const tiempos = [300, 1200, 2500].map((ms) => window.setTimeout(buscar, ms));
    document.addEventListener('scroll', alDeslizar, { capture: true, passive: true });
    window.addEventListener('resize', buscar);
    return () => {
      tiempos.forEach((x) => window.clearTimeout(x));
      io.disconnect();
      document.removeEventListener('scroll', alDeslizar, true);
      window.removeEventListener('resize', buscar);
    };
  }, [ruta]);
}
