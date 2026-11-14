import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { buscarReserva } from '../lib/reservas';
import { AlertaError, btnPrimario, campo, Etiqueta, Migaja, Titulo } from '../components/ui';

export default function ConsultarPage() {
  const navigate = useNavigate();
  const [codigo, setCodigo] = useState('');
  const [error, setError] = useState('');

  function buscar(e: FormEvent) {
    e.preventDefault();
    const c = codigo.trim().toUpperCase();
    if (!/^MN-(ARR|CLS)-\d{4}$/.test(c)) {
      setError('El código tiene el formato MN-ARR-1234 o MN-CLS-1234.');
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
        <Etiqueta>Consultar reserva</Etiqueta>
        <Titulo className="mt-3">¿Tienes tu código?</Titulo>
        <p className="mt-3 text-roca">Escríbelo tal como aparece en tu comprobante, por ejemplo MN-ARR-1234.</p>
      </div>
      <form onSubmit={buscar} noValidate className="mt-8 space-y-4">
        <div>
          <label htmlFor="codigo" className="font-mono text-[0.8125rem] uppercase text-roca">Código de reserva</label>
          <input id="codigo" className={`${campo} font-mono uppercase`} value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="MN-ARR-1234" autoComplete="off" aria-invalid={!!error} />
        </div>
        {error && <AlertaError>{error}</AlertaError>}
        <button type="submit" className={`${btnPrimario} w-full`}>Buscar reserva</button>
      </form>
    </div>
  );
}
