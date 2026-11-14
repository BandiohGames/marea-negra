import { FAQ } from '../data';
import { Etiqueta, Migaja, Titulo } from '../components/ui';

export default function FaqPage() {
  const categorias = [...new Set(FAQ.map((f) => f.cat))];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 md:py-16">
      <Migaja items={[{ to: '/', label: 'Inicio' }, { label: 'Preguntas frecuentes' }]} />
      <Etiqueta>Preguntas frecuentes</Etiqueta>
      <Titulo className="mt-3">Antes de venir, lo que suele preguntarse</Titulo>

      <div className="mt-12 space-y-12">
        {categorias.map((cat) => (
          <section key={cat} aria-labelledby={`cat-${cat}`}>
            <h2 id={`cat-${cat}`} className="font-mono text-[0.875rem] uppercase tracking-[0.04em] text-kelp">{cat}</h2>
            <div className="mt-4 divide-y divide-linea border-y border-linea">
              {FAQ.filter((f) => f.cat === cat).map((f) => (
                <details key={f.p} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[1.0625rem] font-semibold">
                    {f.p}
                    <span aria-hidden="true" className="font-mono text-kelp transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-roca">{f.r}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
