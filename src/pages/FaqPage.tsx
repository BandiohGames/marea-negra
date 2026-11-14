import { FAQ } from '../data';
import { Etiqueta, Migaja, Titulo } from '../components/ui';
import { useIdioma } from '../i18n/idioma';

export default function FaqPage() {
  const { t } = useIdioma();
  const categorias = [...new Set(FAQ.map((f) => f.cat))];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 md:py-16">
      <Migaja items={[{ to: '/', label: 'Inicio' }, { label: 'Preguntas frecuentes' }]} />
      <Etiqueta>{t('Preguntas frecuentes')}</Etiqueta>
      <Titulo as="h1" className="mt-3">{t('Antes de venir, lo que suele preguntarse')}</Titulo>

      <div className="mt-12 space-y-12">
        {categorias.map((cat) => (
          <section key={cat} aria-labelledby={`cat-${cat}`}>
            <h2 id={`cat-${cat}`} className="text-[1rem] font-bold text-cochayuyo">{t(cat)}</h2>
            <div className="mt-4 divide-y divide-linea border-y border-linea">
              {FAQ.filter((f) => f.cat === cat).map((f) => (
                <details key={f.p} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[1.0625rem] font-semibold">
                    {t(f.p)}
                    <span aria-hidden="true" className="text-cochayuyo transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-roca">{t(f.r)}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
