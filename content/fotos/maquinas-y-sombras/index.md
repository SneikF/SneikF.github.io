---
title: "Máquinas y sombras"
date: 2026-11-30
# BORRADOR: se ve con  hugo server -D  pero NO se publica.
# Cuando esté listo, cambia  draft: true  por  draft: false  (aquí y en index.en.md).
draft: true
# Tablero de detective: fotos sueltas y notas clavadas con chinchetas
# (Guía §6, «Álbum tablero de detective»; partials/tablero.html).
tablero: true
# Fotos invisibles hasta pasar el mouse (las notas siguen a la vista).
fotos_ocultas: true
# Estampillas regadas por todo el tablero (pueden quedar unas encima de otras); las notas
# quedan fijas y encima.
regadas: true
# Ni las estampillas ni las notas se amplían con un clic (las notas muestran todo su texto).
ampliar: false
# Portada en la página Fotos: el botón (portada.svg, vectorial: edítalo en Inkscape o
# reemplázalo por otro portada.svg), redondo, pequeño e invisible hasta pasar el mouse.
portada_forma: "circulo"
portada_oculta: true
portada_ancho: "5rem"
# Estampillas: 01-… a 35-… son de prueba (de la 15 en adelante, detalles de las primeras).
# Reemplázalas por las tuyas (mismo nombre, o cambia src) y agrega más con otro bloque.
#   title → nombre en la estampilla   id → nombre (opcional)
resources:
  - src: "01-persianas.jpg"
    title: "Estampilla 1"
    params:
      id: "persianas"
  - src: "02-farola.jpg"
    title: "Estampilla 2"
    params:
      id: "farola"
  - src: "03-engranajes.jpg"
    title: "Estampilla 3"
    params:
      id: "engranajes"
  - src: "04-telefono.jpg"
    title: "Estampilla 4"
    params:
      id: "telefono"
  - src: "05-huellas.jpg"
    title: "Estampilla 5"
    params:
      id: "huellas"
  - src: "06-callejon.jpg"
    title: "Estampilla 6"
    params:
      id: "callejon"
  - src: "07-teclas.jpg"
    title: "Estampilla 7"
    params:
      id: "teclas"
  - src: "08-reloj.jpg"
    title: "Estampilla 8"
    params:
      id: "reloj"
  - src: "09-vias.jpg"
    title: "Estampilla 9"
    params:
      id: "vias"
  - src: "10-camara.jpg"
    title: "Estampilla 10"
    params:
      id: "camara"
  - src: "11-ventana.jpg"
    title: "Estampilla 11"
    params:
      id: "ventana"
  - src: "12-mapa.jpg"
    title: "Estampilla 12"
    params:
      id: "mapa"
  - src: "13-caracol.jpg"
    title: "Estampilla 13"
    params:
      id: "caracol"
  - src: "14-sobre.jpg"
    title: "Estampilla 14"
    params:
      id: "sobre"
  - src: "15-detalle-persianas.jpg"
    title: "Estampilla 15"
    params:
      id: "15-detalle-persianas"
  - src: "16-detalle-farola.jpg"
    title: "Estampilla 16"
    params:
      id: "16-detalle-farola"
  - src: "17-detalle-engranajes.jpg"
    title: "Estampilla 17"
    params:
      id: "17-detalle-engranajes"
  - src: "18-detalle-telefono.jpg"
    title: "Estampilla 18"
    params:
      id: "18-detalle-telefono"
  - src: "19-detalle-huellas.jpg"
    title: "Estampilla 19"
    params:
      id: "19-detalle-huellas"
  - src: "20-detalle-callejon.jpg"
    title: "Estampilla 20"
    params:
      id: "20-detalle-callejon"
  - src: "21-detalle-teclas.jpg"
    title: "Estampilla 21"
    params:
      id: "21-detalle-teclas"
  - src: "22-detalle-reloj.jpg"
    title: "Estampilla 22"
    params:
      id: "22-detalle-reloj"
  - src: "23-detalle-vias.jpg"
    title: "Estampilla 23"
    params:
      id: "23-detalle-vias"
  - src: "24-detalle-camara.jpg"
    title: "Estampilla 24"
    params:
      id: "24-detalle-camara"
  - src: "25-detalle-ventana.jpg"
    title: "Estampilla 25"
    params:
      id: "25-detalle-ventana"
  - src: "26-detalle-mapa.jpg"
    title: "Estampilla 26"
    params:
      id: "26-detalle-mapa"
  - src: "27-detalle-caracol.jpg"
    title: "Estampilla 27"
    params:
      id: "27-detalle-caracol"
  - src: "28-detalle-sobre.jpg"
    title: "Estampilla 28"
    params:
      id: "28-detalle-sobre"
  - src: "29-detalle-persianas.jpg"
    title: "Estampilla 29"
    params:
      id: "29-detalle-persianas"
  - src: "30-detalle-farola.jpg"
    title: "Estampilla 30"
    params:
      id: "30-detalle-farola"
  - src: "31-detalle-engranajes.jpg"
    title: "Estampilla 31"
    params:
      id: "31-detalle-engranajes"
  - src: "32-detalle-telefono.jpg"
    title: "Estampilla 32"
    params:
      id: "32-detalle-telefono"
  - src: "33-detalle-huellas.jpg"
    title: "Estampilla 33"
    params:
      id: "33-detalle-huellas"
  - src: "34-detalle-callejon.jpg"
    title: "Estampilla 34"
    params:
      id: "34-detalle-callejon"
  - src: "35-detalle-teclas.jpg"
    title: "Estampilla 35"
    params:
      id: "35-detalle-teclas"
# Notas: papeles con tus textos, fijos y encima de las estampillas.
#   id → nombre de la nota · titulo → opcional · texto → Markdown (\n\n = párrafo nuevo)
#   despues → orden: va justo después de esa foto o nota (sin él, al final)
# notas:
#   - id: "nota-1"
#     titulo: "Nota de ejemplo"
#     texto: "Aquí va un texto tuyo: una pista, una fecha, una frase suelta. Las notas quedan fijas y encima de las estampillas.\n\nPuede tener varios párrafos, *cursivas* y **negritas**."
#     despues: "farola"
#   - id: "nota-2"
#     titulo: "Lo que se sabe"
#     texto: "Otra nota de ejemplo. Reemplázala o bórrala."
#     despues: "huellas"
#   - id: "nota-3"
#     texto: "Una nota sin título también funciona."
#     despues: "teclas"
#   - id: "nota-4"
#     titulo: "Pendiente"
#     texto: "Puedes poner tantas notas como quieras; se reparten en tres columnas."
#     despues: "camara"
---

*Expediente abierto.*
