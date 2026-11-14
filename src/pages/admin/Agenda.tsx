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
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setDia(sumarDias(dia, -1))} aria-label={t('Día anterior')} className="flex h-10 w-10 items-center justify-center rounded-full border border-linea bg-espuma hover:border-tinta"><ChevronLeft size={18} /></button>
          <h2 className="min-w-56 text-center font-display text-[1.25rem] font-extrabold first-letter:uppercase">{fecha(dia, { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
          <button type="button" onClick={() => setDia(sumarDias(dia, 1))} aria-label={t('Día siguiente')} className="flex h-10 w-10 items-center justify-center rounded-full border border-linea bg-espuma hover:border-tinta"><ChevronRight size={18} /></button>
          {dia !== hoy && <button type="button" onClick={() => setDia(hoy)} className="ml-1 min-h-10 rounded-full px-3 text-[0.875rem] font-bold underline underline-offset-4">{t('Hoy')}</button>}
        </div>
        <p className="text-[0.9375rem] text-roca"><span className="font-bold text-tinta">{totalDia}</span>{' '}{t('alumnos ·')}{' '}<span className="font-bold text-tinta">{precio(ingresosDia)}</span></p>
      </div>

      {/* Semana: cupos de cada bloque, día por día */}
      <div className="-mx-1 overflow-x-auto px-1 pb-1">
        <div className="grid min-w-[42rem] grid-cols-7 gap-2">
          {semana.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setDia(f)}
              aria-pressed={f === dia}
              className={`rounded-xl border p-2 text-left transition-colors ${f === dia ? 'border-tinta bg-espuma' : 'border-linea bg-espuma/60 hover:border-roca'}`}
            >
              <p className={`text-[0.75rem] font-bold first-letter:uppercase ${f === hoy ? 'text-copihue' : 'text-roca'}`}>{f === hoy ? t('Hoy') : diaSemana(f)}</p>
              <div className="mt-1.5 space-y-1">
                {HORARIOS.map((h) => {
                  const rs = delDia(f, h);
                  const prog = PROGRAMAS.find((p) => p.slug === rs[0]?.referencia);
                  const k = alumnos(rs);
                  const max = prog?.maxAlumnos ?? 4;
                  return (
                    <div key={h} className="flex items-center gap-1.5 text-[0.6875rem] tabular-nums text-roca">
                      <span className="w-8">{h}</span>
                      <span className="h-1.5 flex-1 rounded-full bg-arena"><span className="block h-full rounded-full bg-[#00869F]" style={{ width: `${(k / max) * 100}%` }} /></span>
                      <span className="w-6 text-right">{k}/{max}</span>
                    </div>
                  );
                })}
              </div>
            </button>
          ))}
        </div>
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
                  {rs[0]?.instructor && <p className="text-[0.8125rem] text-roca">{t('Con {nombre}').replace('{nombre}', t(rs[0].instructor))} · {prog?.duracionMin} min</p>}
                </div>
                {prog && <Cupo usados={alumnos(rs)} max={prog.maxAlumnos} />}
              </div>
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
                    <a href={`tel:${r.telefono.replace(/[^+\d]/g, '')}`} className="mt-0.5 inline-flex items-center gap-1 text-[0.8125rem] font-semibold text-[#005f71] hover:underline">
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
