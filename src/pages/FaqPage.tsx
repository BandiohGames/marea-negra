import { FAQ } from '../data';
import { Pregunta } from '../components/Pregunta';
import { Migaja, Titulo } from '../components/ui';
import { useIdioma } from '../i18n/idioma';

export default function FaqPage() {
  const { t } = useIdioma();
  const categorias = [...new Set(FAQ.map((f) => f.cat))];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 md:py-16">
      <Migaja items={[{ to: '/', label: 'Inicio' }, { label: 'Preguntas frecuentes' }]} />
      <Titulo as="h1" className="mt-6">{t('Antes de venir, lo que suele preguntarse')}</Titulo>

      <div className="mt-12 space-y-12">
        {categorias.map((cat) => (
          <section key={cat} aria-labelledby={`cat-${cat}`}>
            <h2 id={`cat-${cat}`} className="text-[1rem] font-bold text-cochayuyo">{t(cat)}</h2>
            <div className="mt-4 divide-y divide-linea border-y border-linea">
              {FAQ.filter((f) => f.cat === cat).map((f) => (
                <Pregunta key={f.p} pregunta={t(f.p)} className="py-3">
                  <p>{t(f.r)}</p>
                </Pregunta>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
