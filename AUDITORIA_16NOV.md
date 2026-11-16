# Auditoría Quila Surf Club — 16 de noviembre (noche)

Hecha después de la ronda de pizarra, arena, temas y sonido. Está ordenada por **prioridad**. Cada punto
dice qué pasa, por qué importa y qué propongo. Lo marcado con 🔧 son errores; 🎨, diseño que todavía se
ve genérico o pobre; ➕, cosas que tiene un sitio real de surf y a este le faltan.

> Recordatorio: los datos del negocio (dirección, teléfono, correo, precios, instructores) son de
> ejemplo y **no se tocan** hasta que el negocio exista.

---

## 0. Lo que quedó hecho esta noche (para revisar al despertar)

- **Pizarra de un vistazo:** a 1440 px, el marco bajó de unos 1250 a unos 840 px de alto. La tabla del día ocupa toda la altura a la derecha; a la izquierda van los días, la ventana del día, los 4 datos en una fila, el veredicto y la nota. No se quitó ningún dato.
  También salieron el sombreado de la noche y el relleno amarillo de la ventana.
- **Sombras de palmera:** ahora caen solo sobre la pizarra, recortadas por su marco. Cada una sale de su borde (derecha e izquierda), son más grandes y siguen meciéndose.
- **Arena:** la textura bajó a medio camino (opacidad 0,5). Ahora entra despacio desde la portada (320 px) y se apaga antes de la orilla de la ola (220 px), así no se ve el corte ni arriba ni abajo.
- **Cosas de playa:** saqué el quitasol y la estrella moteada. Puse una estrella naranja, una galleta de mar, una chancla, 2 estrellitas y 4 piedritas, con la luz ajustada a la arena y sombras de contacto cortas.
  Van en grupitos chicos en la franja de arriba (solo en pantallas de 1280 px o más) y en la de abajo de la pizarra.
- **Iluminación (menú con ícono de sol en la barra superior):** Día, Atardecer, Noche y Neón (paleta propia rosa, violeta y cian). Es una sola capa de luz fija y semitransparente sobre todo el sitio, sin modos de fusión, para que no trabe otros videos. La elección se guarda.
- **Sonido de playa (botón de parlante en la barra):** olas con gaviotas, CC0 de Freesound. Viene **apagado por defecto** y la elección se guarda.
  Si quedó encendido, vuelve a sonar con el primer toque, porque los navegadores no dejan reproducir audio solo. Se pausa con la pestaña oculta y el bucle se funde con su comienzo para que no se note el salto. **No lo escuché:** lo elegí por el nombre y porque el volumen es parejo.

### Mi opinión sobre el sonido
Bien hecho ayuda: una playa que «suena» convence más. Mal hecho, ahuyenta. Por eso va **apagado por
defecto** y nunca suena solo. Lo dejaría así. Si te gusta, el siguiente paso sería una invitación chica
«🔈 ¿Escuchar la playa?» la primera vez que alguien baja a la pizarra, en vez de un botón que pocos ven
(sin emoji: con el ícono del parlante).

---

## 1. 🔧 Errores que hay que corregir primero

1. **El HTML base todavía dice Chile.** `index.html` tiene `lang="es-CL"`, y el título y la descripción dicen «Pichilemu, Chile». Ahí es donde lo leen Google y WhatsApp cuando se comparte el enlace. Hay que cambiarlo a Praia da Ferrugem (Brasil), con el idioma según la selección (`es`, `pt-BR` o `en`).
2. **Ninguna página tiene su propio título.** Todas las pestañas dicen lo mismo. Falta `document.title` por ruta (por ejemplo «Softboard 244 cm · Quila Surf Club»), y también la descripción y la imagen al compartir (`og:image`).
3. **Iluminación «Noche», versión 1:** la capa también oscurece los botones rojos y el texto blanco del titular, así que queda un poco apagada. La versión 2 correcta pasa los colores de Tailwind a variables CSS, para que cada tema tenga su propia paleta (los botones siguen vivos y el texto más claro), y pinta el cielo de la portada de noche (luna y estrellas) en vez de solo teñirlo.
4. **Iluminación en el celular:** no lo revisé. El menú está en la barra superior y en celular esa barra va dentro del menú hamburguesa; hay que confirmar que el selector y el botón de sonido aparecen ahí.
5. **Celular con la pizarra nueva:** la reorganización es para 1024 px o más. En celular el orden es el de siempre, pero no lo volví a revisar con capturas.

## 2. 🎨 Portada

- **Ficha de la tabla elegida en el rack:** el texto del centro («244 × 57 cm, 88 L…») flota entre la foto y el botón. Esta ficha debería usar el mismo formato que «La tabla del día»: nombre, medidas en filas y precio.
- **Cajas «El rack completo» y «Tu estatura»:** tienen alturas distintas y no comparten el borde superior. Igualarlas o unirlas en una sola barra.
- **Buscador «Quiero arrendar una tabla de tipo cualquiera»:** bien como idea, pero solo con tablas se ve vacío. Podría mostrar cuántas tablas calzan («7 tablas») antes de apretar.
- **Pizarra:** la línea de leyenda del final y la de las flechas siguen siendo texto largo. Se podrían convertir en símbolos explicados al pasar el mouse.
- **«Antes de ir»:** la leyenda «Antes de ir» tapa la casa de la foto. Es la única caja blanca sobre una foto en toda la portada.
- **Reglas claras (Qué incluye / Qué traer / Dónde y cuándo):** son tres columnas de lista con ✓, lo más genérico que queda en la portada. Podrían ser objetos: una bolsa de playa con lo que traer y el comprobante con lo que incluye.
- **«Lo que más nos preguntan»:** es un acordeón estándar. Se acepta, pero podría ir pegado a la pizarra como notas de papel.

## 3. 🎨 Páginas interiores

- **/tablas:** el filtro y el asistente de litros son dos cajas grandes seguidas, y el amarillo del asistente pesa mucho. Unirlos en una sola barra con la estatura, y que el asistente se abra al elegir «¿Qué tabla me corresponde?».
- **Tarjetas del catálogo:** con `object-cover`, las fotos verticales (fish, mid 229) quedan cortadas en nariz y cola. Para esas convendría la foto desenfocada de fondo, igual que en la ficha.
- **Ficha de tabla:** buena. Falta un calendario visual de disponibilidad (los días libres u ocupados de esa unidad), que es lo primero que busca alguien que arrienda.
- **/escuela:** bien, el camino con temario funciona. Falta lo que hace decidir: fotos reales de una clase, qué pasa en los 90 minutos (llegada, teoría en la arena, agua, cierre) y el nivel de inglés o portugués del instructor.
- **/nosotros:** la columna de texto termina mucho antes que la foto y deja un hueco a la izquierda.
- **/club:** los carnés quedaron bien. La calculadora de días funciona, pero sus barras son genéricas; podría usar el quiver a escala como en el carrito.
- **/reservar:** el formulario de la izquierda sigue siendo genérico, aunque el comprobante de la derecha quedó bien. Ideas: elegir la tabla con el rack visual en vez de una lista desplegable, y las fechas con un calendario en vez del campo de fecha del navegador.
- **/contacto:** bien. Si el negocio existe algún día, va un mapa real.
- **/preguntas-frecuentes y legales:** sobrios, bien así.
- **/creditos:** es una lista larga sin agrupar por página; se ordenaría por sección (Portada, Rack, Escuela…).

## 4. ➕ Lo que tiene un sitio real de arriendo o escuela de surf y a este le falta

1. **Calendario de disponibilidad** por tabla y por clase (hoy solo hay un aviso de texto).
2. **Medios de pago de Brasil:** **Pix** (el pago más usado allá), tarjeta y efectivo. Basta con mostrarlos; no hace falta cobrar.
3. **Política clara de daños y depósito** (la garantía con documento ya está), y qué pasa si el mar está cerrado (reprogramación). Está en la sección de preguntas frecuentes, pero conviene que se vea en la ficha y en reservar.
4. **Fotos reales del local, del equipo y de clases.** Pendiente para cuando exista el negocio; hoy hay fotos de referencia.
5. **Reseñas** (Google o TripAdvisor). Se descartaron con razón por ser una demo, pero hay que dejar el espacio pensado.
6. **Instagram** o una galería de alumnos: muy usado en surf.
7. **Gift cards** y paquetes de varias clases o días.
8. **Grupos y empresas** (colegios, despedidas, eventos).
9. **Guía de tallas de lycra y escarpines.**
10. **Aviso de cookies o LGPD** si se agrega analítica.
11. **Datos legales del negocio** en el pie (razón social y CNPJ) cuando exista.
12. **Accesibilidad:** está cuidada (contraste, foco, `aria`). Falta probarla con lector de pantalla y teclado en el carrito y en el mostrador.

## 5. ⚙️ Técnico

- **JS total:** unos 836 KB sin comprimir (el principal pesa 328 KB y `ui` 192 KB). Se podría dividir más: el panel y el mostrador ya van aparte.
- **Audio:** pesa 2,6 MB, pero solo se descarga al encenderlo. Bien.
- **Animaciones:** la portada (lienzo), la ola y las sombras CSS de las palmeras van todas juntas. Las sombras animadas ahora son 2 imágenes dentro de la pizarra; hay que confirmar con Twitch abierto que no se traba.
- **Títulos y SEO:** ver el punto 1.
- **Commit del 16-nov:** todo está subido a `main` y Render publica solo.

## 6. Orden que propongo para la próxima sesión

1. Corregir `index.html` (Brasil) y poner títulos por página.
2. Probar en celular la iluminación, el sonido y la pizarra.
3. Iluminación versión 2, con variables CSS y cielo de noche en la portada.
4. Calendario de disponibilidad en la ficha.
5. Ficha del rack con el mismo formato que «La tabla del día», y unir la estatura con el rack.
6. Formulario de /reservar con el rack visual y un calendario.
7. Pix y medios de pago visibles.
