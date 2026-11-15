import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import QRCode from 'qrcode';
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
  const tabla = TABLAS.find((x) => x.slug === 'softboard-8-0') ?? TABLAS[0];
  const total = calcularArriendo(tabla, { modo: 'dias', dias: 2, traje: true, botines: false }).total;

  useEffect(() => {
    QRCode.toString(CODIGO_EJEMPLO, { type: 'svg', margin: 0, color: { dark: '#0F2A30', light: '#00000000' } }).then(setQr, () => setQr(''));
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
    <section className="overflow-hidden bg-[#cfe5e1] text-tinta" aria-labelledby="titulo-cierre">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:py-24">
        <div>
          <p data-revelar className="ancho-condensado text-[0.875rem] font-bold uppercase tracking-[0.18em] text-copihue-oscuro">{t('Así se ve tu reserva')}</p>
          <h2 data-revelar id="titulo-cierre" className="ancho-max mt-3 text-[2.25rem] font-black leading-[0.98] tracking-[-0.03em] md:text-[3.25rem]">
            {t('Reservas en dos minutos. Retiras en uno.')}
          </h2>
          <ol className="mt-8 space-y-4">
            {pasos.map((p, i) => (
              <li key={p} data-revelar className="flex items-center gap-4 text-[1.0625rem] font-semibold">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-tinta font-mono text-[0.9375rem] font-black text-sol" aria-hidden="true">{i + 1}</span>
                {p}
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link to="/tablas" className={btnPrimario}>{t('Elegir mi tabla')}</Link>
            <a data-whatsapp href={enlaceWhatsApp(t('Hola, tengo una consulta.'))} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-tinta px-6 text-[0.9375rem] font-bold hover:bg-tinta hover:text-arena">
              <IconoWhatsApp size={20} /> {t('Escribir por WhatsApp')}
            </a>
          </div>
        </div>

        {/* Comprobante: papel con talón troquelado. Es una ilustración, no una reserva real. */}
        <figure data-revelar className="mx-auto w-full max-w-md" aria-label={t('Ejemplo de comprobante de reserva')}>
          {/* La sombra va en un envoltorio con drop-shadow: sigue la silueta recortada del papel,
              así los hoyos del troquel son hoyos de verdad (se ve el fondo y la sombra los rodea). */}
          <div className="[filter:drop-shadow(0_2px_1px_rgba(15,42,48,0.12))_drop-shadow(0_20px_22px_rgba(15,42,48,0.28))]">
          <div className="ticket-troquelado relative flex flex-col rounded-md bg-[#fffaf2] sm:flex-row">
            <div className="min-w-0 flex-1 p-6">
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
            </div>
            {/* Talón con el QR, separado por la línea troquelada (los hoyos los recorta la máscara) */}
            <div className="relative flex h-36 shrink-0 flex-row items-center gap-4 border-t-2 border-dashed border-tinta/25 px-6 sm:h-auto sm:w-40 sm:flex-col sm:justify-center sm:border-l-2 sm:border-t-0 sm:py-6 sm:text-center">
              <div className="h-24 w-24 shrink-0 [&>svg]:h-full [&>svg]:w-full" aria-hidden="true" dangerouslySetInnerHTML={{ __html: qr }} />
              <p className="text-[0.8125rem] font-semibold leading-snug text-roca">{t('Muéstralo en el mostrador')}</p>
            </div>
          </div>
          </div>
        </figure>
      </div>
    </section>
  );
}
