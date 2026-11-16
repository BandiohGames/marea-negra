import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Copy, LogOut } from 'lucide-react';
import { btnPrimario, btnSecundario, Titulo } from '../components/ui';
import { CarneCliente } from '../components/CarneCliente';
import { useIdioma } from '../i18n/idioma';
import { cambiarPreferencias, cancelarPlan, PLANES, salir, useCuenta, type Cuenta } from '../lib/cuentas';
import { hoyISO, todasLasReservas, type Estado } from '../lib/reservas';

const NOMBRE_ESTADO: Record<Estado, string> = {
  PENDIENTE: 'Pendiente',
  CONFIRMADA: 'Confirmada',
  ACTIVA: 'En curso',
  COMPLETADA: 'Completada',
  CANCELADA: 'Cancelada',
};

function Copiable({ texto }: { texto: string }) {
  const { t } = useIdioma();
  const [listo, setListo] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(texto).catch(() => undefined);
        setListo(true);
        window.setTimeout(() => setListo(false), 1600);
      }}
      className="inline-flex min-h-10 items-center gap-2 rounded-full border-2 border-dashed border-tinta/40 bg-espuma px-3 font-mono text-[0.9375rem] font-bold tracking-wide hover:border-tinta"
    >
      {texto} <Copy size={15} aria-hidden="true" />
      <span className="sr-only">{t('Copiar')}</span>
      {listo && <span className="font-sans text-[0.8125rem] font-semibold text-ok">{t('Copiado')}</span>}
    </button>
  );
}

function Preferencias({ cuenta }: { cuenta: Cuenta }) {
  const { t } = useIdioma();
  const [guardado, setGuardado] = useState(false);
  const opciones = [
    ['ofertas', 'Ofertas y descuentos'],
    ['olas', 'Aviso de buenas olas (la pizarra de la semana)'],
    ['club', 'Novedades del club y tablas nuevas'],
  ] as const;
  return (
    <section aria-labelledby="t-pref">
      <h2 id="t-pref" className="font-display text-[1.125rem] font-extrabold">{t('Correos que recibes')}</h2>
      {opciones.map(([k, texto]) => (
        <label key={k} className="mt-2 flex min-h-11 cursor-pointer items-center gap-3 text-[0.9375rem]">
          <input
            type="checkbox"
            className="h-5 w-5 accent-tinta"
            checked={cuenta.preferencias[k]}
            onChange={(e) => {
              cambiarPreferencias(cuenta.id, { ...cuenta.preferencias, [k]: e.target.checked });
              setGuardado(true);
              window.setTimeout(() => setGuardado(false), 1500);
            }}
          />
          {t(texto)}
        </label>
      ))}
      <p className="mt-2 min-h-5 text-[0.8125rem] text-ok" aria-live="polite">{guardado ? t('Guardado') : ''}</p>
    </section>
  );
}

// Mi cuenta: membresía, mis reservas (por el correo de la cuenta), beneficios y preferencias.
export default function CuentaPage() {
  const { t, precio, locale } = useIdioma();
  const cuenta = useCuenta();
  // QR de cada código (la librería se descarga aparte). Va antes del retorno temprano: es un hook.
  const [qrs, setQrs] = useState<Record<string, string>>({});
  const codigos = cuenta ? todasLasReservas().filter((r) => r.email === cuenta.email).map((r) => r.codigo).join(',') : '';
  useEffect(() => {
    if (!codigos) return;
    let vivo = true;
    import('qrcode')
      .then((m) => Promise.all(codigos.split(',').map(async (c) => [c, await m.default.toString(c, { type: 'svg', margin: 0, color: { dark: '#0F2A30', light: '#00000000' } })] as const)))
      .then((pares) => { if (vivo) setQrs(Object.fromEntries(pares)); }, () => undefined);
    return () => { vivo = false; };
  }, [codigos]);
  if (!cuenta) return <Navigate to="/cuenta/ingresar" replace />;

  const hoy = hoyISO();
  const mias = todasLasReservas().filter((r) => r.email === cuenta.email);
  const proximas = mias.filter((r) => r.fechaFin >= hoy && r.estado !== 'CANCELADA');
  const pasadas = mias.filter((r) => !proximas.includes(r));
  const plan = cuenta.plan ? PLANES[cuenta.plan] : null;
  const fecha = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale, { day: 'numeric', month: 'short' });

  // Las reservas ya hechas, como el comprobante de la portada (mismo papel y troquel) con el QR de
  // su código: es lo que se muestra en el mostrador. Las pasadas van en una lista corta.
  const Comprobante = ({ r }: { r: (typeof mias)[number] }) => (
    <li className="ticket [filter:drop-shadow(0_2px_1px_rgba(15,42,48,0.14))_drop-shadow(0_14px_18px_rgba(60,40,20,0.2))]">
      <div className="relative flex flex-col sm:flex-row">
        <div className="ticket-cuerpo relative min-w-0 flex-1 rounded-t-md bg-[#fffaf2] p-5 sm:rounded-l-md sm:rounded-tr-none">
          <div className="flex items-start justify-between gap-3">
            <p className="ancho-condensado text-[0.75rem] font-bold uppercase tracking-[0.2em] text-roca">{r.tipo === 'clase' ? t('Clase') : t('Arriendo')}</p>
            <span className={`rounded-full px-2 py-0.5 text-[0.75rem] font-bold ${r.estado === 'CONFIRMADA' || r.estado === 'ACTIVA' ? 'bg-ok/10 text-ok' : 'bg-sol/30 text-tinta'}`}>{t(NOMBRE_ESTADO[r.estado])}</span>
          </div>
          <p className="mt-2 font-display text-[1.25rem] font-extrabold leading-tight">{t(r.referenciaNombre)}</p>
          {r.unidadNombre && <p className="text-[0.875rem] text-roca">{t(r.unidadNombre)}</p>}
          <dl className="mt-3 grid grid-cols-3 gap-x-4 gap-y-2 border-t border-dashed border-tinta/25 pt-3 text-[0.875rem]">
            <div>
              <dt className="ancho-condensado text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-roca">{r.tipo === 'clase' ? t('Fecha') : t('Retiro')}</dt>
              <dd className="font-semibold">{fecha(r.fechaInicio)}{r.tipo === 'clase' && r.horario ? ` · ${r.horario}` : ''}</dd>
            </div>
            <div>
              <dt className="ancho-condensado text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-roca">{r.tipo === 'clase' ? t('Personas') : t('Devolución')}</dt>
              <dd className="font-semibold">{r.tipo === 'clase' ? r.participantes ?? 1 : fecha(r.fechaFin)}</dd>
            </div>
            <div>
              <dt className="ancho-condensado text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-roca">{t('Total')}</dt>
              <dd className="font-semibold tabular-nums">{precio(r.total)}</dd>
            </div>
          </dl>
        </div>
        <div className="ticket-talon flex shrink-0 flex-row items-center gap-4 rounded-b-md bg-[#fffaf2] px-5 py-4 sm:w-36 sm:flex-col sm:justify-center sm:gap-2 sm:rounded-r-md sm:rounded-bl-none sm:text-center">
          <span className="block h-20 w-20 shrink-0 [&>svg]:h-full [&>svg]:w-full" aria-hidden="true" dangerouslySetInnerHTML={{ __html: qrs[r.codigo] ?? '' }} />
          <span>
            <span className="block font-mono text-[0.8125rem] font-bold">{r.codigo}</span>
            <span className="block text-[0.75rem] text-roca">{t('Muéstralo en el mostrador')}</span>
          </span>
        </div>
      </div>
    </li>
  );

  const FilaPasada = ({ r }: { r: (typeof mias)[number] }) => (
    <li className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
      <span>
        <span className="font-semibold">{t(r.referenciaNombre)}</span>
        <span className="text-[0.875rem] text-roca"> · {r.fechaInicio === r.fechaFin ? fecha(r.fechaInicio) : `${fecha(r.fechaInicio)} – ${fecha(r.fechaFin)}`} · <span className="font-mono">{r.codigo}</span></span>
      </span>
      <span className="text-[0.875rem]"><span className="font-semibold tabular-nums">{precio(r.total)}</span> <span className="text-roca">· {t(NOMBRE_ESTADO[r.estado])}</span></span>
    </li>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Titulo as="h1">{t('Hola, {nombre}').replace('{nombre}', cuenta.nombre.split(' ')[0])}</Titulo>
          <p className="mt-2 text-roca">{cuenta.email}</p>
        </div>
        <button type="button" onClick={salir} className={btnSecundario}><LogOut size={17} aria-hidden="true" /> {t('Cerrar sesión')}</button>
      </div>

      <div className="mt-10 grid gap-x-12 gap-y-12 lg:grid-cols-[minmax(0,34rem)_minmax(0,1fr)]">
        {/* Columna del carné: tus beneficios viven en él (Olas, cupón, plan) */}
        <div>
          <CarneCliente nombre={cuenta.nombre} olas={cuenta.olas} plan={cuenta.plan} desde={new Date(cuenta.creadaEn).getFullYear()} cupon={mias.length === 0} />
          <div className="mt-6 space-y-4 px-1 text-[0.9375rem]">
            {plan ? (
              <div>
                <p>
                  {(cuenta.planAnual ? t('Plan anual: {precio} al mes') : t('Plan mensual: {precio} al mes')).replace('{precio}', precio(cuenta.planAnual ? plan.anual : plan.mensual))}
                  {cuenta.planRenueva && ` · ${t('se renueva el {fecha}').replace('{fecha}', new Date(`${cuenta.planRenueva}T12:00:00`).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' }))}`}
                </p>
                <p className="mt-1 text-roca">
                  {t('Tablas incluidas hasta {n} días antes').replace('{n}', String(plan.anticipacion))} · {t('Hasta {n} días seguidos por reserva').replace('{n}', String(plan.maxDias))} · {t('{n} % en clases').replace('{n}', String(plan.descuentoClases))}
                </p>
                <button type="button" onClick={() => cancelarPlan(cuenta.id)} className="mt-1 min-h-10 font-semibold text-roca underline underline-offset-4 hover:text-tinta">{t('Cancelar membresía')}</button>
              </div>
            ) : (
              <p>
                <span className="font-bold">{t('¿Surfeas seguido?')}</span> {t('Desde {precio} al mes, tus tablas salen incluidas y tienes descuento en clases.').replace('{precio}', precio(PLANES.quiver.anual))}{' '}
                <Link to="/club" className="font-bold text-copihue-oscuro underline underline-offset-4">{t('Ver la membresía')}</Link>
              </p>
            )}
            <div className="border-t border-linea pt-4">
              <p><span className="font-bold">{t('Invita a un amigo')}:</span> {t('Tu amigo tiene 10 % en su primera reserva y tú ganas 100 Olas.')}</p>
              <div className="mt-2"><Copiable texto={cuenta.codigoAmigo} /></div>
            </div>
            <p className="text-[0.8125rem] text-roca">{t('Demostración: los beneficios se muestran, pero todavía no se aplican al pagar.')}</p>
          </div>
        </div>

        {/* Columna de las reservas: comprobantes listos para el mostrador (en celular van primero:
            es lo que se abre en el local para mostrar el QR) */}
        <div className="order-first min-w-0 lg:order-none">
          <section aria-labelledby="t-proximas">
            <h2 id="t-proximas" className="font-display text-[1.375rem] font-extrabold">{t('Próximas reservas')}</h2>
            {proximas.length ? (
              <ul className="mt-4 space-y-5">{proximas.map((r) => <Comprobante key={r.codigo} r={r} />)}</ul>
            ) : (
              // Sin reservas: el comprobante en blanco, punteado, esperando la primera
              <div className="mt-4 rounded-md border-2 border-dashed border-tinta/20 p-5">
                <p className="ancho-condensado text-[0.75rem] font-bold uppercase tracking-[0.2em] text-roca">{t('Tu próximo comprobante')}</p>
                <p className="mt-2 text-roca">{t('Aún no tienes reservas. Las que hagas con este correo aparecerán aquí.')}</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link to="/tablas" className={btnPrimario}>{t('Arrendar una tabla')}</Link>
                  <Link to="/escuela" className={btnSecundario}>{t('Tomar una clase')}</Link>
                </div>
              </div>
            )}
          </section>
          {pasadas.length > 0 && (
            <section className="mt-10" aria-labelledby="t-pasadas">
              <h2 id="t-pasadas" className="font-display text-[1.125rem] font-extrabold">{t('Historial')}</h2>
              <ul className="mt-2 divide-y divide-linea border-y border-linea">{pasadas.map((r) => <FilaPasada key={r.codigo} r={r} />)}</ul>
            </section>
          )}
          <div className="mt-10 border-t border-linea pt-8">
            <Preferencias cuenta={cuenta} />
          </div>
        </div>
      </div>
    </div>
  );
}
