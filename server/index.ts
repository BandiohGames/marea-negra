// Arranque: conecta, migra, prepara la demo y escucha.
// Con DATABASE_URL usa esa base (Neon). Sin ella, en desarrollo, levanta un PostgreSQL local en .datos.
import path from 'node:path';
import { conectar, migrar } from './db.ts';
import { crearApp } from './app.ts';
import { prepararAccesos } from './accesos.ts';
import { sincronizarCatalogo } from './demo.ts';

const raiz = path.join(import.meta.dirname, '..');
let url = process.env.DATABASE_URL;
let parar = async () => {};
if (!url) {
  if (process.env.NODE_ENV === 'production') throw new Error('Falta DATABASE_URL');
  const { levantarPostgres } = await import('./local.ts');
  const local = await levantarPostgres(path.join(raiz, '.datos', 'desarrollo'), 5439);
  url = local.url;
  parar = local.parar;
}

// Las migraciones van por la conexión directa: el pool de Neon no guarda estado de sesión
const directa = conectar(process.env.DATABASE_URL_UNPOOLED || url);
const nuevas = await migrar(directa);
if (nuevas.length) console.log('Migraciones aplicadas:', nuevas.join(', '));
await prepararAccesos(directa);
await sincronizarCatalogo(directa);
await directa.cerrar();

const db = conectar(url);
const puerto = Number(process.env.PORT ?? 3021);
const servidor = crearApp(db, { web: path.join(raiz, 'dist') }).listen(puerto, () => console.log(`Quila en http://localhost:${puerto}`));

async function apagar() {
  servidor.close();
  await db.cerrar();
  await parar();
  process.exit(0);
}
process.on('SIGINT', apagar);
process.on('SIGTERM', apagar);
