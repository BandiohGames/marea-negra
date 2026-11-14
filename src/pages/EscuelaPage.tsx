import { Link, useSearchParams } from 'react-router-dom';
import { INSTRUCTORES, PROGRAMAS, HORARIOS } from '../data';
import { btnPrimario, Etiqueta, Migaja, TarjetaPrograma, Titulo } from '../components/ui';
import { useIdioma } from '../i18n/idioma';

const BLOQUES = ['Marea baja, agua más calma', 'Mediodía, buena luz', 'Sesión de tarde'];

export default function EscuelaPage() {
  const { t } = useIdioma();
  const [params] = useSearchParams();
  const nivelParam = params.get('nivel');
  const programas = nivelParam ? PROGRAMAS.filter((p) => p.nivel === nivelParam || p.nivel === 'Todos') : PROGRAMAS;
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-16">
      <Migaja items={[{ to: '/', label: 'Inicio' }, { label: 'Escuela de surf' }]} />
      <Etiqueta>{t('Escuela de surf')}</Etiqueta>
      <Titulo as="h1" className="mt-3">{t('Aprende a leer el mar frío')}</Titulo>
      <p className="mt-4 max-w-2xl text-[1.0625rem] text-roca">
        {t('Clases chicas, con instructor que te acompaña en el agua. Todas las clases incluyen traje, tabla y seguro. Antes de entrar al agua, revisamos corrientes, la rompiente y tu nivel.')}
      </p>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {programas.map((p) => <TarjetaPrograma key={p.slug} programa={p} />)}
      </div>

      <section className="mt-20 grid gap-12 border-t border-linea pt-16 lg:grid-cols-2">
        <div>
          <Etiqueta>{t('Temario')}</Etiqueta>
          <h2 className="mt-3 font-display text-[1.5rem] font-bold">{t('Qué se trabaja en cada clase')}</h2>
          <div className="mt-6 space-y-6">
            {PROGRAMAS.map((p) => (
              <div key={p.slug}>
                <h3 className="font-semibold">{t(p.nombre)}</h3>
                <ul className="mt-2 list-inside list-disc space-y-1 text-[0.9375rem] text-roca">
                  {p.temario.map((item) => <li key={item}>{t(item)}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div>
          <Etiqueta>{t('Horarios')}</Etiqueta>
          <h2 className="mt-3 font-display text-[1.5rem] font-bold">{t('Bloques de clase')}</h2>
          <ul className="mt-6 divide-y divide-linea border-y border-linea">
            {HORARIOS.map((h, i) => (
              <li key={h} className="flex justify-between py-4 text-[0.9375rem]">
                <span className="font-semibold">{h}</span>
                <span className="text-roca">{t(BLOQUES[i])}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[0.875rem] text-roca">{t('Los horarios dependen del mar del día. Si el mar no es seguro, reprogramamos sin costo.')}</p>
        </div>
      </section>

      <section className="mt-20 border-t border-linea pt-16">
        <Etiqueta>{t('Instructores')}</Etiqueta>
        <h2 className="mt-3 font-display text-[1.5rem] font-bold">{t('Quiénes dan las clases')}</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {INSTRUCTORES.map((i) => (
            <article key={i.nombre} className="border border-linea bg-espuma p-6">
              <h3 className="text-[1.125rem] font-bold">{t(i.nombre)}</h3>
              <p className="text-[0.875rem] text-roca">{t(i.rol)} · {i.anios} {t('años')}</p>
              <p className="mt-3 text-roca">{t(i.bio)}</p>
              <p className="mt-3 text-[0.875rem] text-tinta">{t('Especialidad')}: {t(i.especialidad)} · {t('Idiomas')}: {t(i.idiomas)}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="mt-20 flex flex-col items-start gap-4 bg-arena-profunda p-8 md:flex-row md:items-center md:justify-between">
        <p className="font-display text-[1.25rem] font-bold">{t('¿Tienes un día libre? Reserva tu clase.')}</p>
        <Link to="/reservar?tipo=clase" className={btnPrimario}>{t('Reservar clase')}</Link>
      </div>
    </div>
  );
}
