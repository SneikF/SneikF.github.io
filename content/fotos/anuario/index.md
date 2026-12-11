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
# Portada redonda en la página Fotos (sin marco): portada.svg es un reloj con los doce meses
# y una aguja que señala el mes de hoy. La versión en inglés usa portada-en.svg.
portada: "portada.svg"
# El reloj también reemplaza el título «Anuario» en la página del álbum: centrado y sin fecha.
titulo_imagen: "portada.svg"
alinear_titulo: "centro"
ocultar_fecha: true
portada_forma: "circulo"
# Tamaño del reloj en la página Fotos
portada_ancho: "11rem"
# Cada bloque es un mes. Los cuadros salen en el orden de los bloques (6 por fila) y el reloj
# copia ese mismo orden: el primer bloque va arriba y los demás, como las agujas del reloj.
# Para cambiar el orden, mueve los bloques enteros (aquí y en index.en.md). Dos bloques
# separados por 6 puestos quedan opuestos en el reloj y uno debajo del otro en los cuadros:
# así están octubre (2.º) y diciembre (8.º). Enero va siempre junto a diciembre (9.º).
#   src       → la foto que queda debajo (foto-01.jpg … foto-12.jpg: reemplázalas por las tuyas)
#   title     → nombre del mes (no se ve; lo leen los lectores de pantalla)
#   criatura  → la imagen de encima, la «ventana» (ventana-01.jpg …: solo el fondo, sin letras)
#   simbolo   → la abreviatura del mes, que va al lado de la casilla
#   mes       → qué mes es: 1 = enero … 12 = diciembre (con él se sabe cuál es el de hoy)
#   abre      → opcional: "arriba" o "abajo" (por defecto, la 1.ª fila arriba y la 2.ª abajo)
resources:
  - src: "foto-08.jpg"
    title: "Agosto"
    params:
      criatura: "ventana-08.jpg"
      simbolo: "Ago"
      mes: 8
  - src: "foto-10.jpg"
    title: "Octubre"
    params:
      criatura: "ventana-10.jpg"
      simbolo: "Oct"
      mes: 10
  - src: "foto-03.jpg"
    title: "Marzo"
    params:
      criatura: "ventana-03.jpg"
      simbolo: "Mar"
      mes: 3
  - src: "foto-06.jpg"
    title: "Junio"
    params:
      criatura: "ventana-06.jpg"
      simbolo: "Jun"
      mes: 6
  - src: "foto-11.jpg"
    title: "Noviembre"
    params:
      criatura: "ventana-11.jpg"
      simbolo: "Nov"
      mes: 11
  - src: "foto-02.jpg"
    title: "Febrero"
    params:
      criatura: "ventana-02.jpg"
      simbolo: "Feb"
      mes: 2
  - src: "foto-05.jpg"
    title: "Mayo"
    params:
      criatura: "ventana-05.jpg"
      simbolo: "May"
      mes: 5
  - src: "foto-12.jpg"
    title: "Diciembre"
    params:
      criatura: "ventana-12.jpg"
      simbolo: "Dic"
      mes: 12
  - src: "foto-01.jpg"
    title: "Enero"
    params:
      criatura: "ventana-01.jpg"
      simbolo: "Ene"
      mes: 1
  - src: "foto-09.jpg"
    title: "Septiembre"
    params:
      criatura: "ventana-09.jpg"
      simbolo: "Sep"
      mes: 9
  - src: "foto-07.jpg"
    title: "Julio"
    params:
      criatura: "ventana-07.jpg"
      simbolo: "Jul"
      mes: 7
  - src: "foto-04.jpg"
    title: "Abril"
    params:
      criatura: "ventana-04.jpg"
      simbolo: "Abr"
      mes: 4
---
