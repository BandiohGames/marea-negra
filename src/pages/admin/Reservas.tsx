import { useMemo, useState } from 'react';
import { useIdioma } from '../../i18n/idioma';
import { actualizarEstado, type Estado } from '../../lib/reservas';
import { cambiarEstadoPanel, type ReservaPanel } from '../../lib/simulacion';
import { campo } from '../../components/ui';
import { ESTADOS, EtiquetaEstado, fecha, Filtro, NOMBRE_ESTADO } from './comun';

const POR_PAGINA = 40;

// Todas las reservas: buscar, filtrar y cambiar su estado.
export default function Reservas({ reservas, onCambio }: { reservas: ReservaPanel[]; onCambio: () => void }) {
  const { precio } = useIdioma();
  const [q, setQ] = useState('');
  const [tipo, setTipo] = useState<'todas' | 'arriendo' | 'clase'>('todas');
  const [estado, setEstado] = useState<'todos' | Estado>('todos');
  const [cuantas, setCuantas] = useState(POR_PAGINA);

  const lista = useMemo(() => {
    const t = q.trim().toLowerCase();
    return reservas.filter((r) => {
      if (tipo !== 'todas' && r.tipo !== tipo) return false;
      if (estado !== 'todos' && r.estado !== estado) return false;
      return !t || `${r.codigo} ${r.nombre} ${r.email} ${r.telefono} ${r.referenciaNombre} ${r.unidadNombre ?? ''}`.toLowerCase().includes(t);
    });
  }, [reservas, q, tipo, estado]);

  function cambiar(r: ReservaPanel, e: Estado) {
    if (r.origen === 'web') actualizarEstado(r.codigo, e);
    else cambiarEstadoPanel(r.codigo, e);
    onCambio();
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto_14rem] md:items-end">
        <div>
          <label htmlFor="busq" className="text-[0.8125rem] font-semibold text-roca">Buscar</label>
          <input id="busq" type="search" className={campo} value={q} onChange={(e) => { setQ(e.target.value); setCuantas(POR_PAGINA); }} placeholder="Código, nombre, correo, teléfono o tabla" />
        </div>
        <Filtro etiqueta="Tipo" valor={tipo} onCambio={(v) => { setTipo(v); setCuantas(POR_PAGINA); }} opciones={[['todas', 'Todas'], ['arriendo', 'Arriendos'], ['clase', 'Clases']] as const} />
        <div>
          <label htmlFor="est" className="text-[0.8125rem] font-semibold text-roca">Estado</label>
          <select id="est" className={campo} value={estado} onChange={(e) => { setEstado(e.target.value as typeof estado); setCuantas(POR_PAGINA); }}>
            <option value="todos">Todos</option>
            {ESTADOS.map((e) => <option key={e} value={e}>{NOMBRE_ESTADO[e]}</option>)}
          </select>
        </div>
      </div>
      <p className="text-[0.875rem] text-roca">{lista.length} reservas</p>

      <div className="relative overflow-x-auto rounded-2xl border border-linea bg-espuma">
        <table className="w-full min-w-[56rem] text-left text-[0.875rem]">
          <thead className="border-b border-linea text-[0.75rem] uppercase tracking-wide text-roca">
            <tr>
              <th className="px-3 py-2.5 font-bold">Cliente</th>
              <th className="px-3 py-2.5 font-bold">Qué</th>
              <th className="px-3 py-2.5 font-bold">Cuándo</th>
              <th className="px-3 py-2.5 text-right font-bold">Total</th>
              <th className="px-3 py-2.5 font-bold">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-linea">
            {lista.slice(0, cuantas).map((r) => (
              <tr key={r.codigo} className="align-top hover:bg-arena/50">
                <td className="px-3 py-2.5">
                  <p className="font-semibold text-tinta">{r.nombre}</p>
                  <p className="text-[0.8125rem] text-roca">{r.telefono} · {r.pais}</p>
                  <p className="text-[0.75rem] text-roca">{r.codigo}{r.origen === 'web' && <span className="ml-1.5 rounded-full bg-sol/40 px-1.5 font-bold text-tinta">desde la web</span>}</p>
                </td>
                <td className="px-3 py-2.5">
                  <p className="font-semibold text-tinta">{r.referenciaNombre}</p>
                  <p className="text-[0.8125rem] text-roca">
                    {r.tipo === 'arriendo'
                      ? `${r.unidadNombre ?? ''}${r.traje ? ' · lycra' : ''}${r.botines ? ' · escarpines' : ''}`
                      : `${r.participantes ?? 1} persona(s) · ${r.nivel ?? ''}`}
                  </p>
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-tinta">
                  {r.tipo === 'clase'
                    ? `${fecha(r.fechaInicio)} · ${r.horario}`
                    : r.modo === 'medio' ? `${fecha(r.fechaInicio)} · ½ día` : `${fecha(r.fechaInicio)} – ${fecha(r.fechaFin)}`}
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums">{precio(r.total)}</td>
                <td className="px-3 py-2.5">
                  <div className="flex flex-col items-start gap-1.5">
                    <EtiquetaEstado estado={r.estado} />
                    <select
                      aria-label={`Cambiar estado de ${r.codigo}`}
                      value={r.estado}
                      onChange={(e) => cambiar(r, e.target.value as Estado)}
                      className="min-h-9 rounded-lg border border-linea bg-espuma pl-2 pr-8 text-[0.8125rem]"
                    >
                      {ESTADOS.map((e) => <option key={e} value={e}>{NOMBRE_ESTADO[e]}</option>)}
                    </select>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {cuantas < lista.length && (
        <button type="button" onClick={() => setCuantas(cuantas + POR_PAGINA)} className="min-h-11 rounded-full border border-tinta px-5 text-[0.875rem] font-bold hover:bg-tinta hover:text-arena">
          Ver más ({lista.length - cuantas} restantes)
        </button>
      )}
    </div>
  );
}
