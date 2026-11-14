import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CATEGORIAS, TABLAS, type Nivel } from '../data';
import { rangoLitros } from '../lib/precios';
import { campo, EstadoVacio, Etiqueta, Migaja, TarjetaTabla, Titulo } from '../components/ui';
import { useIdioma } from '../i18n/idioma';

const NIVELES: Nivel[] = ['Principiante', 'Intermedio', 'Avanzado'];

function AsistenteLitros() {
  const { t } = useIdioma();
  const [kg, setKg] = useState('');
  const [nivel, setNivel] = useState<'Principiante' | 'Intermedio' | 'Avanzado'>('Principiante');
  const peso = Number(kg);
  const valido = peso >= 35 && peso <= 150;
  const rango = valido ? rangoLitros(peso, nivel) : null;

  return (
    <div className="border-t border-tinta pt-5">
      <h2 className="font-display text-[1.125rem] font-bold">{t('¿Qué tabla me corresponde?')}</h2>
      <p className="mt-1 text-[0.9375rem] text-roca">{t('Un cálculo orientativo según tu peso y nivel.')}</p>
      <div className="mt-4 grid gap-3">
        <div>
          <label htmlFor="kg" className="text-[0.875rem] font-semibold text-roca">{t('Peso (kg)')}</label>
          <input id="kg" type="number" inputMode="numeric" min={35} max={150} className={campo} value={kg} onChange={(e) => setKg(e.target.value)} placeholder={t('Ej. 75')} />
        </div>
        <div>
          <label htmlFor="nivel-kg" className="text-[0.875rem] font-semibold text-roca">{t('Tu nivel')}</label>
          <select id="nivel-kg" className={campo} value={nivel} onChange={(e) => setNivel(e.target.value as typeof nivel)}>
            {NIVELES.map((n) => <option key={n} value={n}>{t(n)}</option>)}
          </select>
        </div>
      </div>
      <p className="mt-4 min-h-[1.5rem] text-[1rem] text-tinta" aria-live="polite">
        {rango
          ? t('Para {kg} kg en nivel {nivel} recomendamos entre {min} L y {max} L.')
              .replace('{kg}', String(peso))
              .replace('{nivel}', t(nivel).toLowerCase())
              .replace('{min}', String(rango.min))
              .replace('{max}', String(rango.max))
          : kg ? t('Ingresa un peso entre 35 y 150 kg.') : ''}
      </p>
    </div>
  );
}

export default function TablasPage() {
  const { t } = useIdioma();
  const [params, setParams] = useSearchParams();
  const nivel = params.get('nivel') ?? 'Todos';
  const q = params.get('q') ?? '';
  const categoriaParam = params.get('categoria');

  function fijar(clave: string, valor: string) {
    const next = new URLSearchParams(params);
    if (!valor || valor === 'Todos') next.delete(clave);
    else next.set(clave, valor);
    setParams(next, { replace: true });
  }

  const porCategoria = useMemo(() => {
    const filtradas = TABLAS.filter((tb) => {
      if (nivel !== 'Todos' && tb.nivel !== nivel && tb.nivel !== 'Todos') return false;
      if (q && !`${tb.nombre} ${tb.descripcion} ${tb.categoria}`.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });
    return CATEGORIAS
      .filter((cat) => !categoriaParam || cat.id === categoriaParam)
      .map((cat) => ({
        ...cat,
        tablas: filtradas.filter((tb) => tb.categoria === cat.id).sort((a, b) => a.largoCm - b.largoCm),
      }))
      .filter((cat) => cat.tablas.length > 0);
  }, [nivel, q, categoriaParam]);

  const total = porCategoria.reduce((suma, cat) => suma + cat.tablas.length, 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-16">
      <Migaja items={[{ to: '/', label: 'Inicio' }, { label: 'Arriendo de tablas' }]} />
      <Etiqueta>{t('Quiver en arriendo')}</Etiqueta>
      <Titulo as="h1" className="mt-3">{t('Elige tu tabla')}</Titulo>
      <p className="mt-3 max-w-2xl text-roca">{t('Medidas en centímetros, con su equivalente en pies y pulgadas. Precios ilustrativos para esta demostración.')}</p>

      {/* Búsqueda y nivel en una sola línea */}
      <div className="mt-8 grid gap-4 border-y border-tinta py-5 sm:grid-cols-[1fr_220px]">
        <div>
          <label htmlFor="buscar" className="text-[0.875rem] font-semibold text-roca">{t('Buscar')}</label>
          <input id="buscar" type="search" className={campo} value={q} onChange={(e) => fijar('q', e.target.value)} placeholder={t('Ej. fish')} />
        </div>
        <div>
          <label htmlFor="niv" className="text-[0.875rem] font-semibold text-roca">{t('Nivel')}</label>
          <select id="niv" className={campo} value={nivel} onChange={(e) => fijar('nivel', e.target.value)}>
            <option value="Todos">{t('Todos')}</option>
            {NIVELES.map((n) => <option key={n} value={n}>{t(n)}</option>)}
          </select>
        </div>
      </div>

      {/* Saltar entre categorías */}
      <nav aria-label={t('Categorías')} className="md:sticky md:top-[7.5rem] z-30 -mx-4 overflow-x-auto border-b border-linea bg-arena px-4 py-3">
        <ul className="flex gap-2 whitespace-nowrap">
          {porCategoria.map((cat) => (
            <li key={cat.id}>
              <a href={`#cat-${cat.id}`} className="inline-flex min-h-10 items-center border border-tinta px-4 text-[0.875rem] font-semibold text-tinta hover:bg-tinta hover:text-arena">
                {t(cat.id)} <span className="ml-2 text-roca">{cat.tablas.length}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_280px]">
        <div>
          <p className="mb-8 text-[0.875rem] text-roca" aria-live="polite">
            {total} {total === 1 ? t('modelo') : t('modelos')}
          </p>
          {porCategoria.length === 0 ? (
            <EstadoVacio titulo="No hay tablas con esos filtros" texto="Prueba quitando algún filtro." />
          ) : (
            <div className="space-y-16">
              {porCategoria.map((cat) => (
                <section key={cat.id} id={`cat-${cat.id}`} aria-labelledby={`titulo-${cat.id}`} className="scroll-mt-40">
                  <div className="flex flex-col gap-2 border-t border-tinta pt-5 sm:flex-row sm:items-end sm:justify-between">
                    <h2 id={`titulo-${cat.id}`} className="font-display text-[1.75rem] font-bold tracking-[-0.02em]">{t(cat.id)}</h2>
                    <p className="max-w-md text-[0.9375rem] text-roca">{t(cat.descripcion)}</p>
                  </div>
                  <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {cat.tablas.map((tb) => <TarjetaTabla key={tb.slug} tabla={tb} />)}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>

        <aside aria-label={t('Ayuda para elegir')} className="lg:sticky lg:top-44 lg:self-start">
          <AsistenteLitros />
        </aside>
      </div>
    </div>
  );
}
