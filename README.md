# Quila Surf Club

*Spanish first; English below.*

Demostración de un negocio de arriendo de tablas y escuela de surf en Brasil: el sitio para los clientes, el panel del dueño y el mostrador del trabajador, con reservas guardadas en PostgreSQL. En español, portugués e inglés, con precios en reales, pesos chilenos y dólares.

**Es una demo.** Las tablas, precios, instructores y clientes de ejemplo son inventados, igual que las visitas y ventas del panel.

- **Ver la demo:** https://quila-surf.onrender.com
- **Cómo lo hice:** https://bandiohgames.github.io/quila

![La portada de Quila Surf Club](https://bandiohgames.github.io/img/web/quila_portada.jpg)

## Por dónde empezar

| Archivo | Qué resuelve |
|---|---|
| `server/migraciones/001_inicial.sql` | **La reserva doble**: la regla `sin_doble_arriendo` hace que PostgreSQL rechace dos arriendos de la misma tabla en fechas que se cruzan. |
| `server/reservas.ts` | **Las reglas del negocio**: precio calculado en el servidor, carrito entero o nada, y reintentos que no duplican. |
| `server/pruebas/reservas.test.ts` | **La prueba de lo anterior**: 20 solicitudes simultáneas por una tabla, contra un PostgreSQL real. |
| `server/app.ts` | Las rutas de la API, la validación de cada entrada y los permisos por rol. |
| `src/lib/estatura.ts` | Un dato compartido por todo el sitio, sin contexto ni pasarlo de componente en componente. |

## Con qué está hecho

- **Web:** React 19, TypeScript, Vite, Tailwind y React Router.
- **API:** Node 24 y Express 5; cada entrada se valida con zod.
- **Base de datos:** PostgreSQL (Neon al publicar; uno local para desarrollo y pruebas).
- **Pruebas:** Vitest y Playwright.

## Usarla en tu computador

Requisito: Node.js 24 o superior. No hay que instalar PostgreSQL: el proyecto trae uno para desarrollo y guarda sus datos en `.datos/`.

```bash
npm install
npm run build
npm start          # web y API en http://localhost:3021
```

Para programar, en dos terminales:

```bash
npm run dev:api    # API en el puerto 3021
npm run dev        # web en http://localhost:5173, con recarga automática
```

| Entrada | Acceso de demostración |
|---|---|
| Panel del dueño, `/admin` | `dueno@quilasurf.demo` / `olas2026` |
| Mostrador, `/mostrador` | PIN `1234` |

## Pruebas

```bash
npm test           # reglas, simultaneidad, permisos y traducciones
npm run test:e2e   # de punta a punta; necesita Google Chrome instalado
```

Corren contra un PostgreSQL real y desechable, no contra una imitación. Entre otras cosas comprueban que:

- de 20 solicitudes simultáneas por la misma tabla, se acepta una;
- de 8 personas que piden a la vez una clase de 4 cupos, entran 4;
- una reserva hecha en un celular aparece en el panel del dueño y en el mostrador, en otras sesiones de navegador.

## Reglas de reserva

- **Una tabla física no se arrienda dos veces en fechas que se cruzan.** Lo impide una restricción de exclusión de PostgreSQL (`sin_doble_arriendo`), así que vale aunque lleguen dos solicitudes en el mismo instante.
- **Una clase no pasa de su cupo.** También lo impide la base (`sin_sobrecupo`).
- **Una tabla que no ha vuelto no se entrega a otra persona.**
- **Una tabla que volvió para reparar queda bloqueada.** No se reserva, no se arrienda ni se entrega hasta que alguien del local la marca reparada. Las reservas que ya tenía se conservan.
- El servidor calcula el precio e ignora el que mande el navegador.
- Un carrito se reserva entero o no se reserva nada.
- Repetir un envío (doble clic, reintento) no duplica la reserva.

## API

| Ruta | Quién | Qué hace |
|---|---|---|
| `GET /api/disponibilidad` | Todos | Fechas ocupadas y cupos, sin datos de personas |
| `POST /api/reservas` | Todos | Reserva una clase, una tabla o un carrito |
| `GET /api/reservas?codigos=` | Todos | Consulta por código |
| `POST /api/sesion`, `DELETE /api/sesion/:rol` | Todos | Entrar y salir |
| `GET /api/mostrador` | Trabajador, dueño | Arriendos vigentes, sin montos ni correos |
| `POST /api/mostrador/arriendos` | Trabajador, dueño | Arriendo en el local |
| `PATCH /api/reservas/:codigo` | Trabajador, dueño | Cambia el estado. El trabajador solo entrega y recibe. Al recibir acepta `dano`: `leve` o `reparar` |
| `POST /api/tablas/:codigo/reparada` | Trabajador, dueño | Da por reparada una tabla y la desbloquea |
| `GET /api/panel` | Dueño | Todas las reservas y las visitas simuladas |

## Seguridad y privacidad

- La clave y el PIN se guardan como hash (scrypt). La sesión va en una cookie `HttpOnly` y `SameSite=Strict`, y se puede anular desde el servidor.
- Hay límite de ingresos fallidos, de reservas y de consultas por visitante.
- El servidor envía política de contenido (CSP) y otras cabeceras de seguridad, sin `x-powered-by`.
- Como el acceso al panel es público, el correo y el teléfono de los visitantes se guardan ya tapados, y del apellido solo la inicial. Las notas de una reserva se guardan tal como se escriben; por eso el formulario pide usar datos inventados.

## Cómo se mantiene limpia la demo

- Las reservas de visitantes se borran a las 24 horas, y hay un tope de 500 a la vez.
- Los datos simulados se rehacen cada día, sin pisar lo que reservó un visitante. Los daños anotados en las tablas se borran al mismo tiempo.

La limpieza ocurre cuando alguien usa la app; no necesita un proceso aparte.

## Qué sigue siendo solo del navegador

Las cuentas de clientes, el club y el carrito. No hay cobros ni envío de correos. La cuenta y la membresía son una maqueta para mostrar la idea.

## Dónde está cada cosa

- `src/`: la web. `src/data.ts` es el catálogo; lo usa también el servidor.
- `src/lib/precios.ts`, `reservas.ts` y `simulacion.ts`: cálculos compartidos por la web y el servidor.
- `server/app.ts`: rutas, validación y permisos. `server/reservas.ts`: reglas. `server/demo.ts`: limpieza.
- `server/migraciones/`: estructura de la base.

## Publicar

Son dos servicios gratis en Render: la web (sitio estático, descrita en `render.yaml`) y la API (creada a mano). **La API debe estar funcionando antes de publicar la web**, porque sin ella no se puede reservar.

1. Crear una base en Neon y copiar sus dos conexiones: con pool y directa.
2. Crear en Render un *Web Service* llamado `quila-surf-api`: región Virginia, `npm ci --omit=dev` para compilar, `npm start` para arrancar y `/api/vivo` como revisión de salud. Variables: `NODE_VERSION=24`, `NODE_ENV=production`, `DATABASE_URL` (con pool) y `DATABASE_URL_UNPOOLED` (directa). Las conexiones nunca van en el repositorio.
3. Comprobar que `/api/salud` responde. Si su dirección no es `quila-surf-api.onrender.com`, corregirla en `render.yaml`.
4. Publicar la web y probar una reserva y los dos ingresos.

El servicio gratuito se duerme tras 15 minutos sin uso y tarda cerca de un minuto en despertar.

## Cómo lo trabajé

Hice todo: diseño, interfaz, servidor y base de datos. Lo programé con **Claude Code** como asistente. Las decisiones de diseño y de negocio, y la revisión, las hice yo.

## Uso

El código se publica para leerlo. Si quieres reutilizar algo, escríbeme: esteban.flores.dio@gmail.com

Las fotos y el sonido son de sus autores, cada uno con su licencia: [`public/fotos/CREDITOS.md`](public/fotos/CREDITOS.md) y [`public/fotos/tablas/CREDITOS.md`](public/fotos/tablas/CREDITOS.md).

---

## English

A demo of a surfboard rental and surf school business in Brazil: the customer site, the owner's dashboard and the staff counter, with bookings stored in PostgreSQL. In Spanish, Portuguese and English. Boards, prices, instructors, sample customers and dashboard sales are made up.

- **See the demo:** https://quila-surf.onrender.com (dashboard at `/admin`: `dueno@quilasurf.demo` / `olas2026`; counter at `/mostrador`: PIN `1234`)
- **How I built it:** https://bandiohgames.github.io/quila

**Built with** React 19, TypeScript, Vite and Tailwind; Node 24, Express 5 and zod; PostgreSQL; Vitest and Playwright.

**Where to start:** `server/migraciones/001_inicial.sql` holds the rule that makes PostgreSQL reject two rentals of the same board on overlapping dates. `server/reservas.ts` has the business rules: prices worked out on the server, carts booked whole or not at all, and retries that don't create duplicates. `server/pruebas/reservas.test.ts` tests it with 20 simultaneous requests against a real PostgreSQL: one gets through.

**Run it** (Node.js 24 or later; no PostgreSQL install needed): `npm install`, `npm run build`, `npm start`, then open http://localhost:3021. Tests: `npm test` and `npm run test:e2e` (the second one needs Google Chrome).

**How I worked:** I made all of it: design, interface, server and database. I programmed it with **Claude Code** as an assistant. I made the design and business decisions and did the review.

The code is published to be read. If you want to reuse any of it, write to me: esteban.flores.dio@gmail.com. Photos and sound belong to their authors, under the licenses listed in the credits files above.
