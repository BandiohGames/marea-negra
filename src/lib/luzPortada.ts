import type { Tema } from './tema';

// Luz de la portada por tema: se aplica UNA vez al hornear cada capa del lienzo (FondoPortada),
// nunca por cuadro. Cada pieza recibe su propia luz (no un filtro encima de todo): el cielo cambia
// de color y gana sol, luna o estrellas; el mar refleja esa luz; la arena y las palmeras se tiñen
// según de dónde viene (al atardecer y de noche las palmeras quedan a contraluz).

export type TipoCapa = 'cielo' | 'mar' | 'arena' | 'orilla' | 'palma';
/** Posición en la pieza, en píxeles de la pieza: el astro, el horizonte y el radio del astro. */
export interface Lugar { w: number; h: number; astroX: number; astroY: number; horizonteY: number; radio: number; semilla: number }

type Ctx = CanvasRenderingContext2D;

/** Pinta sobre la pieza respetando su recorte (lo transparente sigue transparente). */
function conRecorte(cv: HTMLCanvasElement, pintar: (c: Ctx) => void) {
  const c = cv.getContext('2d');
  if (!c) return;
  const copia = document.createElement('canvas');
  copia.width = cv.width; copia.height = cv.height;
  copia.getContext('2d')?.drawImage(cv, 0, 0);
  c.save();
  // la pieza puede venir con la traslación con que se dibujó centrada: se pinta en sus coordenadas reales
  c.setTransform(1, 0, 0, 1, 0, 0);
  pintar(c);
  c.globalCompositeOperation = 'destination-in';
  c.globalAlpha = 1;
  c.drawImage(copia, 0, 0);
  c.restore();
  c.globalCompositeOperation = 'source-over';
}
function capa(c: Ctx, op: GlobalCompositeOperation, fill: string | CanvasGradient, alfa = 1) {
  c.globalCompositeOperation = op;
  c.globalAlpha = alfa;
  c.fillStyle = fill;
  c.fillRect(0, 0, c.canvas.width, c.canvas.height);
  c.globalAlpha = 1;
}
function vertical(c: Ctx, h: number, paradas: [number, string][]) {
  const g = c.createLinearGradient(0, 0, 0, h);
  paradas.forEach(([p, col]) => g.addColorStop(Math.min(1, Math.max(0, p)), col));
  return g;
}
/** Generador pseudoaleatorio con semilla (las estrellas y los destellos no cambian entre horneadas). */
function azar(semilla: number) {
  let s = semilla >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
/** Camino de luz sobre el agua: destellos horizontales cortos que se abren hacia la orilla. */
function reflejo(c: Ctx, l: Lugar, color: string, fuerza: number) {
  const r = azar(l.semilla);
  c.globalCompositeOperation = 'screen';
  const n = Math.round(l.h * 0.9);
  for (let i = 0; i < n; i++) {
    const y = r() * l.h;
    const abre = 0.5 + (y / l.h) * 0.9; // más ancho cerca
    const dx = (r() + r() + r() - 1.5) * l.radio * 2.2 * abre;
    const largo = l.radio * (0.25 + r() * 0.9) * abre;
    c.globalAlpha = fuerza * (0.25 + r() * 0.75) * Math.max(0, 1 - Math.abs(dx) / (l.radio * 3.4 * abre));
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(l.astroX + dx, y, largo, Math.max(0.6, l.h * 0.004 + r() * 1.2), 0, 0, Math.PI * 2);
    c.fill();
  }
  // brillo de fondo del camino
  const g = c.createLinearGradient(l.astroX - l.radio * 3, 0, l.astroX + l.radio * 3, 0);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.5, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  capa(c, 'screen', g, fuerza * 0.35);
}
function astro(c: Ctx, l: Lugar, nucleo: string, halo: string, haloRadio: number) {
  c.globalCompositeOperation = 'screen';
  const g = c.createRadialGradient(l.astroX, l.astroY, 0, l.astroX, l.astroY, l.radio * haloRadio);
  g.addColorStop(0, halo);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, l.w, l.h);
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = nucleo;
  c.beginPath();
  c.arc(l.astroX, l.astroY, l.radio, 0, Math.PI * 2);
  c.fill();
}

const LUCES: Record<Exclude<Tema, 'dia'>, Partial<Record<TipoCapa, (c: Ctx, l: Lugar) => void>>> = {
  atardecer: {
    cielo: (c, l) => {
      const hz = l.horizonteY / l.h;
      capa(c, 'color', vertical(c, l.h, [[0, '#3a2466'], [hz * 0.45, '#9b3d73'], [hz * 0.78, '#f2703f'], [hz, '#ffb85c'], [1, '#ffcf7a']]));
      capa(c, 'multiply', vertical(c, l.h, [[0, '#6c5a95'], [hz * 0.6, '#e9a3a0'], [hz, '#ffe2b8'], [1, '#ffe9c8']]));
      capa(c, 'soft-light', vertical(c, l.h, [[0, 'rgba(0,0,0,0)'], [hz * 0.7, 'rgba(255,150,80,0.6)'], [hz, 'rgba(255,200,120,0.9)']]));
      // el sol poniéndose: el mar (que va encima) le tapa la mitad de abajo
      astro(c, l, '#ffe7a8', 'rgba(255,170,80,0.85)', 9);
    },
    mar: (c, l) => {
      capa(c, 'multiply', '#e7a27e');
      capa(c, 'soft-light', 'rgba(255,140,60,0.55)');
      reflejo(c, l, 'rgba(255,196,110,0.95)', 0.9);
    },
    arena: (c) => { capa(c, 'multiply', '#f0b896'); capa(c, 'soft-light', 'rgba(255,130,60,0.35)'); },
    orilla: (c) => { capa(c, 'multiply', '#ffc9a6'); },
    // a contraluz: casi silueta, con un poco de color
    palma: (c) => { capa(c, 'multiply', '#5e3444'); capa(c, 'multiply', '#a56d6a'); },
  },
  noche: {
    cielo: (c, l) => {
      const hz = l.horizonteY / l.h;
      capa(c, 'color', vertical(c, l.h, [[0, '#0a1430'], [hz, '#1d3566'], [1, '#22406f']]));
      capa(c, 'multiply', vertical(c, l.h, [[0, '#1b2546'], [hz * 0.8, '#3d4f7d'], [hz, '#5a6d99'], [1, '#5a6d99']]));
      // estrellas: más en lo alto, ninguna cerca del horizonte
      const r = azar(l.semilla);
      c.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 260; i++) {
        const y = r() ** 1.6 * l.horizonteY * 0.85;
        c.globalAlpha = (0.25 + r() * 0.75) * (1 - y / l.horizonteY);
        c.fillStyle = r() > 0.85 ? '#ffe9c4' : '#eaf1ff';
        c.beginPath();
        c.arc(r() * l.w, y, 0.5 + r() * r() * 1.6, 0, Math.PI * 2);
        c.fill();
      }
      c.globalAlpha = 1;
      astro(c, l, '#f4f2e6', 'rgba(170,195,255,0.55)', 7);
      // luna con un lado apenas en sombra (volumen, sin dibujos)
      c.globalCompositeOperation = 'multiply';
      const g = c.createRadialGradient(l.astroX - l.radio * 0.35, l.astroY - l.radio * 0.3, l.radio * 0.2, l.astroX, l.astroY, l.radio * 1.05);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(1, 'rgba(170,178,205,1)');
      c.fillStyle = g;
      c.beginPath(); c.arc(l.astroX, l.astroY, l.radio, 0, Math.PI * 2); c.fill();
    },
    mar: (c, l) => {
      capa(c, 'multiply', '#304876');
      capa(c, 'multiply', '#8a9cc4');
      reflejo(c, l, 'rgba(205,220,255,0.9)', 0.55);
    },
    arena: (c) => { capa(c, 'multiply', '#5f6b8c'); capa(c, 'multiply', '#a9b4cf'); },
    orilla: (c) => { capa(c, 'multiply', '#7d8fb8'); },
    palma: (c) => { capa(c, 'multiply', '#1a2338'); capa(c, 'multiply', '#5c6a8a'); },
  },
  neon: {
    cielo: (c, l) => {
      const hz = l.horizonteY / l.h;
      capa(c, 'color', vertical(c, l.h, [[0, '#14063a'], [hz * 0.55, '#5b1a8f'], [hz * 0.88, '#e0267a'], [hz, '#ff7ab6'], [1, '#ff9ac6']]));
      capa(c, 'multiply', vertical(c, l.h, [[0, '#3a2a6e'], [hz * 0.7, '#b676c9'], [hz, '#ffd0e6'], [1, '#ffd0e6']]));
      // sol de neón con franjas (se abren hacia abajo)
      c.globalCompositeOperation = 'screen';
      const halo = c.createRadialGradient(l.astroX, l.astroY, 0, l.astroX, l.astroY, l.radio * 4);
      halo.addColorStop(0, 'rgba(255,90,170,0.8)');
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = halo;
      c.fillRect(0, 0, l.w, l.h);
      c.globalCompositeOperation = 'source-over';
      const disco = c.createLinearGradient(0, l.astroY - l.radio, 0, l.astroY + l.radio);
      disco.addColorStop(0, '#ffe66b');
      disco.addColorStop(0.55, '#ff8a5c');
      disco.addColorStop(1, '#ff3d8b');
      c.save();
      c.beginPath(); c.arc(l.astroX, l.astroY, l.radio, 0, Math.PI * 2); c.clip();
      c.fillStyle = disco;
      c.fillRect(l.astroX - l.radio, l.astroY - l.radio, l.radio * 2, l.radio * 2);
      c.globalCompositeOperation = 'destination-out';
      for (let k = 0; k < 6; k++) {
        const y = l.astroY + l.radio * (0.05 + k * 0.17);
        c.fillRect(l.astroX - l.radio, y, l.radio * 2, l.radio * (0.03 + k * 0.022));
      }
      c.restore();
    },
    mar: (c, l) => {
      capa(c, 'multiply', '#6a3aa8');
      capa(c, 'soft-light', 'rgba(0,214,226,0.45)');
      reflejo(c, l, 'rgba(255,110,190,0.95)', 0.85);
    },
    arena: (c) => { capa(c, 'multiply', '#a77bb8'); capa(c, 'soft-light', 'rgba(255,80,170,0.3)'); },
    orilla: (c) => { capa(c, 'multiply', '#d9b2ff'); },
    palma: (c) => { capa(c, 'multiply', '#2a0b3e'); capa(c, 'multiply', '#7a4a9a'); },
  },
};

/** Aplica la luz del tema a una pieza ya horneada. En día no hace nada. */
export function iluminar(cv: HTMLCanvasElement, tema: Tema, tipo: TipoCapa, lugar: Omit<Lugar, 'w' | 'h'>) {
  if (tema === 'dia') return;
  const f = LUCES[tema][tipo];
  if (!f) return;
  conRecorte(cv, (c) => f(c, { ...lugar, w: cv.width, h: cv.height }));
}

// ── La ola del surfista (OlaViva): sus tres capas (agua, espuma de adelante y surfista) salen de una
// foto de mediodía. La luz del tema se aplica como una GRADACIÓN de color, píxel a píxel y una sola
// vez por tema (nunca por cuadro):
//  1. mapa de tonos por luminancia: las sombras, los medios y las luces toman cada uno su color, así
//     la foto conserva su contraste (multiplicar por un color la aplastaba y ensuciaba);
//  2. luz en coordenadas de la ESCENA entera, no de cada capa: el surfista recibe exactamente la luz
//     del agua donde está parado (antes cada pieza tenía su propio degradé y él se veía pegado);
//  3. destellos del color del astro en lo claro (espuma, labio), más fuertes cerca de la luz.
// El surfista además va algo más oscuro (está dentro del tubo, a contraluz) con un borde de luz.
export type PiezaOla = 'agua' | 'frente' | 'surfista';
type RGB = [number, number, number];
interface Luz {
  /** posición en fracciones de la escena (0-1, puede salirse) y radio en fracciones del ancho */
  x: number; y: number; r: number;
  color: RGB;
  /** cuánto aclara cerca y oscurece lejos */
  fuerza: number;
  /** destello sobre lo claro */
  brillo: number;
}
interface Grado {
  /** saturación que conserva la foto antes del mapa de tonos */
  sat: number;
  /** mapa de tonos: [luminancia 0-1, color] */
  mapa: [number, string][];
  /** cuánto pesa el mapa sobre la foto (0 = foto, 1 = solo el mapa) */
  mezcla: number;
  expo: number;
  luces: Luz[];
  /** exposición extra del surfista (a contraluz dentro del tubo) */
  surfista: number;
}
// La luz entra desde arriba a la derecha: donde están el sol y la luna en la portada.
const GRADO_OLA: Record<Exclude<Tema, 'dia'>, Grado> = {
  atardecer: {
    sat: 0.7,
    mapa: [[0, '#1c1030'], [0.38, '#3d5a6e'], [0.68, '#d6906c'], [1, '#ffe4b4']],
    mezcla: 0.62,
    expo: 0.95,
    luces: [{ x: 1.05, y: -0.05, r: 1.15, color: [255, 172, 92], fuerza: 0.42, brillo: 0.55 }],
    surfista: 0.82,
  },
  noche: {
    sat: 0.22,
    mapa: [[0, '#02050f'], [0.32, '#0d1d3b'], [0.68, '#47679a'], [1, '#e2eaff']],
    mezcla: 0.9,
    expo: 0.9,
    luces: [{ x: 0.95, y: -0.1, r: 1.1, color: [190, 212, 255], fuerza: 0.4, brillo: 0.4 }],
    surfista: 0.72,
  },
  neon: {
    // espuma lavanda pálida (no rosa entero: se veía chicle); el rosa llega como luz desde arriba
    sat: 0.5,
    mapa: [[0, '#0b0322'], [0.36, '#32156c'], [0.64, '#1d86ad'], [0.86, '#c7b0f2'], [1, '#fbf2ff']],
    mezcla: 0.76,
    expo: 0.97,
    luces: [
      { x: 1.05, y: -0.05, r: 1.1, color: [255, 70, 175], fuerza: 0.38, brillo: 0.45 },
      { x: -0.1, y: 1.05, r: 0.9, color: [40, 228, 240], fuerza: 0.18, brillo: 0.3 },
    ],
    surfista: 0.8,
  },
};
/** Borde de luz del surfista: color, corrimiento de la silueta (hacia el lado contrario a la luz,
 *  en px de la pieza) y fuerza. Neón suma un segundo borde cian desde abajo a la izquierda. */
const BORDE_OLA: Record<Exclude<Tema, 'dia'>, [string, number, number, number][]> = {
  atardecer: [['#ffc27e', -2, 2, 0.85]],
  noche: [['#cddcff', -2, 2, 0.6]],
  neon: [['#ff5ab4', -2, 2, 0.9], ['#2de2e6', 2, -1, 0.6]],
};

function tablaDeTonos(mapa: [number, string][]): Float32Array {
  const col = mapa.map(([p, h]) => [p, parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]);
  const t = new Float32Array(256 * 3);
  for (let i = 0; i < 256; i++) {
    const l = i / 255;
    let k = 0;
    while (k < col.length - 2 && l > col[k + 1][0]) k++;
    const [p0, r0, g0, b0] = col[k], [p1, r1, g1, b1] = col[k + 1];
    const u = Math.min(1, Math.max(0, (l - p0) / (p1 - p0 || 1)));
    t[i * 3] = r0 + (r1 - r0) * u;
    t[i * 3 + 1] = g0 + (g1 - g0) * u;
    t[i * 3 + 2] = b0 + (b1 - b0) * u;
  }
  return t;
}

function gradar(cv: HTMLCanvasElement, g: Grado, pos: { x: number; y: number }, escena: { ancho: number; alto: number }, extra: number) {
  const c = cv.getContext('2d', { willReadFrequently: true });
  if (!c) return;
  const img = c.getImageData(0, 0, cv.width, cv.height);
  const d = img.data;
  const tono = tablaDeTonos(g.mapa);
  const W = escena.ancho, H = escena.alto;
  const luces = g.luces.map((l) => ({ ...l, lx: l.x * W, ly: l.y * H, rr: l.r * W, cr: l.color[0] / 255, cg: l.color[1] / 255, cb: l.color[2] / 255 }));
  const expo = g.expo * extra;
  for (let y = 0; y < cv.height; y++) {
    const sy = y + pos.y;
    for (let x = 0; x < cv.width; x++) {
      const i = (y * cv.width + x) * 4;
      if (d[i + 3] === 0) continue;
      const r = d[i] / 255, gg = d[i + 1] / 255, b = d[i + 2] / 255;
      const L = 0.2126 * r + 0.7152 * gg + 0.0722 * b;
      const j = Math.min(255, (L * 255) | 0) * 3;
      // foto menos saturada, llevada hacia el mapa de tonos
      let R = L + (r - L) * g.sat, G = L + (gg - L) * g.sat, B = L + (b - L) * g.sat;
      R += (tono[j] - R) * g.mezcla; G += (tono[j + 1] - G) * g.mezcla; B += (tono[j + 2] - B) * g.mezcla;
      // luz de la escena: aclara cerca del astro, oscurece lejos; destello en lo claro
      let k = 1, sr = 0, sg = 0, sb = 0;
      const L3 = L * L * L;
      for (const l of luces) {
        const dx = x + pos.x - l.lx, dy = sy - l.ly;
        let f = 1 - Math.sqrt(dx * dx + dy * dy) / l.rr;
        f = f > 0 ? f * f : 0;
        k += l.fuerza * (f - 0.3);
        const s = l.brillo * f * L3;
        sr += l.cr * s; sg += l.cg * s; sb += l.cb * s;
      }
      k *= expo;
      d[i] = Math.min(255, (R * k + sr) * 255);
      d[i + 1] = Math.min(255, (G * k + sg) * 255);
      d[i + 2] = Math.min(255, (B * k + sb) * 255);
    }
  }
  c.putImageData(img, 0, 0);
}

function bordeDeLuz(cv: HTMLCanvasElement, color: string, dx: number, dy: number, fuerza: number) {
  const m = document.createElement('canvas');
  m.width = cv.width; m.height = cv.height;
  const c = m.getContext('2d');
  const d = cv.getContext('2d');
  if (!c || !d) return;
  c.drawImage(cv, 0, 0);
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = color;
  c.fillRect(0, 0, m.width, m.height);
  // queda solo la orilla de la silueta del lado de la luz
  c.globalCompositeOperation = 'destination-out';
  c.drawImage(cv, dx, dy);
  d.save();
  d.globalCompositeOperation = 'source-atop';
  d.globalAlpha = fuerza;
  d.filter = 'blur(0.6px)';
  d.drawImage(m, 0, 0);
  d.restore();
}

/** Devuelve la pieza de la ola con la luz del tema (una copia en lienzo); en día, la foto tal cual.
 *  `pos`: dónde va la pieza dentro de la escena; `escena`: tamaño de la escena completa. */
export function iluminarOla(
  im: HTMLImageElement,
  tema: Tema,
  pieza: PiezaOla,
  pos: { x: number; y: number },
  escena: { ancho: number; alto: number },
): CanvasImageSource {
  if (tema === 'dia') return im;
  const cv = document.createElement('canvas');
  cv.width = im.naturalWidth; cv.height = im.naturalHeight;
  cv.getContext('2d', { willReadFrequently: true })?.drawImage(im, 0, 0);
  const g = GRADO_OLA[tema];
  gradar(cv, g, pos, escena, pieza === 'surfista' ? g.surfista : 1);
  if (pieza === 'surfista') BORDE_OLA[tema].forEach(([col, dx, dy, f]) => bordeDeLuz(cv, col, dx, dy, f));
  return cv;
}

/** Cuánto oscurece el velo en cada tema: de noche el cielo ya es oscuro y el velo taparía la luna y
 *  las estrellas. */
export const VELO_FUERZA: Record<Tema, number> = { dia: 1, atardecer: 0.8, noche: 0.3, neon: 0.55 };
/** Color del velo que oscurece lo alto del cielo (rgb) en cada tema. */
export const VELO: Record<Tema, string> = { dia: '0,43,90', atardecer: '44,20,72', noche: '4,10,30', neon: '22,4,52' };
/** Dónde va el astro (en % del escenario) y su radio (en % del ancho). Al atardecer y en neón el sol
 *  queda sobre el horizonte (el mar, que va encima, le tapa la mitad); la luna va alta a la derecha,
 *  fuera de la columna del titular. */
export const ASTRO: Record<Tema, { x: number; y: number; r: number }> = {
  dia: { x: 0, y: 0, r: 0 },
  atardecer: { x: 77, y: 46.2, r: 3.4 },
  noche: { x: 82, y: 17, r: 1.9 },
  neon: { x: 77, y: 44.6, r: 5.2 },
};
