import { useId } from 'react';
import type { Categoria, Tabla, Unidad } from '../data';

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
export function contorno(tabla: Tabla, colaSuave = false): string {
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
  else r = colaSuave ? tw * 0.55 : Math.min(3, tw * 0.3);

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

function Cuerpo({ tabla, color, clipId, realista = false }: { tabla: Tabla; color: string; clipId: string; realista?: boolean }) {
  const f = FORMAS[tabla.categoria];
  const d = contorno(tabla);
  const L = tabla.largoCm;
  const W = tabla.anchoCm;
  const cx = W / 2;
  const trazo = color === '#1F4A3D' || color === '#C93A2F' || color === '#2F6F7E' ? '#F7F9F7' : '#0F2A30';
  const id = (s: string) => `${clipId}-${s}`;
  return (
    <>
      <defs>
        <clipPath id={clipId}>
          <path d={d} />
        </clipPath>
        {realista && (
          <>
            {/* Difuminados para la sombra de canto y el brillo (en cm, relativos al ancho) */}
            <filter id={id('canto')} x="-20%" y="-5%" width="140%" height="110%">
              <feGaussianBlur stdDeviation={W * 0.055} />
            </filter>
            <filter id={id('brillo')} x="-60%" y="-20%" width="220%" height="140%">
              <feGaussianBlur stdDeviation={W * 0.16} />
            </filter>
            {/* Nariz apenas más iluminada y cola apenas más en sombra */}
            <linearGradient id={id('largo')} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.1" />
              <stop offset="0.25" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.85" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity="0.1" />
            </linearGradient>
            {f.blanda && (
              // Textura de espuma: grano fino y apenas visible
              <filter id={id('espuma')} x="0" y="0" width="100%" height="100%">
                <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={L} result="ruido" />
                <feColorMatrix in="ruido" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.3 0" />
                <feComposite in2="SourceGraphic" operator="in" />
              </filter>
            )}
          </>
        )}
      </defs>
      <path d={d} fill={color} />
      <g clipPath={`url(#${clipId})`}>
        {realista ? (
          <>
            {/* Una tabla vista desde arriba es casi plana: el color domina y solo el filo de los
                cantos se oscurece. La sombra es el propio contorno difuminado hacia adentro, así
                sigue la forma exacta (también en la nariz y la cola) en vez de franjas rectas. */}
            {f.blanda && <rect x={0} y={0} width={W} height={L} fill="#000" filter={`url(#${id('espuma')})`} opacity={0.45} />}
            {!f.blanda && (
              // Alma de madera (stringer), fina
              <rect x={cx - 0.35} y={0} width={0.7} height={L} fill="#b48b52" opacity={0.75} />
            )}
            <rect x={0} y={0} width={W} height={L} fill={`url(#${id('largo')})`} />
            <path d={d} fill="none" stroke="#000" strokeOpacity={0.32} strokeWidth={W * 0.16} filter={`url(#${id('canto')})`} />
            {/* Brillo: la misma silueta, más chica y muy difusa, corrida hacia la luz (izquierda) */}
            <path
              d={d}
              fill="#fff"
              opacity={f.blanda ? 0.12 : 0.2}
              filter={`url(#${id('brillo')})`}
              transform={`translate(${cx - W * 0.1} ${L * 0.42}) scale(0.42 0.78) translate(${-cx} ${-L / 2})`}
            />
            {/* Tapón del leash, al centro de la cola */}
            <circle cx={cx} cy={L * 0.955} r={Math.max(0.9, W * 0.025)} fill="#0f2a30" opacity={0.5} />
          </>
        ) : f.blanda ? (
          // Las tablas de espuma llevan franjas en la cubierta.
          [0.3, 0.42, 0.54].map((p) => (
            <rect key={p} x={0} y={L * p} width={W} height={L * 0.035} fill={trazo} opacity={0.22} />
          ))
        ) : (
          // Las tablas duras llevan el alma de madera (stringer) al centro.
          <line x1={cx} y1={0} x2={cx} y2={L} stroke={trazo} strokeWidth={1} vectorEffect="non-scaling-stroke" opacity={0.55} />
        )}
      </g>
      <path d={d} fill="none" style={{ stroke: realista ? 'rgb(var(--c-tinta) / 0.7)' : 'rgb(var(--c-tinta))' }} strokeWidth={realista ? 1.2 : 1.5} vectorEffect="non-scaling-stroke" />
    </>
  );
}

/** Silueta plana de un solo color (nariz arriba), a `escala` px por cm: para los carnés del club. */
export function SiluetaPlana({ tabla, escala, color, opacidad = 1 }: { tabla: Tabla; escala: number; color: string; opacidad?: number }) {
  return (
    <svg viewBox={`0 0 ${tabla.anchoCm} ${tabla.largoCm}`} width={tabla.anchoCm * escala} height={tabla.largoCm * escala} className="block" aria-hidden="true" focusable="false">
      <path d={contorno(tabla, true)} fill={color} fillOpacity={opacidad} />
    </svg>
  );
}

/** Foto real de la tabla para el rack, ya enderezada y ajustada a su contorno exacto (script desde
 *  la foto más de frente de sus unidades, ver fotos/tablas/CREDITOS.md). Los modelos sin foto
 *  se dibujan. */
export const FOTO_RACK: Record<string, string> = Object.fromEntries(
  [
    'fish-5-10',
    'fish-5-7',
    'longboard-9-0',
    'longboard-9-2',
    'mid-7-2',
    'mid-7-6',
    'shortboard-5-11',
    'shortboard-6-0',
    'softboard-6-6',
    'softboard-7-0',
    'softboard-8-0',
    'softboard-infantil-150',
    'softboard-infantil-170',
  ].map((slug) => [slug, `/fotos/tablas/rack/${slug}.webp`]),
);

/** Qué diseño del modelo muestra el recorte, cuando no es el primero (ver fotos/tablas/CREDITOS.md). */
const DISENO_RACK: Record<string, string> = {
  'softboard-7-0': 'u2',
  'softboard-8-0': 'u2',
  'mid-7-6': 'u3',
  'shortboard-6-0': 'u2',
  'longboard-9-2': 'u3',
};
export const disenoDelRack = (tabla: Tabla) => tabla.unidades.find((u) => u.id === DISENO_RACK[tabla.slug]) ?? tabla.unidades[0];

/** Diseños sin recorte cuya foto tiene mucho alrededor: su miniatura va ceñida a la tabla. */
const CON_MINI = new Set([
  'fish-5-10-2', 'fish-5-7-2', 'longboard-9-0-2', 'longboard-9-2-1', 'longboard-9-2-2', 'mid-7-2-2', 'mid-7-6-1', 'mid-7-6-2',
  'shortboard-5-11-2', 'shortboard-5-11-3', 'shortboard-6-0-1', 'shortboard-6-0-3', 'softboard-7-0-1', 'softboard-8-0-1', 'softboard-infantil-170-2',
]);

/** Miniatura de un diseño con la tabla ENTERA: su recorte si lo tiene; si no, la foto ceñida a la tabla. */
export function Miniatura({ tabla, unidad, className = '' }: { tabla: Tabla; unidad: Unidad; className?: string }) {
  const recorte = unidad.id === disenoDelRack(tabla).id ? FOTO_RACK[tabla.slug] : undefined;
  const clave = `${tabla.slug}-${unidad.id.slice(1)}`;
  const foto = CON_MINI.has(clave) ? `/fotos/tablas/${clave}-mini.webp` : unidad.fotoChica;
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-md p-1.5 ${className}`}>
      {recorte ? (
        // el recorte se estira a las medidas reales de la tabla, como en el rack; el contorno la separa del fondo
        // (las blancas se perdían sobre el gris claro)
        <img src={recorte} alt="" loading="lazy" decoding="async" className="h-full w-auto" style={{ aspectRatio: `${tabla.anchoCm} / ${tabla.largoCm}`, filter: 'drop-shadow(0 0 0.75px rgb(15 42 48 / 0.9)) drop-shadow(0 1px 2px rgb(15 42 48 / 0.35))' }} />
      ) : foto ? (
        <img src={foto} alt="" loading="lazy" decoding="async" className="max-h-full max-w-full rounded-sm" />
      ) : (
        <SiluetaHorizontal tabla={tabla} />
      )}
    </span>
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
          <path d={d} style={{ stroke: 'rgb(var(--c-tinta))' }} strokeWidth={11} vectorEffect="non-scaling-stroke" />
          <path d={d} stroke="#F7F9F7" strokeWidth={6} vectorEffect="non-scaling-stroke" />
        </g>
      )}
      {FOTO_RACK[tabla.slug] ? (
        // Foto real: ya viene con la forma exacta; encima solo un filo de canto para que no se vea pegada
        <>
          <image href={FOTO_RACK[tabla.slug]} x={0} y={0} width={tabla.anchoCm} height={tabla.largoCm} preserveAspectRatio="none" />
          <path d={d} fill="none" stroke="rgba(15,42,48,0.55)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
        </>
      ) : (
        // En el rack de la portada las tablas se ven grandes: ahí va el acabado con volumen
        <Cuerpo tabla={tabla} color={colorDe(tabla)} clipId={id} realista />
      )}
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

// Pictograma "hombre" de la serie AIGA/DOT (1974), dominio público:
// https://commons.wikimedia.org/wiki/File:Aiga_toiletsq_men.svg
// Coordenadas originales; sus límites (medidos con getBBox) van de x 179,52 a 564,57
// y de y 41,99 (coronilla) a 1020,21 (pies).
const AIGA_CUERPO =
  'm 302.07468,1018.9879 c -15.81897,-5.1904 -28.34737,-16.8655 -31.92586,-29.75162 -1.42594,-5.13478 -2.10543,-110.17978 -2.11301,-326.65896 l -0.0112,-319.09031 h -8.01483 -8.01483 v 120.45053 c 0,118.07986 -0.0815,120.59391 -4.14303,127.73631 -5.26073,9.25131 -11.16854,13.58617 -22.73067,16.67855 -17.09376,4.5719 -35.7878,-4.15819 -42.50097,-19.84788 -4.3193,-10.09485 -4.038,-279.33842 0.30928,-296.02878 9.79916,-37.6215 41.53277,-68.44297 78.54331,-76.28567 19.49608,-4.1313 199.75046,-4.18226 219.18913,-0.062 19.80013,4.19692 36.80657,13.69012 51.85463,28.94588 15.47834,15.69199 22.70364,28.42132 28.09297,49.4934 3.75647,14.68761 3.96364,22.55346 3.96364,150.49169 0,116.94951 -0.41197,135.98001 -3.08199,142.37026 -4.15156,9.9361 -8.42366,14.40454 -17.95694,18.78224 -15.82006,7.2646 -35.92704,2.59108 -45.28163,-10.52495 l -4.81104,-6.74554 -0.54573,-122.72704 -0.54575,-122.72704 h -7.97001 -7.97002 v 320.65745 c 0,351.50048 0.79525,328.16116 -11.62761,341.25028 -9.81312,10.3393 -19.82011,14.2505 -36.46136,14.2505 -16.64124,0 -26.64824,-3.9112 -36.46135,-14.2505 -12.18104,-12.83433 -11.62761,-2.8865 -11.62761,-209.00564 V 607.97631 h -8.01483 -8.01483 V 796.3891 c 0,153.54409 -0.50003,189.60605 -2.70192,194.86049 -4.03669,9.63291 -12.81825,19.13041 -22.03661,23.83331 -8.88472,4.5326 -29.05582,6.6393 -37.38936,3.905 z';
const AIGA = { izq: 179.52, der: 564.57, arriba: 41.99, abajo: 1020.21, cabeza: { cx: 371.88, cy: 117.73, rx: 77.84, ry: 75.74 } };
/** Ancho de la figura como fracción de su altura. */
export const PROPORCION_PERSONA = (AIGA.der - AIGA.izq) / (AIGA.abajo - AIGA.arriba);

/** Figura de persona de pie, en cm: pies en y = 0, coronilla en y = -h, centrada en x = 0. */
function Persona({ h }: { h: number }) {
  const s = h / (AIGA.abajo - AIGA.arriba);
  const cx = (AIGA.izq + AIGA.der) / 2;
  return (
    <g className="pictograma" transform={`scale(${s}) translate(${-cx} ${-AIGA.abajo})`} style={{ fill: 'rgb(var(--c-pictograma))' }}>
      <path d={AIGA_CUERPO} />
      <ellipse cx={AIGA.cabeza.cx} cy={AIGA.cabeza.cy} rx={AIGA.cabeza.rx} ry={AIGA.cabeza.ry} />
    </g>
  );
}

/**
 * Tú de pie al lado de la tabla, los dos a la misma escala (`pxPorCm`).
 * La escala es fija para que en el catálogo todas las tarjetas se comparen entre sí.
 */
export function TuYLaTabla({ tabla, estatura, pxPorCm, className = '' }: { tabla: Tabla; estatura: number; pxPorCm: number; className?: string }) {
  const idRecorte = useId();
  const L = tabla.largoCm;
  const W = tabla.anchoCm;
  const anchoPersona = estatura * PROPORCION_PERSONA;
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
      <line x1={anchoPersona / 2 + estatura * 0.11} y1={-estatura} x2={xTabla} y2={-estatura} stroke="#46575B" strokeWidth={1} strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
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
        {/* Pictograma igual que la persona: plana, sin contorno y del mismo color (sigue al tema) */}
        <path className="pictograma" d={contorno(tabla)} style={{ fill: 'rgb(var(--c-pictograma))' }} />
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
          </>
        )}
        {/* Tu altura sobre la tabla: línea firme */}
        <line x1={-3} y1={yTu} x2={W + 3} y2={yTu} stroke={rojo} strokeWidth={2} vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}
