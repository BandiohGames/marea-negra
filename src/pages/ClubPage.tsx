import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Minus } from 'lucide-react';
import { TABLAS } from '../data';
import { btnPrimario, Migaja } from '../components/ui';
import { useIdioma } from '../i18n/idioma';
import { PLANES, suscribir, useCuenta, type IdPlan } from '../lib/cuentas';

// Membresía (Quiver Club / Quiver Pro). Demostración visual: suscribirse solo marca el plan en la
// cuenta, sin cobro. La regla clave para el negocio: el miembro reserva con pocos días de
// anticipación, así quien paga por día reserva primero y el club llena los días que quedan libres.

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
      <section className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#002b5a_0%,#00376f_100%)] text-[#fff4e0]">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-8 md:pb-20">
          {/* Ruta de navegación en crema: sobre el azul oscuro el gris no se leía */}
          <div className="[&_*]:!text-[#fff4e0]/85">
            <Migaja items={[{ to: '/', label: 'Inicio' }, { label: 'Membresía' }]} />
          </div>
          <p className="ancho-condensado mt-8 text-[0.9375rem] font-bold uppercase tracking-[0.22em]">{t('Membresía Quila')}</p>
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

      {/* Planes */}
      <section className="mx-auto -mt-8 max-w-6xl px-4" aria-label={t('Planes')}>
        <div className="grid gap-5 md:grid-cols-2">
          {(Object.keys(PLANES) as IdPlan[]).map((id) => {
            const p = PLANES[id];
            const destacado = id === 'pro';
            const activo = cuenta?.plan === id;
            return (
              <article key={id} className={`relative flex flex-col rounded-3xl border-2 bg-espuma p-6 shadow-[0_14px_40px_rgba(15,42,48,0.12)] md:p-8 ${destacado ? 'border-tinta' : 'border-linea'}`}>
                {destacado && <span className="absolute -top-3 right-6 rounded-full bg-sol px-3 py-1 text-[0.8125rem] font-black">{t('El más elegido')}</span>}
                <h2 className="font-display text-[1.5rem] font-extrabold">{p.nombre}</h2>
                <p className="mt-1 text-roca">{id === 'quiver' ? t('Para aprender y progresar todo el mes.') : t('Para quien surfea casi todos los días.')}</p>
                <p className="mt-5 flex items-baseline gap-2">
                  <span className="font-display text-[2.75rem] font-extrabold leading-none tabular-nums">{precio(anual ? p.anual : p.mensual)}</span>
                  <span className="text-roca">{t('al mes')}</span>
                </p>
                <p className="mt-1 min-h-5 text-[0.875rem] text-roca">{anual ? t('Pago anual de {total}').replace('{total}', precio(p.anual * 12)) : t('Sin permanencia')}</p>
                <ul className="mt-5 flex-1 space-y-2.5 text-[0.9375rem]">
                  <li className="flex gap-2"><Check size={19} className="mt-0.5 shrink-0 text-ok" aria-hidden="true" />{id === 'quiver' ? t('Softboard, mid-length y longboard incluidas') : t('Todas las tablas incluidas, también fish y shortboard')}</li>
                  <li className="flex gap-2"><Check size={19} className="mt-0.5 shrink-0 text-ok" aria-hidden="true" />{t('Reservas hasta {n} días antes, hasta {m} días seguidos').replace('{n}', String(p.anticipacion)).replace('{m}', String(p.maxDias))}</li>
                  <li className="flex gap-2"><Check size={19} className="mt-0.5 shrink-0 text-ok" aria-hidden="true" />{t('{n} % de descuento en clases').replace('{n}', String(p.descuentoClases))}</li>
                  {p.lycraIncluida && <li className="flex gap-2"><Check size={19} className="mt-0.5 shrink-0 text-ok" aria-hidden="true" />{t('Lycra incluida en cada arriendo')}</li>}
                </ul>
                {activo || elegido === id ? (
                  <div className="mt-6 rounded-2xl bg-ok/10 p-4 text-center" role="status">
                    <p className="font-bold text-ok">{t('Ya eres miembro de {plan}').replace('{plan}', p.nombre)}</p>
                    <Link to="/cuenta" className="mt-1 inline-block font-semibold underline underline-offset-4">{t('Ver mi cuenta')}</Link>
                  </div>
                ) : (
                  <button type="button" onClick={() => unirse(id)} className={`${btnPrimario} mt-6 w-full ${destacado ? '' : 'bg-tinta hover:bg-tinta/85'}`}>
                    {t('Unirme a {plan}').replace('{plan}', p.nombre)}
                  </button>
                )}
              </article>
            );
          })}
        </div>
        <p className="mt-4 text-center text-[0.8125rem] text-roca">{t('Demostración: al unirte no se cobra nada; el plan solo queda marcado en tu cuenta.')}</p>
      </section>

      {/* Cuándo conviene */}
      <section className="mx-auto max-w-6xl px-4 py-14 md:py-20" aria-labelledby="t-conviene">
        <h2 id="t-conviene" className="font-display text-[1.875rem] font-extrabold leading-tight md:text-[2.25rem]">{t('¿Cuándo conviene?')}</h2>
        <p className="mt-2 max-w-2xl text-roca">{t('Una tabla del Quiver Club cuesta en promedio {precio} por día. Así se compara con la membresía anual:').replace('{precio}', precio(diaQuiver))}</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[2, 4, 8].map((dias) => {
            const porDia = diaQuiver * dias;
            const ahorro = porDia - PLANES.quiver.anual;
            const max = diaQuiver * 8;
            return (
              <div key={dias} className="rounded-2xl border border-linea bg-espuma p-5">
                <p className="font-display text-[1.25rem] font-extrabold">{t('{n} días al mes').replace('{n}', String(dias))}</p>
                <div className="mt-4 space-y-2 text-[0.875rem]">
                  <div>
                    <div className="flex justify-between"><span className="text-roca">{t('Pagando por día')}</span><span className="font-bold tabular-nums">{precio(porDia)}</span></div>
                    <div className="mt-1 h-2.5 rounded-full bg-arena"><div className="h-full rounded-full bg-[#C93A2F]" style={{ width: `${(porDia / max) * 100}%` }} /></div>
                  </div>
                  <div>
                    <div className="flex justify-between"><span className="text-roca">{t('Con Quiver Club')}</span><span className="font-bold tabular-nums">{precio(PLANES.quiver.anual)}</span></div>
                    <div className="mt-1 h-2.5 rounded-full bg-arena"><div className="h-full rounded-full bg-[#00869F]" style={{ width: `${(PLANES.quiver.anual / max) * 100}%` }} /></div>
                  </div>
                </div>
                <p className={`mt-4 font-bold ${ahorro > 0 ? 'text-ok' : 'text-roca'}`}>
                  {ahorro > 0 ? t('Ahorras {precio}').replace('{precio}', precio(ahorro)) : t('Aún conviene pagar por día')}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Comparación de planes */}
      <section className="mx-auto max-w-6xl px-4 pb-14 md:pb-20" aria-labelledby="t-compara">
        <h2 id="t-compara" className="font-display text-[1.5rem] font-extrabold">{t('Qué incluye cada plan')}</h2>
        <div className="relative mt-6 overflow-x-auto rounded-2xl border border-linea bg-espuma">
          <table className="w-full min-w-[32rem] text-left text-[0.9375rem]">
            <thead className="border-b border-linea">
              <tr><th className="px-4 py-3 font-semibold text-roca"><span className="sr-only">{t('Beneficio')}</span></th><th className="px-4 py-3 font-display font-extrabold">Quiver Club</th><th className="px-4 py-3 font-display font-extrabold">Quiver Pro</th></tr>
            </thead>
            <tbody className="divide-y divide-linea">
              {filas.map(([nombre, a, b]) => (
                <tr key={nombre}>
                  <td className="px-4 py-3">{t(nombre)}</td>
                  {[a, b].map((v, i) => (
                    <td key={i} className="px-4 py-3 font-semibold">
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
      <section className="bg-tinta text-arena" aria-labelledby="t-reglas">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 md:grid-cols-2 md:py-20">
          <div>
            <h2 id="t-reglas" className="font-display text-[1.875rem] font-extrabold leading-tight">{t('Reglas claras')}</h2>
            <p className="mt-3 text-arena/80">{t('Para que el club funcione para todos, miembros y quienes arriendan por día.')}</p>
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
                <p className="text-[0.9375rem] text-arena/80">{t(texto)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
