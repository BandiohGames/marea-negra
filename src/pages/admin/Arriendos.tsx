import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Phone, X } from 'lucide-react';
import { CATEGORIAS } from '../../data';
import { useIdioma } from '../../i18n/idioma';
import { diasEntre, sumarDias, type ReservaPanel, type UnidadPanel } from '../../lib/simulacion';
import { EtiquetaEstado, fecha, NOMBRE_ESTADO } from './comun';
import type { Estado } from '../../lib/reservas';

const DIAS = 14;
const ANCHO_DIA = 'minmax(3.25rem,1fr)';

// Cómo se pinta cada estado en el calendario (con leyenda y texto: nunca solo color)
const ESTILO: Partial<Record<Estado, string>> = {
  ACTIVA: 'bg-[#00869F] text-white',
  CONFIRMADA: 'bg-[#00869F]/25 text-[#004b59] ring-1 ring-inset ring-[#00869F]/60',
  PENDIENTE: 'bg-[repeating-linear-gradient(135deg,rgba(244,182,63,0.55)_0_6px,rgba(244,182,63,0.25)_6px_12px)] text-tinta ring-1 ring-inset ring-sol',
  COMPLETADA: 'bg-arena-profunda text-roca',
};

// Calendario de arriendos: una fila por cada tabla física y, en cada día, a nombre de quién está.
export default function Arriendos({ hoy, reservas, unidades }: { hoy: string; reservas: ReservaPanel[]; unidades: UnidadPanel[] }) {
  const { precio } = useIdioma();
  const [inicio, setInicio] = useState(sumarDias(hoy, -3));
  const [categoria, setCategoria] = useState('');
  const [elegida, setElegida] = useState<ReservaPanel | null>(null);
  const fin = sumarDias(inicio, DIAS - 1);
  const dias = Array.from({ length: DIAS }, (_, i) => sumarDias(inicio, i));

  const filas = useMemo(() => {
    const porUnidad = new Map<string, ReservaPanel[]>();
    for (const r of reservas) {
      if (r.tipo !== 'arriendo' || r.estado === 'CANCELADA' || r.fechaFin < inicio || r.fechaInicio > fin) continue;
      const k = `${r.referencia}:${r.unidad}`;
      porUnidad.set(k, [...(porUnidad.get(k) ?? []), r]);
    }
    return unidades
      .filter((u) => !categoria || u.tabla.categoria === categoria)
      .map((u) => ({ u, rs: porUnidad.get(u.clave) ?? [] }));
  }, [reservas, unidades, inicio, fin, categoria]);

  const libresHoy = filas.filter((f) => !f.rs.some((r) => r.fechaInicio <= hoy && r.fechaFin >= hoy)).length;
  const columnas = `minmax(11rem,14rem) repeat(${DIAS}, ${ANCHO_DIA})`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setInicio(sumarDias(inicio, -7))} aria-label="Semana anterior" className="flex h-10 w-10 items-center justify-center rounded-full border border-linea bg-espuma hover:border-tinta"><ChevronLeft size={18} /></button>
          <p className="min-w-48 text-center font-display text-[1.0625rem] font-extrabold">{fecha(inicio)} – {fecha(fin)}</p>
          <button type="button" onClick={() => setInicio(sumarDias(inicio, 7))} aria-label="Semana siguiente" className="flex h-10 w-10 items-center justify-center rounded-full border border-linea bg-espuma hover:border-tinta"><ChevronRight size={18} /></button>
          <button type="button" onClick={() => setInicio(sumarDias(hoy, -3))} className="ml-1 min-h-10 rounded-full px-3 text-[0.875rem] font-bold underline underline-offset-4">Hoy</button>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-[0.875rem] text-roca"><span className="font-bold text-tinta">{libresHoy}</span> de {filas.length} libres hoy</p>
          <select value={categoria} onChange={(e) => setCategoria(e.target.value)} aria-label="Tipo de tabla" className="min-h-10 rounded-full border border-linea bg-espuma pl-3 pr-9 text-[0.875rem] font-semibold">
            <option value="">Todas las tablas</option>
            {CATEGORIAS.map((c) => <option key={c.id} value={c.id}>{c.id}</option>)}
          </select>
        </div>
      </div>

      {/* Leyenda de estados */}
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem] text-roca">
        {(['ACTIVA', 'CONFIRMADA', 'PENDIENTE', 'COMPLETADA'] as Estado[]).map((e) => (
          <li key={e} className="flex items-center gap-1.5"><span className={`inline-block h-3 w-5 rounded ${ESTILO[e]}`} aria-hidden="true" />{NOMBRE_ESTADO[e]}</li>
        ))}
      </ul>

      <div className="overflow-x-auto rounded-2xl border border-linea bg-espuma">
        {/* Ancho mínimo fijo: en pantallas chicas se desplaza de lado; las barras no empujan la grilla */}
        <div className="min-w-[58rem]">
          {/* Cabecera de días */}
          <div className="sticky top-0 z-10 grid border-b border-linea bg-espuma" style={{ gridTemplateColumns: columnas }}>
            <div className="sticky left-0 z-10 bg-espuma px-3 py-2 text-[0.75rem] font-bold uppercase tracking-wide text-roca">Tabla</div>
            {dias.map((d) => (
              <div key={d} className={`px-1 py-2 text-center text-[0.75rem] ${d === hoy ? 'font-black text-copihue' : 'font-semibold text-roca'}`}>
                <span className="block capitalize">{fecha(d, { weekday: 'short' }).replace('.', '')}</span>
                <span className="block tabular-nums">{fecha(d, { day: 'numeric' })}</span>
              </div>
            ))}
          </div>
          {filas.map(({ u, rs }) => (
            <div key={u.clave} className="relative grid border-b border-linea last:border-0" style={{ gridTemplateColumns: columnas }}>
              <div className="sticky left-0 z-10 border-r border-linea bg-espuma px-3 py-2" style={{ gridColumn: 1, gridRow: 1 }}>
                <p className="truncate text-[0.8125rem] font-bold text-tinta">{u.tabla.nombre}</p>
                <p className="truncate text-[0.75rem] text-roca">{u.unidadNombre}</p>
              </div>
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
                    onClick={() => setElegida(r)}
                    title={`${r.nombre} · ${fecha(r.fechaInicio)}${r.fechaFin !== r.fechaInicio ? ` – ${fecha(r.fechaFin)}` : ''}`}
                    className={`relative z-0 mx-0.5 my-2 min-w-0 truncate rounded-lg px-2 text-left text-[0.75rem] font-bold transition-shadow hover:shadow-[0_0_0_2px_#0F2A30] ${ESTILO[r.estado] ?? ''} ${elegida?.codigo === r.codigo ? 'shadow-[0_0_0_2px_#0F2A30]' : ''}`}
                    style={{ gridColumn: `${a + 2} / ${b + 3}`, gridRow: 1 }}
                  >
                    {r.modo === 'medio' ? '½ · ' : ''}{r.nombre}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Detalle del arriendo elegido */}
      {elegida && (
        <div className="aviso-entra rounded-2xl border border-tinta bg-espuma p-4 md:p-5" aria-live="polite">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[0.8125rem] font-semibold text-roca">{elegida.codigo} {elegida.origen === 'web' && '· desde la web'}</p>
              <p className="font-display text-[1.25rem] font-extrabold">{elegida.nombre}</p>
              <p className="text-[0.875rem] text-roca">{elegida.pais} · {elegida.email}</p>
            </div>
            <button type="button" onClick={() => setElegida(null)} aria-label="Cerrar detalle" className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-arena"><X size={18} /></button>
          </div>
          <dl className="mt-4 grid gap-3 text-[0.875rem] sm:grid-cols-2 lg:grid-cols-4">
            <div><dt className="text-roca">Tabla</dt><dd className="font-semibold">{elegida.referenciaNombre} · {elegida.unidadNombre}</dd></div>
            <div><dt className="text-roca">Fechas</dt><dd className="font-semibold">{elegida.modo === 'medio' ? `Medio día, ${fecha(elegida.fechaInicio)}` : `${fecha(elegida.fechaInicio)} – ${fecha(elegida.fechaFin)} (${elegida.dias} días)`}</dd></div>
            <div><dt className="text-roca">Extras</dt><dd className="font-semibold">{[elegida.traje && `Lycra ${elegida.tallaTraje ?? ''}`, elegida.botines && 'Escarpines'].filter(Boolean).join(', ') || 'Ninguno'}</dd></div>
            <div><dt className="text-roca">Total</dt><dd className="font-semibold">{precio(elegida.total)}</dd></div>
          </dl>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <EtiquetaEstado estado={elegida.estado} />
            <a href={`tel:${elegida.telefono.replace(/[^+\d]/g, '')}`} className="inline-flex items-center gap-1 text-[0.875rem] font-semibold text-[#005f71] hover:underline"><Phone size={14} aria-hidden="true" /> {elegida.telefono}</a>
          </div>
        </div>
      )}
    </div>
  );
}
