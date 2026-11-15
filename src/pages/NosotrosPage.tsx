import { Link } from 'react-router-dom';
import { Migaja, Titulo } from '../components/ui';
import { useIdioma } from '../i18n/idioma';
import { BandaFoto } from '../components/Fondos';
import { SelloPlaya } from '../components/Encabezados';

// Un día en el local, de la apertura al cierre. Concreto y verificable (horarios del sitio),
// en vez de una tríada de "valores" genéricos.
const DIA = [
  { h: '08:30', t: 'Abre el local', d: 'Se revisa cada tabla que sale hoy: quillas, leash y parafina.' },
  { h: '09:30', t: 'Primera clase', d: 'Marea baja y agua más calma. Antes de entrar, se mira la corriente desde la arena.' },
  { h: '12:00', t: 'Mediodía', d: 'Buena luz para la clase del mediodía. Las tablas que vuelven se lavan con agua dulce.' },
  { h: '16:00', t: 'Sesión de tarde', d: 'Entra el viento del mar: la tarde es para practicar en la espuma.' },
  { h: '19:30', t: 'Cierra el local', d: 'Se anotan los golpes del día y se deja la pizarra lista para mañana.' },
];

export default function NosotrosPage() {
  const { t } = useIdioma();
  return (
    <>
      {/* Encabezado con foto: el título se monta sobre la parte desvanecida */}
      <BandaFoto nombre="club" />
      <div className="relative mx-auto -mt-24 max-w-6xl px-4 pb-10 sm:-mt-28 md:-mt-36 md:pb-16">
      <div className="flex items-start justify-between gap-4">
        <Migaja items={[{ to: '/', label: 'Inicio' }, { label: 'El club' }]} />
        {/* Sello de correo sobre la foto: dónde queda la playa y qué hora es allá */}
        <div className="-mt-16 shrink-0 sm:-mt-24"><SelloPlaya /></div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_0.9fr]">
        <div>
          <Titulo as="h1" className="mt-6">{t('Un arriendo y una escuela frente al mar')}</Titulo>
          <div className="mt-6 space-y-4 text-[1.0625rem] text-roca">
            <p>
              {t('Quila Surf Club nace frente a la playa de ejemplo, en el litoral de Brasil, donde se surfea todo el año: agua de 22 a 26 °C, fondo de arena con puntas de roca y un viento que cambia la ola cada día.')}
            </p>
            <p>
              {t('Revisamos cada tabla antes de que salga, la reserva se hace en un par de minutos y el instructor te explica cómo viene el mar antes de entrar al agua.')}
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

      <section className="mt-20 border-t-2 border-tinta pt-10" aria-labelledby="t-dia">
        <h2 id="t-dia" className="font-display text-[1.5rem] font-extrabold">{t('Un día en el local')}</h2>
        {/* Línea de horas: en pantallas grandes corre de izquierda a derecha; en el celular, hacia abajo */}
        <ol className="ml-2 mt-8 grid gap-8 border-l-2 border-dashed border-cochayuyo/40 pl-6 md:ml-0 md:grid-cols-5 md:gap-6 md:border-l-0 md:border-t-2 md:pl-0 md:pt-6">
          {DIA.map((x) => (
            <li key={x.h} className="relative">
              <span aria-hidden="true" className="absolute -left-[1.95rem] top-1.5 h-3 w-3 rounded-full bg-sol ring-4 ring-arena md:-top-[1.95rem] md:left-0" />
              <p className="font-mono text-[1.25rem] font-bold">{x.h}</p>
              <p className="mt-1 font-display text-[1.0625rem] font-extrabold">{t(x.t)}</p>
              <p className="mt-1 text-[0.9375rem] text-roca">{t(x.d)}</p>
            </li>
          ))}
        </ol>
        <p className="mt-10 text-[0.9375rem]">
          <Link to="/contacto" className="font-bold underline decoration-2 underline-offset-4 hover:decoration-copihue">{t('¿Quieres pasar por el local? Escríbenos')}</Link>
        </p>
      </section>
    </div>
    </>
  );
}
