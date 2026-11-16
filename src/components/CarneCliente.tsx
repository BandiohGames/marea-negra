import { useIdioma } from '../i18n/idioma';
import { CUPON_BIENVENIDA, OLAS_POR_DESCUENTO, PLANES, type IdPlan } from '../lib/cuentas';
import { Isotipo } from './Logo';
import { SimboloOla } from './SimboloOla';

/**
 * El carné de la cuenta, con el mismo formato que los de la membresía (cabecera, nombre del plan,
 * cifra grande y titular abajo). Sin plan es la cuenta gratis, crema; con Quiver Club es crema con
 * la marca CLUB; con Quiver Pro, negro con canto y letras doradas. Se usa en el login (como vista
 * previa, con el nombre mientras se escribe) y arriba de Mi cuenta.
 */
export function CarneCliente({ nombre, olas, plan = null, desde, cupon = true }: {
  nombre: string;
  olas: number;
  plan?: IdPlan | null;
  /** Año desde el que es cliente (o socio) */
  desde: number;
  /** Mostrar el cupón de la primera reserva */
  cupon?: boolean;
}) {
  const { t, precio } = useIdioma();
  const pro = plan === 'pro';
  const tenue = pro ? 'text-[#f3e3b5]/70' : 'text-roca';
  const etiqueta = plan === 'pro' ? 'VIP' : plan === 'quiver' ? 'CLUB' : t('GRATIS');
  const n = nombre.trim() || t('Tu nombre aquí');
  return (
    <div className="[filter:drop-shadow(0_2px_1px_rgba(15,42,48,0.18))_drop-shadow(0_20px_26px_rgba(15,42,48,0.28))]">
      <div
        className={`carne-perforado relative overflow-hidden rounded-2xl ${pro ? 'text-[#f3e3b5]' : 'text-tinta'}`}
        style={
          pro
            ? {
                background: 'linear-gradient(115deg, transparent 38%, rgba(255,240,200,0.10) 46%, transparent 54%), radial-gradient(120% 90% at 85% 0%, #2a2e2f 0%, #121516 55%, #0a0c0d 100%)',
                boxShadow: 'inset 0 0 0 1.5px #b89654, inset 0 0 0 3px rgba(0,0,0,0.6), inset 0 0 0 4px rgba(243,223,162,0.35)',
              }
            : {
                background: 'linear-gradient(115deg, transparent 38%, rgba(255,255,255,0.55) 46%, transparent 54%), linear-gradient(160deg, #fffdf7 0%, #f6efe2 60%, #efe4d1 100%)',
                boxShadow: 'inset 0 0 0 1px rgba(15,42,48,0.12)',
              }
        }
      >
        <div className={`pointer-events-none absolute -right-14 -top-10 ${pro ? 'opacity-[0.045] [filter:sepia(1)_saturate(1.8)_brightness(1.15)]' : 'opacity-[0.045]'}`} aria-hidden="true"><Isotipo size={230} /></div>
        <div className="relative flex items-center justify-between px-5 pb-2 pt-8">
          <span className={`flex items-center gap-2.5 ${pro ? 'text-[#d8b56a]' : 'text-cochayuyo'}`}>
            <span className={pro ? '[filter:sepia(1)_saturate(1.4)_brightness(1.05)]' : ''}><Isotipo size={26} /></span>
            <span className="leading-tight">
              <span className="block font-display text-[0.9375rem] font-extrabold">Quila Surf Club</span>
              <span className="ancho-condensado block text-[0.6875rem] font-bold uppercase tracking-[0.18em] opacity-80">{plan ? t('Carné de socio') : t('Cuenta de cliente')}</span>
            </span>
          </span>
          {pro ? (
            <span className="rounded-full bg-[linear-gradient(135deg,#9c7a3f,#f3dfa2_45%,#b89654_70%,#f7e9bf)] px-2.5 py-0.5 font-mono text-[0.75rem] font-black tracking-[0.18em] text-[#2a2110] shadow-[0_1px_0_rgba(255,255,255,0.4)_inset]">VIP</span>
          ) : (
            <span className="rounded-full border border-cochayuyo/40 px-2.5 py-0.5 font-mono text-[0.75rem] font-bold tracking-[0.18em] text-cochayuyo">{etiqueta}</span>
          )}
        </div>
        <div className="relative px-5 pt-2">
          <h2 className={`font-display text-[1.75rem] font-extrabold leading-none ${pro ? 'bg-[linear-gradient(180deg,#f7e9bf,#c9a35c)] bg-clip-text text-transparent' : ''}`}>{plan ? PLANES[plan].nombre : t('Cuenta Quila')}</h2>
          <p className={`mt-1 text-[0.9375rem] ${tenue}`}>
            {plan === 'quiver' ? t('Para aprender y progresar todo el mes.') : pro ? t('Para quien surfea casi todos los días.') : t('Tus reservas, en un solo lugar.')}
          </p>
          <p className="mt-4 flex items-center gap-2.5">
            <SimboloOla size={34} className={pro ? 'text-[#d8b56a]' : 'text-cochayuyo'} />
            <span className="font-display text-[2.5rem] font-extrabold leading-none tabular-nums">{olas}</span>
            <span className={`self-end pb-0.5 ${tenue}`}>{t('Olas')}</span>
          </p>
          <p className={`mt-1 text-[0.8125rem] ${tenue}`}>{t('Valen {precio} de descuento; cada reserva suma más.').replace('{precio}', precio((olas / OLAS_POR_DESCUENTO) * 10))}</p>
          {cupon && (
            <p className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.875rem]">
              <span className={`rounded border border-dashed px-1.5 py-0.5 font-mono text-[0.8125rem] font-bold tracking-[0.1em] ${pro ? 'border-[#d8b56a]/50' : 'border-tinta/35'}`}>{CUPON_BIENVENIDA}</span>
              <span><span className={`font-bold ${pro ? 'text-[#e9d49b]' : 'text-copihue-oscuro'}`}>−10 %</span> {t('en tu primera reserva')}</span>
            </p>
          )}
        </div>
        <div className={`relative mx-5 mb-5 mt-4 border-t pt-2.5 font-mono uppercase ${pro ? 'border-[#d8b56a]/35 text-[#e9d49b]' : 'border-tinta/15'}`} style={{ containerType: 'inline-size' }}>
          <p className="font-bold leading-tight tracking-[0.08em] [overflow-wrap:anywhere]" style={{ fontSize: `clamp(0.625rem, calc(100cqi / ${(Math.max(n.length, 1) * 0.7).toFixed(2)}), 0.9375rem)` }}>{n}</p>
          <p className={`mt-0.5 text-[0.75rem] tracking-[0.12em] ${pro ? 'text-[#e9d49b]/70' : 'text-roca'}`}>
            {(plan ? t('Socio desde {anio}') : t('Cliente desde {anio}')).replace('{anio}', String(desde))}
          </p>
        </div>
      </div>
    </div>
  );
}
