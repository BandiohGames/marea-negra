// Mantiene la demo limpia: rehace los datos simulados cada día y borra lo que dejan los visitantes.
import type { Db } from './db.ts';
import { PROGRAMAS } from '../src/data.ts';
import { generar, unidadesPanel } from '../src/lib/simulacion.ts';

export const HORAS_VISITANTE = 24;

/** Copia a la base las tablas físicas y los programas del catálogo (src/data.ts). */
export async function sincronizarCatalogo(db: Db) {
  await db.transaccion(async (q) => {
    for (const u of unidadesPanel()) {
      await q('INSERT INTO unidades (slug, unidad, codigo) VALUES ($1, $2, $3) ON CONFLICT (slug, unidad) DO UPDATE SET codigo = EXCLUDED.codigo', [u.tabla.slug, u.unidadId, u.codigo]);
    }
    for (const p of PROGRAMAS) {
      await q('INSERT INTO programas (slug, cupo) VALUES ($1, $2) ON CONFLICT (slug) DO UPDATE SET cupo = EXCLUDED.cupo', [p.slug, p.maxAlumnos]);
    }
  });
}

export async function mantener(db: Db, hoy: string) {
  await db.query('DELETE FROM sesiones WHERE expira < now()');
  await db.query(`DELETE FROM reservas WHERE origen <> 'simulada' AND creada_en < now() - make_interval(hours => $1)`, [HORAS_VISITANTE]);

  await db.transaccion(async (q) => {
    await q('SELECT pg_advisory_xact_lock(7002)');
    const [dia] = await q<{ valor: string }>(`SELECT valor FROM ajustes WHERE clave = 'dia_simulado'`);
    if (dia?.valor === hoy) return;

    // Mientras se rehacen, que nadie reserve: lo simulado se acomoda a lo que ya reservaron los visitantes
    await q('LOCK TABLE reservas IN SHARE ROW EXCLUSIVE MODE');
    await q(`DELETE FROM reservas WHERE origen = 'simulada'`);
    await q('DELETE FROM bloques_clase WHERE ocupados = 0');
    // Los daños que anotaron los visitantes duran lo que dura el día simulado
    await q(`UPDATE unidades SET estado = 'bien' WHERE estado <> 'bien'`);
    const tomados = new Map(
      (await q<{ k: string; n: number }>(`SELECT programa || '|' || fecha || '|' || horario AS k, ocupados AS n FROM bloques_clase`)).map((b) => [b.k, b.n]),
    );
    const cupo = new Map(PROGRAMAS.map((p) => [p.slug, p.maxAlumnos]));
    const filas = generar(hoy).reservas.filter((r) => {
      if (r.tipo !== 'clase' || r.estado === 'CANCELADA') return true;
      const k = `${r.referencia}|${r.fechaInicio}|${r.horario}`;
      const n = (tomados.get(k) ?? 0) + (r.participantes ?? 1);
      if (n > (cupo.get(r.referencia) ?? 0)) return false;
      tomados.set(k, n);
      return true;
    });
    // ON CONFLICT DO NOTHING también cubre la regla de fechas: si un visitante ya tiene la tabla, manda la suya
    await q(
      `INSERT INTO reservas (codigo, tipo, estado, origen, creada_en, fecha_inicio, fecha_fin, nombre, email, telefono, pais, total,
                             unidad_id, modo, dias, traje, botines, programa, horario, participantes, nivel, necesita_equipo, instructor, talla)
       SELECT r.codigo, r.tipo, r.estado, 'simulada', r."creadaEn" AT TIME ZONE 'America/Sao_Paulo', r."fechaInicio", r."fechaFin", r.nombre, r.email, r.telefono, r.pais, r.total,
              u.id, r.modo, r.dias, r.traje, r.botines, CASE WHEN r.tipo = 'clase' THEN r.referencia END, r.horario, r.participantes, r.nivel, r."necesitaEquipo", r.instructor, r."tallaTraje"
       FROM jsonb_to_recordset($1::jsonb) AS r(codigo text, tipo text, estado text, "creadaEn" timestamp, "fechaInicio" date, "fechaFin" date, nombre text, email text,
              telefono text, pais text, total int, referencia text, unidad text, modo text, dias int, traje boolean, botines boolean, horario text, participantes int,
              nivel text, "necesitaEquipo" boolean, instructor text, "tallaTraje" text)
       LEFT JOIN unidades u ON r.tipo = 'arriendo' AND u.slug = r.referencia AND u.unidad = r.unidad
       ON CONFLICT DO NOTHING`,
      [JSON.stringify(filas)],
    );
    await q(`INSERT INTO ajustes (clave, valor) VALUES ('dia_simulado', $1) ON CONFLICT (clave) DO UPDATE SET valor = EXCLUDED.valor`, [hoy]);
  });
}
