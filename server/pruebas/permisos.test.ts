// Quién puede hacer qué, sesiones, límites y cabeceras.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { randomUUID } from 'node:crypto';
import { arriendo, levantar, pedido, persona } from './ayuda.ts';

const AHORA = new Date('2026-12-10T15:00:00Z');
const DUENO = { rol: 'dueno', correo: 'dueno@quilasurf.demo', clave: 'olas2026' };
const PIN = { rol: 'trabajador', pin: '1234' };
let s: Awaited<ReturnType<typeof levantar>>;
beforeAll(async () => { s = await levantar({ ahora: () => AHORA }); });
afterAll(() => s.cerrar());
async function como(acceso: object) {
  const c = s.cliente();
  expect((await c('POST', '/api/sesion', acceso)).estado).toBe(200);
  return c;
}
const local = (pedidoLocal: object) => ({ solicitud: randomUUID(), ...persona, pago: 'pix', pedido: pedidoLocal });

describe('sin sesión', () => {
  it.each([['GET', '/api/panel'], ['GET', '/api/mostrador'], ['POST', '/api/mostrador/arriendos'], ['PATCH', '/api/reservas/QS-ARR-1000']])('%s %s → 401', async (metodo, ruta) => {
    expect((await s.cliente()(metodo, ruta, metodo === 'GET' ? undefined : { estado: 'CANCELADA' })).estado).toBe(401);
  });
  it('una cookie inventada no sirve', async () => {
    expect((await fetch(`${s.base}/api/panel`, { headers: { Cookie: 'quila_dueno=1' } })).status).toBe(401);
  });
  it('la disponibilidad pública no trae datos de personas', async () => {
    const { datos } = await s.cliente()('GET', '/api/disponibilidad');
    expect(datos.ocupadas.length).toBeGreaterThan(0);
    expect(Object.keys(datos.ocupadas[0]).sort()).toEqual(['fin', 'inicio', 'slug', 'unidad']);
    expect(Object.keys(datos.bloques[0]).sort()).toEqual(['fecha', 'horario', 'ocupados', 'programa']);
  });
});

describe('trabajador', () => {
  it('ve arriendos sin montos ni correos, y no entra al panel', async () => {
    const t = await como(PIN);
    const { datos } = await t('GET', '/api/mostrador');
    expect(datos.reservas.length).toBeGreaterThan(0);
    expect(datos.reservas.every((r: { tipo: string; total: number; email: string }) => r.tipo === 'arriendo' && r.total === 0 && r.email === '')).toBe(true);
    expect((await t('GET', '/api/panel')).estado).toBe(401);
  });
  it('entrega y recibe, pero no confirma ni cancela', async () => {
    const t = await como(PIN);
    const { reservas } = (await t('GET', '/api/mostrador')).datos;
    const fuera = new Set(reservas.filter((r: { estado: string }) => r.estado === 'ACTIVA').map((r: { referencia: string; unidad: string }) => `${r.referencia}:${r.unidad}`));
    const [enCasa] = (await s.db.query<{ slug: string; unidad: string }>('SELECT slug, unidad FROM unidades ORDER BY id')).filter((u) => !fuera.has(`${u.slug}:${u.unidad}`));
    const [r] = (await t('POST', '/api/reservas', pedido(arriendo(enCasa)))).datos;
    const pasar = async (estado: string) => (await t('PATCH', `/api/reservas/${r.codigo}`, { estado })).estado;
    expect(await pasar('CANCELADA')).toBe(403);
    expect(await pasar('CONFIRMADA')).toBe(403);
    expect(await pasar('COMPLETADA')).toBe(409); // todavía no se entrega
    expect(await pasar('ACTIVA')).toBe(200);
    expect(await pasar('COMPLETADA')).toBe(200);
  });
  it('no entrega una tabla que todavía no vuelve', async () => {
    const t = await como(PIN);
    const fuera = (await t('GET', '/api/mostrador')).datos.reservas.find((r: { estado: string }) => r.estado === 'ACTIVA');
    const [r] = (await t('POST', '/api/reservas', pedido(arriendo({ slug: fuera.referencia, unidad: fuera.unidad, inicio: '2027-04-10' })))).datos;
    expect((await t('PATCH', `/api/reservas/${r.codigo}`, { estado: 'ACTIVA' })).estado).toBe(409);
  });
  it('una tabla atrasada figura ocupada hoy para los clientes', async () => {
    const [u] = await s.db.query<{ id: number; slug: string; unidad: string }>(
      `SELECT id, slug, unidad FROM unidades WHERE id NOT IN (SELECT unidad_id FROM reservas WHERE unidad_id IS NOT NULL AND estado IN ('PENDIENTE', 'CONFIRMADA', 'ACTIVA') AND fecha_fin >= '2026-12-01' AND fecha_inicio <= '2026-12-10') LIMIT 1`);
    await s.db.query(`INSERT INTO reservas (codigo, tipo, estado, origen, fecha_inicio, fecha_fin, nombre, total, unidad_id, modo, dias) VALUES ('QS-ARR-TARDE', 'arriendo', 'ACTIVA', 'mostrador', '2026-12-08', '2026-12-08', 'X', 0, $1, 'medio', 1)`, [u.id]);
    const { ocupadas } = (await s.cliente()('GET', '/api/disponibilidad')).datos;
    expect(ocupadas).toContainEqual({ slug: u.slug, unidad: u.unidad, inicio: '2026-12-08', fin: '2026-12-10' });
    await s.db.query(`DELETE FROM reservas WHERE codigo = 'QS-ARR-TARDE'`);
  });
  it('arrienda en el local una tabla libre y no la entrega dos veces', async () => {
    const t = await como(PIN);
    const { ocupadas } = (await t('GET', '/api/disponibilidad')).datos;
    const [u] = await s.db.query<{ slug: string; unidad: string }>(
      `SELECT slug, unidad FROM unidades WHERE NOT (slug || ':' || unidad = ANY($1)) LIMIT 1`,
      [ocupadas.filter((o: { inicio: string }) => o.inicio <= '2026-12-10').map((o: { slug: string; unidad: string }) => `${o.slug}:${o.unidad}`)]);
    const p = { slug: u.slug, unidad: u.unidad, modo: 'medio', dias: 1, traje: false, botines: false };
    const uno = await t('POST', '/api/mostrador/arriendos', local(p));
    expect(uno.datos).toMatchObject({ estado: 'ACTIVA', origen: 'mostrador', fechaInicio: '2026-12-10' });
    expect(uno.datos.total).toBeGreaterThan(0);
    expect((await t('POST', '/api/mostrador/arriendos', local(p))).estado).toBe(409);
    expect((await t('PATCH', `/api/reservas/${uno.datos.codigo}`, { estado: 'COMPLETADA' })).estado).toBe(200);
    expect((await t('POST', '/api/mostrador/arriendos', local(p))).estado).toBe(201); // devuelta: se puede volver a arrendar
  });
});

describe('dueño', () => {
  it('ve en su panel lo que un cliente reservó desde otro dispositivo, y puede cancelarlo', async () => {
    const [r] = (await s.cliente()('POST', '/api/reservas', pedido(arriendo({ inicio: '2027-03-10' })))).datos;
    const d = await como(DUENO);
    const { datos } = await d('GET', '/api/panel');
    expect(datos.reservas.find((x: { codigo: string }) => x.codigo === r.codigo)).toMatchObject({ origen: 'web', total: 297 });
    expect(datos.visitas).toHaveLength(61);
    expect((await d('PATCH', `/api/reservas/${r.codigo}`, { estado: 'CANCELADA' })).datos.estado).toBe('CANCELADA');
  });
  it('al salir, la sesión deja de valer aunque alguien conserve la cookie', async () => {
    const r = await fetch(`${s.base}/api/sesion`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(DUENO) });
    const cookie = r.headers.getSetCookie()[0];
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Strict/);
    const Cookie = cookie.split(';')[0];
    expect((await fetch(`${s.base}/api/panel`, { headers: { Cookie } })).status).toBe(200);
    await fetch(`${s.base}/api/sesion/dueno`, { method: 'DELETE', headers: { Cookie } });
    expect((await fetch(`${s.base}/api/panel`, { headers: { Cookie } })).status).toBe(401);
  });
  it('la clave y el PIN no están en texto en la base', async () => {
    const filas = JSON.stringify(await s.db.query('SELECT * FROM accesos'));
    expect(filas).not.toContain('olas2026');
    expect(filas).not.toContain('"1234"');
  });
});

describe('límites y cabeceras', () => {
  it('después de 10 ingresos fallidos responde 429, aunque la clave sea buena', async () => {
    const otro = await levantar({ ahora: () => AHORA });
    const c = otro.cliente();
    for (let i = 0; i < 10; i++) expect((await c('POST', '/api/sesion', { rol: 'trabajador', pin: '0000' })).estado).toBe(401);
    expect((await c('POST', '/api/sesion', PIN)).estado).toBe(429);
    await otro.cerrar();
  });
  it('en Render distingue a cada visitante y no se deja engañar por una dirección inventada', async () => {
    const otro = await levantar({ ahora: () => AHORA });
    const intentar = async (cadena: string) => (await fetch(`${otro.base}/api/sesion`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': cadena }, body: JSON.stringify({ rol: 'trabajador', pin: '0000' }),
    })).status;
    // Las dos formas de llegar, con los servidores intermedios rotando como en Render
    const directo = (ip: string, i = 0) => `${ip}, 104.23.209.${i}, 10.27.193.${i}`;
    const porLaWeb = (ip: string, i = 0) => `${ip}, 162.159.120.${i}, 162.159.120.${i},74.220.48.${i}, 104.22.160.${i}, 10.31.209.${i}`;
    for (let i = 0; i < 10; i++) expect(await intentar(i % 2 ? directo('198.51.100.1', i) : porLaWeb('198.51.100.1', i))).toBe(401);
    expect(await intentar(directo('198.51.100.1'))).toBe(429);
    expect(await intentar(porLaWeb('203.0.113.7,198.51.100.1'))).toBe(429); // inventó una dirección delante
    expect(await intentar(porLaWeb('198.51.100.2'))).toBe(401); // otro visitante sigue pudiendo entrar
    await otro.cerrar();
  });
  it('limita las reservas seguidas de un mismo visitante', async () => {
    const otro = await levantar({ ahora: () => AHORA, reservasPorHora: 2 });
    const c = otro.cliente();
    const enviar = async (inicio: string) => (await c('POST', '/api/reservas', pedido(arriendo({ inicio })))).estado;
    expect([await enviar('2027-03-01'), await enviar('2027-03-10'), await enviar('2027-03-20')]).toEqual([201, 201, 429]);
    await otro.cerrar();
  });
  it('cabeceras de seguridad y sin x-powered-by', async () => {
    const { cabeceras } = await s.cliente()('GET', '/api/salud');
    expect(cabeceras.get('x-powered-by')).toBeNull();
    expect(cabeceras.get('x-content-type-options')).toBe('nosniff');
    expect(cabeceras.get('x-frame-options')).toBe('DENY');
    expect(cabeceras.get('content-security-policy')).toContain("default-src 'self'");
  });
});
