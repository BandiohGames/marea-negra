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
export function SiluetaVertical({ tabla, escala, resaltada = false, className = '' }: { tabla: Tabla; escala: number; resaltada?: boolean; className?: string }) {
  const id = useId();
  const d = contorno(tabla);
  return (
    <svg
      viewBox={`-1 -1 ${tabla.anchoCm + 2} ${tabla.largoCm + 2}`}
      width={(tabla.anchoCm + 2) * escala}
      height={(tabla.largoCm + 2) * escala}
      className={`block overflow-visible ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      {resaltada && (
        // Anillo de selección por fuera del contorno: oscuro, separado por un filo claro.
        // Los trazos van detrás de la tabla, así que solo asoma su mitad exterior y la tabla
        // conserva su tamaño y su color.
        <g fill="none" strokeLinejoin="round" vectorEffect="non-scaling-stroke">
          <path d={d} stroke="#0F2A30" strokeWidth={11} vectorEffect="non-scaling-stroke" />
          <path d={d} stroke="#F7F9F7" strokeWidth={6} vectorEffect="non-scaling-stroke" />
        </g>
      )}
      <Cuerpo tabla={tabla} color={colorDe(tabla)} clipId={id} />
    </svg>
  );
}

/**
 * Tabla acostada (nariz a la izquierda) sobre una regla de 0 a 3 m.
 * Todas usan el mismo largo de lienzo, así que en el catálogo se comparan a la misma escala.
 */
export function SiluetaHorizontal({ tabla, estatura, className = '' }: { tabla: Tabla; estatura?: number; className?: string }) {
  const id = useId();
  const LIENZO = 300;
  const ALTO = 70;
  const y0 = (ALTO - 14 - tabla.anchoCm) / 2;
  return (
    <svg viewBox={`-2 0 ${LIENZO + 4} ${ALTO}`} className={`block h-auto w-full ${className}`} aria-hidden="true" focusable="false">
      <g transform={`translate(0 ${y0 + tabla.anchoCm}) rotate(-90)`}>
        <Cuerpo tabla={tabla} color={colorDe(tabla)} clipId={id} />
      </g>
      {estatura !== undefined && (
        // Tu estatura sobre la misma regla: hasta dónde llegarías acostado al lado de la tabla.
        <line x1={estatura} y1={2} x2={estatura} y2={ALTO - 10} stroke="#C93A2F" strokeWidth={2} strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
      )}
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

/** Figura de persona de pie, en cm: pies en y = 0, cabeza en y = -h, centrada en x = 0. */
function Persona({ h }: { h: number }) {
  const y = (f: number) => -h + f * h;
  const w = (f: number) => f * h;
  // Pictograma de trazos redondeados, con proporciones de señalética: hombros al ~18 % de la
  // altura (desde la cabeza) y las puntas de los dedos a media pierna, cerca del 61 %.
  const pierna = w(0.085);
  const brazo = w(0.06);
  return (
    <g fill="#0F2A30" stroke="#0F2A30" strokeLinecap="round" strokeLinejoin="round">
      <circle cx={0} cy={y(0.065)} r={w(0.065)} stroke="none" />
      {/* Torso */}
      <rect x={-w(0.1)} y={y(0.155)} width={w(0.2)} height={w(0.375)} rx={w(0.03)} stroke="none" />
      {/* Barra de hombros: une torso y brazos en una sola pieza, sin huecos */}
      <line x1={-w(0.13)} y1={y(0.19)} x2={w(0.13)} y2={y(0.19)} strokeWidth={w(0.07)} />
      {/* Brazos: nacen en el hombro y llegan a media pierna */}
      <line x1={-w(0.13)} y1={y(0.19)} x2={-w(0.145)} y2={y(0.585)} strokeWidth={brazo} />
      <line x1={w(0.13)} y1={y(0.19)} x2={w(0.145)} y2={y(0.585)} strokeWidth={brazo} />
      {/* Piernas: el remate redondo llega justo al suelo */}
      <line x1={-w(0.05)} y1={y(0.5)} x2={-w(0.055)} y2={-pierna / 2} strokeWidth={pierna} />
      <line x1={w(0.05)} y1={y(0.5)} x2={w(0.055)} y2={-pierna / 2} strokeWidth={pierna} />
    </g>
  );
}

/**
 * Tú de pie al lado de la tabla, los dos a la misma escala (`pxPorCm`).
 * La escala es fija para que en el catálogo todas las tarjetas se comparen entre sí.
 */
export function TuYLaTabla({ tabla, estatura, pxPorCm, className = '' }: { tabla: Tabla; estatura: number; pxPorCm: number; className?: string }) {
  const id = useId();
  const idRecorte = useId();
  const L = tabla.largoCm;
  const W = tabla.anchoCm;
  const anchoPersona = estatura * 0.36;
  const hueco = 14;
  const alto = Math.max(estatura, L) + 2;
  const ancho = anchoPersona + hueco + W + 6;
  const xTabla = anchoPersona + hueco;
  // Dentro del grupo de la tabla la nariz está en y = 0 y la cola en y = L,
  // así que tu estatura cae en y = L - estatura (negativo si la tabla es más baja que tú).
  const yTu = L - estatura;
  const sobra = yTu >= 3; // la tabla te pasa: se pinta el pedazo que sobresale
  const falta = yTu <= -3; // la tabla es más baja: se dibuja en punteado lo que le falta
  const rojo = '#C93A2F';
  return (
    <svg
      viewBox={`0 ${-alto} ${ancho} ${alto + 1}`}
      width={ancho * pxPorCm}
      height={(alto + 1) * pxPorCm}
      className={`block ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <g transform={`translate(${anchoPersona / 2} 0)`}>
        <Persona h={estatura} />
      </g>
      {/* Punteado suave desde tu cabeza (con aire, sin tocarla) hasta la tabla */}
      <line x1={anchoPersona / 2 + estatura * 0.1} y1={-estatura} x2={xTabla} y2={-estatura} stroke="#46575B" strokeWidth={1} strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
      <g transform={`translate(${xTabla} ${-L})`}>
        {falta && (
          // Lo que le falta a la tabla para llegar a tu altura: su propia nariz, subida hasta tu
          // estatura y recortada donde empieza la tabla real. Sigue la forma de esa tabla
          // (redonda, en punta, fish) en vez de un óvalo genérico.
          <>
            <defs>
              <clipPath id={`${idRecorte}-f`}>
                <rect x={-5} y={yTu - 2} width={W + 10} height={-yTu + 2} />
              </clipPath>
            </defs>
            {/* El recorte va en un grupo sin desplazar, para que mida en las coordenadas de la tabla */}
            <g clipPath={`url(#${idRecorte}-f)`}>
              <path
                d={contorno(tabla)}
                transform={`translate(0 ${yTu})`}
                fill={rojo}
                fillOpacity={0.14}
                stroke={rojo}
                strokeWidth={1.5}
                strokeDasharray="3 2"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          </>
        )}
        <Cuerpo tabla={tabla} color={colorDe(tabla)} clipId={id} />
        {sobra && (
          <>
            <defs>
              <clipPath id={idRecorte}>
                <path d={contorno(tabla)} />
              </clipPath>
              {/* Rayado rojo sobre fondo claro: se distingue igual sobre una tabla roja, amarilla o verde.
                  El paso se fija en píxeles (unos 5 px) para que se vea igual en la tarjeta y en la ficha. */}
              <pattern id={`${idRecorte}-r`} patternUnits="userSpaceOnUse" width={5 / pxPorCm} height={5 / pxPorCm} patternTransform="rotate(45)">
                <rect width={5 / pxPorCm} height={5 / pxPorCm} fill="#F7F9F7" />
                <rect width={2 / pxPorCm} height={5 / pxPorCm} fill={rojo} />
              </pattern>
            </defs>
            {/* El pedazo de tabla que queda por encima de ti */}
            <rect x={-1} y={-1} width={W + 2} height={yTu + 1} fill={`url(#${idRecorte}-r)`} clipPath={`url(#${idRecorte})`} />
            <path d={contorno(tabla)} fill="none" stroke="#0F2A30" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
          </>
        )}
        {/* Tu altura sobre la tabla: línea firme */}
        <line x1={-3} y1={yTu} x2={W + 3} y2={yTu} stroke={rojo} strokeWidth={2} vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}
