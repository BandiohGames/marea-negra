import { Link } from 'react-router-dom';
import type { Tabla } from '../data';
import { useIdioma } from '../i18n/idioma';
import { CM_POR_PULGADA, formatoLargo, nombreTabla, useEstatura, useUnidades, type Unidades } from '../lib/estatura';
import { colorDe, contorno, FOTO_RACK } from './Silueta';

// El catálogo es una regla: cada tabla va acostada, con la cola en el 0 y todas a la misma escala, y
// tu estatura las cruza como una línea. Todo se ubica en porcentaje del largo de la regla, así la
// escala se ajusta sola al ancho de la pantalla.

const LARGO_REGLA = 290; // cm: la tabla más larga (279) y un poco de aire
const pct = (cm: number) => `${(cm / LARGO_REGLA) * 100}%`;

function marcas(u: Unidades) {
  if (u === 'metrico') return [0, 50, 100, 150, 200, 250].map((cm) => ({ cm, texto: cm === 0 ? '0 cm' : String(cm) }));
  return [0, 2, 4, 6, 8].map((pies) => ({ cm: pies * 12 * CM_POR_PULGADA, texto: `${pies}'` }));
}

// Las mismas columnas en el encabezado y en las filas. En el celular: nombre y largo, la tabla a todo
// el ancho, y debajo la diferencia contigo y el precio.
const COLUMNAS =
  'grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 md:grid-cols-[10.5rem_minmax(0,1fr)_8.5rem_7rem] md:gap-x-5 lg:grid-cols-[15.75rem_minmax(0,1fr)_9rem_7rem_6.25rem]';

function TablaAcostada({ tabla }: { tabla: Tabla }) {
  const { largoCm: L, anchoCm: W } = tabla;
  const foto = FOTO_RACK[tabla.slug];
  return (
    <span className="relative block" style={{ width: pct(L), aspectRatio: `${L} / ${W}` }}>
      {foto && (
        // El recorte viene de pie (nariz arriba): se gira para dejar la nariz a la derecha
        <img
          src={foto}
          alt=""
          width={W * 4}
          height={L * 4}
          loading="lazy"
          decoding="async"
          className="absolute left-1/2 top-1/2 h-auto max-w-none -translate-x-1/2 -translate-y-1/2 rotate-90"
          style={{ width: `${(W / L) * 100}%` }}
        />
      )}
      {/* Filo del canto: sin él, las tablas blancas se pierden en el fondo claro. Sin foto, la silueta con color */}
      <svg viewBox={`0 0 ${L} ${W}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true" focusable="false">
        <path d={contorno(tabla)} transform={`translate(${L} 0) rotate(90)`} fill={foto ? 'none' : colorDe(tabla)} stroke="rgba(15,42,48,0.55)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      </svg>
    </span>
  );
}

/** Contra qué se compara: tu estatura o, en la ficha de una tabla, esa misma tabla. */
type Medida = { cm: number; contra: 'tu' | 'tabla' };

function Fila({ tabla, medida, u }: { tabla: Tabla; medida: Medida; u: Unidades }) {
  const { t, precio, num } = useIdioma();
  const dif = Math.round(tabla.largoCm - medida.cm);
  const [igual, mas, menos] = medida.contra === 'tu' ? ['Tu misma altura', '{n} cm más alta', '{n} cm más baja'] : ['El mismo largo', '{n} cm más larga', '{n} cm más corta'];
  const diferencia =
    (medida.contra === 'tu' ? Math.abs(dif) < 3 : dif === 0) ? t(igual) : t(dif > 0 ? mas : menos).replace('{n} cm', formatoLargo(Math.abs(dif), u));
  const n = tabla.unidades.length;
  return (
    <li
      className={`group relative border-b border-linea py-4 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 md:grid-rows-[1fr_1fr] md:gap-y-1 md:py-0 ${COLUMNAS}`}
    >
      <h3 className="self-end font-display text-[0.9375rem] font-extrabold leading-tight text-tinta md:text-[1.0625rem]">
        {/* El enlace cubre la fila entera */}
        <Link
          to={`/tablas/${tabla.slug}`}
          aria-label={nombreTabla(tabla, u)}
          className="decoration-copihue decoration-2 underline-offset-4 outline-none after:absolute after:inset-0 after:z-10 group-hover:underline"
        >
          {tabla.nombre.replace(/ \d+ cm$/, '')}
        </Link>
      </h3>
      <p className="self-end whitespace-nowrap text-right font-display text-[1.125rem] font-extrabold leading-tight tabular-nums text-tinta md:col-start-3 md:text-left md:text-[1.25rem] lg:text-[1.5rem] lg:leading-none">
        {u === 'metrico' ? `${tabla.largoCm} cm` : tabla.largo}
      </p>
      <div className="relative col-span-2 my-2 flex min-h-[5.5rem] items-center md:col-span-1 md:col-start-2 md:row-span-2 md:row-start-1 md:my-0 md:min-h-[7rem] lg:min-h-[8rem]" aria-hidden="true">
        {marcas(u).map((m) => <span key={m.cm} className="absolute inset-y-0 border-l border-linea" style={{ left: pct(m.cm) }} />)}
        <TablaAcostada tabla={tabla} />
        <span className="absolute inset-y-0 -ml-px border-l-2 border-dashed border-copihue" style={{ left: pct(medida.cm) }} />
      </div>
      <p className="text-[0.875rem] font-semibold text-copihue-oscuro md:col-start-3 md:row-start-2">{diferencia}</p>
      <p className="whitespace-nowrap text-right text-[1.0625rem] font-extrabold leading-tight tabular-nums text-tinta md:col-start-4 md:row-start-1 md:self-end md:text-left lg:text-[1.1875rem]">
        {precio(tabla.precioMedioDia)}
      </p>
      <p className="text-[0.875rem] leading-snug text-roca md:col-start-1 md:row-start-2">
        {t(tabla.nivel)}, {num(tabla.litros)} {t('litros')}
        <span className="block">
          {n} {n === 1 ? t('diseño') : t('diseños')}
          {tabla.stock === 1 && <>, <span className="font-bold text-tinta">{t('Última unidad').toLowerCase()}</span></>}
        </span>
      </p>
      <p className="text-right text-[0.8125rem] text-roca md:col-start-4 md:row-start-2 md:text-left">
        {t('medio día')}
        <span className="block whitespace-nowrap tabular-nums">{precio(tabla.precioDia)} {t('por día')}</span>
      </p>
      <span
        aria-hidden="true"
        className="hidden min-h-11 items-center justify-center self-center whitespace-nowrap rounded-md bg-tinta text-[0.9375rem] font-bold text-arena lg:col-start-5 lg:row-span-2 lg:row-start-1 lg:flex"
      >
        {t('Ver tabla')}
      </span>
    </li>
  );
}

export function ReglaCatalogo({ tablas, contra }: { tablas: Tabla[]; contra?: Tabla }) {
  const { t } = useIdioma();
  const estatura = useEstatura();
  const u = useUnidades();
  const medida: Medida = contra ? { cm: contra.largoCm, contra: 'tabla' } : { cm: estatura, contra: 'tu' };
  return (
    <div>
      <div className={`h-12 border-b border-linea ${COLUMNAS}`} aria-hidden="true">
        <div className="relative col-span-2 text-[0.8125rem] font-semibold tabular-nums text-roca md:col-span-1 md:col-start-2">
          {marcas(u).map((m) => (
            <span key={m.cm} className={`absolute bottom-1.5 whitespace-nowrap ${m.cm === 0 ? '' : '-translate-x-1/2'}`} style={{ left: pct(m.cm) }}>{m.texto}</span>
          ))}
          {/* Pasada la mitad de la regla, el rótulo va a la izquierda de la línea para no salirse */}
          <span className={`absolute bottom-7 whitespace-nowrap font-extrabold text-copihue-oscuro ${contra && contra.largoCm > 200 ? '-translate-x-full' : '-translate-x-1/2'}`} style={{ left: pct(medida.cm) }}>
            {t(contra ? 'Esta tabla' : 'Tú')}, {contra && u !== 'metrico' ? contra.largo : formatoLargo(medida.cm, u)}
          </span>
        </div>
      </div>
      <ul>
        {tablas.map((tb) => <Fila key={tb.slug} tabla={tb} medida={medida} u={u} />)}
      </ul>
    </div>
  );
}
