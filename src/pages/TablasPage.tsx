import { useEffect, useMemo, useRef, useState } from 'react';
import { KG_POR_LIBRA, useUnidades } from '../lib/estatura';
import { useSearchParams } from 'react-router-dom';
import { CATEGORIAS, TABLAS, type Nivel } from '../data';
import { rangoLitros } from '../lib/precios';
import { campo, ControlEstatura, SelectorUnidades, EstadoVacio, Migaja, TarjetaTabla, Titulo } from '../components/ui';
import { useIdioma } from '../i18n/idioma';
import { QuiverDePie } from '../components/Encabezados';

const NIVELES: Nivel[] = ['Principiante', 'Intermedio', 'Avanzado'];
const ORDEN_CATEGORIA = new Map(CATEGORIAS.map((c, i) => [c.id, i]));

// Franja amarilla: calcula los litros que te sirven y, con un botón, los deja puestos como filtro.
function AsistenteLitros({ onAplicar }: { onAplicar: (min: number, max: number) => void }) {
  const { t } = useIdioma();
  const u = useUnidades();
  // Lo escrito, en la unidad en que se escribió. Al cambiar de kg a lb (o al revés) se convierte.
  const [texto, setTexto] = useState('');
  const [nivel, setNivel] = useState<'Principiante' | 'Intermedio' | 'Avanzado'>('Principiante');
  const unidadPrevia = useRef(u);
  useEffect(() => {
    if (unidadPrevia.current === u) return;
    unidadPrevia.current = u;
    setTexto((v) => {
      const n = Number(v);
      if (!v || !n) return v;
      return String(Math.round(u === 'imperial' ? n / KG_POR_LIBRA : n * KG_POR_LIBRA));
    });
  }, [u]);
  const escrito = Number(texto);
  const peso = u === 'imperial' ? escrito * KG_POR_LIBRA : escrito; // siempre en kg
  const valido = peso >= 35 && peso <= 150;
  const rango = valido ? rangoLitros(peso, nivel) : null;
  const pesoMostrado = `${Math.round(escrito)} ${u === 'imperial' ? 'lb' : 'kg'}`;

  return (
    <div className="rounded-2xl bg-sol p-5">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_200px_190px_minmax(0,1.3fr)] lg:items-start">
        <div>
          <h2 className="font-display text-[1.125rem] font-extrabold">{t('¿Qué tabla me corresponde?')}</h2>
          <p className="mt-1 text-[0.875rem] text-tinta">
            {t('Los litros (L) son el volumen de la tabla: más litros, más flota y más fácil es remar y pararse.')}
          </p>
        </div>
        <div>
          <label htmlFor="kg" className="block text-[0.875rem] font-semibold text-tinta">{t('Peso')}</label>
          <div className="mt-2 flex items-center gap-2">
            <input
              id="kg"
              type="number"
              inputMode="numeric"
              className={`${campo} mt-0 min-w-0`}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder={u === 'imperial' ? t('Ej. 165') : t('Ej. 75')}
            />
            <SelectorUnidades metrico="kg" imperial="lb" />
          </div>
        </div>
        <div>
          <label htmlFor="nivel-kg" className="block text-[0.875rem] font-semibold text-tinta">{t('Tu nivel')}</label>
          <select id="nivel-kg" className={campo} value={nivel} onChange={(e) => setNivel(e.target.value as typeof nivel)}>
            {NIVELES.map((n) => <option key={n} value={n}>{t(n)}</option>)}
          </select>
        </div>
        <div className="flex min-h-12 flex-col justify-end gap-2 lg:self-end" aria-live="polite">
          {rango ? (
            <>
              <p className="text-[0.9375rem] font-semibold leading-snug text-tinta">
                {t('Para {kg} kg en nivel {nivel} recomendamos entre {min} L y {max} L.')
                  .replace('{kg} kg', pesoMostrado)
                  .replace('{nivel}', t(nivel).toLowerCase())
                  .replace('{min}', String(rango.min))
                  .replace('{max}', String(rango.max))}
              </p>
              <button
                type="button"
                onClick={() => onAplicar(rango.min, rango.max)}
                className="inline-flex min-h-11 w-fit items-center rounded-md bg-tinta px-5 text-[0.9375rem] font-bold text-arena hover:bg-tinta/85"
              >
                {t('Ver las que me sirven')}
              </button>
            </>
          ) : (
            <p className="text-[0.9375rem] text-tinta">
              {!texto
                ? t('Escribe tu peso y te mostramos las tablas que te sirven.')
                : u === 'imperial'
                  ? t('Ingresa un peso entre 77 y 330 lb.')
                  : t('Ingresa un peso entre 35 y 150 kg.')}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function TablasPage() {
  const { t } = useIdioma();
  const [params, setParams] = useSearchParams();
  const nivel = params.get('nivel') ?? 'Todos';
  const q = params.get('q') ?? '';
  const categoriaParam = params.get('categoria');
  const lmin = params.get('lmin') ?? '';
  const lmax = params.get('lmax') ?? '';

  function fijar(clave: string, valor: string) {
    const next = new URLSearchParams(params);
    if (!valor || valor === 'Todos') next.delete(clave);
    else next.set(clave, valor);
    setParams(next, { replace: true });
  }

  // El rango ya considera tu nivel, así que no se filtra además por nivel: con 13 tablas eso
  // dejaba la lista vacía. Se suma un margen de 5 L por lado, que es lo que se nota al remar.
  function aplicarRecomendacion(min: number, max: number) {
    const next = new URLSearchParams(params);
    next.set('lmin', String(Math.max(0, min - 5)));
    next.set('lmax', String(max + 5));
    next.delete('nivel');
    next.delete('categoria');
    next.delete('q');
    setParams(next, { replace: true });
    document.getElementById('resultados')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // Una sola grilla (por categoría y largo) en vez de una sección por categoría: con 2 o 3 tablas
  // por categoría quedaban filas a medio llenar y había que bajar mucho.
  const tablas = useMemo(() => {
    const min = Number(lmin) || 0;
    const max = Number(lmax) || Infinity;
    return TABLAS.filter((tb) => {
      if (categoriaParam && tb.categoria !== categoriaParam) return false;
      if (nivel !== 'Todos' && tb.nivel !== nivel && tb.nivel !== 'Todos') return false;
      if (q && !`${tb.nombre} ${tb.largo} ${tb.descripcion} ${tb.categoria}`.toLowerCase().includes(q.toLowerCase())) return false;
      if (tb.litros < min || tb.litros > max) return false;
      return true;
    }).sort((a, b) => (ORDEN_CATEGORIA.get(a.categoria) ?? 0) - (ORDEN_CATEGORIA.get(b.categoria) ?? 0) || a.largoCm - b.largoCm);
  }, [nivel, q, categoriaParam, lmin, lmax]);

  const categoria = CATEGORIAS.find((c) => c.id === categoriaParam);
  const hayFiltros = !!(categoriaParam || q || nivel !== 'Todos' || lmin || lmax);

  return (
    <>
      {/* Encabezado: todo el quiver de pie, a escala (en vez de una foto difuminada) */}
      <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-8 md:pb-16">
      <Migaja items={[{ to: '/', label: 'Inicio' }, { label: 'Arriendo de tablas' }]} />
      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-end">
        <div>
          <Titulo as="h1">{t('Elige tu tabla')}</Titulo>
          <p className="mt-3 max-w-2xl text-roca">{t('Medidas en centímetros, con su equivalente en pies y pulgadas. Precios ilustrativos para esta demostración.')}</p>
        </div>
        <QuiverDePie />
      </div>

      {/* Filtros: categoría como botones; búsqueda, nivel, volumen y tu estatura */}
      <div className="mt-8 rounded-2xl bg-espuma p-4 md:p-5">
        <div role="group" aria-label={t('Categorías')} className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {[{ id: '', n: TABLAS.length }, ...CATEGORIAS.map((c) => ({ id: c.id, n: TABLAS.filter((tb) => tb.categoria === c.id).length }))].map((c) => {
            const activa = (categoriaParam ?? '') === c.id;
            return (
              <button
                key={c.id || 'todas'}
                type="button"
                aria-pressed={activa}
                onClick={() => fijar('categoria', c.id)}
                className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-[0.9375rem] font-bold transition-colors ${activa ? 'border-tinta bg-tinta text-arena' : 'border-linea text-tinta hover:border-tinta'}`}
              >
                {c.id ? t(c.id) : t('Todas')}
                <span className={`text-[0.8125rem] ${activa ? 'text-arena/75' : 'text-roca'}`}>{c.n}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_160px_230px_minmax(0,1.3fr)] lg:items-start">
          <div>
            <label htmlFor="buscar" className="block text-[0.875rem] font-semibold text-roca">{t('Buscar')}</label>
            <input id="buscar" type="search" className={campo} value={q} onChange={(e) => fijar('q', e.target.value)} placeholder={t('Ej. fish')} />
          </div>
          <div>
            <label htmlFor="niv" className="block text-[0.875rem] font-semibold text-roca">{t('Nivel')}</label>
            <select id="niv" className={campo} value={nivel} onChange={(e) => fijar('nivel', e.target.value)}>
              <option value="Todos">{t('Todos')}</option>
              {NIVELES.map((n) => <option key={n} value={n}>{t(n)}</option>)}
            </select>
          </div>
          <div className="min-w-0" role="group" aria-labelledby="t-volumen">
            <p id="t-volumen" className="text-[0.875rem] font-semibold text-roca">{t('Volumen (litros)')}</p>
            <div className="mt-2 flex items-center gap-2">
              <input type="number" inputMode="numeric" min={0} aria-label={t('Desde (L)')} placeholder={t('desde')} className={`${campo} mt-0 px-3`} value={lmin} onChange={(e) => fijar('lmin', e.target.value)} />
              <span aria-hidden="true" className="text-roca">–</span>
              <input type="number" inputMode="numeric" min={0} aria-label={t('Hasta (L)')} placeholder={t('hasta')} className={`${campo} mt-0 px-3`} value={lmax} onChange={(e) => fijar('lmax', e.target.value)} />
            </div>
          </div>
          <div className="min-w-0">
            <p className="text-[0.875rem] font-semibold text-roca">{t('Cada tabla se compara contigo')}</p>
            <ControlEstatura className="mt-2" />
          </div>
        </div>
      </div>

      <div className="mt-4">
        <AsistenteLitros onAplicar={aplicarRecomendacion} />
      </div>

      <div id="resultados" className="mt-10 scroll-mt-32">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[0.9375rem] text-roca" aria-live="polite">
            {tablas.length} {tablas.length === 1 ? t('modelo') : t('modelos')}
            {(lmin || lmax) && (
              <span className="font-semibold text-tinta">
                {' · '}
                {lmin && lmax ? `${lmin}–${lmax} L` : lmin ? `${t('desde')} ${lmin} L` : `${t('hasta')} ${lmax} L`}
              </span>
            )}
            {categoria && <span className="block max-w-xl">{t(categoria.descripcion)}</span>}
          </p>
          {hayFiltros && (
            <button type="button" onClick={() => setParams(new URLSearchParams(), { replace: true })} className="min-h-11 text-[0.9375rem] font-bold underline decoration-2 underline-offset-4">
              {t('Quitar filtros')}
            </button>
          )}
        </div>
        {tablas.length === 0 ? (
          <EstadoVacio titulo="No hay tablas con esos filtros" texto="Prueba quitando algún filtro." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {tablas.map((tb) => <TarjetaTabla key={tb.slug} tabla={tb} />)}
          </div>
        )}
      </div>
    </div>
    </>
  );
}
