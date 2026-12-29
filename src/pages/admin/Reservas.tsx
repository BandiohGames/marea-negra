import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useIdioma } from '../../i18n/idioma';
import type { Estado } from '../../lib/reservas';
import { textoError } from '../../lib/api';
import { cambiarEstado } from '../../lib/mostrador';
import { unidadesPanel, type ReservaPanel } from '../../lib/simulacion';

// Código de inventario de cada tabla física (SB-244-A…), para mostrarlo y buscarlo
const CODIGO = new Map(unidadesPanel().map((u) => [u.clave, u.codigo]));
const codigoDe = (r: ReservaPanel) => (r.tipo === 'arriendo' ? CODIGO.get(`${r.referencia}:${r.unidad}`) ?? '' : '');
import { campo } from '../../components/ui';
import { ESTADOS, EtiquetaEstado, fecha, Filtro, GuiaEstados, NOMBRE_ESTADO } from './comun';

const POR_PAGINA = 40;

// Todas las reservas: buscar, filtrar y cambiar su estado.
export default function Reservas({ reservas, onCambio }: { reservas: ReservaPanel[]; onCambio: () => Promise<void> }) {
  const { t, precio } = useIdioma();
  const [q, setQ] = useState('');
  const [tipo, setTipo] = useState<'todas' | 'arriendo' | 'clase'>('todas');
  // El aviso del resumen llega con ?estado=PENDIENTE
  const [params] = useSearchParams();
  const [estado, setEstado] = useState<'todos' | Estado>(() => ESTADOS.find((e) => e === params.get('estado')) ?? 'todos');
  const [cuantas, setCuantas] = useState(POR_PAGINA);
  const [guardando, setGuardando] = useState('');
  const [error, setError] = useState('');

  const lista = useMemo(() => {
    const t = q.trim().toLowerCase();
    return reservas.filter((r) => {
      if (tipo !== 'todas' && r.tipo !== tipo) return false;
      if (estado !== 'todos' && r.estado !== estado) return false;
      return !t || `${r.codigo} ${codigoDe(r)} ${r.nombre} ${r.email} ${r.telefono} ${r.referenciaNombre} ${r.unidadNombre ?? ''}`.toLowerCase().includes(t);
    });
  }, [reservas, q, tipo, estado]);

  async function cambiar(r: ReservaPanel, e: Estado) {
    setGuardando(r.codigo);
    setError('');
    try {
      await cambiarEstado(r.codigo, e);
    } catch (fallo) {
      setError(textoError(fallo));
    }
    await onCambio();
    setGuardando('');
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto_14rem] md:items-end">
        <div>
          <label htmlFor="busq" className="block text-[0.8125rem] font-semibold text-roca">{t('Buscar')}</label>
          <input id="busq" type="search" className={campo} value={q} onChange={(e) => { setQ(e.target.value); setCuantas(POR_PAGINA); }} placeholder={t('Código, nombre, correo o teléfono')} />
        </div>
        <Filtro etiqueta={t('Tipo')} valor={tipo} onCambio={(v) => { setTipo(v); setCuantas(POR_PAGINA); }} opciones={[['todas', 'Todas'], ['arriendo', 'Arriendos'], ['clase', 'Clases']] as const} />
        <div>
          <label htmlFor="est" className="block text-[0.8125rem] font-semibold text-roca">{t('Estado')}</label>
          <select id="est" className={campo} value={estado} onChange={(e) => { setEstado(e.target.value as typeof estado); setCuantas(POR_PAGINA); }}>
            <option value="todos">{t('Todos')}</option>
            {ESTADOS.map((e) => <option key={e} value={e}>{t(NOMBRE_ESTADO[e])}</option>)}
          </select>
        </div>
      </div>
      {/* En celular la explicación va al final: primero la lista */}
      <div className="order-last md:order-none"><GuiaEstados /></div>
      {error && <p className="font-semibold text-peligro" role="alert">{t(error)}</p>}
      <p className="text-[0.875rem] text-roca">{t('{n} reservas').replace('{n}', String(lista.length))}</p>

      <div className="relative overflow-x-auto rounded-md border border-linea bg-espuma">
        <table className="block w-full text-left md:table md:min-w-[56rem] text-[0.875rem]">
          <thead className="hidden border-b md:table-header-group border-linea text-[0.8125rem] text-roca">
            <tr>
              <th className="px-3 py-2.5 font-bold">{t('Cliente')}</th>
              <th className="px-3 py-2.5 font-bold">{t('Qué')}</th>
              <th className="px-3 py-2.5 font-bold">{t('Cuándo')}</th>
              <th className="px-3 py-2.5 text-right font-bold">{t('Total')}</th>
              <th className="px-3 py-2.5 font-bold">{t('Estado')}</th>
            </tr>
          </thead>
          <tbody className="block divide-y md:table-row-group divide-linea">
            {lista.slice(0, cuantas).map((r) => (
              <tr key={r.codigo} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-2.5 px-3 py-4 align-top hover:bg-arena/50 md:table-row">
                <td className="order-1 min-w-0 md:px-3 md:py-2.5">
                  <p className="font-semibold text-tinta">{r.nombre}</p>
                  <p className="text-[0.8125rem] text-roca">{r.telefono} · {t(r.pais)}</p>
                  <p className="text-[0.75rem] text-roca">{r.codigo}{r.origen !== 'simulada' && <span className="ml-1.5 font-bold text-tinta">{r.origen === 'web' ? t('desde la web') : t('en el local')}</span>}</p>
                </td>
                <td className="order-3 min-w-0 md:px-3 md:py-2.5">
                  <p className="font-semibold text-tinta">{r.referenciaNombre}</p>
                  <p className="text-[0.8125rem] text-roca">
                    {r.tipo === 'arriendo'
                      ? `${codigoDe(r)} · ${t(r.unidadNombre ?? '')}${r.traje ? ` · ${t('lycra')}` : ''}${r.botines ? ` · ${t('escarpines')}` : ''}`
                      : `${t((r.participantes ?? 1) === 1 ? '1 persona' : '{n} personas').replace('{n}', String(r.participantes ?? 1))} · ${t(r.nivel ?? '')}`}
                  </p>
                </td>
                <td className="order-4 whitespace-nowrap text-right text-tinta md:px-3 md:py-2.5 md:text-left">
                  {r.tipo === 'clase'
                    ? `${fecha(r.fechaInicio)} · ${r.horario}`
                    : r.modo === 'medio' ? `${fecha(r.fechaInicio)} · ${t('½ día')}` : `${fecha(r.fechaInicio)} – ${fecha(r.fechaFin)}`}
                </td>
                <td className="order-2 whitespace-nowrap text-right font-semibold tabular-nums md:px-3 md:py-2.5">{precio(r.total)}</td>
                <td className="order-5 col-span-2 md:px-3 md:py-2.5">
                  <div className="flex items-center justify-between gap-3 md:flex-col md:items-start md:gap-1.5">
                    <EtiquetaEstado estado={r.estado} />
                    <select
                      aria-label={t('Cambiar estado de {codigo}').replace('{codigo}', r.codigo)}
                      value={r.estado}
                      disabled={!!guardando}
                      onChange={(e) => cambiar(r, e.target.value as Estado)}
                      className="min-h-11 rounded-md md:min-h-9 border border-linea bg-espuma pl-2 pr-8 text-[0.8125rem]"
                    >
                      {ESTADOS.map((e) => <option key={e} value={e}>{t(NOMBRE_ESTADO[e])}</option>)}
                    </select>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {cuantas < lista.length && (
        <button type="button" onClick={() => setCuantas(cuantas + POR_PAGINA)} className="min-h-11 rounded-md border border-tinta px-5 text-[0.875rem] font-bold hover:bg-tinta hover:text-arena">
          {t('Ver más ({n} restantes)').replace('{n}', String(lista.length - cuantas))}
        </button>
      )}
    </div>
  );
}
