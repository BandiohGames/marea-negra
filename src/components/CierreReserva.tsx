import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { animacionesActivas } from '../lib/animaciones';
import { TABLAS } from '../data';
import { useIdioma } from '../i18n/idioma';
import { calcularArriendo } from '../lib/precios';
import { enlaceWhatsApp } from '../lib/whatsapp';
import { IconoWhatsApp } from './IconoWhatsApp';
import { btnPrimario } from './ui';

// Cierre de la portada: en vez de la típica franja "¿Listo?", se muestra cómo es de verdad una
// reserva: un comprobante con su código y el QR que el mostrador escanea al entregar la tabla.
const CODIGO_EJEMPLO = 'QS-ARR-2048';

export function CierreReserva() {
  const { t, locale, precio } = useIdioma();
  const [qr, setQr] = useState('');
  // "Elegir mi tabla": primero el mostrador escanea el QR, arranca el talón y sella el comprobante;
  // después se pasa a las tablas. Con las animaciones pausadas se pasa directo.
  const navegar = useNavigate();
  const [fase, setFase] = useState<'lista' | 'escaneando' | 'entregada'>('lista');
  const elegir = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!animacionesActivas() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return navegar('/tablas');
    if (fase !== 'lista') return;
    // En el celular el comprobante va DEBAJO del botón: primero se lleva a la vista, si no la
    // animación pasaba fuera de la pantalla
    const r = comprobante.current?.getBoundingClientRect();
    const fuera = !!r && (r.top < 70 || r.bottom > window.innerHeight);
    if (fuera) comprobante.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const espera = fuera ? 550 : 0;
    window.setTimeout(() => setFase('escaneando'), espera);
    window.setTimeout(() => setFase('entregada'), espera + 900);
    window.setTimeout(() => navegar('/tablas'), espera + 2500);
  };
  const comprobante = useRef<HTMLElement>(null);
  const tabla = TABLAS.find((x) => x.slug === 'softboard-8-0') ?? TABLAS[0];
  const total = calcularArriendo(tabla, { modo: 'dias', dias: 2, traje: true, botines: false }).total;

  useEffect(() => {
    // La librería del QR se descarga aparte, solo cuando se llega a esta sección
    import('qrcode')
      .then((m) => m.default.toString(CODIGO_EJEMPLO, { type: 'svg', margin: 0, color: { dark: '#0F2A30', light: '#00000000' } }))
      .then(setQr, () => setQr(''));
  }, []);

  // Fechas de ejemplo siempre en el futuro cercano: el próximo sábado y el domingo
  const hoy = new Date();
  const sabado = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + ((6 - hoy.getDay() + 7) % 7 || 7));
  const domingo = new Date(sabado.getFullYear(), sabado.getMonth(), sabado.getDate() + 1);
  const dia = (d: Date) => d.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' });

  const pasos = [
    t('Eliges la tabla y los días'),
    t('Te llega un código de seguimiento'),
    t('En el local lo escaneamos y sales al agua'),
  ];

  return (
    <section
      className="papel foto-luz-suave overflow-hidden text-tinta shadow-[inset_0_10px_14px_-10px_rgba(60,40,20,0.45)]"
      style={{
        // El mostrador del local: madera clara real (foto CC0), con un velo crema para que el texto se lea
        backgroundColor: '#e9dcc6',
        backgroundImage: 'linear-gradient(90deg, rgba(255,249,238,0.82) 0%, rgba(255,249,238,0.6) 45%, rgba(255,249,238,0.18) 75%), url(/fotos/fondos/madera-mostrador.webp)',
        backgroundSize: 'auto, cover',
        backgroundPosition: 'center',
      }}
      aria-labelledby="titulo-cierre"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:py-24">
        <div>
          <p className="ancho-condensado text-[0.875rem] font-bold uppercase tracking-[0.18em] text-copihue-oscuro">{t('Así se ve tu reserva')}</p>
          <h2 id="titulo-cierre" className="ancho-max mt-3 text-[2.25rem] font-black leading-[0.98] tracking-[-0.03em] md:text-[3.25rem]">
            {t('Reservas en dos minutos y retiras la tabla en uno.')}
          </h2>
          <ol className="mt-8 space-y-4">
            {pasos.map((p, i) => (
              <li key={p} className="flex items-center gap-4 text-[1.0625rem] font-semibold">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-tinta font-mono text-[0.9375rem] font-black text-sol" aria-hidden="true">{i + 1}</span>
                {p}
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <a href="/tablas" onClick={elegir} className={btnPrimario}>{t('Elegir mi tabla')}</a>
            <a data-whatsapp href={enlaceWhatsApp(t('Hola, tengo una consulta.'))} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border-2 border-tinta px-6 text-[0.9375rem] font-bold hover:bg-tinta hover:text-arena">
              <IconoWhatsApp size={20} /> {t('Escribir por WhatsApp')}
            </a>
          </div>
        </div>

        {/* Comprobante: dos piezas de papel (cuerpo y talón), cada una con su mitad del troquel. Es una
            ilustración, no una reserva real. El botón simula la entrega en el mostrador: se escanea
            el QR, el talón se arranca y el comprobante queda sellado. */}
        <figure ref={comprobante} data-revelar="ticket" className="mx-auto w-full max-w-md" aria-label={t('Ejemplo de comprobante de reserva')}>
          {/* La sombra va en un envoltorio con drop-shadow: sigue la silueta recortada de las dos piezas */}
          <div className={`ticket ${fase === 'entregada' ? 'ticket-cortado' : ''} [filter:drop-shadow(0_2px_1px_rgba(15,42,48,0.14))_drop-shadow(0_18px_20px_rgba(60,40,20,0.3))]`}>
            <div className="relative flex flex-col sm:flex-row">
              <div className="ticket-cuerpo relative min-w-0 flex-1 rounded-t-md bg-[#fffaf2] p-6 sm:rounded-l-md sm:rounded-tr-none">
                <p className="ancho-condensado text-[0.75rem] font-bold uppercase tracking-[0.2em] text-roca">Quila Surf Club · {t('Comprobante')}</p>
                <p className="mt-4 font-display text-[1.375rem] font-extrabold leading-tight">{tabla.nombre}</p>
                <p className="text-[0.9375rem] text-roca">{t('con lycra')} · SB-244-A</p>
                <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-dashed border-tinta/25 pt-4 text-[0.9375rem]">
                  <div>
                    <dt className="text-[0.75rem] font-bold uppercase tracking-wide text-roca">{t('Retiro')}</dt>
                    <dd className="font-semibold first-letter:uppercase">{dia(sabado)}</dd>
                  </div>
                  <div>
                    <dt className="text-[0.75rem] font-bold uppercase tracking-wide text-roca">{t('Devolución')}</dt>
                    <dd className="font-semibold first-letter:uppercase">{dia(domingo)}</dd>
                  </div>
                  <div>
                    <dt className="text-[0.75rem] font-bold uppercase tracking-wide text-roca">{t('Total')}</dt>
                    <dd className="font-semibold tabular-nums">{precio(total)}</dd>
                  </div>
                  <div>
                    <dt className="text-[0.75rem] font-bold uppercase tracking-wide text-roca">{t('Código')}</dt>
                    <dd className="font-mono font-black tracking-wide">{CODIGO_EJEMPLO}</dd>
                  </div>
                </dl>
                {/* Sello de entregada: tinta roja, algo girado */}
                <span className="ticket-sello pointer-events-none absolute bottom-[4.25rem] right-4 rounded-md border-[3px] border-copihue px-3 py-1 font-display text-[1.125rem] font-black uppercase tracking-[0.08em] text-copihue" aria-hidden="true">
                  {t('Entregada')}
                </span>
              </div>
              {/* Talón con el QR: se separa por la línea perforada */}
              <div className="ticket-talon relative flex h-36 shrink-0 flex-row items-center gap-4 rounded-b-md bg-[#fffaf2] px-6 sm:h-auto sm:w-40 sm:flex-col sm:justify-center sm:rounded-r-md sm:rounded-bl-none sm:py-6 sm:text-center">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden" aria-hidden="true">
                  <div className="h-full w-full [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: qr }} />
                  {fase === 'escaneando' && <span className="ticket-escaner absolute inset-x-0 h-0.5 bg-copihue shadow-[0_0_8px_2px_rgba(201,58,47,0.6)]" />}
                </div>
                <p className="text-[0.8125rem] font-semibold leading-snug text-roca">{t('Muéstralo en el mostrador')}</p>
              </div>
            </div>
          </div>
          <span className="sr-only" aria-live="polite">{fase === 'entregada' ? t('Talón cortado: tabla entregada.') : ''}</span>
        </figure>
      </div>
    </section>
  );
}
