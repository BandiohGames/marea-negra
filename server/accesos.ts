// Ingreso del dueño (correo y clave) y del trabajador (PIN), con sesión guardada en la base.
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import type { Db } from './db.ts';
import { DEMO } from '../src/demo.ts';

export type Rol = 'dueno' | 'trabajador';
export const HORAS_SESION = 8;
const derivar = promisify(scrypt) as (clave: string, sal: Buffer, largo: number) => Promise<Buffer>;

async function crearHash(clave: string) {
  const sal = randomBytes(16);
  return `${sal.toString('hex')}:${(await derivar(clave, sal, 32)).toString('hex')}`;
}
async function coincide(clave: string, guardado: string) {
  const [sal, hash] = guardado.split(':').map((x) => Buffer.from(x, 'hex'));
  return timingSafeEqual(await derivar(clave, sal, 32), hash);
}
const huella = (token: string) => createHash('sha256').update(token).digest('hex');

/** Crea los accesos de la demo si la base está vacía. */
export async function prepararAccesos(db: Db) {
  const hay = new Set((await db.query<{ rol: Rol }>('SELECT rol FROM accesos')).map((r) => r.rol));
  for (const [rol, usuario, clave] of [['dueno', DEMO.correo, DEMO.clave], ['trabajador', '', DEMO.pin]] as const) {
    if (!hay.has(rol)) await db.query('INSERT INTO accesos (rol, usuario, hash) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING', [rol, usuario, await crearHash(clave)]);
  }
}

/** Devuelve el token de la sesión nueva, o null si el acceso no es correcto. */
export async function ingresar(db: Db, rol: Rol, usuario: string, clave: string): Promise<string | null> {
  const [a] = await db.query<{ usuario: string; hash: string }>('SELECT usuario, hash FROM accesos WHERE rol = $1', [rol]);
  // La clave se comprueba siempre, para no delatar por el tiempo de respuesta si el correo existe
  const claveOk = !!a && (await coincide(clave, a.hash));
  if (!claveOk || a.usuario !== usuario) return null;
  const token = randomBytes(32).toString('base64url');
  await db.query(`INSERT INTO sesiones (token_hash, rol, expira) VALUES ($1, $2, now() + make_interval(hours => $3))`, [huella(token), rol, HORAS_SESION]);
  return token;
}
export async function sesionValida(db: Db, rol: Rol, token: string | undefined): Promise<boolean> {
  if (!token) return false;
  return (await db.query('SELECT 1 FROM sesiones WHERE token_hash = $1 AND rol = $2 AND expira > now()', [huella(token), rol])).length > 0;
}
export async function salir(db: Db, token: string) {
  await db.query('DELETE FROM sesiones WHERE token_hash = $1', [huella(token)]);
}
