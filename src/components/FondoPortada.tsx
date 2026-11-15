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
      {modo === 'recortes' && <Parallax capas={RECORTES} quieto={quieto} arena={GEOMETRIA.recortes.arena} fondo="#cdb692 url(/fotos/recortes/kraft.webp)" horizonte={GEOMETRIA.recortes.horizonte} palmeras={PALMERAS} />}
      {/* Velo del cielo: oscurece solo la parte alta (donde puede caer el texto en pantallas anchas)
          y se desvanece antes del horizonte. En los modos de lienzo lo dibuja el lienzo (así las
          palmeras pueden ir por encima). */}
      {(modo === 'foto' || modo === 'video') && <div
        className="absolute inset-0"
        style={{
          background: veloCss(g.horizonte),
        }}
      />}
    </>
  );
}

const veloCss = (h: number) =>
  `linear-gradient(180deg, rgba(0,43,90,0.95) 0%, rgba(0,43,90,0.8) ${h * 0.42}%, rgba(0,43,90,0.45) ${h * 0.7}%, rgba(0,43,90,0.12) ${h * 0.89}%, rgba(0,43,90,0) ${h}%)`;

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
  /** Deriva continua hacia la izquierda: segundos por vuelta completa (se repite en espejo, sin costura). */
  deriva?: number;
  /** Cruza el escenario de izquierda a derecha y vuelve a entrar: segundos por cruce. */
  cruza?: number;
  /** Oleaje de orilla: el agua llega rápido y se retira lento (t = segundos por ola, avance en %
   *  del alto de la capa). Las olas vienen en series (una de cada tres, más grande); deja estela. */
  oleaje?: { t: number; avance: number; f?: number; estela?: boolean };
  /** Vaivén del mar con series: amplitud vertical en % del alto. */
  marejada?: { t: number; ay: number };
  /** Capa de mar que sube con el paso de cada ola (mismo calendario que la orilla). retraso en s:
   *  las capas de más cerca reciben la ola después, así se ve que viene hacia la playa.
   *  ax, ay = amplitud en % del ancho y del alto del escenario; vaiven = segundos del ir y venir de
   *  lado (más corto mientras más cerca: lo cercano se mueve más rápido, como en un diorama). */
  serie?: { ax: number; ay: number; retraso: number; vaiven: number };
  /** Lámina de espuma que sube por la arena con cada ola (avance en % del alto del escenario). */
  orilla?: { avance: number; retraso: number };
  /** Ancho y lado izquierdo en % del escenario. */
  ancho?: number;
  izq?: number;
  rot?: number;
}

const CAPAS: Capa[] = [
  { src: 'capas/cielo', top: 0, alto: 46.99, x: 4, y: 3, s: 0.2 },
  { src: 'capas/nubes', top: 0, alto: 46.99, x: 9, y: 5, s: 0.16, deriva: 150, ancho: 108, izq: -4 },
  { src: 'capas/mar', top: 46.47, alto: 15.51, x: 14, y: 6, s: 0.09, marejada: { t: 9, ay: 1.1 } },
  { src: 'capas/arena', top: 59.95, alto: 40.05, x: 26, y: 8, s: 0 },
  { src: 'capas/espuma', top: 48.96, alto: 32.98, x: 20, y: 7, s: 0.035, oleaje: { t: 9, avance: 9, estela: true } },
];

/** Las olas no son todas iguales: cada una dura y llega distinto (d = duración relativa, f = fuerza).
 *  Siete olas que se repiten; con períodos desparejos no se nota el ciclo. */
const OLAS = [
  { d: 1.0, f: 0.8 },
  { d: 0.86, f: 0.62 },
  { d: 1.12, f: 1.05 },
  { d: 1.2, f: 1.25 },
  { d: 0.9, f: 0.7 },
  { d: 1.05, f: 0.95 },
  { d: 0.87, f: 0.6 },
];
const VUELTA_OLAS = OLAS.reduce((s, o) => s + o.d, 0);
/** Segundos de una ola media en la portada de recortes. */
const T_OLA = 6.5;

/** En qué ola va el tiempo `seg` (T = segundos de una ola media) y qué fracción de ella (p de 0 a 1). */
function olaEn(seg: number, T: number) {
  let t = (((seg / T) % VUELTA_OLAS) + VUELTA_OLAS) % VUELTA_OLAS;
  for (let i = 0; i < OLAS.length; i++) {
    if (t < OLAS[i].d) return { i, p: t / OLAS[i].d };
    t -= OLAS[i].d;
  }
  return { i: 0, p: 0 };
}

/** Avance del agua en la orilla (0 a ~1,25): llega rápido, se queda un instante y se retira lento. */
function oleada(seg: number, T: number): number {
  const { i, p } = olaEn(seg, T);
  let v: number;
  if (p < 0.28) {
    // llega: toma velocidad en un instante (sin salto desde quieta), corre y frena al final
    const x = p / 0.28;
    v = 1 - (1 - x) ** 2.4 * (1 + 2.4 * x);
  } else if (p < 0.34) v = 1; // se queda
  else {
    const x = (p - 0.34) / 0.66; // se retira (arranca lento, acelera y se apaga)
    v = 1 - x * x * (3 - 2 * x);
  }
  return v * OLAS[i].f;
}

/** Hinchazón del mar: sube un poco antes de que cada ola llegue a la orilla y baja cuando rompe.
 *  Va con el mismo calendario de olas que la espuma, así mar y orilla se mueven juntos. */
function hinchazon(seg: number, T: number): number {
  const { i, p } = olaEn(seg, T);
  const o = OLAS[i], sig = OLAS[(i + 1) % OLAS.length];
  const desde = p * o.d, hasta = (1 - p) * o.d; // en olas medias
  const campana = (x: number) => Math.exp(-(x * x) / (2 * 0.16 * 0.16));
  return o.f * campana(desde + 0.06) + sig.f * campana(hasta - 0.06);
}

/** Palmera de primer plano (solo pantallas anchas), armada con recortes de una foto real: tronco,
 *  el centro de la copa (debajo) y cada hoja entera por separado encima. Cada hoja gira un poco
 *  alrededor del centro de la copa, a su ritmo, y toda la palmera se mece desde la base.
 *  x, y = centro de la copa en % del escenario; copa = radio de la copa en % del ancho del escenario;
 *  inclin en grados; espejo = dibujada al revés (el tronco sale hacia el otro lado). */
export interface Palmera { x: number; y: number; copa: number; inclin: number; espejo?: boolean; f: number; fuerza: number }

/** Atlas de la palmera (script desde la foto CC0 «Light blue sky», ver CREDITOS.md): centro de la copa
 *  y por pieza [tipo, x en el atlas, ancho, alto, x e y dentro del recorte]. Radio de la copa: RADIO_COPA px. */
type PiezaPalma = [string, number, number, number, number, number];
const PALMA: Record<'1920' | '1280', { centro: [number, number]; piezas: PiezaPalma[] }> = {
  '1920': { centro: [261.7, 261.6], piezas: [['tronco', 0, 265, 228, 232, 262], ['nucleo', 267, 118, 120, 201, 201], ['hoja', 387, 113, 162, 219, 30], ['hoja', 502, 111, 170, 161, 49], ['hoja', 615, 142, 151, 244, 104], ['hoja', 759, 163, 182, 120, 95], ['hoja', 924, 194, 143, 254, 145], ['hoja', 1120, 112, 89, 322, 181], ['hoja', 1234, 204, 100, 29, 212], ['hoja', 1440, 187, 130, 259, 255], ['hoja', 1629, 115, 148, 145, 269]] },
  '1280': { centro: [174.5, 174.4], piezas: [['tronco', 0, 180, 155, 153, 173], ['nucleo', 182, 83, 84, 132, 132], ['hoja', 267, 79, 112, 144, 18], ['hoja', 348, 78, 118, 105, 30], ['hoja', 428, 99, 105, 160, 67], ['hoja', 529, 113, 125, 78, 61], ['hoja', 644, 133, 99, 167, 95], ['hoja', 779, 78, 63, 213, 119], ['hoja', 859, 140, 71, 17, 139], ['hoja', 1001, 128, 90, 171, 168], ['hoja', 1131, 80, 103, 95, 177]] },
};
const RADIO_COPA = { '1920': 261, '1280': 174 };
/** Ritmo propio de cada hoja: amplitud (grados), período (s) y desfase. */
const RITMO_HOJAS = [
  { a: 2.2, t: 3.1, f: 0.3 }, { a: 2.6, t: 3.7, f: 2.1 }, { a: 3.0, t: 2.9, f: 4.0 }, { a: 2.8, t: 3.4, f: 1.2 },
  { a: 3.2, t: 4.1, f: 5.1 }, { a: 2.5, t: 3.3, f: 3.3 }, { a: 3.4, t: 2.7, f: 0.9 }, { a: 2.9, t: 3.9, f: 2.7 },
  { a: 3.1, t: 3.0, f: 4.4 },
];

export function Parallax({ capas, quieto, arena, fondo, horizonte, palmeras }: { capas: Capa[]; quieto: boolean; arena: string; fondo?: string; horizonte: number; palmeras?: Palmera[] }) {
  // RENDIMIENTO: todas las capas se dibujan en UN solo <canvas>. Antes cada capa era un elemento
  // HTML que se movía con transform: en cada cuadro el navegador recalculaba estilos y rearmaba
  // las capas de composición (eso es lo que trababa un video abierto al lado). Ahora por cuadro
  // solo hay 5 a 8 drawImage sobre una superficie, a resolución reducida (es un fondo).
  // Animación en bucle (nubes que derivan, mar y espuma que van y vienen), sin seguir al mouse ni
  // al scroll; se pausa si la portada no se ve, la ventana no tiene el foco o la pestaña está oculta.
  const lienzo = useRef<HTMLCanvasElement>(null);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    const cv = lienzo.current;
    if (!cv) return;
    const ctx = cv.getContext('2d', { alpha: false });
    if (!ctx) return;
    let vivo = true;
    // Resolución: 80 % del tamaño en pantalla (sin pasar de 1600 px de ancho), sin multiplicar por la
    // densidad de píxeles. El fondo es una foto suave: no se nota y es la mitad de trabajo o menos.
    let W = 0, H = 0, anchoCss = 1;
    let velo: CanvasGradient | null = null;
    const medir = () => {
      const r = cv.getBoundingClientRect();
      anchoCss = r.width;
      const f = Math.min(0.7, 1400 / Math.max(1, r.width));
      W = Math.max(1, Math.round(r.width * f));
      H = Math.max(1, Math.round(r.height * f));
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; horneadas = null; }
      // Velo del cielo (el mismo de la foto fija): oscurece la parte alta y se apaga en el horizonte
      velo = ctx.createLinearGradient(0, 0, 0, H);
      const hz = horizonte / 100;
      velo.addColorStop(0, 'rgba(0,43,90,0.95)');
      velo.addColorStop(hz * 0.42, 'rgba(0,43,90,0.8)');
      velo.addColorStop(hz * 0.7, 'rgba(0,43,90,0.45)');
      velo.addColorStop(hz * 0.89, 'rgba(0,43,90,0.12)');
      velo.addColorStop(hz, 'rgba(0,43,90,0)');
      // Fundido de arriba al azul del cielo (va dentro del lienzo, bajo las palmeras)
      fundido = ctx.createLinearGradient(0, 0, 0, H * 0.16);
      fundido.addColorStop(0, 'rgba(0,43,90,1)');
      fundido.addColorStop(1, 'rgba(0,43,90,0)');
    };
    let fundido: CanvasGradient | null = null;
    const ponerVelo = () => {
      if (velo) { ctx.fillStyle = velo; ctx.fillRect(0, 0, W, H); }
      if (fundido) { ctx.fillStyle = fundido; ctx.fillRect(0, 0, W, Math.ceil(H * 0.16)); }
    };
    // Cada capa se prepara UNA vez al tamaño exacto del lienzo (y ya girada): en cada cuadro solo
    // se copia, sin escalar ni girar. Se rehace solo si cambia el tamaño.
    type Horneada = { cv: HTMLCanvasElement; dx: number; dy: number } | null;
    let horneadas: Horneada[] | null = null;
    let fondoListo: HTMLCanvasElement | null = null;
    const geometria = () => {
      const esc = 1.06;
      const eh = H * esc, ew = Math.max(W, H * 1.5) * esc;
      return { ew, eh, ex: (W - ew) / 2, ey: (H - eh) / 2 };
    };
    const hornear = () => {
      const { ew, eh } = geometria();
      horneadas = capas.map((c, i) => {
        const im = imgs[i];
        if (!im.complete || !im.naturalWidth) return null;
        const lw = ((c.ancho ?? 100) / 100) * ew, lh = (c.alto / 100) * eh;
        const rad = ((c.rot ?? 0) * Math.PI) / 180;
        const bw = Math.ceil(Math.abs(lw * Math.cos(rad)) + Math.abs(lh * Math.sin(rad))) + 2;
        const bh = Math.ceil(Math.abs(lw * Math.sin(rad)) + Math.abs(lh * Math.cos(rad))) + 2;
        const o = document.createElement('canvas');
        o.width = bw; o.height = bh;
        const oc = o.getContext('2d');
        if (!oc) return null;
        oc.imageSmoothingQuality = 'high';
        if (c.deriva) {
          // Doble ancho: la imagen y su espejo. Al correrse una vuelta, el final empalma con el inicio.
          o.width = Math.ceil(lw) * 2; o.height = Math.ceil(lh);
          oc.drawImage(im, 0, 0, Math.ceil(lw), Math.ceil(lh));
          oc.save();
          oc.translate(Math.ceil(lw) * 2, 0);
          oc.scale(-1, 1);
          oc.drawImage(im, 0, 0, Math.ceil(lw), Math.ceil(lh));
          oc.restore();
          return { cv: o, dx: 0, dy: 0 };
        }
        oc.translate(bw / 2, bh / 2);
        if (rad) oc.rotate(rad);
        oc.drawImage(im, -lw / 2, -lh / 2, lw, lh);
        return { cv: o, dx: (lw - bw) / 2, dy: (lh - bh) / 2 };
      });
      // Palmera: cada pieza (tronco, hojas, centro) ya escalada al tamaño en que se dibuja
      palmaHorneada = null;
      if (palmeras?.length && palmaAtlas?.naturalWidth) {
        palmaHorneada = palmeras.map((p) => {
          const sc = ((p.copa / 100) * ew) / RADIO_COPA[ancho];
          const esc = (src: CanvasImageSource, sx: number, sy: number, sw: number, sh: number) => {
            const o = document.createElement('canvas');
            o.width = Math.max(1, Math.round(sw * sc)); o.height = Math.max(1, Math.round(sh * sc));
            const oc = o.getContext('2d');
            if (oc) { oc.imageSmoothingQuality = 'high'; oc.drawImage(src, sx, sy, sw, sh, 0, 0, o.width, o.height); }
            return o;
          };
          return { sc, piezas: PALMA[ancho].piezas.map(([, ax, aw, ah]) => esc(palmaAtlas!, ax, 0, aw, ah)) };
        });
      }
      fondoListo = null;
      if (patron) {
        fondoListo = document.createElement('canvas');
        fondoListo.width = W; fondoListo.height = H;
        const fc = fondoListo.getContext('2d');
        if (fc) { fc.fillStyle = patron; fc.fillRect(0, 0, W, H); }
      }
    };
    medir();
    const ancho = W > 1100 ? '1920' : '1280';
    const imgs = capas.map((c) => {
      const im = new Image();
      im.decoding = 'async';
      im.src = `/fotos/${c.src}-${ancho}.webp`;
      return im;
    });
    let patron: CanvasPattern | null = null;
    const colorFondo = fondo?.match(/#[0-9a-f]{6}/i)?.[0] ?? '#002b5a';
    const urlFondo = fondo?.match(/url\(([^)]+)\)/)?.[1];
    const promesas: Promise<unknown>[] = imgs.map((im) => im.decode().catch(() => undefined));
    // Palmeras: solo se bajan en pantallas anchas (en el celular no se muestran)
    let palmaAtlas: HTMLImageElement | null = null;
    let palmaHorneada: { sc: number; piezas: HTMLCanvasElement[] }[] | null = null;
    if (palmeras?.length && anchoCss >= 900) {
      palmaAtlas = new Image(); palmaAtlas.src = `/fotos/recortes/palma-${ancho}.webp`;
      promesas.push(palmaAtlas.decode().catch(() => undefined));
    }
    if (urlFondo) {
      const k = new Image();
      k.src = urlFondo;
      promesas.push(k.decode().then(() => { patron = ctx.createPattern(k, 'repeat'); }).catch(() => undefined));
    }

    let raf = 0;
    let visible = true, enfocada = document.hasFocus();
    const seMueve = !quieto && capas.some((c) => c.ola || c.deriva || c.cruza || c.oleaje || c.marejada || c.serie || c.orilla);
    const activo = () => visible && enfocada && document.visibilityState === 'visible';

    const dibujar = (ahora: number) => {
      // Escenario 3:2 centrado que cubre el lienzo, un 6 % más grande para que nunca se vea el borde
      if (!horneadas) hornear();
      const { ew, eh, ex, ey } = geometria();
      if (fondoListo) ctx.drawImage(fondoListo, 0, 0);
      else { ctx.fillStyle = colorFondo; ctx.fillRect(0, 0, W, H); }
      const seg = ahora / 1000;
      const ancha = anchoCss >= 900;
      capas.forEach((c, i) => {
        const hb = horneadas?.[i];
        if (!hb) return;
        const lw = ((c.ancho ?? 100) / 100) * ew, lh = (c.alto / 100) * eh;
        let lx = ex + ((c.izq ?? 0) / 100) * ew, ly = ey + (c.top / 100) * eh;
        if (c.deriva) {
          // La tira doble mide 2 vueltas; se dibuja dos veces seguidas para cubrir siempre el ancho
          const largo = Math.ceil(lw) * 2;
          const x0 = lx - ((seg / c.deriva) * Math.ceil(lw)) % largo;
          ctx.drawImage(hb.cv, x0, ly);
          ctx.drawImage(hb.cv, x0 + largo, ly);
          return;
        }
        if (c.cruza) {
          // Entra por la izquierda, cruza y vuelve a entrar (recorre el ancho más el de la nube)
          const recorrido = ew + lw;
          lx = ex - lw + ((((c.izq ?? 0) / 100) * ew + lw + (seg / c.cruza) * recorrido) % recorrido);
        }
        if (c.ola) {
          const fase = (seg / c.ola.t) * 2 * Math.PI + (c.ola.f ?? 0);
          lx += (Math.sin(fase) * c.ola.ax * lw) / 100;
          ly += (Math.sin(fase * 1.3 + 0.8) * c.ola.ay * lh) / 100;
        }
        if (c.marejada) {
          // El mar se hincha antes de cada ola (mismo calendario que la espuma) y además se mece suave
          const { t: T, ay } = c.marejada;
          const h = hinchazon(seg, T);
          ly += ((-h * ay + Math.sin((seg / (T * 0.55)) * 2 * Math.PI) * ay * 0.18) * lh) / 100;
          lx += (h * ay * 0.35 * lh) / 100;
        }
        if (c.serie) {
          // La ola pasa por esta capa: sube y se corre un poco hacia un lado; las capas de más cerca
          // la reciben después (retraso), así se ve avanzar hacia la playa
          const { ax, ay, retraso } = c.serie;
          const h = hinchazon(seg - retraso, T_OLA);
          ly -= (h * ay * eh) / 100;
          lx += ((Math.sin(((seg - retraso) / c.serie.vaiven) * 2 * Math.PI) * 0.6 + h * 0.5) * ax * ew) / 100;
        }
        if (c.orilla) {
          // La lámina de agua sube por la arena. Al retirarse deja una película húmeda: la misma lámina,
          // tenue y un poco atrás en el tiempo (queda más abajo mientras el agua baja)
          const { avance, retraso } = c.orilla;
          const estela = (oleada(seg - retraso - 0.9, T_OLA) * avance * eh) / 100;
          ctx.globalAlpha = 0.28;
          ctx.drawImage(hb.cv, lx + hb.dx, ly + hb.dy + estela);
          ctx.globalAlpha = 1;
          ly += (oleada(seg - retraso, T_OLA) * avance * eh) / 100;
        }
        if (c.oleaje) {
          // La espuma sube por la arena (se estira hacia abajo desde su borde de arriba)
          const { t: T, avance, f = 0, estela } = c.oleaje;
          const tam = (v: number) => (avance * v * lh) / 100;
          const v = oleada(seg + f, T);
          if (estela) {
            // Estela: el agua que todavía baja por la arena, tenue y un poco atrás en el tiempo
            ctx.globalAlpha = 0.32;
            ctx.drawImage(hb.cv, lx + hb.dx, ly + hb.dy, hb.cv.width, hb.cv.height + tam(oleada(seg + f - T * 0.12, T)));
            ctx.globalAlpha = 1;
          }
          ctx.drawImage(hb.cv, lx + hb.dx, ly + hb.dy, hb.cv.width, hb.cv.height + tam(v));
          return;
        }
        ctx.drawImage(hb.cv, lx + hb.dx, ly + hb.dy);
      });
      ponerVelo();
      if (palmaHorneada && palmeras && ancha) {
        // Palmeras al frente (por encima del velo, así no se oscurecen)
        const P = PALMA[ancho];
        palmeras.forEach((p, k) => {
          const ph = palmaHorneada![k];
          const cx = P.centro[0] * ph.sc, cy = P.centro[1] * ph.sc;
          const largo = eh * 0.7; // de la copa a la base del tronco (fuera de la pantalla)
          // Toda la palmera se mece desde la base; una racha común mueve todas las hojas a la vez
          const vaiven = (Math.sin((seg / 8.5) * 2 * Math.PI + p.f) * 0.7 + Math.sin((seg / 3.7) * 2 * Math.PI + p.f * 2) * 0.18) * p.fuerza;
          const racha = Math.sin((seg / 6.3) * 2 * Math.PI + p.f) * 2.2 * p.fuerza;
          ctx.save();
          ctx.translate(ex + (p.x / 100) * ew, ey + (p.y / 100) * eh);
          ctx.rotate((p.inclin * Math.PI) / 180);
          if (p.espejo) ctx.scale(-1, 1);
          // la base queda abajo a la derecha del recorte (el tronco de la foto sale en diagonal)
          ctx.translate(largo * 0.7, largo * 0.7);
          ctx.rotate((vaiven * Math.PI) / 180);
          ctx.translate(-largo * 0.7, -largo * 0.7);
          let j = 0;
          P.piezas.forEach((pz, n) => {
            const img = ph.piezas[n];
            const x = -cx + pz[4] * ph.sc, y = -cy + pz[5] * ph.sc;
            if (pz[0] !== 'hoja') { ctx.drawImage(img, x, y); return; }
            // Las hojas vecinas se mueven parecido (el desfase depende de hacia dónde apunta la hoja):
            // el viento recorre la copa como una onda y las uniones entre hojas casi no se abren
            const r = RITMO_HOJAS[j++ % RITMO_HOJAS.length];
            const th = Math.atan2(pz[5] + pz[3] / 2 - P.centro[1], pz[4] + pz[2] / 2 - P.centro[0]);
            const onda = Math.sin((seg / 3.4) * 2 * Math.PI + th * 0.9 + p.f) * 1.5 + Math.sin((seg / 2.3) * 2 * Math.PI + th * 1.6) * 0.5;
            const ang = ((onda + Math.sin((seg / r.t) * 2 * Math.PI + r.f) * r.a * 0.25) * p.fuerza + racha) * (Math.PI / 180);
            const crece = 1 + Math.sin((seg / 4.4) * 2 * Math.PI + th + p.f) * 0.015 * p.fuerza;
            ctx.save();
            ctx.rotate(ang);
            ctx.scale(crece, crece);
            ctx.drawImage(img, x, y);
            ctx.restore();
          });
          ctx.restore();
        });
      }
    };

    // Bucle continuo: un cuadro por refresco de pantalla mientras la portada se ve y la ventana
    // tiene el foco. Nada sigue al mouse ni al scroll: el lienzo se desplaza con la página como
    // una imagen más, así el scroll no tiene desfase.
    const paso = (ahora: number) => {
      raf = 0;
      if (!vivo || !activo()) return;
      dibujar(ahora);
      if (seMueve) raf = requestAnimationFrame(paso);
    };
    const pedir = () => { if (!raf && activo() && seMueve) raf = requestAnimationFrame(paso); };
    const foco = (e: Event) => {
      enfocada = e.type === 'blur' ? false : e.type === 'focus' ? true : document.hasFocus();
      pedir();
    };
    let listoRef = false;
    const cambioTamano = () => { medir(); if (listoRef) dibujar(performance.now()); };

    Promise.all(promesas).then(() => {
      if (!vivo) return;
      listoRef = true;
      hornear();
      dibujar(performance.now());
      setListo(true);
      pedir();
    });
    const obs = new IntersectionObserver(([e]) => { visible = e.isIntersecting; pedir(); });
    obs.observe(cv);
    const ro = new ResizeObserver(cambioTamano);
    ro.observe(cv);
    window.addEventListener('focus', foco);
    window.addEventListener('blur', foco);
    document.addEventListener('visibilitychange', foco);
    return () => {
      vivo = false;
      if (raf) cancelAnimationFrame(raf);
      obs.disconnect();
      ro.disconnect();
      window.removeEventListener('focus', foco);
      window.removeEventListener('blur', foco);
      document.removeEventListener('visibilitychange', foco);
    };
  }, [quieto, capas, fondo, horizonte, palmeras]);

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: fondo ?? '#002b5a' }}>
      {/* Mientras cargan las capas se ve la foto fija; el lienzo aparece cuando ya tiene la escena */}
      {!listo && <><FotoFija /><div className="absolute inset-0" style={{ background: veloCss(horizonte) }} /></>}
      <canvas ref={lienzo} className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${listo ? 'opacity-100' : 'opacity-0'}`} aria-hidden="true" />
      {/* Fundido fijo abajo (a la arena); el de arriba lo dibuja el lienzo */}
      {!listo && <div className="absolute inset-x-0 top-0 h-[16%] bg-gradient-to-b from-[#002b5a] to-transparent" />}
      <div className="absolute inset-x-0 bottom-0 h-[10%]" style={{ background: `linear-gradient(to top, ${arena}, transparent)` }} />
    </div>
  );
}

// Recortes de revista: la misma foto cortada en piezas de papel (borde blanco, trama y sombra ya
// vienen en cada imagen). Cada pieza queda algo girada y flota a su ritmo; entre ellas asoma papel kraft.
const RECORTES: Capa[] = [
  // De atrás hacia adelante. El cielo es la última capa (va al fondo de todo) y llega hasta abajo
  // para que nunca asome el kraft. El mar está hecho de franjas de la misma foto (enderezada) cortadas a
  // tijera con olas que crecen hacia la orilla; cada franja deja una sombra suave sobre la de atrás.
  // Generadas con un script (ver CREDITOS.md). Todas miden 108 % del ancho: lugar para mecerse.
  { src: 'recortes/cielo', top: 0, alto: 78.125, izq: -4, ancho: 108, x: 4, y: 3, s: 0.2 },
  { src: 'recortes/mar1', top: 45.234, alto: 11.016, izq: -4, ancho: 108, x: 0, y: 0, s: 0, serie: { ax: 0.35, ay: 0.3, retraso: 0, vaiven: 17 } },
  { src: 'recortes/mar2', top: 46.484, alto: 16.016, izq: -4, ancho: 108, x: 0, y: 0, s: 0, serie: { ax: 0.7, ay: 0.85, retraso: 0.45, vaiven: 13 } },
  { src: 'recortes/mar3', top: 54.062, alto: 16.25, izq: -4, ancho: 108, x: 0, y: 0, s: 0, serie: { ax: 1.1, ay: 1.4, retraso: 0.95, vaiven: 10 } },
  { src: 'recortes/mar4', top: 58.906, alto: 24.688, izq: -4, ancho: 108, x: 0, y: 0, s: 0, serie: { ax: 1.5, ay: 2.0, retraso: 1.45, vaiven: 7.5 } },
  { src: 'recortes/arena', top: 63.438, alto: 36.562, izq: -4, ancho: 108, x: 0, y: 0, s: 0 },
  // La arena no tiene corte: se funde con la espuma. Encima, la lámina de agua que sube por la arena
  // (semitransparente, con encaje de espuma) después de que la ola pasa por la última franja
  { src: 'recortes/orilla', top: 57.188, alto: 23.984, izq: -4, ancho: 108, x: 0, y: 0, s: 0, orilla: { avance: 5.5, retraso: 1.75 } },
];

// Una palmera a cada lado, al frente, con la copa fuera de la columna del texto y el tronco saliendo
// por el borde de la pantalla. La izquierda es la foto en espejo; la derecha, más chica (más lejos).
const PALMERAS: Palmera[] = [
  { x: 7, y: 21, copa: 12, inclin: 0, espejo: true, f: 0, fuerza: 1 },
  { x: 94.5, y: 35, copa: 9.5, inclin: -4, f: 2.2, fuerza: 0.85 },
];

function Capas({ quieto }: { quieto: boolean }) {
  return <Parallax capas={CAPAS} quieto={quieto} arena={GEOMETRIA.capas.arena} horizonte={GEOMETRIA.capas.horizonte} />;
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
