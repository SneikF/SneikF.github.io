#!/usr/bin/env python3
"""letra-a-mano.py: crea la letra del blog, con varias formas de cada letra.

Parte de Kalam (textos) y Caveat (títulos) y dibuja FORMAS versiones de cada letra y número,
cada una un poco girada, estirada, subida o deformada. La propia fuente las va alternando
según la letra anterior (función «calt» de OpenType), así que la página no necesita
JavaScript y el texto se puede copiar, buscar y leer en voz alta como siempre.

Uso (solo si quieres más o menos caos; el blog usa los .woff2 ya creados):
  1. Baja a una carpeta, de https://github.com/google/fonts (ofl/kalam y ofl/caveat):
     Kalam-Light.ttf, Kalam-Bold.ttf y Caveat[wght].ttf (guárdalo como Caveat.ttf)
  2. Cambia CAOS aquí abajo.
  3. python3 herramientas/letra-a-mano.py CARPETA static/fonts
Necesita:  fonttools y brotli  (pip install fonttools brotli)
"""
import copy, math, random, sys
from fontTools import subset
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

CAOS = 1.7      # 0 = letra normal · 1 = casi no se nota · 1.7 = el del blog · 3 = mucho
FORMAS = 5      # versiones de cada letra

VARIAN = ('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
          'áéíóúüñçàèìòùâêîôûäëïöÁÉÍÓÚÜÑÇ.,;:¿?¡!')


def deformar(azar, caos):
    """Una función que mueve cada punto del dibujo: giro, tamaño, inclinación, altura y onda."""
    u = lambda a: azar.uniform(-a, a) * caos
    giro, sx, sy, inc, dy = math.radians(u(2.6)), 1 + u(.035), 1 + u(.045), u(.055), u(15)
    ondas = [(u(11), azar.uniform(320, 620), azar.uniform(0, 6.28), u(11), azar.uniform(320, 620),
              azar.uniform(0, 6.28)) for _ in range(2)]

    def f(p, cx):
        x, y = p[0] - cx, p[1]
        x, y = x * sx + y * inc, y * sy
        x, y = x * math.cos(giro) - y * math.sin(giro), x * math.sin(giro) + y * math.cos(giro)
        ox = sum(a * math.sin(6.28 * y / l + q) for a, l, q, _, _, _ in ondas)
        oy = sum(a * math.sin(6.28 * x / l + q) for _, _, _, a, l, q in ondas)
        return (x + cx + ox, y + dy + oy)
    return f, u(9)


def ampliar_gpos(fuente, copias):
    """Las versiones nuevas conservan la separación (kerning) y los acentos de la original."""
    if 'GPOS' not in fuente: return
    orden = fuente.getGlyphID
    for lk in fuente['GPOS'].table.LookupList.Lookup:
        for st in lk.SubTable:
            st = getattr(st, 'ExtSubTable', st)
            if st.LookupType != 2: continue
            if st.Format == 1:
                d = {}
                for g, ps in zip(st.Coverage.glyphs, st.PairSet):
                    nuevos = []
                    for r in ps.PairValueRecord:
                        for h in [r.SecondGlyph] + copias.get(r.SecondGlyph, []):
                            q = copy.deepcopy(r); q.SecondGlyph = h; nuevos.append(q)
                    ps.PairValueRecord = sorted(nuevos, key=lambda r: orden(r.SecondGlyph))
                    ps.PairValueCount = len(nuevos)
                    for h in [g] + copias.get(g, []): d[h] = copy.deepcopy(ps)
                st.Coverage.glyphs = sorted(d, key=orden)
                st.PairSet = [d[g] for g in st.Coverage.glyphs]; st.PairSetCount = len(d)
            else:
                for cd in (st.ClassDef1.classDefs, st.ClassDef2.classDefs):
                    for g, c in list(cd.items()):
                        for h in copias.get(g, []): cd[h] = c
                st.Coverage.glyphs = sorted({h for g in st.Coverage.glyphs for h in [g] + copias.get(g, [])}, key=orden)


def agregar_calt(fuente, base, copias):
    """Reglas: qué versión toca según la versión y el grupo de la letra anterior."""
    letras = list(base)
    version = [letras] + [[copias[g][k] for g in letras] for k in range(FORMAS - 1)]
    grupo = {g: 1 + (sum(map(ord, g)) * 7) % (FORMAS - 1) for g in letras}
    fea = ['@B=[%s];' % ' '.join(letras)]
    reglas = []
    for v in range(FORMAS):
        fea.append('@V%d=[%s];' % (v, ' '.join(version[v])))
        for s in range(1, FORMAS):
            gs = [version[v][i] for i, g in enumerate(letras) if grupo[g] == s]
            if not gs: continue
            fea.append('@P%d_%d=[%s];' % (v, s, ' '.join(gs)))
            k = (v + s) % FORMAS
            if k:
                reglas += ["sub @P%d_%d @B' lookup A%d;" % (v, s, k), "sub @P%d_%d space @B' lookup A%d;" % (v, s, k)]
    for k in range(1, FORMAS): fea.append('lookup A%d {sub @B by @V%d;} A%d;' % (k, k, k))
    fea.append('feature calt {%s} calt;' % ' '.join(reglas))
    vieja = fuente['GSUB'] if 'GSUB' in fuente else None
    if vieja and not any(x.FeatureTag == 'calt' for x in vieja.table.FeatureList.FeatureRecord): vieja = None
    addOpenTypeFeaturesFromString(fuente, '\n'.join(fea), tables=['GSUB'])
    if not vieja: return
    # Caveat ya trae reglas propias: las nuevas se añaden después de esas
    nueva, v = fuente['GSUB'].table, vieja.table
    base_n = len(v.LookupList.Lookup)
    for lk in nueva.LookupList.Lookup:
        for st in lk.SubTable:
            st = getattr(st, 'ExtSubTable', st)
            registros = list(getattr(st, 'SubstLookupRecord', None) or [])
            for nombre, regla in (('ChainSubRuleSet', 'ChainSubRule'), ('ChainSubClassSet', 'ChainSubClassRule')):
                for rs in getattr(st, nombre, None) or []:
                    for r in (getattr(rs, regla, None) or []) if rs else []: registros += r.SubstLookupRecord
            for r in registros: r.LookupListIndex += base_n
        v.LookupList.Lookup.append(lk)
    v.LookupList.LookupCount = len(v.LookupList.Lookup)
    indices = [i + base_n for i in nueva.FeatureList.FeatureRecord[0].Feature.LookupListIndex]
    for fr in v.FeatureList.FeatureRecord:
        if fr.FeatureTag == 'calt':
            fr.Feature.LookupListIndex += [i for i in indices if i not in fr.Feature.LookupListIndex]
            fr.Feature.LookupCount = len(fr.Feature.LookupListIndex)
    fuente['GSUB'] = vieja


def crear(origen, destino, familia, peso=None, reglas=()):
    f = TTFont(origen)
    if peso: f = instancer.instantiateVariableFont(f, {'wght': peso})
    o = subset.Options(); o.layout_features = list(reglas); o.hinting = False; o.name_IDs = ['*']; o.notdef_outline = True; o.glyph_names = True
    s = subset.Subsetter(o)
    s.populate(unicodes=[*range(0x20, 0x180), *range(0x2010, 0x2027), 0x2030, 0x2039, 0x203A, 0x20AC, 0x2122, 0x2190, 0x2192, 0x2212, 0x21A9])
    s.subset(f)
    cmap, hoja, gs = f.getBestCmap(), f['glyf'], f.getGlyphSet()
    base = [cmap[ord(c)] for c in VARIAN if ord(c) in cmap]
    base += [g for g in f.getGlyphOrder() if '.' in g[1:] and g.split('.')[0] in base]   # alternativas propias de Caveat
    base = list(dict.fromkeys(base))
    copias, dibujos = {g: [] for g in base}, {}
    for g in base:
        rec = DecomposingRecordingPen(gs); gs[g].draw(rec)
        ancho = f['hmtx'][g][0]
        for k in range(1, FORMAS):
            azar = random.Random(f'{familia}{g}{k}')
            mover, da = deformar(azar, CAOS)
            pluma = TTGlyphPen(None)
            for op, pts in rec.value: getattr(pluma, op)(*[p if p is None else mover(p, ancho / 2) for p in pts])
            n = f'{g.replace(".", "_")}.m{k}'
            copias[g].append(n); dibujos[n] = (pluma.glyph(), max(0, round(ancho + (da if ancho else 0))))
    f.setGlyphOrder(f.getGlyphOrder() + list(dibujos))
    for n, (dib, ancho) in dibujos.items():
        hoja.glyphs[n] = dib; dib.recalcBounds(hoja)
        f['hmtx'][n] = (ancho, getattr(dib, 'xMin', 0))
    hoja.glyphOrder = f.getGlyphOrder(); hoja._reverseGlyphOrder = {}
    if 'GDEF' in f and f['GDEF'].table.GlyphClassDef:
        cd = f['GDEF'].table.GlyphClassDef.classDefs
        for g, hs in copias.items():
            for h in hs: cd[h] = cd.get(g, 1)
    ampliar_gpos(f, copias); agregar_calt(f, base, copias)
    for r in f['name'].names:
        if r.nameID in (1, 3, 4, 6, 16): r.string = familia.replace(' ', '') if r.nameID == 6 else familia
    f.flavor = 'woff2'; f.save(destino)
    print(destino, f['maxp'].numGlyphs, 'dibujos')


if __name__ == '__main__':
    de, a = sys.argv[1], sys.argv[2]
    crear(f'{de}/Kalam-Light.ttf', f'{a}/mano-textos-300.woff2', 'Mano Textos')
    crear(f'{de}/Kalam-Bold.ttf', f'{a}/mano-textos-700.woff2', 'Mano Textos')
    crear(f'{de}/Caveat.ttf', f'{a}/mano-titulos-500.woff2', 'Mano Titulos', 500, ['calt', 'kern', 'liga', 'locl', 'mark', 'mkmk', 'ccmp'])
    crear(f'{de}/Caveat.ttf', f'{a}/mano-titulos-700.woff2', 'Mano Titulos', 700, ['calt', 'kern', 'liga', 'locl', 'mark', 'mkmk', 'ccmp'])
