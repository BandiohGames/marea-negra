# Quila Surf Club · Demo

Demostración de sitio para un arriendo de tablas de surf y una escuela en Pichilemu, Chile.

Es solo frontend. Las reservas se guardan en el navegador (localStorage), no en una base de datos.

## Requisitos

- Node.js 20 o superior

## Comandos

```bash
npm install
npm run dev      # desarrollo en http://localhost:5173
npm run build    # compilación de producción en dist/
npm run preview  # sirve dist/ para probar la compilación
```

## Qué incluye

- Arriendo de tablas: catálogo con filtros, ficha técnica, calculadora en CLP (descuentos por 3 y 7 días, traje y botines) y reserva con código `QS-ARR-…`.
- Escuela: programas, temario, horarios por bloque con cupo máximo y reserva con código `QS-CLS-…`.
- Consulta de reserva por código y panel de administración de demostración (sin login).
- Páginas de FAQ, nosotros, contacto, privacidad, términos y 404.

## Limitaciones de la demo

- Los datos (precios, instructores, testimonios, dirección, teléfono) son ilustrativos.
- Las reservas solo existen en el navegador donde se hicieron.
- El panel de administración no tiene protección real.
- Las fotos son recuadros de ejemplo.

## Próximos pasos previstos

- Backend Express con validación, PostgreSQL (Neon) y reglas de stock en el servidor.
- Login real para el panel de administración.
- Despliegue en Render.
