// Un PostgreSQL real y desechable para todas las pruebas. Cada archivo crea su propia base dentro.
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer, type AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { TestProject } from 'vitest/node';
import { levantarPostgres } from '../local.ts';

declare module 'vitest' {
  export interface ProvidedContext { urlPostgres: string }
}

/** Un puerto libre cualquiera, para que dos corridas a la vez no choquen. */
const puertoLibre = () => new Promise<number>((listo) => {
  const srv = createServer().listen(0, '127.0.0.1', () => {
    const { port } = srv.address() as AddressInfo;
    srv.close(() => listo(port));
  });
});

export default async function preparar(proyecto: TestProject) {
  const carpeta = await mkdtemp(path.join(tmpdir(), 'quila-pruebas-'));
  const { url, parar } = await levantarPostgres(path.join(carpeta, 'pg'), await puertoLibre());
  proyecto.provide('urlPostgres', url);
  return async () => {
    await parar();
    // Windows suelta los archivos un momento después de cerrar el proceso
    await rm(carpeta, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 });
  };
}
