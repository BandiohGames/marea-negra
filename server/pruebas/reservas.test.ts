// Reglas de reserva y solicitudes simultáneas, contra un PostgreSQL real.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { arriendo, clase, levantar, pedido } from './ayuda.ts';
import { TABLAS } from '../../src/data.ts';
import { generar } from '../../src/lib/simulacion.ts';
import { mantener } from '../demo.ts';

const AHORA = new Date('2026-12-10T15:00:00Z'); // 12:00 en la playa
let s: Awaited<ReturnType<typeof levantar>>;
let web: ReturnType<typeof s.cliente>;
beforeAll(async () => {
  s = await levantar({ ahora: () => AHORA });
  web = s.cliente();
});
afterAll(() => s.cerrar());
const reservar = (...p: object[]) => web('POST', '/api/reservas', pedido(...p));

describe('precio', () => {
  it('lo calcula el servidor e ignora el que mande el navegador', async () => {
    // Fish 178 cm: 110 al día × 3 = 330, −10 % = 297, + lycra 15 × 3 + escarpines 10 × 3 = 372
    const r = await reservar(arriendo({ inicio: '2027-01-10', traje: true, talla: 'M', botines: true, total: 1, precio: 1 }));
    expect(r.estado).toBe(201);
    expect(r.datos[0]).toMatchObject({ total: 372, estado: 'PENDIENTE', fechaInicio: '2027-01-10', fechaFin: '2027-01-12' });
  });
  it('7 días descuentan 20 %, y medio día cobra su tarifa', async () => {
    expect((await reservar(arriendo({ inicio: '2027-01-20', dias: 7 }))).datos[0].total).toBe(616);
    expect((await reservar(arriendo({ inicio: '2027-01-30', modo: 'medio', dias: 5 }))).datos[0]).toMatchObject({ total: 90, fechaFin: '2027-01-30' });
  });
  it('la clase se cobra por persona', async () => {
    expect((await reservar(clase({ fecha: '2027-01-10', participantes: 3 }))).datos[0].total).toBe(450);
  });
});

describe('fechas de una misma tabla', () => {
  it('rechaza cruces por cualquier lado y acepta el día siguiente', async () => {
    expect((await reservar(arriendo())).estado).toBe(201); // 10, 11 y 12
    for (const inicio of ['2027-02-08', '2027-02-10', '2027-02-12']) expect((await reservar(arriendo({ inicio }))).estado).toBe(409);
    expect((await reservar(arriendo({ inicio: '2027-02-13' }))).estado).toBe(201);
    expect((await reservar(arriendo({ inicio: '2027-02-07' }))).estado).toBe(201);
  });
  it('al cancelar, la tabla queda libre; y no se puede revivir si otro la tomó', async () => {
    const dueno = s.cliente();
    await dueno('POST', '/api/sesion', { rol: 'dueno', correo: 'dueno@quilasurf.demo', clave: 'olas2026' });
    const p = arriendo({ inicio: '2027-03-01' });
    const [a] = (await reservar(p)).datos;
    expect((await dueno('PATCH', `/api/reservas/${a.codigo}`, { estado: 'CANCELADA' })).estado).toBe(200);
    expect((await reservar(p)).estado).toBe(201);
    expect((await dueno('PATCH', `/api/reservas/${a.codigo}`, { estado: 'CONFIRMADA' })).estado).toBe(409);
  });
  it('sin diseño elegido asigna uno libre hasta agotar las unidades', async () => {
    const tabla = TABLAS.find((t) => t.stock > 1)!;
    const p = arriendo({ slug: tabla.slug, unidad: undefined, inicio: '2027-02-20' });
    const dadas = new Set<string>();
    for (let i = 0; i < tabla.stock; i++) dadas.add((await reservar(p)).datos[0].unidad);
    expect(dadas.size).toBe(tabla.stock);
    expect((await reservar(p)).estado).toBe(409);
  });
  it('un carrito entra completo o no entra', async () => {
    const libre = arriendo({ slug: 'shortboard-6-0', inicio: '2027-02-10' });
    expect((await reservar(libre, arriendo())).estado).toBe(409); // la segunda está tomada
    expect((await reservar(libre)).estado).toBe(201); // la primera no quedó ocupada
  });
  it('repetir el mismo envío no duplica', async () => {
    const mismo = pedido(arriendo({ inicio: '2027-04-01' }), arriendo({ slug: 'mid-7-2', inicio: '2027-04-01' }));
    const [a, b] = await Promise.all([web('POST', '/api/reservas', mismo), web('POST', '/api/reservas', mismo)]);
    expect([a.estado, b.estado]).toEqual([201, 201]);
    expect(b.datos.map((r: { codigo: string }) => r.codigo)).toEqual(a.datos.map((r: { codigo: string }) => r.codigo));
  });
});

describe('solicitudes simultáneas', () => {
  it('20 personas piden la misma tabla a la vez: gana una sola', async () => {
    const r = await Promise.all(Array.from({ length: 20 }, () => reservar(arriendo({ inicio: '2027-05-10' }))));
    expect(r.filter((x) => x.estado === 201)).toHaveLength(1);
    expect(r.filter((x) => x.estado === 409)).toHaveLength(19);
  });
  it('8 personas piden una clase de 4 cupos a la vez: entran 4', async () => {
    const r = await Promise.all(Array.from({ length: 8 }, () => reservar(clase({ fecha: '2027-05-10' }))));
    expect(r.filter((x) => x.estado === 201)).toHaveLength(4);
    expect(r.filter((x) => x.estado === 409)).toHaveLength(4);
  });
  it('dos carritos con las mismas tablas en orden inverso: entra uno entero', async () => {
    for (let dia = 10; dia < 18; dia++) {
      const x = arriendo({ inicio: `2027-06-${dia}`, dias: 1 });
      const y = arriendo({ inicio: `2027-06-${dia}`, dias: 1, slug: 'mid-7-2' });
      const r = await Promise.all([reservar(x, y), reservar(y, x)]);
      expect(r.map((z) => z.estado).sort()).toEqual([201, 409]);
    }
  });
  it('lo impide la base: dos INSERT directos, sin pasar por la API', async () => {
    const [u] = await s.db.query<{ id: number }>(`SELECT id FROM unidades LIMIT 1`);
    const meter = (codigo: string) => s.db.query(
      `INSERT INTO reservas (codigo, tipo, origen, fecha_inicio, fecha_fin, nombre, total, unidad_id, modo, dias) VALUES ($1, 'arriendo', 'web', '2027-07-01', '2027-07-03', 'X', 0, $2, 'dias', 3)`, [codigo, u.id]);
    const r = await Promise.allSettled([meter('QS-ARR-AAAA'), meter('QS-ARR-BBBB')]);
    const malas = r.filter((x) => x.status === 'rejected');
    expect(malas).toHaveLength(1);
    // Si chocan en el mismo instante, PostgreSQL puede cortar una por bloqueo mutuo (40P01) antes de aplicar la
    // regla. La API repite ese caso; aquí importa que quede una sola y que la regla rechace la siguiente.
    expect(['23P01', '40P01']).toContain(malas[0].reason.code);
    expect(await s.db.query(`SELECT 1 FROM reservas WHERE codigo IN ('QS-ARR-AAAA', 'QS-ARR-BBBB')`)).toHaveLength(1);
    await expect(meter('QS-ARR-CCCC')).rejects.toMatchObject({ code: '23P01', constraint: 'sin_doble_arriendo' });
  });
});

describe('entradas inválidas', () => {
  it.each([
    ['fecha pasada', arriendo({ inicio: '2026-12-09' })],
    ['más de un año', arriendo({ inicio: '2028-02-10' })],
    ['fecha que no existe', arriendo({ inicio: '2027-02-31' })],
    ['8 días', arriendo({ dias: 8 })],
    ['tabla inventada', arriendo({ slug: 'no-existe' })],
    ['lycra sin talla', arriendo({ inicio: '2027-08-01', traje: true })],
    ['clase de hoy que ya empezó', clase({ fecha: '2026-12-10', horario: '09:30' })],
    ['horario inventado', clase({ horario: '03:00' })],
    ['cero personas', clase({ participantes: 0 })],
  ])('%s', async (_n, p) => expect((await reservar(p)).estado).toBe(400));
  it('más personas que el cupo, correo malo, JSON roto y texto con SQL', async () => {
    expect((await reservar(clase({ fecha: '2027-08-02', participantes: 5 }))).estado).toBe(409);
    expect((await web('POST', '/api/reservas', { ...pedido(arriendo()), email: 'no-es-correo' })).estado).toBe(400);
    const roto = await fetch(`${s.base}/api/reservas`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' });
    expect(roto.status).toBe(400);
    const sql = await web('POST', '/api/reservas', { ...pedido(arriendo({ inicio: '2027-08-10' })), notas: `'); DROP TABLE reservas; --` });
    expect(sql.datos[0].notas).toBe(`'); DROP TABLE reservas; --`);
  });
});

describe('demo limpia', () => {
  it('carga todos los datos simulados', async () => {
    const [{ n }] = await s.db.query<{ n: number }>(`SELECT count(*)::int AS n FROM reservas WHERE origen = 'simulada'`);
    expect(n).toBe(generar('2026-12-10').reservas.length);
  });
  it('tapa el contacto del visitante antes de guardarlo', async () => {
    const [r] = (await reservar(arriendo({ inicio: '2027-09-01' }))).datos;
    const [fila] = await s.db.query('SELECT * FROM reservas WHERE codigo = $1', [r.codigo]);
    expect(fila).toMatchObject({ nombre: 'Marina C.', email: 'm•••@e•••', telefono: '••• 78' });
  });
  it('borra lo de visitantes a las 24 horas y conserva lo reciente al cambiar de día', async () => {
    const [vieja] = (await reservar(clase({ fecha: '2027-09-05', participantes: 4 }))).datos;
    // Una reserva reciente justo donde mañana caerían datos simulados
    const [nueva] = (await reservar(arriendo({ slug: 'mid-7-6', inicio: '2027-01-02', dias: 7 }))).datos;
    await s.db.query(`UPDATE reservas SET creada_en = now() - interval '25 hours' WHERE codigo = $1`, [vieja.codigo]);
    await mantener(s.db, '2026-12-20');
    const quedan = (await web('GET', `/api/reservas?codigos=${vieja.codigo},${nueva.codigo}`)).datos;
    expect(quedan.map((r: { codigo: string }) => r.codigo)).toEqual([nueva.codigo]);
    expect((await reservar(clase({ fecha: '2027-09-05', participantes: 4 }))).estado).toBe(201); // el cupo se liberó
    const [{ mal }] = await s.db.query<{ mal: number }>(
      `SELECT count(*)::int AS mal FROM bloques_clase b WHERE ocupados <> (SELECT coalesce(sum(participantes), 0) FROM reservas r
         WHERE r.tipo = 'clase' AND r.estado <> 'CANCELADA' AND r.programa = b.programa AND r.fecha_inicio = b.fecha AND r.horario = b.horario)`);
    expect(mal).toBe(0);
  });
});
