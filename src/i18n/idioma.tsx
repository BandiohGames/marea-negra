import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { PT } from './pt';
import { EN } from './en';

// El texto fuente es español. Las claves de PT y EN son exactamente esos textos.
// Una cadena sin traducción se muestra en español y avisa en desarrollo.

export type Idioma = 'es' | 'pt' | 'en';
export type Moneda = 'CLP' | 'BRL' | 'USD';

const CLAVE_IDIOMA = 'quila-idioma-v1';
const CLAVE_MONEDA = 'quila-moneda-v1';

// Tasas ilustrativas: 1 CLP = BRL 1/180 = USD 1/950. Solo para mostrar equivalencias.
const TASA_DESDE_CLP: Record<Moneda, number> = { CLP: 1, BRL: 1 / 180, USD: 1 / 950 };

const DICCIONARIOS: Record<Idioma, Record<string, string> | null> = { es: null, pt: PT, en: EN };
const LOCALES: Record<Idioma, string> = { es: 'es-CL', pt: 'pt-BR', en: 'en-US' };

function leerIdioma(): Idioma {
  try {
    const v = window.localStorage.getItem(CLAVE_IDIOMA);
    return v === 'pt' || v === 'en' ? v : 'es';
  } catch {
    return 'es';
  }
}

function leerMoneda(): Moneda {
  try {
    const v = window.localStorage.getItem(CLAVE_MONEDA);
    return v === 'BRL' || v === 'USD' ? v : 'CLP';
  } catch {
    return 'CLP';
  }
}

export interface ContextoIdioma {
  idioma: Idioma;
  moneda: Moneda;
  /** Código de configuración regional para fechas. */
  locale: string;
  cambiar: (nuevo: Idioma) => void;
  cambiarMoneda: (nueva: Moneda) => void;
  t: (texto: string) => string;
  /** Precio base en CLP, mostrado en la moneda elegida. */
  precio: (montoClp: number) => string;
}

const Contexto = createContext<ContextoIdioma | null>(null);

export function ProveedorIdioma({ children }: { children: ReactNode }) {
  const [idioma, setIdioma] = useState<Idioma>(leerIdioma);
  const [moneda, setMoneda] = useState<Moneda>(leerMoneda);

  const cambiar = useCallback((nuevo: Idioma) => {
    setIdioma(nuevo);
    try {
      window.localStorage.setItem(CLAVE_IDIOMA, nuevo);
    } catch {
      // Sin almacenamiento: el cambio dura hasta recargar la página.
    }
  }, []);

  const cambiarMoneda = useCallback((nueva: Moneda) => {
    setMoneda(nueva);
    try {
      window.localStorage.setItem(CLAVE_MONEDA, nueva);
    } catch {
      // Sin almacenamiento: el cambio dura hasta recargar la página.
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = idioma === 'pt' ? 'pt-BR' : idioma === 'en' ? 'en' : 'es-CL';
  }, [idioma]);

  const valor = useMemo<ContextoIdioma>(() => {
    const diccionario = DICCIONARIOS[idioma];
    const t = (texto: string) => {
      if (!diccionario) return texto;
      const traduccion = diccionario[texto];
      if (traduccion === undefined && import.meta.env.DEV) {
        console.warn(`[i18n] falta traducción (${idioma}): "${texto}"`);
      }
      return traduccion ?? texto;
    };
    const formato = new Intl.NumberFormat(LOCALES[idioma], {
      style: 'currency',
      currency: moneda,
      currencyDisplay: 'code',
      maximumFractionDigits: 0,
    });
    const precio = (montoClp: number) => formato.format(Math.round(montoClp * TASA_DESDE_CLP[moneda]));
    return { idioma, moneda, locale: LOCALES[idioma], cambiar, cambiarMoneda, t, precio };
  }, [idioma, moneda, cambiar, cambiarMoneda]);

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useIdioma(): ContextoIdioma {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('useIdioma debe usarse dentro de ProveedorIdioma');
  return contexto;
}
