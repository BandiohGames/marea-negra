import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { buscarReserva } from '../lib/reservas';
import { AlertaError, btnPrimario, campo, Etiqueta, Migaja, Titulo } from '../components/ui';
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
    <div className="mx-auto max-w-xl px-4 py-16">
      <Migaja items={[{ to: '/', label: 'Inicio' }, { label: 'Consultar reserva' }]} />
      <div className="mt-8">
        <Etiqueta>{t('Consultar reserva')}</Etiqueta>
        <Titulo as="h1" className="mt-3">{t('¿Tienes tu código?')}</Titulo>
        <p className="mt-3 text-roca">{t('Escríbelo tal como aparece en tu comprobante, por ejemplo QS-ARR-1234.')}</p>
      </div>
      <form onSubmit={buscar} noValidate className="mt-8 space-y-4">
        <div>
          <label htmlFor="codigo" className="text-[0.875rem] font-semibold text-roca">{t('Código de reserva')}</label>
          <input id="codigo" className={`${campo} uppercase`} value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="QS-ARR-1234" autoComplete="off" aria-invalid={!!error} />
        </div>
        {error && <AlertaError>{t(error)}</AlertaError>}
        <button type="submit" className={`${btnPrimario} w-full`}>{t('Buscar reserva')}</button>
      </form>
    </div>
  );
}
