import { useEffect, useState } from 'react';

// Pronóstico de 7 días para la pizarra. Datos reales de Open-Meteo (gratis, sin clave) para una
// playa de referencia: Praia da Ferrugem, Garopaba (SC). Si la API no responde, se usan datos de
// ejemplo con la misma forma, para que la pizarra nunca quede vacía.
export const PLAYA = { nombre: 'Praia da Ferrugem', zona: 'Garopaba, SC', lat: -28.07, lon: -48.62, latMar: -28.07, lonMar: -48.6 };
/** La playa mira al este-sureste: el viento de tierra (terral) viene del oeste. */
const TERRAL = (deg: number) => deg >= 225 && deg <= 340;

export type Confianza = 'alta' | 'media' | 'baja';
export type Cielo = 'despejado' | 'parcial' | 'nublado' | 'neblina' | 'lluvia' | 'tormenta';
export interface Extremo { hora: string; alto: boolean; metros: number }
export interface DiaPronostico {
  fecha: string; // YYYY-MM-DD
  olasM: number;
  periodoS: number;
  olasDir: number; // grados (de dónde viene)
  vientoKmh: number; // máximo de la mañana y la tarde (6–18 h)
  vientoMananaKmh: number;
  vientoDir: number;
  terralHasta: string | null; // "10:00"
  aguaC: number;
  uv: number;
  tempC: number;
  cielo: Cielo;
  mareas: Extremo[];
  nivel: number[]; // nivel del mar, 24 valores (para dibujar la curva)
  confianza: Confianza;
}

const CLAVE = 'quila-pronostico-v2';
const VIGENCIA_MS = 60 * 60 * 1000;

function cielo(codigo: number): Cielo {
  if (codigo <= 1) return 'despejado';
  if (codigo === 2) return 'parcial';
  if (codigo === 3) return 'nublado';
  if (codigo === 45 || codigo === 48) return 'neblina';
  if (codigo >= 95) return 'tormenta';
  return 'lluvia';
}

const hhmm = (horas: number) => {
  const total = Math.round(horas * 60);
  const h = Math.floor(total / 60) % 24;
  return `${String(h).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};

/** Pleamares y bajamares a partir del nivel horario (con interpolación para tener los minutos). */
function extremos(nivel: number[]): { indice: number; hora: number; alto: boolean; metros: number }[] {
  const res = [];
  for (let i = 1; i < nivel.length - 1; i++) {
    const [a, b, c] = [nivel[i - 1], nivel[i], nivel[i + 1]];
    const alto = b > a && b >= c;
    const bajo = b < a && b <= c;
    if (!alto && !bajo) continue;
    const den = a - 2 * b + c;
    const d = den === 0 ? 0 : (0.5 * (a - c)) / den;
    res.push({ indice: i, hora: i + d, alto, metros: b - 0.25 * (a - c) * d });
  }
  return res;
}

const media = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / Math.max(1, xs.length);

async function descargar(): Promise<DiaPronostico[]> {
  const tz = 'America%2FSao_Paulo';
  const [mar, clima] = await Promise.all([
    fetch(`https://marine-api.open-meteo.com/v1/marine?latitude=${PLAYA.latMar}&longitude=${PLAYA.lonMar}&daily=wave_height_max,wave_direction_dominant,wave_period_max&hourly=sea_surface_temperature,sea_level_height_msl&timezone=${tz}&forecast_days=7`).then((r) => {
      if (!r.ok) throw new Error('mar');
      return r.json();
    }),
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${PLAYA.lat}&longitude=${PLAYA.lon}&daily=wind_direction_10m_dominant,uv_index_max,temperature_2m_max,weather_code&hourly=wind_speed_10m,wind_direction_10m&timezone=${tz}&forecast_days=7`).then((r) => {
      if (!r.ok) throw new Error('clima');
      return r.json();
    }),
  ]);
  const nivelTodo: number[] = mar.hourly.sea_level_height_msl;
  const ext = extremos(nivelTodo);
  return (mar.daily.time as string[]).map((fecha, d) => {
    const desde = d * 24;
    const horas = (arr: number[], a: number, b: number) => arr.slice(desde + a, desde + b).filter((x) => x != null);
    const vel: number[] = clima.hourly.wind_speed_10m;
    const dir: number[] = clima.hourly.wind_direction_10m;
    // Terral: desde las 6, mientras el viento venga de tierra (o sea muy suave)
    let terral: number | null = null;
    for (let h = 6; h <= 15; h++) {
      const v = vel[desde + h], g = dir[desde + h];
      if (v == null) break;
      if (TERRAL(g) || v < 8) terral = h + 1;
      else break;
    }
    return {
      fecha,
      olasM: mar.daily.wave_height_max[d] ?? 0,
      periodoS: Math.round(mar.daily.wave_period_max[d] ?? 0),
      olasDir: mar.daily.wave_direction_dominant[d] ?? 0,
      vientoKmh: Math.round(Math.max(...horas(vel, 6, 19))),
      vientoMananaKmh: Math.round(media(horas(vel, 6, 12))),
      vientoDir: clima.daily.wind_direction_10m_dominant[d] ?? 0,
      terralHasta: terral && terral > 7 ? hhmm(terral) : null,
      aguaC: Math.round(media(horas(mar.hourly.sea_surface_temperature, 0, 24))),
      uv: Math.round(clima.daily.uv_index_max[d] ?? 0),
      tempC: Math.round(clima.daily.temperature_2m_max[d] ?? 0),
      cielo: cielo(clima.daily.weather_code[d] ?? 0),
      mareas: ext
        .filter((e) => e.hora >= desde && e.hora < desde + 24)
        .map((e) => ({ hora: hhmm(e.hora - desde), alto: e.alto, metros: Math.round(e.metros * 100) / 100 })),
      nivel: nivelTodo.slice(desde, desde + 25),
      confianza: d <= 1 ? 'alta' : d <= 3 ? 'media' : 'baja',
    } satisfies DiaPronostico;
  });
}

/** Datos de ejemplo (sin conexión): misma forma, valores verosímiles para esa costa. */
function deEjemplo(): DiaPronostico[] {
  const hoy = new Date();
  return Array.from({ length: 7 }, (_, d) => {
    const f = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + d);
    const fecha = `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
    const fase = d * 0.85;
    const nivel = Array.from({ length: 25 }, (_, h) => Math.round(0.22 * Math.cos(((h - 9.5 - fase) / 12.42) * 2 * Math.PI) * 100) / 100);
    return {
      fecha,
      olasM: [1.2, 1.4, 0.9, 0.7, 1.1, 1.6, 1.3][d],
      periodoS: [10, 11, 8, 7, 9, 12, 10][d],
      olasDir: [135, 120, 100, 90, 110, 150, 130][d],
      vientoKmh: [18, 22, 14, 12, 20, 28, 16][d],
      vientoMananaKmh: [10, 12, 8, 7, 11, 15, 9][d],
      vientoDir: [300, 280, 90, 60, 310, 160, 290][d],
      terralHasta: ['11:00', '10:00', null, null, '12:00', null, '11:00'][d],
      aguaC: [22, 22, 21, 21, 22, 23, 22][d],
      uv: [9, 10, 7, 6, 9, 10, 8][d],
      tempC: [27, 28, 25, 24, 27, 29, 26][d],
      cielo: (['despejado', 'parcial', 'nublado', 'lluvia', 'despejado', 'parcial', 'despejado'] as Cielo[])[d],
      mareas: extremos(nivel).map((e) => ({ hora: hhmm(e.hora), alto: e.alto, metros: Math.round(e.metros * 100) / 100 })),
      nivel,
      confianza: d <= 1 ? 'alta' : d <= 3 ? 'media' : 'baja',
    };
  });
}

type Estado = { fuente: 'cargando' | 'real' | 'ejemplo'; dias: DiaPronostico[] };

export function usePronostico(): Estado {
  const [estado, setEstado] = useState<Estado>(() => {
    try {
      const g = JSON.parse(window.localStorage.getItem(CLAVE) ?? 'null');
      if (g && Date.now() - g.guardado < VIGENCIA_MS) return { fuente: 'real', dias: g.dias };
    } catch {
      // nada
    }
    return { fuente: 'cargando', dias: deEjemplo() };
  });
  useEffect(() => {
    if (estado.fuente === 'real') return;
    let vivo = true;
    descargar()
      .then((dias) => {
        if (!vivo) return;
        setEstado({ fuente: 'real', dias });
        try {
          window.localStorage.setItem(CLAVE, JSON.stringify({ guardado: Date.now(), dias }));
        } catch {
          // sin almacenamiento: se vuelve a pedir en la próxima visita
        }
      })
      .catch(() => vivo && setEstado({ fuente: 'ejemplo', dias: deEjemplo() }));
    return () => {
      vivo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return estado;
}

/** Punto cardinal (de dónde viene) según el idioma. */
export function cardinal(deg: number, idioma: string) {
  const es = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
  const pt = ['N', 'NE', 'L', 'SE', 'S', 'SO', 'O', 'NO'];
  const en = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const i = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return (idioma === 'pt' ? pt : idioma === 'en' ? en : es)[i];
}

/** Nota del instructor armada con las condiciones del día (claves de traducción). */
export function notaDelDia(d: DiaPronostico): string[] {
  const partes: string[] = [];
  if (d.olasM < 0.7) partes.push('Mar chico y ordenado: día perfecto para aprender en la espuma.');
  else if (d.olasM < 1.3) partes.push('Olas de buen tamaño para practicar. Principiantes, en la zona de clases.');
  else if (d.olasM < 1.9) partes.push('Buen swell: las series rompen con fuerza. Principiantes, solo con instructor.');
  else partes.push('Mar grande. Recomendado solo para surfistas con experiencia.');
  if (d.terralHasta) partes.push('La mejor ventana es hasta las {hora}, con viento de tierra.');
  else if (d.vientoKmh >= 25) partes.push('Viento fuerte del mar: mejor temprano, antes de que se desordene.');
  else partes.push('Viento suave casi todo el día.');
  if (d.cielo === 'lluvia' || d.cielo === 'tormenta') partes.push('Se esperan lluvias: revisa la pizarra antes de venir.');
  if (d.confianza === 'baja') partes.push('Falta para ese día: confírmalo la víspera.');
  return partes;
}
