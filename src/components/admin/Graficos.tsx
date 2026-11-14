import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useIdioma } from '../../i18n/idioma';

// Gráficos del panel en SVG propio (sin librerías). Paleta validada con el validador de dataviz
// (fondo #F7F9F7): mar #00869F y copihue #C93A2F pasan croma, separación para daltonismo y contraste.
export const SERIE = { arriendo: '#00869F', clases: '#C93A2F' } as const;
const TINTA = '#0F2A30';
const TEXTO_2 = '#46575B';
const GRILLA = '#D9E0DD';

/** Ancho real del contenedor, para dibujar el SVG en píxeles (el texto no se deforma). */
function useAncho<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [ancho, setAncho] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setAncho(Math.floor(e.contentRect.width)));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, ancho] as const;
}

/** Tarjeta de indicador: etiqueta, número grande y variación contra el período anterior. */
export function Kpi({ etiqueta, valor, valorExacto, variacion, detalle, invertir = false }: {
  etiqueta: string;
  valor: string;
  /** Valor sin abreviar, para el tooltip cuando `valor` va compacto. */
  valorExacto?: string;
  /** Variación en % contra el período anterior (null si no aplica). */
  variacion?: number | null;
  detalle?: string;
  /** true si bajar es bueno. */
  invertir?: boolean;
}) {
  const bueno = variacion == null ? null : invertir ? variacion < 0 : variacion > 0;
  return (
    // La tarjeta es un contenedor: el número se dimensiona según SU ancho (unidades cqi), no el de la pantalla
    <div className="rounded-2xl border border-linea bg-espuma p-4 [container-type:inline-size]">
      <p className="text-[0.8125rem] font-semibold text-roca">{etiqueta}</p>
      {/* Nunca se sale de la tarjeta: tamaño fluido y, si aun así no cabe, se corta con "…" */}
      <p className="mt-1 truncate font-display text-[clamp(1.125rem,13.5cqi,1.75rem)] font-extrabold leading-none tabular-nums text-tinta" title={valorExacto ?? valor}>{valor}</p>
      <p className="mt-2 flex flex-wrap items-center gap-x-2 text-[0.8125rem] text-roca">
        {variacion != null && (
          <span className={`inline-flex items-center gap-1 font-bold ${bueno ? 'text-ok' : 'text-peligro'}`}>
            {/* Flecha + signo: el estado no depende solo del color */}
            <span aria-hidden="true">{variacion >= 0 ? '▲' : '▼'}</span>
            {variacion >= 0 ? '+' : ''}{variacion.toFixed(0)} %
          </span>
        )}
        {detalle && <span>{detalle}</span>}
      </p>
    </div>
  );
}

export function Leyenda({ items }: { items: { nombre: string; color: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem] text-roca">
      {items.map((i) => (
        <li key={i.nombre} className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: i.color }} aria-hidden="true" />
          {i.nombre}
        </li>
      ))}
    </ul>
  );
}

/**
 * Barras apiladas por día (dos series). Un solo eje, grilla tenue, 2 px de separación entre
 * segmentos, esquinas redondeadas solo en el extremo de datos, tooltip al pasar el cursor.
 */
export function BarrasApiladas({ datos, series, formato, formatoEje, etiquetaFecha, titulo, alto = 220 }: {
  datos: { clave: string; valores: number[] }[];
  series: { nombre: string; color: string }[];
  formato: (n: number) => string;
  /** Formato corto para el eje (si no, se usa `formato`). */
  formatoEje?: (n: number) => string;
  etiquetaFecha: (clave: string) => string;
  titulo: string;
  alto?: number;
}) {
  const { t } = useIdioma();
  const [ref, ancho] = useAncho<HTMLDivElement>();
  const [foco, setFoco] = useState<number | null>(null);
  const izq = 56;
  const abajo = 24;
  const arriba = 8;
  const totales = datos.map((d) => d.valores.reduce((a, b) => a + b, 0));
  const maxBruto = Math.max(1, ...totales);
  // Escala "redonda": 4 líneas de grilla
  const paso = Math.pow(10, Math.floor(Math.log10(maxBruto / 4)));
  const tick = [1, 2, 2.5, 5, 10].map((m) => m * paso).find((t) => t * 4 >= maxBruto) ?? paso * 10;
  const max = tick * 4;
  const anchoPlot = Math.max(0, ancho - izq - 8);
  const banda = datos.length ? anchoPlot / datos.length : 0;
  const barra = Math.max(2, Math.min(22, banda * 0.66));
  const y = (v: number) => arriba + (alto - arriba - abajo) * (1 - v / max);
  const cadaCuanto = Math.ceil(datos.length / Math.max(1, Math.floor(anchoPlot / 70)));

  return (
    <div ref={ref} className="relative">
      {ancho > 0 && (
        <svg width={ancho} height={alto} role="img" aria-label={titulo} onMouseLeave={() => setFoco(null)}>
          {[0, 1, 2, 3, 4].map((k) => (
            <g key={k}>
              <line x1={izq} x2={ancho - 8} y1={y(tick * k)} y2={y(tick * k)} stroke={k === 0 ? '#AFBDB8' : GRILLA} strokeWidth={1} />
              <text x={izq - 8} y={y(tick * k)} dy="0.32em" textAnchor="end" fontSize={11} fill={TEXTO_2}>{(formatoEje ?? formato)(tick * k)}</text>
            </g>
          ))}
          {datos.map((d, i) => {
            const x = izq + i * banda + (banda - barra) / 2;
            let acumulado = 0;
            const segs = d.valores.map((v, s) => {
              const y0 = y(acumulado);
              acumulado += v;
              const y1 = y(acumulado);
              return { s, y0, y1, h: y0 - y1 };
            }).filter((g) => g.h > 0);
            return (
              <g key={d.clave} opacity={foco == null || foco === i ? 1 : 0.45}>
                {segs.map((g, k) => {
                  const ultimo = k === segs.length - 1;
                  const alto2 = Math.max(0, g.h - (k > 0 ? 2 : 0)); // 2 px de separación con el segmento de abajo
                  const r = ultimo ? Math.min(4, barra / 2, alto2) : 0;
                  const top = g.y1;
                  const bot = g.y1 + alto2;
                  const path = `M${x},${bot} V${top + r} Q${x},${top} ${x + r},${top} H${x + barra - r} Q${x + barra},${top} ${x + barra},${top + r} V${bot} Z`;
                  return <path key={g.s} d={path} fill={series[g.s].color} />;
                })}
                {/* Zona sensible más grande que la barra */}
                <rect x={izq + i * banda} y={arriba} width={banda} height={alto - arriba - abajo} fill="transparent" onMouseEnter={() => setFoco(i)} />
                {i % cadaCuanto === 0 && (
                  <text x={x + barra / 2} y={alto - 6} textAnchor="middle" fontSize={11} fill={TEXTO_2}>{etiquetaFecha(d.clave)}</text>
                )}
              </g>
            );
          })}
        </svg>
      )}
      {foco != null && ancho > 0 && (
        <div
          className="pointer-events-none absolute top-0 z-10 min-w-40 rounded-xl border border-linea bg-espuma px-3 py-2 text-[0.8125rem] shadow-[0_8px_24px_rgba(15,42,48,0.15)]"
          style={{ left: Math.min(ancho - 170, Math.max(0, izq + foco * banda + banda / 2 - 80)) }}
        >
          <p className="font-bold text-tinta">{etiquetaFecha(datos[foco].clave)}</p>
          {series.map((s, k) => (
            <p key={s.nombre} className="mt-0.5 flex items-center justify-between gap-4 text-roca">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm" style={{ background: s.color }} />{s.nombre}</span>
              <span className="font-semibold tabular-nums text-tinta">{formato(datos[foco].valores[k])}</span>
            </p>
          ))}
          <p className="mt-1 flex justify-between gap-4 border-t border-linea pt-1 font-bold text-tinta">
            <span>{t('Total')}</span><span className="tabular-nums">{formato(totales[foco])}</span>
          </p>
        </div>
      )}
    </div>
  );
}

/** Barras horizontales de un solo color (magnitud): etiqueta, barra y valor. */
export function BarrasHorizontales({ items, formato, color = SERIE.arriendo, maximo }: {
  items: { etiqueta: ReactNode; valor: number; detalle?: string }[];
  formato: (n: number) => string;
  color?: string;
  maximo?: number;
}) {
  const max = maximo ?? Math.max(1, ...items.map((i) => i.valor));
  return (
    <ul className="space-y-2.5">
      {items.map((i, k) => (
        <li key={k} className="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-3 text-[0.875rem]">
          <span className="truncate text-tinta">{i.etiqueta}</span>
          <span className="h-2.5 rounded-full bg-arena" aria-hidden="true">
            <span className="block h-full rounded-full" style={{ width: `${(i.valor / max) * 100}%`, background: color }} />
          </span>
          <span className="text-right tabular-nums text-roca">
            <span className="font-semibold text-tinta">{formato(i.valor)}</span>
            {i.detalle && <span className="ml-1.5">{i.detalle}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Medidor de cupo (p. ej. 3 de 4 alumnos), con texto: no depende solo del color. */
export function Cupo({ usados, max }: { usados: number; max: number }) {
  return (
    <span className="flex items-center gap-2">
      <span className="flex gap-1" aria-hidden="true">
        {Array.from({ length: max }, (_, i) => (
          <span key={i} className={`h-2.5 w-5 rounded-full ${i < usados ? 'bg-[#00869F]' : 'bg-arena'}`} />
        ))}
      </span>
      <span className="text-[0.8125rem] font-semibold tabular-nums text-tinta">{usados}/{max}</span>
    </span>
  );
}

export { TINTA };
