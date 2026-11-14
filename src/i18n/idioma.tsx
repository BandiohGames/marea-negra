import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { PT } from './pt';

// El texto fuente es español. Las claves del diccionario PT son exactamente esos textos,
// así que una cadena sin traducción se muestra en español y avisa en desarrollo.

export type Idioma = 'es' | 'pt';

const CLAVE = 'quila-idioma-v1';

function leerIdioma(): Idioma {
  try {
    return window.localStorage.getItem(CLAVE) === 'pt' ? 'pt' : 'es';
  } catch {
    return 'es';
  }
}

export interface ContextoIdioma {
  idioma: Idioma;
  /** Código de configuración regional para fechas. */
  locale: string;
  cambiar: (nuevo: Idioma) => void;
  t: (texto: string) => string;
  /** Precio en CLP: "$20.000 CLP" en español, "CLP 20.000" en portugués. */
  clp: (monto: number) => string;
}

const Contexto = createContext<ContextoIdioma | null>(null);

export function ProveedorIdioma({ children }: { children: ReactNode }) {
  const [idioma, setIdioma] = useState<Idioma>(leerIdioma);

  const cambiar = useCallback((nuevo: Idioma) => {
    setIdioma(nuevo);
    try {
      window.localStorage.setItem(CLAVE, nuevo);
    } catch {
      // Sin almacenamiento: el cambio dura hasta recargar la página.
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = idioma === 'pt' ? 'pt-BR' : 'es-CL';
  }, [idioma]);

  const valor = useMemo<ContextoIdioma>(() => {
    const esPt = idioma === 'pt';
    const t = (texto: string) => {
      if (!esPt) return texto;
      const traduccion = PT[texto];
      if (traduccion === undefined && import.meta.env.DEV) {
        console.warn(`[i18n] falta traducción: "${texto}"`);
      }
      return traduccion ?? texto;
    };
    const numero = new Intl.NumberFormat(esPt ? 'pt-BR' : 'es-CL', { maximumFractionDigits: 0 });
    const clp = (monto: number) => (esPt ? `CLP ${numero.format(monto)}` : `$${numero.format(monto)} CLP`);
    return { idioma, locale: esPt ? 'pt-BR' : 'es-CL', cambiar, t, clp };
  }, [idioma, cambiar]);

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useIdioma(): ContextoIdioma {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('useIdioma debe usarse dentro de ProveedorIdioma');
  return contexto;
}
