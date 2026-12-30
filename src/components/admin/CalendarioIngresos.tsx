import { Fragment, useRef, useState } from 'react';
import { useIdioma } from '../../i18n/idioma';
import { diasEntre, sumarDias } from '../../lib/simulacion';
import { fecha } from '../../pages/admin/comun';
import { Leyenda, SERIE } from './Graficos';

export type IngresoDia = { arriendo: number; clases: number };

const lunesDe = (iso: string) => sumarDias(iso, -((new Date(`${iso}T12:00:00`).getDay() + 6) % 7));

/**
 * Ingresos por día en semanas de lunes a domingo. Cada día se llena desde abajo según lo que entró;
 * lo que falta de esta semana va más claro, con lo ya reservado. Se recorre con las flechas.
 */
export function CalendarioIngresos({ desde, hoy, ingresos }: { desde: string; hoy: string; ingresos: Map<string, IngresoDia> }) {
  const { t, precio: conSimbolo, idioma } = useIdioma();
  // Espacio fijo: el símbolo nunca queda en una línea y el monto en la otra
  const precio = (n: number) => conSimbolo(n).replace(/ /g, '\u00a0');
  const [elegido, setElegido] = useState(hoy);
  const caja = useRef<HTMLDivElement>(null);
  const inicio = lunesDe(desde);
  const fin = sumarDias(lunesDe(hoy), 6);
  const dias = Array.from({ length: diasEntre(inicio, fin) + 1 }, (_, i) => sumarDias(inicio, i));
  const semanas = Array.from({ length: dias.length / 7 }, (_, i) => dias.slice(i * 7, i * 7 + 7));
  const de = (f: string) => ingresos.get(f) ?? { arriendo: 0, clases: 0 };
  const suma = (f: string) => de(f).arriendo + de(f).clases;
  const max = Math.max(1, ...dias.filter((f) => f >= desde).map(suma));
  // Si el período cambió y el día elegido quedó afuera, se vuelve a hoy
  const dia = elegido >= desde && elegido <= fin ? elegido : hoy;
  const soloNumero = (n: number) => precio(n).replace(/[^\d.,]/g, '');
  const bajas = semanas.length > 6;

  const detalle = (f: string) =>
    t(f > hoy ? '{dia}: {total} ya reservados. Arriendo {arriendo}, clases {clases}.' : '{dia}: {total}. Arriendo {arriendo}, clases {clases}.')
      .replace('{dia}', fecha(f, { weekday: 'long', day: 'numeric', month: 'long' }))
      .replace('{total}', precio(suma(f)))
      .replace('{arriendo}', precio(de(f).arriendo))
      .replace('{clases}', precio(de(f).clases));

  function teclas(e: React.KeyboardEvent) {
    const salto = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!salto) return;
    e.preventDefault();
    const f = sumarDias(dia, salto);
    if (f < desde || f > fin) return;
    setElegido(f);
    caja.current?.querySelector<HTMLElement>(`[data-dia="${f}"]`)?.focus();
  }

  return (
    <div>
      <div
        ref={caja}
        role="group"
        aria-label={t('Ingresos por día, arriendo y clases')}
        onKeyDown={teclas}
        className="grid grid-cols-7 gap-[3px] md:grid-cols-[repeat(7,minmax(0,1fr))_7.5rem] md:gap-1.5"
      >
        {semanas[0].map((f) => (
          <span key={f} aria-hidden="true" className="px-0.5 text-[0.8125rem] font-semibold text-roca">{fecha(f, { weekday: 'short' }).replace('.', '')}</span>
        ))}
        <span aria-hidden="true" className="hidden text-right text-[0.8125rem] font-semibold text-roca md:block">{t('semana')}</span>
        {semanas.map((semana) => {
          const total = semana.filter((f) => f >= desde && f <= hoy).reduce((s, f) => s + suma(f), 0);
          const enCurso = semana[6] > hoy;
          return (
            <Fragment key={semana[0]}>
              {semana.map((f, i) => {
                if (f < desde) return <span key={f} aria-hidden="true" />;
                const conMes = f === desde || i === 0 || f.endsWith('-01');
                return (
                  <button
                    key={f}
                    type="button"
                    data-dia={f}
                    tabIndex={f === dia ? 0 : -1}
                    aria-pressed={f === dia}
                    aria-label={detalle(f)}
                    onClick={() => setElegido(f)}
                    className={`relative flex items-start justify-between overflow-hidden rounded bg-espuma p-1 text-left md:px-2 md:py-1.5 ${bajas ? 'h-14 lg:h-[4.75rem]' : 'h-16 lg:h-28'} ${f === dia ? 'z-10 outline outline-2 outline-tinta' : 'hover:outline hover:outline-1 hover:outline-roca'} focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-tinta`}
                  >
                    <span className={`text-[0.75rem] tabular-nums lg:text-[0.8125rem] ${f === hoy ? 'rounded-sm bg-tinta px-1 font-bold text-arena' : 'text-roca'}`}>
                      {/* En inglés el mes va antes del día (Dec 1), como en el resto del panel */}
                      {conMes && idioma === 'en' && <span className="hidden md:inline lg:hidden xl:inline">{fecha(f, { month: 'short' })} </span>}
                      {Number(f.slice(8))}
                      {conMes && idioma !== 'en' && <span className="hidden md:inline lg:hidden xl:inline"> {fecha(f, { month: 'short' }).replace('.', '')}</span>}
                    </span>
                    <span className="hidden text-[0.875rem] font-bold tabular-nums text-tinta lg:block xl:text-[0.9375rem]">{soloNumero(suma(f))}</span>
                    {/* Se llena hasta dos tercios de la celda: arriba queda el número */}
                    <span aria-hidden="true" className={`absolute inset-x-0 bottom-0 flex h-[62%] flex-col justify-end ${f > hoy ? 'opacity-35' : ''}`}>
                      <span className="block border-b border-espuma" style={{ height: `${(de(f).clases / max) * 100}%`, background: SERIE.clases }} />
                      <span className="block" style={{ height: `${(de(f).arriendo / max) * 100}%`, background: SERIE.arriendo }} />
                    </span>
                  </button>
                );
              })}
              <p className="col-span-7 mb-2 flex items-baseline justify-between px-0.5 text-[0.875rem] text-roca md:col-span-1 md:mb-0 md:px-0 md:flex-col md:items-end md:justify-center">
                <span className="md:hidden">{t(enCurso ? 'Semana del {fecha}, hasta hoy' : 'Semana del {fecha}').replace('{fecha}', fecha(semana[0] < desde ? desde : semana[0]))}</span>
                <span className="font-bold tabular-nums text-tinta md:text-[1rem]">{precio(total)}</span>
                {enCurso && <span className="hidden text-[0.8125rem] md:inline">{t('hasta hoy')}</span>}
              </p>
            </Fragment>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <p className="text-[0.9375rem] text-tinta first-letter:uppercase" aria-live="polite">{detalle(dia)}</p>
        <Leyenda
          items={[
            { nombre: t('Arriendo de tablas'), color: SERIE.arriendo },
            { nombre: t('Clases'), color: SERIE.clases },
            ...(fin > hoy ? [{ nombre: t('Más claro: ya reservado'), color: '#A9D2D9' }] : []),
          ]}
        />
      </div>
    </div>
  );
}
