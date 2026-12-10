# Versión PowerPoint (editable)

Genera `TEC360.pptx` nativo desde `public/js/config.js`: textos editables, figuras, notas del presentador y animaciones por clic.

```bash
cd scripts/ppt
npm install pptxgenjs sharp
node assets.js ../../public          # fondo de estrellas, personajes e islas en ./assets
cp ../../public/js/config.js config.mjs
node build.js raw.pptx
python3 anim.py raw.pptx TEC360.pptx # agrega animaciones (requiere lxml) y transición de desvanecido
```

Las animaciones se marcan en el nombre de cada figura (`b1|…`, `t2|…`, `x3|…`); ver el encabezado de `build.js`.
