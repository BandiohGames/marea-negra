import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { TABLAS, type Categoria, type Nivel } from '../data';
import { rangoLitros } from '../lib/precios';
import { campo, EstadoVacio, Etiqueta, Migaja, TarjetaTabla, Titulo } from '../components/ui';

const CATEGORIAS: Categoria[] = ['Softboard', 'Mid-Length', 'Fish', 'Shortboard', 'Longboard'];
const NIVELES: Nivel[] = ['Principiante', 'Intermedio', 'Avanzado'];

type Volumen = 'todos' | 'menos35' | '35a50' | 'mas50';

function AsistenteLitros() {
  const [kg, setKg] = useState('');
  const [nivel, setNivel] = useState<'Principiante' | 'Intermedio' | 'Avanzado'>('Principiante');
  const peso = Number(kg);
  const valido = peso >= 35 && peso <= 150;

  return (
    <div className="border border-linea bg-espuma p-6">
      <h2 className="font-display text-[1.125rem] font-bold">¿Qué tabla me corresponde?</h2>
      <p className="mt-1 text-[0.9375rem] text-roca">Un cálculo orientativo según tu peso y nivel.</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="kg" className="font-mono text-[0.8125rem] uppercase text-roca">Peso (kg)</label>
          <input id="kg" type="number" inputMode="numeric" min={35} max={150} className={campo} value={kg} onChange={(e) => setKg(e.target.value)} placeholder="Ej. 75" />
        </div>
        <div>
          <label htmlFor="nivel-kg" className="font-mono text-[0.8125rem] uppercase text-roca">Tu nivel</label>
          <select id="nivel-kg" className={campo} value={nivel} onChange={(e) => setNivel(e.target.value as typeof nivel)}>
            {NIVELES.map((n) => <option key={n}>{n}</option>)}
          </select>
        </div>
      </div>
      <p className="mt-5 min-h-[1.5rem] text-[1rem] text-basalto" aria-live="polite">
        {valido
          ? `Para ${peso} kg en nivel ${nivel.toLowerCase()} recomendamos entre ${rangoLitros(peso, nivel).min} L y ${rangoLitros(peso, nivel).max} L.`
          : kg ? 'Ingresa un peso entre 35 y 150 kg.' : ''}
      </p>
    </div>
  );
}

export default function TablasPage() {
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
    const filtrada = TABLAS.filter((t) => {
      if (nivel !== 'Todos' && t.nivel !== nivel && t.nivel !== 'Todos') return false;
      if (categoria !== 'Todas' && t.categoria !== categoria) return false;
      if (q && !`${t.nombre} ${t.descripcion} ${t.categoria}`.toLowerCase().includes(q.toLowerCase())) return false;
      if (volumen === 'menos35' && t.litros >= 35) return false;
      if (volumen === '35a50' && (t.litros < 35 || t.litros > 50)) return false;
      if (volumen === 'mas50' && t.litros <= 50) return false;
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
      <Etiqueta>Quiver en arriendo</Etiqueta>
      <Titulo className="mt-3">Elige tu tabla</Titulo>
      <p className="mt-3 max-w-2xl text-roca">Precios en CLP por medio día o por día completo. Los precios son ilustrativos para esta demostración.</p>

      <div className="mt-10 grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside aria-label="Filtros" className="space-y-6">
          <div>
            <label htmlFor="buscar" className="font-mono text-[0.8125rem] uppercase text-roca">Buscar</label>
            <input id="buscar" type="search" className={campo} value={q} onChange={(e) => fijar('q', e.target.value)} placeholder="Ej. fish" />
          </div>
          <div>
            <label htmlFor="cat" className="font-mono text-[0.8125rem] uppercase text-roca">Categoría</label>
            <select id="cat" className={campo} value={categoria} onChange={(e) => fijar('categoria', e.target.value)}>
              <option>Todas</option>
              {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="niv" className="font-mono text-[0.8125rem] uppercase text-roca">Nivel</label>
            <select id="niv" className={campo} value={nivel} onChange={(e) => fijar('nivel', e.target.value)}>
              <option>Todos</option>
              {NIVELES.map((n) => <option key={n}>{n}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="vol" className="font-mono text-[0.8125rem] uppercase text-roca">Volumen</label>
            <select id="vol" className={campo} value={volumen} onChange={(e) => setVolumen(e.target.value as Volumen)}>
              <option value="todos">Todos</option>
              <option value="menos35">Menos de 35 L</option>
              <option value="35a50">35 L a 50 L</option>
              <option value="mas50">Más de 50 L</option>
            </select>
          </div>
          <div>
            <label htmlFor="orden" className="font-mono text-[0.8125rem] uppercase text-roca">Ordenar por</label>
            <select id="orden" className={campo} value={orden} onChange={(e) => setOrden(e.target.value as typeof orden)}>
              <option value="nombre">Nombre</option>
              <option value="precio">Precio</option>
              <option value="litros">Litros</option>
            </select>
          </div>
          <AsistenteLitros />
        </aside>

        <div>
          <p className="mb-5 font-mono text-[0.8125rem] text-roca" aria-live="polite">
            {lista.length} {lista.length === 1 ? 'tabla' : 'tablas'} encontradas
          </p>
          {lista.length === 0 ? (
            <EstadoVacio titulo="No hay tablas con esos filtros" texto="Prueba quitando algún filtro o cambiando el volumen." />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {lista.map((t) => <TarjetaTabla key={t.slug} tabla={t} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
