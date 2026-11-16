# Para revisar antes de subir

Todo lo que está hecho pero **sin commitear**. Marca con `x` lo que esté bien; lo que no, anótalo
debajo del punto y se corrige. Cuando todo esté marcado, se sube a Render y esta lista se vacía.

Servidor local: `npx vite --port 5199` → http://localhost:5199/
Cambiar tema: botón del sol/luna en la barra de arriba (día, atardecer, noche, neón).

## Temas (día, atardecer, noche, neón)

- [ ] Noche y neón cambian TODO el sitio a oscuro (no solo una capa encima); se lee todo
- [ ] Portada: en cada tema el cielo, el mar, la arena y las palmeras tienen su luz (sol poniéndose, luna y estrellas, sol neón)
- [ ] Panel `/admin` y `/mostrador` siempre se ven de día, aunque el sitio esté en noche
- [ ] Ola del surfista (rehecha 16-nov noche): gradación de color con contraste (no un velo); el surfista con la misma luz que el agua donde está; destellos del sol/luna en la espuma; neón con espuma lavanda y luz rosa desde arriba
- [ ] «Antes de ir» (y `/contacto`): la foto se ve tal cual en los 4 temas, sin tinte
- [ ] Espuma de arriba de la ola (donde llega la arena): ya no queda blanca de mediodía en noche/neón
- [ ] «Antes de ir»: los números en círculos se leen bien en los 4 temas (en la foto y en la lista)

## Sombras de palmera

- [ ] Son las mismas de Render (posición, tamaño, vaivén), pero ahora siguen por la arena
- [ ] En noche y neón la sombra de la arena se ve oscura, como sombra (no de otro color)
- [ ] En celular quedan recortadas a la pizarra (si no, subían hasta el buscador)

## Transición entre páginas

- [ ] Al hacer clic no hay destello de la página anterior
- [ ] Cuando la ola se va, la página nueva ya está entera (sin aparecer de golpe ni a pedazos)
- [ ] Se siente continua: sube, tapa, sigue de largo
- [ ] Sonido de ola al cambiar de página = la «D» (ola del mismo ambiente de playa, 2,4 s) con desvanecimiento suave al final; el ambiente baja mientras pasa (solo con el sonido encendido)

## Catálogo de tablas

- [ ] Tarjetas: la tabla al lado del monigote es una silueta plana sin contorno, del mismo color que él en cada tema
- [ ] Ya no se corta la tabla por abajo (revisar en neón)
- [ ] Encabezado de `/tablas`: las 13 tablas como pictogramas planos (sin monigote); al pasar el cursor la tabla toma el color de Reservar
- [ ] Neón: tablas y monigote rosados (color de Reservar) y más transparentes, arriba y en cada tarjeta; arriba la del cursor queda entera
- [ ] La ficha de cada tabla (comparación contigo) también quedó plana: ¿te gusta así o la prefieres con color?

## Sonido y barra superior

- [ ] Volumen: la pastilla sale del botón y se alarga; el nivel se recuerda al volver
- [ ] La barra de arriba nunca corta un dato a medias (si no cabe, lo esconde entero)

## Otros

- [ ] Al compartir el link (WhatsApp, etc.) sale la imagen de Quila y dice Brasil
- [ ] Cada página tiene su propio título en la pestaña del navegador
