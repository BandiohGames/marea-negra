import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import { agregarAlCarrito } from '../lib/carrito';
import { NEGOCIO, TABLAS, type Tabla } from '../data';
import { calcularArriendo } from '../lib/precios';
import { fechaFinDe, hoyISO, unidadesLibres } from '../lib/reservas';
import { useDisponibilidad } from '../lib/disponibilidad';
import { enlaceWhatsApp } from '../lib/whatsapp';
import { btnPrimario, btnSecundario, btnTexto, campo, Comparacion, Contador, ControlEstatura, Etiqueta, etiquetaCampo, panel, Segmentos } from '../components/ui';
import { Miniatura, SiluetaHorizontal, TuYLaTabla } from '../components/Silueta';
import { useEstatura } from '../lib/estatura';
import { ReglaCatalogo } from '../components/ReglaCatalogo';
import { Galeria } from '../components/Galeria';
import { useIdioma } from '../i18n/idioma';
import { useNombreTabla } from '../lib/estatura';
import { IconoWhatsApp } from '../components/IconoWhatsApp';

const TALLAS = ['XS', 'S', 'M', 'L', 'XL'];

export default function TablaDetallePage() {
  const { t, precio, num, pct, locale } = useIdioma();
  const nombreDe = useNombreTabla();
  const estatura = useEstatura();
  const { slug } = useParams();
  const tabla = TABLAS.find((tb) => tb.slug === slug);
  const disponibilidad = useDisponibilidad();

  const [modo, setModo] = useState<'medio' | 'dias'>('dias');
  // Se guarda junto al slug para que al cambiar de tabla no quede un diseño de la anterior.
  const [eleccion, setEleccion] = useState('');
  const [dias, setDias] = useState(1);
  const [inicio, setInicio] = useState(hoyISO());
  const [traje, setTraje] = useState(false);
  const [talla, setTalla] = useState('');
  const [botines, setBotines] = useState(false);
  const [agregadoClave, setAgregadoClave] = useState('');
  const [resultado, setResultado] = useState<'agregado' | 'ya-estaba'>('agregado');
  const [calcVisible, setCalcVisible] = useState(false);
  const calcRef = useRef<HTMLElement>(null);

  // La barra inferior del móvil se oculta cuando la calculadora ya está a la vista.
  useEffect(() => {
    const el = calcRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => setCalcVisible(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, [tabla]);

  if (!tabla) return <Navigate to="/tablas" replace />;

  const fechaValida = !!inicio && inicio >= hoyISO();
  const desglose = calcularArriendo(tabla, { modo, dias, traje, botines });
  const fin = modo === 'medio' ? inicio : fechaFinDe(inicio, desglose.dias);
  const libresIds = fechaValida ? unidadesLibres(disponibilidad.datos.ocupadas, tabla.slug, inicio, fin) : tabla.unidades.map((u) => u.id);
  const libres = libresIds.length;
  const [slugElegido, idElegido] = eleccion.split(':');
  const unidad =
    (slugElegido === tabla.slug && tabla.unidades.find((u) => u.id === idElegido)) ||
    tabla.unidades.find((u) => libresIds.includes(u.id)) ||
    tabla.unidades[0];
  const unidadLibre = libresIds.includes(unidad.id);
  // Ocupada: en vez de mandar a probar fechas a ciegas, se busca el próximo día libre
  const proxima = fechaValida && disponibilidad.estado === 'listo' && libres === 0
    ? Array.from({ length: 60 }, (_, i) => fechaFinDe(inicio, i + 2))
        .find((f) => unidadesLibres(disponibilidad.datos.ocupadas, tabla.slug, f, modo === 'medio' ? f : fechaFinDe(f, desglose.dias)).length > 0)
    : undefined;
  const clave = [tabla.slug, unidad.id, modo, desglose.dias, inicio, traje, talla, botines].join('|');
  const agregado = agregadoClave === clave;
  const puedeAgregar = fechaValida && libres > 0 && unidadLibre && (!traje || !!talla);

  const fechaLarga = (iso: string) => {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });
  };

  const queryReserva = new URLSearchParams({
    tipo: 'arriendo',
    ref: tabla.slug,
    unidad: unidad.id,
    modo,
    dias: String(desglose.dias),
    inicio,
    traje: traje ? '1' : '0',
    botines: botines ? '1' : '0',
  });

  const mensaje = t('Hola, quiero consultar por la {tabla} desde el {fecha}, {duracion}.')
    .replace('{tabla}', `${tabla.nombre} (${t(unidad.nombre)})`)
    .replace('{fecha}', fechaValida ? fechaLarga(inicio) : inicio)
    .replace('{duracion}', modo === 'medio' ? t('medio día') : `${desglose.dias} ${t((desglose.dias) === 1 ? 'día' : 'días')}`);

  const especificaciones: [string, string][] = [
    [t('Largo'), `${tabla.largoCm} cm (${tabla.largo})`],
    [t('Ancho'), `${tabla.anchoCm} cm (${tabla.ancho})`],
    [t('Grosor'), `${num(tabla.grosorCm)} cm (${tabla.grosor})`],
    [t('Volumen'), `${num(tabla.litros)} L`],
    [t('Quillas'), t(tabla.quillas)],
    [t('Ola ideal'), t(tabla.olaIdeal)],
  ];

  // Primero las de su mismo tipo; después, las de otro tipo con casi el mismo volumen (hasta 10 litros de
  // diferencia). Las infantiles, solo entre ellas.
  const lejania = (tb: Tabla) => (tb.categoria === tabla.categoria ? 0 : 1000) + Math.abs(tb.litros - tabla.litros);
  const parecidas = TABLAS.filter((tb) => tb.slug !== tabla.slug && (tb.categoria === 'Infantil') === (tabla.categoria === 'Infantil'))
    .filter((tb) => tb.categoria === tabla.categoria || Math.abs(tb.litros - tabla.litros) <= 10)
    .sort((a, b) => lejania(a) - lejania(b))
    .slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-32 pt-8 md:pt-12 lg:pb-20">

      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[1.2fr_0.8fr]">
        {/* Encabezado */}
        <div className="min-w-0 lg:col-start-1">
          <Etiqueta>{t(tabla.categoria)}, {t('nivel')} {t(tabla.nivel).toLowerCase()}</Etiqueta>
          <h1 className="ancho-max mt-2 text-[2.25rem] font-black leading-[1] tracking-[-0.03em] md:text-[3.25rem]">{nombreDe(tabla)}</h1>
          <p className="mt-4 max-w-xl text-[1.0625rem] text-roca">{t(tabla.descripcion)}</p>
          <div className="mt-6">
            <Galeria tabla={tabla} unidadId={unidad.id} libres={libresIds} onElegir={(id) => setEleccion(`${tabla.slug}:${id}`)} />
          </div>
        </div>

        {/* Calculadora */}
        <aside ref={calcRef} id="calculadora" className="min-w-0 scroll-mt-28 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start" aria-label={t('Arrienda esta tabla')}>
          <div className={`p-5 md:p-6 ${panel} border-tinta`}>
            <h2 className="font-display text-[1.25rem] font-extrabold">{t('Arrienda esta tabla')}</h2>
            <div className="mt-3 flex items-center gap-3 rounded-md bg-arena p-2">
              <Miniatura tabla={tabla} unidad={unidad} className="h-16 w-16 bg-espuma" />
              <p className="text-[0.9375rem] leading-tight">
                <span className="block text-[0.8125rem] text-roca">{t('Diseño elegido')}</span>
                <span className="font-bold">{t(unidad.nombre)}</span>
              </p>
            </div>

            <div className="mt-5">
              <span className={etiquetaCampo}>{t('Modalidad')}</span>
              <Segmentos nombre="modo" valor={modo} opciones={[['dias', 'Por días'], ['medio', 'Medio día']] as const} onChange={setModo} />
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div>
                <label htmlFor="inicio" className={etiquetaCampo}>{t('Fecha de inicio')}</label>
                <input id="inicio" type="date" min={hoyISO()} value={inicio} onChange={(e) => setInicio(e.target.value)} className={campo} aria-invalid={!fechaValida} />
              </div>
              {modo === 'dias' && (
                <div>
                  <span className={etiquetaCampo}>{t('Días')}</span>
                  <Contador id="dias" valor={desglose.dias} min={1} max={7} onChange={setDias} />
                </div>
              )}
            </div>

            <p className={`mt-4 text-[0.9375rem] font-semibold ${!fechaValida || libres <= 0 || !unidadLibre ? 'text-peligro' : 'text-ok'}`} aria-live="polite">
              {!fechaValida
                ? t('La fecha debe ser hoy o más adelante.')
                : disponibilidad.estado === 'cargando'
                  ? t('Revisando la disponibilidad…')
                  : disponibilidad.estado === 'error'
                  ? t('Ahora no pudimos revisar la disponibilidad. Se confirma al reservar.')
                  : libres === 0
                  ? t(proxima ? 'Ocupada en esas fechas. Este es el próximo día libre:' : 'Sin unidades para esas fechas. Prueba otro rango.')
                  : !unidadLibre
                    ? t('Ese diseño está ocupado en esas fechas. Elige otro diseño libre o cambia la fecha.')
                    : t(tabla.stock === 1 ? 'Disponible para esas fechas: {libres} de {stock} unidad' : 'Disponible para esas fechas: {libres} de {stock} unidades').replace('{libres}', String(libres)).replace('{stock}', String(tabla.stock))}
            </p>
            {proxima && (
              <button type="button" onClick={() => setInicio(proxima)} className={`${btnSecundario} mt-2 w-full`}>
                {t('Cambiar al {fecha}').replace('{fecha}', fechaLarga(proxima))}
              </button>
            )}
            {fechaValida && libres > 0 && modo === 'dias' && (
              <p className="text-[0.875rem] text-roca">{t('Devuelves el')} {fechaLarga(fin)}</p>
            )}

            <fieldset className="mt-5 space-y-1">
              <legend className={etiquetaCampo}>{t('Equipamiento')}</legend>
              <label className="flex min-h-12 cursor-pointer items-center gap-3 text-[0.9375rem]">
                <input type="checkbox" checked={traje} onChange={(e) => setTraje(e.target.checked)} className="h-5 w-5 accent-tinta" />
                <span>{t('Lycra con protección UV')} <span className="text-roca">{precio(NEGOCIO.precioTrajeDia)} {t('por día')}</span></span>
              </label>
              {traje && (
                <div className="pb-2 pl-8">
                  <label htmlFor="talla" className={etiquetaCampo}>{t('Talla de la lycra')}</label>
                  <select id="talla" className={campo} value={talla} onChange={(e) => setTalla(e.target.value)}>
                    <option value="">{t('Selecciona…')}</option>
                    {TALLAS.map((tl) => <option key={tl}>{tl}</option>)}
                  </select>
                </div>
              )}
              <label className="flex min-h-12 cursor-pointer items-center gap-3 text-[0.9375rem]">
                <input type="checkbox" checked={botines} onChange={(e) => setBotines(e.target.checked)} className="h-5 w-5 accent-tinta" />
                <span>{t('Escarpines para roca')} <span className="text-roca">{precio(NEGOCIO.precioBotinesDia)} {t('por día')}</span></span>
              </label>
            </fieldset>

            <dl className="mt-5 space-y-2 border-t border-linea pt-4 text-[0.9375rem]">
              <div className="flex justify-between"><dt>{t('Tabla')}</dt><dd className="tabular-nums">{precio(desglose.base)}</dd></div>
              {desglose.descuentoPct > 0 && (
                <div className="flex justify-between font-semibold text-ok"><dt>{t('Descuento')} {pct(desglose.descuentoPct)}</dt><dd className="tabular-nums">−{precio(desglose.descuento)}</dd></div>
              )}
              {traje && <div className="flex justify-between"><dt>{t('Lycra')}</dt><dd className="tabular-nums">{precio(desglose.traje)}</dd></div>}
              {botines && <div className="flex justify-between"><dt>{t('Escarpines')}</dt><dd className="tabular-nums">{precio(desglose.botines)}</dd></div>}
              <div className="flex items-baseline justify-between border-t border-tinta pt-3">
                <dt className="font-bold">{t('Total')}</dt>
                <dd className="text-[1.375rem] font-black tabular-nums">{precio(desglose.total)}</dd>
              </div>
            </dl>
            {modo === 'dias' && desglose.descuentoPct === 0 && (
              <p className="mt-1 text-[0.8125rem] text-roca">{t('Desde 3 días tienes 10 % de descuento en la tabla.')}</p>
            )}

            {traje && !talla && <p className="mt-4 text-[0.875rem] font-semibold text-aviso">{t('Elige la talla de la lycra para continuar.')}</p>}

            <Link
              to={`/reservar?${queryReserva.toString()}`}
              aria-disabled={!puedeAgregar}
              onClick={(e) => { if (!puedeAgregar) e.preventDefault(); }}
              className={`${btnPrimario} mt-4 w-full ${!puedeAgregar ? 'cursor-not-allowed opacity-50' : ''}`}
            >
              {t('Reservar esta tabla')}
            </Link>
            {agregado ? (
              <div className="aviso-entra mt-4 rounded-md bg-cochayuyo p-4 text-arena" role="status">
                <p className="flex items-center gap-2 font-bold">
                  <Check size={18} aria-hidden="true" /> {resultado === 'ya-estaba' ? t('Ya estaba en tu carrito: lo actualizamos.') : t('Agregada al carrito')}
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <Link to="/carrito" className="inline-flex min-h-11 items-center rounded-md bg-arena px-5 text-[0.9375rem] font-bold text-tinta hover:bg-espuma">{t('Ver carrito')}</Link>
                  <Link to="/tablas" className="inline-flex min-h-11 items-center px-2 text-[0.9375rem] font-bold text-arena underline underline-offset-4">{t('Seguir mirando tablas')}</Link>
                </div>
              </div>
            ) : (
              <button
                type="button"
                disabled={!puedeAgregar}
                onClick={() => {
                  setResultado(agregarAlCarrito({ slug: tabla.slug, unidad: unidad.id, modo, dias: desglose.dias, inicio, traje, talla, botines }));
                  setAgregadoClave(clave);
                }}
                className={`${btnSecundario} mt-3 w-full`}
              >
                {t('Agregar al carrito')}
              </button>
            )}

            <div className="mt-2 text-center">
              <a href={enlaceWhatsApp(mensaje)} target="_blank" rel="noopener noreferrer" className={`${btnTexto} text-whatsapp`}>
                <IconoWhatsApp size={20} /> {t('Preguntar por WhatsApp')}
              </a>
            </div>
            <p className="mt-1 text-center text-[0.8125rem] text-roca">{t('Se paga en el local.')}</p>
          </div>
        </aside>

        {/* Detalle */}
        <div className="min-w-0 lg:col-start-1">
          <p className="max-w-xl font-display text-[1.25rem] font-extrabold leading-snug text-tinta">{t(tabla.sensacion)}</p>

          <h2 className="mt-10 font-display text-[1.5rem] font-extrabold">{t('Especificaciones')}</h2>
          <dl className="mt-4 grid grid-cols-1 border-t border-linea sm:grid-cols-2 sm:gap-x-8">
            {especificaciones.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-linea py-3">
                <dt className="text-[0.875rem] font-semibold text-roca">{k}</dt>
                <dd className="text-right text-[0.9375rem] font-semibold text-tinta">{v}</dd>
              </div>
            ))}
          </dl>

          <h2 className="mt-10 font-display text-[1.5rem] font-extrabold">{t('Medidas a escala')}</h2>
          <div className="mt-4 grid gap-6 rounded-md bg-espuma px-4 py-6 sm:grid-cols-[auto_1fr] sm:items-end md:px-6">
            {/* Tú de pie al lado de la tabla */}
            <TuYLaTabla tabla={tabla} estatura={estatura} pxPorCm={0.8} className="mx-auto sm:mx-0" />
            <div className="min-w-0">
              <p className="font-display text-[1.375rem] font-extrabold leading-tight">
                <Comparacion tabla={tabla} />
              </p>
              <ControlEstatura className="mt-3 max-w-sm" />
              {/* La misma tabla acostada sobre una regla, con tu estatura marcada */}
              <div className="mt-6">
                <SiluetaHorizontal tabla={tabla} estatura={estatura} />
                <p className="ancho-condensado mt-2 flex justify-between text-[0.8125rem] font-semibold text-roca" aria-hidden="true">
                  <span>0</span><span>1 m</span><span>2 m</span><span>3 m</span>
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10">
            <div>
              <h2 className="font-display text-[1.125rem] font-extrabold">{t('Cuidados')}</h2>
              <p className="mt-2 text-roca">
                {t('Cuidado: enjuaga la tabla con agua dulce después de cada sesión y guárdala a la sombra. Pequeños golpes en el arriendo son normales.')}
              </p>
              <p className="mt-3 text-[0.875rem] text-roca">{t('Se retira en el local. Descuentos: 10 % desde 3 días y 20 % desde 7 días.')}</p>
            </div>
          </div>
        </div>
      </div>

      {parecidas.length > 0 && (
        <section className="mt-16" aria-labelledby="parecidas">
          <h2 id="parecidas" className="font-display text-[1.5rem] font-extrabold">{t('Otras tablas parecidas')}</h2>
          <div className="mt-4"><ReglaCatalogo tablas={parecidas} contra={tabla} /></div>
        </section>
      )}

      {/* Barra inferior en móvil: se esconde cuando la calculadora está a la vista */}
      <div
        className={`no-imprimir fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-tinta bg-espuma px-4 py-3 transition-transform duration-200 lg:hidden ${calcVisible ? 'translate-y-full' : 'translate-y-0'}`}
        aria-hidden={calcVisible}
      >
        <div>
          <p className="text-[0.8125rem] text-roca">{modo === 'medio' ? t('Medio día') : `${desglose.dias} ${t((desglose.dias) === 1 ? 'día' : 'días')}`}</p>
          <p className="text-[1.125rem] font-black tabular-nums">{precio(desglose.total)}</p>
        </div>
        <a href="#calculadora" tabIndex={calcVisible ? -1 : 0} className={btnPrimario}>{t('Elegir fechas')}</a>
      </div>
    </div>
  );
}
