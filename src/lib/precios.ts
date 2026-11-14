import { NEGOCIO, type Tabla } from '../data';

export const formatoClp = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
});

export interface DesgloseArriendo {
  modo: 'medio' | 'dias';
  dias: number;
  base: number;
  descuentoPct: number;
  descuento: number;
  traje: number;
  botines: number;
  total: number;
}

// Mismo cálculo que usaría el servidor: nunca se confía en el total enviado por el cliente.
export function calcularArriendo(
  tabla: Tabla,
  opciones: { modo: 'medio' | 'dias'; dias: number; traje: boolean; botines: boolean },
): DesgloseArriendo {
  const dias = opciones.modo === 'medio' ? 1 : Math.max(1, Math.min(7, Math.floor(opciones.dias)));
  const base = opciones.modo === 'medio' ? tabla.precioMedioDia : tabla.precioDia * dias;
  const descuentoPct = opciones.modo === 'medio' ? 0 : dias >= 7 ? 20 : dias >= 3 ? 10 : 0;
  const descuento = Math.round((base * descuentoPct) / 100);
  const traje = opciones.traje ? NEGOCIO.precioTrajeDia * dias : 0;
  const botines = opciones.botines ? NEGOCIO.precioBotinesDia * dias : 0;
  return {
    modo: opciones.modo,
    dias,
    base,
    descuentoPct,
    descuento,
    traje,
    botines,
    total: base - descuento + traje + botines,
  };
}

// Recomendador orientativo de litros según peso y nivel.
export function rangoLitros(kg: number, nivel: 'Principiante' | 'Intermedio' | 'Avanzado') {
  const factores = { Principiante: [0.7, 0.87], Intermedio: [0.5, 0.65], Avanzado: [0.4, 0.5] } as const;
  const [min, max] = factores[nivel];
  return { min: Math.round(kg * min), max: Math.round(kg * max) };
}
