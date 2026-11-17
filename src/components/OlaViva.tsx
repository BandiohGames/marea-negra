import { useEffect, useRef, type RefObject } from 'react';
import { useAnimaciones } from '../lib/animaciones';
import { useTema } from '../lib/tema';
import { iluminarOla } from '../lib/luzPortada';

// La ola del surfista como diorama de recortes: UNA foto (tubo en Teahupo'o, Unsplash, ver
// CREDITOS.md) separada en tres capas opacas que se dibujan una encima de otra:
//  1. fondo: la pared y el interior del tubo (el surfista borrado con relleno),
//  2. surfista: él y su tabla,
//  3. frente: la cortina de espuma que cae a su izquierda y el agua desenfocada de adelante.
// Las tres comparten la luz porque salen de la misma foto: no hace falta igualar con filtros.
// Todo se mueve con UNA sola fase de 4 s (empuje del agua). Al empujar, el tubo se acerca a la
// cámara (zoom y paneo; el frente un poco más porque está más cerca) y el surfista, montado sobre la
// pared, reacciona con un poco de retraso: se recoge, baja, avanza hacia la salida y se inclina.
// En reposo (sin animaciones) se ve la foto tal cual.
// RENDIMIENTO: un lienzo a resolución reducida y 30 cuadros por segundo; quieto fuera de vista, sin
// foco o con las animaciones pausadas (las animaciones CSS de capas grandes trababan otros videos).

const ESCENA = { ancho: 1920, alto: 1005 };
/** Posición de cada capa recortada dentro de la escena [x, y] */
const FRENTE = { x: 0, y: 34 };
const SURFISTA = { x: 863, y: 456 };
/** Donde apoya los pies: el centro de su giro y de su compresión */
const PIES = { x: 906, y: 586 };
/** Fondo del tubo: el punto hacia el que se hace el zoom */
const ANCLA = { x: 1152, y: 461 };
const T = 4; // segundos de un empuje

// Recorrido de cada capa con el empuje al máximo (w = 1). El zoom siempre es ≥ 1 y el paneo es menor
// que lo que crece la imagen hacia cada borde, así nunca asoma el vacío.
const MOV = {
  fondo: { zoom: 0.04, x: -9, y: 10 },
  frente: { zoom: 0.055, x: -13, y: 14 },
  surfista: { x: -4, y: 9, girar: [1, -2], recoger: 0.03, retraso: 0.55 },
  /** La espuma de la orilla (arriba, fuera del lienzo): sube hacia la arena con el empuje, en px CSS */
  orilla: { y: -12, x: -3, retraso: 0.25 },
};

const cargar = (src: string) =>
  new Promise<HTMLImageElement>((ok, mal) => {
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => ok(im);
    im.onerror = mal;
    im.src = src;
  });

/** `orilla`: el borde de arena y espuma de arriba; se mueve con la misma fase que la ola. */
export function OlaViva({ orilla }: { orilla?: RefObject<HTMLElement | null> }) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const [activas] = useAnimaciones();
  const [tema] = useTema();

  useEffect(() => {
    const cv = lienzo.current;
    const ctx = cv?.getContext('2d', { alpha: false });
    if (!cv || !ctx) return;
    let vivo = true, raf = 0, ultimo = 0, visible = false;
    let fondo: CanvasImageSource | null = null, frente: CanvasImageSource | null = null, surf: CanvasImageSource | null = null;
    let W = 1, H = 1;
    let rec = { sx: 0, sy: 0, k: 1 };
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mover = activas && !reducir;

    const medir = () => {
      const r = cv.getBoundingClientRect();
      // Resolución del lienzo: el 85 % de los píxeles REALES de la pantalla (en el celular hay 2–3 por
      // punto CSS; sin contar eso el lienzo se estiraba ×3 y se veía pixelado), con tope de 1400 de ancho
      // para que el costo por cuadro no crezca en pantallas grandes
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const f = Math.min(0.85 * dpr, 1400 / Math.max(1, r.width));
      W = Math.max(1, Math.round(r.width * f));
      H = Math.max(1, Math.round(r.height * f));
      cv.width = W; cv.height = H;
      // en pantallas anchas se ve el 80 % del ancho de la foto: el tubo llena la sección
      const k = Math.max(W / (ESCENA.ancho * 0.8), H / ESCENA.alto);
      const sw = W / k, sh = H / k;
      // el surfista un poco a la izquierda del centro; se ve del labio al agua de adelante
      rec = {
        sx: Math.min(Math.max(PIES.x - sw * 0.4, 0), ESCENA.ancho - sw),
        sy: Math.min(Math.max(PIES.y + 160 - sh, 0), ESCENA.alto - sh),
        k,
      };
    };

    /** Deja el contexto con la capa escalada `zoom` alrededor del ancla y corrida (dx, dy). */
    const encuadre = (zoom: number, dx: number, dy: number) => {
      const { sx, sy, k } = rec;
      ctx.setTransform(k * zoom, 0, 0, k * zoom, k * (ANCLA.x * (1 - zoom) + dx - sx), k * (ANCLA.y * (1 - zoom) + dy - sy));
    };

    const dibujar = (ahora: number) => {
      if (!fondo || !frente || !surf) return;
      const fase = mover ? ((ahora / 1000) / T) * Math.PI * 2 : 0;
      const w = (1 - Math.cos(fase)) / 2; // empuje del agua: 0 → 1 → 0
      const ws = (1 - Math.cos(fase - MOV.surfista.retraso)) / 2; // el surfista lo siente un poco después

      // 1. pared y tubo
      encuadre(1 + MOV.fondo.zoom * w, MOV.fondo.x * w, MOV.fondo.y * w);
      ctx.drawImage(fondo, 0, 0);

      // 2. surfista: va pegado a la pared (misma transformación que el fondo) y además reacciona
      const s = MOV.surfista;
      const giro = ((s.girar[0] + (s.girar[1] - s.girar[0]) * ws) * Math.PI) / 180;
      ctx.translate(PIES.x + s.x * ws, PIES.y + s.y * ws);
      ctx.rotate(mover ? giro : 0);
      ctx.scale(1, 1 - s.recoger * ws);
      ctx.drawImage(surf, SURFISTA.x - PIES.x, SURFISTA.y - PIES.y);

      // 3. cortina y agua de adelante, más cerca de la cámara: se mueven un poco más
      encuadre(1 + MOV.frente.zoom * w, MOV.frente.x * w, MOV.frente.y * w);
      ctx.drawImage(frente, FRENTE.x, FRENTE.y);
      ctx.setTransform(1, 0, 0, 1, 0, 0);

      // la espuma de la orilla acompaña el empuje (solo transform: lo mueve el compositor)
      const o = orilla?.current;
      if (o) {
        const wo = mover ? (1 - Math.cos(fase - MOV.orilla.retraso)) / 2 : 0;
        o.style.transform = `translate3d(${(MOV.orilla.x * wo).toFixed(2)}px, ${(MOV.orilla.y * wo).toFixed(2)}px, 0)`;
      }
    };

    const paso = (ahora: number) => {
      raf = 0;
      if (!vivo || !visible || !document.hasFocus() || document.visibilityState !== 'visible') return;
      if (ahora - ultimo >= 33) { ultimo = ahora; dibujar(ahora); }
      raf = requestAnimationFrame(paso);
    };
    const pedir = () => { if (mover && !raf && visible) raf = requestAnimationFrame(paso); };

    Promise.all([
      cargar('/fotos/fondos/tubo-fondo-1920.webp'),
      cargar('/fotos/fondos/tubo-frente-1920.webp'),
      cargar('/fotos/fondos/tubo-surfista.webp'),
    ])
      .then(([a, b, c]) => {
        if (!vivo) return;
        // la luz del tema se hornea una vez por capa (lib/luzPortada), nunca por cuadro
        // (cada capa con su lugar en la escena: la luz es la misma para las tres)
        fondo = iluminarOla(a, tema, 'agua', { x: 0, y: 0 }, ESCENA);
        frente = iluminarOla(b, tema, 'frente', FRENTE, ESCENA);
        surf = iluminarOla(c, tema, 'surfista', SURFISTA, ESCENA);
        medir();
        dibujar(performance.now());
        pedir();
      })
      .catch(() => undefined);

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; pedir(); }, { rootMargin: '200px 0px' });
    io.observe(cv);
    const ro = new ResizeObserver(() => { if (fondo) { medir(); dibujar(performance.now()); } });
    ro.observe(cv);
    const foco = () => pedir();
    window.addEventListener('focus', foco);
    document.addEventListener('visibilitychange', foco);
    return () => {
      vivo = false;
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('focus', foco);
      document.removeEventListener('visibilitychange', foco);
    };
  }, [activas, orilla, tema]);

  return <canvas ref={lienzo} className="absolute inset-0 block h-full w-full" aria-hidden="true" />;
}
