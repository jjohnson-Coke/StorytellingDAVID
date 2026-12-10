"""Agrega animaciones por clic y transición de desvanecido a un .pptx de pptxgenjs.

Lee el nombre de cada figura: "<etiquetas>|<descripción>", etiquetas separadas por coma:
  b0      entra sola al iniciar la diapositiva          bN   entra (desvanecer) en el clic N
  tN      máquina de escribir (aparece letra por letra)  xN   sale (desvanecer) en el clic N
  sufijo a (b2a, t3a): empieza después de lo anterior dentro del mismo clic
"""
import re, sys, zipfile, shutil, os
from lxml import etree

NS = {'p': 'http://schemas.openxmlformats.org/presentationml/2006/main', 'a': 'http://schemas.openxmlformats.org/drawingml/2006/main'}
P = '{%s}' % NS['p']
FADE_IN, FADE_OUT, LETTER = 500, 400, 45
TAG = re.compile(r'^([btx])(\d+)(a?)$')

src, dst = sys.argv[1], sys.argv[2]
work = dst + '.dir'
shutil.rmtree(work, ignore_errors=True)
zipfile.ZipFile(src).extractall(work)

def build_timing(effects):
    ids = iter(range(1, 100000))
    clicks = sorted({e['click'] for e in effects})
    grp_count = {}
    bld = []
    def effect_xml(e, node):
        spid = e['spid']
        g = grp_count.get(spid, 0); grp_count[spid] = g + 1
        if e['is_sp']: bld.append((spid, g))
        tgt = f'<p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl>'
        if e['kind'] == 'x':
            return (f'<p:par><p:cTn id="{next(ids)}" presetID="10" presetClass="exit" presetSubtype="0" fill="hold" grpId="{g}" nodeType="{node}"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
                    f'<p:animEffect transition="out" filter="fade"><p:cBhvr><p:cTn id="{next(ids)}" dur="{FADE_OUT}"/>{tgt}</p:cBhvr></p:animEffect>'
                    f'<p:set><p:cBhvr><p:cTn id="{next(ids)}" dur="1" fill="hold"><p:stCondLst><p:cond delay="{FADE_OUT - 1}"/></p:stCondLst></p:cTn>{tgt}<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set>'
                    f'</p:childTnLst></p:cTn></p:par>')
        setv = (f'<p:set><p:cBhvr><p:cTn id="{next(ids)}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>{tgt}'
                f'<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>')
        if e['kind'] == 't':
            return (f'<p:par><p:cTn id="{next(ids)}" presetID="1" presetClass="entr" presetSubtype="0" fill="hold" grpId="{g}" nodeType="{node}"><p:stCondLst><p:cond delay="0"/></p:stCondLst>'
                    f'<p:iterate type="lt"><p:tmAbs val="{LETTER}"/></p:iterate><p:childTnLst>{setv}</p:childTnLst></p:cTn></p:par>')
        return (f'<p:par><p:cTn id="{next(ids)}" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" grpId="{g}" nodeType="{node}"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
                f'{setv}<p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="{next(ids)}" dur="{FADE_IN}"/>{tgt}</p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par>')
    def dur(e):
        return FADE_OUT if e['kind'] == 'x' else (max(e['chars'], 1) * LETTER if e['kind'] == 't' else FADE_IN)

    root_id, seq_id = next(ids), next(ids)
    click_xml = []
    for c in clicks:
        items = [e for e in effects if e['click'] == c]
        groups = []
        for e in items:
            if not groups or e['after']: groups.append([e])
            else: groups[-1].append(e)
        outer = next(ids)
        cond = '<p:cond delay="indefinite"/>' + (f'<p:cond evt="onBegin" delay="0"><p:tn val="{seq_id}"/></p:cond>' if c == 0 else '')
        inner, t = [], 0
        for gi, g in enumerate(groups):
            gid = next(ids)
            effs = []
            for k, e in enumerate(g):
                node = ('afterEffect' if (c == 0 or gi > 0) else 'clickEffect') if k == 0 else 'withEffect'
                effs.append(effect_xml(e, node))
            inner.append(f'<p:par><p:cTn id="{gid}" fill="hold"><p:stCondLst><p:cond delay="{t}"/></p:stCondLst><p:childTnLst>{"".join(effs)}</p:childTnLst></p:cTn></p:par>')
            t += max(dur(e) for e in g)
        click_xml.append(f'<p:par><p:cTn id="{outer}" fill="hold"><p:stCondLst>{cond}</p:stCondLst><p:childTnLst>{"".join(inner)}</p:childTnLst></p:cTn></p:par>')
    bldxml = ''.join(f'<p:bldP spid="{s}" grpId="{g}" animBg="1"/>' for s, g in bld)
    return (f'<p:timing xmlns:p="{NS["p"]}"><p:tnLst><p:par><p:cTn id="{root_id}" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>'
            f'<p:seq concurrent="1" nextAc="seek"><p:cTn id="{seq_id}" dur="indefinite" nodeType="mainSeq"><p:childTnLst>{"".join(click_xml)}</p:childTnLst></p:cTn>'
            f'<p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>'
            f'<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>'
            f'</p:childTnLst></p:cTn></p:par></p:tnLst>' + (f'<p:bldLst>{bldxml}</p:bldLst>' if bldxml else '') + '</p:timing>')

sd = os.path.join(work, 'ppt', 'slides')
summary = []
for f in sorted(os.listdir(sd), key=lambda x: int(re.sub(r'\D', '', x) or 0)):
    if not f.endswith('.xml'): continue
    fp = os.path.join(sd, f)
    tree = etree.parse(fp); root = tree.getroot()
    effects = []
    for el in root.iter(P + 'sp', P + 'pic', P + 'cxnSp'):
        nv = el.find('.//p:cNvPr', NS)
        name = nv.get('name', '')
        if '|' not in name: continue
        tags, desc = name.split('|', 1)
        parsed = [TAG.match(t.strip()) for t in tags.split(',')]
        if not all(parsed): continue
        nv.set('name', desc.strip())  # nombre limpio en el panel de selección
        chars = len(''.join(el.xpath('.//a:t/text()', namespaces=NS)))
        for m in parsed:
            effects.append({'kind': m.group(1), 'click': int(m.group(2)), 'after': bool(m.group(3)), 'spid': nv.get('id'), 'is_sp': el.tag == P + 'sp' and el.find('p:txBody', NS) is not None, 'chars': chars})
    # orden: por clic, conservando el orden del documento
    effects.sort(key=lambda e: e['click'])
    for old in root.findall('p:transition', NS) + root.findall('p:timing', NS): root.remove(old)
    clr = root.find('p:clrMapOvr', NS)
    trans = etree.fromstring(f'<p:transition xmlns:p="{NS["p"]}" spd="med"><p:fade/></p:transition>')
    (clr if clr is not None else root.find('p:cSld', NS)).addnext(trans)
    if effects:
        trans.addnext(etree.fromstring(build_timing(effects)))
    tree.write(fp, xml_declaration=True, encoding='UTF-8', standalone=True)
    summary.append(f"{f}: {len({e['click'] for e in effects if e['click'] > 0})} clics, {len(effects)} efectos")

if os.path.exists(dst): os.remove(dst)
with zipfile.ZipFile(dst, 'w', zipfile.ZIP_DEFLATED) as z:
    ct = os.path.join(work, '[Content_Types].xml')
    z.write(ct, '[Content_Types].xml')
    for base, _, files in os.walk(work):
        for n in files:
            full = os.path.join(base, n); rel = os.path.relpath(full, work)
            if rel != '[Content_Types].xml': z.write(full, rel)
shutil.rmtree(work)
print('\n'.join(summary))
