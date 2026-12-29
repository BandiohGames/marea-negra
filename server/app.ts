// La API de Quila. Cada ruta valida su entrada con zod; los permisos dependen de la sesión, no de la pantalla.
import { existsSync } from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import type { Db } from './db.ts';
import { ErrorUso } from './errores.ts';
import { HORAS_SESION, ingresar, salir, sesionValida, type Rol } from './accesos.ts';
import { mantener } from './demo.ts';
import { PROXIES } from './proxies.ts';
import * as reservas from './reservas.ts';
import { horaPlaya, hoyISO } from '../src/lib/reservas.ts';
import { generar, type VisitasDia } from '../src/lib/simulacion.ts';

const COOKIES: Record<Rol, string> = { dueno: 'quila_dueno', trabajador: 'quila_mostrador' };
const MINUTO = 60_000;

// Solo fechas que existen (2026-02-31 no pasa)
const fecha = z.iso.date();
const talla = z.enum(['XS', 'S', 'M', 'L', 'XL']).optional();
const slug = z.string().regex(/^[a-z0-9-]{1,60}$/);
const contacto = {
  nombre: z.string().trim().min(3).max(80),
  telefono: z.string().trim().max(30).refine((v) => /^\d{8,15}$/.test(v.replace(/[\s+()-]/g, ''))),
};
const arriendo = z.object({
  tipo: z.literal('arriendo'), slug, unidad: slug.optional(), modo: z.enum(['medio', 'dias']), dias: z.number().int().min(1).max(7),
  inicio: fecha, traje: z.boolean(), talla, botines: z.boolean(),
});
const clase = z.object({
  tipo: z.literal('clase'), programa: slug, fecha, horario: z.string().max(5), participantes: z.number().int().min(1).max(20),
  nivel: z.string().trim().max(80), necesitaEquipo: z.boolean(), talla,
});
const pedidoWeb = z.object({
  solicitud: z.uuid(), ...contacto, email: z.email().max(120), notas: z.string().trim().max(500).default(''),
  pedidos: z.array(z.discriminatedUnion('tipo', [arriendo, clase])).min(1).max(10),
});
const pedidoLocal = z.object({ solicitud: z.uuid(), ...contacto, pago: z.enum(['efectivo', 'pix', 'tarjeta']), pedido: arriendo.omit({ tipo: true, inicio: true }) });
const codigo = z.string().trim().toUpperCase().regex(/^QS-(ARR|CLS)-[A-Z0-9]{4,8}$/);
const codigoTabla = z.string().regex(/^[A-Z]{2,4}-\d{3}-[A-Z]$/);
const estado = z.enum(['PENDIENTE', 'CONFIRMADA', 'ACTIVA', 'COMPLETADA', 'CANCELADA']);
const acceso = z.discriminatedUnion('rol', [
  z.object({ rol: z.literal('dueno'), correo: z.string().trim().toLowerCase().max(120), clave: z.string().min(1).max(200) }),
  z.object({ rol: z.literal('trabajador'), pin: z.string().regex(/^\d{4}$/) }),
]);

/** Contador por visitante: cuántas veces en los últimos `ms`. En memoria: alcanza para un solo servidor. */
function contador(max: number, ms: number) {
  const veces = new Map<string, number[]>();
  const recientes = (ip: string) => (veces.get(ip) ?? []).filter((t) => Date.now() - t < ms);
  return {
    lleno: (ip: string) => recientes(ip).length >= max,
    sumar: (ip: string) => {
      if (veces.size > 5000) veces.clear();
      veces.set(ip, [...recientes(ip), Date.now()]);
    },
  };
}

export interface Opciones {
  /** Carpeta de la web compilada, si este servidor también la entrega. */
  web?: string;
  ahora?: () => Date;
  reservasPorHora?: number;
}

export function crearApp(db: Db, { web, ahora = () => new Date(), reservasPorHora = 30 }: Opciones = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', PROXIES); // para saber la dirección real de cada visitante (límites)
  const produccion = process.env.NODE_ENV === 'production';

  app.use((_req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(self), microphone=(), geolocation=()',
      // unsafe-inline solo en estilos: React escribe style="…". blob: es del lector de QR.
      'Content-Security-Policy':
        "default-src 'self'; script-src 'self'; worker-src 'self' blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self' blob:; " +
        "connect-src 'self' https://api.open-meteo.com https://marine-api.open-meteo.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
      ...(produccion && { 'Strict-Transport-Security': 'max-age=31536000' }),
    });
    next();
  });

  // Despierta el servidor sin tocar la base
  app.get('/api/vivo', (_req, res) => void res.set('Cache-Control', 'no-store').json({ ok: true }));

  app.use('/api', express.json({ limit: '20kb' }), (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  // Limpieza de la demo: como mucho cada 10 minutos, o apenas cambia el día
  let revisado = 0, diaRevisado = '';
  let enCurso: Promise<void> | null = null;
  app.use('/api', async (_req, _res, next) => {
    const hoy = hoyISO(ahora());
    if (hoy !== diaRevisado || Date.now() - revisado > 10 * MINUTO) {
      enCurso ??= mantener(db, hoy)
        .then(() => { revisado = Date.now(); diaRevisado = hoy; })
        .finally(() => { enCurso = null; });
      await enCurso;
    }
    next();
  });

  const ipDe = (req: Request) => req.ip ?? '?';
  const galleta = (req: Request, rol: Rol) =>
    req.headers.cookie?.split(';').map((c) => c.trim().split('=')).find(([k]) => k === COOKIES[rol])?.[1];
  const permitir = (...roles: Rol[]) => async (req: Request, res: Response, next: NextFunction) => {
    for (const rol of roles) {
      if (await sesionValida(db, rol, galleta(req, rol))) {
        res.locals.rol = rol;
        return next();
      }
    }
    throw new ErrorUso(401, 'Tu sesión terminó. Vuelve a entrar.');
  };

  // ---------- Público ----------
  app.get('/api/salud', async (_req, res) => {
    await db.query('SELECT 1');
    res.json({ ok: true });
  });
  app.get('/api/disponibilidad', async (_req, res) => void res.json(await reservas.disponibilidad(db, hoyISO(ahora()))));

  const envios = contador(reservasPorHora, 60 * MINUTO);
  app.post('/api/reservas', async (req, res) => {
    const d = pedidoWeb.parse(req.body);
    if (envios.lleno(ipDe(req))) throw new ErrorUso(429, 'Hiciste muchas reservas seguidas. Prueba en una hora.');
    const momento = ahora();
    const hechas = await reservas.reservar(db, d.solicitud, d, d.notas, d.pedidos, { hoy: hoyISO(momento), hora: horaPlaya(momento) });
    envios.sumar(ipDe(req));
    res.status(201).json(hechas);
  });

  const consultas = contador(60, 10 * MINUTO); // para que nadie pruebe códigos al azar
  app.get('/api/reservas', async (req, res) => {
    const codigos = z.array(codigo).min(1).max(20).parse(String(req.query.codigos ?? '').split(','));
    if (consultas.lleno(ipDe(req))) throw new ErrorUso(429, 'Demasiados intentos. Prueba en unos minutos.');
    const encontradas = await reservas.porCodigos(db.query, codigos);
    if (encontradas.length < codigos.length) consultas.sumar(ipDe(req));
    res.json(encontradas);
  });

  // ---------- Sesión ----------
  const fallos = contador(10, 15 * MINUTO);
  const opcionesCookie = { httpOnly: true, sameSite: 'strict', secure: produccion, path: '/api' } as const;
  app.post('/api/sesion', async (req, res) => {
    const d = acceso.parse(req.body);
    if (fallos.lleno(ipDe(req))) throw new ErrorUso(429, 'Demasiados intentos. Prueba en unos minutos.');
    const token = d.rol === 'dueno' ? await ingresar(db, 'dueno', d.correo, d.clave) : await ingresar(db, 'trabajador', '', d.pin);
    if (!token) {
      fallos.sumar(ipDe(req));
      throw new ErrorUso(401, d.rol === 'dueno' ? 'Correo o contraseña incorrectos.' : 'PIN incorrecto');
    }
    res.cookie(COOKIES[d.rol], token, { ...opcionesCookie, maxAge: HORAS_SESION * 60 * MINUTO }).json({ rol: d.rol });
  });
  app.delete('/api/sesion/:rol', async (req, res) => {
    const rol = z.enum(['dueno', 'trabajador']).parse(req.params.rol);
    const token = galleta(req, rol);
    if (token) await salir(db, token);
    res.clearCookie(COOKIES[rol], opcionesCookie).status(204).end();
  });

  // ---------- Panel del dueño y mostrador ----------
  let visitas: { hoy: string; lista: VisitasDia[] } | null = null;
  app.get('/api/panel', permitir('dueno'), async (_req, res) => {
    const hoy = hoyISO(ahora());
    if (visitas?.hoy !== hoy) visitas = { hoy, lista: generar(hoy).visitas }; // las visitas a la web siguen siendo simuladas
    res.json({ hoy, reservas: await reservas.todas(db), danos: await reservas.danos(db), visitas: visitas.lista });
  });
  app.get('/api/mostrador', permitir('trabajador', 'dueno'), async (_req, res) => {
    res.json({ hoy: hoyISO(ahora()), reservas: await reservas.paraMostrador(db), danos: await reservas.danos(db) });
  });
  app.post('/api/mostrador/arriendos', permitir('trabajador', 'dueno'), async (req, res) => {
    const d = pedidoLocal.parse(req.body);
    if (envios.lleno(ipDe(req))) throw new ErrorUso(429, 'Hiciste muchas reservas seguidas. Prueba en una hora.');
    const r = await reservas.arrendarEnLocal(db, d.solicitud, { ...d, email: '' }, d.pago, { ...d.pedido, tipo: 'arriendo', inicio: hoyISO(ahora()) });
    envios.sumar(ipDe(req));
    res.status(201).json(r);
  });
  app.patch('/api/reservas/:codigo', permitir('dueno', 'trabajador'), async (req, res) => {
    // El daño solo se anota al recibir la tabla
    const d = z.object({ estado, dano: z.enum(['leve', 'reparar']).optional() }).refine((x) => !x.dano || x.estado === 'COMPLETADA').parse(req.body);
    res.json(await reservas.cambiarEstado(db, res.locals.rol, codigo.parse(req.params.codigo), d.estado, d.dano));
  });
  app.post('/api/tablas/:codigo/reparada', permitir('dueno', 'trabajador'), async (req, res) => {
    await reservas.marcarReparada(db, codigoTabla.parse(req.params.codigo));
    res.status(204).end();
  });

  app.use('/api', () => { throw new ErrorUso(404, 'No existe'); });

  // ---------- La web compilada (en local, o si se publica todo en un solo servicio) ----------
  if (web && existsSync(web)) {
    const inicio = path.resolve(web, 'index.html');
    app.use('/assets', express.static(path.join(web, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }));
    app.use(express.static(web));
    app.get(/^[^.]*$/, (_req, res) => res.sendFile(inicio, { headers: { 'Cache-Control': 'no-cache' } }));
  }

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ErrorUso) return void res.status(err.estado).json({ error: err.message });
    if (err instanceof z.ZodError) return void res.status(400).json({ error: 'Revisa los datos: hay algo que no es válido.', campos: err.issues.map((i) => i.path.join('.')) });
    const http = (err as { status?: number }).status; // JSON mal formado, cuerpo muy grande, archivo que no existe
    if (http && http >= 400 && http < 500) return void res.status(http).json({ error: 'Revisa los datos: hay algo que no es válido.' });
    console.error(err);
    res.status(500).json({ error: 'Algo falló en el servidor. Prueba de nuevo en un momento.' });
  });
  return app;
}
