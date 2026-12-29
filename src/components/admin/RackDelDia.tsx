import type { ReservaPanel, UnidadPanel } from '../../lib/simulacion';
import { useIdioma } from '../../i18n/idioma';
import { fecha } from '../../pages/admin/comun';
import { contorno } from '../Silueta';

// Todas las tablas del local, paradas en el rack y a la misma escala: la que está en casa va llena,
// la que vuelve hoy en amarillo y la que sigue afuera deja solo su contorno.
const ANCHO_CM = 70;

/** Reparte los modelos en dos mitades con (casi) la misma cantidad de tablas: en pantallas chicas son dos filas. */
function enMitades<T extends unknown[]>(modelos: T[]): [T[], T[]] {
  const total = modelos.reduce((s, m) => s + m.length, 0);
  let suma = 0;
  const corte = modelos.findIndex((m) => (suma += m.length) >= total / 2) + 1;
  return [modelos.slice(0, corte), modelos.slice(corte)];
}

const MUESTRA = 'h-3 w-3 shrink-0 rounded-sm';

export function RackDelDia({ unidades, afuera, hoy }: { unidades: UnidadPanel[]; afuera: Map<string, ReservaPanel>; hoy: string }) {
  const { t } = useIdioma();
  const porModelo = new Map<string, UnidadPanel[]>();
  for (const u of [...unidades].sort((a, b) => a.tabla.largoCm - b.tabla.largoCm)) {
    porModelo.set(u.tabla.slug, [...(porModelo.get(u.tabla.slug) ?? []), u]);
  }
  const mitades = enMitades([...porModelo.values()]);

  return (
    <div>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[0.875rem] text-roca">
        <li className="flex items-center gap-1.5"><span aria-hidden="true" className={`${MUESTRA} bg-cochayuyo`} />{t('En el local')}</li>
        <li className="flex items-center gap-1.5"><span aria-hidden="true" className={`${MUESTRA} bg-sol`} />{t('Vuelve hoy')}</li>
        <li className="flex items-center gap-1.5"><span aria-hidden="true" className={`${MUESTRA} border border-dashed border-roca`} />{t('Sigue afuera')}</li>
        {unidades.some((u) => u.dano === 'reparar') && <li className="flex items-center gap-1.5"><span aria-hidden="true" className={`${MUESTRA} bg-copihue`} />{t('En reparación')}</li>}
      </ul>
      <div className="mt-5 space-y-5 lg:flex lg:items-end lg:space-y-0" aria-hidden="true">
        {mitades.map((modelos, k) => {
          const alto = Math.max(0, ...modelos.map((m) => m[0].tabla.largoCm)) + 3;
          return (
            <div key={k} className="flex items-end" style={{ flex: `${modelos.reduce((s, m) => s + m.length, 0)} 1 0%` }}>
              {modelos.map((m) => (
                <div key={m[0].tabla.slug} className="min-w-0" style={{ flex: `${m.length} 1 0%` }}>
                  <div className="flex items-end border-b-[3px] border-duna">
                    {m.map((u) => {
                      const r = afuera.get(u.clave);
                      const estilo = !r ? (u.dano === 'reparar' ? 'fill-copihue' : 'fill-cochayuyo') : r.fechaFin <= hoy ? 'fill-sol' : 'fill-none stroke-roca';
                      return (
                        <svg key={u.clave} viewBox={`0 0 ${ANCHO_CM} ${alto}`} className="block h-auto min-w-0 flex-1">
                          <title>{r ? `${u.codigo}: ${r.nombre}, ${t('hasta el {fecha}').replace('{fecha}', fecha(r.fechaFin))}` : `${u.codigo}: ${t(u.dano === 'reparar' ? 'En reparación' : 'En el local')}`}</title>
                          <path
                            d={contorno(u.tabla, true)}
                            transform={`translate(${(ANCHO_CM - u.tabla.anchoCm) / 2} ${alto - u.tabla.largoCm - 1})`}
                            className={estilo}
                            strokeWidth={1.3}
                            strokeDasharray="4 3"
                            vectorEffect="non-scaling-stroke"
                            pointerEvents="all"
                          />
                        </svg>
                      );
                    })}
                  </div>
                  <p className="mx-1 mt-1.5 border-t border-linea pt-1 text-center text-[0.75rem] font-semibold tabular-nums text-roca lg:text-[0.8125rem]">{m[0].tabla.largoCm}</p>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
