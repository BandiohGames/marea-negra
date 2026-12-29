import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { HORARIOS, PROGRAMAS } from '../../data';
import { useIdioma } from '../../i18n/idioma';
import { diasEntre, sumarDias, type ReservaPanel, type UnidadPanel, type VisitasDia } from '../../lib/simulacion';
import { CalendarioIngresos, type IngresoDia } from '../../components/admin/CalendarioIngresos';
import { TablasConDano } from '../../components/TablasConDano';
import { RackDelDia } from '../../components/admin/RackDelDia';
import { fecha, Filtro } from './comun';

type Datos = { hoy: string; reservas: ReservaPanel[]; visitas: VisitasDia[]; unidades: UnidadPanel[] };

const vigente = (r: ReservaPanel) => r.estado !== 'CANCELADA';

/** Días de [a, b] (inclusive) que una reserva ocupa. */
function diasDentro(r: ReservaPanel, a: string, b: string) {
  const ini = r.fechaInicio > a ? r.fechaInicio : a;
  const fin = r.fechaFin < b ? r.fechaFin : b;
  return fin < ini ? 0 : diasEntre(ini, fin) + 1;
}

function metricas(d: Datos, desde: string, hasta: string) {
  const enRango = d.reservas.filter((r) => vigente(r) && r.fechaInicio >= desde && r.fechaInicio <= hasta);
  const ingresos = enRango.reduce((s, r) => s + r.total, 0);
  const arriendos = d.reservas.filter((r) => vigente(r) && r.tipo === 'arriendo');
  const diasOcupados = arriendos.reduce((s, r) => s + diasDentro(r, desde, hasta), 0);
  const capacidad = d.unidades.length * (diasEntre(desde, hasta) + 1);
  const alumnos = enRango.filter((r) => r.tipo === 'clase').reduce((s, r) => s + (r.participantes ?? 1), 0);
  const visitas = d.visitas.filter((v) => v.fecha >= desde && v.fecha <= hasta).reduce((s, v) => s + v.total, 0);
  const creadas = d.reservas.filter((r) => r.creadaEn.slice(0, 10) >= desde && r.creadaEn.slice(0, 10) <= hasta).length;
  return {
    ingresos,
    reservas: enRango.length,
    ocupacion: capacidad ? diasOcupados / capacidad : 0,
    alumnos,
    ticket: enRango.length ? ingresos / enRango.length : 0,
    visitas,
    conversion: visitas ? creadas / visitas : 0,
  };
}

const TITULO = 'text-[1.5rem] text-balance font-extrabold leading-tight tracking-tight md:text-[2.125rem] font-display';

/** Lista con título: filas separadas por líneas, sin caja. */
function Lista({ titulo, nota, children }: { titulo: string; nota?: ReactNode; children: ReactNode }) {
  return (
    <section className="min-w-0">
      <h2 className="font-display text-[1.1875rem] font-extrabold">{titulo}</h2>
      <ul className="mt-3 divide-y divide-linea border-y border-linea">{children}</ul>
      {nota && <p className="mt-3 text-[0.875rem] text-roca">{nota}</p>}
    </section>
  );
}

/** Fila de dos líneas: qué es a la izquierda, el dato a la derecha. */
function Fila({ a, b, c, d }: { a: string; b: string; c: string; d: string }) {
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-0.5 py-2.5">
      <span className="font-bold">{a}</span>
      <span className="text-right font-bold tabular-nums">{b}</span>
      <span className="text-[0.875rem] text-roca">{c}</span>
      <span className="text-right text-[0.875rem] tabular-nums text-roca">{d}</span>
    </li>
  );
}

/** Fila de una línea: nombre, dato secundario y valor en columnas fijas. */
function Dato({ nombre, extra, valor }: { nombre: string; extra?: string; valor: string }) {
  return (
    <li className="grid h-14 grid-cols-[minmax(0,1fr)_auto_5.5rem] content-center items-baseline gap-x-3">
      <span className="font-bold leading-tight [overflow-wrap:anywhere]">{nombre}</span>
      <span className="text-right text-[0.875rem] tabular-nums text-roca">{extra}</span>
      <span className="text-right font-bold tabular-nums">{valor}</span>
    </li>
  );
}

export default function Resumen({ datos, onCambio }: { datos: Datos; onCambio: () => Promise<void> }) {
  const { t, precio } = useIdioma();
  const [rango, setRango] = useState<7 | 30 | 60>(30);
  const { hoy } = datos;
  const desde = sumarDias(hoy, -(rango - 1));
  const desdeAnt = sumarDias(desde, -rango);
  const hastaAnt = sumarDias(desde, -1);

  const m = useMemo(() => metricas(datos, desde, hoy), [datos, desde, hoy]);
  // El período anterior completo solo existe en los datos para 7 y 30 días
  const ant = useMemo(() => (rango <= 30 ? metricas(datos, desdeAnt, hastaAnt) : null), [datos, desdeAnt, hastaAnt, rango]);
  const num = new Intl.NumberFormat('es-CL');
  const pct = (x: number) => `${new Intl.NumberFormat('es-CL', { maximumFractionDigits: x < 0.1 ? 1 : 0 }).format(x * 100)} %`;

  const porDia = useMemo(() => {
    const dias = new Map<string, IngresoDia>();
    for (const r of datos.reservas) {
      if (!vigente(r)) continue;
      const d = dias.get(r.fechaInicio) ?? { arriendo: 0, clases: 0 };
      d[r.tipo === 'arriendo' ? 'arriendo' : 'clases'] += r.total;
      dias.set(r.fechaInicio, d);
    }
    return dias;
  }, [datos]);

  const topTablas = useMemo(() => {
    const porModelo = new Map<string, { nombre: string; dias: number; ingresos: number }>();
    for (const r of datos.reservas) {
      if (r.tipo !== 'arriendo' || !vigente(r) || r.fechaInicio < desde || r.fechaInicio > hoy) continue;
      const x = porModelo.get(r.referencia) ?? { nombre: r.referenciaNombre, dias: 0, ingresos: 0 };
      x.dias += r.modo === 'medio' ? 0.5 : (r.dias ?? 1);
      x.ingresos += r.total;
      porModelo.set(r.referencia, x);
    }
    return [...porModelo.values()].sort((a, b) => b.ingresos - a.ingresos).slice(0, 6);
  }, [datos, desde, hoy]);

  const origen = useMemo(() => {
    const suma: Record<string, number> = {};
    let movil = 0;
    let total = 0;
    for (const v of datos.visitas) {
      if (v.fecha < desde) continue;
      total += v.total;
      movil += v.movil;
      for (const [p, k] of Object.entries(v.porPais)) suma[p] = (suma[p] ?? 0) + k;
    }
    return { paises: Object.entries(suma).sort((a, b) => b[1] - a[1]), movil: total ? movil / total : 0, total };
  }, [datos, desde]);

  // Hoy: qué tablas están afuera, cuáles faltan por entregar y cuáles tienen que volver
  const arriendos = datos.reservas.filter((r) => r.tipo === 'arriendo');
  const activos = arriendos.filter((r) => r.estado === 'ACTIVA');
  const afuera = new Map(activos.map((r) => [`${r.referencia}:${r.unidad}`, r]));
  const deHoy = arriendos.filter((r) => vigente(r) && r.fechaInicio === hoy);
  const porEntregar = deHoy.filter((r) => r.estado === 'PENDIENTE' || r.estado === 'CONFIRMADA');
  const entregadas = deHoy.length - porEntregar.length;
  const porRecibir = activos.filter((r) => r.fechaFin <= hoy);
  const pendientes = datos.reservas.filter((r) => r.estado === 'PENDIENTE');
  const proxima = pendientes.filter((r) => r.fechaInicio >= hoy).sort((a, b) => a.fechaInicio.localeCompare(b.fechaInicio))[0];
  const clasesHoy = HORARIOS.map((h) => {
    const rs = datos.reservas.filter((r) => r.tipo === 'clase' && vigente(r) && r.fechaInicio === hoy && r.horario === h);
    const prog = PROGRAMAS.find((p) => p.slug === rs[0]?.referencia);
    return { h, prog, alumnos: rs.reduce((s, r) => s + (r.participantes ?? 1), 0) };
  });
  const proximos7 = metricas(datos, sumarDias(hoy, 1), sumarDias(hoy, 7));

  /** Cambio contra el período anterior, en palabras. */
  const cambio = (k: keyof typeof m) => {
    if (!ant || !ant[k]) return undefined;
    const x = Math.round(((m[k] - ant[k]) / ant[k]) * 100);
    return x === 0 ? t('igual') : t(x > 0 ? '{n} % más' : '{n} % menos').replace('{n}', String(Math.abs(x)));
  };
  const diferencia = ant ? m.ingresos - ant.ingresos : 0;
  const enLocal = datos.unidades.length - afuera.size;

  return (
    <div className="space-y-12 md:space-y-14">
      <section>
        <h1 className={TITULO}>{t(afuera.size === 1 ? '1 tabla afuera, {m} en el local' : '{n} tablas afuera, {m} en el local').replace('{n}', String(afuera.size)).replace('{m}', String(enLocal))}</h1>
        <p className="mt-2 text-roca first-letter:uppercase">{fecha(hoy, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <div className="mt-3"><RackDelDia unidades={datos.unidades} afuera={afuera} hoy={hoy} /></div>

        <div className="mt-10 grid gap-10 lg:grid-cols-3">
          <Lista titulo={t('Por entregar')} nota={entregadas > 0 && t('Entregadas hoy: {n}').replace('{n}', String(entregadas))}>
            {porEntregar.map((r) => (
              <Fila key={r.codigo} a={r.nombre} b={r.modo === 'medio' ? t('medio día') : t('hasta el {fecha}').replace('{fecha}', fecha(r.fechaFin))} c={r.referenciaNombre} d={precio(r.total)} />
            ))}
            {porEntregar.length === 0 && <li className="py-3 text-roca">{t('No queda ninguna por entregar.')}</li>}
          </Lista>
          <Lista titulo={t('Clases')}>
            {clasesHoy.map((c) => {
              const max = c.prog?.maxAlumnos ?? 0;
              const libres = Math.max(0, max - c.alumnos);
              return c.prog
                ? <Fila key={c.h} a={c.h} b={t('{n} de {max}').replace('{n}', String(c.alumnos)).replace('{max}', String(max))} c={t(c.prog.nombre)} d={libres ? t('Cupos libres: {n}').replace('{n}', String(libres)) : t('Completa')} />
                : <Fila key={c.h} a={c.h} b="0" c={t('Sin reservas')} d="" />;
            })}
          </Lista>
          <Lista titulo={t('Por recibir')}>
            {porRecibir.map((r) => (
              <Fila key={r.codigo} a={r.nombre} b={t('salió el {fecha}').replace('{fecha}', fecha(r.fechaInicio))} c={r.referenciaNombre} d={precio(r.total)} />
            ))}
            {porRecibir.length === 0 && <li className="py-3 text-roca">{t('No vuelve ninguna hoy.')}</li>}
          </Lista>
        </div>

        <TablasConDano unidades={datos.unidades} reservas={datos.reservas} hoy={hoy} onCambio={onCambio} className="mt-10" />

        {pendientes.length > 0 && (
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-md bg-sol px-5 py-4 text-tinta">
            <p className="max-w-[46rem]">
              <strong className="font-bold">{t('Reservas sin confirmar: {n}.').replace('{n}', String(pendientes.length))}</strong>{' '}
              {proxima && t('La más próxima es para el {fecha}: {nombre}, {que}.').replace('{fecha}', fecha(proxima.fechaInicio)).replace('{nombre}', proxima.nombre).replace('{que}', proxima.tipo === 'clase' ? t(proxima.referenciaNombre) : proxima.referenciaNombre)}
            </p>
            <Link to="/admin?vista=reservas&estado=PENDIENTE" className="inline-flex min-h-12 items-center rounded-md bg-tinta px-6 font-bold text-arena hover:bg-cochayuyo">{t('Revisar pendientes')}</Link>
          </div>
        )}
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <div>
            <h2 className={TITULO}>{t('{precio} en {n} días').replace('{precio}', precio(m.ingresos)).replace('{n}', String(rango))}</h2>
            <p className="mt-2 text-roca">
              {ant
                ? t(diferencia >= 0 ? '{precio} más que en los {n} anteriores' : '{precio} menos que en los {n} anteriores').replace('{precio}', precio(Math.abs(diferencia))).replace('{n}', String(rango))
                : `${t('Del')} ${fecha(desde)} ${t('al')} ${fecha(hoy)}`}
            </p>
          </div>
          <Filtro etiqueta={t('Período')} valor={rango} onCambio={setRango} opciones={[[7, '7 días'], [30, '30 días'], [60, '60 días']] as const} />
        </div>
        <div className="mt-6"><CalendarioIngresos desde={desde} hoy={hoy} ingresos={porDia} /></div>

        <div className="mt-12 grid gap-10 lg:grid-cols-3">
          <Lista titulo={t('El período en cifras')} nota={ant && <span className="first-letter:uppercase inline-block">{t('comparado con los {n} días anteriores').replace('{n}', String(rango))}</span>}>
            <Dato nombre={t('Reservas')} extra={cambio('reservas')} valor={num.format(m.reservas)} />
            <Dato nombre={t('Ocupación de tablas')} extra={cambio('ocupacion')} valor={pct(m.ocupacion)} />
            <Dato nombre={t('Alumnos en clases')} extra={cambio('alumnos')} valor={num.format(m.alumnos)} />
            <Dato nombre={t('Promedio por reserva')} extra={cambio('ticket')} valor={precio(m.ticket)} />
            <Dato nombre={t('Visitas a la web')} extra={cambio('visitas')} valor={num.format(m.visitas)} />
            <Dato nombre={t('Visitas que reservan')} valor={pct(m.conversion)} />
          </Lista>
          <Lista
            titulo={t('Tablas que más venden')}
            nota={t('Próximos 7 días: {ocupacion} de ocupación ya reservada y {alumnos} alumnos inscritos.').replace('{ocupacion}', pct(proximos7.ocupacion)).replace('{alumnos}', String(proximos7.alumnos))}
          >
            {topTablas.map((x) => <Dato key={x.nombre} nombre={x.nombre.replace(/ cm$/, '\u00a0cm')} extra={t('{n} días').replace('{n}', num.format(x.dias))} valor={precio(x.ingresos)} />)}
          </Lista>
          <Lista titulo={t('De dónde vienen las visitas')} nota={t('{n} desde el celular').replace('{n}', pct(origen.movil))}>
            {origen.paises.map(([p, k]) => <Dato key={p} nombre={t(p)} extra={pct(k / origen.total)} valor={num.format(k)} />)}
          </Lista>
        </div>
      </section>
    </div>
  );
}
