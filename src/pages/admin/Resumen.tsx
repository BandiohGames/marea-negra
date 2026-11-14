import { useMemo, useState } from 'react';
import { HORARIOS, PROGRAMAS } from '../../data';
import { useIdioma } from '../../i18n/idioma';
import { diasEntre, sumarDias, type ReservaPanel, type UnidadPanel, type VisitasDia } from '../../lib/simulacion';
import { BarrasApiladas, BarrasHorizontales, Cupo, Kpi, Leyenda, SERIE } from '../../components/admin/Graficos';
import { EtiquetaEstado, fecha, Filtro, Tarjeta } from './comun';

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

const variacion = (a: number, b: number) => (b ? ((a - b) / b) * 100 : null);

export default function Resumen({ datos }: { datos: Datos }) {
  const { t, precio, precioCompacto } = useIdioma();
  const [rango, setRango] = useState<7 | 30 | 60>(30);
  const { hoy } = datos;
  const desde = sumarDias(hoy, -(rango - 1));
  const desdeAnt = sumarDias(desde, -rango);
  const hastaAnt = sumarDias(desde, -1);

  const m = useMemo(() => metricas(datos, desde, hoy), [datos, desde, hoy]);
  // El período anterior completo solo existe en los datos para 7 y 30 días
  const ant = useMemo(() => (rango <= 30 ? metricas(datos, desdeAnt, hastaAnt) : null), [datos, desdeAnt, hastaAnt, rango]);
  const num = new Intl.NumberFormat('es-CL');
  const pct = (x: number) => `${(x * 100).toFixed(x < 0.1 ? 1 : 0)} %`;

  const diario = useMemo(() => {
    const filas: { clave: string; valores: number[] }[] = [];
    for (let f = desde; f <= hoy; f = sumarDias(f, 1)) filas.push({ clave: f, valores: [0, 0] });
    const idx = new Map(filas.map((f, i) => [f.clave, i]));
    for (const r of datos.reservas) {
      if (!vigente(r)) continue;
      const i = idx.get(r.fechaInicio);
      if (i != null) filas[i].valores[r.tipo === 'arriendo' ? 0 : 1] += r.total;
    }
    return filas;
  }, [datos, desde, hoy]);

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

  // Hoy en la playa
  const salen = datos.reservas.filter((r) => r.tipo === 'arriendo' && vigente(r) && r.fechaInicio === hoy);
  const vuelven = datos.reservas.filter((r) => r.tipo === 'arriendo' && vigente(r) && r.fechaFin === hoy && r.fechaInicio !== hoy);
  const fuera = datos.reservas.filter((r) => r.tipo === 'arriendo' && r.estado === 'ACTIVA').length;
  const clasesHoy = HORARIOS.map((h) => {
    const rs = datos.reservas.filter((r) => r.tipo === 'clase' && vigente(r) && r.fechaInicio === hoy && r.horario === h);
    const prog = PROGRAMAS.find((p) => p.slug === rs[0]?.referencia);
    return { h, prog, alumnos: rs.reduce((s, r) => s + (r.participantes ?? 1), 0) };
  });
  const proximos7 = metricas(datos, sumarDias(hoy, 1), sumarDias(hoy, 7));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[0.9375rem] text-roca">
          {t('Del')} <span className="font-semibold text-tinta">{fecha(desde)}</span>{' '}{t('al')}{' '}<span className="font-semibold text-tinta">{fecha(hoy)}</span>
          {ant && <> · {t('comparado con los {n} días anteriores').replace('{n}', String(rango))}</>}
        </p>
        <Filtro etiqueta={t('Período')} valor={rango} onCambio={setRango} opciones={[[7, '7 días'], [30, '30 días'], [60, '60 días']] as const} />
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Kpi etiqueta={t('Ingresos')} valor={precioCompacto(m.ingresos)} valorExacto={precio(m.ingresos)} variacion={ant && variacion(m.ingresos, ant.ingresos)} />
        <Kpi etiqueta={t('Reservas')} valor={num.format(m.reservas)} variacion={ant && variacion(m.reservas, ant.reservas)} />
        <Kpi etiqueta={t('Ocupación de tablas')} valor={pct(m.ocupacion)} variacion={ant && variacion(m.ocupacion, ant.ocupacion)} detalle={t('{n} tablas').replace('{n}', String(datos.unidades.length))} />
        <Kpi etiqueta={t('Alumnos en clases')} valor={num.format(m.alumnos)} variacion={ant && variacion(m.alumnos, ant.alumnos)} />
        <Kpi etiqueta={t('Ticket medio')} valor={precioCompacto(m.ticket)} valorExacto={precio(m.ticket)} variacion={ant && variacion(m.ticket, ant.ticket)} />
        <Kpi etiqueta={t('Visitas a la web')} valor={num.format(m.visitas)} variacion={ant && variacion(m.visitas, ant.visitas)} detalle={t('{n} reserva').replace('{n}', pct(m.conversion))} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Tarjeta titulo={t('Ingresos por día')} accion={<Leyenda items={[{ nombre: t('Arriendo de tablas'), color: SERIE.arriendo }, { nombre: t('Clases'), color: SERIE.clases }]} />}>
          <BarrasApiladas
            titulo={t('Ingresos por día, arriendo y clases')}
            datos={diario}
            series={[{ nombre: t('Arriendo'), color: SERIE.arriendo }, { nombre: t('Clases'), color: SERIE.clases }]}
            formato={(n) => precio(n)}
            formatoEje={(n) => precioCompacto(n)}
            etiquetaFecha={(c) => fecha(c)}
            alto={typeof window !== 'undefined' && window.innerWidth < 768 ? 260 : 420}
          />
        </Tarjeta>

        <Tarjeta titulo={t('Hoy, {fecha}').replace('{fecha}', fecha(hoy, { weekday: 'long', day: 'numeric', month: 'long' }))}>
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              ['Salen tablas', salen.length],
              ['Vuelven tablas', vuelven.length],
              ['Fuera ahora tablas', fuera],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-arena px-2 py-2.5">
                <p className="font-display text-[1.5rem] font-extrabold leading-none tabular-nums">{v}</p>
                <p className="mt-1 text-[0.75rem] font-semibold text-roca">{t(String(k))}</p>
              </div>
            ))}
          </div>
          <h3 className="mt-4 text-[0.8125rem] font-bold uppercase tracking-wide text-roca">{t('Clases de hoy')}</h3>
          <ul className="mt-2 divide-y divide-linea">
            {clasesHoy.map((c) => (
              <li key={c.h} className="flex items-center justify-between gap-3 py-2 text-[0.875rem]">
                <span><span className="font-bold tabular-nums">{c.h}</span> <span className="text-roca">{c.prog ? t(c.prog.nombre) : t('Sin reservas')}</span></span>
                {c.prog ? <Cupo usados={c.alumnos} max={c.prog.maxAlumnos} /> : <span className="text-roca">—</span>}
              </li>
            ))}
          </ul>
          <h3 className="mt-4 text-[0.8125rem] font-bold uppercase tracking-wide text-roca">{t('Salen hoy')}</h3>
          <ul className="mt-2 space-y-1.5 text-[0.875rem]">
            {salen.slice(0, 5).map((r) => (
              <li key={r.codigo} className="flex items-center justify-between gap-2">
                <span className="truncate"><span className="font-semibold">{r.nombre}</span> <span className="text-roca">· {r.referenciaNombre}</span></span>
                <EtiquetaEstado estado={r.estado} />
              </li>
            ))}
            {salen.length === 0 && <li className="text-roca">{t('Ningún retiro programado.')}</li>}
          </ul>
          <p className="mt-4 rounded-xl bg-arena px-3 py-2 text-[0.8125rem] text-roca">
            {/* La frase se arma con marcadores para que cada idioma ordene sus palabras */}
            {t('Próximos 7 días: {ocupacion} de ocupación ya reservada y {alumnos} alumnos inscritos.')
              .split(/(\{ocupacion\}|\{alumnos\})/)
              .map((parte, i) =>
                parte === '{ocupacion}' ? <span key={i} className="font-bold text-tinta">{pct(proximos7.ocupacion)}</span>
                : parte === '{alumnos}' ? <span key={i} className="font-bold text-tinta">{proximos7.alumnos}</span>
                : parte,
              )}
          </p>
        </Tarjeta>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Tarjeta titulo={t('Tablas que más venden')}>
          <BarrasHorizontales
            items={topTablas.map((x) => ({ etiqueta: x.nombre, valor: x.ingresos, detalle: t('{n} días').replace('{n}', num.format(x.dias)) }))}
            formato={(n) => precio(n)}
          />
        </Tarjeta>
        <Tarjeta titulo={t('De dónde vienen las visitas')} accion={<span className="text-[0.8125rem] text-roca">{t('{n} desde el celular').replace('{n}', pct(origen.movil))}</span>}>
          <BarrasHorizontales
            items={origen.paises.map(([p, k]) => ({ etiqueta: t(p), valor: k, detalle: pct(k / origen.total) }))}
            formato={(n) => num.format(n)}
          />
        </Tarjeta>
      </div>
    </div>
  );
}
