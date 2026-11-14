import { Link } from 'react-router-dom';
import { btnPrimario, Etiqueta } from '../components/ui';
import { useIdioma } from '../i18n/idioma';

export default function NotFoundPage() {
  const { t } = useIdioma();
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-start gap-6 px-4 py-24">
      <Etiqueta>{t('Error 404')}</Etiqueta>
      <h1 className="font-display text-[2.5rem] font-extrabold leading-[1.02] tracking-[-0.03em] md:text-[3.75rem]">
        {t('Esta ola no llegó.')}
      </h1>
      <p className="max-w-xl text-[1.0625rem] text-roca">
        {t('La página que buscas no existe o cambió de lugar. Vuelve al inicio o revisa el quiver.')}
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link to="/" className={btnPrimario}>{t('Ir al inicio')}</Link>
        <Link to="/tablas" className="inline-flex min-h-12 items-center border border-tinta px-6 font-semibold hover:bg-arena-profunda">{t('Ver tablas')}</Link>
      </div>
    </div>
  );
}
