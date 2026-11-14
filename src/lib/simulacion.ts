import { HORARIOS, INSTRUCTORES, PROGRAMAS, TABLAS, type Programa, type Tabla } from '../data';
import { calcularArriendo } from './precios';
import { aIso, hoyISO, todasLasReservas, type Estado, type Reserva } from './reservas';

// Datos SIMULADOS para el panel del dueño: 60 días hacia atrás y 21 hacia adelante, con una semilla
// fija (siempre salen los mismos, así la demo es estable). Encima se suman las reservas reales que
// se hicieron desde la web en este navegador. Con backend, todo esto vendría de la base de datos.

export interface ReservaPanel extends Reserva {
  origen: 'web' | 'simulada';
  pais: string;
  instructor?: string;
}

export interface VisitasDia {
  fecha: string;
  total: number;
  movil: number;
  porPais: Record<string, number>;
}

export interface UnidadPanel {
  clave: string; // slug + id de unidad
  /** Código de inventario de la tabla física (va en su etiqueta): categoría-largo-letra, p. ej. SB-244-A. */
  codigo: string;
  tabla: Tabla;
  unidadId: string;
  unidadNombre: string;
}

export const DIAS_ATRAS = 60;
export const DIAS_ADELANTE = 21;

// ---------- Azar con semilla ----------
function crearAzar(semilla: number) {
  let x = semilla % 2147483647;
  if (x <= 0) x += 2147483646;
  const r = () => {
    x = (x * 16807) % 2147483647;
    return (x - 1) / 2147483646;
  };
  return {
    r,
    entre: (a: number, b: number) => a + Math.floor(r() * (b - a + 1)),
    uno: <T,>(lista: readonly T[]) => lista[Math.floor(r() * lista.length)],
    pesado: <T,>(opciones: readonly (readonly [T, number])[]) => {
      const total = opciones.reduce((s, [, p]) => s + p, 0);
      let k = r() * total;
      for (const [v, p] of opciones) {
        k -= p;
        if (k <= 0) return v;
      }
      return opciones[opciones.length - 1][0];
    },
  };
}

// ---------- Personas de ejemplo ----------
const PAISES = [
  ['Brasil', 58],
  ['Argentina', 14],
  ['Chile', 11],
  ['Estados Unidos', 6],
  ['Europa', 7],
  ['Otros', 4],
] as const;
const NOMBRES: Record<string, { n: string[]; a: string[]; tel: () => string }> = {};
function personas(az: ReturnType<typeof crearAzar>) {
  const dig = (k: number) => Array.from({ length: k }, () => az.entre(0, 9)).join('');
  NOMBRES.Brasil = { n: ['Lucas', 'Gabriel', 'Mariana', 'Beatriz', 'Rafael', 'Juliana', 'Thiago', 'Camila', 'Pedro', 'Larissa', 'Bruno', 'Fernanda', 'Mateus', 'Ana Clara'], a: ['Silva', 'Souza', 'Oliveira', 'Santos', 'Pereira', 'Costa', 'Almeida', 'Ribeiro', 'Carvalho', 'Lima'], tel: () => `+55 48 9${dig(4)}-${dig(4)}` };
  NOMBRES.Argentina = { n: ['Martina', 'Santiago', 'Valentina', 'Joaquín', 'Lucía', 'Tomás', 'Sofía', 'Facundo'], a: ['González', 'Rodríguez', 'Fernández', 'López', 'Martínez', 'Pérez'], tel: () => `+54 9 11 ${dig(4)}-${dig(4)}` };
  NOMBRES.Chile = { n: ['Benjamín', 'Florencia', 'Vicente', 'Antonia', 'Matías', 'Josefa', 'Cristóbal', 'Catalina'], a: ['Muñoz', 'Rojas', 'Díaz', 'Soto', 'Contreras', 'Silva'], tel: () => `+56 9 ${dig(4)} ${dig(4)}` };
  NOMBRES['Estados Unidos'] = { n: ['Emily', 'Jake', 'Olivia', 'Ryan', 'Hannah', 'Tyler'], a: ['Smith', 'Johnson', 'Miller', 'Davis', 'Brown'], tel: () => `+1 305 ${dig(3)} ${dig(4)}` };
  NOMBRES.Europa = { n: ['Lena', 'Lukas', 'Chloé', 'Hugo', 'Giulia', 'Marco', 'Inês', 'Tiago'], a: ['Müller', 'Dubois', 'Rossi', 'Ferreira', 'Schmidt', 'Moreau'], tel: () => `+351 9${dig(2)} ${dig(3)} ${dig(3)}` };
  NOMBRES.Otros = { n: ['Noa', 'Kai', 'Aiko', 'Liam', 'Mia'], a: ['Cohen', 'Tanaka', 'Walker', 'Kim'], tel: () => `+61 4${dig(2)} ${dig(3)} ${dig(3)}` };
}
function persona(az: ReturnType<typeof crearAzar>) {
  const pais = az.pesado(PAISES);
  const p = NOMBRES[pais];
  const nombre = `${az.uno(p.n)} ${az.uno(p.a)}`;
  const email = `${nombre.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z ]/g, '').replace(/ /g, '.')}@ejemplo.com`;
  return { pais, nombre, email, telefono: p.tel() };
}

// ---------- Fechas ----------
export function sumarDias(iso: string, n: number): string {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + n);
  return aIso(d);
}
export function diasEntre(a: string, b: string): number {
  return Math.round((new Date(`${b}T12:00:00`).getTime() - new Date(`${a}T12:00:00`).getTime()) / 86400000);
}
function esFinde(iso: string) {
  const d = new Date(`${iso}T12:00:00`).getDay();
  return d === 0 || d === 6;
}

// ---------- Generación ----------
function estadoSegunFecha(az: ReturnType<typeof crearAzar>, inicio: string, fin: string, hoy: string): Estado {
  if (fin < hoy) return az.r() < 0.05 ? 'CANCELADA' : 'COMPLETADA';
  // De las que empiezan hoy, algunas todavía no pasan a retirar
  if (inicio === hoy && az.r() < 0.45) return 'CONFIRMADA';
  if (inicio <= hoy) return 'ACTIVA';
  return az.r() < 0.25 ? 'PENDIENTE' : 'CONFIRMADA';
}

function creada(az: ReturnType<typeof crearAzar>, inicio: string, hoy: string) {
  // Una reserva se crea antes de su fecha, pero nunca después de hoy
  let d = sumarDias(inicio, -az.entre(1, 12));
  if (d > hoy) d = sumarDias(hoy, -az.entre(0, 3));
  return `${d}T${String(az.entre(8, 22)).padStart(2, '0')}:${String(az.entre(0, 59)).padStart(2, '0')}:00`;
}

const PREFIJO: Record<string, string> = { Infantil: 'INF', Softboard: 'SB', 'Mid-Length': 'MID', Fish: 'FSH', Longboard: 'LB', Shortboard: 'SH' };

export function unidadesPanel(): UnidadPanel[] {
  return TABLAS.flatMap((tabla) =>
    tabla.unidades.map((u, i) => ({
      clave: `${tabla.slug}:${u.id}`,
      codigo: `${PREFIJO[tabla.categoria] ?? 'TB'}-${tabla.largoCm}-${String.fromCharCode(65 + i)}`,
      tabla,
      unidadId: u.id,
      unidadNombre: u.nombre,
    })),
  );
}

function generar(hoy: string) {
  const az = crearAzar(20261114);
  personas(az);
  const desde = sumarDias(hoy, -DIAS_ATRAS);
  const hasta = sumarDias(hoy, DIAS_ADELANTE);
  const reservas: ReservaPanel[] = [];
  let n = 1000;

  // Arriendos: cada unidad física con huecos y arriendos que no se pisan
  for (const u of unidadesPanel()) {
    let cursor = sumarDias(desde, az.entre(0, 3));
    while (cursor <= hasta) {
      const lejos = diasEntre(hoy, cursor);
      // Más adelante en el calendario hay menos reservas hechas
      const hueco = lejos > 10 ? az.entre(2, 7) : lejos > 0 ? az.entre(0, 4) : az.pesado([[0, 3], [1, 3], [2, 2], [3, 1]] as const);
      cursor = sumarDias(cursor, hueco);
      if (cursor > hasta) break;
      const medio = az.r() < 0.22;
      const dias = medio ? 1 : az.pesado([[1, 3], [2, 4], [3, 4], [4, 2], [5, 2], [7, 1]] as const);
      const inicio = cursor;
      const fin = medio ? inicio : sumarDias(inicio, dias - 1);
      const traje = az.r() < 0.35;
      const botines = az.r() < 0.1;
      const p = persona(az);
      const d = calcularArriendo(u.tabla, { modo: medio ? 'medio' : 'dias', dias, traje, botines });
      reservas.push({
        codigo: `QS-ARR-${n++}`,
        tipo: 'arriendo',
        creadaEn: creada(az, inicio, hoy),
        estado: estadoSegunFecha(az, inicio, fin, hoy),
        referencia: u.tabla.slug,
        referenciaNombre: u.tabla.nombre,
        unidad: u.unidadId,
        unidadNombre: u.unidadNombre,
        modo: medio ? 'medio' : 'dias',
        dias,
        traje,
        tallaTraje: traje ? az.uno(['S', 'M', 'M', 'L', 'XL']) : undefined,
        botines,
        fechaInicio: inicio,
        fechaFin: fin,
        total: d.total,
        notas: '',
        origen: 'simulada',
        ...p,
      });
      cursor = sumarDias(fin, 1);
    }
  }

  // Clases: tres bloques por día; qué programa va en cada bloque sigue un patrón semanal
  const porHorario: Record<string, (dia: number) => Programa> = {
    [HORARIOS[0]]: () => PROGRAMAS[0],
    [HORARIOS[1]]: (dia) => (dia % 2 === 0 ? PROGRAMAS[1] : PROGRAMAS[2]),
    [HORARIOS[2]]: (dia) => (dia % 3 === 0 ? PROGRAMAS[3] : PROGRAMAS[0]),
  };
  for (let f = desde; f <= hasta; f = sumarDias(f, 1)) {
    const dia = diasEntre(desde, f);
    const lejos = diasEntre(hoy, f);
    for (const h of HORARIOS) {
      const prog = porHorario[h](dia);
      const instructor = prog.nivel === 'Principiante' ? INSTRUCTORES[1].nombre : INSTRUCTORES[0].nombre;
      const llenado = (esFinde(f) ? 0.85 : 0.6) * (lejos > 7 ? 0.45 : lejos > 0 ? 0.8 : 1);
      let ocupados = 0;
      while (ocupados < prog.maxAlumnos && az.r() < llenado) {
        const grupo = Math.min(prog.maxAlumnos - ocupados, az.pesado([[1, 5], [2, 3], [3, 1]] as const));
        const p = persona(az);
        reservas.push({
          codigo: `QS-CLS-${n++}`,
          tipo: 'clase',
          creadaEn: creada(az, f, hoy),
          estado: estadoSegunFecha(az, f, f, hoy),
          referencia: prog.slug,
          referenciaNombre: prog.nombre,
          horario: h,
          participantes: grupo,
          nivel: prog.nivel === 'Todos' ? az.uno(['Principiante', 'Intermedio', 'Avanzado']) : prog.nivel,
          necesitaEquipo: az.r() < 0.8,
          fechaInicio: f,
          fechaFin: f,
          total: prog.precioBrl * grupo,
          notas: '',
          origen: 'simulada',
          instructor,
          ...p,
        });
        ocupados += grupo;
      }
    }
  }

  // Visitas a la web por día (más los fines de semana) y de qué país vienen
  const visitas: VisitasDia[] = [];
  for (let f = desde; f <= hoy; f = sumarDias(f, 1)) {
    const total = Math.round((150 + (esFinde(f) ? 70 : 0) + diasEntre(desde, f) * 0.9) * (0.85 + az.r() * 0.3));
    const porPais: Record<string, number> = {};
    let resto = total;
    PAISES.forEach(([pais, peso], i) => {
      const k = i === PAISES.length - 1 ? resto : Math.round(total * (peso / 100) * (0.85 + az.r() * 0.3));
      porPais[pais] = Math.max(0, Math.min(resto, k));
      resto -= porPais[pais];
    });
    visitas.push({ fecha: f, total, movil: Math.round(total * (0.68 + az.r() * 0.08)), porPais });
  }
  return { reservas, visitas };
}

// ---------- Cambios de estado hechos en el panel (para las simuladas) ----------
const CLAVE_ESTADOS = 'quila-admin-estados-v1';
function leerEstados(): Record<string, Estado> {
  try {
    return JSON.parse(window.localStorage.getItem(CLAVE_ESTADOS) || '{}');
  } catch {
    return {};
  }
}
export function cambiarEstadoPanel(codigo: string, estado: Estado) {
  const m = leerEstados();
  m[codigo] = estado;
  try {
    window.localStorage.setItem(CLAVE_ESTADOS, JSON.stringify(m));
  } catch {
    // sin almacenamiento: dura hasta recargar
  }
}

let cache: { hoy: string; base: ReturnType<typeof generar> } | null = null;

/** Todo lo que usa el panel: reservas simuladas + reales, visitas y las unidades físicas. */
export function datosPanel() {
  const hoy = hoyISO();
  if (!cache || cache.hoy !== hoy) cache = { hoy, base: generar(hoy) };
  const estados = leerEstados();
  const web: ReservaPanel[] = todasLasReservas().map((r) => ({ ...r, origen: 'web', pais: '—' }));
  const reservas = [...web, ...cache.base.reservas]
    .map((r) => (estados[r.codigo] && r.origen === 'simulada' ? { ...r, estado: estados[r.codigo] } : r))
    .sort((a, b) => b.creadaEn.localeCompare(a.creadaEn));
  return { hoy, reservas, visitas: cache.base.visitas, unidades: unidadesPanel() };
}
