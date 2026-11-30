{{- /* Plantilla de una reseña nueva (Guía §4, «Reseñas»).
   Créala con:  hugo new content resenas/nombre/index.md
   Es una entrada normal, con página propia (como una opinión).
   obra y autor son recordatorios: puedes usarlos en el título o en la descripción. */ -}}
---
title: "{{ replace .File.ContentBaseName "-" " " | title }}"
date: {{ .Date }}
description: ""
obra: ""
autor: ""
tags: []
draft: true
---
