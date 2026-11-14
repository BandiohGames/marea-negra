import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { NEGOCIO, TABLAS } from '../data';
import { calcularArriendo, formatoClp } from '../lib/precios';
import { contarSuperpuestos, fechaFinDe, hoyISO } from '../lib/reservas';
import { btnPrimario, campo, Etiqueta, Migaja, PanelTabla } from '../components/ui';

export default function TablaDetallePage() {
  const { slug } = useParams();
  const tabla = TABLAS.find((t) => t.slug === slug);

  const [modo, setModo] = useState<'medio' | 'dias'>('dias');
  const [dias, setDias] = useState(2);
  const [inicio, setInicio] = useState(hoyISO());
  const [traje, setTraje] = useState(false);
  const [botines, setBotines] = useState(false);

  if (!tabla) return <Navigate to="/tablas" replace />;

  const desglose = calcularArriendo(tabla, { modo, dias, traje, botines });
  const fin = modo === 'medio' ? inicio : fechaFinDe(inicio, desglose.dias);
  const ocupadas = contarSuperpuestos(tabla.slug, 'arriendo', inicio, fin);
  const libres = tabla.stock - ocupadas;

  const queryReserva = new URLSearchParams({
    tipo: 'arriendo',
    ref: tabla.slug,
    modo,
    dias: String(desglose.dias),
    inicio,
    traje: traje ? '1' : '0',
    botines: botines ? '1' : '0',
  });

  return (
    <div className="mx-auto max-w-6xl px-4 pb-32 pt-10 md:py-16 lg:pb-16">
      <Migaja items={[{ to: '/', label: 'Inicio' }, { to: '/tablas', label: 'Arriendo de tablas' }, { label: tabla.nombre }]} />

      <div className="mt-8 grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <PanelTabla tabla={tabla} altura="h-72 md:h-96" />
          <p className="mt-2 font-mono text-[0.75rem] text-roca">Ilustración de ejemplo. Reemplazar por fotografía de la tabla.</p>

          <Etiqueta>{tabla.categoria} · {tabla.nivel}</Etiqueta>
          <h1 className="mt-3 font-display text-[2rem] font-bold leading-[1.12] tracking-[-0.02em] md:text-[2.75rem]">{tabla.nombre}</h1>
          <p className="mt-5 text-[1.0625rem] text-roca">{tabla.descripcion}</p>
          <p className="mt-4 border-l-2 border-kelp pl-4 italic text-basalto">{tabla.sensacion}</p>

          <h2 className="mt-12 font-display text-[1.5rem] font-bold">Especificaciones</h2>
          <dl className="mt-5 grid grid-cols-1 border-t border-linea sm:grid-cols-2">
            {[
              ['Largo', tabla.largo],
              ['Ancho', tabla.ancho],
              ['Grosor', tabla.grosor],
              ['Volumen', `${tabla.litros} L`],
              ['Quillas', tabla.quillas],
              ['Ola ideal', tabla.olaIdeal],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-linea py-3">
                <dt className="font-mono text-[0.8125rem] uppercase text-roca">{k}</dt>
                <dd className="text-right font-mono text-[0.9375rem] text-basalto">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-roca">
            Cuidado: enjuaga la tabla con agua dulce después de cada sesión y guárdala a la sombra. Pequeños golpes en el arriendo son normales.
          </p>
        </div>

        {/* Calculadora de arriendo */}
        <aside id="calculadora" className="scroll-mt-24 lg:sticky lg:top-24 lg:self-start">
          <div className="border border-basalto bg-espuma p-6">
            <h2 className="font-display text-[1.25rem] font-bold">Arrienda esta tabla</h2>

            <fieldset className="mt-6">
              <legend className="font-mono text-[0.8125rem] uppercase text-roca">Modalidad</legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {([['dias', 'Por días'], ['medio', 'Medio día']] as const).map(([v, l]) => (
                  <label key={v} className={`flex min-h-12 cursor-pointer items-center justify-center border text-[0.9375rem] font-semibold ${modo === v ? 'border-basalto bg-basalto text-arena' : 'border-linea hover:bg-piedra'}`}>
                    <input type="radio" name="modo" value={v} checked={modo === v} onChange={() => setModo(v)} className="sr-only" />
                    {l}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-5 grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="inicio" className="font-mono text-[0.8125rem] uppercase text-roca">Fecha de inicio</label>
                <input id="inicio" type="date" min={hoyISO()} value={inicio} onChange={(e) => setInicio(e.target.value)} className={campo} />
              </div>
              <div>
                <label htmlFor="dias" className="font-mono text-[0.8125rem] uppercase text-roca">Días</label>
                <input id="dias" type="number" min={1} max={7} disabled={modo === 'medio'} value={modo === 'medio' ? 1 : dias} onChange={(e) => setDias(Number(e.target.value))} className={campo} />
              </div>
            </div>

            <p className={`mt-4 font-mono text-[0.8125rem] ${libres > 0 ? 'text-ok' : 'text-peligro'}`} aria-live="polite">
              {libres > 0
                ? `Disponible para esas fechas: ${libres} de ${tabla.stock} unidades`
                : 'Sin unidades para esas fechas. Prueba otro rango.'}
            </p>

            <fieldset className="mt-6 space-y-3">
              <legend className="font-mono text-[0.8125rem] uppercase text-roca">Equipamiento</legend>
              <label className="flex min-h-12 cursor-pointer items-center gap-3 text-[0.9375rem]">
                <input type="checkbox" checked={traje} onChange={(e) => setTraje(e.target.checked)} className="h-5 w-5 accent-basalto" />
                Traje 4/3 mm sellado · {formatoClp.format(NEGOCIO.precioTrajeDia)} por día
              </label>
              <label className="flex min-h-12 cursor-pointer items-center gap-3 text-[0.9375rem]">
                <input type="checkbox" checked={botines} onChange={(e) => setBotines(e.target.checked)} className="h-5 w-5 accent-basalto" />
                Botines de agua fría · {formatoClp.format(NEGOCIO.precioBotinesDia)} por día
              </label>
            </fieldset>

            <dl className="mt-6 space-y-2 border-t border-linea pt-5 font-mono text-[0.875rem]">
              <div className="flex justify-between"><dt>Tabla</dt><dd>{formatoClp.format(desglose.base)}</dd></div>
              {desglose.descuentoPct > 0 && (
                <div className="flex justify-between text-ok"><dt>Descuento {desglose.descuentoPct}%</dt><dd>−{formatoClp.format(desglose.descuento)}</dd></div>
              )}
              {traje && <div className="flex justify-between"><dt>Traje</dt><dd>{formatoClp.format(desglose.traje)}</dd></div>}
              {botines && <div className="flex justify-between"><dt>Botines</dt><dd>{formatoClp.format(desglose.botines)}</dd></div>}
              <div className="flex justify-between border-t border-basalto pt-3 text-[1.0625rem] font-semibold">
                <dt>Total</dt>
                <dd>{formatoClp.format(desglose.total)}</dd>
              </div>
            </dl>
            <p className="mt-2 font-mono text-[0.75rem] text-roca">Valores ilustrativos. Se paga en el local.</p>

            <Link
              to={`/reservar?${queryReserva.toString()}`}
              aria-disabled={libres <= 0}
              onClick={(e) => { if (libres <= 0) e.preventDefault(); }}
              className={`${btnPrimario} mt-6 w-full ${libres <= 0 ? 'pointer-events-none opacity-50' : ''}`}
            >
              Continuar con la reserva
            </Link>
          </div>
          <p className="mt-4 text-[0.875rem] text-roca">Ruta de retiro: La Puntilla, Pichilemu. Descuentos: 10 % desde 3 días y 20 % desde 7 días.</p>
        </aside>
      </div>

      {/* Barra inferior fija en móvil */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-basalto bg-arena px-4 py-3 lg:hidden">
        <div>
          <p className="font-mono text-[0.75rem] text-roca">{modo === 'medio' ? 'Medio día' : `${desglose.dias} día(s)`}</p>
          <p className="font-mono text-[1.0625rem] font-semibold">{formatoClp.format(desglose.total)}</p>
        </div>
        <a href="#calculadora" className={btnPrimario}>Elegir fechas</a>
      </div>

    </div>
  );
}
