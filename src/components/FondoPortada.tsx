import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useIdioma } from '../i18n/idioma';

// Fondo de la portada en tres versiones, todas con material real:
//  - foto:  la foto fija de la playa (Seychelles, CC0).
//  - video: un bucle del mar (Pexels, cámara fija).
//  - capas: la misma foto separada en cielo, nubes, mar, espuma y arena, cada capa con su propio
//           movimiento y su propia profundidad (parallax con el mouse y con el scroll).
export type ModoPortada = 'foto' | 'video' | 'capas' | 'recortes';
const CLAVE = 'quila-portada-v1';
const MODOS: ModoPortada[] = ['capas', 'recortes', 'video', 'foto'];

let modoActual: ModoPortada = (() => {
  try {
    const v = window.localStorage.getItem(CLAVE);
    return MODOS.includes(v as ModoPortada) ? (v as ModoPortada) : 'capas';
  } catch {
    return 'capas';
  }
})();
const oyentes = new Set<() => void>();
export function useModoPortada() {
  const modo = useSyncExternalStore((f) => (oyentes.add(f), () => oyentes.delete(f)), () => modoActual);
  const cambiar = (m: ModoPortada) => {
    modoActual = m;
    try {
      window.localStorage.setItem(CLAVE, m);
    } catch {
      // sin almacenamiento: vale solo para esta visita
    }
    oyentes.forEach((f) => f());
  };
  return [modo, cambiar] as const;
}

/** Geometría de cada fuente: dónde está el horizonte y dónde la orilla (en % de su alto). */
export const GEOMETRIA: Record<ModoPortada, { alto: string; orilla: number; horizonte: number; arena: string }> = {
  foto: { alto: 'max(66.67vw, 640px)', orilla: 0.75, horizonte: 47, arena: '#e3d3c8' },
  capas: { alto: 'max(66.67vw, 640px)', orilla: 0.75, horizonte: 47, arena: '#e3d3c8' },
  recortes: { alto: 'max(66.67vw, 640px)', orilla: 0.75, horizonte: 47, arena: '#e3d3c8' },
  video: { alto: 'max(56.25vw, 600px)', orilla: 0.69, horizonte: 35, arena: '#a37b55' },
};

function useQuieto() {
  const [quieto, setQuieto] = useState(true);
  useEffect(() => {
    const menos = window.matchMedia('(prefers-reduced-motion: reduce)');
    const ahorro = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    const decidir = () => setQuieto(menos.matches || ahorro);
    decidir();
    menos.addEventListener('change', decidir);
    return () => menos.removeEventListener('change', decidir);
  }, []);
  return quieto;
}

const mascara = (corteArriba: number) => {
  const m = `linear-gradient(180deg, transparent 0%, #000 ${corteArriba}%, #000 90%, transparent 100%)`;
  return { maskImage: m, WebkitMaskImage: m };
};

export function FondoPortada({ modo }: { modo: ModoPortada }) {
  const quieto = useQuieto();
  const g = GEOMETRIA[modo];
  return (
    <>
      {modo === 'foto' && <FotoFija />}
      {modo === 'video' && <Video quieto={quieto} />}
      {modo === 'capas' && <Capas quieto={quieto} />}
      {modo === 'recortes' && <Parallax capas={RECORTES} quieto={quieto} arena={GEOMETRIA.recortes.arena} fondo="#cdb692 url(/fotos/recortes/kraft.webp)" />}
      {/* Velo del cielo: oscurece solo la parte alta (donde puede caer el texto en pantallas anchas)
          y se desvanece antes del horizonte; el mar y la arena quedan intactos. */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(180deg, rgba(0,43,90,0.95) 0%, rgba(0,43,90,0.8) ${g.horizonte * 0.42}%, rgba(0,43,90,0.45) ${g.horizonte * 0.7}%, rgba(0,43,90,0.12) ${g.horizonte * 0.89}%, rgba(0,43,90,0) ${g.horizonte}%)`,
        }}
      />
    </>
  );
}

function FotoFija() {
  return (
    <img
      src="/fotos/fondos/portada-1920.webp"
      srcSet="/fotos/fondos/portada-1280.webp 1280w, /fotos/fondos/portada-1920.webp 1920w, /fotos/fondos/portada-2592.webp 2592w"
      sizes="max(100vw, 960px)"
      alt=""
      fetchPriority="high"
      decoding="async"
      className="h-full w-full object-cover object-center"
      style={mascara(16)}
    />
  );
}

function Video({ quieto }: { quieto: boolean }) {
  if (quieto) return <img src="/fotos/fondos/mar-poster.webp" alt="" decoding="async" className="h-full w-full object-cover object-center" style={mascara(14)} />;
  return (
    <video className="h-full w-full object-cover object-center" style={mascara(14)} poster="/fotos/fondos/mar-poster.webp" autoPlay muted loop playsInline preload="auto" disablePictureInPicture>
      <source src="/videos/mar-854.mp4" type="video/mp4" media="(max-width: 767px)" />
      <source src="/videos/mar-1280.webm" type="video/webm" />
      <source src="/videos/mar-1280.mp4" type="video/mp4" />
    </video>
  );
}

// ---------- Parallax por capas (usado por "capas" y "recortes") ----------
// Cada capa es una imagen real en su posición (en % del alto del escenario 3:2). En reposo, juntas,
// reconstruyen la escena. x/y = cuánto se corre con el mouse (px); s = cuánto se queda atrás con el scroll.
// RENDIMIENTO: nada corre si no hace falta. El mouse y el scroll solo piden un cuadro cuando cambian,
// el ciclo se apaga cuando las capas llegan a su lugar, y fuera de la vista todo queda en pausa.
// Sin máscaras ni filtros: los bordes se funden con dos degradados fijos por encima.
export interface Capa {
  src: string; // ruta sin "-1920.webp"
  top: number;
  alto: number;
  x: number;
  y: number;
  s: number;
  /** Movimiento propio y lento: amplitud en % del tamaño de la capa (ax, ay), período en s, desfase. */
  ola?: { ax: number; ay: number; t: number; f?: number };
  /** Ancho y lado izquierdo en % (las piezas sueltas, como las nubes recortadas). */
  ancho?: number;
  izq?: number;
  rot?: number;
}

const CAPAS: Capa[] = [
  { src: 'capas/cielo', top: 0, alto: 46.99, x: 4, y: 3, s: 0.2 },
  { src: 'capas/nubes', top: 0, alto: 46.99, x: 9, y: 5, s: 0.16, ola: { ax: 2.5, ay: 0, t: 140 }, ancho: 108, izq: -4 },
  { src: 'capas/mar', top: 46.47, alto: 15.51, x: 14, y: 6, s: 0.09, ola: { ax: 0.35, ay: 0.6, t: 14 } },
  { src: 'capas/arena', top: 59.95, alto: 40.05, x: 26, y: 8, s: 0 },
  { src: 'capas/espuma', top: 48.96, alto: 32.98, x: 20, y: 7, s: 0.035, ola: { ax: 0, ay: 1.4, t: 12, f: 1 } },
];

export function Parallax({ capas, quieto, arena, fondo }: { capas: Capa[]; quieto: boolean; arena: string; fondo?: string }) {
  const marco = useRef<HTMLDivElement>(null);
  const piezas = useRef<(HTMLDivElement | null)[]>([]);
  const imagenes = useRef<(HTMLImageElement | null)[]>([]);

  useEffect(() => {
    const el = marco.current;
    if (!el || quieto) return;
    // UN solo ciclo para todo (movimiento propio, mouse y scroll), a 20 cuadros por segundo, solo
    // mientras la portada se ve, la ventana tiene el foco y alguien la está usando: si estás mirando otra ventana (un video,
    // otra app) la portada queda congelada y no le quita nada a la tarjeta gráfica.
    const PASO = 50;
    const hayOla = capas.some((c) => c.ola);
    let mx = 0, my = 0, tx = 0, ty = 0, sy = 0, raf = 0, ultimo = 0;
    let visible = true, enfocada = document.hasFocus();
    // Reposo: el movimiento propio dura unos segundos tras la última interacción y después la escena
    // se queda quieta (cuesta lo mismo que la foto). Así no compite con un video abierto al lado.
    const REPOSO = 6000;
    let actividad = performance.now();
    const fino = window.matchMedia('(pointer: fine)').matches;
    const activo = () => visible && enfocada && document.visibilityState === 'visible';
    const pintar = (ahora: number) => {
      raf = 0;
      if (!activo()) return;
      if (ahora - ultimo >= PASO) {
        ultimo = ahora;
        mx += (tx - mx) * 0.3;
        my += (ty - my) * 0.3;
        if (Math.abs(tx - mx) < 0.01) mx = tx;
        if (Math.abs(ty - my) < 0.01) my = ty;
        const seg = ahora / 1000;
        capas.forEach((c, k) => {
          const p = piezas.current[k];
          if (p) p.style.transform = `translate3d(${(mx * c.x).toFixed(1)}px, ${(sy * c.s + my * c.y).toFixed(1)}px, 0)`;
          const im = imagenes.current[k];
          if (im && c.ola) {
            const fase = (seg / c.ola.t) * 2 * Math.PI + (c.ola.f ?? 0);
            im.style.transform = `translate3d(${(Math.sin(fase) * c.ola.ax).toFixed(2)}%, ${(Math.sin(fase * 1.3 + 0.8) * c.ola.ay).toFixed(2)}%, 0)`;
          }
        });
      }
      // Sigue solo si hay algo moviéndose (y el movimiento propio, solo mientras no esté en reposo)
      const despierta = hayOla && ahora - actividad < REPOSO;
      if (despierta || mx !== tx || my !== ty) raf = requestAnimationFrame(pintar);
    };
    const pedir = () => {
      if (!raf && activo()) raf = requestAnimationFrame(pintar);
    };
    const despertar = () => {
      actividad = performance.now();
      pedir();
    };
    const mover = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
      despertar();
    };
    const desplazar = () => {
      sy = Math.min(window.scrollY, 900);
      ultimo = 0;
      despertar();
    };
    const foco = (e: Event) => {
      enfocada = e.type === 'blur' ? false : e.type === 'focus' ? true : document.hasFocus();
      despertar();
    };
    const obs = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      pedir();
    });
    obs.observe(el);
    if (fino) window.addEventListener('pointermove', mover, { passive: true });
    window.addEventListener('scroll', desplazar, { passive: true });
    window.addEventListener('focus', foco);
    window.addEventListener('touchstart', despertar, { passive: true });
    window.addEventListener('keydown', despertar);
    window.addEventListener('blur', foco);
    document.addEventListener('visibilitychange', foco);
    desplazar();
    return () => {
      if (raf) cancelAnimationFrame(raf);
      obs.disconnect();
      window.removeEventListener('pointermove', mover);
      window.removeEventListener('scroll', desplazar);
      window.removeEventListener('focus', foco);
      window.removeEventListener('touchstart', despertar);
      window.removeEventListener('keydown', despertar);
      window.removeEventListener('blur', foco);
      document.removeEventListener('visibilitychange', foco);
    };
  }, [quieto, capas]);

  return (
    <div ref={marco} className="absolute inset-0 overflow-hidden" style={fondo ? { background: fondo } : undefined}>
      {/* Escenario de proporción 3:2 (la de la foto), centrado; en el celular recorta los lados como la foto */}
      <div className="absolute left-1/2 top-0 h-full min-w-full -translate-x-1/2 [aspect-ratio:3/2]">
        {/* Un poco más grande que el marco, para que al correrse las capas nunca se vea un borde */}
        <div className="absolute inset-0 scale-[1.06]">
          {capas.map((c, i) => (
            <div
              key={c.src}
              ref={(n) => {
                piezas.current[i] = n;
              }}
              className="absolute [will-change:transform]"
              style={{ top: `${c.top}%`, height: `${c.alto}%`, left: `${c.izq ?? 0}%`, width: `${c.ancho ?? 100}%` }}
            >
              <img
                src={`/fotos/${c.src}-1920.webp`}
                srcSet={`/fotos/${c.src}-1280.webp 1280w, /fotos/${c.src}-1920.webp 1920w`}
                sizes="max(100vw, 960px)"
                alt=""
                decoding="async"
                draggable={false}
                ref={(n) => {
                  imagenes.current[i] = n;
                }}
                className={`block h-full w-full ${c.ola && !quieto ? '[will-change:transform]' : ''}`}
                style={c.rot ? { rotate: `${c.rot}deg` } : undefined}
              />
            </div>
          ))}
        </div>
      </div>
      {/* Fundidos fijos arriba (al azul del cielo) y abajo (a la arena): sin máscara, sin costo por cuadro */}
      <div className="absolute inset-x-0 top-0 h-[16%] bg-gradient-to-b from-[#002b5a] to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-[10%]" style={{ background: `linear-gradient(to top, ${arena}, transparent)` }} />
    </div>
  );
}

// Recortes de revista: la misma foto cortada en piezas de papel (borde blanco, trama y sombra ya
// vienen en cada imagen). Cada pieza queda algo girada y flota a su ritmo; entre ellas asoma papel kraft.
const RECORTES: Capa[] = [
  { src: 'recortes/cielo', top: 0, alto: 56.328, izq: -2, ancho: 104, rot: -0.8, x: 4, y: 3, s: 0.2 },
  { src: 'recortes/nube1', top: 9.766, alto: 26.172, izq: 2, ancho: 25.26, rot: -3, x: 8, y: 5, s: 0.18, ola: { ax: 12, ay: 2, t: 76 } },
  { src: 'recortes/nube3', top: 19.844, alto: 9.531, izq: 71.458, ancho: 7.448, rot: 4, x: 10, y: 6, s: 0.17, ola: { ax: 12, ay: 2, t: 58, f: 2 } },
  { src: 'recortes/mar', top: 40.312, alto: 26.719, izq: -1.5, ancho: 103, rot: 1.1, x: 13, y: 6, s: 0.1, ola: { ax: 0.2, ay: 0.8, t: 18 } },
  { src: 'recortes/cinta1', top: 42.5, alto: 3.44, izq: 7, ancho: 7.81, rot: -11, x: 13, y: 6, s: 0.1 },
  { src: 'recortes/espuma', top: 50.781, alto: 32.266, izq: -1, ancho: 102, rot: -0.9, x: 19, y: 7, s: 0.04, ola: { ax: 0.2, ay: 0.8, t: 22, f: 3 } },
  { src: 'recortes/cinta2', top: 55.5, alto: 3.44, izq: 86, ancho: 7.81, rot: 8, x: 19, y: 7, s: 0.04 },
  { src: 'recortes/arena', top: 65.625, alto: 34.375, izq: -3, ancho: 106, rot: 0.5, x: 26, y: 8, s: 0 },
];

function Capas({ quieto }: { quieto: boolean }) {
  return <Parallax capas={CAPAS} quieto={quieto} arena={GEOMETRIA.capas.arena} />;
}

/** Tres circulitos para elegir el fondo de la portada. */
export function SelectorPortada({ modo, onCambio }: { modo: ModoPortada; onCambio: (m: ModoPortada) => void }) {
  const { t } = useIdioma();
  const nombres: Record<ModoPortada, string> = { capas: 'Capas con profundidad', recortes: 'Recortes de revista', video: 'Video del mar', foto: 'Foto fija' };
  return (
    <div role="radiogroup" aria-label={t('Fondo de la portada')} className="flex flex-col items-center rounded-full bg-[#002b5a]/55 py-1">
      {MODOS.map((m) => (
        <button
          key={m}
          type="button"
          role="radio"
          aria-checked={modo === m}
          aria-label={t(nombres[m])}
          title={t(nombres[m])}
          onClick={() => onCambio(m)}
          className="group flex h-9 w-9 items-center justify-center"
        >
          <span className={`block h-3.5 w-3.5 rounded-full border-2 border-[#fff4e0] transition-colors ${modo === m ? 'bg-[#fff4e0]' : 'bg-transparent group-hover:bg-[#fff4e0]/40'}`} />
        </button>
      ))}
    </div>
  );
}
