import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { HORARIOS, NEGOCIO, PROGRAMAS, TABLAS } from '../data';
import { calcularArriendo, formatoClp } from '../lib/precios';
import { cupoUsado, fechaFinDe, guardarReserva, hoyISO } from '../lib/reservas';
import { AlertaError, btnPrimario, campo, Etiqueta, Migaja, Titulo } from '../components/ui';

type Tipo = 'arriendo' | 'clase';
type Errores = Partial<Record<'ref' | 'nombre' | 'email' | 'telefono' | 'inicio' | 'dias' | 'talla' | 'horario' | 'participantes', string>>;

const TALLAS = ['XS', 'S', 'M', 'L', 'XL'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function Campo({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="font-mono text-[0.8125rem] uppercase text-roca">{label}</label>
      {children}
      {error && <p id={`${id}-error`} className="mt-1 text-[0.875rem] text-peligro">{error}</p>}
    </div>
  );
}

export default function ReservarPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const [tipo, setTipo] = useState<Tipo>(params.get('tipo') === 'clase' ? 'clase' : 'arriendo');
  const [ref, setRef] = useState(params.get('ref') ?? '');
  const [modo, setModo] = useState<'medio' | 'dias'>(params.get('modo') === 'medio' ? 'medio' : 'dias');
  const [dias, setDias] = useState(Number(params.get('dias')) || 2);
  const [inicio, setInicio] = useState(params.get('inicio') ?? hoyISO());
  const [traje, setTraje] = useState(params.get('traje') === '1');
  const [botines, setBotines] = useState(params.get('botines') === '1');
  const [horario, setHorario] = useState(HORARIOS[0]);
  const [participantes, setParticipantes] = useState(1);
  const [nivel, setNivel] = useState('Principiante');
  const [necesitaEquipo, setNecesitaEquipo] = useState(false);
  const [talla, setTalla] = useState('');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [notas, setNotas] = useState('');

  const [errores, setErrores] = useState<Errores>({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [enviando, setEnviando] = useState(false);

  const tabla = tipo === 'arriendo' ? TABLAS.find((t) => t.slug === ref) : undefined;
  const programa = tipo === 'clase' ? PROGRAMAS.find((p) => p.slug === ref) : undefined;

  // Vista previa del total: el servidor (aquí, la misma función) es quien lo confirma.
  let total = 0;
  let resumenFechas = '';
  if (tabla) {
    const d = calcularArriendo(tabla, { modo, dias, traje, botines });
    total = d.total;
    const fin = modo === 'medio' ? inicio : fechaFinDe(inicio, d.dias);
    resumenFechas = modo === 'medio' ? `Medio día · ${inicio}` : `${inicio} al ${fin} · ${d.dias} día(s)`;
  } else if (programa) {
    total = programa.precioClp * participantes;
    resumenFechas = `${inicio} · ${horario} hrs`;
  }

  function validar(): Errores {
    const e: Errores = {};
    if (!tabla && !programa) e.ref = tipo === 'arriendo' ? 'Elige una tabla.' : 'Elige un programa.';
    if (nombre.trim().length < 3) e.nombre = 'Escribe tu nombre completo.';
    if (!EMAIL.test(email.trim())) e.email = 'Revisa el correo: falta algo como nombre@dominio.cl';
    const digitos = telefono.replace(/[\s+]/g, '');
    if (!/^\d{8,15}$/.test(digitos)) e.telefono = 'Ingresa un teléfono o WhatsApp válido (mínimo 8 dígitos).';
    if (!inicio || inicio < hoyISO()) e.inicio = 'La fecha debe ser hoy o más adelante.';
    if (tipo === 'arriendo' && modo === 'dias' && (dias < 1 || dias > 7)) e.dias = 'Elige entre 1 y 7 días.';
    if (tipo === 'arriendo' && traje && !talla) e.talla = 'Elige la talla del traje.';
    if (tipo === 'clase') {
      if (!HORARIOS.includes(horario)) e.horario = 'Elige un bloque horario.';
      if (necesitaEquipo && !talla) e.talla = 'Elige la talla del traje.';
      if (programa && (participantes < 1 || participantes > programa.maxAlumnos)) {
        e.participantes = `Este programa admite entre 1 y ${programa.maxAlumnos} persona(s).`;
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
        setErrorGeneral(`Ese bloque ya no tiene cupo para ${participantes} persona(s). Elige otro horario o fecha.`);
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
      <Migaja items={[{ to: '/', label: 'Inicio' }, { label: 'Reservar' }]} />
      <Etiqueta>Reserva</Etiqueta>
      <Titulo className="mt-3">{titulo}</Titulo>
      <p className="mt-3 max-w-2xl text-roca">
        Esta solicitud bloquea tu cupo mientras la revisamos. El pago se hace en el local antes de retirar la tabla o entrar a clase.
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]">
        <form onSubmit={enviar} noValidate className="space-y-10">
          <fieldset>
            <legend className="font-display text-[1.25rem] font-bold">1. ¿Qué quieres reservar?</legend>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {([['arriendo', 'Arriendo de tabla'], ['clase', 'Clase de surf']] as const).map(([v, l]) => (
                <label key={v} className={`flex min-h-12 cursor-pointer items-center justify-center border text-[0.9375rem] font-semibold ${tipo === v ? 'border-basalto bg-basalto text-arena' : 'border-linea hover:bg-piedra'}`}>
                  <input type="radio" name="tipo" value={v} checked={tipo === v} onChange={() => { setTipo(v); setRef(''); setErrores({}); }} className="sr-only" />
                  {l}
                </label>
              ))}
            </div>
            <div className="mt-5">
              <Campo id="ref" label={tipo === 'arriendo' ? 'Tabla' : 'Programa'} error={errores.ref}>
                <select id="ref" className={campo} value={ref} onChange={(e) => setRef(e.target.value)} aria-invalid={!!errores.ref} aria-describedby={errores.ref ? 'ref-error' : undefined}>
                  <option value="">Selecciona…</option>
                  {tipo === 'arriendo'
                    ? TABLAS.map((t) => <option key={t.slug} value={t.slug}>{t.nombre} · {formatoClp.format(t.precioMedioDia)} medio día</option>)
                    : PROGRAMAS.map((p) => <option key={p.slug} value={p.slug}>{p.nombre} · {formatoClp.format(p.precioClp)} por persona</option>)}
                </select>
              </Campo>
            </div>
          </fieldset>

          <fieldset className="space-y-5">
            <legend className="font-display text-[1.25rem] font-bold">2. Fecha y detalles</legend>
            {tipo === 'arriendo' ? (
              <>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <span className="font-mono text-[0.8125rem] uppercase text-roca">Modalidad</span>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {([['dias', 'Por días'], ['medio', 'Medio día']] as const).map(([v, l]) => (
                        <label key={v} className={`flex min-h-12 cursor-pointer items-center justify-center border text-[0.9375rem] font-semibold ${modo === v ? 'border-basalto bg-basalto text-arena' : 'border-linea hover:bg-piedra'}`}>
                          <input type="radio" name="modo" value={v} checked={modo === v} onChange={() => setModo(v)} className="sr-only" />
                          {l}
                        </label>
                      ))}
                    </div>
                  </div>
                  <Campo id="dias" label="Días" error={errores.dias}>
                    <input id="dias" type="number" min={1} max={7} disabled={modo === 'medio'} value={modo === 'medio' ? 1 : dias} onChange={(e) => setDias(Number(e.target.value))} className={campo} aria-invalid={!!errores.dias} />
                  </Campo>
                </div>
                <Campo id="inicio" label="Fecha de inicio" error={errores.inicio}>
                  <input id="inicio" type="date" min={hoyISO()} value={inicio} onChange={(e) => setInicio(e.target.value)} className={campo} aria-invalid={!!errores.inicio} />
                </Campo>
                <div className="space-y-3">
                  <label className="flex min-h-12 cursor-pointer items-center gap-3">
                    <input type="checkbox" className="h-5 w-5 accent-basalto" checked={traje} onChange={(e) => setTraje(e.target.checked)} />
                    Arriendo traje 4/3 mm · {formatoClp.format(NEGOCIO.precioTrajeDia)} por día
                  </label>
                  <label className="flex min-h-12 cursor-pointer items-center gap-3">
                    <input type="checkbox" className="h-5 w-5 accent-basalto" checked={botines} onChange={(e) => setBotines(e.target.checked)} />
                    Botines de agua fría · {formatoClp.format(NEGOCIO.precioBotinesDia)} por día
                  </label>
                  {traje && (
                    <Campo id="talla" label="Talla del traje" error={errores.talla}>
                      <select id="talla" className={campo} value={talla} onChange={(e) => setTalla(e.target.value)} aria-invalid={!!errores.talla}>
                        <option value="">Selecciona…</option>
                        {TALLAS.map((t) => <option key={t}>{t}</option>)}
                      </select>
                    </Campo>
                  )}
                </div>
              </>
            ) : (
              <>
                <Campo id="inicio" label="Fecha" error={errores.inicio}>
                  <input id="inicio" type="date" min={hoyISO()} value={inicio} onChange={(e) => setInicio(e.target.value)} className={campo} aria-invalid={!!errores.inicio} />
                </Campo>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Campo id="horario" label="Bloque horario" error={errores.horario}>
                    <select id="horario" className={campo} value={horario} onChange={(e) => setHorario(e.target.value)}>
                      {HORARIOS.map((h) => <option key={h}>{h}</option>)}
                    </select>
                  </Campo>
                  <Campo id="participantes" label="Personas" error={errores.participantes}>
                    <input id="participantes" type="number" min={1} max={programa?.maxAlumnos ?? 4} value={participantes} onChange={(e) => setParticipantes(Number(e.target.value))} className={campo} />
                  </Campo>
                </div>
                <Campo id="nivel" label="Tu nivel de experiencia">
                  <select id="nivel" className={campo} value={nivel} onChange={(e) => setNivel(e.target.value)}>
                    <option>Nunca me he parado en una tabla</option>
                    <option>Me paro, pero me cuesta en olas con pared</option>
                    <option>Surfeo con regularidad</option>
                  </select>
                </Campo>
                <div className="space-y-3">
                  <label className="flex min-h-12 cursor-pointer items-center gap-3">
                    <input type="checkbox" className="h-5 w-5 accent-basalto" checked={necesitaEquipo} onChange={(e) => setNecesitaEquipo(e.target.checked)} />
                    Necesito traje y tabla (incluidos en el programa)
                  </label>
                  {necesitaEquipo && (
                    <Campo id="talla" label="Talla del traje" error={errores.talla}>
                      <select id="talla" className={campo} value={talla} onChange={(e) => setTalla(e.target.value)} aria-invalid={!!errores.talla}>
                        <option value="">Selecciona…</option>
                        {TALLAS.map((t) => <option key={t}>{t}</option>)}
                      </select>
                    </Campo>
                  )}
                </div>
              </>
            )}
          </fieldset>

          <fieldset className="space-y-5">
            <legend className="font-display text-[1.25rem] font-bold">3. Tus datos</legend>
            <Campo id="nombre" label="Nombre completo" error={errores.nombre}>
              <input id="nombre" autoComplete="name" className={campo} value={nombre} onChange={(e) => setNombre(e.target.value)} aria-invalid={!!errores.nombre} aria-describedby={errores.nombre ? 'nombre-error' : undefined} />
            </Campo>
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo id="email" label="Correo" error={errores.email}>
                <input id="email" type="email" autoComplete="email" className={campo} value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errores.email} aria-describedby={errores.email ? 'email-error' : undefined} />
              </Campo>
              <Campo id="telefono" label="Teléfono / WhatsApp" error={errores.telefono}>
                <input id="telefono" type="tel" autoComplete="tel" className={campo} value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="+56 9 1234 5678" aria-invalid={!!errores.telefono} aria-describedby={errores.telefono ? 'telefono-error' : undefined} />
              </Campo>
            </div>
            <Campo id="notas" label="Notas (opcional)">
              <textarea id="notas" rows={3} className={campo} value={notas} onChange={(e) => setNotas(e.target.value)} maxLength={500} />
            </Campo>
          </fieldset>

          {errorGeneral && <AlertaError>{errorGeneral}</AlertaError>}

          <button type="submit" className={`${btnPrimario} w-full sm:w-auto`} disabled={enviando}>
            {enviando ? 'Enviando solicitud…' : 'Enviar solicitud'}
          </button>
        </form>

        <aside className="h-fit border border-basalto bg-espuma p-6 lg:sticky lg:top-24" aria-label="Resumen de la reserva">
          <h2 className="font-display text-[1.125rem] font-bold">Resumen</h2>
          {tabla || programa ? (
            <>
              <p className="mt-4 text-[1.0625rem] font-semibold">{tabla?.nombre ?? programa?.nombre}</p>
              <p className="mt-1 font-mono text-[0.8125rem] text-roca">{resumenFechas}</p>
              <p className="mt-6 flex justify-between border-t border-linea pt-4 font-mono text-[1.125rem] font-semibold">
                <span>Total</span>
                <span>{formatoClp.format(total)}</span>
              </p>
              <p className="mt-2 font-mono text-[0.75rem] text-roca">Ilustrativo. Se paga en el local.</p>
            </>
          ) : (
            <p className="mt-4 text-roca">Elige una tabla o un programa para ver el total.</p>
          )}
          <p className="mt-6 text-[0.875rem] text-roca">
            Cancelaciones con más de 48 horas tienen devolución completa. Revisa las condiciones en{' '}
            <Link to="/terminos" className="underline underline-offset-4">términos y condiciones</Link>.
          </p>
        </aside>
      </div>
    </div>
  );
}
