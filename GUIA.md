# Guía para mantener el blog

Notas para mí: cómo escribir, previsualizar y publicar. El sitio se hace con [Hugo](https://gohugo.io) y se publica en [GitHub Pages](https://pages.github.com).

Este archivo es el resumen. La guía completa, con figuras, ejemplos y glosario, es `Guia-actualizar-blog.pdf` (se genera con `typst compile Guia-actualizar-blog.typ`). Cuando aquí o en los comentarios del código dice «guía PDF, §6», es el capítulo 6 de ese PDF.

## Palabras que se repiten en esta guía

| Palabra | Qué es |
|---|---|
| **Entrada** | Una nota, un cuento, una opinión o una reseña: un archivo `.md`, o una carpeta con `index.md` y sus imágenes. |
| **Encabezado** | Las líneas entre los dos `---` al principio de un `.md`: título, fecha y opciones (`draft: true`, `imagen: …`). |
| **Borrador** | Una entrada o un álbum con `draft: true`. Se ve en tu computador con `hugo server -D`, pero no se publica. |
| **Sección** | Cada parte del menú (Notas, Cuentos, Opiniones, Fotos): una carpeta de `content/` con su `_index.md`. |
| **Álbum** | Una carpeta de `content/fotos/` con su `index.md` y sus fotos. |
| **Bloque de una foto** | Las líneas de `resources:` que empiezan con `- src: "foto.jpg"`: el título, la descripción y las opciones de esa foto. |
| **Bloque de `style.css`** | Cada parte numerada de ese archivo. El índice está al principio. |
| **Variable** | Un nombre que empieza con `--`, como `--cambio-pagina`. Se define una vez, al principio de `style.css`, y al cambiarla cambia todo lo que la usa. |
| **Plantilla** | Un archivo `.html` de `layouts/`: decide cómo se arma la página. |
| **Etiqueta** (*shortcode*) | Algo como `{{< foto … >}}` dentro del texto: Hugo lo cambia por un pedazo de página ya armado. |
| **Visor** | La pantalla donde una foto se ve en grande al tocarla. |

## Estructura

```
content/                 lo que escribes
  _index.md              texto de la portada
  acerca.md              página «Acerca»
  como-citar.md          página «Cómo citar»
  posts/                 notas de matemáticas y computación
  cuentos/
  microcuentos/          la hoja que parece en blanco (enlace en Cuentos)
  opiniones/
  resenas/               reseñas (enlace en Opiniones)
  fotos/<álbum>/         un álbum por carpeta: index.md + las fotos
layouts/                 plantillas (sin tema externo)
static/css/style.css     toda la apariencia
static/js/sitio.js       lo que se mueve: tema, idioma, álbumes, visor
static/fonts/            la letra del blog
static/img/              imágenes sueltas (fotos ocultas del inicio)
i18n/                    frases fijas en cada idioma
archetypes/              lo que trae escrito una entrada nueva
herramientas/            el programa que crea la letra
hugo.toml                configuración: idiomas, menú, nombre
.github/workflows/       construye y publica el sitio en cada push
```

## 1. Instalar Hugo (una vez)

Hace falta **Hugo 0.130 o más reciente**, en su versión *extended* (GitHub publica con la 0.131.0; es la misma que tengo instalada).

```bash
hugo version                     # comprobar
sudo snap install hugo           # o descarga el .deb/.tar.gz de https://github.com/gohugoio/hugo/releases
```

El paquete de `apt` en Debian 12 es demasiado viejo; en Ubuntu 24.04 sirve.

## 2. Ver el blog en tu computador

```bash
cd ~/notes/myblog
hugo server -D        # -D muestra también los borradores
```

Abre http://localhost:1313. Cada vez que guardas un archivo la página se recarga.

Si cambiaste algo del diseño (menú, botones, letra) y unas páginas salen nuevas y otras viejas, detén el servidor (Ctrl+C) y arráncalo así, para que las rehaga todas:

```bash
hugo server -D --disableFastRender
```

## 3. Escribir una entrada nueva

```bash
cd ~/notes/myblog
hugo new content posts/teorema-de-perron.md          # nota
hugo new content cuentos/la-ultima-estacion.md       # cuento
hugo new content opiniones/sobre-frankenstein.md     # opinión
hugo new content fotos/villa-de-leyva/index.md       # álbum: luego copia las fotos a esa carpeta
```

Abre el archivo en tu editor, escribe debajo de la segunda línea `---` y cambia `draft: true` a `draft: false` cuando quieras publicarlo.

Mientras escribes, deja corriendo `hugo server -D` y mira http://localhost:1313: la página se actualiza cada vez que guardas.

### En inglés

La versión en inglés es otro archivo con el mismo nombre y `.en` antes de `.md`:

```
content/cuentos/el-ultimo-renglon.md      ← español  (sneikf.github.io/cuentos/...)
content/cuentos/el-ultimo-renglon.en.md   ← inglés   (sneikf.github.io/en/cuentos/...)
```

Para un álbum: `index.md` e `index.en.md` en la misma carpeta (las fotos se comparten).
No es obligatorio traducir todo: si una entrada no tiene versión en inglés, simplemente no aparece en `/en/`.

### Matemáticas, teoremas y fotos

- Fórmulas (en `posts/`): `$x^2$` en línea, `$$ ... $$` en bloque. Ya existen `\R`, `\N`, `\Z`, `\Q`, `\C`. En otra sección, agrega `math: true` al encabezado.
- Teoremas: `<div class="teorema">`, `<div class="definicion">` o `<div class="prueba">`, con una línea en blanco después de abrir y antes de cerrar.
- Índice en entradas largas: `toc: true` en el encabezado.
- Fotos: la que se llame `portada.jpg` es la portada del álbum. Los pies de foto van en `resources:` (mira `content/fotos/ejemplo-album/`). Antes de agregarlas, quítales los metadatos (pueden tener tu ubicación) y redúcelas:

  ```bash
  mogrify -auto-orient -strip -resize '2400x2400>' -quality 85 *.jpg   # ImageMagick, trabaja sobre copias
  ```

### Portada

La frase del inicio se configura al principio de `content/_index.md` (y de `_index.en.md` para inglés):

```yaml
subtitulo: "Matemáticas, computación, cuentos y fotos"
imagen: "img/inicio.jpg"           # opcional: imagen debajo (archivo en static/img/)
```

### Fotos ocultas (inicio, secciones y entradas)

Fotos invisibles a los lados del texto que aparecen a color al pasar el mouse. Van en la lista `fotos:` del encabezado de `content/_index.md` (inicio), del `_index.md` de una sección (por ejemplo `content/opiniones/_index.md`) o de cualquier entrada. Puedes poner las que quieras: se alternan izquierda, derecha, izquierda… y se reparten de arriba abajo del texto.

```yaml
fotos:
  - "img/yo-index-1.JPG"     # en static/img/
  - "ventana.jpg"            # en la carpeta de la entrada o de la sección
  - src: "calle.jpg"         # con opciones (todas opcionales)
    posicion: "centro-derecha"  # atajo: arriba-, centro- o abajo- + izquierda o derecha
    lado: "derecha"          # "izquierda" o "derecha" (manda sobre posicion)
    altura: "centro"         # "arriba", "centro", "abajo" o un número de 0 a 100
    distancia: "5rem"        # separación con el texto (2rem si no)
    ancho: "14rem"
    forma: "1 / 1"
    giro: -4                 # inclinación en grados
    girar: "derecha"
```

Cada reseña en borrador (`content/resenas/`) trae un ejemplo distinto de estas opciones. Si `index.en.md` no tiene `fotos:`, usa las del español; con `fotos: []` no lleva ninguna. No funciona en Fotos ni en Microcuentos, que ya ocupan todo el ancho. Plantilla: `layouts/partials/fotos-ocultas.html`; tamaño y posición: bloque 7 de `style.css` (`.foto-oculta`). Detalles en la guía PDF, §8.

### Imagen junto al título (opiniones, cuentos o notas)

Convierte la entrada en carpeta, pon la imagen al lado del `index.md` y agrega una línea al encabezado:

```yaml
---
title: "Caminar la ciudad"
imagen: "calle.jpg"
girar_imagen: "derecha"   # solo si la foto sale acostada
---
```

El título y la fecha quedan a la izquierda y la imagen a la derecha (en el celular, la imagen va debajo del título).
Ejemplos, los dos en borrador: `opiniones/caminar-la-ciudad/` y `cuentos/observe/` (imagen en el título y en el texto).

### Imágenes dentro de una entrada

Convierte la entrada en carpeta (`content/posts/mi-nota/index.md`) y pon las imágenes al lado del `index.md`.

**Imagen sola, centrada:**

```markdown
![Descripción para lectores de pantalla](foto.jpg "Pie de foto opcional")
```

**Imagen con descripción** (texto a la izquierda en 1/4, imagen a la derecha en 3/4):

```markdown
{{< foto src="atardecer.jpg" titulo="Atardecer en Monserrate" >}}
Aquí va la descripción. Puede tener **negritas**, *cursivas*
y varios párrafos.
{{< /foto >}}
```

En el celular la imagen queda arriba y la descripción debajo.

Cada `{{< foto … >}}` necesita su `{{< /foto >}}`; si no lleva texto, ciérrala en la misma línea: `{{< foto src="foto.jpg" />}}`. Si no, Hugo da el error *shortcode "foto" must be closed or self-closed* (el número tras `index.md:` es la línea de la etiqueta abierta). Comentar el cierre con `<!-- -->` no sirve: Hugo lee las etiquetas aun dentro de comentarios.

### Qué tipos de álbum hay

Sin ninguna de estas líneas, el álbum es **normal**: una foto debajo de otra, numeradas (Lámina I, II, III…).

| En el encabezado | Cómo se ve | Ejemplo (en `content/fotos/`) |
|---|---|---|
| (nada) | Una foto debajo de otra | `museos-pleonasmo`, `costa` |
| `secuencia: true` | Una fila de tres fotos que se recorre con ‹ › | `montana` |
| `secuencia: "una"` | Una sola foto a la vez, con su texto debajo | `nuevo-album` |
| `muro: 6` o `muro: 9` | Seis o nueve fotos por página, en filas de tres | — |
| `triptico: true` | Tres fotos verticales a la vez, en grande; ↑ a la izquierda y ↓ a la derecha | `triptico` (borrador) |
| `anuario: true` | Doce ventanas, una por mes | `anuario` |

### Álbum en trípticos

Con `triptico: true` el álbum es una tira de trípticos, uno debajo de otro: tres fotos verticales lado a lado, en grande, con un título y un texto arriba. La flecha **↓ (a la derecha)** sube la tira y trae el siguiente; la **↑ (a la izquierda)** la baja y trae el anterior (también ↑ ↓ del teclado). Después del último vuelve el primero.

```yaml
draft: true                # borrador: no se publica
triptico: true
formato: "800x1300"        # forma de cada panel, ancho×alto
portada_triptico: 1        # qué tríptico es la portada en la página Fotos (1 = I, 2 = II…)
texto_triptico: "arriba"   # "arriba", "abajo" o "separado" (título arriba, texto abajo)
resources:
  - src: "IMG_0158.JPG"    # 1.ª foto del tríptico I: lleva su título y su texto
    title: "Título del primer tríptico"
    params:
      descripcion: "Texto que acompaña a las tres fotos."
  - src: "IMG_0175.JPG"
  - src: "IMG_0177.JPG"
  - src: "IMG_0311.JPG"    # 1.ª foto del tríptico II
    title: "Título del segundo tríptico"
    params:
      texto_triptico: "abajo"   # solo en este tríptico, el texto va debajo
      descripcion: "Otro texto."
  - src: "IMG_0327.JPG"
  - src: "IMG_0329.JPG"
```

- Las fotos van **de tres en tres**, en el orden de `resources:`. El título y el texto de cada tríptico son los de su **primera** foto.
- **Título y texto:** lo eliges tú con `texto_triptico`: `"arriba"` (los dos encima; sin la línea, así), `"abajo"` (los dos debajo) o `"separado"` (el título encima y el texto debajo). En el encabezado, para todos; en `params` de la primera foto de un tríptico, solo para ese. En el borrador: I arriba, II abajo, III separado.
- **Espacio arriba y abajo, simétrico:** el mismo entre el título y el tríptico que entre el tríptico y el enlace al álbum vecino: `--aire: 6vh` en `.laminas:has(> .triptico)` (bloque 13c). Al abrir se ven título, fotos y texto, y el enlace queda justo fuera de la pantalla. `espacio:` en el encabezado los cambia a los dos por igual.
- **Fotos y flechas fijas:** al cambiar de tríptico no se mueven. Cada tríptico reserva el espacio del texto más alto de arriba y de abajo; si el álbum mezcla opciones, reserva los dos lados.
- **Velocidad:** el paso de un tríptico a otro dura `--cambio-pagina`, lo mismo que el cambio de página. Los dos trípticos se deslizan a la vez y se funden.
- **Tamaño:** `--tamano: 0.7` (70 % de la pantalla casi completa; `1` = toda, `0.5` = la mitad), en el bloque 13c de `style.css`.
- **Portada en la página Fotos:** si no hay portada propia, es el tríptico que elijas con `portada_triptico`, con sus tres fotos en un solo marco.
- Ejemplo: `content/fotos/triptico/` (**borrador**, con nueve fotos de prueba de la Montaña). Plantilla: `layouts/partials/triptico.html`; movimiento: `sitio.js`, parte «Trípticos». Detalles en la guía PDF, §6.

### Fotos de un álbum con descripción

En el encabezado del `index.md` del álbum, cada foto puede llevar un minititulo (`title`) y una descripción (`descripcion`):

```yaml
resources:
  - src: "portada.jpg"
    title: "Cerros al amanecer"
    params:
      descripcion: "Primera luz sobre los cerros orientales."
  - src: "foto-2.jpg"
    title: "Mediodía"
    params:
      descripcion: |
        Una descripción más larga.

        Con varios párrafos.
  - src: "foto-3.jpg"        # sin título ni descripción: sale sola y centrada
```

En la sección Fotos, los álbumes aparecen regados y en orden aleatorio (cambia cada vez que publicas). Cada uno muestra su portada (la foto llamada `portada.jpg`, o la primera) con el título del álbum encima. Los tamaños y giros se ajustan en el CSS, en las reglas `.album:nth-child(...)`.

**Descripción a la derecha:** dentro de `params` agrega `lado: "derecha"`. Sin esa línea, la descripción va a la izquierda. En las entradas, la etiqueta también lo acepta: `{{< foto src="…" titulo="…" lado="derecha" >}}`.

**Secuencia (muchas fotos de lo mismo):** agrega `secuencia: true` en el encabezado del álbum. La descripción va arriba y debajo una fila de tres fotos con botones ‹ ›: con › entra una foto nueva por la derecha y se conservan las dos anteriores; es circular: después de la última vuelve la primera. Al tocar una foto, la fila entera crece hasta el ancho de la ventana, con las mismas tres fotos y el mismo paso a color; se cierra con otro clic, ✕ o Esc. El orden es el de los nombres de archivo (`01.jpg`, `02.jpg`, `03.jpg`…): para agregar más fotos, cópialas con el número siguiente. El título y la descripción de la secuencia son los de la primera foto. Así está `content/fotos/montana/`.

- `ampliar: false` en el encabezado (en `index.md` y en `index.en.md`): la fila no se amplía. Montaña tiene `ampliar: true` y `pasar_fotos: true`.
- Al pasar el mouse por cualquier foto, o por ‹ ›, toda la fila pasa a color a la vez (lo que tarda es `--gris-a-color`).
- `espacio: 0.5` en el encabezado acerca la frase y las fotos; `1` deja las fotos casi solas en la ventana.

**Muro (varias fotos por página):** agrega `muro: 6` (dos filas de tres) o `muro: 9` (tres filas de tres) en el encabezado del álbum, en `index.md` y en `index.en.md`. Con ‹ › se pasa de página y cada foto se funde con la siguiente en su lugar. En el celular van dos por fila, seis por página. La frase de arriba es la descripción de la primera foto.

- `ampliar: false`: las fotos no se abren al tocarlas.
- `ampliar: true`, o sin esa línea: se abren en el visor (con `pasar_fotos: true`, con las miniaturas de las vecinas debajo).
- Al pasar el mouse por cualquier foto, todo el muro pasa a color a la vez (lo que tarda es `--gris-a-color`).
- Para separar o acercar la frase y las fotos, cambia `espacio: 1` en el encabezado del álbum (mira [Espacio entre el texto y las fotos](#espacio-entre-el-texto-y-las-fotos)).

Las fotos se numeran solas (Lámina I, II, III…) en orden alfabético por nombre de archivo; para cambiar el orden, renómbralas (`01-cerros.jpg`, `02-mediodia.jpg`…).
En cualquier imagen (menos en un álbum con `ampliar: false`), el clic abre el visor (lupa para acercar, pantalla completa y Esc para cerrar).

**Pasar de una foto a otra con la foto ampliada:** por defecto no se puede. Para permitirlo en un álbum, agrega esta línea en el encabezado de su `index.md`:

```yaml
pasar_fotos: true
```

Entonces aparecen las flechas ‹ › y sirven ← → del teclado. En una fila de tres, la fila ampliada se recorre igual que la normal; en un muro se ven las miniaturas. La versión en inglés usa lo mismo que el español. También sirve en una entrada con varias fotos.

### Citas: canciones, poemas y libros

Dentro de una entrada:

```
{{< cita autor="Marta Gómez" obra="Título" >}}
primer verso // segundo verso

verso de la segunda estrofa // otro verso
{{< /cita >}}
```

Cada `//` (o cada salto de línea) es un renglón nuevo y una línea en blanco separa estrofas o párrafos; para un libro, escribe el párrafo seguido. `autor` y `obra` son opcionales; el autor sale a la derecha, debajo del texto, con la letra de los títulos y más grande. Con `columnas="2"` las estrofas se reparten en dos columnas (mitad y mitad) sin partir estrofas ni cortar versos; en el celular quedan una debajo de la otra (así está la canción de Montaña). `{{< cancion >}}`, el nombre anterior, sigue funcionando igual. Lógica en `layouts/partials/cita.html`; estilos en el bloque 22 de `style.css`. Una canción que se deja en su idioma original no se copia en `index.en.md`: basta con escribir `{{< texto-original >}}` y la versión en inglés muestra el contenido de `index.md`. Detalles en la guía PDF, §5.

### Microcuentos

En Cuentos, en la esquina superior derecha, está el enlace **Microcuentos**: una hoja que parece en blanco, donde cada microcuento aparece al pasar el mouse (o al tocarlo). Cada uno es una carpeta:

```
hugo new content microcuentos/la-lluvia/index.md
```

`title` es opcional. `date` ordena la hoja: el más reciente queda de último, abajo. Con `ocultar_fecha: true` la fecha no se muestra. Las imágenes van en la misma carpeta y se insertan con `![](foto.jpg)`. Apariencia: bloque 17 de `style.css`. Si un microcuento nuevo no aparece, reinicia `hugo server`. Detalles en la guía PDF, §4.

### Reseñas

En Opiniones, en la esquina superior derecha, está el enlace **Reseñas** (y en Reseñas, el enlace **Opiniones** para volver). A diferencia de los microcuentos, cada reseña es una entrada normal, con su propia página, como una opinión:

```
hugo new content resenas/nombre-del-libro/index.md
```

La plantilla (`archetypes/resenas.md`) trae `obra` y `autor` como recordatorio; el título, la descripción, las etiquetas y la imagen junto al título funcionan igual que en Opiniones. Para la versión en inglés, `index.en.md` en la misma carpeta. El enlace lateral se configura en `layouts/_default/list.html` y la marca del menú en `layouts/partials/nav.html`. Si una reseña nueva no aparece, reinicia `hugo server`.

### Álbum anuario

Con `anuario: true` en el encabezado, el álbum es una cuadrícula de doce ventanas, una por mes (6 por fila; 3 en el celular), en el orden de los bloques. Solo la ventana del mes actual está a color y se abre: al pasar el mouse se corre hacia arriba (1.ª fila) o hacia abajo (2.ª fila) y deja ver la foto de debajo; un clic la abre en el visor. Las otras once quedan en grises y cerradas. El mes lo toma el navegador de quien visita (`sitio.js`, parte «Anuario»), así que cambia solo cada mes sin volver a publicar. Cada casilla es un bloque de `resources:`:

```yaml
anuario: true
resources:
  - src: "foto-01.jpg"           # la foto de debajo
    title: "Enero"               # no se ve; lo leen los lectores de pantalla
    params:
      criatura: "ventana-01.jpg"   # la imagen de encima (la ventana)
      simbolo: "Ene"               # va al lado de la casilla
      mes: 1                       # qué mes es: 1 = enero … 12 = diciembre
      abre: "abajo"                # opcional: "arriba" o "abajo"
```

Portada en la página Fotos (en cualquier álbum): `portada_forma: "circulo"` (redonda, sin marco), `portada_oculta: true` (invisible hasta pasar el mouse) y `portada_ancho: "8rem"` (tamaño). Con `portada: "portada-en.svg"` eliges qué imagen es la portada; así cada idioma puede tener la suya (el Anuario usa `portada.svg` en español y `portada-en.svg` en inglés). Con `titulo_imagen: "portada.svg"` (cualquier imagen de la carpeta) esa imagen reemplaza el título en la página del álbum, en grises hasta pasar el mouse (así está el reloj del Anuario). Con `ocultar_fecha: true` no se muestra la fecha, y con `alinear_titulo: "centro"` la imagen queda centrada. Las portadas redondas nunca quedan juntas (entre cada par van al menos dos normales) y siguen saliendo al azar. Ejemplo: `content/fotos/anuario/` (borrador, con imágenes de prueba). Plantilla: `layouts/partials/anuario.html`; apariencia: bloque 23 de `style.css` (`--columnas`, `--recorrido`, duración del movimiento). Detalles en la guía PDF, §6.

**El reloj del Anuario:** es un dibujo con los doce meses, desordenados a propósito, doce rayitas alrededor, sin círculo, y una aguja de coser cuya punta señala el mes de hoy. Sale en la página Fotos y arriba del álbum, en lugar del título. La aguja se mueve sola cada mes: usa la fecha del computador de quien visita (`sitio.js`, parte «Anuario»).

- Tamaño en la página Fotos: `portada_ancho: "11rem"` en el encabezado del álbum.
- Tamaño arriba del álbum: `width` de `h1.titulo-imagen svg`, en `style.css`.
- **Orden de los meses:** el reloj copia el de los cuadros. Para cambiarlo, mueve los bloques enteros de `resources:` en `index.md` y en `index.en.md`: el primero va arriba y los demás, como las agujas del reloj. Dos bloques separados por seis puestos quedan opuestos (así están octubre y diciembre). Enero va siempre junto a diciembre. Cada bloque lleva su `mes:` (1 = enero … 12 = diciembre).
- Nombres de los meses: el `simbolo` de cada bloque.
- Qué tan tenue se ve: `opacity: 0.5` en `.reloj-rayas, .aguja-mes, .reloj-meses text`, y `0.85` para el mes de hoy (`.mes-de-hoy`), en el bloque 23 de `style.css`. Al pasar el mouse se resalta.
- En la página Fotos queda siempre debajo de las demás portadas.

### Portadas en SVG

Un álbum puede tener de portada un `portada.svg` (vectorial): se ve nítido a cualquier tamaño, admite transparencias y se edita en Inkscape. Si hay un `portada.svg`, manda sobre `portada.jpg` o `.png`. Convierte los textos en trazos (Inkscape: *Trayecto → Objeto a trayecto*) para que se vean igual en todos los computadores, o déjalos como texto con `font-family="Caveat"` o `"Kalam"`: si el SVG tiene textos, se pone dentro de la página y usa la letra del blog (así está el reloj del Anuario). Así están el Anuario y «Máquinas y sombras». Detalles en la guía PDF, §6.

### Pie de página

Va en una sola línea y no se ve al llegar al final: hay que seguir bajando. Cuánto más, lo dice `--bajar-pie: 60vh`, al principio de `static/css/style.css` (`100vh` lo aleja más; `0vh` lo deja justo al final). Su tamaño es `font-size: 1.2rem` en `footer.sitio`.

Tu nombre lleva a la dirección de `perfil` en `hugo.toml`.

### Espacio entre el texto y las fotos

Cada álbum tiene su propio espacio. En el encabezado de su `index.md`, escribe una línea con el número que quieras:

```yaml
espacio: 1.5
```

| Escribe | Resultado |
|---|---|
| `1` (o sin la línea) | el espacio normal |
| `1.5` | la mitad más |
| `2` | el doble |
| `0.5` | la mitad |

Sirve en todos los tipos de álbum y solo cambia ese álbum. Mueve el espacio entre el título o la descripción y las fotos (como «Despierto…» en Montaña), entre una foto y la siguiente, y después de la última. La versión en inglés usa el mismo número, a menos que `index.en.md` tenga el suyo.

Para cambiar de una vez los álbumes que no tienen esa línea: `--espacio`, al principio de `static/css/style.css`.

### Opciones de cada foto de un álbum

Dentro del bloque de cada foto en `resources:` (en `index.md` y también en `index.en.md`):

```yaml
resources:
  - src: "IMG_0803.JPG"      # a qué foto se refiere (nombre exacto del archivo)
    title: "Cazadores"       # minititulo
    params:
      descripcion: "…"       # descripción
      lado: "izquierda"      # texto a la izquierda o "derecha"; en una fila, lo pone al lado
      fila: 1                # fotos seguidas con el mismo número van en la misma fila
      orden: 1               # fuerza el puesto (casi nunca hace falta: ver abajo)
      girar: "derecha"       # enderezar: "derecha", "izquierda", "180" o "no"
      alinear_texto: "centro" # altura del texto junto a la foto: "arriba", "centro" o "abajo"
```

- **Orden:** las fotos salen en el orden de sus bloques en `resources:`; las que no tienen bloque van después (por nombre) y la portada siempre al final. Para mover una foto, mueve su bloque entero; si solo cambias el `src`, intercambias los textos, no las fotos.
- En el encabezado del álbum: `alinear_titulo: "centro"` o `"derecha"` (el subtítulo sigue al título) y `solo_numeros: true` («IV» en vez de «Lámina IV»).
- `firma: false` en el encabezado del álbum: sus fotos se ven y se descargan sin firma (así está Montaña). En el bloque de una foto: solo esa.
- Nota «Secuencia de N fotos…»: el texto está en `[secuencia]` de `i18n/es.toml` y `i18n/en.toml` (todos los álbumes); en un solo álbum, `nota_secuencia: "Mi texto"` en su encabezado, o `nota_secuencia: false` para quitarla.
- «Descargar» y el crédito aparecen solo al abrir la foto en el visor.

Detalles y ejemplos en la guía PDF, §6.

### Colores

Están al principio de `static/css/style.css`. Los del modo oscuro van justo debajo, repetidos en dos bloques: cambia ambos.

| Variable | Qué pinta |
|---|---|
| `--papel` | el fondo |
| `--grafito` | el texto |
| `--grafito-fuerte` | los títulos |
| `--tenue` | fechas, notas y los botones de arriba |
| `--trazo` | líneas y bordes |

Las fotos se muestran en grises y recuperan el color al pasar el mouse. Para dejarlas siempre a color, borra `filter: grayscale(1) contrast(1.05);` en la regla `img`.

### Velocidades

También al principio de `style.css`. Más alto = más lento.

| Variable | Qué mide | Ahora |
|---|---|---|
| `--cambio-pagina` | el paso de una página a otra, de ES a EN, de claro a oscuro y de un tríptico a otro | `4.5s` |
| `--primera-vez` | cuánto tarda en aparecer la portada cuando es lo primero que abre el lector | `2s` |
| `--gris-a-color` | el paso de una foto de gris a color | `4.5s` |
| `--enderezar` | lo que tarda en enderezarse una portada de álbum | `1.2s` |

### Flechas

Todas las flechas del blog («← Anuario», secuencias, muro, visor y trípticos) son un mismo dibujo a mano, con el trazo de la letra: `layouts/partials/flecha.html` (`{{ partial "flecha.html" "izquierda" }}`; también `"derecha"`, `"arriba"`, `"abajo"`). Tamaño: `1.1em` en el texto y `--flecha-boton` en los botones (igual a la de «← Anuario»); grosor: `stroke-width` en `.flecha` (bloque 10 de `style.css`).

Los enlaces a la entrada o el álbum vecino («← Anuario») se ven tenues (`--tenue`, `opacity: 0.7`) y al pasar el mouse se aclaran y se subrayan: `.vecinos a` y `.vecinos a:hover`, bloque 10 de `style.css`.

### Botones de idioma y de tema

- **ES/EN:** el idioma actual va encerrado en un círculo punteado, que se dibuja a medida que cambia la página. Los puntos son `stroke-dasharray` en `.id-trazo` (largo del punto y separación).
- **Claro/oscuro:** una lámpara; al tocarla se jala la cuerda. El dibujo está en `layouts/partials/lampara.html`.
- **Qué tan tenues se ven:** `opacity: 0.6` en `.controles .idioma, .controles .boton-tema`. Al pasar el mouse suben a 1.

Todo está en el bloque 4 de `style.css`; el movimiento, en `static/js/sitio.js`.

### Letra y subrayados

- **Letra:** el texto usa Kalam y los títulos Caveat (`--letra` y `--letra-titulos` en `style.css`), servidas por Bunny Fonts desde `layouts/partials/head.html`.
- **Grano de lápiz de los títulos:** es el filtro `lapiz` de `layouts/_default/baseof.html`; para quitarlo, borra las líneas `filter: url(#lapiz);` de `style.css`.
- **Subrayados y líneas:** son dibujos guardados en variables de `style.css`: `--subrayado` y `-2`, `-3`, `-4` (enlaces: trazos derechos que se turnan y se estiran al largo de cada uno), `--subrayado-seccion` y `-2`, `-3` (menú) y `--linea-lapiz` (líneas que separan).

### Palabras tachadas

| Tachón | Cómo se escribe |
|---|---|
| Una línea | `~~así~~` |
| Dos pasadas | `<del class="doble">así</del>` |
| Rayado | `<del class="rayado">así</del>` |
| Garabato | `<del class="garabato">así</del>` |
| Con la corrección encima | `<del>mal</del><ins>bien</ins>` |

Son para palabras o frases cortas: lo tachado no se parte entre dos renglones. Lo tachado sigue en la página aunque no se lea, así que no sirve para ocultar algo. Ejemplos en `content/opiniones/palabras-tachadas/` (borrador); estilos en el bloque 25 de `style.css`.

### Ver los borradores

Un borrador es lo que tiene `draft: true` en su encabezado: se ve con `hugo server -D`, pero no se publica. Para ver la lista, en la terminal:

```bash
cd ~/notes/myblog
bash borradores.sh     # muestra la lista de borradores y la guarda en BORRADORES.md
```

La lista aparece en la terminal: los borradores van agrupados por sección, con `[es]` o `[en]`. Al final dice «Guardada también en BORRADORES.md», por si la quieres abrir con un editor. La lista no se actualiza sola, así que vuelve a correr el script cuando la quieras al día. `BORRADORES.md` está en `.gitignore`: es solo para ti.

Con `bash` delante funciona siempre. Para correrlo como `./borradores.sh` tiene que tener permiso de ejecución; si sale *Permission denied*, dáselo una vez con `chmod +x borradores.sh`.

**Los borradores no se suben a GitHub.** Antes de cada commit corre solo `ocultar-borradores.sh` (gancho `.git/hooks/pre-commit`). Ese script anota los borradores en `.git/info/exclude` y Git los ignora: en GitHub no aparecen ni sus nombres. Si toda una carpeta es borrador, se oculta entera, con sus fotos. Los archivos se quedan en tu disco. Lo que pasa a `draft: false` vuelve a añadirse en el siguiente commit. A mano: `./ocultar-borradores.sh`.

## 4. Publicar

Cada vez que quieras publicar (una entrada nueva, una corrección o fotos):

```bash
cd ~/notes/myblog
git add -A
git commit -m "Nueva entrada: el último renglón"
git push
```

GitHub construye el sitio solo. En uno o dos minutos está en https://sneikf.github.io.
El avance se ve en la pestaña **Actions** del repositorio; si sale en rojo, ahí está el error.

Para guardar un borrador sin publicarlo, déjalo con `draft: true`: no aparece en el sitio, y `ocultar-borradores.sh` lo deja fuera del repositorio (mira «Ver los borradores»).

## Autoría de fotos y textos

Todo el contenido está bajo CC BY-SA 4.0: quien lo use debe darte crédito. El blog lo deja claro de tres formas, en los dos idiomas:

- **Línea de crédito** debajo de cada foto y al final de cada entrada, álbum y hoja de microcuentos: `layouts/partials/credito.html`.
- **Firma** «© Esneider Sierra · CC BY-SA 4.0 · sneikf.github.io» en la versión grande de cada foto (la del visor y la descarga): `layouts/partials/firma.html`. Hugo borra los datos EXIF al reducir las fotos, así que esta es la forma de que el crédito viaje con el archivo.
- **Página «Cómo citar»**, enlazada en el pie: `content/como-citar.md` y `como-citar.en.md`.

Autor, licencia y dominio están en `[params]` de `hugo.toml`. Detalles en la guía PDF, §6.

## Comentarios en el código

Todos los archivos del diseño tienen comentarios en español que explican qué hace cada parte. Cada uno indica en qué capítulo de la guía en PDF (*Cómo actualizar el blog*, versión 8) se trata, por ejemplo `(Guía §8, «Página de inicio»)`. El capítulo 15 del PDF trae el mapa completo de archivos.

| Archivo | Comentario |
|---|---|
| `hugo.toml`, `i18n/*.toml` | `# hasta el final de la línea` |
| `layouts/**/*.html` | `{{/* … */}}` |
| `static/css/style.css` | `/* … */` (al principio hay un índice de sus 25 bloques) |
| `static/js/sitio.js` | `// …` o `/* … */` |

Dentro de un comentario no escribas `*/`: ahí termina el comentario.

## Licencia

Contenido bajo CC BY-SA 4.0 y código bajo MIT (ver `LICENSE`). 
