// Reglas de reserva. Precios, fechas y asignación de tablas se deciden aquí; los choques los impide la base.
import { randomInt } from 'node:crypto';
import type { Consulta, Db } from './db.ts';
import { ErrorUso } from './errores.ts';
import type { Rol } from './accesos.ts';
import { HORARIOS, PROGRAMAS, TABLAS } from '../src/data.ts';
import { calcularArriendo } from '../src/lib/precios.ts';
import { fechaFinDe, type Disponibilidad, type Estado } from '../src/lib/reservas.ts';
import { sumarDias, type Dano, type ReservaPanel } from '../src/lib/simulacion.ts';

export interface PedidoArriendo {
  tipo: 'arriendo';
  slug: string;
  unidad?: string;
  modo: 'medio' | 'dias';
  dias: number;
  inicio: string;
  traje: boolean;
  talla?: string;
  botines: boolean;
}
export interface PedidoClase {
  tipo: 'clase';
  programa: string;
  fecha: string;
  horario: string;
  participantes: number;
  nivel: string;
  necesitaEquipo: boolean;
  talla?: string;
}
export interface Contacto { nombre: string; email: string; telefono: string }
export interface Momento { hoy: string; hora: string }

const DIAS_A_FUTURO = 365;
/** Tope de reservas de visitantes vivas a la vez, para que nadie llene la base gratuita. */
const TOPE_VISITANTES = 500;

const VIGENTES = `('PENDIENTE', 'CONFIRMADA', 'ACTIVA')`;

// Sin 0/O ni 1/I/L: el código se dicta y se copia a mano. 31^6 = 887 millones de combinaciones.
const LETRAS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
function codigoNuevo(tipo: 'arriendo' | 'clase') {
  return `QS-${tipo === 'arriendo' ? 'ARR' : 'CLS'}-${Array.from({ length: 6 }, () => LETRAS[randomInt(LETRAS.length)]).join('')}`;
}

// El acceso al panel de la demo es público, así que los datos de contacto de un visitante no se guardan
// completos: quedan tapados desde el primer momento y nadie, ni en la base, puede leerlos.
export function taparContacto(c: Contacto): Contacto {
  const [primero, ...resto] = c.nombre.trim().split(/\s+/);
  const [usuario, dominio] = c.email.trim().toLowerCase().split('@');
  return {
    nombre: resto.length ? `${primero} ${resto[resto.length - 1][0].toUpperCase()}.` : primero,
    email: dominio ? `${usuario[0]}•••@${dominio[0]}•••` : '',
    telefono: `••• ${c.telefono.replace(/\D/g, '').slice(-2)}`,
  };
}

const COLUMNAS = `r.*, u.slug AS u_slug, u.unidad AS u_unidad`;
const DESDE = `FROM reservas r LEFT JOIN unidades u ON u.id = r.unidad_id`;
interface Fila {
  codigo: string; tipo: 'arriendo' | 'clase'; estado: Estado; origen: ReservaPanel['origen']; creada_en: Date;
  fecha_inicio: string; fecha_fin: string; nombre: string; email: string; telefono: string; pais: string; notas: string; total: number;
  u_slug: string | null; u_unidad: string | null; modo: 'medio' | 'dias' | null; dias: number | null; traje: boolean | null; botines: boolean | null;
  programa: string | null; horario: string | null; participantes: number | null; nivel: string | null; necesita_equipo: boolean | null; instructor: string | null; talla: string | null;
}
function aReserva(f: Fila): ReservaPanel {
  const tabla = TABLAS.find((t) => t.slug === f.u_slug);
  const referencia = f.u_slug ?? f.programa ?? '';
  return {
    codigo: f.codigo, tipo: f.tipo, estado: f.estado, origen: f.origen, creadaEn: f.creada_en.toISOString(),
    referencia,
    referenciaNombre: tabla?.nombre ?? PROGRAMAS.find((p) => p.slug === f.programa)?.nombre ?? referencia,
    nombre: f.nombre, email: f.email, telefono: f.telefono, pais: f.pais, notas: f.notas, total: f.total,
    fechaInicio: f.fecha_inicio, fechaFin: f.fecha_fin,
    unidad: f.u_unidad ?? undefined,
    unidadNombre: tabla?.unidades.find((u) => u.id === f.u_unidad)?.nombre,
    modo: f.modo ?? undefined, dias: f.dias ?? undefined, traje: f.traje ?? undefined, botines: f.botines ?? undefined, tallaTraje: f.talla ?? undefined,
    horario: f.horario ?? undefined, participantes: f.participantes ?? undefined, nivel: f.nivel ?? undefined, necesitaEquipo: f.necesita_equipo ?? undefined,
    instructor: f.instructor ?? undefined,
  };
}

export async function porCodigos(q: Consulta, codigos: string[]): Promise<ReservaPanel[]> {
  return (await q<Fila>(`SELECT ${COLUMNAS} ${DESDE} WHERE r.codigo = ANY($1) ORDER BY r.fecha_inicio, r.codigo`, [codigos])).map(aReserva);
}

/** Todo lo del panel del dueño. */
export async function todas(db: Db): Promise<ReservaPanel[]> {
  return (await db.query<Fila>(`SELECT ${COLUMNAS} ${DESDE} ORDER BY r.creada_en DESC, r.codigo`)).map(aReserva);
}
/** Lo que necesita el mostrador: arriendos vigentes, sin correo ni montos. */
export async function paraMostrador(db: Db): Promise<ReservaPanel[]> {
  const filas = await db.query<Fila>(`SELECT ${COLUMNAS} ${DESDE} WHERE r.tipo = 'arriendo' AND r.estado IN ${VIGENTES} ORDER BY r.fecha_inicio, r.codigo`);
  return filas.map((f) => ({ ...aReserva(f), email: '', total: 0 }));
}

/** Fechas ocupadas y cupos tomados desde hoy, sin datos de personas. Una tabla atrasada cuenta como ocupada hoy, y una por reparar, siempre. */
export async function disponibilidad(db: Db, hoy: string): Promise<Disponibilidad> {
  const [ocupadas, bloques] = await Promise.all([
    db.query<Disponibilidad['ocupadas'][number]>(
      `SELECT u.slug, u.unidad, r.fecha_inicio AS inicio, greatest(r.fecha_fin, $1::date) AS fin ${DESDE}
       WHERE r.tipo = 'arriendo' AND r.estado IN ${VIGENTES} AND (r.fecha_fin >= $1::date OR r.estado = 'ACTIVA')
       UNION ALL SELECT slug, unidad, $1::date, $2::date FROM unidades WHERE estado = 'reparar' ORDER BY 1, 2, 3`, [hoy, sumarDias(hoy, DIAS_A_FUTURO + 7)]),
    db.query<Disponibilidad['bloques'][number]>(
      `SELECT programa, fecha, horario, ocupados FROM bloques_clase WHERE fecha >= $1 AND ocupados > 0 ORDER BY fecha, horario, programa`, [hoy]),
  ]);
  return { hoy, ocupadas, bloques };
}

/** Tablas que volvieron con daños, por "modelo:unidad". Las que están bien no aparecen. */
export async function danos(db: Db): Promise<Record<string, Dano>> {
  const filas = await db.query<{ clave: string; estado: Dano }>(`SELECT slug || ':' || unidad AS clave, estado FROM unidades WHERE estado <> 'bien' ORDER BY codigo`);
  return Object.fromEntries(filas.map((f) => [f.clave, f.estado]));
}

export async function marcarReparada(db: Db, codigo: string) {
  const hechas = await db.query(`UPDATE unidades SET estado = 'bien' WHERE codigo = $1 RETURNING id`, [codigo]);
  if (!hechas.length) throw new ErrorUso(404, 'No encontramos esa tabla.');
}

function revisarFecha(fecha: string, hoy: string) {
  if (fecha < hoy) throw new ErrorUso(400, 'La fecha debe ser hoy o más adelante.');
  if (fecha > sumarDias(hoy, DIAS_A_FUTURO)) throw new ErrorUso(400, 'Puedes reservar hasta con un año de anticipación.');
}

interface Extra { origen: 'web' | 'mostrador'; estado: Estado; solicitud: string; notas: string; pago?: string }

/** Inserta un arriendo en la unidad pedida o en la primera libre. La base rechaza cualquier cruce de fechas. */
async function insertarArriendo(q: Consulta, c: Contacto, p: PedidoArriendo, x: Extra): Promise<string> {
  const tabla = TABLAS.find((t) => t.slug === p.slug);
  if (!tabla) throw new ErrorUso(400, 'Elige una tabla.');
  if (p.unidad && !tabla.unidades.some((u) => u.id === p.unidad)) throw new ErrorUso(400, 'Elige una tabla.');
  if (p.traje && !p.talla) throw new ErrorUso(400, 'Elige la talla de la lycra.');
  const d = calcularArriendo(tabla, p);
  const fin = p.modo === 'medio' ? p.inicio : fechaFinDe(p.inicio, d.dias);
  const candidatas = p.unidad ? [p.unidad] : tabla.unidades.map((u) => u.id);
  for (const unidad of candidatas) {
    // DO NOTHING: si la tabla está tomada no falla, simplemente no inserta. Si otra solicitud la está
    // reservando en este mismo instante, espera a que termine y recién ahí decide. FOR SHARE hace lo mismo
    // con el estado: si la están recibiendo con daños, espera a saber si queda en reparación.
    const [f] = await q<{ codigo: string }>(
      `INSERT INTO reservas (codigo, tipo, estado, origen, solicitud, fecha_inicio, fecha_fin, nombre, email, telefono, notas, total, unidad_id, modo, dias, traje, talla, botines, pago)
       SELECT $1, 'arriendo', $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, u.id, $12, $13, $14, $15, $16, $17 FROM unidades u WHERE u.slug = $18 AND u.unidad = $19 AND u.estado <> 'reparar' FOR SHARE
       ON CONFLICT DO NOTHING RETURNING codigo`,
      [codigoNuevo('arriendo'), x.estado, x.origen, x.solicitud, p.inicio, fin, c.nombre, c.email, c.telefono, x.notas, d.total,
        p.modo, d.dias, p.traje, p.traje ? p.talla : null, p.botines, x.pago ?? null, p.slug, unidad],
    );
    if (f) return f.codigo;
  }
  if (p.unidad && (await q(`SELECT 1 FROM unidades WHERE slug = $1 AND unidad = $2 AND estado = 'reparar'`, [p.slug, p.unidad])).length) {
    throw new ErrorUso(409, 'Esa tabla no está disponible por ahora. Elige otro diseño.');
  }
  throw new ErrorUso(409, p.unidad
    ? 'Esa unidad ya está reservada para esas fechas. Elige otro diseño o cambia las fechas.'
    : 'No quedan unidades de esta tabla para esas fechas. Prueba con otro rango de días.');
}

async function insertarClase(q: Consulta, c: Contacto, p: PedidoClase, x: Extra, ahora: Momento): Promise<string> {
  const prog = PROGRAMAS.find((g) => g.slug === p.programa);
  if (!prog) throw new ErrorUso(400, 'Elige un programa.');
  if (!HORARIOS.includes(p.horario)) throw new ErrorUso(400, 'Elige un bloque horario.');
  if (p.fecha === ahora.hoy && p.horario <= ahora.hora) throw new ErrorUso(400, 'Ese bloque de hoy ya empezó. Elige otro horario o fecha.');
  if (p.necesitaEquipo && !p.talla) throw new ErrorUso(400, 'Elige la talla de la lycra.');
  try {
    const [f] = await q<{ codigo: string }>(
      `INSERT INTO reservas (codigo, tipo, estado, origen, solicitud, fecha_inicio, fecha_fin, nombre, email, telefono, notas, total, programa, horario, participantes, nivel, necesita_equipo, talla)
       VALUES ($1, 'clase', $2, $3, $4, $5, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) RETURNING codigo`,
      [codigoNuevo('clase'), x.estado, x.origen, x.solicitud, p.fecha, c.nombre, c.email, c.telefono, x.notas, prog.precioBrl * p.participantes,
        p.programa, p.horario, p.participantes, p.nivel, p.necesitaEquipo, p.necesitaEquipo ? p.talla : null],
    );
    return f.codigo;
  } catch (e) {
    if ((e as { constraint?: string }).constraint === 'sin_sobrecupo') throw new ErrorUso(409, 'Ese bloque ya no tiene cupo para {n} persona(s). Elige otro horario o fecha.');
    throw e;
  }
}

/** Reserva desde la web: una clase, una tabla o un carrito entero. O entra todo, o no entra nada. */
export async function reservar(db: Db, solicitud: string, contacto: Contacto, notas: string, pedidos: (PedidoArriendo | PedidoClase)[], ahora: Momento) {
  const c = taparContacto(contacto);
  const x: Extra = { origen: 'web', estado: 'PENDIENTE', solicitud, notas };
  for (const p of pedidos) revisarFecha(p.tipo === 'arriendo' ? p.inicio : p.fecha, ahora.hoy);
  return db.transaccion(async (q) => {
    // Doble clic o reintento: la misma solicitud devuelve las reservas que ya creó
    await q('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [solicitud]);
    const previas = await q<{ codigo: string }>('SELECT codigo FROM reservas WHERE solicitud = $1', [solicitud]);
    if (previas.length) return porCodigos(q, previas.map((r) => r.codigo));
    const [{ n }] = await q<{ n: number }>(`SELECT count(*)::int AS n FROM reservas WHERE origen <> 'simulada'`);
    if (n + pedidos.length > TOPE_VISITANTES) throw new ErrorUso(503, 'La demostración está llena por hoy. Prueba mañana.');
    const codigos: string[] = [];
    for (const p of pedidos) codigos.push(p.tipo === 'arriendo' ? await insertarArriendo(q, c, p, x) : await insertarClase(q, c, p, x, ahora));
    return porCodigos(q, codigos);
  });
}

/** Arriendo hecho en el local: parte hoy y la tabla sale de inmediato. */
export async function arrendarEnLocal(db: Db, solicitud: string, contacto: Contacto, pago: string, p: PedidoArriendo) {
  return db.transaccion(async (q) => {
    await q('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [solicitud]);
    const previas = await q<{ codigo: string }>('SELECT codigo FROM reservas WHERE solicitud = $1', [solicitud]);
    const codigo = previas[0]?.codigo ?? (await insertarArriendo(q, taparContacto(contacto), p, { origen: 'mostrador', estado: 'ACTIVA', solicitud, notas: '', pago }));
    return (await porCodigos(q, [codigo]))[0];
  });
}

// El trabajador solo entrega y recibe tablas; confirmar, cancelar o corregir es del dueño.
const PASOS_TRABAJADOR: Partial<Record<Estado, Estado[]>> = { ACTIVA: ['PENDIENTE', 'CONFIRMADA'], COMPLETADA: ['ACTIVA'] };

/** Cambia el estado de una reserva. Al recibir una tabla se anota además cómo volvió: o quedan las dos cosas, o ninguna. */
export async function cambiarEstado(db: Db, rol: Rol, codigo: string, estado: Estado, dano?: Dano): Promise<ReservaPanel> {
  const desde = rol === 'dueno' ? null : PASOS_TRABAJADOR[estado];
  if (desde === undefined) throw new ErrorUso(403, 'Ese cambio solo lo puede hacer el dueño.');
  try {
    return await db.transaccion(async (q) => {
      // Se aparta la tabla antes de mirar su estado: así no se entrega justo cuando otro la recibe rota
      const [tabla] = await q<{ id: number; estado: string }>(
        `SELECT id, estado FROM unidades WHERE id = (SELECT unidad_id FROM reservas WHERE codigo = $1) FOR NO KEY UPDATE`, [codigo]);
      if (estado === 'ACTIVA' && tabla?.estado === 'reparar') throw new ErrorUso(409, 'No se puede: esa tabla está en reparación.');
      const hechas = await q(
        `UPDATE reservas SET estado = $2 WHERE codigo = $1 AND ($3::text[] IS NULL OR (tipo = 'arriendo' AND estado = ANY($3))) RETURNING codigo`,
        [codigo, estado, desde],
      );
      const [r] = await porCodigos(q, [codigo]);
      if (!r) throw new ErrorUso(404, 'No encontramos esa reserva');
      if (!hechas.length) throw new ErrorUso(409, 'Esa reserva cambió mientras tanto. Revisa la lista actualizada.');
      // Un golpe leve no levanta un bloqueo anterior
      if (dano && tabla) await q(`UPDATE unidades SET estado = $2 WHERE id = $1 AND estado <> 'reparar'`, [tabla.id, dano]);
      return r;
    });
  } catch (e) {
    const regla = (e as { constraint?: string }).constraint;
    if (regla === 'sin_doble_arriendo') throw new ErrorUso(409, 'No se puede: esa tabla ya tiene otro arriendo en esas fechas.');
    if (regla === 'una_entrega_por_tabla') throw new ErrorUso(409, 'No se puede: esa tabla todavía no vuelve del arriendo anterior.');
    if (regla === 'sin_sobrecupo') throw new ErrorUso(409, 'No se puede: ese bloque de clase ya está lleno.');
    throw e;
  }
}
