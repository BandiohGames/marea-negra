import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { btnPrimario, campo, Migaja, Titulo } from '../components/ui';
import { useIdioma } from '../i18n/idioma';
import { ingresar, registrar, useCuenta } from '../lib/cuentas';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Ingresar o crear cuenta. Es opcional: arrendar y tomar clases funciona igual sin cuenta.
export default function IngresarPage() {
  const { t } = useIdioma();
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

        {/* Lo que trae la cuenta, mostrado como la ficha que vas a tener (no una lista de ventajas):
            el nombre se llena mientras lo escribes, las olas parten en cero y el cupón de la primera
            reserva queda esperando. Papel pegado con cinta, como la tabla del día en la pizarra. */}
        <aside className="relative mt-4 rotate-[0.8deg] rounded-[3px] bg-[#fffaf2] p-6 text-tinta shadow-[0_2px_2px_rgba(15,42,48,0.08),0_18px_36px_-14px_rgba(15,42,48,0.4)] md:mt-10 md:p-7" aria-label={t('Con tu cuenta')}>
          <span aria-hidden="true" className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-2 bg-[#efe3c4]/85 shadow-sm" />
          <p className="ancho-condensado text-[0.8125rem] font-bold uppercase tracking-[0.18em] text-copihue-oscuro">{t('Tu ficha en Quila')}</p>
          <p className="mt-2 truncate font-display text-[1.5rem] font-extrabold leading-tight">{nombre.trim() || t('Tu nombre aquí')}</p>
          <p className="mt-1 text-[0.9375rem] text-roca">{t('Tus reservas, en un solo lugar.')}</p>

          <div className="mt-5 border-t border-dashed border-tinta/20 pt-4">
            <div className="flex items-center justify-between gap-3">
              <p className="font-bold">{t('Olas')}</p>
              <p className="font-mono text-[0.875rem] tabular-nums text-roca">0</p>
            </div>
            <div className="mt-2 flex gap-1.5" aria-hidden="true">
              {Array.from({ length: 8 }, (_, k) => (
                <svg key={k} viewBox="0 0 24 12" className="h-3 flex-1 text-tinta/20"><path d="M1 9 C5 9 5 3 9 3 S13 9 17 9 S21 5 23 5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
              ))}
            </div>
            <p className="mt-2 text-[0.875rem] text-roca">{t('Olas por cada reserva: se canjean como descuento.')}</p>
          </div>

          {/* Cupón de la primera reserva: talón con borde picado a la izquierda */}
          <div className="mt-5 flex items-stretch overflow-hidden rounded-md border-2 border-dashed border-copihue/50">
            <span className="flex items-center whitespace-nowrap bg-copihue px-3 font-display text-[1.25rem] font-extrabold text-[#fff4e0]">−10 %</span>
            <span className="px-3 py-2 text-[0.875rem] leading-snug">{t('10 % de descuento en tu primera reserva.')}</span>
          </div>

          <p className="mt-4 text-[0.875rem] text-roca">{t('Avisos de buenas olas, solo si los quieres.')}</p>
          <p className="mt-5 border-t border-dashed border-tinta/20 pt-4 text-[0.9375rem]">
            <span className="font-bold">{t('¿Surfeas seguido?')}</span> {t('Con la membresía, tus tablas pueden salir incluidas cada mes.')}{' '}
            <Link to="/club" className="font-bold text-copihue-oscuro underline underline-offset-4">{t('Ver la membresía')}</Link>
          </p>
        </aside>
      </div>
    </div>
  );
}
