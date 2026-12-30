import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Phone } from 'lucide-react';
import { CATEGORIAS } from '../../data';
import { Miniatura } from '../../components/Silueta';
import { useIdioma } from '../../i18n/idioma';
import { calcularArriendo } from '../../lib/precios';
import { arriendoActivo, cambiarEstado, disponibilidad, MAX_DIAS, registrarEnPersona, type FormaPago } from '../../lib/mostrador';
import type { Dano, ReservaPanel, UnidadPanel } from '../../lib/simulacion';
import { textoError } from '../../lib/api';
import { Contador } from '../../components/ui';
import { TablasConDano } from '../../components/TablasConDano';
import { Escaner } from './Escaner';

type Datos = { hoy: string; reservas: ReservaPanel[]; unidades: UnidadPanel[] };
const TALLAS = ['XS', 'S', 'M', 'L', 'XL'];

function useFecha() {
  const { locale } = useIdioma();
  return (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' });
}

const unidadDe = (r: ReservaPanel, unidades: UnidadPanel[]) => unidades.find((u) => u.clave === `${r.referencia}:${r.unidad}`);

/** Tarjeta grande de una tabla física: foto, código, modelo y diseño. */
export function FichaTabla({ u, children }: { u: UnidadPanel; children?: React.ReactNode }) {
  const { t, locale } = useIdioma();
  const unidad = u.tabla.unidades.find((x) => x.id === u.unidadId);
  return (
    <div className="flex gap-4 rounded-md border border-linea bg-white p-3">
      <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-md bg-arena">
        {unidad ? <Miniatura tabla={u.tabla} unidad={unidad} className="h-full w-full" /> : <span className="text-[0.75rem] text-roca">{t('Sin foto')}</span>}
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-mono text-[1.125rem] font-black">{u.codigo}</p>
        <p className="font-bold leading-snug">{u.tabla.nombre}</p>
        <p className="mt-0.5 text-[0.875rem] leading-snug text-roca">{t(u.unidadNombre)}</p>
        <p className="text-[0.875rem] leading-snug text-roca">{new Intl.NumberFormat(locale).format(u.tabla.litros)} L · {t(u.tabla.nivel)}</p>
        {u.dano === 'leve' && <p className="text-[0.875rem] font-semibold leading-snug text-aviso">{t('Tiene un golpe leve')}</p>}
        {children}
      </div>
    </div>
  );
}

/** Lista de chequeo antes de entregar o recibir una tabla. */
function Chequeo({ items, onConfirmar, etiqueta, conDanos = false }: { items: string[]; onConfirmar: (dano?: Dano) => Promise<void>; etiqueta: string; conDanos?: boolean }) {
  const { t } = useIdioma();
  const [marcados, setMarcados] = useState<boolean[]>(items.map(() => false));
  const [estado, setEstado] = useState<'ok' | 'leve' | 'reparar'>('ok');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const listo = marcados.every(Boolean) && !guardando;
  async function confirmar() {
    setGuardando(true);
    setError('');
    try {
      await onConfirmar(estado === 'ok' ? undefined : estado);
    } catch (e) {
      setError(textoError(e));
      setGuardando(false);
    }
  }
  return (
    <div className="mt-3 rounded-md bg-arena p-3">
      <ul className="space-y-1">
        {items.map((it, i) => (
          <li key={it}>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[0.9375rem]">
              <input type="checkbox" className="h-6 w-6 accent-tinta" checked={marcados[i]} onChange={(e) => setMarcados(marcados.map((m, k) => (k === i ? e.target.checked : m)))} />
              {t(it)}
            </label>
          </li>
        ))}
      </ul>
      {conDanos && (
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label={t('Estado de la tabla')}>
          {([['ok', 'Sin daños'], ['leve', 'Golpe leve'], ['reparar', 'Necesita reparación']] as const).map(([v, n]) => (
            <button key={v} type="button" aria-pressed={estado === v} onClick={() => setEstado(v)} className={`min-h-11 rounded-md border-2 px-2 text-[0.875rem] font-bold last:col-span-2 sm:last:col-span-1 ${estado === v ? 'border-tinta bg-tinta text-arena' : 'border-linea bg-white'}`}>
              {t(n)}
            </button>
          ))}
        </div>
      )}
      {estado === 'reparar' && <p className="mt-3 text-[0.875rem] font-semibold">{t('No se podrá arrendar hasta marcarla como reparada.')}</p>}
      {error && <p className="mt-3 font-semibold text-peligro" role="alert">{t(error)}</p>}
      <button type="button" disabled={!listo} onClick={confirmar} className="mt-3 min-h-12 w-full rounded-md bg-copihue text-[1rem] font-bold text-espuma hover:bg-copihue-oscuro disabled:cursor-not-allowed disabled:opacity-40">
        {t(etiqueta)}
      </button>
    </div>
  );
}

/** Lo que se dice después de recibir una tabla, según cómo volvió. */
const RECIBIDA = {
  ok: '{codigo} recibida. Ya está disponible otra vez.',
  leve: '{codigo} recibida con un golpe leve. Se puede arrendar.',
  reparar: '{codigo} quedó en reparación. No se puede arrendar hasta marcarla como reparada.',
};
function Recibida({ codigo, dano }: { codigo: string; dano?: Dano }) {
  const { t } = useIdioma();
  const Icono = dano ? AlertTriangle : CheckCircle2;
  return (
    <p className={`flex gap-2 rounded-md p-4 font-bold ${dano ? 'bg-sol/25' : 'bg-ok/10 text-ok'}`} role="status">
      <Icono size={18} className="mt-[3px] shrink-0" aria-hidden="true" /><span>{t(RECIBIDA[dano ?? 'ok']).replace('{codigo}', codigo)}</span>
    </p>
  );
}

// ---------------- Hoy: quién retira y quién devuelve ----------------
export function Hoy({ datos, onCambio }: { datos: Datos; onCambio: () => Promise<void> }) {
  const { t } = useIdioma();
  const fecha = useFecha();
  const [abierto, setAbierto] = useState<string | null>(null);
  const [recibida, setRecibida] = useState<{ codigo: string; dano?: Dano } | null>(null);
  const arriendos = datos.reservas.filter((r) => r.tipo === 'arriendo');
  const porEntregar = arriendos.filter((r) => r.fechaInicio === datos.hoy && (r.estado === 'PENDIENTE' || r.estado === 'CONFIRMADA'));
  const porRecibir = arriendos.filter((r) => r.estado === 'ACTIVA' && r.fechaFin <= datos.hoy).sort((a, b) => a.fechaFin.localeCompare(b.fechaFin));

  // Función y no componente: así, al actualizarse la lista sola, no se pierde lo marcado en el chequeo
  const fila = (r: ReservaPanel, accion: 'entregar' | 'recibir') => {
    const u = unidadDe(r, datos.unidades);
    const atrasada = accion === 'recibir' && r.fechaFin < datos.hoy;
    const bloqueada = accion === 'entregar' && u?.dano === 'reparar';
    return (
      <li key={r.codigo} className="rounded-md border border-linea bg-white p-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="font-bold">{r.nombre}{r.estado === 'PENDIENTE' && <span className="ml-2 text-[0.8125rem] text-aviso">{t('Pendiente')}</span>}</p>
            <p className="text-[0.875rem] text-roca">
              <span className="font-mono font-bold text-tinta">{u?.codigo}</span> · {r.referenciaNombre}
            </p>
            <p className={`text-[0.875rem] ${atrasada ? 'font-bold text-peligro' : 'text-roca'}`}>
              {atrasada && <AlertTriangle size={14} className="mr-1 inline" aria-hidden="true" />}
              {accion === 'entregar' ? (r.modo === 'medio' ? t('Medio día') : t('Hasta el {fecha}').replace('{fecha}', fecha(r.fechaFin))) : atrasada ? t('Atrasada: debía volver el {fecha}').replace('{fecha}', fecha(r.fechaFin)) : t('Vuelve hoy')}
              {r.traje && `, ${t('lycra')} ${r.tallaTraje ?? ''}`}
            </p>
            {bloqueada && <p className="text-[0.875rem] font-bold text-peligro">{t('Tabla en reparación')}</p>}
            {/* El teléfono de un visitante viene tapado: se muestra, pero no se puede llamar */}
            <a href={r.origen === 'simulada' ? `tel:${r.telefono.replace(/[^+\d]/g, '')}` : undefined} className="-mb-2 inline-flex min-h-11 items-center gap-1 text-[0.875rem] font-semibold text-[#005f71] md:min-h-8"><Phone size={14} aria-hidden="true" /> {r.telefono}</a>
          </div>
          <button
            type="button"
            aria-expanded={abierto === r.codigo}
            disabled={bloqueada}
            onClick={() => { setRecibida(null); setAbierto(abierto === r.codigo ? null : r.codigo); }}
            className={`disabled:cursor-not-allowed disabled:opacity-40 min-h-12 w-28 shrink-0 rounded-md border-2 border-tinta font-bold ${abierto === r.codigo ? 'bg-white text-tinta' : 'bg-tinta text-arena'}`}
          >
            {abierto === r.codigo ? t('Cerrar') : accion === 'entregar' ? t('Entregar') : t('Recibir')}
          </button>
        </div>
        {abierto === r.codigo && !bloqueada && (
          <Chequeo
            items={accion === 'entregar' ? ['Tabla revisada y con parafina', 'Leash puesto', 'Quillas completas', ...(r.traje ? ['Lycra entregada'] : [])] : ['Quillas completas', 'Leash devuelto', ...(r.traje ? ['Lycra devuelta'] : [])]}
            conDanos={accion === 'recibir'}
            etiqueta={accion === 'entregar' ? 'Confirmar entrega' : 'Confirmar devolución'}
            onConfirmar={async (dano) => {
              await cambiarEstado(r.codigo, accion === 'entregar' ? 'ACTIVA' : 'COMPLETADA', dano);
              await onCambio();
              setAbierto(null);
              if (accion === 'recibir') setRecibida({ codigo: u?.codigo ?? '', dano });
            }}
          />
        )}
      </li>
    );
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section>
        <h2 className="font-display text-[1.25rem] font-extrabold">{t('Por entregar hoy')} <span className="text-roca">({porEntregar.length})</span></h2>
        <ul className="mt-3 space-y-3">{porEntregar.map((r) => fila(r, 'entregar'))}</ul>
        {porEntregar.length === 0 && <p className="mt-3 rounded-md bg-espuma p-4 text-roca">{t('No quedan retiros para hoy.')}</p>}
      </section>
      <section>
        <h2 className="font-display text-[1.25rem] font-extrabold">{t('Por recibir')} <span className="text-roca">({porRecibir.length})</span></h2>
        {recibida && <div className="mt-3"><Recibida {...recibida} /></div>}
        <ul className="mt-3 space-y-3">{porRecibir.map((r) => fila(r, 'recibir'))}</ul>
        {porRecibir.length === 0 && <p className="mt-3 rounded-md bg-espuma p-4 text-roca">{t('No hay devoluciones pendientes.')}</p>}
      </section>
    </div>
  );
}

// ---------------- Arriendo en persona ----------------
export function NuevoArriendo({ datos, inicial, onCambio, onListo }: { datos: Datos; inicial: UnidadPanel | null; onCambio: () => Promise<void>; onListo: () => void }) {
  const { t, precio } = useIdioma();
  const fecha = useFecha();
  const [elegida, setU] = useState<UnidadPanel | null>(inicial);
  // Siempre la versión al día: puede cambiar de estado mientras se llena el formulario
  const u = datos.unidades.find((x) => x.clave === elegida?.clave) ?? null;
  const [modo, setModo] = useState<'medio' | 'dias'>('dias');
  const [dias, setDias] = useState(1);
  const [traje, setTraje] = useState(false);
  const [talla, setTalla] = useState('M');
  const [botines, setBotines] = useState(false);
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [pago, setPago] = useState<FormaPago>('pix');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [hecho, setHecho] = useState<{ codigo: string; total: number; fin: string } | null>(null);

  const disp = u ? disponibilidad(u, datos.reservas, datos.hoy) : null;
  const maxDias = disp ? Math.max(1, disp.maxDias) : MAX_DIAS;
  const diasOk = Math.min(dias, maxDias);
  const total = u ? calcularArriendo(u.tabla, { modo, dias: diasOk, traje, botines }).total : 0;

  if (hecho) {
    return (
      <section className="mx-auto max-w-lg rounded-md bg-espuma p-6 text-center" role="status">
        <CheckCircle2 size={56} className="mx-auto text-ok" aria-hidden="true" />
        <h2 className="mt-3 font-display text-[1.5rem] font-extrabold">{t('Arriendo registrado')}</h2>
        <p className="mt-1 text-roca">{t('La tabla sale ahora. Vuelve el {fecha}.').replace('{fecha}', fecha(hecho.fin))}</p>
        <p className="mt-4 font-mono text-[1.5rem] font-black">{hecho.codigo}</p>
        <p className="font-bold">{precio(hecho.total)} · {t(pago === 'pix' ? 'Pix' : pago === 'efectivo' ? 'Efectivo' : 'Tarjeta')}</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={() => { setHecho(null); setU(null); setNombre(''); setTelefono(''); setTraje(false); setBotines(false); setDias(1); }} className="min-h-12 rounded-md bg-tinta font-bold text-arena">{t('Otro arriendo')}</button>
          <button type="button" onClick={onListo} className="min-h-12 rounded-md border-2 border-tinta font-bold">{t('Ir a Hoy')}</button>
        </div>
      </section>
    );
  }

  if (!u) return <Escaner unidades={datos.unidades} onUnidad={setU} titulo={t('1. ¿Qué tabla se lleva?')} />;

  async function registrar() {
    setError('');
    if (!u || !disp?.libre || guardando) return;
    if (nombre.trim().length < 3) return setError(t('Escribe el nombre del cliente.'));
    if (!/^\d{8,15}$/.test(telefono.replace(/[\s+()-]/g, ''))) return setError(t('Escribe un teléfono o WhatsApp válido.'));
    setGuardando(true);
    try {
      const r = await registrarEnPersona({ unidad: u, modo, dias: diasOk, traje, talla, botines, nombre, telefono, pago });
      setHecho({ codigo: r.codigo, total: r.total, fin: r.fechaFin });
    } catch (e) {
      setError(t(textoError(e)));
    }
    await onCambio();
    setGuardando(false);
  }

  const boton = (activo: boolean) => `min-h-12 rounded-md border-2 px-4 font-bold ${activo ? 'border-tinta bg-tinta text-arena' : 'border-linea bg-white'}`;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section className="space-y-4 rounded-md bg-espuma p-4 md:p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-[1.25rem] font-extrabold">{t('1. Tabla')}</h2>
          <button type="button" onClick={() => setU(null)} className="min-h-11 px-2 font-bold underline underline-offset-4">{t('Cambiar')}</button>
        </div>
        <FichaTabla u={u}>
          {disp?.libre ? (
            <p className="mt-1 text-[0.875rem] font-bold text-ok">
              {disp.proxima ? t('Libre. Reservada desde el {fecha}: hasta {n} días.').replace('{fecha}', fecha(disp.proxima.fechaInicio)).replace('{n}', String(disp.maxDias)) : t('Libre esta semana.')}
            </p>
          ) : u.dano === 'reparar' || !disp?.ocupadaPor ? (
            <p className="mt-1 text-[0.875rem] font-bold text-peligro">{t('En reparación: no se puede arrendar.')}</p>
          ) : (
            <p className="mt-1 text-[0.875rem] font-bold text-peligro">
              {t('No disponible: la tiene {nombre} hasta el {fecha}.').replace('{nombre}', disp.ocupadaPor.nombre).replace('{fecha}', fecha(disp.ocupadaPor.fechaFin))}
            </p>
          )}
        </FichaTabla>
        {disp?.libre && (
          <>
            <div>
              <p className="text-[0.9375rem] font-semibold">{t('¿Por cuánto tiempo?')}</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button type="button" aria-pressed={modo === 'medio'} onClick={() => setModo('medio')} className={boton(modo === 'medio')}>{t('Medio día')}</button>
                <button type="button" aria-pressed={modo === 'dias'} onClick={() => setModo('dias')} className={boton(modo === 'dias')}>{t('Por días')}</button>
              </div>
              {modo === 'dias' && <div className="[&>div]:justify-between sm:[&>div]:justify-start"><Contador id="dias-mostrador" valor={diasOk} min={1} max={maxDias} onChange={setDias} sufijo={t(diasOk === 1 ? 'día' : 'días')} /></div>}
            </div>
            <div className="space-y-1">
              <label className="flex min-h-12 items-center gap-3 text-[0.9375rem]">
                <input type="checkbox" className="h-6 w-6 accent-tinta" checked={traje} onChange={(e) => setTraje(e.target.checked)} />
                {t('Lycra')}
                {traje && (
                  <select value={talla} onChange={(e) => setTalla(e.target.value)} aria-label={t('Talla de la lycra')} className="ml-auto min-h-11 rounded-md border border-linea bg-white pl-3 pr-8 font-bold">
                    {TALLAS.map((x) => <option key={x}>{x}</option>)}
                  </select>
                )}
              </label>
              <label className="flex min-h-12 items-center gap-3 text-[0.9375rem]">
                <input type="checkbox" className="h-6 w-6 accent-tinta" checked={botines} onChange={(e) => setBotines(e.target.checked)} />
                {t('Escarpines')}
              </label>
            </div>
          </>
        )}
      </section>

      {disp?.libre && (
        <section className="space-y-4 rounded-md bg-espuma p-4 md:p-6">
          <h2 className="font-display text-[1.25rem] font-extrabold">{t('2. Cliente y pago')}</h2>
          <div>
            <label htmlFor="m-nombre" className="block text-[0.9375rem] font-semibold">{t('Nombre')}</label>
            <input id="m-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="off" className="mt-1 min-h-14 w-full rounded-md border-2 border-linea bg-white px-4 text-[1.0625rem] focus:border-tinta" />
          </div>
          <div>
            <label htmlFor="m-tel" className="block text-[0.9375rem] font-semibold">{t('Teléfono / WhatsApp')}</label>
            <input id="m-tel" type="tel" inputMode="tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="+55 11 91234-5678" className="mt-1 min-h-14 w-full rounded-md border-2 border-linea bg-white px-4 text-[1.0625rem] focus:border-tinta" />
          </div>
          <div>
            <p className="text-[0.9375rem] font-semibold">{t('Forma de pago')}</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {([['pix', 'Pix'], ['efectivo', 'Efectivo'], ['tarjeta', 'Tarjeta']] as const).map(([v, n]) => (
                <button key={v} type="button" aria-pressed={pago === v} onClick={() => setPago(v)} className={boton(pago === v)}>{t(n)}</button>
              ))}
            </div>
          </div>
          <div className="flex items-baseline justify-between border-t border-linea pt-4">
            <span className="font-semibold">{t('Total a cobrar')}</span>
            <span className="font-display text-[1.75rem] font-extrabold tabular-nums">{precio(total)}</span>
          </div>
          {error && <p className="font-semibold text-peligro" role="alert">{error}</p>}
          <button type="button" onClick={registrar} disabled={guardando} className="min-h-14 w-full rounded-md bg-copihue text-[1.0625rem] font-bold text-espuma hover:bg-copihue-oscuro disabled:cursor-wait disabled:opacity-40">
            {t('Registrar y entregar la tabla')}
          </button>
        </section>
      )}
    </div>
  );
}

// ---------------- Devolución ----------------
export function Devolucion({ datos, onCambio }: { datos: Datos; onCambio: () => Promise<void> }) {
  const { t } = useIdioma();
  const fecha = useFecha();
  const [u, setU] = useState<UnidadPanel | null>(null);
  const [listo, setListo] = useState<{ codigo: string; dano?: Dano } | null>(null);
  const activo = u ? arriendoActivo(u, datos.reservas) : undefined;

  if (!u)
    return (
      <div className="space-y-4">
        {listo && <Recibida {...listo} />}
        <Escaner unidades={datos.unidades} onUnidad={(x) => { setListo(null); setU(x); }} titulo={t('¿Qué tabla vuelve?')} />
      </div>
    );

  return (
    <section className="mx-auto max-w-xl space-y-4 rounded-md bg-espuma p-4 md:p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-[1.25rem] font-extrabold">{t('Devolución')}</h2>
        <button type="button" onClick={() => setU(null)} className="min-h-11 px-2 font-bold underline underline-offset-4">{t('Cambiar')}</button>
      </div>
      <FichaTabla u={u} />
      {activo ? (
        <>
          <div className="rounded-md bg-white p-3 text-[0.9375rem]">
            <p><span className="text-roca">{t('Cliente')}:</span> <span className="font-bold">{activo.nombre}</span></p>
            <p><span className="text-roca">{t('Teléfono')}:</span> <span className="whitespace-nowrap">{activo.telefono}</span></p>
            <p className={activo.fechaFin < datos.hoy ? 'font-bold text-peligro' : ''}>
              <span className="font-normal text-roca">{t(activo.fechaFin < datos.hoy ? 'Debía volver' : 'Vuelve')}:</span> {fecha(activo.fechaFin)}
              {activo.fechaFin < datos.hoy && ` · ${t('atrasada')}`}
            </p>
          </div>
          <Chequeo
            items={['Quillas completas', 'Leash devuelto', ...(activo.traje ? ['Lycra devuelta'] : [])]}
            conDanos
            etiqueta="Confirmar devolución"
            onConfirmar={async (dano) => {
              await cambiarEstado(activo.codigo, 'COMPLETADA', dano);
              await onCambio();
              setListo({ codigo: u.codigo, dano });
              setU(null);
            }}
          />
        </>
      ) : (
        <p className="rounded-md bg-sol/25 p-4 font-semibold">{t('Esta tabla no figura como arrendada ahora.')}</p>
      )}
    </section>
  );
}

// ---------------- Disponibles ahora ----------------
export function Disponibles({ datos, onElegir, onCambio }: { datos: Datos; onElegir: (u: UnidadPanel) => void; onCambio: () => Promise<void> }) {
  const { t, precio } = useIdioma();
  const fecha = useFecha();
  const [categoria, setCategoria] = useState('');
  const lista = useMemo(
    () => datos.unidades.map((u) => ({ u, d: disponibilidad(u, datos.reservas, datos.hoy) })).filter((x) => x.d.libre && (!categoria || x.u.tabla.categoria === categoria)),
    [datos, categoria],
  );
  // En celular, dos filas de cuatro columnas («Todas» ocupa dos): los siete a la vista, sin deslizar
  const chip = (activo: boolean) => `min-h-11 rounded-md border-2 px-0.5 text-[0.75rem] font-bold min-[375px]:text-[0.8125rem] md:px-4 md:text-[1rem] ${activo ? 'border-tinta bg-tinta text-arena' : 'border-linea bg-white'}`;
  return (
    <div className="space-y-4">
      <div role="group" aria-label={t('Tipo de tabla')} className="grid grid-cols-4 gap-1.5 md:flex md:gap-2">
        <button type="button" aria-pressed={!categoria} className={`col-span-2 ${chip(!categoria)}`} onClick={() => setCategoria('')}>{t('Todas')}</button>
        {CATEGORIAS.map((c) => <button key={c.id} type="button" aria-pressed={categoria === c.id} className={chip(categoria === c.id)} onClick={() => setCategoria(c.id)}>{t(c.id)}</button>)}
      </div>
      <p className="text-roca">{t('{n} tablas libres ahora. Toca una para arrendarla.').replace('{n}', String(lista.length))}</p>
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-[repeat(2,minmax(0,1fr))] xl:grid-cols-[repeat(3,minmax(0,1fr))]">
        {lista.map(({ u, d }) => (
          <li key={u.clave}>
            <button type="button" onClick={() => onElegir(u)} className="block h-full w-full text-left [&>div]:h-full">
              <FichaTabla u={u}>
                <p className="mt-1 text-[0.8125rem] font-semibold text-ok">{d.proxima ? t('Reservada desde el {fecha}').replace('{fecha}', fecha(d.proxima.fechaInicio)) : t('Libre esta semana.')}</p>
                <p className="text-[0.8125rem] text-roca">{t('Desde {precio} medio día').replace('{precio}', precio(u.tabla.precioMedioDia))}</p>
              </FichaTabla>
            </button>
          </li>
        ))}
      </ul>
      <TablasConDano unidades={datos.unidades} reservas={datos.reservas} hoy={datos.hoy} onCambio={onCambio} className="pt-6" />
    </div>
  );
}
