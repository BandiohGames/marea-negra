import type { ReactNode } from 'react';
import { Etiqueta, Migaja, Titulo } from '../components/ui';
import { useIdioma } from '../i18n/idioma';

function Pagina({ titulo, etiqueta, crumb, children }: { titulo: string; etiqueta: string; crumb: string; children: ReactNode }) {
  const { t } = useIdioma();
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 md:py-16">
      <Migaja items={[{ to: '/', label: 'Inicio' }, { label: crumb }]} />
      <Etiqueta>{t(etiqueta)}</Etiqueta>
      <Titulo as="h1" className="mt-3">{t(titulo)}</Titulo>
      <p className="mt-4 border-l-2 border-aviso pl-4 text-[0.875rem] text-roca">
        {t('Borrador de demostración. Revisar con un abogado antes de publicar.')}
      </p>
      <div className="mt-10 space-y-5 text-[1rem] leading-[1.65] text-roca">{children}</div>
    </div>
  );
}

export function PrivacidadPage() {
  const { t } = useIdioma();
  return (
    <Pagina titulo="Política de privacidad" etiqueta="Legal" crumb="Privacidad">
      <p>{t('Usamos tus datos (nombre, correo, teléfono y datos del arriendo o clase) solo para gestionar tu reserva y responderte.')}</p>
      <p>{t('Tratamos tus datos conforme a la Ley 19.628 sobre protección de la vida privada. Puedes pedir acceso, corrección o eliminación escribiendo a nuestro correo de contacto.')}</p>
      <p>{t('No vendemos tus datos ni los compartimos con terceros, salvo proveedores necesarios para operar (por ejemplo, alojamiento y correo transaccional).')}</p>
    </Pagina>
  );
}

export function TerminosPage() {
  const { t } = useIdioma();
  return (
    <Pagina titulo="Términos y condiciones" etiqueta="Legal" crumb="Términos">
      <h2 className="font-display text-[1.125rem] font-bold text-tinta">{t('Arriendo de tablas')}</h2>
      <p>{t('La solicitud bloquea tu cupo mientras la revisamos. El pago se realiza en el local antes de retirar la tabla.')}</p>
      <p>{t('Pequeños golpes son normales. Los daños graves o la pérdida de quillas se cobran según la tabla de reparaciones que se entrega al retirar.')}</p>
      <h2 className="font-display text-[1.125rem] font-bold text-tinta">{t('Cancelaciones')}</h2>
      <p>{t('Más de 48 horas: devolución completa. Entre 24 y 48 horas: 50 %. Menos de 24 horas: sin devolución, salvo cambio de fecha.')}</p>
      <h2 className="font-display text-[1.125rem] font-bold text-tinta">{t('Seguridad')}</h2>
      <p>{t('En el agua fría el riesgo es real. Sigue las indicaciones del instructor, usa el leash y no entres si el mar no es seguro. El instructor decide ese día.')}</p>
    </Pagina>
  );
}
