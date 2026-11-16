import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { buscarReserva } from '../lib/reservas';
import { AlertaError, btnPrimario, campo, Titulo } from '../components/ui';
import { useIdioma } from '../i18n/idioma';

export default function ConsultarPage() {
  const { t } = useIdioma();
  const navigate = useNavigate();
  const [codigo, setCodigo] = useState('');
  const [error, setError] = useState('');

  function buscar(e: FormEvent) {
    e.preventDefault();
    const c = codigo.trim().toUpperCase();
    if (!/^QS-(ARR|CLS)-\d{4}$/.test(c)) {
      setError('El código tiene el formato QS-ARR-1234 o QS-CLS-1234.');
      return;
    }
    if (!buscarReserva(c)) {
      setError('No encontramos una reserva con ese código en este navegador.');
      return;
    }
    navigate(`/reserva-confirmada/${c}`);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 md:py-16">
      <div className="grid gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] md:items-center">
        <div>
          <Titulo as="h1">{t('¿Tienes tu código?')}</Titulo>
          <p className="mt-3 text-roca">{t('Escríbelo tal como aparece en tu comprobante, por ejemplo QS-ARR-1234.')}</p>
          <form onSubmit={buscar} noValidate className="mt-8 space-y-4">
            <div>
              <label htmlFor="codigo" className="block text-[0.875rem] font-semibold text-roca">{t('Código de reserva')}</label>
              <input id="codigo" className={`${campo} font-mono uppercase tracking-[0.08em]`} value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="QS-ARR-1234" autoComplete="off" aria-invalid={!!error} />
            </div>
            {error && <AlertaError>{t(error)}</AlertaError>}
            <button type="submit" className={`${btnPrimario} w-full`}>{t('Buscar reserva')}</button>
          </form>
        </div>

        {/* Dónde está el código: un comprobante de ejemplo, con el código marcado en el talón */}
        <figure className="m-0" aria-label={t('Dónde está el código en tu comprobante')}>
          <div className="ticket rotate-[1deg] [filter:drop-shadow(0_2px_1px_rgba(15,42,48,0.14))_drop-shadow(0_18px_20px_rgba(60,40,20,0.22))]">
            <div className="ticket-cuerpo-v rounded-t-md bg-[#fffaf2] p-6" aria-hidden="true">
              <p className="ancho-condensado text-[0.75rem] font-bold uppercase tracking-[0.2em] text-roca">Quila Surf Club · {t('Comprobante')}</p>
              <span className="mt-4 block h-5 w-3/5 rounded-sm bg-tinta/15" />
              <span className="mt-2 block h-3 w-2/5 rounded-sm bg-tinta/10" />
              <span className="mt-5 grid grid-cols-2 gap-3 border-t border-dashed border-tinta/25 pt-4">
                <span className="block h-3 rounded-sm bg-tinta/10" />
                <span className="block h-3 rounded-sm bg-tinta/10" />
              </span>
            </div>
            <div className="ticket-talon-v flex items-center gap-4 rounded-b-md bg-[#fffaf2] px-6 py-5">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-sm border-2 border-dashed border-tinta/25 font-mono text-[0.6875rem] font-bold text-tinta/35" aria-hidden="true">QR</span>
              <span>
                <span className="block w-fit rounded bg-sol/60 px-1.5 py-0.5 font-mono text-[0.9375rem] font-bold tracking-[0.06em] ring-2 ring-sol">QS-ARR-1234</span>
                <span className="mt-1 block text-[0.8125rem] text-roca">{t('Tu código va aquí, en el talón.')}</span>
              </span>
            </div>
          </div>
          <figcaption className="mt-4 text-[0.875rem] text-roca">{t('Si reservaste con cuenta, tus comprobantes también están en Mi cuenta.')}</figcaption>
        </figure>
      </div>
    </div>
  );
}
