---
title: "Anuario"
date: 2026-11-30
# BORRADOR: se ve con  hugo server -D  pero NO se publica.
# Cuando esté listo, cambia  draft: true  por  draft: false  (aquí y en index.en.md).
draft: true
# Anuario: doce criaturas (signos del zodiaco chino) que se corren como ventanas al pasar
# el mouse y dejan ver una foto debajo (Guía §6, «Álbum anuario»; partials/anuario.html).
anuario: true
# Portada redonda en la página Fotos (sin marco): portada.svg es la rueda (vectorial;
# edítala en Inkscape o reemplázala por otro portada.svg).
portada_forma: "circulo"
# Pequeña e invisible hasta pasar el mouse por encima.
portada_oculta: true
portada_ancho: "5rem"
# Cada bloque es una casilla, en este orden (1.ª fila: Rata a Serpiente; 2.ª: Caballo a Cerdo).
#   src       → la foto que queda debajo (foto-01.jpg … foto-12.jpg: reemplázalas por las tuyas)
#   title     → nombre del signo (no se ve; lo leen los lectores de pantalla)
#   criatura  → la imagen de encima (criatura-01.jpg …: imágenes de prueba, reemplázalas)
#   simbolo   → el símbolo que va al lado de la casilla
#   abre      → opcional: "arriba" o "abajo" (por defecto, la 1.ª fila arriba y la 2.ª abajo)
# portada.svg es solo la portada del álbum en la página Fotos.
resources:
  - src: "foto-01.jpg"
    title: "Rata"
    params:
      criatura: "criatura-01.jpg"
      simbolo: "鼠"
  - src: "foto-02.jpg"
    title: "Buey"
    params:
      criatura: "criatura-02.jpg"
      simbolo: "牛"
  - src: "foto-03.jpg"
    title: "Tigre"
    params:
      criatura: "criatura-03.jpg"
      simbolo: "虎"
  - src: "foto-04.jpg"
    title: "Conejo"
    params:
      criatura: "criatura-04.jpg"
      simbolo: "兔"
  - src: "foto-05.jpg"
    title: "Dragón"
    params:
      criatura: "criatura-05.jpg"
      simbolo: "龍"
  - src: "foto-06.jpg"
    title: "Serpiente"
    params:
      criatura: "criatura-06.jpg"
      simbolo: "蛇"
  - src: "foto-07.jpg"
    title: "Caballo"
    params:
      criatura: "criatura-07.jpg"
      simbolo: "馬"
  - src: "foto-08.jpg"
    title: "Cabra"
    params:
      criatura: "criatura-08.jpg"
      simbolo: "羊"
  - src: "foto-09.jpg"
    title: "Mono"
    params:
      criatura: "criatura-09.jpg"
      simbolo: "猴"
  - src: "foto-10.jpg"
    title: "Gallo"
    params:
      criatura: "criatura-10.jpg"
      simbolo: "雞"
  - src: "foto-11.jpg"
    title: "Perro"
    params:
      criatura: "criatura-11.jpg"
      simbolo: "狗"
  - src: "foto-12.jpg"
    title: "Cerdo"
    params:
      criatura: "criatura-12.jpg"
      simbolo: "豬"
---
