import { Link } from 'react-router-dom';
import { FiltroTiza, MADERA, MANO, Monito, SKETCH, SUPERFICIE } from '../components/Pizarra';
import { btnPrimario, btnSecundario } from '../components/ui';
import { useIdioma } from '../i18n/idioma';

// 404: una pizarra chica, como la de la portada, con el monito sentado en su tabla esperando sobre el
// mar planchado. «Esta ola no llegó» se cuenta con el dibujo, no solo con el texto.
export default function NotFoundPage() {
  const { t } = useIdioma();
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 md:py-20">
      <FiltroTiza />
      <div className="marco-madera rounded-[10px] p-2.5 sm:p-4" style={MADERA}>
        <div
          className="relative grid items-center gap-6 rounded-[6px] p-6 shadow-[0_0_0_2px_rgba(28,16,8,0.55),0_1px_0_3px_rgba(255,230,200,0.12),inset_0_4px_16px_rgba(0,0,0,0.7),inset_0_-1px_6px_rgba(0,0,0,0.35)] sm:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] md:p-10"
          style={{ ...SUPERFICIE, color: '#f2efe6' }}
        >
          <div>
            <p className={`text-[1.125rem] text-[#f6d97c] ${MANO}`}>{t('Error 404')}</p>
            <h1 className={`mt-1 text-[2.5rem] leading-[1.05] md:text-[3.25rem] ${SKETCH}`}>{t('Esta ola no llegó.')}</h1>
            <p className={`mt-4 max-w-md text-[1.25rem] leading-snug text-[#f2efe6]/85 ${MANO}`}>
              {t('La página que buscas no existe o cambió de lugar. Vuelve al inicio o revisa las tablas.')}
            </p>
          </div>
          <div className="mx-auto w-full max-w-[18rem]">
            <Monito animo="espera" llueve={false} />
            <p className={`-mt-1 text-center text-[1rem] text-[#f2efe6]/75 ${MANO}`}>{t('Hoy toca esperar la ola sentado en la tabla.')}</p>
          </div>
        </div>
      </div>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link to="/" className={btnPrimario}>{t('Ir al inicio')}</Link>
        <Link to="/tablas" className={btnSecundario}>{t('Ver tablas')}</Link>
      </div>
    </div>
  );
}
