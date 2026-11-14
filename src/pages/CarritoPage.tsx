import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { NEGOCIO, TABLAS } from '../data';
import { calcularArriendo } from '../lib/precios';
import { actualizarItem, quitarDelCarrito, quitarVarios, useCarrito, type ItemCarrito } from '../lib/carrito';
import { buscarReserva, fechaFinDe, guardarReserva, hoyISO } from '../lib/reservas';
import { AlertaError, btnPrimario, btnSecundario, campo, Etiqueta, Migaja, Titulo } from '../components/ui';
import { useIdioma } from '../i18n/idioma';

const TALLAS = ['XS', 'S', 'M', 'L', 'XL'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function resumenItem(it: ItemCarrito) {
  const tabla = TABLAS.find((t) => t.slug === it.slug);
  const d = tabla ? calcularArriendo(tabla, { modo: it.modo, dias: it.dias, traje: it.traje, botines: it.botines }) : null;
  return { tabla, total: d?.total ?? 0, dias: d?.dias ?? 1 };
}

function Confirmados({ codigos }: { codigos: string[] }) {
  const { t, precio } = useIdioma();
  const reservas = codigos.map((c) => buscarReserva(c)).filter((r): r is NonNullable<typeof r> => !!r);
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 md:py-16">
      <Migaja items={[{ to: '/', label: 'Inicio' }, { label: 'Carrito' }]} />
      <div className="mt-8 border-l-4 border-ok bg-espuma p-6">
        <p role="status" className="text-[0.875rem] font-semibold text-ok">{t('Solicitud enviada')}</p>
        <Titulo as="h1" className="mt-2">{t('Recibimos tus solicitudes')}</Titulo>
        <p className="mt-3 text-roca">{t('Cada tabla tiene su propio código. Guárdalos: sirven para consultar cada reserva.')}</p>
      </div>
      <ul className="mt-8 divide-y divide-linea border-y border-linea">
        {reservas.map((r) => (
          <li key={r.codigo} className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div>
              <p className="font-semibold">{r.referenciaNombre}</p>
              <p className="text-[0.875rem] text-roca">{r.fechaInicio} · {r.dias ?? 1} {t('día(s)')}</p>
            </div>
            <div className="text-right">
              <p className="font-semibold tracking-[0.04em]">{r.codigo}</p>
              <p className="text-[0.875rem] text-roca">{precio(r.total)}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        {reservas[0] && <Link to={`/reserva-confirmada/${reservas[0].codigo}`} className={btnSecundario}>{t('Ver primera reserva')}</Link>}
        <Link to="/" className={btnPrimario}>{t('Volver al inicio')}</Link>
      </div>
    </div>
  );
}

export default function CarritoPage() {
  const { t, precio } = useIdioma();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const items = useCarrito();

  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [error, setError] = useState('');
  const [fallidos, setFallidos] = useState<string[]>([]);
  const [enviando, setEnviando] = useState(false);

  const codigosParam = params.get('codigos');
  if (codigosParam) return <Confirmados codigos={codigosParam.split(',').filter(Boolean)} />;

  const totalGeneral = items.reduce((suma, it) => suma + resumenItem(it).total, 0);

  function enviar(e: FormEvent) {
    e.preventDefault();
    if (enviando || items.length === 0) return;
    setError('');
    setFallidos([]);
    if (nombre.trim().length < 3) return setError('Escribe tu nombre completo.');
    if (!EMAIL.test(email.trim())) return setError('Revisa el correo: falta algo como nombre@dominio.cl');
    if (!/^\d{8,15}$/.test(telefono.replace(/[\s+]/g, ''))) return setError('Ingresa un teléfono o WhatsApp válido (mínimo 8 dígitos).');
    const sinTalla = items.find((it) => it.traje && !it.talla);
    if (sinTalla) return setError('Elige la talla del traje en cada tabla que lo necesite.');
    if (items.some((it) => it.inicio < hoyISO())) return setError('La fecha debe ser hoy o más adelante.');

    setEnviando(true);
    const creados: string[] = [];
    const ids: string[] = [];
    const noReservados: string[] = [];
    for (const it of items) {
      const { tabla, total, dias } = resumenItem(it);
      if (!tabla) { noReservados.push(it.id); continue; }
      const fin = it.modo === 'medio' ? it.inicio : fechaFinDe(it.inicio, dias);
      const res = guardarReserva(
        {
          tipo: 'arriendo',
          referencia: tabla.slug,
          referenciaNombre: tabla.nombre,
          nombre: nombre.trim(),
          email: email.trim().toLowerCase(),
          telefono: telefono.trim(),
          notas: '',
          fechaInicio: it.inicio,
          fechaFin: fin,
          modo: it.modo,
          dias,
          traje: it.traje,
          tallaTraje: it.traje ? it.talla : undefined,
          botines: it.botines,
          total,
        },
        tabla.stock,
      );
      if (res.ok) {
        creados.push(res.reserva.codigo);
        ids.push(it.id);
      } else {
        noReservados.push(it.id);
      }
    }
    quitarVarios(ids);
    setEnviando(false);
    if (noReservados.length > 0) {
      setFallidos(noReservados.map((id) => items.find((it) => it.id === id)?.slug ?? ''));
      setError('Algunas tablas no tienen unidades para esas fechas. Quedaron en el carrito para que cambies las fechas.');
    }
    if (creados.length > 0) navigate(`/carrito?codigos=${creados.join(',')}`);
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <Migaja items={[{ to: '/', label: 'Inicio' }, { label: 'Carrito' }]} />
        <Titulo as="h1" className="mt-8">{t('Tu carrito está vacío')}</Titulo>
        <p className="mt-3 text-roca">{t('Agrega tablas desde el catálogo para reservarlas juntas.')}</p>
        <Link to="/tablas" className={`${btnPrimario} mt-8`}>{t('Ver tablas')}</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-16">
      <Migaja items={[{ to: '/', label: 'Inicio' }, { label: 'Carrito' }]} />
      <Etiqueta>{t('Carrito')}</Etiqueta>
      <Titulo as="h1" className="mt-3">{t('Tu carrito')}</Titulo>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_340px]">
        <div>
          <ul className="divide-y divide-linea border-y border-linea">
            {items.map((it) => {
              const { tabla, total, dias } = resumenItem(it);
              const fechas = it.modo === 'medio' ? `${it.inicio} · ${t('Medio día')}` : `${it.inicio} · ${dias} ${t('día(s)')}`;
              return (
                <li key={it.id} className="grid gap-4 py-6 sm:grid-cols-[1fr_auto]">
                  <div>
                    <p className="font-display text-[1.125rem] font-bold">{tabla?.nombre}</p>
                    <p className="mt-1 text-[0.875rem] text-roca">{fechas}</p>
                    <p className="text-[0.875rem] text-roca">
                      {it.traje ? `${t('Neoprene')} ${it.talla ? it.talla : ''}` : ''}
                      {it.traje && it.botines ? ' · ' : ''}
                      {it.botines ? t('Botinhas para agua fría') : ''}
                    </p>
                    {it.traje && (
                      <div className="mt-3 max-w-xs">
                        <label htmlFor={`talla-${it.id}`} className="text-[0.875rem] font-semibold text-roca">{t('Talla del traje')}</label>
                        <select id={`talla-${it.id}`} className={campo} value={it.talla} onChange={(e) => actualizarItem(it.id, { talla: e.target.value })}>
                          <option value="">{t('Selecciona…')}</option>
                          {TALLAS.map((tl) => <option key={tl}>{tl}</option>)}
                        </select>
                      </div>
                    )}
                    <button type="button" onClick={() => quitarDelCarrito(it.id)} className="mt-3 text-[0.875rem] font-semibold text-tinta underline underline-offset-4 hover:text-copihue">
                      {t('Quitar')}
                    </button>
                  </div>
                  <p className="text-right text-[1.0625rem] font-semibold">{precio(total)}</p>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 flex justify-between text-[1.125rem] font-semibold">
            <span>{t('Total')}</span>
            <span>{precio(totalGeneral)}</span>
          </p>
          <p className="mt-2 text-[0.8125rem] text-roca">{t('Se paga en el local. Las equivalencias en otras monedas son ilustrativas.')}</p>
        </div>

        <form onSubmit={enviar} noValidate className="h-fit space-y-5 border border-tinta bg-espuma p-6 lg:sticky lg:top-24">
          <h2 className="font-display text-[1.25rem] font-bold">{t('Tus datos')}</h2>
          <div>
            <label htmlFor="c-nombre-carrito" className="text-[0.875rem] font-semibold text-roca">{t('Nombre completo')}</label>
            <input id="c-nombre-carrito" autoComplete="name" className={campo} value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </div>
          <div>
            <label htmlFor="c-email-carrito" className="text-[0.875rem] font-semibold text-roca">{t('Correo')}</label>
            <input id="c-email-carrito" type="email" autoComplete="email" className={campo} value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label htmlFor="c-tel-carrito" className="text-[0.875rem] font-semibold text-roca">{t('Teléfono / WhatsApp')}</label>
            <input id="c-tel-carrito" type="tel" autoComplete="tel" className={campo} value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="+00 9 0000 0000" />
          </div>
          {error && <AlertaError>{t(error)}</AlertaError>}
          {fallidos.length > 0 && <p className="sr-only">{fallidos.join(', ')}</p>}
          <button type="submit" className={`${btnPrimario} w-full`} disabled={enviando}>
            {enviando ? t('Enviando solicitud…') : t('Reservar todo')}
          </button>
          <p className="text-[0.8125rem] text-roca">{t('Contacto')}: {NEGOCIO.email}</p>
        </form>
      </div>
    </div>
  );
}
