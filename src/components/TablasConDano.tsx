import { useState } from 'react';
import { useIdioma } from '../i18n/idioma';
import { textoError } from '../lib/api';
import { marcarReparada } from '../lib/mostrador';
import type { ReservaPanel, UnidadPanel } from '../lib/simulacion';

/** Tablas que volvieron con daños, con el botón para darlas por reparadas. Lo usan el mostrador y el panel. */
export function TablasConDano({ unidades, reservas, hoy, onCambio, className = '' }: { unidades: UnidadPanel[]; reservas: ReservaPanel[]; hoy: string; onCambio: () => Promise<void>; className?: string }) {
  const { t, locale } = useIdioma();
  const [guardando, setGuardando] = useState('');
  const [error, setError] = useState('');
  // Primero las que están bloqueadas
  const lista = unidades.filter((u) => u.dano).sort((a, b) => Number(b.dano === 'reparar') - Number(a.dano === 'reparar'));
  if (!lista.length) return null;

  async function reparar(u: UnidadPanel) {
    setGuardando(u.codigo);
    setError('');
    try {
      await marcarReparada(u.codigo);
      await onCambio();
    } catch (e) {
      setError(textoError(e));
    }
    setGuardando('');
  }

  return (
    <section className={className}>
      <h2 className="font-display text-[1.1875rem] font-extrabold">{t('Tablas con daños')} <span className="text-roca">({lista.length})</span></h2>
      <ul className="mt-3 divide-y divide-linea border-y border-linea">
        {lista.map((u) => {
          const proximas = reservas
            .filter((r) => r.tipo === 'arriendo' && `${r.referencia}:${r.unidad}` === u.clave && (r.estado === 'PENDIENTE' || r.estado === 'CONFIRMADA') && r.fechaFin >= hoy)
            .sort((a, b) => a.fechaInicio.localeCompare(b.fechaInicio));
          return (
            <li key={u.clave} className="grid items-center gap-x-6 gap-y-3 py-3 sm:grid-cols-[minmax(0,1fr)_15rem]">
              <div className="min-w-0">
                <p className="font-bold"><span className="mr-2 whitespace-nowrap font-mono">{u.codigo}</span>{u.tabla.nombre}, {t(u.unidadNombre)}</p>
                <p className={`text-[0.875rem] font-semibold ${u.dano === 'reparar' ? 'text-peligro' : 'text-aviso'}`}>
                  {t(u.dano === 'reparar' ? 'En reparación: no se puede arrendar.' : 'Golpe leve: se puede arrendar.')}
                </p>
                {u.dano === 'reparar' && proximas[0] && (
                  <p className="text-[0.875rem] text-roca">
                    {t('Reservas en espera: {n}. La primera es para el {fecha}.')
                      .replace('{n}', String(proximas.length))
                      .replace('{fecha}', new Date(`${proximas[0].fechaInicio}T12:00:00`).toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' }))}
                  </p>
                )}
              </div>
              <button type="button" disabled={!!guardando} onClick={() => reparar(u)} aria-label={`${t('Marcar como reparada')}: ${u.codigo}`} className="min-h-12 w-full rounded-md border-2 border-tinta bg-white px-4 font-bold hover:bg-tinta hover:text-arena disabled:cursor-wait disabled:opacity-40">
                {t('Marcar como reparada')}
              </button>
            </li>
          );
        })}
      </ul>
      {error && <p className="mt-3 font-semibold text-peligro" role="alert">{t(error)}</p>}
    </section>
  );
}
