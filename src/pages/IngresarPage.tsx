import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { btnPrimario, campo, Migaja, Titulo } from '../components/ui';
import { useIdioma } from '../i18n/idioma';
import { CUPON_BIENVENIDA, ingresar, OLAS_BIENVENIDA, OLAS_POR_DESCUENTO, registrar, useCuenta } from '../lib/cuentas';
import { Waves } from 'lucide-react';
import { Isotipo } from '../components/Logo';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Ingresar o crear cuenta. Es opcional: arrendar y tomar clases funciona igual sin cuenta.
export default function IngresarPage() {
  const { t, precio } = useIdioma();
  const cuenta = useCuenta();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const volver = params.get('volver') || '/cuenta';
  const [modo, setModo] = useState<'ingresar' | 'crear'>(params.get('modo') === 'crear' ? 'crear' : 'ingresar');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [clave, setClave] = useState('');
  const [prefs, setPrefs] = useState({ ofertas: false, olas: false, club: false });
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (cuenta) return <Navigate to={volver} replace />;

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!EMAIL.test(email.trim())) return setError('Revisa el correo: falta algo como nombre@dominio.cl');
    if (modo === 'crear') {
      if (nombre.trim().length < 3) return setError('Escribe tu nombre completo.');
      if (clave.length < 6) return setError('La contraseña debe tener al menos 6 caracteres.');
    }
    setEnviando(true);
    const r = modo === 'crear' ? await registrar({ nombre, email, telefono, clave, preferencias: prefs }) : await ingresar(email, clave);
    setEnviando(false);
    if (!r.ok) return setError(r.error);
    navigate(volver, { replace: true });
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 md:py-16">
      <Migaja items={[{ to: '/', label: 'Inicio' }, { label: modo === 'crear' ? 'Crear cuenta' : 'Ingresar' }]} />
      <div className="mt-8 grid gap-10 md:grid-cols-[1fr_0.9fr] md:items-start">
        <div>
          <Titulo as="h1">{modo === 'crear' ? t('Crea tu cuenta') : t('Ingresa a tu cuenta')}</Titulo>
          <p className="mt-3 max-w-md text-roca">{t('Es opcional: puedes arrendar y tomar clases sin cuenta.')}</p>

          <div role="tablist" aria-label={t('Ingresar o crear cuenta')} className="mt-6 inline-flex rounded-full border border-tinta p-1">
            {(['ingresar', 'crear'] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={modo === m}
                onClick={() => { setModo(m); setError(''); }}
                className={`min-h-10 rounded-full px-4 text-[0.9375rem] font-bold ${modo === m ? 'bg-tinta text-arena' : 'text-tinta'}`}
              >
                {m === 'ingresar' ? t('Ingresar') : t('Crear cuenta')}
              </button>
            ))}
          </div>

          <form onSubmit={enviar} className="mt-6 max-w-md space-y-4" noValidate>
            {modo === 'crear' && (
              <div>
                <label htmlFor="c-nombre" className="block text-[0.875rem] font-semibold">{t('Nombre completo')}</label>
                <input id="c-nombre" autoComplete="name" className={campo} value={nombre} onChange={(e) => setNombre(e.target.value)} />
              </div>
            )}
            <div>
              <label htmlFor="c-email" className="block text-[0.875rem] font-semibold">{t('Correo')}</label>
              <input id="c-email" type="email" autoComplete="email" className={campo} value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            {modo === 'crear' && (
              <div>
                <label htmlFor="c-tel" className="block text-[0.875rem] font-semibold">{t('Teléfono / WhatsApp')} <span className="font-normal text-roca">({t('opcional')})</span></label>
                <input id="c-tel" type="tel" autoComplete="tel" className={campo} value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="+55 11 91234-5678" />
              </div>
            )}
            <div>
              <label htmlFor="c-clave" className="block text-[0.875rem] font-semibold">{t('Contraseña')}</label>
              <input id="c-clave" type="password" autoComplete={modo === 'crear' ? 'new-password' : 'current-password'} className={campo} value={clave} onChange={(e) => setClave(e.target.value)} />
            </div>
            {modo === 'crear' && (
              <fieldset className="rounded-2xl bg-espuma p-4">
                <legend className="px-1 text-[0.875rem] font-semibold">{t('¿Qué correos quieres recibir?')}</legend>
                {/* Desmarcadas por defecto: el consentimiento debe ser expreso (LGPD) */}
                {([
                  ['ofertas', 'Ofertas y descuentos'],
                  ['olas', 'Aviso de buenas olas (la pizarra de la semana)'],
                  ['club', 'Novedades del club y tablas nuevas'],
                ] as const).map(([k, texto]) => (
                  <label key={k} className="mt-2 flex min-h-10 cursor-pointer items-center gap-3 text-[0.9375rem]">
                    <input type="checkbox" className="h-5 w-5 accent-tinta" checked={prefs[k]} onChange={(e) => setPrefs({ ...prefs, [k]: e.target.checked })} />
                    {t(texto)}
                  </label>
                ))}
                <p className="mt-2 text-[0.8125rem] text-roca">{t('Puedes cambiarlo cuando quieras desde tu cuenta.')}</p>
              </fieldset>
            )}
            {error && <p className="text-[0.9375rem] font-semibold text-peligro" role="alert">{t(error)}</p>}
            <button type="submit" disabled={enviando} className={`${btnPrimario} w-full`}>
              {modo === 'crear' ? t('Crear mi cuenta') : t('Ingresar')}
            </button>
            <p className="text-[0.8125rem] text-roca">{t('Demostración: la cuenta se guarda solo en este navegador.')}</p>
          </form>
        </div>

        {/* Lo que trae la cuenta, mostrado como lo que vas a tener: un carné de cliente (de la misma
            familia que los del club) con tu nombre mientras lo escribes y las Olas de bienvenida, y
            abajo el cupón de la primera reserva, como un talón suelto. */}
        <aside className="md:pt-6" aria-label={t('Con tu cuenta')}>
          <p className="ancho-condensado text-[0.8125rem] font-bold uppercase tracking-[0.18em] text-roca">{t('Lo que te llevas al crearla')}</p>
          <div className="mt-3 [filter:drop-shadow(0_2px_1px_rgba(15,42,48,0.16))_drop-shadow(0_18px_24px_rgba(15,42,48,0.24))]">
            <div
              className="carne-perforado relative overflow-hidden rounded-2xl px-6 pb-6 pt-8 text-tinta"
              style={{
                background: 'linear-gradient(115deg, transparent 38%, rgba(255,255,255,0.55) 46%, transparent 54%), linear-gradient(160deg, #fffdf7 0%, #f6efe2 60%, #efe4d1 100%)',
                boxShadow: 'inset 0 0 0 1px rgba(15,42,48,0.12)',
              }}
            >
              <div className="pointer-events-none absolute -right-14 -top-10 opacity-[0.045]" aria-hidden="true"><Isotipo size={230} /></div>
              <div className="relative flex items-center justify-between gap-3">
                <span className="flex items-center gap-2.5 text-cochayuyo">
                  <Isotipo size={26} />
                  <span className="leading-tight">
                    <span className="block font-display text-[0.9375rem] font-extrabold">Quila Surf Club</span>
                    <span className="ancho-condensado block text-[0.6875rem] font-bold uppercase tracking-[0.18em] opacity-80">{t('Cuenta de cliente')}</span>
                  </span>
                </span>
                <span className="rounded-full border border-cochayuyo/40 px-2.5 py-0.5 font-mono text-[0.75rem] font-bold tracking-[0.18em] text-cochayuyo">{t('GRATIS')}</span>
              </div>

              {/* Saldo de Olas: cada ola dibujada vale 100; la de bienvenida deja una y media llenas */}
              <div className="relative mt-6">
                <p className="flex items-baseline gap-2">
                  <span className="font-display text-[2.75rem] font-extrabold leading-none tabular-nums">{OLAS_BIENVENIDA}</span>
                  <span className="font-bold">{t('Olas')}</span>
                  <span className="ml-auto text-[0.9375rem] text-roca">= {precio((OLAS_BIENVENIDA / OLAS_POR_DESCUENTO) * 10)}</span>
                </p>
                {/* Sellos, como una tarjeta de puntos: cada uno vale 100 Olas y se llena desde abajo,
                    como el nivel del agua (150 Olas = uno lleno y otro a la mitad) */}
                <div className="mt-3 flex justify-between gap-2" aria-hidden="true">
                  {Array.from({ length: 5 }, (_, k) => {
                    const lleno = Math.max(0, Math.min(1, OLAS_BIENVENIDA / OLAS_POR_DESCUENTO - k));
                    const corte = `inset(${((1 - lleno) * 100).toFixed(1)}% 0 0 0)`;
                    return (
                      <span key={k} className={`relative grid h-11 w-11 place-items-center overflow-hidden rounded-full ${lleno > 0 ? 'ring-2 ring-[#00869F]' : 'border-2 border-dashed border-tinta/20'}`}>
                        <span className="absolute inset-0 bg-[#00869F]" style={{ clipPath: corte }} />
                        <Waves size={22} strokeWidth={2.25} className="absolute text-tinta/25" />
                        <Waves size={22} strokeWidth={2.25} className="absolute text-white" style={{ clipPath: corte }} />
                      </span>
                    );
                  })}
                </div>
                <p className="mt-2 text-[0.8125rem] text-roca">{t('Regalo de bienvenida. Cada sello son 100 Olas = {precio}; cada reserva suma más.').replace('{precio}', precio(10))}</p>
              </div>

              <div className="relative mt-5 border-t border-tinta/15 pt-3 font-mono uppercase" style={{ containerType: 'inline-size' }}>
                {(() => {
                  const n = nombre.trim() || t('Tu nombre aquí');
                  return (
                    <p className="truncate font-bold tracking-[0.08em]" style={{ fontSize: `clamp(0.625rem, calc(100cqi / ${(Math.max(n.length, 1) * 0.7).toFixed(2)}), 0.9375rem)` }}>{n}</p>
                  );
                })()}
                <p className="mt-0.5 text-[0.75rem] tracking-[0.12em] text-roca">{t('Cliente desde {anio}').replace('{anio}', String(new Date().getFullYear()))}</p>
              </div>
            </div>
          </div>

          {/* Cupón de la primera reserva: un talón aparte, con el código */}
          <div className="ticket mx-3 -mt-1 [filter:drop-shadow(0_6px_10px_rgba(15,42,48,0.18))]">
            <div className="ticket-talon-v flex items-center gap-4 rounded-b-md bg-[#fffaf2] px-5 pb-4 pt-5">
              <span className="whitespace-nowrap font-display text-[1.75rem] font-extrabold leading-none text-copihue">−10 %</span>
              <span className="min-w-0 text-[0.875rem] leading-snug">
                {t('En tu primera reserva')}
                <span className="mt-1 block w-fit rounded border border-dashed border-tinta/30 px-1.5 py-0.5 font-mono text-[0.8125rem] font-bold tracking-[0.1em]">{CUPON_BIENVENIDA}</span>
              </span>
            </div>
          </div>

          <ul className="mt-6 space-y-2 px-1 text-[0.9375rem]">
            <li><span className="font-bold">{t('Invita a un amigo')}:</span> {t('Tu amigo tiene 10 % en su primera reserva y tú ganas 100 Olas.')}</li>
            <li><span className="font-bold">{t('¿Surfeas seguido?')}</span> {t('Con la membresía, tus tablas pueden salir incluidas cada mes.')}{' '}
              <Link to="/club" className="font-bold text-copihue-oscuro underline underline-offset-4">{t('Ver la membresía')}</Link>
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
