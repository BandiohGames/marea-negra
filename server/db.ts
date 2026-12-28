// Acceso a PostgreSQL y migraciones.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import pg from 'pg';

pg.types.setTypeParser(1082, (v: string) => v); // date como 'YYYY-MM-DD', sin convertirlo a Date

export type Consulta = <T = Record<string, unknown>>(sql: string, params?: unknown[]) => Promise<T[]>;
export interface Db {
  query: Consulta;
  transaccion<R>(fn: (query: Consulta) => Promise<R>): Promise<R>;
  cerrar(): Promise<void>;
}

// Dos transacciones que se esperan mutuamente (deadlock): PostgreSQL corta una y basta con repetirla.
const REPETIBLES = new Set(['40P01', '40001']);

export function conectar(url: string): Db {
  // Neon entrega sslmode=require; verify-full deja explícito que se verifica el certificado
  const pool = new pg.Pool({ connectionString: url.replace(/sslmode=require/, 'sslmode=verify-full'), max: 10 });
  pool.on('error', (e) => console.error('conexión inactiva perdida:', e.message)); // Neon corta al dormirse
  const con = (c: pg.Pool | pg.PoolClient): Consulta => async <T>(sql: string, params?: unknown[]) => (await c.query(sql, params)).rows as T[];
  return {
    query: con(pool),
    async transaccion(fn) {
      for (let intento = 1; ; intento++) {
        const c = await pool.connect();
        try {
          await c.query('BEGIN');
          const r = await fn(con(c));
          await c.query('COMMIT');
          return r;
        } catch (e) {
          await c.query('ROLLBACK').catch(() => undefined);
          if (intento < 4 && REPETIBLES.has((e as { code?: string }).code ?? '')) continue;
          throw e;
        } finally {
          c.release();
        }
      }
    },
    cerrar: () => pool.end(),
  };
}

/** Aplica en orden las migraciones que falten. */
export async function migrar(db: Db): Promise<string[]> {
  const dir = path.join(import.meta.dirname, 'migraciones');
  const archivos = (await readdir(dir)).filter((f) => f.endsWith('.sql')).sort();
  return db.transaccion(async (q) => {
    await q('SELECT pg_advisory_xact_lock(7001)'); // si arrancan dos copias, una espera a la otra
    await q('CREATE TABLE IF NOT EXISTS migraciones (nombre text PRIMARY KEY, aplicada timestamptz NOT NULL DEFAULT now())');
    const hechas = new Set((await q<{ nombre: string }>('SELECT nombre FROM migraciones')).map((r) => r.nombre));
    const nuevas = archivos.filter((f) => !hechas.has(f));
    for (const f of nuevas) {
      await q(await readFile(path.join(dir, f), 'utf8'));
      await q('INSERT INTO migraciones (nombre) VALUES ($1)', [f]);
    }
    return nuevas;
  });
}
