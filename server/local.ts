// PostgreSQL de verdad para desarrollo y pruebas, sin instalar nada en Windows: los datos quedan en .datos.
// Solo se usa en local; en producción la base es la de DATABASE_URL.
import { existsSync } from 'node:fs';
import EmbeddedPostgres from 'embedded-postgres';
import pg from 'pg';

export async function levantarPostgres(carpeta: string, puerto: number) {
  const url = `postgres://quila:solo-local@127.0.0.1:${puerto}/quila`;
  // Si la vez anterior se cerró de golpe, PostgreSQL pudo quedar encendido: se usa ese mismo
  const previo = new pg.Client({ connectionString: url, connectionTimeoutMillis: 1500 });
  const encendido = await previo.connect().then(() => true, () => false);
  await previo.end().catch(() => undefined);
  if (encendido) return { url, parar: async () => {} };

  const base = new EmbeddedPostgres({
    databaseDir: carpeta, port: puerto, user: 'quila', password: 'solo-local', persistent: true,
    initdbFlags: ['--encoding=UTF8', '--locale=C'], postgresFlags: ['-c', 'listen_addresses=127.0.0.1'],
    onLog: () => undefined, onError: (e) => e && console.error(e),
  });
  if (!existsSync(`${carpeta}/PG_VERSION`)) await base.initialise();
  await base.start();
  const admin = base.getPgClient();
  await admin.connect();
  const { rows } = await admin.query(`SELECT 1 FROM pg_database WHERE datname = 'quila'`);
  if (!rows.length) await admin.query('CREATE DATABASE quila');
  await admin.end();
  return { url, parar: () => base.stop() };
}
