import { useEffect, useState, type FormEvent } from 'react';
import { Clock, Mail, Phone } from 'lucide-react';
import { CONDICIONES, NEGOCIO } from '../data';
import { FotoPlaya } from '../components/AntesDeIr';
import { Isotipo } from '../components/Logo';
import { btnPrimario, Migaja, Titulo } from '../components/ui';
import { useIdioma } from '../i18n/idioma';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Minutos desde medianoche en la hora de la playa (Brasil), para saber si el local está abierto. */
function minutosEnLaPlaya() {
  const [h, m] = new Date()
    .toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'America/Sao_Paulo' })
    .split(':')
    .map(Number);
  return h * 60 + m;
}
const [ABRE, CIERRA] = CONDICIONES.horario.split('–').map((x) => {
  const [h, m] = x.trim().split(':').map(Number);
  return h * 60 + m;
});

// Los campos de la postal: se escribe sobre renglones, como a mano
const RENGLON = 'w-full border-0 border-b-2 border-dashed border-tinta/25 bg-transparent px-0 py-2 text-[1rem] text-tinta placeholder:text-roca/70 focus:border-solid focus:border-tinta focus:outline-none';

export default function ContactoPage() {
  const { t } = useIdioma();
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [asunto, setAsunto] = useState('Consulta general');
  const [mensaje, setMensaje] = useState('');
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [enviado, setEnviado] = useState(false);
  const [ahora, setAhora] = useState(minutosEnLaPlaya);

  useEffect(() => {
    const id = window.setInterval(() => setAhora(minutosEnLaPlaya()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  const abierto = ahora >= ABRE && ahora < CIERRA;

  function enviar(e: FormEvent) {
    e.preventDefault();
    const nuevos: Record<string, string> = {};
    if (nombre.trim().length < 2) nuevos.nombre = 'Escribe tu nombre.';
    if (!EMAIL.test(email.trim())) nuevos.email = 'Revisa el correo.';
    if (mensaje.trim().length < 10) nuevos.mensaje = 'Cuéntanos un poco más (mínimo 10 caracteres).';
    setErrores(nuevos);
    if (Object.keys(nuevos).length === 0) setEnviado(true);
  }

  const asuntos = ['Consulta general', 'Arriendo de tabla', 'Clases de surf', 'Cambio o cancelación'];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-16">
      <Migaja items={[{ to: '/', label: 'Inicio' }, { label: 'Contacto' }]} />
      <Titulo as="h1" className="mt-6">{t('Escríbenos o pasa por el local')}</Titulo>

      <div className="mt-10 grid gap-12 lg:grid-cols-2 lg:items-start">
        {/* Dónde estamos: la misma foto de la playa de la portada, con el local marcado */}
        <div>
          <FotoPlaya
            puntos={[1]}
            leyendaDerecha
            leyenda={
              <>
                <p className="font-display text-[1.25rem] font-extrabold leading-tight">{t('El local')}</p>
                <p className="mt-1 text-[0.875rem] leading-snug text-roca">{t(NEGOCIO.direccion)}</p>
              </>
            }
          />
          <p className="mt-4 text-[0.9375rem] text-roca lg:hidden">
            <span className="font-semibold text-tinta">{t('El local')}:</span> {t(NEGOCIO.direccion)}
          </p>

          <ul className="mt-6 divide-y divide-linea border-y border-linea">
            <li className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3.5">
              <Clock size={20} className="shrink-0 text-roca" aria-hidden="true" />
              <span className="flex-1">{t('Lunes a domingo')} · <span className="whitespace-nowrap">{CONDICIONES.horario}</span></span>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.8125rem] font-bold ${abierto ? 'bg-ok/10 text-ok' : 'bg-tinta/10 text-roca'}`}>
                <span className={`h-2 w-2 rounded-full ${abierto ? 'bg-ok' : 'bg-roca/60'}`} aria-hidden="true" />
                {abierto ? t('Abierto ahora') : t('Cerrado ahora')}
              </span>
            </li>
            <li className="flex items-center gap-3 py-3.5">
              <Phone size={20} className="shrink-0 text-roca" aria-hidden="true" />
              <span>{t(NEGOCIO.telefono)}</span>
            </li>
            <li className="flex items-center gap-3 py-3.5">
              <Mail size={20} className="shrink-0 text-roca" aria-hidden="true" />
              <span className="min-w-0 break-words">{t(NEGOCIO.email)}</span>
            </li>
          </ul>
          <p className="mt-2 text-[0.8125rem] text-roca">{t('La hora es la de la playa (Brasil).')}</p>
        </div>

        {/* El formulario es una postal: sello, «Para:» y renglones donde se escribe */}
        <div className="relative rotate-[-0.6deg] rounded-[4px] bg-[#fffaf2] p-6 shadow-[0_2px_2px_rgba(15,42,48,0.08),0_18px_36px_-14px_rgba(15,42,48,0.4)] md:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="ancho-condensado text-[0.8125rem] font-bold uppercase tracking-[0.18em] text-copihue-oscuro">{t('Postal')}</p>
              <p className="mt-1 font-display text-[1.125rem] font-extrabold">
                <span className="font-normal text-roca">{t('Para')}:</span> {NEGOCIO.nombre}
              </p>
            </div>
            {/* Sello: papel blanco con el borde picado (puntos del color de la postal) */}
            <span className="shrink-0 rotate-[4deg] border-[5px] border-dotted border-[#fffaf2] bg-white p-1 shadow-[0_1px_3px_rgba(15,42,48,0.25)]" aria-hidden="true">
              <span className="flex h-[4.5rem] w-14 flex-col items-center justify-center gap-1 bg-cochayuyo text-arena">
                <Isotipo size={28} />
                <span className="ancho-condensado text-[0.5625rem] font-bold uppercase tracking-[0.16em]">Brasil</span>
              </span>
            </span>
          </div>

          {enviado ? (
            <div role="status" className="mt-8 border-t-2 border-dashed border-tinta/20 pt-6">
              <p className="font-display text-[1.375rem] font-extrabold">{t('Mensaje recibido')}</p>
              <p className="mt-2 text-roca">
                {t('Te responderemos a')} {email} {t('lo antes posible. En esta demostración el mensaje no se envía a ninguna parte.')}
              </p>
            </div>
          ) : (
            <form onSubmit={enviar} noValidate className="mt-6 space-y-6">
              <fieldset>
                <legend className="text-[0.875rem] font-semibold text-roca">{t('Asunto')}</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {asuntos.map((a) => (
                    <label key={a} className={`cursor-pointer rounded-full border-2 px-3.5 py-1.5 text-[0.9375rem] font-semibold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-tinta ${asunto === a ? 'border-tinta bg-tinta text-arena' : 'border-tinta/20 text-tinta hover:border-tinta/50'}`}>
                      <input type="radio" name="asunto" value={a} checked={asunto === a} onChange={() => setAsunto(a)} className="sr-only" />
                      {t(a)}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="c-nombre" className="block text-[0.875rem] font-semibold text-roca">{t('Nombre')}</label>
                  <input id="c-nombre" className={RENGLON} value={nombre} onChange={(e) => setNombre(e.target.value)} aria-invalid={!!errores.nombre} autoComplete="name" />
                  {errores.nombre && <p className="mt-1 text-[0.875rem] text-peligro">{t(errores.nombre)}</p>}
                </div>
                <div>
                  <label htmlFor="c-email" className="block text-[0.875rem] font-semibold text-roca">{t('Correo')}</label>
                  <input id="c-email" type="email" className={RENGLON} value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errores.email} autoComplete="email" />
                  {errores.email && <p className="mt-1 text-[0.875rem] text-peligro">{t(errores.email)}</p>}
                </div>
              </div>
              <div>
                <label htmlFor="c-mensaje" className="block text-[0.875rem] font-semibold text-roca">{t('Mensaje')}</label>
                <textarea
                  id="c-mensaje"
                  rows={5}
                  className="mt-1 block w-full resize-y border-0 bg-transparent px-0 text-[1rem] leading-8 text-tinta focus:outline-none [background-attachment:local] [background-image:repeating-linear-gradient(transparent_0_31px,rgba(15,42,48,0.18)_31px_32px)] focus:[background-image:repeating-linear-gradient(transparent_0_31px,rgba(15,42,48,0.45)_31px_32px)]"
                  value={mensaje}
                  onChange={(e) => setMensaje(e.target.value)}
                  aria-invalid={!!errores.mensaje}
                />
                {errores.mensaje && <p className="mt-1 text-[0.875rem] text-peligro">{t(errores.mensaje)}</p>}
              </div>
              <button type="submit" className={btnPrimario}>{t('Enviar mensaje')}</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
