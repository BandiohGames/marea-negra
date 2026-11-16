import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Check } from 'lucide-react';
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

  const beneficios = [
    'Tus reservas, en un solo lugar.',
    '10 % de descuento en tu primera reserva.',
    'Olas por cada reserva: se canjean como descuento.',
    'Avisos de buenas olas, solo si los quieres.',
  ];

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

        <aside className="rounded-3xl bg-tinta p-6 text-arena md:p-8">
          <p className="ancho-condensado text-[0.9375rem] font-bold text-sol">{t('Con tu cuenta')}</p>
          <ul className="mt-4 space-y-3">
            {beneficios.map((b) => (
              <li key={b} className="flex gap-3 text-[1rem]"><Check size={20} className="mt-0.5 shrink-0 text-sol" aria-hidden="true" />{t(b)}</li>
            ))}
          </ul>
          <div className="mt-6 rounded-2xl bg-arena/10 p-4">
            <p className="font-display text-[1.125rem] font-extrabold">{t('¿Surfeas seguido?')}</p>
            <p className="mt-1 text-[0.9375rem] text-arena/85">{t('Con la membresía, tus tablas pueden salir incluidas cada mes.')}</p>
            <Link to="/club" className="mt-3 inline-flex min-h-10 items-center font-bold text-sol underline underline-offset-4">{t('Ver la membresía')}</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
