import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { PT } from './pt';
import { EN } from './en';

// El texto fuente es español. Las claves de PT y EN son exactamente esos textos.
// Una cadena sin traducción se muestra en español y avisa en desarrollo.

export type Idioma = 'es' | 'pt' | 'en';
export type Moneda = 'CLP' | 'BRL' | 'USD';

const CLAVE_IDIOMA = 'quila-idioma-v1';
const CLAVE_MONEDA = 'quila-moneda-v1';

// El negocio está en Brasil: los precios de los datos van en reales (BRL).
// Tasas ilustrativas: 1 BRL = 180 CLP = 0,19 USD. Solo para mostrar equivalencias.
const TASA_DESDE_BRL: Record<Moneda, number> = { BRL: 1, CLP: 180, USD: 1 / 5.3 };

const DICCIONARIOS: Record<Idioma, Record<string, string> | null> = { es: null, pt: PT, en: EN };
const LOCALES: Record<Idioma, string> = { es: 'es-CL', pt: 'pt-BR', en: 'en-US' };
const LOCALE_MONEDA: Record<Moneda, string> = { BRL: 'pt-BR', USD: 'en-US', CLP: 'es-CL' };

// Primera visita: el idioma del navegador si es español o inglés; si no, portugués (el del lugar).
function idiomaDelNavegador(): Idioma {
  const n = (typeof navigator !== 'undefined' ? navigator.language : '').toLowerCase();
  if (n.startsWith('es')) return 'es';
  if (n.startsWith('en')) return 'en';
  return 'pt';
}

function leerIdioma(): Idioma {
  try {
    const v = window.localStorage.getItem(CLAVE_IDIOMA);
    return v === 'pt' || v === 'en' || v === 'es' ? v : idiomaDelNavegador();
  } catch {
    return idiomaDelNavegador();
  }
}

// La moneda parte en reales (la del negocio); el visitante puede ver equivalencias.
function leerMoneda(): Moneda {
  try {
    const v = window.localStorage.getItem(CLAVE_MONEDA);
    return v === 'CLP' || v === 'USD' ? v : 'BRL';
  } catch {
    return 'BRL';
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
  /** Un número con la coma o el punto del idioma: 33,5 en español y portugués, 33.5 en inglés. */
  num: (n: number) => string;
  /** Un porcentaje como se escribe en cada idioma: «10 %» en español, «10%» en los otros dos. */
  pct: (n: number) => string;
  /** Precio base en BRL (reales), mostrado en la moneda elegida. */
  precio: (montoBrl: number) => string;
  /** Igual que precio, pero compacto para cifras grandes ("$14,3 M"): para tarjetas de indicadores. */
  precioCompacto: (montoBrl: number) => string;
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
    document.documentElement.lang = idioma === 'pt' ? 'pt-BR' : idioma === 'en' ? 'en' : 'es';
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
    // Símbolo de cada moneda. "R$" y "US$" no se confunden con nada, pero "$" solo
    // es ambiguo (peso chileno o dólar): en español es el uso normal en Chile; en los
    // otros idiomas se le agrega "CLP" para que nadie lo lea como dólares.
    const numero = new Intl.NumberFormat(LOCALES[idioma], { maximumFractionDigits: 0 });
    const precio = (montoBrl: number) => {
      const n = numero.format(Math.round(montoBrl * TASA_DESDE_BRL[moneda]));
      if (moneda === 'BRL') return `R$ ${n}`;
      if (moneda === 'USD') return `US$ ${n}`;
      return idioma === 'es' ? `$${n}` : `$${n} CLP`;
    };
    // Abreviado como se usa en el país de cada moneda (no según el idioma del sitio):
    // US$ 14.7K (EE. UU.), R$ 14,7 mil (Brasil), $14,7 mil / $14,3 M (Chile). Se corta el decimal en
    // vez de redondear hacia arriba, para no mostrar nunca más de lo que hay.
    const compacto = new Intl.NumberFormat(LOCALE_MONEDA[moneda], {
      notation: 'compact',
      maximumFractionDigits: 1,
      roundingMode: 'trunc',
    } as Intl.NumberFormatOptions);
    const precioCompacto = (montoBrl: number) => {
      const v = Math.round(montoBrl * TASA_DESDE_BRL[moneda]);
      if (Math.abs(v) < 10000) return precio(montoBrl);
      // En Chile se escribe "14,7 mil" y "14,1 mill." (no "k" ni "M": la M se confunde con mil)
      const n = moneda === 'CLP' ? compacto.format(v).replace(/\s?k$/i, ' mil').replace(/\s?M$/, ' mill.') : compacto.format(v);
      if (moneda === 'BRL') return `R$ ${n}`;
      if (moneda === 'USD') return `US$ ${n}`;
      return idioma === 'es' ? `$${n}` : `$${n} CLP`;
    };
    const decimal = new Intl.NumberFormat(LOCALES[idioma], { maximumFractionDigits: 1 });
    const num = (n: number) => decimal.format(n);
    const pct = (n: number) => (idioma === 'es' ? `${num(n)}\u00a0%` : `${num(n)}%`);
    return { idioma, moneda, locale: LOCALES[idioma], cambiar, cambiarMoneda, t, num, pct, precio, precioCompacto };
  }, [idioma, moneda, cambiar, cambiarMoneda]);

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useIdioma(): ContextoIdioma {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('useIdioma debe usarse dentro de ProveedorIdioma');
  return contexto;
}
