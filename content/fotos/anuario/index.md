---
title: "Anuario"
date: 2026-11-30
# BORRADOR: se ve con  hugo server -D  pero NO se publica.
# Cuando esté listo, cambia  draft: true  por  draft: false  (aquí y en index.en.md).
draft: true
# Anuario: doce ventanas, una por mes (Guía §6, «Álbum anuario»; partials/anuario.html).
# Solo la ventana del mes actual está a color y se puede abrir: al pasar el mouse se corre
# y deja ver la foto de debajo. Las otras once quedan en grises y cerradas. El mes lo toma
# el navegador de quien visita, así que cambia solo cada mes sin volver a publicar.
anuario: true
# Portada redonda en la página Fotos (sin marco): portada.svg es la rueda de los meses
# (vectorial; edítala en Inkscape o reemplázala). La versión en inglés usa portada-en.svg.
portada: "portada.svg"
# La rueda también reemplaza el título «Anuario» en la página del álbum (la fecha se mantiene).
titulo_imagen: "portada.svg"
portada_forma: "circulo"
# Pequeña e invisible hasta pasar el mouse por encima.
portada_oculta: true
portada_ancho: "5rem"
# Cada bloque es un mes, en orden: el 1.º es enero y el 12.º diciembre
# (1.ª fila: enero a junio; 2.ª: julio a diciembre).
#   src       → la foto que queda debajo (foto-01.jpg … foto-12.jpg: reemplázalas por las tuyas)
#   title     → nombre del mes (no se ve; lo leen los lectores de pantalla)
#   criatura  → la imagen de encima, la «ventana» (ventana-01.jpg …: solo el fondo, sin letras)
#   simbolo   → la abreviatura del mes, que va al lado de la casilla
#   abre      → opcional: "arriba" o "abajo" (por defecto, la 1.ª fila arriba y la 2.ª abajo)
resources:
  - src: "foto-01.jpg"
    title: "Enero"
    params:
      criatura: "ventana-01.jpg"
      simbolo: "Ene"
  - src: "foto-02.jpg"
    title: "Febrero"
    params:
      criatura: "ventana-02.jpg"
      simbolo: "Feb"
  - src: "foto-03.jpg"
    title: "Marzo"
    params:
      criatura: "ventana-03.jpg"
      simbolo: "Mar"
  - src: "foto-04.jpg"
    title: "Abril"
    params:
      criatura: "ventana-04.jpg"
      simbolo: "Abr"
  - src: "foto-05.jpg"
    title: "Mayo"
    params:
      criatura: "ventana-05.jpg"
      simbolo: "May"
  - src: "foto-06.jpg"
    title: "Junio"
    params:
      criatura: "ventana-06.jpg"
      simbolo: "Jun"
  - src: "foto-07.jpg"
    title: "Julio"
    params:
      criatura: "ventana-07.jpg"
      simbolo: "Jul"
  - src: "foto-08.jpg"
    title: "Agosto"
    params:
      criatura: "ventana-08.jpg"
      simbolo: "Ago"
  - src: "foto-09.jpg"
    title: "Septiembre"
    params:
      criatura: "ventana-09.jpg"
      simbolo: "Sep"
  - src: "foto-10.jpg"
    title: "Octubre"
    params:
      criatura: "ventana-10.jpg"
      simbolo: "Oct"
  - src: "foto-11.jpg"
    title: "Noviembre"
    params:
      criatura: "ventana-11.jpg"
      simbolo: "Nov"
  - src: "foto-12.jpg"
    title: "Diciembre"
    params:
      criatura: "ventana-12.jpg"
      simbolo: "Dic"
---
