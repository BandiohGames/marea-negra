import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { HORARIOS, NEGOCIO, PROGRAMAS, TABLAS } from '../data';
import { calcularArriendo } from '../lib/precios';
import { cupoUsado, fechaFinDe, guardarReserva, hoyISO } from '../lib/reservas';
import { AlertaError, AnchoEstable, btnPrimario, btnTexto, campo, Contador, Segmentos, Titulo } from '../components/ui';

import { enlaceWhatsApp } from '../lib/whatsapp';
import { useIdioma } from '../i18n/idioma';
import { useNombreTabla } from '../lib/estatura';
import { IconoWhatsApp } from '../components/IconoWhatsApp';

type Tipo = 'arriendo' | 'clase';
type Errores = Partial<Record<'ref' | 'nombre' | 'email' | 'telefono' | 'inicio' | 'dias' | 'talla' | 'horario' | 'participantes', string>>;

const TALLAS = ['XS', 'S', 'M', 'L', 'XL'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NIVELES_CLASE = [
  'Nunca me he parado en una tabla',
  'Me paro, pero me cuesta en olas con pared',
  'Surfeo con regularidad',
];

function Campo({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-[0.875rem] font-semibold text-roca">{label}</label>
      {children}
      {error && <p id={`${id}-error`} className="mt-1 text-[0.875rem] text-peligro">{error}</p>}
    </div>
  );
}

export default function ReservarPage() {
  const { t, precio, locale } = useIdioma();
  const nombreDe = useNombreTabla();
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const [tipo, setTipo] = useState<Tipo>(params.get('tipo') === 'clase' ? 'clase' : 'arriendo');
  const [ref, setRef] = useState(params.get('ref') ?? '');
  const unidadParam = params.get('unidad') ?? undefined;
  const [modo, setModo] = useState<'medio' | 'dias'>(params.get('modo') === 'medio' ? 'medio' : 'dias');
  const [dias, setDias] = useState(Number(params.get('dias')) || 2);
  const [inicio, setInicio] = useState(params.get('inicio') ?? hoyISO());
  const [traje, setTraje] = useState(params.get('lycra') === '1');
  const [botines, setBotines] = useState(params.get('escarpines') === '1');
  const [horario, setHorario] = useState(HORARIOS[0]);
  const [participantes, setParticipantes] = useState(1);
  const [nivel, setNivel] = useState(NIVELES_CLASE[0]);
  const [necesitaEquipo, setNecesitaEquipo] = useState(false);
  const [talla, setTalla] = useState('');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [notas, setNotas] = useState('');

  const [errores, setErrores] = useState<Errores>({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [errorCupo, setErrorCupo] = useState(1);
  const [enviando, setEnviando] = useState(false);

  const tabla = tipo === 'arriendo' ? TABLAS.find((tb) => tb.slug === ref) : undefined;
  const programa = tipo === 'clase' ? PROGRAMAS.find((p) => p.slug === ref) : undefined;
  const cupoLibre = programa ? Math.max(0, programa.maxAlumnos - cupoUsado(programa.slug, inicio, horario)) : 0;
  if (programa && participantes > programa.maxAlumnos) setParticipantes(programa.maxAlumnos);

  // Vista previa del total: el servidor (aquí, la misma función) es quien lo confirma.
  let total = 0;
  // "14 nov." en vez de "2026-11-14" (al mediodía, para que la zona horaria no cambie el día)
  const fechaLegible = (iso: string) => (iso ? new Date(`${iso}T12:00:00`).toLocaleDateString(locale, { day: 'numeric', month: 'short' }) : '');
  let resumenFechas = '';
  if (tabla) {
    const d = calcularArriendo(tabla, { modo, dias, traje, botines });
    total = d.total;
    const fin = modo === 'medio' ? inicio : fechaFinDe(inicio, d.dias);
    resumenFechas = modo === 'medio' ? `${t('Medio día')} · ${fechaLegible(inicio)}` : `${fechaLegible(inicio)} ${t('al')} ${fechaLegible(fin)} · ${d.dias} ${t((d.dias) === 1 ? 'día' : 'días')}`;
  } else if (programa) {
    total = programa.precioBrl * participantes;
    resumenFechas = `${fechaLegible(inicio)} · ${horario} ${t('hrs')}`;
  }

  function validar(): Errores {
    const e: Errores = {};
    if (!tabla && !programa) e.ref = tipo === 'arriendo' ? 'Elige una tabla.' : 'Elige un programa.';
    if (nombre.trim().length < 3) e.nombre = 'Escribe tu nombre completo.';
    if (!EMAIL.test(email.trim())) e.email = 'Revisa el correo: falta algo como nombre@dominio.cl';
    const digitos = telefono.replace(/[\s+()-]/g, '');
    if (!/^\d{8,15}$/.test(digitos)) e.telefono = 'Ingresa un teléfono o WhatsApp válido (mínimo 8 dígitos).';
    if (!inicio || inicio < hoyISO()) e.inicio = 'La fecha debe ser hoy o más adelante.';
    if (tipo === 'arriendo' && modo === 'dias' && (dias < 1 || dias > 7)) e.dias = 'Elige entre 1 y 7 días.';
    if (tipo === 'arriendo' && traje && !talla) e.talla = 'Elige la talla de la lycra.';
    if (tipo === 'clase') {
      if (!HORARIOS.includes(horario)) e.horario = 'Elige un bloque horario.';
      if (necesitaEquipo && !talla) e.talla = 'Elige la talla de la lycra.';
      if (programa && (participantes < 1 || participantes > programa.maxAlumnos)) {
        e.participantes = 'Este programa admite entre 1 y {max} persona(s).'.replace('{max}', String(programa.maxAlumnos));
      }
    }
    return e;
  }

  function enviar(ev: FormEvent) {
    ev.preventDefault();
    if (enviando) return;
    setErrorGeneral('');
    const e = validar();
    setErrores(e);
    const primero = Object.keys(e)[0];
    if (primero) {
      document.getElementById(primero)?.focus();
      return;
    }

    setEnviando(true);
    const base = {
      nombre: nombre.trim(),
      email: email.trim().toLowerCase(),
      telefono: telefono.trim(),
      notas: notas.trim(),
      total,
    };

    if (tabla) {
      const d = calcularArriendo(tabla, { modo, dias, traje, botines });
      const fin = modo === 'medio' ? inicio : fechaFinDe(inicio, d.dias);
      const res = guardarReserva(
        {
          ...base,
          tipo: 'arriendo',
          referencia: tabla.slug,
          referenciaNombre: tabla.nombre,
          unidad: tabla.slug === params.get('ref') ? unidadParam : undefined,
          fechaInicio: inicio,
          fechaFin: fin,
          modo,
          dias: d.dias,
          traje,
          tallaTraje: traje ? talla : undefined,
          botines,
        },
        tabla.stock,
      );
      finalizar(res);
    } else if (programa) {
      const ocupados = cupoUsado(programa.slug, inicio, horario);
      if (ocupados + participantes > programa.maxAlumnos) {
        setEnviando(false);
        setErrorGeneral('Ese bloque ya no tiene cupo para {n} persona(s). Elige otro horario o fecha.');
        setErrorCupo(participantes);
        return;
      }
      const res = guardarReserva({
        ...base,
        tipo: 'clase',
        referencia: programa.slug,
        referenciaNombre: programa.nombre,
        fechaInicio: inicio,
        fechaFin: inicio,
        horario,
        participantes,
        nivel,
        necesitaEquipo,
        tallaTraje: necesitaEquipo ? talla : undefined,
      });
      finalizar(res);
    }
  }

  function finalizar(res: ReturnType<typeof guardarReserva>) {
    if (!res.ok) {
      setEnviando(false);
      setErrorGeneral(res.error);
      return;
    }
    navigate(`/reserva-confirmada/${res.reserva.codigo}`);
  }

  const titulo = tipo === 'arriendo' ? 'Solicitud de arriendo' : 'Solicitud de clase';

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-16">
      <Titulo as="h1">{t(titulo)}</Titulo>
      <p className="mt-3 max-w-2xl text-roca">
        {t('Esta solicitud bloquea tu cupo mientras la revisamos. El pago se hace en el local antes de retirar la tabla o entrar a clase.')}
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]">
        <form onSubmit={enviar} noValidate className="space-y-10">
          <fieldset>
            <legend className="font-display text-[1.25rem] font-extrabold">1. {t('¿Qué quieres reservar?')}</legend>
            <Segmentos
              nombre="tipo"
              valor={tipo}
              opciones={[['arriendo', 'Arriendo de tabla'], ['clase', 'Clase de surf']] as const}
              onChange={(v) => { setTipo(v); setRef(''); setErrores({}); }}
            />
            <div className="mt-5">
              <Campo id="ref" label={tipo === 'arriendo' ? t('Tabla') : t('Programa')} error={errores.ref ? t(errores.ref) : undefined}>
                <select id="ref" className={campo} value={ref} onChange={(e) => setRef(e.target.value)} aria-invalid={!!errores.ref} aria-describedby={errores.ref ? 'ref-error' : undefined}>
                  <option value="">{t('Selecciona…')}</option>
                  {tipo === 'arriendo'
                    ? TABLAS.map((tb) => <option key={tb.slug} value={tb.slug}>{nombreDe(tb)} · {precio(tb.precioMedioDia)} {t('medio día')}</option>)
                    : PROGRAMAS.map((p) => <option key={p.slug} value={p.slug}>{p.nombre} · {precio(p.precioBrl)} {t('por persona')}</option>)}
                </select>
              </Campo>
            </div>
          </fieldset>

          <fieldset className="space-y-5">
            <legend className="font-display text-[1.25rem] font-extrabold">2. {t('Fecha y detalles')}</legend>
            {tipo === 'arriendo' ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <span className="text-[0.875rem] font-semibold text-roca">{t('Modalidad')}</span>
                    <Segmentos nombre="modo" valor={modo} opciones={[['dias', 'Por días'], ['medio', 'Medio día']] as const} onChange={setModo} />
                  </div>
                  {modo === 'dias' && (
                    <div>
                      <span className="text-[0.875rem] font-semibold text-roca">{t('Días')}</span>
                      <Contador id="dias" valor={dias} min={1} max={7} onChange={setDias} />
                    </div>
                  )}
                </div>
                <Campo id="inicio" label={t('Fecha de inicio')} error={errores.inicio ? t(errores.inicio) : undefined}>
                  <input id="inicio" type="date" min={hoyISO()} value={inicio} onChange={(e) => setInicio(e.target.value)} className={campo} aria-invalid={!!errores.inicio} />
                </Campo>
                <div className="space-y-3">
                  <label className="flex min-h-12 cursor-pointer items-center gap-3">
                    <input type="checkbox" className="h-5 w-5 accent-tinta" checked={traje} onChange={(e) => setTraje(e.target.checked)} />
                    {t('Arriendo de lycra')} · {precio(NEGOCIO.precioTrajeDia)} {t('por día')}
                  </label>
                  <label className="flex min-h-12 cursor-pointer items-center gap-3">
                    <input type="checkbox" className="h-5 w-5 accent-tinta" checked={botines} onChange={(e) => setBotines(e.target.checked)} />
                    {t('Escarpines para roca')} · {precio(NEGOCIO.precioBotinesDia)} {t('por día')}
                  </label>
                  {traje && (
                    <Campo id="talla" label={t('Talla de la lycra')} error={errores.talla ? t(errores.talla) : undefined}>
                      <select id="talla" className={campo} value={talla} onChange={(e) => setTalla(e.target.value)} aria-invalid={!!errores.talla}>
                        <option value="">{t('Selecciona…')}</option>
                        {TALLAS.map((tl) => <option key={tl}>{tl}</option>)}
                      </select>
                    </Campo>
                  )}
                </div>
              </>
            ) : (
              <>
                <Campo id="inicio" label={t('Fecha')} error={errores.inicio ? t(errores.inicio) : undefined}>
                  <input id="inicio" type="date" min={hoyISO()} value={inicio} onChange={(e) => setInicio(e.target.value)} className={campo} aria-invalid={!!errores.inicio} />
                </Campo>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Campo id="horario" label={t('Bloque horario')} error={errores.horario ? t(errores.horario) : undefined}>
                    <select id="horario" className={campo} value={horario} onChange={(e) => setHorario(e.target.value)}>
                      {HORARIOS.map((h) => <option key={h}>{h}</option>)}
                    </select>
                  </Campo>
                  <div>
                    <span className="text-[0.875rem] font-semibold text-roca">{t('Personas')}</span>
                    <Contador id="participantes" valor={participantes} min={1} max={programa?.maxAlumnos ?? 4} onChange={setParticipantes} />
                    {errores.participantes && <p className="mt-1 text-[0.875rem] text-peligro">{t(errores.participantes)}</p>}
                  </div>
                </div>
                {programa && (
                  <p className={`text-[0.9375rem] font-semibold ${cupoLibre >= participantes ? 'text-ok' : 'text-peligro'}`} aria-live="polite">
                    {cupoLibre >= participantes
                      ? t('Quedan {n} cupos en ese bloque.').replace('{n}', String(cupoLibre))
                      : cupoLibre > 0
                        ? t('Solo quedan {n} cupos en ese bloque.').replace('{n}', String(cupoLibre))
                        : t('Ese bloque está lleno. Elige otro horario o fecha.')}
                  </p>
                )}
                <Campo id="nivel" label={t('Tu nivel de experiencia')}>
                  <select id="nivel" className={campo} value={nivel} onChange={(e) => setNivel(e.target.value)}>
                    {NIVELES_CLASE.map((n) => <option key={n} value={n}>{t(n)}</option>)}
                  </select>
                </Campo>
                <div className="space-y-3">
                  <label className="flex min-h-12 cursor-pointer items-center gap-3">
                    <input type="checkbox" className="h-5 w-5 accent-tinta" checked={necesitaEquipo} onChange={(e) => setNecesitaEquipo(e.target.checked)} />
                    {t('Necesito lycra y tabla (incluidas en el programa)')}
                  </label>
                  {necesitaEquipo && (
                    <Campo id="talla" label={t('Talla de la lycra')} error={errores.talla ? t(errores.talla) : undefined}>
                      <select id="talla" className={campo} value={talla} onChange={(e) => setTalla(e.target.value)} aria-invalid={!!errores.talla}>
                        <option value="">{t('Selecciona…')}</option>
                        {TALLAS.map((tl) => <option key={tl}>{tl}</option>)}
                      </select>
                    </Campo>
                  )}
                </div>
              </>
            )}
          </fieldset>

          <fieldset className="space-y-5">
            <legend className="font-display text-[1.25rem] font-extrabold">3. {t('Tus datos')}</legend>
            <Campo id="nombre" label={t('Nombre completo')} error={errores.nombre ? t(errores.nombre) : undefined}>
              <input id="nombre" autoComplete="name" className={campo} value={nombre} onChange={(e) => setNombre(e.target.value)} aria-invalid={!!errores.nombre} aria-describedby={errores.nombre ? 'nombre-error' : undefined} />
            </Campo>
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo id="email" label={t('Correo')} error={errores.email ? t(errores.email) : undefined}>
                <input id="email" type="email" autoComplete="email" className={campo} value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errores.email} aria-describedby={errores.email ? 'email-error' : undefined} />
              </Campo>
              <Campo id="telefono" label={t('Teléfono / WhatsApp')} error={errores.telefono ? t(errores.telefono) : undefined}>
                <input id="telefono" type="tel" autoComplete="tel" className={campo} value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="+55 11 91234-5678" aria-invalid={!!errores.telefono} aria-describedby={errores.telefono ? 'telefono-error' : undefined} />
              </Campo>
            </div>
            <Campo id="notas" label={t('Notas (opcional)')}>
              <textarea id="notas" rows={3} className={campo} value={notas} onChange={(e) => setNotas(e.target.value)} maxLength={500} />
            </Campo>
          </fieldset>

          {errorGeneral && (
        <AlertaError>{t(errorGeneral).replace('{n}', String(errorCupo))}</AlertaError>
      )}

          {/* En el celular el resumen queda debajo del formulario: el total va antes del botón, para no
              enviar sin verlo (en escritorio el resumen acompaña al costado) */}
          <div className="flex items-end justify-between gap-4 border-t border-linea pt-4 lg:hidden">
            <div>
              <p className="ancho-condensado text-[0.75rem] font-bold uppercase tracking-[0.16em] text-roca">{t('Total')}</p>
              <a href="#resumen" className="inline-flex min-h-11 items-center text-[0.875rem] font-semibold underline underline-offset-4">{t('Ver el resumen')}</a>
            </div>
            <p className="font-display text-[1.625rem] font-extrabold tabular-nums">{tabla || programa ? precio(total) : '—'}</p>
          </div>
          <button type="submit" className={`${btnPrimario} w-full sm:w-auto`} disabled={enviando}>
            <AnchoEstable variantes={[t('Enviando solicitud…'), t('Enviar solicitud')]} className="justify-items-center">
              {enviando ? t('Enviando solicitud…') : t('Enviar solicitud')}
            </AnchoEstable>
          </button>
        </form>

        {/* El resumen es el comprobante que vas a recibir, todavía sin código: se llena mientras eliges.
            Mismo papel y troquel que el comprobante de la portada, siempre con el corte horizontal. */}
        <aside id="resumen" className="h-fit scroll-mt-28 lg:sticky lg:top-28" aria-label={t('Resumen de la reserva')}>
          <div className="ticket [filter:drop-shadow(0_2px_1px_rgba(15,42,48,0.14))_drop-shadow(0_18px_20px_rgba(60,40,20,0.22))]">
            <div className="ticket-cuerpo-v relative rounded-t-md bg-[#fffaf2] p-6">
              <p className="ancho-condensado text-[0.75rem] font-bold uppercase tracking-[0.2em] text-roca">{NEGOCIO.nombre} · {t('Solicitud')}</p>
              {tabla || programa ? (
                <>
                  <p className="mt-4 font-display text-[1.375rem] font-extrabold leading-tight">{tabla ? nombreDe(tabla) : t(programa!.nombre)}</p>
                  <p className="mt-1 text-[0.9375rem] text-roca">{resumenFechas}</p>
                </>
              ) : (
                <>
                  <p className="mt-4 h-7 w-3/4 rounded-sm border-b-2 border-dashed border-tinta/25" aria-hidden="true" />
                  <p className="mt-2 text-[0.9375rem] text-roca">{t('Elige una tabla o un programa para ver el total.')}</p>
                </>
              )}
              <div className="mt-5 flex items-baseline justify-between border-t border-dashed border-tinta/25 pt-4">
                <span className="ancho-condensado text-[0.75rem] font-bold uppercase tracking-[0.16em] text-roca">{t('Total')}</span>
                <span className="font-display text-[1.625rem] font-extrabold tabular-nums">{tabla || programa ? precio(total) : '—'}</span>
              </div>
              <p className="mt-1 text-right text-[0.75rem] text-roca">{t('Ilustrativo. Se paga en el local.')}</p>
            </div>
            {/* Talón: el código y el QR llegan al enviar; mientras tanto, el hueco punteado */}
            <div className="ticket-talon-v flex items-center gap-4 rounded-b-md bg-[#fffaf2] px-6 py-5">
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-sm border-2 border-dashed border-tinta/25 font-mono text-[0.75rem] font-bold text-tinta/35" aria-hidden="true">QR</span>
              <p className="text-[0.875rem] leading-snug text-roca">{t('El código de seguimiento y el QR llegan al enviar la solicitud.')}</p>
            </div>
          </div>
          <p className="mt-5 px-1 text-[0.875rem] text-roca">
            {t('Cancelaciones con más de 48 horas tienen devolución completa. Revisa las condiciones en')}{' '}
            <Link to="/terminos" className="underline underline-offset-4">{t('términos y condiciones')}</Link>.
          </p>
          <a
            href={enlaceWhatsApp(t('Hola, quiero reservar {que}.').replace('{que}', tabla?.nombre ?? (programa ? t(programa.nombre) : t('una tabla o una clase'))))}
            target="_blank"
            rel="noopener noreferrer"
            className={`${btnTexto} mt-3 px-1 text-whatsapp`}
          >
            <IconoWhatsApp size={20} /> {t('¿Dudas? Escríbenos por WhatsApp')}
          </a>
        </aside>
      </div>
    </div>
  );
}
