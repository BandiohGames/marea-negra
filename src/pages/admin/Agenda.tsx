import { useState } from 'react';
import { ChevronLeft, ChevronRight, Phone } from 'lucide-react';
import { HORARIOS, PROGRAMAS } from '../../data';
import { useIdioma } from '../../i18n/idioma';
import { sumarDias, type ReservaPanel } from '../../lib/simulacion';
import { Cupo } from '../../components/admin/Graficos';
import { diaSemana, EtiquetaEstado, fecha, Tarjeta } from './comun';

// Agenda de clases: qué clase hay en cada bloque, quién la da y quiénes vienen.
export default function Agenda({ hoy, reservas }: { hoy: string; reservas: ReservaPanel[] }) {
  const { t, precio } = useIdioma();
  const [dia, setDia] = useState(hoy);
  const clases = reservas.filter((r) => r.tipo === 'clase' && r.estado !== 'CANCELADA');
  const delDia = (f: string, h: string) => clases.filter((r) => r.fechaInicio === f && r.horario === h);
  const alumnos = (rs: ReservaPanel[]) => rs.reduce((s, r) => s + (r.participantes ?? 1), 0);

  // Semana alrededor del día elegido, para saltar rápido y ver qué bloques se llenan
  const semana = Array.from({ length: 7 }, (_, i) => sumarDias(dia, i - 3));
  const totalDia = HORARIOS.reduce((s, h) => s + alumnos(delDia(dia, h)), 0);
  const ingresosDia = HORARIOS.reduce((s, h) => s + delDia(dia, h).reduce((t, r) => t + r.total, 0), 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex w-full items-center gap-2 md:w-auto">
          <button type="button" onClick={() => setDia(sumarDias(dia, -1))} aria-label={t('Día anterior')} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-linea bg-espuma hover:border-tinta"><ChevronLeft size={18} /></button>
          <h2 className="min-w-0 flex-1 text-center font-display text-[1.125rem] font-extrabold first-letter:uppercase md:w-[23rem] md:flex-none md:text-[1.25rem]">
            <span className="block first-letter:uppercase md:hidden">{fecha(dia, { weekday: 'long', day: 'numeric', month: 'short' })}</span>
            <span className="hidden first-letter:uppercase md:block">{fecha(dia, { weekday: 'long', day: 'numeric', month: 'long' })}</span>
          </h2>
          <button type="button" onClick={() => setDia(sumarDias(dia, 1))} aria-label={t('Día siguiente')} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-linea bg-espuma hover:border-tinta"><ChevronRight size={18} /></button>
        </div>
        <div className="flex min-h-11 w-full items-center justify-between gap-4 md:w-auto">
          <p className="text-[0.9375rem] text-roca"><span className="font-bold text-tinta">{totalDia}</span>{' '}{t('alumnos ·')}{' '}<span className="font-bold text-tinta">{precio(ingresosDia)}</span></p>
          {dia !== hoy && <button type="button" onClick={() => setDia(hoy)} className="min-h-11 px-2 text-[0.875rem] font-bold underline underline-offset-4 md:order-first">{t('Volver a hoy')}</button>}
        </div>
      </div>

      {/* Semana: cupos de cada bloque, día por día. En celular caben los siete días, solo con las barras */}
      <div className="grid grid-cols-7 gap-1 md:gap-2">
        {semana.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setDia(f)}
            aria-pressed={f === dia}
            aria-label={`${fecha(f, { weekday: 'long', day: 'numeric', month: 'long' })}: ${HORARIOS.reduce((s, h) => s + alumnos(delDia(f, h)), 0)} ${t('alumnos')}`}
            className={`min-w-0 rounded-md border px-1 py-2 text-center transition-colors md:p-2 md:text-left ${f === dia ? 'border-tinta bg-espuma outline outline-1 outline-tinta' : 'border-linea bg-espuma/60 hover:border-roca'}`}
          >
            <p className={`text-[0.75rem] font-bold first-letter:uppercase ${f === hoy ? 'text-copihue-oscuro' : 'text-roca'}`}>
              <span className="block first-letter:uppercase md:hidden">{f === hoy ? t('Hoy') : fecha(f, { weekday: 'short' }).replace('.', '')}<span className="block text-[1rem] tabular-nums text-tinta">{Number(f.slice(8))}</span></span>
              <span className="hidden md:inline-block md:first-letter:uppercase">{f === hoy ? t('Hoy') : diaSemana(f)}</span>
            </p>
            <div className="mt-1.5 space-y-1">
              {HORARIOS.map((h) => {
                const rs = delDia(f, h);
                const prog = PROGRAMAS.find((p) => p.slug === rs[0]?.referencia);
                const k = alumnos(rs);
                const max = prog?.maxAlumnos ?? 4;
                return (
                  <div key={h} className="flex items-center gap-1.5 text-[0.75rem] tabular-nums text-roca">
                    <span className="hidden w-9 md:block">{h}</span>
                    <span className="h-1.5 min-w-0 flex-1 rounded bg-arena-profunda"><span className="block h-full rounded bg-[#00869F]" style={{ width: `${(k / max) * 100}%` }} /></span>
                    <span className="hidden w-6 text-right lg:block">{k}/{max}</span>
                  </div>
                );
              })}
            </div>
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {HORARIOS.map((h) => {
          const rs = delDia(dia, h);
          const prog = PROGRAMAS.find((p) => p.slug === rs[0]?.referencia);
          return (
            <Tarjeta key={h} className="flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-[1.5rem] font-extrabold tabular-nums leading-none">{h}</p>
                  <p className="mt-1 font-bold text-tinta">{prog ? t(prog.nombre) : t('Bloque libre')}</p>
                </div>
                {prog && <Cupo usados={alumnos(rs)} max={prog.maxAlumnos} />}
              </div>
              {rs[0]?.instructor && <p className="text-[0.8125rem] text-roca">{t('Con {nombre}').replace('{nombre}', rs[0].instructor)} · {prog?.duracionMin} min</p>}
              <ul className="mt-4 flex-1 divide-y divide-linea border-t border-linea">
                {rs.map((r) => (
                  <li key={r.codigo} className="py-2.5 text-[0.875rem]">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-tinta">
                        {r.nombre}
                        {(r.participantes ?? 1) > 1 && <span className="ml-1 font-normal text-roca">+{(r.participantes ?? 1) - 1}</span>}
                      </p>
                      <EtiquetaEstado estado={r.estado} />
                    </div>
                    <p className="mt-0.5 text-[0.8125rem] text-roca">
                      {t(r.nivel ?? '')} · {t(r.pais)}{r.necesitaEquipo ? ` · ${t('necesita tabla y lycra')}` : ''}{r.origen === 'web' ? ` · ${t('desde la web')}` : ''}
                    </p>
                    <a href={`tel:${r.telefono.replace(/[^+\d]/g, '')}`} className="mt-0.5 inline-flex min-h-11 items-center gap-1 text-[0.875rem] md:min-h-0 md:text-[0.8125rem] font-semibold text-[#005f71] hover:underline">
                      <Phone size={13} aria-hidden="true" /> {r.telefono}
                    </a>
                  </li>
                ))}
                {rs.length === 0 && <li className="py-6 text-center text-[0.875rem] text-roca">{t('Nadie inscrito todavía.')}</li>}
              </ul>
            </Tarjeta>
          );
        })}
      </div>
    </div>
  );
}
