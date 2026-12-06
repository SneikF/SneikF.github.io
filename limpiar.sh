#!/usr/bin/env bash
# limpiar.sh: borra del blog los archivos y las reglas que ya no usa ninguna página.
# Úsalo una sola vez:   cd ~/notes/myblog && bash limpiar.sh
# Al final se borra a sí mismo. Después revisa con  hugo server -D  y guarda con Git.
set -e
cd "$(dirname "$0")"

echo "1. Imágenes que ninguna página usa"
rm -fv content/fotos/anuario/criatura-*.jpg          # las ventanas ahora son ventana-01.jpg … ventana-12.jpg
rm -fv content/fotos/anuario/portada.jpg              # la portada es portada.svg / portada-en.svg
rm -fv content/fotos/maquinas-y-sombras/portada.png   # la portada es portada.svg
rm -fv content/cuentos/observe/oracion.jpeg           # el cuento no la muestra
rm -fv content/opiniones/leer-en-papel/papel.jpg      # la entrada usa libros_en_papel.jpg
rm -fv content/resenas/stalker/oculta-2.jpg           # la reseña usa solo oculta-1.jpg
rm -fv static/img/yo.jpg static/img/inicio.jpg        # el inicio usa yo-index-1.JPG y yo-index-2.JPG
rm -fv static/img/yo-1.jpg static/img/yo-2.jpg static/img/yo-3.jpg static/img/yo-4.jpg

echo "2. Línea vieja del inicio (foto: \"img/yo.jpg\" ya no se usa)"
sed -i '/^foto: "img\/yo.jpg"$/d' content/_index.md
sed -i 's|^# Frase de arriba y tu foto (reemplaza static/img/yo.jpg por una foto tuya)$|# Frase gris de arriba|' content/_index.md

echo "3. Reglas sin uso de style.css (.portada-imagen, .bloque, .mas, .con-descripcion)"
python3 - <<'PY'
import re
p='static/css/style.css'; s=open(p).read(); antes=len(s)
quitar=[
'/* (sin uso actual; se puede borrar) */\n.portada-imagen { display: block; margin: 2rem 0 0; max-height: 60vh; }\n',
'/* .bloque y .mas: sin uso actual; se pueden borrar */\n.bloque { margin-top: 2.6rem; }\n.bloque h2 { margin-top: 0; }\n',
'.mas { font-size: 1.1rem; color: var(--tenue); }\n',
'/* (Versión anterior, sin uso: las plantillas ahora usan «descrita», más abajo.\n    Este bloque, de aquí hasta el @media siguiente, se puede borrar.) */\nfigure.lamina.con-descripcion {\n  display: grid; grid-template-columns: 1fr 3fr; gap: 2.5rem;\n  align-items: start; text-align: left;\n}\n.con-descripcion .lamina-texto { text-align: left; margin: 0; color: var(--grafito); font-size: 1.15rem; line-height: 1.55; }\n',
'.con-descripcion .lamina-acciones { margin: 1rem 0 0; display: flex; flex-direction: column; gap: 0.2rem; }\n.con-descripcion .lamina-acciones a { margin: 0; }\n.con-descripcion img { width: 100%; max-height: none; }\n/* Dentro de una entrada, la lámina con descripción sale de la columna para tener espacio */\n.contenido figure.lamina.con-descripcion { width: min(92vw, 64rem); margin: 2.5rem 0 2.5rem 50%; transform: translateX(-50%); }\n',
'@media (max-width: 45rem) {\n  figure.lamina.con-descripcion { grid-template-columns: 1fr; gap: 1rem; }\n  .con-descripcion .lamina-texto { order: 2; }   /* en el celular: imagen arriba, texto abajo */\n  .con-descripcion .lamina-acciones { flex-direction: row; gap: 1.2rem; }\n}\n',
]
for q in quitar:
    if q in s: s=s.replace(q,'',1); print('quitado:',q.splitlines()[0][:60])
    else: print('NO ENCONTRADO (ya estaba quitado o cambió):',q.splitlines()[0][:60])
s=s.replace('.contenido figure.lamina:not(.con-descripcion) { margin: 2.5rem 0; }\n','')
open(p,'w').write(s); print('style.css:',antes,'→',len(s),'caracteres')
PY

echo "4. Copias que Hugo vuelve a crear solo (la primera vez tardará un poco más)"
rm -rf public resources/_gen

echo "Listo. Este archivo se borra solo."
rm -- "$0"
echo "Ahora:  hugo server -D   (revisa)   y luego   git add -A && git commit -m \"Limpieza\" && git push"
