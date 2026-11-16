# Auditoría móvil — 16 de noviembre

Revisado en 320, 360, 390, 412 y 768 px (16 páginas) con medición automática + revisión a ojo de
cada página a 390 px, abriendo los menús. Objetivo: que el celular se sienta igual de bien que el
escritorio, sin perder información y cómodo con el dedo.

**Lo que ya está bien (medido):** ninguna página se desborda a lo ancho en ningún tamaño; ningún
campo hace zoom solo en iPhone (todos ≥ 16 px); no hay objetivos táctiles bajo 24 px salvo los dos
anotados abajo. La ficha de tabla ya tiene barra fija abajo con precio y «Elegir fechas».

## 1. Hay que arreglarlo (se rompe o se pierde información)

1. **Ajustes dentro del menú del celular.** Idioma, moneda, tema, sonido y animaciones van al fondo
   del menú como íconos sueltos sin nombre. El menú de **tema** se abre dentro del panel y queda
   cortado (no se ve), y la lista de **monedas** se corta a la mitad. → Ajustes con nombre, todo a la
   vista dentro del menú (sin menús que se despliegan encima): temas como 4 muestras con su nombre,
   monedas como opciones, sonido con su barra horizontal.
2. **Datos de la barra superior.** En escritorio arriba se ve playa, agua, swell y si está abierto;
   en el celular esa barra no aparece. → Llevarlos al menú (un bloque «Hoy en la playa»).
3. **Comprobante del inicio.** En el celular el botón «Elegir mi tabla» queda ARRIBA del comprobante:
   al tocarlo, la animación pasa fuera de la pantalla. Y el talón se cae de golpe hacia abajo. →
   Llevar el comprobante a la vista antes de animar y arrancar el talón **de izquierda a derecha**
   a lo largo del troquel horizontal (en escritorio sigue de arriba a abajo).
4. **Membresía, «Qué incluye cada plan».** En el celular la tabla muestra solo la columna Quiver
   Club; Quiver Pro queda fuera. → En el celular, elegir el plan con pestañas o mostrar ambas
   columnas angostas.
5. **Catálogo `/tablas`.** Los filtros y «¿Qué tabla me corresponde?» ocupan casi dos pantallas antes
   de la primera tabla. → En el celular, filtros plegables («Filtros · 2 activos») y la calculadora
   de litros plegada; las categorías quedan a la vista como fila deslizable.
6. **Solicitud `/reservar`.** El resumen con el total queda al final, DESPUÉS del botón «Enviar
   solicitud» (en escritorio va al costado). → En el celular, el total antes del botón (o barra fija
   abajo con total y botón).

## 2. Detalles

7. Portada: la línea «QUILA SURF CLUB · PLAYA DE EJEMPLO, BRASIL» se parte en dos líneas
   desparejas. → En el celular en dos líneas a propósito (marca / lugar) o más compacta.
8. Membresía: la barra «Días de surf al mes» mide 16 px de alto (difícil de agarrar con el dedo).
9. Textos de 9 a 11 px: «Brasil» del logo chico (9 px), «km/h», «ahora», «QR», «Carné de socio»,
   «Cuenta de cliente» (11 px). → mínimo 12 px.
10. Pizarra: los días y las horas se deslizan de lado pero no hay pista (se ve «Jue 1'» cortado).
    → Degradé en el borde que indique que sigue.
11. Pizarra: «Lycra recomendada · UV 6» deja el «6» solo en otra línea.
12. Contacto: el enlace «¿Quieres pasar por el local? Escríbenos…» mide 16 px de alto.

## Estado

HECHO (16-nov, sin commitear): 1 (ajustes con nombre y sin desplegables), 2 (bloque «Hoy en la playa» en el menú), 3 (comprobante: se lleva a la vista y el talón se arranca de izquierda a derecha), 7 (marca y lugar en dos líneas), 8 (barra de 44 px), 9 (carnés a 12 px), 11 (UV con espacio fijo). Después (16-nov): 4 (los dos planes caben a la vez), 5 («Más filtros» con contador y calculadora plegada), 6 (total antes de «Enviar solicitud»), 10 (borde esfumado mientras queda por deslizar), 12 (enlace de 44 px). Auditoría repetida: sin desbordes ni objetivos táctiles bajo 24 px. Todo sin commitear.

## 3. Orden

Primero 1, 2 y 3 (pedidos), después 4, 5 y 6, y al final los detalles 7–12.

## Segunda vuelta (16-nov, pedidos de Esteban)

- Comprobante del inicio: en el celular entra desde la izquierda (en escritorio sigue cayendo).
- Franjas deslizables (rack, días y horas de la pizarra, categorías, fotos de la ficha): la primera vez
  que aparecen se deslizan solas un poco y vuelven (`lib/deslizables.ts`).
- Catálogo: las 13 tablas de arriba se achican para caber sin barra de desplazamiento; tarjeta con el
  grupo «tú y la tabla» centrado y las medidas en tres celdas (también en escritorio); en el celular,
  barra de categorías pegada bajo el menú con botón de filtros.
- Ojo al auditar: con `is_mobile=True` el navegador ajusta el zoom y esconde desbordes. Medir también
  sin emular celular: así aparecieron la cabecera y el letrero de /escuela a 320 px (corregidos).
