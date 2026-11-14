import { Link, useSearchParams } from 'react-router-dom';
import { INSTRUCTORES, PROGRAMAS, HORARIOS } from '../data';
import { btnPrimario, Migaja, TarjetaPrograma, Titulo } from '../components/ui';
import { useIdioma } from '../i18n/idioma';
import { BandaFoto } from '../components/Fondos';

const BLOQUES = ['Marea baja, agua más calma', 'Mediodía, buena luz', 'Sesión de tarde'];

export default function EscuelaPage() {
  const { t } = useIdioma();
  const [params] = useSearchParams();
  const nivelParam = params.get('nivel');
  const programas = nivelParam ? PROGRAMAS.filter((p) => p.nivel === nivelParam || p.nivel === 'Todos') : PROGRAMAS;
  return (
    <>
      {/* Encabezado con foto: el título se monta sobre la parte desvanecida */}
      <BandaFoto nombre="escuela" />
      <div className="relative mx-auto -mt-24 max-w-6xl px-4 pb-10 sm:-mt-28 md:-mt-36 md:pb-16">
      <Migaja items={[{ to: '/', label: 'Inicio' }, { label: 'Escuela de surf' }]} />
      <Titulo as="h1" className="mt-6">{t('Aprende a leer el mar')}</Titulo>
      <p className="mt-4 max-w-2xl text-[1.0625rem] text-roca">
        {t('Clases chicas, con instructor que te acompaña en el agua. Todas las clases incluyen lycra, tabla y seguro. Antes de entrar al agua, revisamos corrientes, la rompiente y tu nivel.')}
      </p>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {programas.map((p) => <TarjetaPrograma key={p.slug} programa={p} />)}
      </div>

      <section className="mt-20 grid gap-12 border-t border-linea pt-16 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-[1.5rem] font-extrabold">{t('Qué se trabaja en cada clase')}</h2>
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
          <h2 className="font-display text-[1.5rem] font-extrabold">{t('Bloques de clase')}</h2>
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
        <h2 className="font-display text-[1.5rem] font-extrabold">{t('Quiénes dan las clases')}</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {INSTRUCTORES.map((i) => (
            <article key={i.nombre} className="rounded-2xl border border-linea bg-espuma p-6">
              <h3 className="text-[1.125rem] font-bold">{t(i.nombre)}</h3>
              <p className="text-[0.875rem] text-roca">{t(i.rol)} · {i.anios} {t('años')}</p>
              <p className="mt-3 text-roca">{t(i.bio)}</p>
              <p className="mt-3 text-[0.875rem] text-tinta">{t('Especialidad')}: {t(i.especialidad)} · {t('Idiomas')}: {t(i.idiomas)}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="mt-20 flex flex-col items-start gap-4 rounded-2xl bg-sol p-8 md:flex-row md:items-center md:justify-between">
        <p className="font-display text-[1.25rem] font-extrabold">{t('¿Tienes un día libre? Reserva tu clase.')}</p>
        <Link to="/reservar?tipo=clase" className={btnPrimario}>{t('Reservar clase')}</Link>
      </div>
    </div>
    </>
  );
}
