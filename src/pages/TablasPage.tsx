import { useEffect, useMemo, useRef, useState } from 'react';
import { KG_POR_LIBRA, useUnidades } from '../lib/estatura';
import { useSearchParams } from 'react-router-dom';
import { CATEGORIAS, TABLAS, type Nivel } from '../data';
import { rangoLitros } from '../lib/precios';
import { campo, ControlEstatura, SelectorUnidades, EstadoVacio, Titulo } from '../components/ui';
import { useIdioma } from '../i18n/idioma';
import { QuiverDePie } from '../components/Encabezados';
import { ReglaCatalogo } from '../components/ReglaCatalogo';
import { SlidersHorizontal } from 'lucide-react';

const NIVELES: Nivel[] = ['Principiante', 'Intermedio', 'Avanzado'];

// Franja amarilla: calcula los litros que te sirven y, con un botón, los deja puestos como filtro.
function AsistenteLitros({ abierto, alternar, onAplicar }: { abierto: boolean; alternar: () => void; onAplicar: (min: number, max: number) => void }) {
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
    <div className="rounded-md bg-sol p-4 md:p-5">
      <h2 className="font-display text-[1.125rem] font-extrabold">{t('¿Qué tabla me corresponde?')}</h2>
      {/* Tres datos en una sola caja: estatura, peso y nivel. En el celular el peso y el nivel van
          plegados; la estatura no, porque cada fila dice «más alta/baja que tú» */}
      <div className="mt-3 grid gap-x-8 gap-y-3 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.8fr)] md:items-end">
        <div className="min-w-0">
          <p className="text-[0.875rem] font-semibold text-tinta">{t('Cada tabla se compara contigo')}</p>
          <ControlEstatura className="mt-1 md:min-h-12 [&>label]:text-tinta" />
        </div>
        <button
          type="button"
          aria-expanded={abierto}
          aria-controls="asistente-peso asistente-nivel"
          onClick={alternar}
          className="flex min-h-11 items-center justify-between gap-3 border-t border-tinta/20 pt-2 text-left text-[0.9375rem] font-bold text-tinta md:hidden"
        >
          {t('Según tu peso y tu nivel')}
          <svg aria-hidden="true" viewBox="0 0 12 12" className={`h-3.5 w-3.5 shrink-0 transition-transform ${abierto ? 'rotate-180' : ''}`}>
            <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div id="asistente-peso" className={`min-w-0 md:block ${abierto ? '' : 'hidden'}`}>
          <label htmlFor="kg" className="block text-[0.875rem] font-semibold text-tinta">{t('Peso')}</label>
          <div className="mt-1 flex items-center gap-2">
            <input
              id="kg"
              type="number"
              inputMode="numeric"
              className={`${campo.replace('mt-2 ', '')} min-w-0`}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder={u === 'imperial' ? t('Ej. 165') : t('Ej. 75')}
            />
            <SelectorUnidades metrico="kg" imperial="lb" />
          </div>
        </div>
        <div id="asistente-nivel" className={`min-w-0 md:block ${abierto ? '' : 'hidden'}`}>
          <label htmlFor="nivel-kg" className="block text-[0.875rem] font-semibold text-tinta">{t('Tu nivel')}</label>
          <select id="nivel-kg" className={campo.replace('mt-2', 'mt-1')} value={nivel} onChange={(e) => setNivel(e.target.value as typeof nivel)}>
            {NIVELES.map((n) => <option key={n} value={n}>{t(n)}</option>)}
          </select>
        </div>
      </div>
      <div className={`mt-3 min-h-11 flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[0.9375rem] text-tinta md:flex ${abierto ? 'flex' : 'hidden'}`} aria-live="polite">
        {rango ? (
          <>
            <p className="font-semibold leading-snug">
              {t('Para {kg} kg en nivel {nivel} recomendamos entre {min} L y {max} L.')
                .replace('{kg} kg', pesoMostrado)
                .replace('{nivel}', t(nivel).toLowerCase())
                .replace('{min}', String(rango.min))
                .replace('{max}', String(rango.max))}
            </p>
            <button
              type="button"
              onClick={() => onAplicar(rango.min, rango.max)}
              className="inline-flex min-h-11 items-center rounded-md bg-tinta px-5 font-bold text-arena hover:bg-tinta/85"
            >
              {t('Ver las que me sirven')}
            </button>
          </>
        ) : (
          <p>
            {!texto
              ? `${t('Escribe tu peso y te mostramos las tablas que te sirven.')} ${t('Los litros (L) son el volumen de la tabla: más litros, más flota y más fácil es remar y pararse.')}`
              : u === 'imperial'
                ? t('Ingresa un peso entre 77 y 330 lb.')
                : t('Ingresa un peso entre 35 y 150 kg.')}
          </p>
        )}
      </div>
    </div>
  );
}

export default function TablasPage() {
  const { t } = useIdioma();
  const [params, setParams] = useSearchParams();
  // En el celular, los filtros de detalle y la calculadora de litros van plegados (ocupaban casi dos
  // pantallas antes de la primera tabla); en escritorio siempre están a la vista
  const [masFiltros, setMasFiltros] = useState(false);
  const [asistente, setAsistente] = useState(false);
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

  // De la más corta a la más larga, como se leen sobre la regla.
  const tablas = useMemo(() => {
    const min = Number(lmin) || 0;
    const max = Number(lmax) || Infinity;
    return TABLAS.filter((tb) => {
      if (categoriaParam && tb.categoria !== categoriaParam) return false;
      if (nivel !== 'Todos' && tb.nivel !== nivel && tb.nivel !== 'Todos') return false;
      if (q && !`${tb.nombre} ${tb.largo} ${tb.descripcion} ${tb.categoria}`.toLowerCase().includes(q.toLowerCase())) return false;
      if (tb.litros < min || tb.litros > max) return false;
      return true;
    }).sort((a, b) => a.largoCm - b.largoCm);
  }, [nivel, q, categoriaParam, lmin, lmax]);

  const categoria = CATEGORIAS.find((c) => c.id === categoriaParam);
  const hayFiltros = !!(categoriaParam || q || nivel !== 'Todos' || lmin || lmax);
  // los filtros que quedan plegados en el celular (la categoría siempre se ve)
  const activosDetalle = [q, nivel !== 'Todos' ? nivel : '', lmin || lmax].filter(Boolean).length;

  // Fila de categorías: va en el panel en escritorio y en la barra pegada en el celular
  const categorias = (clase: string, pista?: string) => (
    <div role="group" data-pista={pista} aria-label={t('Categorías')} className={`${pista ? 'pista-desliza' : ''} -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] ${clase}`}>
      {[{ id: '', n: TABLAS.length }, ...CATEGORIAS.map((c) => ({ id: c.id, n: TABLAS.filter((tb) => tb.categoria === c.id).length }))].map((c) => {
        const activa = (categoriaParam ?? '') === c.id;
        return (
          <button
            key={c.id || 'todas'}
            type="button"
            aria-pressed={activa}
            onClick={() => fijar('categoria', c.id)}
            className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md border px-4 text-[0.9375rem] font-bold transition-colors ${activa ? 'border-tinta bg-tinta text-arena' : 'border-linea text-tinta hover:border-tinta'}`}
          >
            {c.id ? t(c.id) : t('Todas')}
            <span className={`text-[0.8125rem] ${activa ? 'text-arena/75' : 'text-roca'}`}>{c.n}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Encabezado: todo el quiver de pie, a escala (en vez de una foto difuminada) */}
      <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-6 md:pb-16 md:pt-8">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-end">
        <div>
          <Titulo as="h1">{t('Elige tu tabla')}</Titulo>
          <p className="mt-3 max-w-2xl text-roca">{t('Medidas en centímetros, con su equivalente en pies y pulgadas.')}</p>
        </div>
        {/* En el celular no va: la lista de abajo ya las muestra a escala y así se llega antes */}
        <div className="hidden min-w-0 md:block"><QuiverDePie /></div>
      </div>

      {/* Celular: barra de categorías pegada bajo el menú mientras se baja por las tablas (se cambia de
          categoría sin volver arriba), con el botón de filtros y cuántos hay activos */}
      <div className="sticky top-[4.25rem] z-20 [@media(max-height:500px)]:static -mx-4 mt-4 flex items-center gap-2 border-b border-linea bg-arena px-4 py-2 md:hidden">
        {categorias('min-w-0 flex-1', 'categorias')}
        <button
          type="button"
          aria-expanded={masFiltros}
          aria-controls="panel-filtros"
          aria-label={activosDetalle > 0 ? `${t('Filtros')}: ${activosDetalle}` : t('Filtros')}
          onClick={() => {
            const abrir = !masFiltros;
            setMasFiltros(abrir);
            if (abrir) requestAnimationFrame(() => document.getElementById('panel-filtros')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
          }}
          className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors ${masFiltros ? 'border-tinta bg-tinta text-arena' : 'border-linea text-tinta'}`}
        >
          <SlidersHorizontal size={19} strokeWidth={2.2} aria-hidden="true" />
          {activosDetalle > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-md bg-copihue px-1 text-[0.8125rem] font-bold text-espuma" aria-hidden="true">{activosDetalle}</span>
          )}
        </button>
      </div>

      {/* Filtros: categoría como botones; búsqueda, nivel, volumen y tu estatura. En el celular el panel
          solo se abre con el botón de la barra (las categorías ya van en ella) */}
      <div id="panel-filtros" className={`mt-4 scroll-mt-36 rounded-md bg-espuma p-4 md:mt-8 md:block md:p-4 ${masFiltros ? '' : 'hidden'}`}>
        <div className="hidden items-center gap-3 md:flex">
          {categorias('min-w-0 flex-1 !pb-0', undefined)}
          <button
            type="button"
            aria-expanded={masFiltros}
            aria-controls="filtros-detalle"
            onClick={() => setMasFiltros((v) => !v)}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md px-3 text-[0.9375rem] font-bold text-tinta hover:bg-arena"
          >
            <SlidersHorizontal size={18} strokeWidth={2.2} aria-hidden="true" />
            {masFiltros ? t('Menos filtros') : t('Más filtros')}{activosDetalle > 0 ? ` (${activosDetalle})` : ''}
          </button>
        </div>
        <div id="filtros-detalle" className={`grid gap-4 sm:grid-cols-2 md:mt-4 md:grid-cols-3 ${masFiltros ? '' : 'md:hidden'}`}>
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
        </div>
      </div>

      <div className="mt-4">
        <AsistenteLitros abierto={asistente} alternar={() => setAsistente((v) => !v)} onAplicar={aplicarRecomendacion} />
      </div>

      <div id="resultados" className="mt-6 md:mt-10 scroll-mt-32">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-3 md:mb-6">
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
          <ReglaCatalogo tablas={tablas} />
        )}
      </div>
    </div>
    </>
  );
}
