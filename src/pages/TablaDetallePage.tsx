import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { agregarAlCarrito } from '../lib/carrito';
import { NEGOCIO, TABLAS } from '../data';
import { calcularArriendo } from '../lib/precios';
import { contarSuperpuestos, fechaFinDe, hoyISO } from '../lib/reservas';
import { btnPrimario, btnSecundario, campo, Etiqueta, Migaja, PanelTabla } from '../components/ui';
import { useIdioma } from '../i18n/idioma';

export default function TablaDetallePage() {
  const { t, precio } = useIdioma();
  const { slug } = useParams();
  const tabla = TABLAS.find((tb) => tb.slug === slug);

  const [modo, setModo] = useState<'medio' | 'dias'>('dias');
  const [dias, setDias] = useState(2);
  const [inicio, setInicio] = useState(hoyISO());
  const [traje, setTraje] = useState(false);
  const [botines, setBotines] = useState(false);
  const [agregado, setAgregado] = useState(false);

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

  const especificaciones: [string, string][] = [
    [t('Largo'), `${tabla.largoCm} cm (${tabla.largo})`],
    [t('Ancho'), `${tabla.anchoCm} cm (${tabla.ancho})`],
    [t('Grosor'), `${tabla.grosorCm} cm (${tabla.grosor})`],
    [t('Volumen'), `${tabla.litros} L`],
    [t('Quillas'), tabla.quillas],
    [t('Ola ideal'), t(tabla.olaIdeal)],
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 pb-32 pt-10 md:py-16 lg:pb-16">
      <Migaja items={[{ to: '/', label: 'Inicio' }, { to: '/tablas', label: 'Arriendo de tablas' }, { label: tabla.nombre }]} />

      <div className="mt-8 grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <PanelTabla tabla={tabla} altura="h-72 md:h-96" />
          <p className="mt-2 text-[0.75rem] text-roca">{t('Foto de ejemplo: no corresponde al modelo exacto. Reemplazar por fotografía de la tabla.')}</p>

          <Etiqueta>{tabla.categoria} · {t(tabla.nivel)}</Etiqueta>
          <h1 className="mt-3 font-display text-[2.25rem] font-bold leading-[1.08] tracking-[-0.02em] md:text-[2.75rem]">{tabla.nombre}</h1>
          <p className="mt-5 text-[1.0625rem] text-roca">{t(tabla.descripcion)}</p>
          <p className="mt-4 border-l-2 border-cochayuyo pl-4 italic text-tinta">{t(tabla.sensacion)}</p>

          <h2 className="mt-12 font-display text-[1.5rem] font-bold">{t('Especificaciones')}</h2>
          <dl className="mt-5 grid grid-cols-1 border-t border-linea sm:grid-cols-2">
            {especificaciones.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-linea py-3">
                <dt className="text-[0.875rem] font-semibold text-roca">{k}</dt>
                <dd className="text-right text-[0.9375rem] text-tinta">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-roca">
            {t('Cuidado: enjuaga la tabla con agua dulce después de cada sesión y guárdala a la sombra. Pequeños golpes en el arriendo son normales.')}
          </p>
        </div>

        {/* Calculadora de arriendo */}
        <aside id="calculadora" className="scroll-mt-24 lg:sticky lg:top-24 lg:self-start">
          <div className="border border-tinta bg-espuma p-6">
            <h2 className="font-display text-[1.25rem] font-bold">{t('Arrienda esta tabla')}</h2>

            <fieldset className="mt-6">
              <legend className="text-[0.875rem] font-semibold text-roca">{t('Modalidad')}</legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {([['dias', 'Por días'], ['medio', 'Medio día']] as const).map(([v, l]) => (
                  <label key={v} className={`flex min-h-12 cursor-pointer items-center justify-center border text-[0.9375rem] font-semibold ${modo === v ? 'border-tinta bg-tinta text-arena' : 'border-linea hover:bg-arena-profunda'}`}>
                    <input type="radio" name="modo" value={v} checked={modo === v} onChange={() => setModo(v)} className="sr-only" />
                    {t(l)}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-5 grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="inicio" className="text-[0.875rem] font-semibold text-roca">{t('Fecha de inicio')}</label>
                <input id="inicio" type="date" min={hoyISO()} value={inicio} onChange={(e) => setInicio(e.target.value)} className={campo} />
              </div>
              <div>
                <label htmlFor="dias" className="text-[0.875rem] font-semibold text-roca">{t('Días')}</label>
                <input id="dias" type="number" min={1} max={7} disabled={modo === 'medio'} value={modo === 'medio' ? 1 : dias} onChange={(e) => setDias(Math.min(7, Math.max(1, Number(e.target.value) || 1)))} className={campo} />
              </div>
            </div>

            <p className={`mt-4 text-[0.875rem] font-semibold ${libres > 0 ? 'text-ok' : 'text-peligro'}`} aria-live="polite">
              {libres > 0
                ? t('Disponible para esas fechas: {libres} de {stock} unidades').replace('{libres}', String(libres)).replace('{stock}', String(tabla.stock))
                : t('Sin unidades para esas fechas. Prueba otro rango.')}
            </p>

            <fieldset className="mt-6 space-y-3">
              <legend className="text-[0.875rem] font-semibold text-roca">{t('Equipamiento')}</legend>
              <label className="flex min-h-12 cursor-pointer items-center gap-3 text-[0.9375rem]">
                <input type="checkbox" checked={traje} onChange={(e) => setTraje(e.target.checked)} className="h-5 w-5 accent-tinta" />
                {t('Traje 4/3 mm sellado')} · {precio(NEGOCIO.precioTrajeDia)} {t('por día')}
              </label>
              <label className="flex min-h-12 cursor-pointer items-center gap-3 text-[0.9375rem]">
                <input type="checkbox" checked={botines} onChange={(e) => setBotines(e.target.checked)} className="h-5 w-5 accent-tinta" />
                {t('Botines de agua fría')} · {precio(NEGOCIO.precioBotinesDia)} {t('por día')}
              </label>
            </fieldset>

            <dl className="mt-6 space-y-2 border-t border-linea pt-5 text-[0.9375rem]">
              <div className="flex justify-between"><dt>{t('Tabla')}</dt><dd>{precio(desglose.base)}</dd></div>
              {desglose.descuentoPct > 0 && (
                <div className="flex justify-between text-ok"><dt>{t('Descuento')} {desglose.descuentoPct}%</dt><dd>−{precio(desglose.descuento)}</dd></div>
              )}
              {traje && <div className="flex justify-between"><dt>{t('Traje')}</dt><dd>{precio(desglose.traje)}</dd></div>}
              {botines && <div className="flex justify-between"><dt>{t('Botines')}</dt><dd>{precio(desglose.botines)}</dd></div>}
              <div className="flex justify-between border-t border-tinta pt-3 text-[1.0625rem] font-semibold">
                <dt>{t('Total')}</dt>
                <dd>{precio(desglose.total)}</dd>
              </div>
            </dl>
            <p className="mt-2 text-[0.75rem] text-roca">{t('Valores ilustrativos. Se paga en el local.')}</p>

            <button
              type="button"
              disabled={libres <= 0}
              onClick={() => {
                agregarAlCarrito({ slug: tabla.slug, modo, dias: desglose.dias, inicio, traje, talla: '', botines });
                setAgregado(true);
              }}
              className={`${btnSecundario} mt-3 w-full disabled:opacity-50`}
            >
              {agregado ? t('Agregado al carrito') : t('Agregar al carrito')}
            </button>
            {agregado && (
              <Link to="/carrito" className="mt-2 block text-center text-[0.875rem] font-semibold underline underline-offset-4">{t('Ver carrito')}</Link>
            )}

            <Link
              to={`/reservar?${queryReserva.toString()}`}
              aria-disabled={libres <= 0}
              onClick={(e) => { if (libres <= 0) e.preventDefault(); }}
              className={`${btnPrimario} mt-6 w-full ${libres <= 0 ? 'pointer-events-none opacity-50' : ''}`}
            >
              {t('Continuar con la reserva')}
            </Link>
          </div>
          <p className="mt-4 text-[0.875rem] text-roca">{t('Ruta de retiro: Costa de ejemplo. Descuentos: 10 % desde 3 días y 20 % desde 7 días.')}</p>
        </aside>
      </div>

      {/* Barra inferior fija en móvil */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-tinta bg-arena px-4 py-3 lg:hidden">
        <div>
          <p className="text-[0.75rem] text-roca">{modo === 'medio' ? t('Medio día') : `${desglose.dias} ${t('día(s)')}`}</p>
          <p className="text-[1.0625rem] font-semibold">{precio(desglose.total)}</p>
        </div>
        <a href="#calculadora" className={btnPrimario}>{t('Elegir fechas')}</a>
      </div>
    </div>
  );
}
