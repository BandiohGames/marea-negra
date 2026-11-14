import { useId } from 'react';
import type { Categoria, Tabla } from '../data';

// Plantilla de shaper: el contorno de cada tabla se dibuja con su largo y ancho reales (en cm)
// y la forma típica de su categoría (nariz redonda o en punta, cola squash, redonda o swallow).
// No es una foto: sirve para comparar tamaños y formas de un vistazo.

type Cola = 'squash' | 'redonda' | 'golondrina';
interface Forma {
  /** 0 = nariz en punta, 1 = nariz muy redonda. */
  nariz: number;
  /** Qué tan pronto se ensancha la nariz (más alto = más llena). */
  llenado: number;
  /** Posición del punto más ancho, como fracción del largo desde la nariz. */
  anchoMax: number;
  /** Ancho de la cola como fracción del ancho máximo. */
  cola: number;
  tipoCola: Cola;
  blanda: boolean;
}

const FORMAS: Record<Categoria, Forma> = {
  Infantil: { nariz: 0.92, llenado: 0.72, anchoMax: 0.52, cola: 0.62, tipoCola: 'squash', blanda: true },
  Softboard: { nariz: 0.92, llenado: 0.7, anchoMax: 0.52, cola: 0.6, tipoCola: 'squash', blanda: true },
  'Mid-Length': { nariz: 0.72, llenado: 0.6, anchoMax: 0.5, cola: 0.42, tipoCola: 'redonda', blanda: false },
  Fish: { nariz: 0.55, llenado: 0.55, anchoMax: 0.56, cola: 0.7, tipoCola: 'golondrina', blanda: false },
  Shortboard: { nariz: 0.16, llenado: 0.42, anchoMax: 0.56, cola: 0.34, tipoCola: 'squash', blanda: false },
  Longboard: { nariz: 0.95, llenado: 0.78, anchoMax: 0.5, cola: 0.5, tipoCola: 'squash', blanda: false },
};

// Colores de la paleta, asignados por modelo para que el rack se vea como un rack real.
const COLORES = ['#F4B63F', '#2F6F7E', '#F7F9F7', '#C93A2F', '#E3CFA6', '#1F4A3D'];

export function colorDe(tabla: Tabla): string {
  let h = 0;
  for (const c of tabla.slug) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return COLORES[h % COLORES.length];
}

/** Contorno vertical: nariz arriba en (W/2, 0), cola abajo en y = L. Unidades en cm. */
export function contorno(tabla: Tabla): string {
  const f = FORMAS[tabla.categoria];
  const L = tabla.largoCm;
  const hw = tabla.anchoCm / 2;
  const cx = hw;
  const wp = L * f.anchoMax;
  const tw = hw * f.cola;
  const n = (v: number) => v.toFixed(2);

  const der: string[] = [];
  const izq: string[] = [];
  // Nariz al punto más ancho (lado derecho).
  der.push(`C ${n(cx + f.nariz * hw)} 0 ${n(cx + hw)} ${n(wp * (1 - f.llenado))} ${n(cx + hw)} ${n(wp)}`);

  let r: number;
  if (f.tipoCola === 'golondrina') r = 1.5;
  else if (f.tipoCola === 'redonda') r = tw * 0.7;
  else r = Math.min(3, tw * 0.3);

  // Punto más ancho a la esquina de la cola.
  der.push(`C ${n(cx + hw)} ${n(wp + (L - wp) * 0.5)} ${n(cx + tw * 1.08)} ${n(L - (L - wp) * 0.14)} ${n(cx + tw)} ${n(L - r)}`);

  let cola: string;
  if (f.tipoCola === 'golondrina') {
    const prof = L * 0.055;
    cola = `L ${n(cx + tw * 0.72)} ${n(L)} L ${n(cx)} ${n(L - prof)} L ${n(cx - tw * 0.72)} ${n(L)} L ${n(cx - tw)} ${n(L - r)}`;
  } else if (f.tipoCola === 'redonda') {
    cola = `Q ${n(cx + tw * 0.95)} ${n(L)} ${n(cx)} ${n(L)} Q ${n(cx - tw * 0.95)} ${n(L)} ${n(cx - tw)} ${n(L - r)}`;
  } else {
    cola = `Q ${n(cx + tw)} ${n(L)} ${n(cx + tw - r)} ${n(L)} L ${n(cx - tw + r)} ${n(L)} Q ${n(cx - tw)} ${n(L)} ${n(cx - tw)} ${n(L - r)}`;
  }

  izq.push(`C ${n(cx - tw * 1.08)} ${n(L - (L - wp) * 0.14)} ${n(cx - hw)} ${n(wp + (L - wp) * 0.5)} ${n(cx - hw)} ${n(wp)}`);
  izq.push(`C ${n(cx - hw)} ${n(wp * (1 - f.llenado))} ${n(cx - f.nariz * hw)} 0 ${n(cx)} 0`);

  return `M ${n(cx)} 0 ${der.join(' ')} ${cola} ${izq.join(' ')} Z`;
}

function Cuerpo({ tabla, color, clipId }: { tabla: Tabla; color: string; clipId: string }) {
  const f = FORMAS[tabla.categoria];
  const d = contorno(tabla);
  const L = tabla.largoCm;
  const cx = tabla.anchoCm / 2;
  const trazo = color === '#1F4A3D' || color === '#C93A2F' || color === '#2F6F7E' ? '#F7F9F7' : '#0F2A30';
  return (
    <>
      <defs>
        <clipPath id={clipId}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill={color} />
      <g clipPath={`url(#${clipId})`}>
        {f.blanda ? (
          // Las tablas de espuma llevan franjas en la cubierta.
          [0.3, 0.42, 0.54].map((p) => (
            <rect key={p} x={0} y={L * p} width={tabla.anchoCm} height={L * 0.035} fill={trazo} opacity={0.22} />
          ))
        ) : (
          // Las tablas duras llevan el alma de madera (stringer) al centro.
          <line x1={cx} y1={0} x2={cx} y2={L} stroke={trazo} strokeWidth={1} vectorEffect="non-scaling-stroke" opacity={0.55} />
        )}
      </g>
      <path d={d} fill="none" stroke="#0F2A30" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
    </>
  );
}

/** Tabla de pie (nariz arriba), dibujada a `escala` píxeles por centímetro. */
export function SiluetaVertical({ tabla, escala, className = '' }: { tabla: Tabla; escala: number; className?: string }) {
  const id = useId();
  return (
    <svg
      viewBox={`-1 -1 ${tabla.anchoCm + 2} ${tabla.largoCm + 2}`}
      width={(tabla.anchoCm + 2) * escala}
      height={(tabla.largoCm + 2) * escala}
      className={`block ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <Cuerpo tabla={tabla} color={colorDe(tabla)} clipId={id} />
    </svg>
  );
}

/**
 * Tabla acostada (nariz a la izquierda) sobre una regla de 0 a 3 m.
 * Todas usan el mismo largo de lienzo, así que en el catálogo se comparan a la misma escala.
 */
export function SiluetaHorizontal({ tabla, className = '' }: { tabla: Tabla; className?: string }) {
  const id = useId();
  const LIENZO = 300;
  const ALTO = 70;
  const y0 = (ALTO - 14 - tabla.anchoCm) / 2;
  return (
    <svg viewBox={`-2 0 ${LIENZO + 4} ${ALTO}`} className={`block h-auto w-full ${className}`} aria-hidden="true" focusable="false">
      <g transform={`translate(0 ${y0 + tabla.anchoCm}) rotate(-90)`}>
        <Cuerpo tabla={tabla} color={colorDe(tabla)} clipId={id} />
      </g>
      {/* Regla: una marca cada 50 cm, número cada metro. */}
      <g stroke="#46575B" strokeWidth={1} vectorEffect="non-scaling-stroke">
        <line x1={0} y1={ALTO - 10} x2={LIENZO} y2={ALTO - 10} vectorEffect="non-scaling-stroke" />
        {[0, 50, 100, 150, 200, 250, 300].map((cm) => (
          <line key={cm} x1={cm} y1={ALTO - 10} x2={cm} y2={cm % 100 === 0 ? ALTO - 4 : ALTO - 7} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
      <line x1={tabla.largoCm} y1={ALTO - 14} x2={tabla.largoCm} y2={ALTO - 10} stroke="#C93A2F" strokeWidth={2} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
