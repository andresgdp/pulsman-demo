# Pulsman · Demo "Vitrina de noche / Vitrina de día"

Propuesta visual navegable para presentar a Pulsman. **Es una demo local: no procesa pagos ni toca la tienda real.**

## Cómo abrirla

**En línea:** https://andresgdp.github.io/pulsman-demo/ (GitHub Pages; las páginas llevan `noindex` para no competir con pulsman.co en buscadores).

**En local:**

```bash
python servir.py
# abre http://127.0.0.1:5173
```

Necesita internet: las fotos se cargan desde el CDN de Shopify de pulsman.co y las fuentes desde Google Fonts. No se instaló ninguna dependencia.
No se abre con doble clic (`file://`): los módulos ES necesitan un servidor. `servir.py` corrige el tipo MIME de `.js`, que Python en Windows sirve mal.

## Qué mostrar en la presentación

1. **Hero:** la cadena es la **foto real** de la Dubai Ice, cortada en tramos y animada con física. Entrada: los eslabones se revelan desde arriba, dos frentes de luz bajan por las hebras y se encuentran en el fondo de la U con destellos. Después queda quieta, con un vaivén mínimo; al pasar el cursor se mueve con inercia y vuelve a su forma. La luz del cursor se refleja en el metal, la sombra se proyecta al lado opuesto y los destellos salen de las piedras reales del pavé.
2. **Interruptor "Noche · Él / Día · Ella"** (arriba a la derecha): la luz se abre en círculo desde el botón, la cadena se cambia por una vitrina en arco con la foto real de Pulsman Girls (con reflejo que sigue al cursor) y la tipografía pasa de pesada a ligera.
3. **Cadenas por grosor:** filtro por milímetros. A la izquierda, una vitrina fija muestra la cadena activa (foto, nombre, precio) y una varilla de oro con su **grosor a tamaño real aproximado**; en el celular cada fila lleva miniatura.
4. **Amanecer:** al bajar desde Pulseras, el scroll lleva de la noche (él) al día (ella).
5. **Ficha** (`producto.html?p=cadena-dubai-ice-65cm`):
   - El selector de pago (en línea −10%, Addi, contra entrega) actualiza el botón.
   - Están los complementos reales (dijes, envío prioritario).
   - "Agregar" hace volar la foto al carrito.
   - Debajo, los bloques que la tienda real tiene en cada ficha, rediseñados: **artistas** (14, con rol y enlace a Instagram), **precio justo** (escala de bisutería, Pulsman y joyería fina, con la pieza marcada si cae en el rango), **Sí cumplimos** (cifras y mensajes reales de clientes transcritos, sin capturas de WhatsApp ni datos personales) y **preguntas frecuentes**.
6. **Carrito:** cantidades, total con el 10% anticipado, y un checkout que explica a dónde llevará en Shopify.
7. **Pulsman Girls** (`coleccion.html?c=pulsman-girls`): toda la página en la vitrina de día.

## Qué es real y qué no

| Real (de pulsman.co) | Demo |
|---|---|
| 27 productos, precios, precios antes, disponibilidad, variantes, fotos y descripciones | El carrito vive en `localStorage` |
| Colecciones y su contenido | "Finalizar compra" abre un aviso, no un checkout |
| Reglas comerciales: 10% pagando anticipado, envío gratis, Addi en 6 cuotas, contra entrega con anticipo de $20.000 fuera de Cali | La suscripción al boletín no envía nada |
| Complementos activos de Releasit (dijes $44.500, Pulsera Gigi, envío prioritario) | La búsqueda es local |
| Artistas, número de WhatsApp y textos de campaña | |
| Bloques de ficha: artistas, precio justo, "Sí cumplimos", FAQ; las citas se transcribieron de las capturas que publica la tienda | |

**Cambios de texto propuestos** (requieren aprobación del cliente):
- Tuteo en lugar de voseo ("Elige", no "Elegí").
- Garantía unificada en **1 año**, como dicen las fichas. La colección Girls del sitio actual dice 5 años.

**Pendiente del cliente:**
- Orden real de "Más vendidos", que no es público (por eso no aparece ese atajo).
- Para la vitrina de día interactiva: un recorte con fondo transparente de una cadena fina con dije (como el de la Dubai Ice que ya se usa).
- Rango de "Precio justo": el sitio dice $150–350 mil, pero hay piezas de $399.000 (Dubai Ice, Barril Deluxe). Confirmar el rango.

## Estructura

```
index.html · coleccion.html · producto.html
assets/css/pulsman.css   tokens (noche/día), tipografía por roles, componentes, secciones
assets/js/chain.js       física + render en Canvas 2D a partir de la foto real (luz, sombra, destellos, entrada)
assets/js/rig-dubai.js   eje y piedras de la foto, generado por tools/rig_cadena.py
assets/js/proof.js       artistas, precio justo, "Sí cumplimos" y FAQ de la ficha
assets/img/dubai-ice.webp foto recortada de la cadena
tools/rig_cadena.py      saca el eje y las piedras de un PNG transparente (Pillow)
assets/js/ui.js          header, menú, carrito, búsqueda, tarjetas, revelados, transición de luz
assets/js/store.js       carrito, formato de pesos, reglas comerciales
assets/js/data.js        catálogo real extraído de pulsman.co
assets/js/home.js · collection.js · product.js
```

**Paso a Shopify (Etapa 4):**
- Cada bloque de `index.html` corresponde a una sección Liquid (`prima_*`).
- `data.js` se reemplaza por los objetos `product` y `collection`.
- `store.js` se reemplaza por `/cart/*.js`.
- El checkout es el nativo, con los mismos medios de pago.

## Datos

`assets/js/data.js` se generó con los endpoints públicos `https://pulsman.co/products.json` y `/collections/<handle>/products.json`. Si cambia el catálogo antes de la presentación, hay que volver a extraerlo.

## Accesibilidad y rendimiento

- Con `prefers-reduced-motion`: sin intro, la cadena estática y ya asentada, y el amanecer resuelto en su estado final.
- Foco visible, áreas táctiles de 44 px y `aria-live` en precio, carrito y filtros.
- Al hacer foco en la galería, se navega con las flechas.
- El canvas se pausa fuera de pantalla y con la pestaña oculta. Los eslabones se pre-renderizan una vez como sprites.
- Las imágenes llevan `srcset` del CDN de Shopify y carga diferida.
