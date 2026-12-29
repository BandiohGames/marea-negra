import { Fragment, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Phone, X } from 'lucide-react';
import { CATEGORIAS } from '../../data';
import { useIdioma } from '../../i18n/idioma';
import { diasEntre, sumarDias, type ReservaPanel, type UnidadPanel } from '../../lib/simulacion';
import { usePantallaChica } from '../../lib/pantalla';
import { EtiquetaEstado, fecha, GuiaEstados, NOMBRE_ESTADO } from './comun';
import type { Estado } from '../../lib/reservas';


// Cómo se pinta cada estado en el calendario (con leyenda y texto: nunca solo color)
const ESTILO: Partial<Record<Estado, string>> = {
  ACTIVA: 'bg-[#00869F] text-white',
  CONFIRMADA: 'bg-[#00869F]/25 text-[#004b59] ring-1 ring-inset ring-[#00869F]/60',
  PENDIENTE: 'bg-[repeating-linear-gradient(135deg,rgba(244,182,63,0.55)_0_6px,rgba(244,182,63,0.25)_6px_12px)] text-tinta ring-1 ring-inset ring-sol',
  COMPLETADA: 'bg-arena-profunda text-roca',
};

// Calendario de arriendos: una fila por cada tabla física y, en cada día, a nombre de quién está.
export default function Arriendos({ hoy, reservas, unidades }: { hoy: string; reservas: ReservaPanel[]; unidades: UnidadPanel[] }) {
  const { t, precio, locale } = useIdioma();
  // En celular se ve una semana entera sin deslizar de lado; en pantallas grandes, dos
  const chica = usePantallaChica();
  const DIAS = chica ? 7 : 14;
  const [semanas, setSemanas] = useState(0);
  const inicio = sumarDias(hoy, (chica ? -1 : -3) + semanas * 7);
  const [categoria, setCategoria] = useState('');
  const [elegida, setElegida] = useState<ReservaPanel | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [fichaClave, setFichaClave] = useState<string | null>(null);
  const fin = sumarDias(inicio, DIAS - 1);
  const dias = Array.from({ length: DIAS }, (_, i) => sumarDias(inicio, i));
  const abrirFicha = (clave: string) => { setElegida(null); setFichaClave(fichaClave === clave ? null : clave); };
  const abrirReserva = (r: ReservaPanel) => { setFichaClave(null); setElegida(elegida?.codigo === r.codigo ? null : r); };

  const filas = useMemo(() => {
    const porUnidad = new Map<string, ReservaPanel[]>();
    for (const r of reservas) {
      if (r.tipo !== 'arriendo' || r.estado === 'CANCELADA' || r.fechaFin < inicio || r.fechaInicio > fin) continue;
      const k = `${r.referencia}:${r.unidad}`;
      porUnidad.set(k, [...(porUnidad.get(k) ?? []), r]);
    }
    const q = busqueda.trim().toLowerCase();
    return unidades
      .filter((u) => !categoria || u.tabla.categoria === categoria)
      .map((u) => ({ u, rs: porUnidad.get(u.clave) ?? [] }))
      // Buscar por código de la tabla, modelo, diseño o nombre del cliente que la tiene en esas fechas
      .filter(({ u, rs }) => !q || `${u.codigo} ${u.tabla.nombre} ${u.unidadNombre} ${rs.map((r) => r.nombre).join(' ')}`.toLowerCase().includes(q));
  }, [reservas, unidades, inicio, fin, categoria, busqueda]);

  // Ficha de una tabla física: su uso en los últimos 60 días y su historial
  const ficha = useMemo(() => {
    const u = unidades.find((x) => x.clave === fichaClave);
    if (!u) return null;
    const desde = sumarDias(hoy, -59);
    const suyas = reservas
      .filter((r) => r.tipo === 'arriendo' && r.estado !== 'CANCELADA' && `${r.referencia}:${r.unidad}` === u.clave)
      .sort((a, b) => b.fechaInicio.localeCompare(a.fechaInicio));
    const enRango = suyas.filter((r) => r.fechaFin >= desde && r.fechaInicio <= hoy);
    const dias = enRango.reduce((acc, r) => {
      const a = r.fechaInicio > desde ? r.fechaInicio : desde;
      const b = r.fechaFin < hoy ? r.fechaFin : hoy;
      return acc + (b < a ? 0 : diasEntre(a, b) + 1);
    }, 0);
    return {
      u,
      dias,
      ocupacion: dias / 60,
      ingresos: enRango.reduce((acc, r) => acc + r.total, 0),
      arriendos: enRango.length,
      ahora: suyas.find((r) => r.fechaInicio <= hoy && r.fechaFin >= hoy),
      proxima: [...suyas].reverse().find((r) => r.fechaInicio > hoy),
      historial: suyas.filter((r) => r.fechaInicio <= hoy).slice(0, 8),
    };
  }, [fichaClave, unidades, reservas, hoy]);

  // Sobre todas las reservas y no solo las del calendario, que puede estar mostrando otra semana
  const ocupadasHoy = new Set(reservas.filter((r) => r.tipo === 'arriendo' && r.estado !== 'CANCELADA' && r.fechaInicio <= hoy && r.fechaFin >= hoy).map((r) => `${r.referencia}:${r.unidad}`));
  const libresHoy = filas.filter((f) => !ocupadasHoy.has(f.u.clave) && f.u.dano !== 'reparar').length;
  const columnas = chica ? `5.25rem repeat(${DIAS}, minmax(0,1fr))` : `minmax(11rem,14rem) repeat(${DIAS}, minmax(3.25rem,1fr))`;

  // Ficha de la tabla y detalle de la reserva: se abren debajo de la fila que se tocó
  const verFicha = ficha && (
        <section className="aviso-entra bg-espuma p-4 md:p-5" aria-label={t('Ficha de {codigo}').replace('{codigo}', ficha.u.codigo)}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[0.875rem] font-bold text-roca">{ficha.u.codigo}</p>
              <p className="font-display text-[1.25rem] font-extrabold">{ficha.u.tabla.nombre} · {t(ficha.u.unidadNombre)}</p>
              <p className="text-[0.875rem] text-roca">{t(ficha.u.tabla.categoria)} · {ficha.u.tabla.largoCm} cm · {new Intl.NumberFormat(locale).format(ficha.u.tabla.litros)} L</p>
              {ficha.u.dano && <p className={`text-[0.875rem] font-bold ${ficha.u.dano === 'reparar' ? 'text-peligro' : 'text-aviso'}`}>{t(ficha.u.dano === 'reparar' ? 'En reparación: no se puede arrendar.' : 'Golpe leve: se puede arrendar.')}</p>}
            </div>
            <button type="button" onClick={() => setFichaClave(null)} aria-label={t('Cerrar ficha')} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md hover:bg-arena"><X size={18} /></button>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              ['Días arrendada (60 días)', String(ficha.dias)],
              ['Ocupación', `${Math.round(ficha.ocupacion * 100)} %`],
              ['Arriendos', String(ficha.arriendos)],
              ['Ingresos', precio(ficha.ingresos)],
            ].map(([k, v]) => (
              <div key={k} className="rounded-md bg-arena px-3 py-2.5"><dt className="text-[0.75rem] font-semibold text-roca">{t(k)}</dt><dd className="truncate font-display text-[1.25rem] font-extrabold tabular-nums">{v}</dd></div>
            ))}
          </dl>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="space-y-2 text-[0.875rem]">
              <p><span className="font-semibold text-roca">{t('Ahora:')}</span> {ficha.ahora ? <><span className="font-bold">{ficha.ahora.nombre}</span> {t('hasta el {fecha}').replace('{fecha}', fecha(ficha.ahora.fechaFin))} · {ficha.ahora.telefono}</> : t('en el local, libre')}</p>
              <p><span className="font-semibold text-roca">{t('Próxima:')}</span> {ficha.proxima ? <><span className="font-bold">{ficha.proxima.nombre}</span> {t('desde el {fecha}').replace('{fecha}', fecha(ficha.proxima.fechaInicio))}</> : t('sin reservas')}</p>
            </div>
            <div>
              <p className="text-[0.8125rem] font-bold text-roca">{t('Últimos arriendos')}</p>
              <ul className="mt-1.5 divide-y divide-linea text-[0.8125rem]">
                {ficha.historial.map((r) => (
                  <li key={r.codigo} className="flex items-center justify-between gap-2 py-1.5">
                    <span className="truncate"><span className="font-semibold">{r.nombre}</span> <span className="text-roca">· {r.modo === 'medio' ? `${fecha(r.fechaInicio)} ½` : `${fecha(r.fechaInicio)}–${fecha(r.fechaFin)}`}</span></span>
                    <span className="shrink-0 tabular-nums">{precio(r.total)}</span>
                  </li>
                ))}
                {ficha.historial.length === 0 && <li className="py-1.5 text-roca">{t('Sin arriendos todavía.')}</li>}
              </ul>
            </div>
          </div>
        </section>
  );
  const verReserva = elegida && (
      <div className="aviso-entra bg-espuma p-4 md:p-5" aria-live="polite">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[0.8125rem] font-semibold text-roca">{elegida.codigo} · {unidades.find((u) => u.clave === `${elegida.referencia}:${elegida.unidad}`)?.codigo} {elegida.origen === 'web' && `· ${t('desde la web')}`}</p>
              <p className="font-display text-[1.25rem] font-extrabold">{elegida.nombre}</p>
              <p className="text-[0.875rem] text-roca">{t(elegida.pais)} · {elegida.email}</p>
            </div>
            <button type="button" onClick={() => setElegida(null)} aria-label={t('Cerrar detalle')} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md hover:bg-arena"><X size={18} /></button>
          </div>
          <dl className="mt-4 grid gap-3 text-[0.875rem] sm:grid-cols-2 lg:grid-cols-4">
            <div><dt className="text-roca">{t('Tabla')}</dt><dd className="font-semibold">{elegida.referenciaNombre} · {t(elegida.unidadNombre ?? '')}</dd></div>
            <div><dt className="text-roca">{t('Fechas')}</dt><dd className="font-semibold">{elegida.modo === 'medio' ? `${t('Medio día')}, ${fecha(elegida.fechaInicio)}` : `${fecha(elegida.fechaInicio)} – ${fecha(elegida.fechaFin)} (${t('{n} días').replace('{n}', String(elegida.dias))})`}</dd></div>
            <div><dt className="text-roca">{t('Extras')}</dt><dd className="font-semibold">{[elegida.traje && `${t('Lycra')} ${elegida.tallaTraje ?? ''}`, elegida.botines && t('Escarpines')].filter(Boolean).join(', ') || t('Ninguno')}</dd></div>
            <div><dt className="text-roca">{t('Total')}</dt><dd className="font-semibold">{precio(elegida.total)}</dd></div>
          </dl>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <EtiquetaEstado estado={elegida.estado} />
            <a href={`tel:${elegida.telefono.replace(/[^+\d]/g, '')}`} className="inline-flex items-center gap-1 text-[0.875rem] font-semibold text-[#005f71] hover:underline"><Phone size={14} aria-hidden="true" /> {elegida.telefono}</a>
          </div>
        </div>
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex w-full items-center gap-2 md:w-auto">
          <button type="button" onClick={() => setSemanas(semanas - 1)} aria-label={t('Semana anterior')} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-linea bg-espuma hover:border-tinta"><ChevronLeft size={18} /></button>
          <p className="min-w-0 flex-1 text-center md:min-w-48 font-display text-[1.0625rem] font-extrabold">{fecha(inicio)} – {fecha(fin)}</p>
          <button type="button" onClick={() => setSemanas(semanas + 1)} aria-label={t('Semana siguiente')} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-linea bg-espuma hover:border-tinta"><ChevronRight size={18} /></button>
          <button type="button" onClick={() => setSemanas(0)} className="ml-1 min-h-10 rounded-md px-3 text-[0.875rem] font-bold underline underline-offset-4">{t('Hoy')}</button>
        </div>
        <div className="flex w-full flex-wrap items-center justify-between gap-3 md:w-auto">
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            aria-label={t('Buscar tabla')}
            placeholder={t('Código (SB-244-A), modelo o cliente')}
            className="min-h-11 w-full rounded-md md:w-72 border border-linea bg-espuma px-4 text-[0.875rem]"
          />
          <p className="text-[0.875rem] text-roca">{t('{n} de {total} libres hoy').replace('{n}', String(libresHoy)).replace('{total}', String(filas.length))}</p>
          <select value={categoria} onChange={(e) => setCategoria(e.target.value)} aria-label={t('Tipo de tabla')} className="min-h-11 rounded-md border border-linea bg-espuma pl-3 pr-9 text-[0.875rem] font-semibold">
            <option value="">{t('Todas las tablas')}</option>
            {CATEGORIAS.map((c) => <option key={c.id} value={c.id}>{t(c.id)}</option>)}
          </select>
        </div>
      </div>

      <div className="order-last"><GuiaEstados /></div>
      {/* Leyenda de estados */}
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem] text-roca">
        {(['ACTIVA', 'CONFIRMADA', 'PENDIENTE', 'COMPLETADA'] as Estado[]).map((e) => (
          <li key={e} className="flex items-center gap-1.5"><span className={`inline-block h-3 w-5 rounded ${ESTILO[e]}`} aria-hidden="true" />{t(NOMBRE_ESTADO[e])}</li>
        ))}
      </ul>

      <div className="rounded-md border border-linea bg-espuma md:overflow-x-auto">
        {/* Ancho mínimo fijo: en tablet se desplaza de lado; las barras no empujan la grilla */}
        <div className="md:min-w-[58rem]">
          {/* Cabecera de días */}
          <div className="sticky top-14 z-20 grid rounded-t-md border-b md:static border-linea bg-espuma" style={{ gridTemplateColumns: columnas }}>
            <div className="sticky left-0 z-10 rounded-tl-md bg-espuma px-2 py-2 md:px-3 text-[0.8125rem] font-bold text-roca">{t('Tabla')}</div>
            {dias.map((d) => (
              <div key={d} className={`py-2 text-center text-[0.75rem] md:px-1 ${d === hoy ? 'font-black text-copihue' : 'font-semibold text-roca'}`}>
                <span className="block capitalize">{fecha(d, { weekday: 'short' }).replace('.', '')}</span>
                <span className="block tabular-nums">{fecha(d, { day: 'numeric' })}</span>
              </div>
            ))}
          </div>
          {filas.map(({ u, rs }) => (
            <Fragment key={u.clave}>
            <div className="relative grid border-b border-linea" style={{ gridTemplateColumns: columnas }}>
              <button
                type="button"
                onClick={() => abrirFicha(u.clave)}
                aria-expanded={fichaClave === u.clave}
                title={t('Ver la ficha de esta tabla')}
                className={`sticky left-0 z-10 min-w-0 border-r border-linea px-2 py-2 text-left md:px-3 hover:bg-arena ${fichaClave === u.clave ? 'bg-sol/30' : 'bg-espuma'}`}
                style={{ gridColumn: 1, gridRow: 1 }}
              >
                <p className="truncate text-[0.8125rem] font-bold text-tinta"><span className="font-mono text-[0.75rem] md:mr-1.5 md:rounded md:bg-tinta md:px-1 md:py-px md:text-arena">{u.codigo}</span><span className="hidden md:inline">{u.tabla.nombre}</span></p>
                {u.dano === 'reparar'
                  ? <p className="text-[0.75rem] font-bold leading-tight text-peligro">{t('En reparación')}</p>
                  : <p className="truncate text-[0.75rem] text-roca">{t(u.unidadNombre)}</p>}
              </button>
              {dias.map((d, i) => (
                <div key={d} className={`min-h-[3.25rem] border-l border-linea/60 ${d === hoy ? 'bg-copihue/5' : ''}`} style={{ gridColumn: i + 2, gridRow: 1 }} />
              ))}
              {/* Barras: se ubican en la grilla según los días que ocupan */}
              {rs.map((r) => {
                const a = Math.max(0, diasEntre(inicio, r.fechaInicio));
                const b = Math.min(DIAS - 1, diasEntre(inicio, r.fechaFin));
                return (
                  <button
                    key={r.codigo}
                    type="button"
                    onClick={() => abrirReserva(r)}
                    aria-expanded={elegida?.codigo === r.codigo}
                    aria-label={`${r.nombre}, ${fecha(r.fechaInicio)}${r.fechaFin !== r.fechaInicio ? ` – ${fecha(r.fechaFin)}` : ''}, ${t(NOMBRE_ESTADO[r.estado])}`}
                    title={`${r.nombre} · ${fecha(r.fechaInicio)}${r.fechaFin !== r.fechaInicio ? ` – ${fecha(r.fechaFin)}` : ''}`}
                    className={`relative z-0 mx-px my-1 min-h-11 min-w-0 truncate rounded-md px-1 text-left md:mx-0.5 md:my-2 md:min-h-0 md:px-2 text-[0.75rem] font-bold transition-shadow hover:shadow-[0_0_0_2px_#0F2A30] ${ESTILO[r.estado] ?? ''} ${elegida?.codigo === r.codigo ? 'shadow-[0_0_0_2px_#0F2A30]' : ''}`}
                    style={{ gridColumn: `${a + 2} / ${b + 3}`, gridRow: 1 }}
                  >
                    {chica && a === b
                      ? <span className="block text-center">{r.nombre.split(' ').map((x) => x[0]).slice(0, 2).join('')}</span>
                      : <>{r.modo === 'medio' ? '½ · ' : ''}{r.nombre}</>}
                  </button>
                );
              })}
            </div>
            {fichaClave === u.clave && <div className="sticky left-0 w-full md:w-[calc(100vw-3rem)] md:max-w-full border-b border-linea md:border-l-[3px] md:border-l-tinta">{verFicha}</div>}
            {elegida && `${elegida.referencia}:${elegida.unidad}` === u.clave && <div className="sticky left-0 w-full md:w-[calc(100vw-3rem)] md:max-w-full border-b border-linea md:border-l-[3px] md:border-l-tinta">{verReserva}</div>}
            </Fragment>
          ))}
          {filas.length === 0 && <p className="px-3 py-6 text-roca">{t('Ninguna tabla coincide con la búsqueda.')}</p>}
        </div>
      </div>

    </div>
  );
}
