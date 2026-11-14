import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Copy, Gift, LogOut, Sparkles, Users } from 'lucide-react';
import { btnPrimario, btnSecundario, Migaja, panel, Titulo } from '../components/ui';
import { useIdioma } from '../i18n/idioma';
import { cambiarPreferencias, cancelarPlan, CUPON_BIENVENIDA, PLANES, salir, useCuenta, type Cuenta } from '../lib/cuentas';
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
    <section className={`p-5 ${panel}`} aria-labelledby="t-pref">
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
  if (!cuenta) return <Navigate to="/cuenta/ingresar" replace />;

  const hoy = hoyISO();
  const mias = todasLasReservas().filter((r) => r.email === cuenta.email);
  const proximas = mias.filter((r) => r.fechaFin >= hoy && r.estado !== 'CANCELADA');
  const pasadas = mias.filter((r) => !proximas.includes(r));
  const plan = cuenta.plan ? PLANES[cuenta.plan] : null;
  const fecha = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale, { day: 'numeric', month: 'short' });

  const Reserva = ({ r }: { r: (typeof mias)[number] }) => (
    <li className="flex flex-wrap items-center justify-between gap-3 py-3">
      <div>
        <p className="font-bold">{r.referenciaNombre}{r.unidadNombre ? ` · ${t(r.unidadNombre)}` : ''}</p>
        <p className="text-[0.875rem] text-roca">
          {r.tipo === 'clase' ? `${fecha(r.fechaInicio)} · ${r.horario}` : r.fechaInicio === r.fechaFin ? fecha(r.fechaInicio) : `${fecha(r.fechaInicio)} – ${fecha(r.fechaFin)}`} · {r.codigo}
        </p>
      </div>
      <div className="text-right">
        <p className="font-bold tabular-nums">{precio(r.total)}</p>
        <p className="text-[0.8125rem] font-semibold text-roca">{t(NOMBRE_ESTADO[r.estado])}</p>
      </div>
    </li>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-16">
      <Migaja items={[{ to: '/', label: 'Inicio' }, { label: 'Mi cuenta' }]} />
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Titulo as="h1">{t('Hola, {nombre}').replace('{nombre}', cuenta.nombre.split(' ')[0])}</Titulo>
          <p className="mt-2 text-roca">{cuenta.email}</p>
        </div>
        <button type="button" onClick={salir} className={btnSecundario}><LogOut size={17} aria-hidden="true" /> {t('Cerrar sesión')}</button>
      </div>

      {/* Membresía */}
      {plan ? (
        <section className="mt-8 rounded-3xl bg-tinta p-6 text-arena md:p-8" aria-labelledby="t-plan">
          <p className="ancho-condensado text-[0.9375rem] font-bold text-sol">{t('Tu membresía')}</p>
          <h2 id="t-plan" className="font-retro mt-1 text-[2.25rem] leading-tight text-[#fff4e0]">{plan.nombre}</h2>
          <p className="mt-2 text-arena/85">
            {(cuenta.planAnual ? t('Plan anual: {precio} al mes') : t('Plan mensual: {precio} al mes')).replace('{precio}', precio(cuenta.planAnual ? plan.anual : plan.mensual))}
            {cuenta.planRenueva && ` · ${t('se renueva el {fecha}').replace('{fecha}', new Date(`${cuenta.planRenueva}T12:00:00`).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' }))}`}
          </p>
          <ul className="mt-4 grid gap-2 text-[0.9375rem] sm:grid-cols-3">
            <li className="rounded-xl bg-arena/10 p-3">{t('Tablas incluidas hasta {n} días antes').replace('{n}', String(plan.anticipacion))}</li>
            <li className="rounded-xl bg-arena/10 p-3">{t('Hasta {n} días seguidos por reserva').replace('{n}', String(plan.maxDias))}</li>
            <li className="rounded-xl bg-arena/10 p-3">{t('{n} % en clases').replace('{n}', String(plan.descuentoClases))}</li>
          </ul>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/tablas" className={btnPrimario}>{t('Reservar una tabla')}</Link>
            <button type="button" onClick={() => cancelarPlan(cuenta.id)} className="min-h-12 rounded-full px-4 font-bold text-arena/80 underline underline-offset-4 hover:text-arena">{t('Cancelar membresía')}</button>
          </div>
        </section>
      ) : (
        <section className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-sol p-6 md:p-8" aria-labelledby="t-upsell">
          <div className="max-w-xl">
            <h2 id="t-upsell" className="font-display text-[1.375rem] font-extrabold">{t('¿Surfeas seguido? Hazte miembro')}</h2>
            <p className="mt-1 text-tinta/85">{t('Desde {precio} al mes, tus tablas salen incluidas y tienes descuento en clases.').replace('{precio}', precio(PLANES.quiver.anual))}</p>
          </div>
          <Link to="/club" className={btnPrimario}>{t('Ver la membresía')}</Link>
        </section>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <section className={`p-5 ${panel}`} aria-labelledby="t-proximas">
            <h2 id="t-proximas" className="font-display text-[1.125rem] font-extrabold">{t('Próximas reservas')}</h2>
            {proximas.length ? (
              <ul className="mt-2 divide-y divide-linea">{proximas.map((r) => <Reserva key={r.codigo} r={r} />)}</ul>
            ) : (
              <p className="mt-2 text-roca">{t('Aún no tienes reservas. Las que hagas con este correo aparecerán aquí.')}</p>
            )}
            <div className="mt-4 flex flex-wrap gap-3">
              <Link to="/tablas" className={btnSecundario}>{t('Arrendar una tabla')}</Link>
              <Link to="/escuela" className={btnSecundario}>{t('Tomar una clase')}</Link>
            </div>
          </section>
          {pasadas.length > 0 && (
            <section className={`p-5 ${panel}`} aria-labelledby="t-pasadas">
              <h2 id="t-pasadas" className="font-display text-[1.125rem] font-extrabold">{t('Historial')}</h2>
              <ul className="mt-2 divide-y divide-linea">{pasadas.map((r) => <Reserva key={r.codigo} r={r} />)}</ul>
            </section>
          )}
        </div>

        <div className="space-y-6">
          <section className={`p-5 ${panel}`} aria-labelledby="t-benef">
            <h2 id="t-benef" className="font-display text-[1.125rem] font-extrabold">{t('Tus beneficios')}</h2>
            <div className="mt-4 space-y-4">
              <div className="flex gap-3">
                <Gift size={22} className="mt-0.5 shrink-0 text-copihue" aria-hidden="true" />
                <div>
                  <p className="font-bold">{t('10 % en tu primera reserva')}</p>
                  <div className="mt-1.5"><Copiable texto={CUPON_BIENVENIDA} /></div>
                </div>
              </div>
              <div className="flex gap-3">
                <Sparkles size={22} className="mt-0.5 shrink-0 text-copihue" aria-hidden="true" />
                <div className="flex-1">
                  <p className="font-bold">{t('Tienes {n} Olas').replace('{n}', String(cuenta.olas))}</p>
                  <p className="text-[0.875rem] text-roca">{t('100 Olas = {precio} de descuento. Cada reserva te suma más.').replace('{precio}', precio(10))}</p>
                  <div className="mt-2 h-2.5 rounded-full bg-arena" aria-hidden="true">
                    <div className="h-full rounded-full bg-[#00869F]" style={{ width: `${Math.min(100, (cuenta.olas % 500) / 5)}%` }} />
                  </div>
                </div>
              </div>
              <div className="flex gap-3">
                <Users size={22} className="mt-0.5 shrink-0 text-copihue" aria-hidden="true" />
                <div>
                  <p className="font-bold">{t('Invita a un amigo')}</p>
                  <p className="text-[0.875rem] text-roca">{t('Tu amigo tiene 10 % en su primera reserva y tú ganas 100 Olas.')}</p>
                  <div className="mt-1.5"><Copiable texto={cuenta.codigoAmigo} /></div>
                </div>
              </div>
            </div>
            <p className="mt-4 text-[0.8125rem] text-roca">{t('Demostración: los beneficios se muestran, pero todavía no se aplican al pagar.')}</p>
          </section>
          <Preferencias cuenta={cuenta} />
        </div>
      </div>
    </div>
  );
}
