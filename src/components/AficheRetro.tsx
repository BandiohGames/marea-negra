import { Link } from 'react-router-dom';
import type { NivelSurf, Tabla } from '../data';
import { useIdioma } from '../i18n/idioma';
import { useUnidades } from '../lib/estatura';
import { contorno } from './Silueta';
import { btnPrimario, Comparacion, ControlEstatura } from './ui';

// «La tabla del día» como un afiche de surf de los 60–70, de los que se pegaban en las tiendas:
// pocos colores planos (crema, naranjo, dorado y azul petróleo), un sol a franjas, la tabla de pie
// delante del sol con el leve desfase de tintas de la serigrafía, el tipo de tabla en arco y el
// precio en un sello de oferta. Es papel impreso pegado con cinta sobre la pizarra: colores propios.

const PAPEL = '#f1e4c6';
const PETROLEO = '#1d5866';
const NARANJO = '#e2622b';
// naranjo más hondo para texto y para la cinta: 3,8:1 el título sobre el papel y 4,8:1 el blanco sobre la cinta
const NARANJO_TEXTO = '#c44b1a';
const DORADO = '#f0a537';
const TINTA = '#23343a';

const GRANO =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .35  0 0 0 0 .26  0 0 0 0 .12  0 0 0 .22 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

/** La lámina del afiche: sol a franjas, olas, el tipo de tabla en arco y la tabla de pie. */
function Lamina({ tabla, titulo, medida }: { tabla: Tabla; titulo: string; medida: string }) {
  const L = tabla.largoCm;
  const W = tabla.anchoCm;
  // la tabla siempre del mismo alto en el afiche (no va a escala: es una ilustración)
  const alto = 176;
  const s = alto / L;
  const tx = 150 - (W * s) / 2;
  const ty = 46;
  const tam = Math.max(19, 30 - Math.max(0, titulo.length - 8) * 1.6);
  // franjas del sol: cada vez más anchas hacia abajo, como en los afiches de la época
  const franjas = [0, 1, 2, 3, 4].map((i) => ({ y: 150 + i * 13 + i * i * 1.2, h: 3 + i * 1.6 }));
  return (
    <svg viewBox="0 0 300 268" className="block h-auto w-full" aria-hidden="true">
      <defs>
        <mask id="afiche-sol">
          <rect width="300" height="268" fill="#fff" />
          {franjas.map((f) => <rect key={f.y} x="0" y={f.y} width="300" height={f.h} fill="#000" />)}
        </mask>
        <path id="afiche-arco" d="M 42 146 A 108 108 0 0 1 258 146" />
        <clipPath id="afiche-marco"><rect x="0" y="0" width="300" height="268" rx="2" /></clipPath>
        <clipPath id="afiche-sol-alto"><rect x="0" y="0" width="300" height="112" /></clipPath>
        {/* la franja de la cubierta no se sale del contorno (coordenadas de la tabla) */}
        <clipPath id="afiche-tabla"><path d={contorno(tabla)} /></clipPath>
      </defs>
      <g clipPath="url(#afiche-marco)">
        {/* rayos suaves detrás del sol */}
        {Array.from({ length: 12 }, (_, i) => {
          const a = Math.PI + (i / 11) * Math.PI;
          return <path key={i} d={`M150 150 L${150 + Math.cos(a - 0.07) * 260} ${150 + Math.sin(a - 0.07) * 260} L${150 + Math.cos(a + 0.07) * 260} ${150 + Math.sin(a + 0.07) * 260} Z`} fill={DORADO} opacity="0.18" />;
        })}
        {/* el sol a franjas, en dos tintas */}
        <g mask="url(#afiche-sol)">
          <circle cx="150" cy="150" r="96" fill={NARANJO} />
          {/* la parte de arriba en dorado: dos tintas, como la serigrafía */}
          <circle cx="150" cy="150" r="96" fill={DORADO} clipPath="url(#afiche-sol-alto)" />
        </g>
        {/* olas planas */}
        <path d="M0 206 C30 196 52 214 80 206 S130 194 160 206 S214 216 240 205 S285 196 300 204 V268 H0 Z" fill={PETROLEO} />
        <path d="M0 228 C34 220 58 236 92 228 S150 218 182 229 S246 238 300 226 V268 H0 Z" fill="#2f7f8c" />
        <path d="M0 228 C34 220 58 236 92 228 S150 218 182 229 S246 238 300 226" fill="none" stroke={PAPEL} strokeWidth="2" opacity="0.7" />
        {/* la tabla de pie, con el desfase de tintas: primero la sombra naranja corrida, encima el crema */}
        <g transform={`translate(${tx + 3.5} ${ty + 2.5}) scale(${s})`}>
          <path d={contorno(tabla)} fill={NARANJO} opacity="0.85" />
        </g>
        <g transform={`translate(${tx} ${ty}) scale(${s})`}>
          <path d={contorno(tabla)} fill={PAPEL} />
          <line x1={W / 2} y1={L * 0.04} x2={W / 2} y2={L * 0.96} stroke={PETROLEO} strokeWidth={1.4 / s} />
          {/* franja de color a lo ancho de la cubierta */}
          <rect x="0" y={L * 0.3} width={W} height={L * 0.05} fill={PETROLEO} clipPath="url(#afiche-tabla)" opacity="0.9" />
        </g>
        {/* el tipo de tabla en arco sobre el sol */}
        <text fontSize={tam} fill={PETROLEO} className="font-display" fontWeight="900" letterSpacing="2" textAnchor="middle">
          <textPath href="#afiche-arco" startOffset="50%">{titulo}</textPath>
        </text>
        {/* la medida, grande, sobre las olas */}
        <text x="150" y="258" textAnchor="middle" fontSize="22" fill={PAPEL} className="font-display" fontWeight="900" letterSpacing="1">{medida}</text>
      </g>
    </svg>
  );
}

export function AficheRetro({
  tabla,
  nivel,
  niveles,
  alCambiarNivel,
  porque,
}: {
  tabla: Tabla;
  nivel: NivelSurf;
  niveles: readonly (readonly [NivelSurf, string])[];
  alCambiarNivel: (n: NivelSurf) => void;
  porque: string;
}) {
  const { t, num, precio } = useIdioma();
  const u = useUnidades();
  const medida = u === 'metrico' ? `${tabla.largoCm} CM` : tabla.largo;
  const titulo = t(tabla.categoria).toUpperCase();
  return (
    <div className="relative mx-auto mt-10 w-full max-w-md rotate-[0.6deg] lg:mt-6">
      {/* cinta de enmascarar en las esquinas de arriba */}
      <span aria-hidden="true" className="absolute -left-3 -top-2 z-10 h-6 w-20 -rotate-[28deg] bg-[#e9dcb8]/85 shadow-sm" />
      <span aria-hidden="true" className="absolute -right-3 -top-2 z-10 h-6 w-20 rotate-[24deg] bg-[#e9dcb8]/85 shadow-sm" />
      <div
        className="papel foto-luz-suave relative overflow-hidden rounded-[2px] p-4 shadow-[0_14px_26px_-10px_rgba(0,0,0,0.75)] sm:p-5"
        style={{
          backgroundColor: PAPEL,
          backgroundImage: `${GRANO}, radial-gradient(ellipse at 50% 40%, rgba(255,255,255,0) 55%, rgba(120,84,40,0.22) 100%)`,
          color: TINTA,
        }}
      >
        {/* el título del afiche, grande como en la cabecera de los afiches de la época */}
        <div className="relative px-6 text-center">
          <span aria-hidden="true" className="absolute left-0 top-1/2 text-[1rem]" style={{ color: DORADO }}>★</span>
          <span aria-hidden="true" className="absolute right-0 top-1/2 text-[1rem]" style={{ color: DORADO }}>★</span>
          <span className="ancho-condensado block text-[0.8125rem] font-bold uppercase tracking-[0.24em]" style={{ color: PETROLEO }}>Quila Surf Club</span>
          {/* en dos líneas parejas («La tabla / del día»), nunca una palabra sola abajo */}
          <h3 className="mt-1 font-display text-[1.5rem] font-black uppercase leading-[0.95] tracking-[0.03em] [text-wrap:balance] sm:text-[1.75rem]" style={{ color: NARANJO_TEXTO }}>
            {t('La tabla del día')}
          </h3>
        </div>

        {/* la lámina, con el sello del precio encima */}
        <div className="relative mt-2 overflow-hidden rounded-[2px]" style={{ backgroundColor: '#f6ebd0' }}>
          <Lamina tabla={tabla} titulo={titulo} medida={medida} />
          <div className="absolute right-2 top-[44%] flex h-[5.5rem] w-[5.5rem] rotate-[-10deg] flex-col items-center justify-center rounded-full text-center shadow-[0_3px_0_rgba(0,0,0,0.18)]" style={{ backgroundColor: PETROLEO, color: PAPEL }}>
            <span className="absolute inset-1.5 rounded-full border-2 border-dashed" style={{ borderColor: `${PAPEL}88` }} aria-hidden="true" />
            <span className="ancho-condensado text-[0.8125rem] font-bold uppercase tracking-[0.12em]">{t('Desde')}</span>
            <span className="font-display text-[1.125rem] font-black leading-none tabular-nums">{precio(tabla.precioMedioDia)}</span>
            <span className="text-[0.8125rem] leading-tight">{t('Medio día').toLowerCase()}</span>
          </div>
        </div>

        {/* la comparación contigo, en una cinta */}
        <p className="relative -mx-4 mt-3 px-6 py-1.5 text-center font-display text-[0.875rem] font-black uppercase leading-tight tracking-[0.02em] min-[400px]:text-[1rem] sm:-mx-5" style={{ backgroundColor: NARANJO_TEXTO, color: '#ffffff', clipPath: 'polygon(0 0, 100% 0, 97% 50%, 100% 100%, 0 100%, 3% 50%)' }}>
          <Comparacion tabla={tabla} />
        </p>
        {/* la comparación depende de la estatura: se puede ajustar aquí mismo, sin volver al rack */}
        <ControlEstatura className="mt-3" />

        {/* nivel: tres fichas planas, la elegida en petróleo */}
        <div role="group" aria-label={t('Según tu nivel')} className="mt-4 flex flex-wrap gap-1.5">
          {niveles.map(([v, l]) => {
            const activo = v === nivel;
            return (
              <button
                key={v}
                type="button"
                aria-pressed={activo}
                onClick={() => alCambiarNivel(v)}
                className="ancho-condensado min-h-11 grow whitespace-nowrap rounded-full border-2 px-3 text-[0.8125rem] font-black uppercase tracking-[0.04em] transition-colors"
                style={{ borderColor: PETROLEO, backgroundColor: activo ? PETROLEO : 'transparent', color: activo ? PAPEL : PETROLEO }}
              >
                {t(l)}
              </button>
            );
          })}
        </div>

        <p className="mt-4 text-[0.9375rem] leading-snug">{porque}</p>
        <p className="mt-2 text-[0.8125rem] font-semibold uppercase tracking-[0.06em]" style={{ color: PETROLEO }}>
          {u === 'metrico' ? `${tabla.largoCm} × ${tabla.anchoCm} cm` : `${tabla.largo} × ${tabla.ancho}`} · {num(tabla.litros)} L · {t('Ola ideal')}: {t(tabla.olaIdeal)}
        </p>
        <div className="mt-4 flex items-end justify-between gap-3 border-t-2 pt-3" style={{ borderColor: `${PETROLEO}33` }}>
          <p className="leading-tight">
            <span className="ancho-condensado block text-[0.8125rem] font-bold uppercase tracking-[0.12em] opacity-75">{t('Día completo')}</span>
            <span className="font-display text-[1.375rem] font-black tabular-nums">{precio(tabla.precioDia)}</span>
          </p>
          <Link to={`/tablas/${tabla.slug}`} className={`${btnPrimario} shrink-0`}>{t('Ver esta tabla')}</Link>
        </div>
      </div>
    </div>
  );
}
