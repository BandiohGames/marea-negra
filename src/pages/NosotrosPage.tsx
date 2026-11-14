import { Link } from 'react-router-dom';
import { Migaja, Titulo } from '../components/ui';
import { useIdioma } from '../i18n/idioma';
import { BandaFoto } from '../components/Fondos';

const VALORES = [
  { t: 'Oficio oceánico', d: 'Enseñamos a leer el mar, las corrientes y las prioridades antes de pararse en la tabla.' },
  { t: 'Material cuidado', d: 'Tablas revisadas después de cada uso, resinas en buen estado y lycras limpias en todas las tallas.' },
  { t: 'Hospitalidad local', d: 'Un café caliente al salir del agua y respeto por la rompiente y por quienes surfean allí hace años.' },
];

export default function NosotrosPage() {
  const { t } = useIdioma();
  return (
    <>
      {/* Encabezado con foto: el título se monta sobre la parte desvanecida */}
      <BandaFoto nombre="club" />
      <div className="relative mx-auto -mt-24 max-w-6xl px-4 pb-10 sm:-mt-28 md:-mt-36 md:pb-16">
      <Migaja items={[{ to: '/', label: 'Inicio' }, { label: 'El club' }]} />

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_0.9fr]">
        <div>
          <Titulo as="h1" className="mt-6">{t('Agua tibia, tablas cuidadas y ganas de aprender')}</Titulo>
          <div className="mt-6 space-y-4 text-[1.0625rem] text-roca">
            <p>
              {t('Quila Surf Club nace frente a la playa de ejemplo, en el litoral de Brasil, donde se surfea todo el año: agua de 22 a 26 °C, fondo de arena con puntas de roca y un viento que cambia la ola cada día.')}
            </p>
            <p>
              {t('Queríamos una escuela y un arriendo que no se parecieran a un puesto de playa: tablas bien mantenidas, reserva clara y un instructor que te explica lo que va a pasar antes de entrar al agua.')}
            </p>
            <p>{t('Este sitio es una demostración. La historia, las personas y los datos de contacto son de ejemplo.')}</p>
          </div>
        </div>
        <figure className="m-0">
          <img src="/fotos/tabla-rack.jpg" alt={t('Tablas de surf apoyadas en la pared de una tienda')} className="aspect-[4/5] w-full object-cover" loading="lazy" width={1400} height={2100} />
          <figcaption className="mt-2 text-[0.75rem] text-roca">
            {t('Foto: Max Ducourneau, Unsplash (licencia Unsplash). Reemplazar por fotografía del local.')}
          </figcaption>
        </figure>
      </div>

      <section className="mt-20 grid gap-8 border-t border-linea pt-16 md:grid-cols-3">
        {VALORES.map((v) => (
          <article key={v.t} className="border-t border-tinta pt-5">
            <h2 className="font-display text-[1.25rem] font-extrabold">{t(v.t)}</h2>
            <p className="mt-3 text-roca">{t(v.d)}</p>
          </article>
        ))}
      </section>

      <div className="mt-20 flex flex-col items-start gap-4 bg-cochayuyo p-8 text-arena md:flex-row md:items-center md:justify-between">
        <p className="font-display text-[1.25rem] font-extrabold">{t('¿Quieres conocer el local?')}</p>
        <Link to="/contacto" className="inline-flex min-h-12 items-center border border-arena px-6 font-semibold hover:bg-arena hover:text-cochayuyo">
          {t('Escríbenos')}
        </Link>
      </div>
    </div>
    </>
  );
}
