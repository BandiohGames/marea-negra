import { useIdioma } from '../i18n/idioma';

/** Mientras llegan los datos del panel o del mostrador (la primera vez el servidor puede tardar en despertar). */
export function Esperando({ error, onReintentar }: { error: boolean; onReintentar: () => void }) {
  const { t } = useIdioma();
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-arena px-6 text-center text-tinta" role="status">
      <p className="max-w-sm font-semibold">
        {error ? t('No pudimos conectar con el servidor. Revisa tu conexión y prueba de nuevo.') : t('Cargando… La primera vez puede tardar cerca de un minuto.')}
      </p>
      {error && <button type="button" onClick={onReintentar} className="min-h-11 rounded-full bg-tinta px-5 font-bold text-arena">{t('Reintentar')}</button>}
    </div>
  );
}
