import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { TABLAS, type Categoria, type Nivel } from '../data';
import { rangoLitros } from '../lib/precios';
import { campo, EstadoVacio, Etiqueta, Migaja, TarjetaTabla, Titulo } from '../components/ui';
import { useIdioma } from '../i18n/idioma';

const CATEGORIAS: Categoria[] = ['Softboard', 'Mid-Length', 'Fish', 'Shortboard', 'Longboard'];
const NIVELES: Nivel[] = ['Principiante', 'Intermedio', 'Avanzado'];

type Volumen = 'todos' | 'menos35' | '35a50' | 'mas50';

function AsistenteLitros() {
  const { t } = useIdioma();
  const [kg, setKg] = useState('');
  const [nivel, setNivel] = useState<'Principiante' | 'Intermedio' | 'Avanzado'>('Principiante');
  const peso = Number(kg);
  const valido = peso >= 35 && peso <= 150;
  const rango = valido ? rangoLitros(peso, nivel) : null;

  return (
    <div className="border border-linea bg-espuma p-6">
      <h2 className="font-display text-[1.125rem] font-bold">{t('¿Qué tabla me corresponde?')}</h2>
      <p className="mt-1 text-[0.9375rem] text-roca">{t('Un cálculo orientativo según tu peso y nivel.')}</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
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
      <p className="mt-5 min-h-[1.5rem] text-[1rem] text-tinta" aria-live="polite">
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
  const [volumen, setVolumen] = useState<Volumen>('todos');
  const [orden, setOrden] = useState<'precio' | 'litros' | 'nombre'>('nombre');

  const nivel = params.get('nivel') ?? 'Todos';
  const categoria = params.get('categoria') ?? 'Todas';
  const q = params.get('q') ?? '';

  function fijar(clave: string, valor: string) {
    const next = new URLSearchParams(params);
    if (!valor || valor === 'Todos' || valor === 'Todas') next.delete(clave);
    else next.set(clave, valor);
    setParams(next, { replace: true });
  }

  const lista = useMemo(() => {
    const filtrada = TABLAS.filter((tb) => {
      if (nivel !== 'Todos' && tb.nivel !== nivel && tb.nivel !== 'Todos') return false;
      if (categoria !== 'Todas' && tb.categoria !== categoria) return false;
      if (q && !`${tb.nombre} ${tb.descripcion} ${tb.categoria}`.toLowerCase().includes(q.toLowerCase())) return false;
      if (volumen === 'menos35' && tb.litros >= 35) return false;
      if (volumen === '35a50' && (tb.litros < 35 || tb.litros > 50)) return false;
      if (volumen === 'mas50' && tb.litros <= 50) return false;
      return true;
    });
    return [...filtrada].sort((a, b) => {
      if (orden === 'precio') return a.precioMedioDia - b.precioMedioDia;
      if (orden === 'litros') return a.litros - b.litros;
      return a.nombre.localeCompare(b.nombre, 'es');
    });
  }, [nivel, categoria, q, volumen, orden]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-16">
      <Migaja items={[{ to: '/', label: 'Inicio' }, { label: 'Arriendo de tablas' }]} />
      <Etiqueta>{t('Quiver en arriendo')}</Etiqueta>
      <Titulo as="h1" className="mt-3">{t('Elige tu tabla')}</Titulo>
      <p className="mt-3 max-w-2xl text-roca">{t('Precios en CLP por medio día o por día completo. Los precios son ilustrativos para esta demostración.')}</p>

      <div className="mt-10 grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside aria-label={t('Filtros')} className="space-y-6">
          <div>
            <label htmlFor="buscar" className="text-[0.875rem] font-semibold text-roca">{t('Buscar')}</label>
            <input id="buscar" type="search" className={campo} value={q} onChange={(e) => fijar('q', e.target.value)} placeholder={t('Ej. fish')} />
          </div>
          <div>
            <label htmlFor="cat" className="text-[0.875rem] font-semibold text-roca">{t('Categoría')}</label>
            <select id="cat" className={campo} value={categoria} onChange={(e) => fijar('categoria', e.target.value)}>
              <option value="Todas">{t('Todas')}</option>
              {CATEGORIAS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="niv" className="text-[0.875rem] font-semibold text-roca">{t('Nivel')}</label>
            <select id="niv" className={campo} value={nivel} onChange={(e) => fijar('nivel', e.target.value)}>
              <option value="Todos">{t('Todos')}</option>
              {NIVELES.map((n) => <option key={n} value={n}>{t(n)}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="vol" className="text-[0.875rem] font-semibold text-roca">{t('Volumen')}</label>
            <select id="vol" className={campo} value={volumen} onChange={(e) => setVolumen(e.target.value as Volumen)}>
              <option value="todos">{t('Todos')}</option>
              <option value="menos35">{t('Menos de 35 L')}</option>
              <option value="35a50">{t('35 L a 50 L')}</option>
              <option value="mas50">{t('Más de 50 L')}</option>
            </select>
          </div>
          <div>
            <label htmlFor="orden" className="text-[0.875rem] font-semibold text-roca">{t('Ordenar por')}</label>
            <select id="orden" className={campo} value={orden} onChange={(e) => setOrden(e.target.value as typeof orden)}>
              <option value="nombre">{t('Nombre')}</option>
              <option value="precio">{t('Precio')}</option>
              <option value="litros">{t('Litros')}</option>
            </select>
          </div>
          <AsistenteLitros />
        </aside>

        <div>
          <p className="mb-5 text-[0.875rem] text-roca" aria-live="polite">
            {lista.length} {lista.length === 1 ? t('tabla encontrada') : t('tablas encontradas')}
          </p>
          {lista.length === 0 ? (
            <EstadoVacio titulo="No hay tablas con esos filtros" texto="Prueba quitando algún filtro o cambiando el volumen." />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {lista.map((tb) => <TarjetaTabla key={tb.slug} tabla={tb} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
