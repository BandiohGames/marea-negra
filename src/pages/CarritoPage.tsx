import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { NEGOCIO } from '../data';
import {
  actualizarItem,
  fechaFinItem,
  problemasDelCarrito,
  quitarDelCarrito,
  quitarVarios,
  resumenItem,
  useCarrito,
  type ItemCarrito,
  type ProblemaItem,
} from '../lib/carrito';
import { hoyISO } from '../lib/reservas';
import { enviarReservas, useReservas } from '../lib/misReservas';
import { useDisponibilidad } from '../lib/disponibilidad';
import { textoError } from '../lib/api';
import { enlaceWhatsApp } from '../lib/whatsapp';
import { AlertaError, btnPrimario, btnSecundario, campo, Contador, etiquetaCampo, panel, Segmentos, Titulo } from '../components/ui';
import { Miniatura } from '../components/Silueta';
import { useIdioma } from '../i18n/idioma';
import { QuiverDePie } from '../components/Encabezados';
import { useNombreTabla } from '../lib/estatura';
import { IconoWhatsApp } from '../components/IconoWhatsApp';

const TALLAS = ['XS', 'S', 'M', 'L', 'XL'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const TEXTO_PROBLEMA: Record<Exclude<ProblemaItem, null>, string> = {
  'fecha-pasada': 'Esta fecha ya pasó. Elige hoy o una fecha más adelante.',
  'sin-stock': 'No quedan unidades de esta tabla para esas fechas. Cambia la fecha o los días.',
  'choca-en-carrito': 'Ya tienes esta tabla en el carrito para esos días y no quedan más unidades. Cambia la fecha de una de las dos.',
  'unidad-ocupada': 'Ese diseño está ocupado en esas fechas. Elige otro diseño libre o cambia la fecha.',
};

function MensajeError({ id, children }: { id: string; children: React.ReactNode }) {
  return <p id={id} className="mt-1 text-[0.875rem] font-semibold text-peligro">{children}</p>;
}

function useFechaCorta() {
  const { locale } = useIdioma();
  return (iso: string) => {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' });
  };
}

function Confirmados({ codigos }: { codigos: string[] }) {
  const { t, precio } = useIdioma();
  const fecha = useFechaCorta();
  const { estado, reservas } = useReservas(codigos);
  const mensaje = [
    t('Hola, acabo de enviar estas solicitudes de arriendo:'),
    ...reservas.map((r) => `${r.codigo}: ${r.referenciaNombre}, ${fecha(r.fechaInicio)}`),
  ].join('\n');
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 md:py-16">
      <div className="rounded-md bg-cochayuyo p-6 text-arena md:p-8">
        <p role="status" className="ancho-condensado text-[0.9375rem] font-bold text-sol">{t('Solicitud enviada')}</p>
        <h1 className="mt-2 font-display text-[1.875rem] font-extrabold leading-[1.1] md:text-[2.25rem]">{t('Recibimos tus solicitudes')}</h1>
        <p className="mt-3 text-arena/90">{t('Cada tabla tiene su propio código. Guárdalos: sirven para consultar cada reserva.')}</p>
      </div>
      <ul className={`mt-8 divide-y divide-linea ${panel}`}>
        {estado !== 'listo' && <li className="px-5 py-4 text-roca">{codigos.join(', ')}</li>}
        {reservas.map((r) => (
          <li key={r.codigo}>
            <Link to={`/reserva-confirmada/${r.codigo}`} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-arena">
              <div>
                <p className="font-bold">{r.referenciaNombre}{r.unidadNombre ? `, ${t(r.unidadNombre)}` : ''}</p>
                <p className="text-[0.875rem] text-roca">
                  {fecha(r.fechaInicio)}, {r.modo === 'medio' ? t('medio día') : `${r.dias ?? 1} ${t((r.dias ?? 1) === 1 ? 'día' : 'días')}`}
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold tracking-[0.04em] underline decoration-2 underline-offset-4">{r.codigo}</p>
                <p className="text-[0.875rem] text-roca">{precio(r.total)}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <a href={enlaceWhatsApp(mensaje)} target="_blank" rel="noopener noreferrer" className={btnSecundario}>
          <IconoWhatsApp size={20} /> {t('Avisar por WhatsApp')}
        </a>
        <Link to="/" className={btnPrimario}>{t('Volver al inicio')}</Link>
      </div>
    </div>
  );
}

function ArticuloCarrito({ it, problema, faltaTalla }: { it: ItemCarrito; problema: ProblemaItem; faltaTalla: boolean }) {
  const { t, num, precio } = useIdioma();
  const nombreDe = useNombreTabla();
  const fecha = useFechaCorta();
  const { tabla, total, dias } = resumenItem(it);
  if (!tabla) return null;
  const p = `item-${it.id}`;
  const unidadActual = tabla.unidades.find((u) => u.id === it.unidad) ?? tabla.unidades[0];
  return (
    <li className={`p-5 ${panel} ${problema ? 'border-peligro' : ''}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link to={`/tablas/${tabla.slug}`} className="font-display text-[1.125rem] font-extrabold hover:underline">{nombreDe(tabla)}</Link>
          <p className="text-[0.875rem] text-roca">{tabla.largoCm} cm, {num(tabla.litros)} L</p>
        </div>
        <p className="text-right text-[1.125rem] font-bold tabular-nums">{precio(total)}</p>
      </div>
      <div className="mt-3 flex items-center gap-4">
        {unidadActual && <Miniatura tabla={tabla} unidad={unidadActual} className="h-24 w-24 bg-arena" />}
        {tabla.unidades.length > 1 ? (
          <div className="min-w-0 flex-1">
            <label htmlFor={`${p}-unidad`} className={etiquetaCampo}>{t('Diseño')}</label>
            <select id={`${p}-unidad`} className={campo} value={unidadActual?.id ?? ''} onChange={(e) => actualizarItem(it.id, { unidad: e.target.value })}>
              {tabla.unidades.map((u) => <option key={u.id} value={u.id}>{t(u.nombre)}</option>)}
            </select>
          </div>
        ) : (
          <p className="text-[0.9375rem]"><span className="block text-[0.8125rem] text-roca">{t('Diseño')}</span><span className="font-bold">{unidadActual ? t(unidadActual.nombre) : ''}</span></p>
        )}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <span className={etiquetaCampo}>{t('Modalidad')}</span>
          <Segmentos
            nombre={`${p}-modo`}
            valor={it.modo}
            opciones={[['dias', 'Por días'], ['medio', 'Medio día']] as const}
            onChange={(v) => actualizarItem(it.id, { modo: v })}
          />
        </div>
        <div>
          <label htmlFor={`${p}-inicio`} className={etiquetaCampo}>{t('Fecha de inicio')}</label>
          <input
            id={`${p}-inicio`}
            type="date"
            min={hoyISO()}
            value={it.inicio}
            onChange={(e) => e.target.value && actualizarItem(it.id, { inicio: e.target.value })}
            className={campo}
          />
        </div>
        {it.modo === 'dias' && (
          <div>
            <span className={etiquetaCampo}>{t('Días')}</span>
            <Contador id={`${p}-dias`} valor={dias} min={1} max={7} onChange={(v) => actualizarItem(it.id, { dias: v })} />
            <p className="mt-1 text-[0.8125rem] text-roca">{t('Devuelves el')} {fecha(fechaFinItem({ ...it, dias }))}</p>
          </div>
        )}
        <div className="space-y-1">
          <span className={etiquetaCampo}>{t('Equipamiento')}</span>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[0.9375rem]">
            <input type="checkbox" className="h-5 w-5 accent-tinta" checked={it.traje} onChange={(e) => actualizarItem(it.id, { traje: e.target.checked })} />
            {t('Lycra UV')}
          </label>
          {it.traje && (
            <div className="pb-2">
              <label htmlFor={`${p}-talla`} className="sr-only">{t('Talla de la lycra')}</label>
              <select id={`${p}-talla`} className={`${campo} mt-0 ${!it.talla ? 'border-aviso' : ''}`} aria-invalid={faltaTalla} aria-describedby={faltaTalla ? `${p}-talla-error` : undefined} value={it.talla} onChange={(e) => actualizarItem(it.id, { talla: e.target.value })}>
                <option value="">{t('Talla de la lycra')}…</option>
                {TALLAS.map((tl) => <option key={tl}>{tl}</option>)}
              </select>
              {faltaTalla && <MensajeError id={`${p}-talla-error`}>{t('Elige la talla de la lycra.')}</MensajeError>}
            </div>
          )}
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[0.9375rem]">
            <input type="checkbox" className="h-5 w-5 accent-tinta" checked={it.botines} onChange={(e) => actualizarItem(it.id, { botines: e.target.checked })} />
            {t('Escarpines para roca')}
          </label>
        </div>
      </div>

      {problema && <p role="alert" className="mt-4 rounded-md bg-peligro/10 p-3 text-[0.9375rem] font-semibold text-peligro">{t(TEXTO_PROBLEMA[problema])}</p>}

      <button
        type="button"
        onClick={() => quitarDelCarrito(it.id)}
        className="mt-4 inline-flex min-h-11 items-center gap-2 text-[0.875rem] font-bold text-roca hover:text-peligro"
      >
        <Trash2 size={16} aria-hidden="true" /> {t('Quitar')} <span className="sr-only">{nombreDe(tabla)}</span>
      </button>
    </li>
  );
}

export default function CarritoPage() {
  const { t, precio } = useIdioma();
  const nombreDe = useNombreTabla();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const items = useCarrito();
  const fecha = useFechaCorta();

  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [error, setError] = useState('');
  // Al enviar se marcan TODOS los campos que faltan; cada aviso se va solo al corregir su campo
  const [revisado, setRevisado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const disponibilidad = useDisponibilidad();

  const codigosParam = params.get('codigos');
  if (codigosParam) return <Confirmados codigos={codigosParam.split(',').filter(Boolean)} />;

  const problemas = problemasDelCarrito(items, disponibilidad.datos.ocupadas);
  const conProblema = items.filter((it) => problemas[it.id]).length;
  const totalGeneral = items.reduce((suma, it) => suma + resumenItem(it).total, 0);

  const faltas: Record<string, string> = {};
  if (nombre.trim().length < 3) faltas['c-nombre-carrito'] = 'Escribe tu nombre completo.';
  if (!EMAIL.test(email.trim())) faltas['c-email-carrito'] = 'Revisa el correo: falta algo como nombre@dominio.cl';
  if (!/^\d{8,15}$/.test(telefono.replace(/[\s+()-]/g, ''))) faltas['c-tel-carrito'] = 'Ingresa un teléfono o WhatsApp válido (mínimo 8 dígitos).';
  const falta = (id: string) => (revisado && faltas[id] ? faltas[id] : '');
  const marca = (id: string) => ({ 'aria-invalid': !!falta(id), 'aria-describedby': falta(id) ? `${id}-error` : undefined });

  const mensajeWhatsApp = [
    t('Hola, quiero arrendar:'),
    ...items.map((it) => {
      const { tabla, dias } = resumenItem(it);
      const cuando = it.modo === 'medio' ? `${fecha(it.inicio)}, ${t('medio día')}` : `${fecha(it.inicio)}, ${dias} ${t((dias) === 1 ? 'día' : 'días')}`;
      const extras = [it.traje ? `${t('lycra')} ${it.talla}`.trim() : '', it.botines ? t('escarpines') : ''].filter(Boolean).join(', ');
      const diseno = tabla?.unidades.find((u) => u.id === it.unidad)?.nombre;
      return `- ${tabla ? nombreDe(tabla) : ''}${diseno ? ` ${t(diseno)}` : ''}: ${cuando}${extras ? ` (${extras})` : ''}`;
    }),
    `${t('Total')}: ${precio(totalGeneral)}`,
    nombre.trim() ? `${t('Nombre')}: ${nombre.trim()}` : '',
  ].filter(Boolean).join('\n');

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (enviando || items.length === 0) return;
    setError('');
    if (conProblema > 0) return setError('Hay tablas con problemas en el carrito. Corrígelas antes de reservar.');
    const sinTalla = items.find((it) => it.traje && !it.talla);
    const primero = sinTalla ? `item-${sinTalla.id}-talla` : Object.keys(faltas)[0];
    if (primero) {
      setRevisado(true);
      document.getElementById(primero)?.focus();
      return;
    }

    setEnviando(true);
    try {
      const contacto = { nombre: nombre.trim(), email: email.trim().toLowerCase(), telefono: telefono.trim() };
      const hechas = await enviarReservas(
        contacto,
        items.map((it) => ({
          tipo: 'arriendo', slug: it.slug, unidad: it.unidad, modo: it.modo, dias: resumenItem(it).dias, inicio: it.inicio,
          traje: it.traje, talla: it.traje ? it.talla : undefined, botines: it.botines,
        })),
      );
      navigate(`/carrito?codigos=${hechas.map((r) => r.codigo).join(',')}`);
      quitarVarios(items.map((it) => it.id));
    } catch (e2) {
      // Todo o nada: si una tabla ya no está, no se reserva ninguna y el carrito queda como estaba
      setError(textoError(e2));
    } finally {
      setEnviando(false);
    }
  }

  if (items.length === 0) {
    return (
      // Vacío: en vez de una línea y un botón, el quiver completo a escala, listo para elegir
      <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-end">
          <div>
            <Titulo as="h1">{t('Tu carrito está vacío')}</Titulo>
            <p className="mt-3 max-w-md text-roca">{t('Agrega tablas desde el catálogo para reservarlas juntas.')}</p>
            <Link to="/tablas" className={`${btnPrimario} mt-6`}>{t('Ver tablas')}</Link>
          </div>
          <QuiverDePie />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-16">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <Titulo as="h1">{t('Tu carrito')}</Titulo>
        <Link to="/tablas" className="text-[0.9375rem] font-bold underline decoration-2 underline-offset-4">{t('Agregar otra tabla')}</Link>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div>
          <ul className="space-y-4">
            {items.map((it) => <ArticuloCarrito key={it.id} it={it} problema={problemas[it.id] ?? null} faltaTalla={revisado && it.traje && !it.talla} />)}
          </ul>
        </div>

        <form onSubmit={enviar} noValidate className={`h-fit space-y-5 p-6 lg:sticky lg:top-24 ${panel} border-tinta`} aria-label={t('Tus datos')}>
          <div className="flex items-baseline justify-between border-b border-linea pb-4">
            <span className="font-display text-[1.125rem] font-extrabold">
              {t('Total')} <span className="text-[0.875rem] font-normal text-roca">({items.length} {items.length === 1 ? t('tabla') : t('tablas')})</span>
            </span>
            <span className="text-[1.375rem] font-black tabular-nums">{precio(totalGeneral)}</span>
          </div>
          <p className="-mt-2 text-[0.8125rem] text-roca">{t('Se paga en el local. Las equivalencias en otras monedas son ilustrativas.')}</p>

          <h2 className="font-display text-[1.125rem] font-extrabold">{t('Tus datos')}</h2>
          <p className="-mt-3 text-[0.8125rem] text-roca">{t('Es una demostración: usa datos inventados. Tu contacto se guarda tapado y la reserva se borra a las 24 horas.')}</p>
          <div>
            <label htmlFor="c-nombre-carrito" className={etiquetaCampo}>{t('Nombre completo')}</label>
            <input id="c-nombre-carrito" autoComplete="name" className={campo} value={nombre} onChange={(e) => setNombre(e.target.value)} {...marca('c-nombre-carrito')} />
            {falta('c-nombre-carrito') && <MensajeError id="c-nombre-carrito-error">{t(falta('c-nombre-carrito'))}</MensajeError>}
          </div>
          <div>
            <label htmlFor="c-email-carrito" className={etiquetaCampo}>{t('Correo')}</label>
            <input id="c-email-carrito" type="email" inputMode="email" autoComplete="email" className={campo} value={email} onChange={(e) => setEmail(e.target.value)} {...marca('c-email-carrito')} />
            {falta('c-email-carrito') && <MensajeError id="c-email-carrito-error">{t(falta('c-email-carrito'))}</MensajeError>}
          </div>
          <div>
            <label htmlFor="c-tel-carrito" className={etiquetaCampo}>{t('Teléfono / WhatsApp')}</label>
            <input id="c-tel-carrito" type="tel" inputMode="tel" autoComplete="tel" className={campo} value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="+55 11 91234-5678" {...marca('c-tel-carrito')} />
            {falta('c-tel-carrito') && <MensajeError id="c-tel-carrito-error">{t(falta('c-tel-carrito'))}</MensajeError>}
          </div>
          {error && <AlertaError>{t(error)}</AlertaError>}
          <button type="submit" className={`${btnPrimario} w-full`} disabled={enviando}>
            {enviando ? t('Enviando solicitud…') : items.length === 1 ? t('Reservar esta tabla') : t('Reservar las {n} tablas').replace('{n}', String(items.length))}
          </button>
          <a href={enlaceWhatsApp(mensajeWhatsApp)} target="_blank" rel="noopener noreferrer" className={`${btnSecundario} w-full`}>
            <IconoWhatsApp size={20} /> {t('Prefiero pedirlo por WhatsApp')}
          </a>
          <p className="text-[0.8125rem] text-roca">{t('Contacto')}: {t(NEGOCIO.email)}</p>
        </form>
      </div>
    </div>
  );
}
