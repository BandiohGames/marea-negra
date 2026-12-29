// De punta a punta, en Chrome: un cliente reserva desde el celular y la reserva aparece en el panel del
// dueño y en el mostrador, cada uno en su propio dispositivo (sesiones de navegador separadas).
import { afterAll, beforeAll, expect, it } from 'vitest';
import { chromium, type Browser, type Page } from 'playwright-core';
import { levantar } from './ayuda.ts';
import { TABLAS } from '../../src/data.ts';
import type { Disponibilidad } from '../../src/lib/reservas.ts';
import { sumarDias, unidadesPanel } from '../../src/lib/simulacion.ts';

let s: Awaited<ReturnType<typeof levantar>>;
let chrome: Browser;
const errores: string[] = [];

beforeAll(async () => {
  s = await levantar({ web: 'dist' });
  chrome = await chromium.launch({ channel: 'chrome', headless: true });
});
afterAll(async () => {
  await chrome?.close();
  await s?.cerrar();
});

async function dispositivo(ancho: number, alto: number): Promise<Page> {
  const ctx = await chrome.newContext({ baseURL: s.base, viewport: { width: ancho, height: alto }, locale: 'es-CL', reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  p.setDefaultTimeout(12_000); // si algo no aparece, que falle diciendo qué
  p.on('pageerror', (e) => errores.push(e.message));
  // 401 (antes de entrar) y 409 (tabla tomada) son respuestas esperadas; el resto de los errores de consola (incluida la CSP) cuentan
  p.on('console', (m) => { if (m.type() === 'error' && !/401|409|open-meteo/.test(m.text() + m.location().url)) errores.push(`${m.text()} ${m.location().url}`); });
  return p;
}

it('un cliente reserva y lo ven el dueño y el trabajador', async () => {
  // Una tabla libre desde hoy por dos días
  const { hoy, ocupadas } = (await s.cliente()('GET', '/api/disponibilidad')).datos as Disponibilidad;
  const libre = TABLAS.flatMap((t) => t.unidades.map((u) => ({ t, u })))
    .find(({ t, u }) => !ocupadas.some((o) => o.slug === t.slug && o.unidad === u.id && o.inicio <= sumarDias(hoy, 1)))!;
  expect(libre).toBeTruthy();

  // Cliente, en un celular
  const cliente = await dispositivo(390, 844);
  await cliente.goto(`/reservar?tipo=arriendo&ref=${libre.t.slug}&unidad=${libre.u.id}&modo=dias&dias=2&inicio=${hoy}&traje=1&botines=0`);
  await cliente.locator('#talla').selectOption('M');
  await cliente.locator('#nombre').fill('Marina Prueba Costa');
  await cliente.locator('#email').fill('marina@ejemplo.com');
  await cliente.locator('#telefono').fill('+55 48 91234-5678');
  await cliente.getByRole('button', { name: 'Enviar solicitud' }).click();
  await cliente.waitForURL(/reserva-confirmada/);
  const codigo = cliente.url().split('/').pop()!;
  expect(codigo).toMatch(/^QS-ARR-[A-Z0-9]{6}$/);
  await cliente.getByText(codigo).first().waitFor();

  // Dueño, en un computador
  const dueno = await dispositivo(1366, 768);
  await dueno.goto('/admin?vista=reservas');
  await dueno.locator('#correo').fill('dueno@quilasurf.demo');
  await dueno.locator('#clave').fill('olas2026');
  await dueno.getByRole('button', { name: 'Entrar' }).click();
  await dueno.locator('#busq').fill(codigo);
  const fila = dueno.locator('tbody tr');
  await fila.first().waitFor();
  expect(await fila.count()).toBe(1);
  const texto = await fila.innerText();
  expect(texto).toContain('Marina C.');
  expect(texto).toContain('desde la web');
  expect(texto).toContain(`R$ ${libre.t.precioDia * 2 + 30}`);

  // Trabajador, en otro celular: la ve y entrega la tabla
  const mostrador = await dispositivo(390, 844);
  await mostrador.goto('/mostrador');
  for (const n of '1234') await mostrador.getByRole('button', { name: n, exact: true }).click();
  const pendiente = mostrador.locator('li', { hasText: 'Marina C.' });
  await pendiente.getByRole('button', { name: 'Entregar' }).click();
  for (const caja of await pendiente.locator('input[type=checkbox]').all()) await caja.check();
  await pendiente.getByRole('button', { name: 'Confirmar entrega' }).click();
  await pendiente.waitFor({ state: 'detached' });

  // El dueño la ve "En curso" al recargar, sin volver a entrar
  await dueno.reload();
  await dueno.locator('#busq').fill(codigo);
  await dueno.locator('tbody tr select').waitFor();
  expect(await dueno.locator('tbody tr select').inputValue()).toBe('ACTIVA');

  // Otro cliente ya no puede llevarse esa tabla
  const otro = await dispositivo(390, 844);
  await otro.goto(`/reservar?tipo=arriendo&ref=${libre.t.slug}&unidad=${libre.u.id}&modo=dias&dias=1&inicio=${hoy}`);
  await otro.locator('#nombre').fill('Pedro Prueba');
  await otro.locator('#email').fill('pedro@ejemplo.com');
  await otro.locator('#telefono').fill('+55 48 90000-0000');
  await otro.getByRole('button', { name: 'Enviar solicitud' }).click();
  await otro.getByText('Esa unidad ya está reservada para esas fechas').waitFor();

  // Vuelve rota: queda bloqueada para el cliente y para el mostrador
  const codigoTabla = unidadesPanel().find((u) => u.clave === `${libre.t.slug}:${libre.u.id}`)!.codigo;
  await mostrador.getByRole('navigation').getByRole('button', { name: 'Recibir' }).click();
  await mostrador.locator('#codigo-manual').fill(codigoTabla);
  await mostrador.getByRole('button', { name: 'Buscar' }).click();
  for (const caja of await mostrador.locator('main input[type=checkbox]').all()) await caja.check();
  await mostrador.getByRole('button', { name: 'Necesita reparación' }).click();
  await mostrador.getByRole('button', { name: 'Confirmar devolución' }).click();
  await mostrador.getByText(`${codigoTabla} quedó en reparación`).waitFor();
  await otro.getByRole('button', { name: 'Enviar solicitud' }).click();
  await otro.getByText('Esa tabla no está disponible por ahora').waitFor();

  // El dueño la da por reparada y el cliente ya puede reservarla
  await dueno.goto('/admin');
  await dueno.getByRole('button', { name: `Marcar como reparada: ${codigoTabla}` }).click();
  await dueno.getByText('Tablas con daños').waitFor({ state: 'detached' });
  await otro.getByRole('button', { name: 'Enviar solicitud' }).click();
  await otro.waitForURL(/reserva-confirmada/);
}, 60_000);

it('un carrito de dos tablas queda reservado entero', async () => {
  const p = await dispositivo(1366, 768);
  const inicio = sumarDias(new Date().toISOString().slice(0, 10), 60);
  await p.goto('/');
  await p.evaluate((ini) => localStorage.setItem('quila-carrito-v1', JSON.stringify(
    ['fish-5-10', 'mid-7-2'].map((slug) => ({ id: slug, slug, unidad: 'u1', modo: 'dias', dias: 1, inicio: ini, traje: false, talla: '', botines: false })))), inicio);
  await p.goto('/carrito');
  await p.locator('#c-nombre-carrito').fill('Marina Prueba');
  await p.locator('#c-email-carrito').fill('marina@ejemplo.com');
  await p.locator('#c-tel-carrito').fill('+55 48 91234-5678');
  await p.getByRole('button', { name: 'Reservar las 2 tablas' }).click();
  await p.waitForURL(/codigos=QS-ARR-\w{6},QS-ARR-\w{6}/);
  await p.getByText('Recibimos tus solicitudes').waitFor();
  await p.locator('main a[href^="/reserva-confirmada/"]').nth(1).waitFor();
}, 60_000);

it('después de ingresar solo vuelve a páginas del sitio', async () => {
  const p = await dispositivo(1366, 768);
  await p.goto('/');
  await p.evaluate(() => {
    localStorage.setItem('quila-cuentas-v1', JSON.stringify([{ id: 'x', nombre: 'Marina', email: 'm@ejemplo.com', telefono: '', clave: '', creadaEn: '2026-01-01', plan: null, planAnual: false, olas: 0, codigoAmigo: 'A', preferencias: {} }]));
    localStorage.setItem('quila-sesion-v1', 'x');
  });
  for (const [volver, destino] of [['/club', '/club'], ['/\\example.com', '/cuenta'], ['//example.com', '/cuenta']]) {
    await p.goto(`/cuenta/ingresar?volver=${encodeURIComponent(volver)}`);
    await p.waitForURL((u) => u.origin === s.base && u.pathname === destino);
  }
}, 60_000);

it('sin errores en la consola del navegador', () => expect(errores).toEqual([]));
