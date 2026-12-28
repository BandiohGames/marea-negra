# Quila Surf Club

Demostración de un negocio de arriendo de tablas y escuela de surf en Brasil: el sitio para los clientes, el panel del dueño y el mostrador del trabajador, con reservas guardadas en PostgreSQL. En español, portugués e inglés, con precios en reales, pesos chilenos y dólares.

**Es una demo.** Las tablas, precios, instructores y clientes de ejemplo son inventados, igual que las visitas y ventas del panel.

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
| `PATCH /api/reservas/:codigo` | Trabajador, dueño | Cambia el estado. El trabajador solo entrega y recibe |
| `GET /api/panel` | Dueño | Todas las reservas y las visitas simuladas |

## Seguridad y privacidad

- La clave y el PIN se guardan como hash (scrypt). La sesión va en una cookie `HttpOnly` y `SameSite=Strict`, y se puede anular desde el servidor.
- Hay límite de ingresos fallidos, de reservas y de consultas por visitante.
- El servidor envía política de contenido (CSP) y otras cabeceras de seguridad, sin `x-powered-by`.
- Como el acceso al panel es público, el correo y el teléfono de los visitantes se guardan ya tapados, y del apellido solo la inicial.

## Cómo se mantiene limpia la demo

- Las reservas de visitantes se borran a las 24 horas, y hay un tope de 500 a la vez.
- Los datos simulados se rehacen cada día, sin pisar lo que reservó un visitante.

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
