import { useState, type FormEvent } from 'react';
import { NEGOCIO } from '../data';
import { btnPrimario, campo, Migaja, Titulo } from '../components/ui';
import { useIdioma } from '../i18n/idioma';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function ContactoPage() {
  const { t } = useIdioma();
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [asunto, setAsunto] = useState('Consulta general');
  const [mensaje, setMensaje] = useState('');
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [enviado, setEnviado] = useState(false);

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

      <div className="mt-12 grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-8">
          <div>
            <h2 className="font-display text-[1.125rem] font-extrabold">{t('Dónde estamos')}</h2>
            <p className="mt-2 text-roca">{t(NEGOCIO.direccion)}</p>
            <p className="mt-1 text-[0.8125rem] text-roca">{t('Mapa de ejemplo: se integra con Google Maps al publicar.')}</p>
          </div>
          <div>
            <h2 className="font-display text-[1.125rem] font-extrabold">{t('Horario')}</h2>
            <p className="mt-2 text-[0.9375rem]">{t('Lunes a domingo')} · 08:30 – 19:30</p>
          </div>
          <div>
            <h2 className="font-display text-[1.125rem] font-extrabold">{t('Teléfono y correo')}</h2>
            <p className="mt-2 text-roca">{t(NEGOCIO.telefono)}</p>
            <p className="mt-1 text-roca">{t(NEGOCIO.email)}</p>
          </div>
        </div>

        <div>
          {enviado ? (
            <div role="status" className="rounded-2xl border-l-8 border-ok bg-espuma p-6">
              <p className="font-display text-[1.25rem] font-extrabold">{t('Mensaje recibido')}</p>
              <p className="mt-2 text-roca">
                {t('Te responderemos a')} {email} {t('lo antes posible. En esta demostración el mensaje no se envía a ninguna parte.')}
              </p>
            </div>
          ) : (
            <form onSubmit={enviar} noValidate className="space-y-5">
              <div>
                <label htmlFor="c-nombre" className="block text-[0.875rem] font-semibold text-roca">{t('Nombre')}</label>
                <input id="c-nombre" className={campo} value={nombre} onChange={(e) => setNombre(e.target.value)} aria-invalid={!!errores.nombre} />
                {errores.nombre && <p className="mt-1 text-[0.875rem] text-peligro">{t(errores.nombre)}</p>}
              </div>
              <div>
                <label htmlFor="c-email" className="block text-[0.875rem] font-semibold text-roca">{t('Correo')}</label>
                <input id="c-email" type="email" className={campo} value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errores.email} />
                {errores.email && <p className="mt-1 text-[0.875rem] text-peligro">{t(errores.email)}</p>}
              </div>
              <div>
                <label htmlFor="c-asunto" className="block text-[0.875rem] font-semibold text-roca">{t('Asunto')}</label>
                <select id="c-asunto" className={campo} value={asunto} onChange={(e) => setAsunto(e.target.value)}>
                  {asuntos.map((a) => <option key={a} value={a}>{t(a)}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="c-mensaje" className="block text-[0.875rem] font-semibold text-roca">{t('Mensaje')}</label>
                <textarea id="c-mensaje" rows={5} className={campo} value={mensaje} onChange={(e) => setMensaje(e.target.value)} aria-invalid={!!errores.mensaje} />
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
