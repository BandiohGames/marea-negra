import { useState } from 'react';
import { actualizarEstado, todasLasReservas, type Estado, type Reserva } from '../lib/reservas';
import { formatoClp } from '../lib/precios';
import { campo, EstadoVacio, Etiqueta, Migaja, Titulo } from '../components/ui';

const ESTADOS: Estado[] = ['PENDIENTE', 'CONFIRMADA', 'ACTIVA', 'COMPLETADA', 'CANCELADA'];

export default function AdminPage() {
  const [todas, setTodas] = useState<Reserva[]>(() => todasLasReservas());
  const [filtro, setFiltro] = useState<'todas' | Estado>('todas');
  const [busqueda, setBusqueda] = useState('');

  const reservas = todas.filter((r) => {
    if (filtro !== 'todas' && r.estado !== filtro) return false;
    const q = busqueda.trim().toLowerCase();
    return !q || `${r.codigo} ${r.nombre} ${r.email} ${r.referenciaNombre}`.toLowerCase().includes(q);
  });

  function cambiar(codigo: string, estado: Estado) {
    actualizarEstado(codigo, estado);
    setTodas(todasLasReservas());
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-16">
      <Migaja items={[{ to: '/', label: 'Inicio' }, { label: 'Administración' }]} />
      <Etiqueta>Panel de administración</Etiqueta>
      <Titulo className="mt-3">Solicitudes</Titulo>
      <p className="mt-3 max-w-3xl border-l-2 border-aviso pl-4 font-mono text-[0.8125rem] text-roca">
        Demostración sin inicio de sesión. Las reservas están guardadas solo en este navegador. En producción, este panel exige login y las reglas de stock viven en el servidor.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-[1fr_220px]">
        <div>
          <label htmlFor="busq" className="font-mono text-[0.8125rem] uppercase text-roca">Buscar</label>
          <input id="busq" type="search" className={campo} value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Código, nombre, correo o tabla" />
        </div>
        <div>
          <label htmlFor="estado" className="font-mono text-[0.8125rem] uppercase text-roca">Estado</label>
          <select id="estado" className={campo} value={filtro} onChange={(e) => setFiltro(e.target.value as typeof filtro)}>
            <option value="todas">Todas</option>
            {ESTADOS.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="mt-8">
        {reservas.length === 0 ? (
          <EstadoVacio titulo="Sin solicitudes" texto="Cuando alguien reserve desde este navegador, aparecerá aquí." />
        ) : (
          <div className="overflow-x-auto border border-linea bg-espuma">
            <table className="w-full min-w-[720px] text-left text-[0.9375rem]">
              <caption className="sr-only">Lista de solicitudes de arriendo y clases</caption>
              <thead className="border-b border-linea font-mono text-[0.75rem] uppercase text-roca">
                <tr>
                  <th scope="col" className="px-4 py-3">Código</th>
                  <th scope="col" className="px-4 py-3">Cliente</th>
                  <th scope="col" className="px-4 py-3">Servicio</th>
                  <th scope="col" className="px-4 py-3">Fecha</th>
                  <th scope="col" className="px-4 py-3">Total</th>
                  <th scope="col" className="px-4 py-3">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-linea">
                {reservas.map((r) => (
                  <tr key={r.codigo} className="align-top">
                    <td className="px-4 py-3 font-mono">{r.codigo}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{r.nombre}</p>
                      <p className="text-[0.8125rem] text-roca">{r.email}</p>
                      <p className="text-[0.8125rem] text-roca">{r.telefono}</p>
                    </td>
                    <td className="px-4 py-3">{r.referenciaNombre}{r.tipo === 'clase' && r.horario ? ` · ${r.horario}` : ''}</td>
                    <td className="px-4 py-3 font-mono text-[0.8125rem]">{r.fechaInicio}{r.fechaFin !== r.fechaInicio ? ` → ${r.fechaFin}` : ''}</td>
                    <td className="px-4 py-3 font-mono">{formatoClp.format(r.total)}</td>
                    <td className="px-4 py-3">
                      <label htmlFor={`st-${r.codigo}`} className="sr-only">Estado de {r.codigo}</label>
                      <select id={`st-${r.codigo}`} className="min-h-10 border border-linea bg-espuma px-2 font-mono text-[0.8125rem]" value={r.estado} onChange={(e) => cambiar(r.codigo, e.target.value as Estado)}>
                        {ESTADOS.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
