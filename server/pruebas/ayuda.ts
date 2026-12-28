import type { AddressInfo } from 'node:net';
import { randomUUID } from 'node:crypto';
import { inject } from 'vitest';
import { conectar, migrar } from '../db.ts';
import { crearApp, type Opciones } from '../app.ts';
import { prepararAccesos } from '../accesos.ts';
import { sincronizarCatalogo } from '../demo.ts';

/** Base nueva y vacía, con la API escuchando en un puerto libre. */
export async function levantar(opciones: Opciones = {}) {
  const admin = conectar(inject('urlPostgres'));
  const nombre = `p_${randomUUID().replaceAll('-', '')}`;
  await admin.query(`CREATE DATABASE ${nombre}`);
  await admin.cerrar();
  const url = inject('urlPostgres').replace(/\/quila$/, `/${nombre}`);
  const db = conectar(url);
  await migrar(db);
  await prepararAccesos(db);
  await sincronizarCatalogo(db);
  const servidor = crearApp(db, { reservasPorHora: 1000, ...opciones }).listen(0);
  await new Promise((r) => servidor.once('listening', r));
  const base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
  return {
    db, url, base, cliente: () => cliente(base),
    async cerrar() {
      servidor.closeAllConnections();
      await new Promise((r) => servidor.close(r));
      await db.cerrar();
    },
  };
}

/** Un navegador mínimo: recuerda sus cookies. Dos clientes son dos dispositivos distintos. */
export function cliente(base: string) {
  const cookies = new Map<string, string>();
  return async (metodo: string, ruta: string, cuerpo?: unknown) => {
    const r = await fetch(base + ruta, {
      method: metodo,
      headers: { ...(cuerpo !== undefined && { 'Content-Type': 'application/json' }), Cookie: [...cookies].map(([k, v]) => `${k}=${v}`).join('; ') },
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    });
    for (const c of r.headers.getSetCookie()) {
      const [k, v] = c.split(';')[0].split('=');
      if (v) cookies.set(k, v);
      else cookies.delete(k);
    }
    const texto = await r.text();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return { estado: r.status, cabeceras: r.headers, datos: (r.headers.get('content-type')?.includes('json') ? JSON.parse(texto) : texto) as any };
  };
}

export const persona = { nombre: 'Marina Prueba Costa', email: 'marina@ejemplo.com', telefono: '+55 48 91234-5678' };
export const arriendo = (cambios = {}) => ({ tipo: 'arriendo', slug: 'fish-5-10', unidad: 'u1', modo: 'dias', dias: 3, inicio: '2027-02-10', traje: false, botines: false, ...cambios });
export const clase = (cambios = {}) => ({ tipo: 'clase', programa: 'bautismo-en-espuma', fecha: '2027-02-10', horario: '09:30', participantes: 1, nivel: 'Surfeo con regularidad', necesitaEquipo: false, ...cambios });
export const pedido = (...pedidos: object[]) => ({ solicitud: randomUUID(), ...persona, pedidos });
