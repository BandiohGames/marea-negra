import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { TABLAS } from '../data';
import { useIdioma } from '../i18n/idioma';
import { nombreTabla, useUnidades } from './estatura';

// Título de la pestaña y descripción por página (lo que muestran la pestaña, Google y la vista previa
// al compartir un enlace). El HTML base trae los de la portada; acá se cambian al navegar.
const MARCA = 'Quila Surf Club';
const PAGINAS: Record<string, string> = {
  '/tablas': 'Arriendo de tablas',
  '/escuela': 'Escuela de surf',
  '/reservar': 'Reservar',
  '/consultar': 'Consultar reserva',
  '/carrito': 'Carrito',
  '/nosotros': 'Nosotros',
  '/preguntas-frecuentes': 'Preguntas frecuentes',
  '/contacto': 'Contacto',
  '/privacidad': 'Privacidad',
  '/terminos': 'Términos y condiciones',
  '/creditos': 'Créditos de fotos',
  '/club': 'Membresía',
  '/cuenta': 'Mi cuenta',
  '/cuenta/ingresar': 'Ingresar',
};
const DESCRIPCION = 'Arriendo de tablas de surf y escuela de surf en Praia da Ferrugem, Garopaba (Brasil). Demostración.';

export function useTituloPagina() {
  const { pathname } = useLocation();
  const { t } = useIdioma();
  const u = useUnidades();
  useEffect(() => {
    const ruta = pathname.replace(/\/+$/, '') || '/';
    let nombre: string | null = null;
    if (ruta === '/') nombre = null;
    else if (ruta.startsWith('/tablas/')) {
      const tabla = TABLAS.find((x) => x.slug === ruta.slice('/tablas/'.length));
      nombre = tabla ? nombreTabla(tabla, u) : t('Arriendo de tablas');
    } else if (ruta.startsWith('/reserva-confirmada/')) nombre = t('Reserva confirmada');
    else nombre = PAGINAS[ruta] ? t(PAGINAS[ruta]) : t('Página no encontrada');
    document.title = nombre ? `${nombre} · ${MARCA}` : `${MARCA} · ${t('Arriendo de tablas y escuela de surf en Brasil')}`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', t(DESCRIPCION));
  }, [pathname, t, u]);
}
