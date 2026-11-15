import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { INSTRUCTORES, PROGRAMAS, HORARIOS } from '../data';
import { btnPrimario, Migaja } from '../components/ui';
import { LetreroMadera } from '../components/Encabezados';
import { useIdioma } from '../i18n/idioma';
import { BandaFoto } from '../components/Fondos';
import { datosPanel } from '../lib/simulacion';

const BLOQUES = ['Marea baja, agua más calma', 'Mediodía, buena luz', 'Sesión de tarde'];

/** Próxima clase con cupo, desde la agenda (la misma que ve el dueño en su panel; aquí simulada). */
function useProximaConCupo() {
  return useMemo(() => {
    const { hoy, reservas } = datosPanel();
    const ahora = new Date();
    const hhmm = `${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;
    for (let d = 0; d < 7; d++) {
      const f = new Date(`${hoy}T12:00:00`);
      f.setDate(f.getDate() + d);
      const fecha = `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
      for (const h of HORARIOS) {
        if (d === 0 && h <= hhmm) continue;
        const delBloque = reservas.filter((r) => r.tipo === 'clase' && r.fechaInicio === fecha && r.horario === h && r.estado !== 'CANCELADA');
        const slug = delBloque[0]?.referencia;
        const prog = PROGRAMAS.find((p) => p.slug === slug);
        if (!prog) continue;
        const ocupados = delBloque.reduce((s, r) => s + (r.participantes ?? 1), 0);
        const libres = prog.maxAlumnos - ocupados;
        if (libres > 0) return { fecha, dia: d, hora: h, prog, libres };
      }
    }
    return null;
  }, []);
}

export default function EscuelaPage() {
  const { t, precio, locale } = useIdioma();
  const [params] = useSearchParams();
  const nivelParam = params.get('nivel');
  const programas = nivelParam ? PROGRAMAS.filter((p) => p.nivel === nivelParam || p.nivel === 'Todos') : PROGRAMAS;
  const proxima = useProximaConCupo();
  const cuando = proxima
    ? proxima.dia === 0
      ? t('Hoy')
      : proxima.dia === 1
        ? t('Mañana')
        : new Date(`${proxima.fecha}T12:00:00`).toLocaleDateString(locale, { weekday: 'long', day: 'numeric' })
    : '';

  return (
    <>
      {/* Encabezado con foto: el título se monta sobre la parte desvanecida */}
      <BandaFoto nombre="escuela" />
      <div className="relative mx-auto -mt-24 max-w-6xl px-4 pb-10 sm:-mt-28 md:-mt-36 md:pb-16">
        <Migaja items={[{ to: '/', label: 'Inicio' }, { label: 'Escuela de surf' }]} />
        <h1 className="mt-2"><LetreroMadera>{t('Aprende a leer el mar')}</LetreroMadera></h1>
        <p className="mt-4 max-w-2xl text-[1.0625rem] text-roca">
          {t('Las clases son de hasta 4 alumnos y el instructor entra al agua contigo. Incluyen lycra, tabla y seguro. Antes de empezar miramos la corriente y la rompiente, y vemos en qué nivel estás.')}
        </p>

        {/* El camino: cada parada es un programa con lo que se trabaja en él (antes eran cuatro
            tarjetas iguales y, más abajo, otra lista que repetía los mismos nombres) */}
        <ol className="relative ml-5 mt-12 border-l-2 border-dashed border-cochayuyo/40 pl-8 md:pl-12">
          {programas.map((p, i) => (
            <li key={p.slug} className="relative pb-12 last:pb-0">
              <span className="absolute -left-[3.3rem] top-0 flex h-10 w-10 items-center justify-center rounded-full bg-cochayuyo font-display text-[1.0625rem] font-black text-sol ring-4 ring-arena md:-left-[4.3rem]" aria-hidden="true">
                {PROGRAMAS.indexOf(p) + 1}
              </span>
              <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_auto] lg:items-start lg:gap-10">
                <div>
                  <p className="ancho-condensado text-[0.9375rem] font-bold uppercase tracking-[0.12em] text-cochayuyo">{t(p.nivel)}</p>
                  <h2 className="mt-1 font-display text-[1.625rem] font-extrabold leading-tight">{t(p.nombre).replace(/(\d)-(\w)-(\d)/g, '$1‑$2‑$3')}</h2>
                  <p className="mt-1 text-[0.9375rem] text-roca">
                    {p.duracionMin} min, {t(p.modalidad).toLowerCase()}, {t('máx.')} {p.maxAlumnos} {p.maxAlumnos === 1 ? t('alumno') : t('alumnos')}
                  </p>
                  <p className="mt-3 text-roca">{t(p.resumen)}</p>
                </div>
                <div>
                  <p className="text-[0.875rem] font-bold">{t('Qué se trabaja')}</p>
                  <ul className="mt-2 space-y-1.5 text-[0.9375rem]">
                    {p.temario.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span aria-hidden="true" className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full bg-sol" />
                        {t(item)}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex items-center gap-4 lg:flex-col lg:items-end">
                  <p className="whitespace-nowrap text-[1.25rem] font-bold">
                    {precio(p.precioBrl)} <span className="block text-[0.8125rem] font-normal text-roca lg:text-right">{t('por persona')}</span>
                  </p>
                  <Link to={`/reservar?tipo=clase&ref=${p.slug}`} className={btnPrimario}>{t('Reservar clase')}</Link>
                </div>
              </div>
              {i < programas.length - 1 && <hr className="mt-12 border-linea" />}
            </li>
          ))}
        </ol>

        {/* Bloques de clase: horarios, con la próxima clase con cupo a la vista */}
        <section className="mt-20 grid gap-10 border-t-2 border-tinta pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div>
            <h2 className="font-display text-[1.5rem] font-extrabold">{t('Bloques de clase')}</h2>
            <ul className="mt-6 divide-y divide-linea border-y border-linea">
              {HORARIOS.map((h, i) => (
                <li key={h} className="flex justify-between gap-4 py-4 text-[0.9375rem]">
                  <span className="font-mono font-bold">{h}</span>
                  <span className="text-right text-roca">{t(BLOQUES[i])}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[0.875rem] text-roca">{t('Los horarios dependen del mar del día. Si el mar no es seguro, reprogramamos sin costo.')}</p>
          </div>
          {proxima && (
            <div className="self-start rounded-md bg-cochayuyo p-6 text-arena md:p-8">
              <p className="ancho-condensado text-[0.875rem] font-bold uppercase tracking-[0.16em] text-sol">{t('Próxima clase con cupo')}</p>
              <p className="mt-3 font-display text-[2rem] font-extrabold leading-tight first-letter:uppercase">
                {cuando}, <span className="font-mono">{proxima.hora}</span>
              </p>
              <p className="mt-1 text-[1.0625rem]">{t(proxima.prog.nombre)} · {t(proxima.prog.nivel)}</p>
              {/* Los cupos dibujados: ocupados llenos, libres vacíos */}
              <div className="mt-5 flex items-center gap-2" role="img" aria-label={t('Quedan {n} de {m} lugares').replace('{n}', String(proxima.libres)).replace('{m}', String(proxima.prog.maxAlumnos))}>
                {Array.from({ length: proxima.prog.maxAlumnos }, (_, k) => (
                  <span key={k} className={`h-4 w-4 rounded-full border-2 border-sol ${k < proxima.prog.maxAlumnos - proxima.libres ? 'bg-sol' : ''}`} />
                ))}
                <span className="ml-2 font-bold text-sol">
                  {proxima.libres === 1 ? t('Queda 1 lugar') : t('Quedan {n} lugares').replace('{n}', String(proxima.libres))}
                </span>
              </div>
              <Link to={`/reservar?tipo=clase&ref=${proxima.prog.slug}`} className={`${btnPrimario} mt-6`}>{t('Reservar ese lugar')}</Link>
              <p className="mt-3 text-[0.8125rem] text-arena/70">{t('Cupos de demostración: salen de la agenda simulada del panel.')}</p>
            </div>
          )}
        </section>

        <section className="mt-20 border-t border-linea pt-12">
          <h2 className="font-display text-[1.5rem] font-extrabold">{t('Quiénes dan las clases')}</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {INSTRUCTORES.map((i) => (
              <article key={i.nombre} className="border-l-4 border-sol pl-5">
                <h3 className="text-[1.125rem] font-bold">{t(i.nombre)}</h3>
                <p className="text-[0.875rem] text-roca">{t(i.rol)} · {i.anios} {t('años')}</p>
                <p className="mt-3 text-roca">{t(i.bio)}</p>
                <p className="mt-3 text-[0.875rem] text-tinta">{t('Especialidad')}: {t(i.especialidad)} · {t('Idiomas')}: {t(i.idiomas)}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
