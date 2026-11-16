import { Link, useParams } from 'react-router-dom';
import { buscarReserva, type Estado } from '../lib/reservas';
import { btnPrimario, btnSecundario, EstadoVacio, Etiqueta, Migaja, Titulo } from '../components/ui';
import { NEGOCIO } from '../data';
import { useIdioma } from '../i18n/idioma';

const ETIQUETAS: Record<Estado, { texto: string; clase: string }> = {
  PENDIENTE: { texto: 'Solicitud recibida', clase: 'text-aviso' },
  CONFIRMADA: { texto: 'Confirmada', clase: 'text-ok' },
  ACTIVA: { texto: 'En curso', clase: 'text-ok' },
  COMPLETADA: { texto: 'Finalizada', clase: 'text-roca' },
  CANCELADA: { texto: 'Cancelada', clase: 'text-peligro' },
};

export default function ConfirmacionPage() {
  const { t, precio, locale } = useIdioma();
  const { codigo = '' } = useParams();
  const reserva = buscarReserva(codigo);

  function formatoFecha(iso: string) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  if (!reserva) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <Migaja items={[{ to: '/', label: 'Inicio' }, { label: 'Reserva' }]} />
        <div className="mt-8">
          <EstadoVacio as="h1" titulo="No encontramos esa reserva" texto="Revisa el código (por ejemplo QS-ARR-1234) o vuelve a buscarlo." />
          <div className="mt-6 flex justify-center">
            <Link to="/consultar" className={btnSecundario}>{t('Consultar otro código')}</Link>
          </div>
        </div>
      </div>
    );
  }

  const estado = ETIQUETAS[reserva.estado];
  const esArriendo = reserva.tipo === 'arriendo';

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 md:py-16">
      <Migaja items={[{ to: '/', label: 'Inicio' }, { label: 'Confirmación' }]} />

      <div className="mt-8 rounded-2xl border-l-8 border-ok bg-espuma p-6">
        <p role="status" className="text-[0.875rem] font-semibold text-ok">{t('Solicitud enviada')}</p>
        <Titulo as="h1" className="mt-2">{t('¡Listo, recibimos tu solicitud!')}</Titulo>
        <p className="mt-3 text-roca">
          {t('Guarda tu código. Te contactaremos a')} {reserva.email} {t('para confirmar disponibilidad. El pago se hace en el local.')}
        </p>
      </div>

      <div className="mt-8 overflow-hidden rounded-2xl border border-linea bg-espuma">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-linea px-6 py-4">
          <p className="text-[1.0625rem] font-semibold tracking-[0.04em]" aria-label={`${t('Código de reserva')} ${reserva.codigo}`}>{reserva.codigo}</p>
          <p className={`text-[0.875rem] font-semibold ${estado.clase}`}>{t(estado.texto)}</p>
        </div>

        <dl className="divide-y divide-linea px-6">
          <div className="grid gap-1 py-4 sm:grid-cols-[160px_1fr]">
            <dt className="text-[0.875rem] font-semibold text-roca">{esArriendo ? t('Tabla') : t('Programa')}</dt>
            <dd className="font-semibold">{reserva.referenciaNombre}{reserva.unidadNombre ? `, ${t('diseño')} ${t(reserva.unidadNombre)}` : ''}</dd>
          </div>
          <div className="grid gap-1 py-4 sm:grid-cols-[160px_1fr]">
            <dt className="text-[0.875rem] font-semibold text-roca">{t('Fecha')}</dt>
            <dd>
              {esArriendo && reserva.modo === 'medio'
                ? `${formatoFecha(reserva.fechaInicio)} · ${t('medio día')}`
                : `${formatoFecha(reserva.fechaInicio)} ${t('al')} ${formatoFecha(reserva.fechaFin)}`}
              {esArriendo && reserva.modo === 'dias' && reserva.dias ? ` · ${reserva.dias} ${t((reserva.dias) === 1 ? 'día' : 'días')}` : ''}
              {!esArriendo && reserva.horario ? ` · ${reserva.horario} ${t('hrs')}` : ''}
            </dd>
          </div>
          {!esArriendo && (
            <div className="grid gap-1 py-4 sm:grid-cols-[160px_1fr]">
              <dt className="text-[0.875rem] font-semibold text-roca">{t('Personas')}</dt>
              <dd>{reserva.participantes} · {t('nivel')}: {reserva.nivel && t(reserva.nivel)}</dd>
            </div>
          )}
          {(reserva.traje || reserva.necesitaEquipo) && (
            <div className="grid gap-1 py-4 sm:grid-cols-[160px_1fr]">
              <dt className="text-[0.875rem] font-semibold text-roca">{t('Lycra')}</dt>
              <dd>{t('Talla')} {reserva.tallaTraje}{reserva.botines ? ` · ${t('con botines')}` : ''}</dd>
            </div>
          )}
          <div className="grid gap-1 py-4 sm:grid-cols-[160px_1fr]">
            <dt className="text-[0.875rem] font-semibold text-roca">{t('Nombre')}</dt>
            <dd>{reserva.nombre}</dd>
          </div>
          <div className="grid gap-1 py-4 sm:grid-cols-[160px_1fr]">
            <dt className="text-[0.875rem] font-semibold text-roca">{t('Total')}</dt>
            <dd className="text-[1.0625rem] font-semibold">{precio(reserva.total)} <span className="text-[0.75rem] font-normal text-roca">({t('ilustrativo')})</span></dd>
          </div>
        </dl>
      </div>

      <section className="mt-8 grid gap-6 md:grid-cols-2">
        <div>
          <Etiqueta>{t('Antes de llegar')}</Etiqueta>
          <ul className="mt-3 list-inside list-disc space-y-2 text-[0.9375rem] text-roca">
            <li>{t('Retiro en')} {t(NEGOCIO.direccion)}.</li>
            <li>{t('Llega 15 minutos antes de tu hora.')}</li>
            <li>{t('Lleva protector solar y una toalla.')}</li>
          </ul>
        </div>
        <div>
          <Etiqueta>{t('Cancelación')}</Etiqueta>
          <p className="mt-3 text-[0.9375rem] text-roca">
            {t('Más de 48 horas: devolución completa. 24 a 48 horas: 50 %. Menos de 24 horas: sin devolución, salvo cambio de fecha.')}
          </p>
        </div>
      </section>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={() => window.print()} className={btnSecundario}>{t('Imprimir comprobante')}</button>
        <Link to="/" className={btnPrimario}>{t('Volver al inicio')}</Link>
      </div>
    </div>
  );
}
