import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Minus } from 'lucide-react';
import { TABLAS, type Categoria } from '../data';
import { btnPrimario } from '../components/ui';
import { SiluetaPlana } from '../components/Silueta';
import { Isotipo } from '../components/Logo';
import { useIdioma } from '../i18n/idioma';
import { PLANES, suscribir, useCuenta, type IdPlan } from '../lib/cuentas';

// Membresía (Quiver Club / Quiver Pro). Demostración visual: suscribirse solo marca el plan en la
// cuenta, sin cobro. La regla clave para el negocio: el miembro reserva con pocos días de
// anticipación, así quien paga por día reserva primero y el club llena los días que quedan libres.

// Una tabla de cada tipo, en el orden del rack (de la más chica a la más larga)
const CATEGORIAS_CARNE: Categoria[] = ['Infantil', 'Fish', 'Shortboard', 'Softboard', 'Mid-Length', 'Longboard'];

const promedioDia = (ids: string[]) => {
  const ts = TABLAS.filter((t) => ids.includes(t.categoria));
  return Math.round(ts.reduce((s, t) => s + t.precioDia, 0) / ts.length);
};

export default function ClubPage() {
  const { t, precio } = useIdioma();
  const cuenta = useCuenta();
  const navigate = useNavigate();
  const [anual, setAnual] = useState(true);
  const [elegido, setElegido] = useState<IdPlan | null>(null);

  function unirse(id: IdPlan) {
    if (!cuenta) {
      navigate('/cuenta/ingresar?modo=crear&volver=/club');
      return;
    }
    suscribir(cuenta.id, id, anual);
    setElegido(id);
  }

  const diaQuiver = promedioDia(PLANES.quiver.categorias);
  const diaPro = promedioDia(PLANES.pro.categorias);
  const [dias, setDias] = useState(6);
  const porDia = diaQuiver * dias;
  const ahorroClub = porDia - (anual ? PLANES.quiver.anual : PLANES.quiver.mensual);
  const topeBarra = Math.max(diaQuiver * 20, PLANES.pro.mensual);
  const filas: [string, boolean | string, boolean | string][] = [
    ['Softboard, mid-length y longboard', true, true],
    ['Fish y shortboard', false, true],
    ['Reserva con anticipación de', t('{n} días').replace('{n}', '3'), t('{n} días').replace('{n}', '7')],
    ['Días seguidos por reserva', '2', '4'],
    ['Cambios de tabla', t('Sin límite'), t('Sin límite')],
    ['Descuento en clases', '15 %', '25 %'],
    ['Lycra incluida', false, true],
    ['Olas al doble en cada reserva', true, true],
  ];

  return (
    <div>
      {/* Cabecera */}
      <section className="relative isolate overflow-hidden bg-[linear-gradient(180deg,rgb(var(--velo))_0%,rgb(var(--velo-2))_100%)] text-[#fff4e0]">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-8 md:pb-20">
          <p className="ancho-condensado text-[0.9375rem] font-bold uppercase tracking-[0.22em]">{t('Membresía Quila')}</p>
          <h1 className="font-retro mt-3 max-w-3xl text-[2.75rem] leading-[1.02] [text-shadow:0_3px_0_rgba(15,42,48,0.18)] sm:text-[3.75rem]">
            {t('Tu quiver, sin cargar tablas.')}
          </h1>
          <p className="mt-5 max-w-xl text-[1.0625rem] text-[#fff4e0]/90">
            {t('Una cuota al mes y las tablas del club salen incluidas: cambias de tabla cuando quieras y tienes descuento en clases.')}
          </p>
          <div role="group" aria-label={t('Forma de pago')} className="mt-8 inline-flex rounded-full bg-[#fff4e0]/15 p-1">
            {[[false, 'Mes a mes'], [true, 'Anual']].map(([v, texto]) => (
              <button
                key={String(v)}
                type="button"
                aria-pressed={anual === v}
                onClick={() => setAnual(v as boolean)}
                className={`min-h-11 rounded-full px-5 text-[0.9375rem] font-bold transition-colors ${anual === v ? 'bg-[#fff4e0] text-tinta' : 'text-[#fff4e0]'}`}
              >
                {t(texto as string)}
                {v === true && <span className="ml-2 rounded-full bg-sol px-2 py-0.5 text-[0.75rem] text-tinta">-16 %</span>}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Planes: carnés de socio (no tarjetas de precios). Cada carné muestra, dibujadas a escala,
          las tablas que incluye: la diferencia entre planes se ve sin leer la lista. */}
      <section className="mx-auto -mt-8 max-w-6xl px-4" aria-label={t('Planes')}>
        <div className="grid gap-10 md:grid-cols-2 md:gap-6">
          {(Object.keys(PLANES) as IdPlan[]).map((id) => {
            const p = PLANES[id];
            const activo = cuenta?.plan === id;
            const tablas = CATEGORIAS_CARNE.filter((c) => p.categorias.includes(c)).map((c) => TABLAS.find((tb) => tb.categoria === c)).filter((x): x is (typeof TABLAS)[number] => !!x);
            return (
              <article key={id} className="flex flex-col">
                {/* El carné: tarjeta de socio de PVC con la ranura del cordón (hoyo real: máscara +
                    drop-shadow). Quiver Club es clara; Quiver Pro, negra con canto y letras doradas (VIP). */}
                <div className="[filter:drop-shadow(0_2px_1px_rgba(15,42,48,0.18))_drop-shadow(0_20px_26px_rgba(15,42,48,0.28))]">
                  <div
                    className={`carne-perforado relative overflow-hidden rounded-2xl ${id === 'pro' ? 'text-[#f3e3b5]' : 'text-tinta'}`}
                    style={
                      id === 'pro'
                        ? {
                            background:
                              'linear-gradient(115deg, transparent 38%, rgba(255,240,200,0.10) 46%, transparent 54%), radial-gradient(120% 90% at 85% 0%, #2a2e2f 0%, #121516 55%, #0a0c0d 100%)',
                            boxShadow: 'inset 0 0 0 1.5px #b89654, inset 0 0 0 3px rgba(0,0,0,0.6), inset 0 0 0 4px rgba(243,223,162,0.35)',
                          }
                        : {
                            background:
                              'linear-gradient(115deg, transparent 38%, rgba(255,255,255,0.55) 46%, transparent 54%), linear-gradient(160deg, #fffdf7 0%, #f6efe2 60%, #efe4d1 100%)',
                            boxShadow: 'inset 0 0 0 1px rgba(15,42,48,0.12)',
                          }
                    }
                  >
                    {/* Marca de agua: el sol de Quila grande, cortado por el borde derecho (como un holograma) */}
                    <div className={`pointer-events-none absolute -right-14 -top-10 ${id === 'pro' ? 'opacity-[0.045] [filter:sepia(1)_saturate(1.8)_brightness(1.15)]' : 'opacity-[0.045]'}`} aria-hidden="true">
                      <Isotipo size={230} />
                    </div>
                    <div className="relative flex items-center justify-between px-5 pb-2 pt-8">
                      <span className={`flex items-center gap-2.5 ${id === 'pro' ? 'text-[#d8b56a]' : 'text-cochayuyo'}`}>
                        <span className={id === 'pro' ? '[filter:sepia(1)_saturate(1.4)_brightness(1.05)]' : ''}><Isotipo size={26} /></span>
                        <span className="leading-tight">
                          <span className="block font-display text-[0.9375rem] font-extrabold normal-case tracking-normal">Quila Surf Club</span>
                          <span className="ancho-condensado block text-[0.75rem] font-bold uppercase tracking-[0.18em] opacity-80">{t('Carné de socio')}</span>
                        </span>
                      </span>
                      {id === 'pro' ? (
                        <span className="rounded-full bg-[linear-gradient(135deg,#9c7a3f,#f3dfa2_45%,#b89654_70%,#f7e9bf)] px-2.5 py-0.5 font-mono text-[0.75rem] font-black tracking-[0.18em] text-[#2a2110] shadow-[0_1px_0_rgba(255,255,255,0.4)_inset]">VIP</span>
                      ) : (
                        <span className="rounded-full border border-cochayuyo/40 px-2.5 py-0.5 font-mono text-[0.75rem] font-bold tracking-[0.18em] text-cochayuyo">CLUB</span>
                      )}
                    </div>
                    {/* Las tablas van en una columna del MISMO ancho en los dos carnés (el de Pro, que
                        tiene más): así el texto mide lo mismo en ambos y corta en el mismo lugar. Con
                        los carnés lado a lado en tablet no cabe: ahí las tablas van arriba. */}
                    <div className="relative grid items-end gap-4 px-5 pt-2 sm:grid-cols-[minmax(0,1fr)_8.75rem] md:grid-cols-1 lg:grid-cols-[minmax(0,1fr)_8.75rem]">
                      <div className="min-w-0">
                        <h2 className={`font-display text-[1.75rem] font-extrabold leading-none ${id === 'pro' ? 'bg-[linear-gradient(180deg,#f7e9bf,#c9a35c)] bg-clip-text text-transparent' : ''}`}>{p.nombre}</h2>
                        <p className={`mt-1 text-[0.9375rem] ${id === 'pro' ? 'text-[#f3e3b5]/70' : 'text-roca'}`}>{id === 'quiver' ? t('Para aprender y progresar todo el mes.') : t('Para quien surfea casi todos los días.')}</p>
                        <p className="mt-4 flex items-baseline gap-2">
                          <span className="whitespace-nowrap font-display text-[2.5rem] font-extrabold leading-none tabular-nums">{precio(anual ? p.anual : p.mensual)}</span>
                          <span className={id === 'pro' ? 'text-[#f3e3b5]/70' : 'text-roca'}>{t('al mes')}</span>
                        </p>
                        <p className={`mt-1 min-h-5 text-[0.8125rem] ${id === 'pro' ? 'text-[#f3e3b5]/65' : 'text-roca'}`}>{anual ? t('Pago anual de {total}').replace('{total}', precio(p.anual * 12)) : t('Sin permanencia')}</p>
                      </div>
                      {/* Las tablas incluidas, de pie y a escala, como siluetas de un solo color */}
                      <div className="order-first flex items-end gap-1.5 sm:order-none sm:justify-end md:order-first md:justify-start lg:order-none lg:justify-end" role="img" aria-label={t('Tablas incluidas: {lista}').replace('{lista}', tablas.map((tb) => t(tb.categoria)).join(', '))}>
                        {tablas.map((tb) => (
                          <SiluetaPlana key={tb.slug} tabla={tb} escala={0.34} color={id === 'pro' ? '#d8b56a' : '#2f6f7e'} opacidad={id === 'pro' ? 0.16 : 0.18} />
                        ))}
                      </div>
                    </div>
                    {/* Titular del carné: a todo el ancho, el nombre en UNA línea y debajo desde cuándo es
                        socio. La letra se achica según el largo del nombre (unidades cqi del contenedor), así
                        un nombre largo se lee entero en una línea (sobre ~43 letras en celular pasa a dos antes que bajar de 10 px). */}
                    <div className={`relative mx-5 mb-5 mt-4 border-t pt-2.5 font-mono uppercase ${id === 'pro' ? 'border-[#d8b56a]/35 text-[#e9d49b]' : 'border-tinta/15 text-tinta'}`} style={{ containerType: 'inline-size' }}>
                      {(() => {
                        const nombre = cuenta ? cuenta.nombre : t('Tu nombre aquí');
                        return (
                          <p
                            className="font-bold leading-tight tracking-[0.08em] [overflow-wrap:anywhere]"
                            style={{ fontSize: `clamp(0.625rem, calc(100cqi / ${(Math.max(nombre.length, 1) * 0.7).toFixed(2)}), 0.9375rem)` }}
                          >
                            {nombre}
                          </p>
                        );
                      })()}
                      <p className={`mt-0.5 text-[0.75rem] tracking-[0.12em] ${id === 'pro' ? 'text-[#e9d49b]/70' : 'text-roca'}`}>
                        {t('Socio desde {anio}').replace('{anio}', String(new Date().getFullYear()))}
                      </p>
                    </div>
                  </div>
                </div>
                <ul className="mt-5 flex-1 space-y-2.5 px-1 text-[0.9375rem]">
                  <li className="flex gap-2"><Check size={19} className="mt-0.5 shrink-0 text-ok" aria-hidden="true" />{id === 'quiver' ? t('Softboard, mid-length y longboard incluidas') : t('Todas las tablas incluidas, también fish y shortboard')}</li>
                  <li className="flex gap-2"><Check size={19} className="mt-0.5 shrink-0 text-ok" aria-hidden="true" />{t('Reservas hasta {n} días antes, hasta {m} días seguidos').replace('{n}', String(p.anticipacion)).replace('{m}', String(p.maxDias))}</li>
                  <li className="flex gap-2"><Check size={19} className="mt-0.5 shrink-0 text-ok" aria-hidden="true" />{t('{n} % de descuento en clases').replace('{n}', String(p.descuentoClases))}</li>
                  {p.lycraIncluida && <li className="flex gap-2"><Check size={19} className="mt-0.5 shrink-0 text-ok" aria-hidden="true" />{t('Lycra incluida en cada arriendo')}</li>}
                </ul>
                {activo || elegido === id ? (
                  <div className="mt-6 rounded-md bg-ok/10 p-4 text-center" role="status">
                    <p className="font-bold text-ok">{t('Ya eres miembro de {plan}').replace('{plan}', p.nombre)}</p>
                    <Link to="/cuenta" className="mt-1 inline-block font-semibold underline underline-offset-4">{t('Ver mi cuenta')}</Link>
                  </div>
                ) : (
                  <button type="button" onClick={() => unirse(id)} className={`${btnPrimario} mt-6 w-full ${id === 'pro' ? '' : 'bg-tinta hover:bg-tinta/85'}`}>
                    {t('Unirme a {plan}').replace('{plan}', p.nombre)}
                  </button>
                )}
              </article>
            );
          })}
        </div>
        <p className="mt-4 text-center text-[0.8125rem] text-roca">{t('Demostración: al unirte no se cobra nada; el plan solo queda marcado en tu cuenta.')}</p>
      </section>

      {/* ¿Cuándo conviene?: una calculadora, no tres cajas fijas */}
      <section className="mx-auto max-w-6xl px-4 py-14 md:py-20" aria-labelledby="t-conviene">
        <h2 id="t-conviene" className="font-display text-[1.875rem] font-extrabold leading-tight md:text-[2.25rem]">{t('¿Cuándo conviene?')}</h2>
        <p className="mt-2 max-w-2xl text-roca">
          {t('Mueve la barra: cuántos días al mes sales al agua. Arrendar cuesta en promedio {club} por día (tablas del Quiver Club) y {pro} (todas las tablas).').replace('{club}', precio(diaQuiver)).replace('{pro}', precio(diaPro))}
        </p>
        <div className="mt-8 grid gap-8 rounded-md border-2 border-tinta bg-espuma p-5 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.6fr)] md:p-8">
          <div>
            <label htmlFor="dias-mes" className="font-semibold">{t('Días de surf al mes')}</label>
            <p className="mt-1 font-display text-[3.5rem] font-extrabold leading-none tabular-nums">{dias}</p>
            <input id="dias-mes" type="range" min={1} max={20} value={dias} onChange={(e) => setDias(Number(e.target.value))} className="mt-2 h-11 w-full cursor-pointer accent-copihue" />
            <div className="flex justify-between text-[0.8125rem] text-roca"><span>1</span><span>20</span></div>
            <p className="mt-6 rounded-md bg-arena p-3 text-[0.9375rem]">
              {t('Quiver Club conviene desde {n} días al mes; Quiver Pro, desde {m} (si usas fish o shortboard).')
                .replace('{n}', String(Math.ceil((anual ? PLANES.quiver.anual : PLANES.quiver.mensual) / diaQuiver)))
                .replace('{m}', String(Math.ceil((anual ? PLANES.pro.anual : PLANES.pro.mensual) / diaPro)))}
            </p>
          </div>
          <div className="space-y-5" aria-live="polite">
            {[
              { nombre: t('Pagando por día'), valor: porDia, color: '#C93A2F' },
              { nombre: 'Quiver Club', valor: anual ? PLANES.quiver.anual : PLANES.quiver.mensual, color: '#00869F' },
              { nombre: 'Quiver Pro', valor: anual ? PLANES.pro.anual : PLANES.pro.mensual, color: '#0F2A30' },
            ].map((f) => (
              <div key={f.nombre}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold">{f.nombre}</span>
                  <span className="font-display text-[1.25rem] font-extrabold tabular-nums">{precio(f.valor)}</span>
                </div>
                <div className="mt-1.5 h-4 rounded-sm bg-arena">
                  <div className="h-full rounded-sm transition-[width] duration-300" style={{ width: `${Math.min(100, (f.valor / topeBarra) * 100)}%`, background: f.color }} />
                </div>
              </div>
            ))}
            <p className={`border-t border-linea pt-4 text-[1.0625rem] font-bold ${ahorroClub > 0 ? 'text-ok' : 'text-roca'}`}>
              {ahorroClub > 0
                ? t('Con {n} días al mes, Quiver Club te ahorra {precio}.').replace('{n}', String(dias)).replace('{precio}', precio(ahorroClub))
                : t('Con {n} días al mes todavía conviene pagar por día.').replace('{n}', String(dias))}
            </p>
          </div>
        </div>
      </section>

      {/* Comparación de planes */}
      <section className="mx-auto max-w-6xl px-4 pb-14 md:pb-20" aria-labelledby="t-compara">
        <h2 id="t-compara" className="font-display text-[1.5rem] font-extrabold">{t('Qué incluye cada plan')}</h2>
        <div className="relative mt-6 overflow-x-auto rounded-2xl border border-linea bg-espuma">
          {/* En el celular los dos planes caben a la vez (antes el ancho mínimo dejaba Quiver Pro fuera
              de la pantalla): columnas de valores angostas y el nombre del plan en dos líneas */}
          <table className="w-full text-left text-[0.875rem] sm:min-w-[32rem] sm:text-[0.9375rem]">
            <thead className="border-b border-linea">
              <tr>
                <th className="px-3 py-3 font-semibold text-roca sm:px-4"><span className="sr-only">{t('Beneficio')}</span></th>
                <th className="w-[5.25rem] px-2 py-3 font-display font-extrabold leading-tight sm:w-auto sm:px-4">Quiver Club</th>
                <th className="w-[5.25rem] px-2 py-3 font-display font-extrabold leading-tight sm:w-auto sm:px-4">Quiver Pro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-linea">
              {filas.map(([nombre, a, b]) => (
                <tr key={nombre}>
                  <td className="px-3 py-3 sm:px-4">{t(nombre)}</td>
                  {[a, b].map((v, i) => (
                    <td key={i} className="px-2 py-3 font-semibold sm:px-4">
                      {v === true ? <><Check size={19} className="text-ok" aria-hidden="true" /><span className="sr-only">{t('Sí')}</span></> : v === false ? <><Minus size={19} className="text-roca" aria-hidden="true" /><span className="sr-only">{t('No')}</span></> : v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Reglas claras */}
      <section className="seccion-reglas bg-copihue text-[#fff4e0]" aria-labelledby="t-reglas">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 md:grid-cols-2 md:py-20">
          <div>
            <h2 id="t-reglas" className="font-display text-[1.875rem] font-extrabold leading-tight">{t('Reglas claras')}</h2>
            <p className="mt-3 text-[#fff4e0]">{t('Para que el club funcione para todos, miembros y quienes arriendan por día.')}</p>
          </div>
          <ul className="space-y-4">
            {[
              ['Una tabla a la vez', 'La devuelves y te llevas otra cuando quieras, sin límite de cambios.'],
              ['Reservas cercanas', 'Los miembros reservan con pocos días de anticipación: las tablas que nadie reservó antes quedan para el club.'],
              ['Cuidado de la tabla', 'Los golpes normales del uso están cubiertos. Los daños grandes se conversan, como en cualquier arriendo.'],
              ['Sin sorpresas', 'Mes a mes, cancelas cuando quieras. El plan anual tiene mejor precio y se paga de una vez.'],
            ].map(([titulo, texto]) => (
              <li key={titulo} className="border-l-4 border-sol pl-4">
                <p className="font-bold">{t(titulo)}</p>
                <p className="text-[0.9375rem] text-[#fff4e0]">{t(texto)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
