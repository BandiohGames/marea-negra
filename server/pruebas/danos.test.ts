// Tablas que vuelven con daños: se anota, y las que hay que reparar quedan bloqueadas.
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';
import { randomUUID } from 'node:crypto';
import { arriendo, levantar, pedido, persona } from './ayuda.ts';
import { TABLAS } from '../../src/data.ts';
import { unidadesPanel } from '../../src/lib/simulacion.ts';
import { mantener } from '../demo.ts';

const AHORA = new Date('2026-12-10T15:00:00Z');
const T = { slug: 'fish-5-10', unidad: 'u1' };
const CLAVE = `${T.slug}:${T.unidad}`;
const CODIGO = unidadesPanel().find((u) => u.clave === CLAVE)!.codigo;
let s: Awaited<ReturnType<typeof levantar>>;
let web: ReturnType<typeof s.cliente>, trabajador: ReturnType<typeof s.cliente>, dueno: ReturnType<typeof s.cliente>;
beforeAll(async () => {
  s = await levantar({ ahora: () => AHORA });
  [web, trabajador, dueno] = [s.cliente(), s.cliente(), s.cliente()];
  await trabajador('POST', '/api/sesion', { rol: 'trabajador', pin: '1234' });
  await dueno('POST', '/api/sesion', { rol: 'dueno', correo: 'dueno@quilasurf.demo', clave: 'olas2026' });
});
afterAll(() => s.cerrar());
// Cada prueba parte con la tabla en el local, sana y sin reservas
beforeEach(async () => {
  await s.db.query('DELETE FROM reservas WHERE unidad_id = (SELECT id FROM unidades WHERE codigo = $1)', [CODIGO]);
  await s.db.query(`UPDATE unidades SET estado = 'bien'`);
});

const reservar = (cambios = {}) => web('POST', '/api/reservas', pedido(arriendo({ ...T, ...cambios })));
const arrendar = () => trabajador('POST', '/api/mostrador/arriendos', { solicitud: randomUUID(), ...persona, pago: 'pix', pedido: { ...T, modo: 'medio', dias: 1, traje: false, botines: false } });
const pasar = (codigo: string, estado: string, dano?: string) => trabajador('PATCH', `/api/reservas/${codigo}`, { estado, dano });
const danos = async () => (await trabajador('GET', '/api/mostrador')).datos.danos;
const volver = async (dano?: string) => {
  const r = await arrendar();
  expect(r.estado).toBe(201);
  expect((await pasar(r.datos.codigo, 'COMPLETADA', dano)).estado).toBe(200);
  return r.datos.codigo as string;
};

it('una tabla por reparar no se arrienda en el local ni en la web, hoy ni más adelante', async () => {
  await volver('reparar');
  expect(await danos()).toEqual({ [CLAVE]: 'reparar' });
  expect((await dueno('GET', '/api/panel')).datos.danos).toEqual({ [CLAVE]: 'reparar' });
  expect((await arrendar()).estado).toBe(409);
  for (const inicio of ['2026-12-10', '2027-06-01', '2027-12-10']) {
    expect((await reservar({ inicio })).datos.error).toBe('Esa tabla no está disponible por ahora. Elige otro diseño.');
  }
  const { ocupadas } = (await web('GET', '/api/disponibilidad')).datos;
  const suya = ocupadas.find((o: { slug: string; unidad: string }) => `${o.slug}:${o.unidad}` === CLAVE);
  expect(Object.keys(suya).sort()).toEqual(['fin', 'inicio', 'slug', 'unidad']); // al público no se le dice por qué
  expect(suya.inicio <= '2026-12-10' && suya.fin >= '2027-12-16').toBe(true);
});

it('si el cliente no elige diseño, recibe otra de las que están bien', async () => {
  await volver('reparar');
  const otras = TABLAS.find((t) => t.slug === T.slug)!.stock - 1;
  const dadas = new Set<string>();
  for (let i = 0; i < otras; i++) dadas.add((await reservar({ unidad: undefined, inicio: '2027-03-10' })).datos[0].unidad);
  expect(dadas.has(T.unidad)).toBe(false);
  expect(dadas.size).toBe(otras);
  expect((await reservar({ unidad: undefined, inicio: '2027-03-10' })).estado).toBe(409);
});

it('una reserva anterior se conserva, pero no se entrega hasta repararla', async () => {
  const { codigo } = (await reservar()).datos[0];
  await volver('reparar');
  expect((await pasar(codigo, 'ACTIVA')).datos.error).toBe('No se puede: esa tabla está en reparación.');
  expect((await dueno('PATCH', `/api/reservas/${codigo}`, { estado: 'ACTIVA' })).estado).toBe(409); // el dueño tampoco
  expect((await dueno('PATCH', `/api/reservas/${codigo}`, { estado: 'CONFIRMADA' })).estado).toBe(200);
  expect((await trabajador('POST', `/api/tablas/${CODIGO}/reparada`)).estado).toBe(204);
  expect(await danos()).toEqual({});
  expect((await pasar(codigo, 'ACTIVA')).estado).toBe(200);
});

it('un golpe leve se anota sin bloquear, y volver sin daños nuevos no lo borra', async () => {
  await volver('leve');
  expect(await danos()).toEqual({ [CLAVE]: 'leve' });
  await volver();
  expect(await danos()).toEqual({ [CLAVE]: 'leve' });
  await volver('reparar');
  expect(await danos()).toEqual({ [CLAVE]: 'reparar' });
});

it('si la devolución no vale, el daño tampoco se anota', async () => {
  const codigo = await volver();
  expect((await pasar(codigo, 'COMPLETADA', 'reparar')).estado).toBe(409); // ya se había recibido
  const { codigo: otra } = (await reservar()).datos[0];
  expect((await pasar(otra, 'ACTIVA', 'reparar')).estado).toBe(400); // solo al recibir
  expect((await pasar(otra, 'COMPLETADA', 'cualquiera')).estado).toBe(400);
  expect(await danos()).toEqual({});
});

it('recibirla rota y entregarla o arrendarla en el mismo instante: nunca sale rota', async () => {
  for (let i = 0; i < 12; i++) {
    await s.db.query('DELETE FROM reservas WHERE unidad_id = (SELECT id FROM unidades WHERE codigo = $1)', [CODIGO]);
    await s.db.query(`UPDATE unidades SET estado = 'bien'`);
    const { codigo: siguiente } = (await reservar()).datos[0];
    const { codigo } = (await arrendar()).datos;
    const [recibir, entregar, local] = await Promise.all([pasar(codigo, 'COMPLETADA', 'reparar'), pasar(siguiente, 'ACTIVA'), arrendar()]);
    expect([recibir.estado, entregar.estado, local.estado]).toEqual([200, 409, 409]);
  }
});

it('solo la marca reparada quien tiene sesión, y tiene que existir', async () => {
  await volver('reparar');
  expect((await web('POST', `/api/tablas/${CODIGO}/reparada`)).estado).toBe(401);
  expect(await danos()).toEqual({ [CLAVE]: 'reparar' });
  expect((await dueno('POST', '/api/tablas/ZZ-999-Z/reparada')).estado).toBe(404);
  expect((await dueno('POST', '/api/tablas/hola/reparada')).estado).toBe(400);
  expect((await dueno('POST', `/api/tablas/${CODIGO}/reparada`)).estado).toBe(204);
});

it('los daños de la demo se borran al cambiar el día', async () => {
  await volver('reparar');
  await mantener(s.db, '2026-12-10');
  expect(await danos()).toEqual({ [CLAVE]: 'reparar' });
  await mantener(s.db, '2026-12-11');
  expect(await s.db.query(`SELECT 1 FROM unidades WHERE estado <> 'bien'`)).toEqual([]);
});
