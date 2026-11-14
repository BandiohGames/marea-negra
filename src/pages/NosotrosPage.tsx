import { Link } from 'react-router-dom';
import { Migaja, Etiqueta, Titulo } from '../components/ui';

const VALORES = [
  { t: 'Oficio oceánico', d: 'Enseñamos a leer el mar, las corrientes y las prioridades antes de pararse en la tabla.' },
  { t: 'Material cuidado', d: 'Tablas revisadas después de cada uso, resinas en buen estado y trajes sellados sin filtraciones.' },
  { t: 'Hospitalidad local', d: 'Un café caliente al salir del agua y respeto por la rompiente y por quienes surfean allí hace años.' },
];

export default function NosotrosPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-16">
      <Migaja items={[{ to: '/', label: 'Inicio' }, { label: 'El club' }]} />

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_0.9fr]">
        <div>
          <Etiqueta>El club</Etiqueta>
          <Titulo className="mt-3">Agua fría, tablas cuidadas y ganas de aprender</Titulo>
          <div className="mt-6 space-y-4 text-[1.0625rem] text-roca">
            <p>
              Marea Negra nace frente a La Puntilla, en Pichilemu, donde el surf es otro: agua de 12 a 15 °C, costa de roca volcánica y viento sur que cambia la ola cada día.
            </p>
            <p>
              Queríamos una escuela y un arriendo que no se parecieran a un puesto de playa: tablas bien mantenidas, reserva clara y un instructor que te explica lo que va a pasar antes de entrar al agua.
            </p>
            <p>Este sitio es una demostración. La historia, las personas y los datos de contacto son de ejemplo.</p>
          </div>
        </div>
        <div className="flex aspect-[4/3] items-end bg-piedra p-6">
          <p className="font-mono text-[0.8125rem] text-roca">Foto de ejemplo · reemplazar por fotografía del local</p>
        </div>
      </div>

      <section className="mt-20 grid gap-8 border-t border-linea pt-16 md:grid-cols-3">
        {VALORES.map((v) => (
          <article key={v.t} className="border-t border-basalto pt-5">
            <h2 className="font-display text-[1.25rem] font-bold">{v.t}</h2>
            <p className="mt-3 text-roca">{v.d}</p>
          </article>
        ))}
      </section>

      <div className="mt-20 flex flex-col items-start gap-4 bg-kelp p-8 text-arena md:flex-row md:items-center md:justify-between">
        <p className="font-display text-[1.25rem] font-bold">¿Quieres conocer el local?</p>
        <Link to="/contacto" className="inline-flex min-h-12 items-center border border-arena px-6 font-semibold uppercase tracking-[0.06em] hover:bg-arena hover:text-kelp">
          Escríbenos
        </Link>
      </div>
    </div>
  );
}
