// TEC360 · El rumbo — versión PowerPoint nativa (textos editables, figuras y animaciones por clic).
// Las animaciones se marcan con objectName "<etiqueta>|<descripción>" y las escribe anim.py:
//   b0 = entra sola al iniciar la diapositiva · bN = entra en el clic N · tN = máquina de escribir (letra por letra) en el clic N
//   sufijo "a" (b2a, t3a) = después de lo anterior dentro del mismo clic · xN = sale en el clic N
const pptxgen = require('pptxgenjs');
const fs = require('fs');
const path = require('path');
const A = (f) => path.join(__dirname, 'assets', f);
const META = JSON.parse(fs.readFileSync(A('meta.json')));

const COL = { bg: '0B141B', surface: '12222E', surface2: '163042', accent: '6CB4E4', accent2: 'A8D8F5', deep: '3A78AE', white: 'FFFFFF', muted: 'B8C7D3', muted2: '7F95A6', gold: 'F3E6C8', goldDark: '2A2418' };
const FONT = 'Arial';
const W = 13.333, H = 7.5;

(async () => {
  const { config: C, quotes: Q } = await import('./config.mjs');
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';
  pres.title = 'TEC360 · El rumbo';
  pres.author = 'TEC360';
  pres.theme = { headFontFace: FONT, bodyFontFace: FONT };

  const label = { placeholder: { options: { name: 'label', type: 'title', x: 1.67, y: 0.26, w: 10, h: 0.34, align: 'center', valign: 'middle', fontFace: FONT, fontSize: 11, bold: true, color: COL.accent, charSpacing: 5, margin: 0 }, text: '' } };
  pres.defineSlideMaster({ title: 'PORTADA', background: { path: A('bg-glow.jpg') }, objects: [] });
  pres.defineSlideMaster({ title: 'ESCENA', background: { path: A('bg.jpg') }, objects: [label] });
  pres.defineSlideMaster({ title: 'ESCENA BRILLO', background: { path: A('bg-glow.jpg') }, objects: [label] });

  // ---------- helpers ----------
  const T = (s, text, o) => s.addText(text, {
    isTextBox: true, x: o.x, y: o.y, w: o.w, h: o.h, fontFace: FONT, fontSize: o.size || 16, color: o.color || COL.white,
    bold: !!o.bold, italic: !!o.italic, align: o.align || 'left', valign: o.valign || 'top', margin: 0, charSpacing: o.cs,
    lineSpacingMultiple: o.lh || 1.05, objectName: o.name, fit: 'none', shadow: o.glow ? { type: 'outer', color: COL.accent, blur: 14, offset: 0, angle: 0, opacity: 0.45 } : undefined,
  });
  const pill = (s, text, o) => s.addText(text, {
    shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: o.r ?? 0.5, x: o.x, y: o.y, w: o.w, h: o.h || 0.34,
    fill: o.fill ? { color: o.fill, transparency: o.ft || 0 } : { color: COL.surface, transparency: 20 },
    line: { color: o.line || COL.accent, width: 0.75, transparency: o.lt ?? 45 }, fontFace: FONT, fontSize: o.size || 9, bold: o.bold !== false,
    color: o.color || COL.accent2, align: o.align || 'center', valign: 'middle', charSpacing: o.cs ?? 1.5, margin: [0, 6, 0, 6], objectName: o.name,
  });
  const img = (s, file, o) => {
    const [iw, ih] = META[file];
    let w = o.w, h = o.h;
    if (w && !h) h = w * ih / iw; else if (h && !w) w = h * iw / ih;
    const opt = { path: A(file), x: o.cx != null ? o.cx - w / 2 : o.x, y: o.y, w, h, objectName: o.name, altText: o.alt || '' };
    if (o.cover) opt.sizing = { type: 'cover', w, h };
    if (o.rounding) opt.rounding = true;
    s.addImage(opt);
    return { w, h };
  };
  const rect = (s, o) => s.addShape(o.round ? pres.shapes.ROUNDED_RECTANGLE : pres.shapes.RECTANGLE, {
    x: o.x, y: o.y, w: o.w, h: o.h, rectRadius: o.round, fill: o.fill ? { color: o.fill, transparency: o.ft || 0 } : { type: 'none' },
    line: o.line ? { color: o.line, width: o.lw || 0.75, transparency: o.lt || 0, dashType: o.dash } : { type: 'none' }, objectName: o.name,
    shadow: o.glow ? { type: 'outer', color: o.glow, blur: o.blur || 18, offset: 0, angle: 0, opacity: o.go || 0.5 } : undefined, rotate: o.rot,
  });
  const circ = (s, o) => s.addShape(pres.shapes.OVAL, {
    x: o.cx - o.d / 2, y: o.cy - o.d / 2, w: o.d, h: o.d, fill: o.fill ? { color: o.fill, transparency: o.ft || 0 } : { type: 'none' },
    line: o.line ? { color: o.line, width: o.lw || 1, transparency: o.lt || 0 } : { type: 'none' }, objectName: o.name,
    shadow: o.glow ? { type: 'outer', color: o.glow, blur: o.blur || 14, offset: 0, angle: 0, opacity: o.go || 0.6 } : undefined,
  });
  const line = (s, x1, y1, x2, y2, o = {}) => s.addShape(pres.shapes.LINE, {
    x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.max(Math.abs(x2 - x1), 0.001), h: Math.max(Math.abs(y2 - y1), 0.001),
    flipH: (x2 < x1) !== (y2 < y1) && x1 !== x2 && y1 !== y2 ? true : false,
    line: { color: o.color || COL.accent, width: o.w || 1.25, transparency: o.t || 0, dashType: o.dash }, objectName: o.name,
  });
  const logo = (s, o) => s.addText([
    { text: 'TEC', options: { color: COL.white } }, { text: '360', options: { color: COL.accent } },
  ], { isTextBox: true, x: o.x, y: o.y, w: o.w, h: o.h, fontFace: FONT, fontSize: o.size, bold: true, align: o.align || 'center', valign: 'middle', margin: 0, objectName: o.name, charSpacing: -1,
    shadow: { type: 'outer', color: COL.accent, blur: 20, offset: 0, angle: 0, opacity: 0.5 } });
  const emo = (s, text, name) => s.addText([
    { text: 'EMOCIÓN   ', options: { color: COL.muted2, fontSize: 8, charSpacing: 4, bold: true } }, { text, options: { color: COL.accent2, fontSize: 11, bold: true } },
  ], { shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.5, x: 0.35, y: 6.86, w: 3.1, h: 0.36, fill: { color: COL.surface, transparency: 15 }, line: { color: COL.accent, width: 0.75, transparency: 55 }, fontFace: FONT, align: 'center', valign: 'middle', margin: 0, objectName: name || 'emo|Emoción' });
  const nota = (s, hora, texto, name = 'b0a|Nota de horario') => s.addText([
    { text: ` ${hora} `, options: { color: COL.bg, bold: true, fontSize: 10, highlight: COL.accent2 } }, { text: `   ${texto}`, options: { color: COL.muted, fontSize: 10 } },
  ], { shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.5, x: 7.33, y: 6.86, w: 5.65, h: 0.36, fill: { color: COL.surface, transparency: 15 }, line: { color: COL.accent, width: 0.75, transparency: 60 }, fontFace: FONT, align: 'right', valign: 'middle', margin: [0, 12, 0, 8], objectName: name });
  const stepper = (s, active) => C.origen.pasos.forEach((p, i) => pill(s, `${i + 1}   ${p}`, { x: 4.62 + i * 1.4, y: 0.72, w: 1.25, h: 0.32, size: 10, cs: 0, bold: i === active, color: i === active ? COL.white : COL.muted2, fill: i === active ? COL.surface2 : COL.surface, line: COL.accent, lt: i === active ? 10 : 70, name: `paso|Paso ${p}` }));
  const keyboard = (s) => {
    const rows = ['QWERTYUIOP', 'ASDFGHJKLÑ', 'ZXCVBNM'];
    rows.forEach((r, ri) => [...r].forEach((k, ki) => s.addText(k, { shape: pres.shapes.OVAL, x: 6.667 - (r.length * 0.36) / 2 + ki * 0.36 + 0.02, y: 5.62 + ri * 0.36, w: 0.3, h: 0.3, fill: { color: COL.surface, transparency: 30 }, line: { color: COL.accent, width: 0.5, transparency: 70 }, fontFace: FONT, fontSize: 7, bold: true, color: COL.muted2, align: 'center', valign: 'middle', margin: 0, objectName: 'tecla|Tecla' })));
    rect(s, { x: 5.4, y: 6.72, w: 2.53, h: 0.26, round: 0.5, fill: COL.surface, ft: 30, line: COL.accent, lt: 70, lw: 0.5, name: 'tecla|Espacio' });
  };
  const stats = (s, list, x, y, w, tag) => list.forEach((st, i) => {
    const yy = y + i * 0.27;
    T(s, st.k.toUpperCase(), { x, y: yy, w: 1.1, h: 0.24, size: 7, bold: true, cs: 2, color: st.conflicto ? COL.white : COL.muted2, valign: 'middle', name: tag });
    rect(s, { x: x + 1.15, y: yy + 0.09, w: w - 1.6, h: 0.07, round: 0.5, fill: COL.surface2, name: tag });
    rect(s, { x: x + 1.15, y: yy + 0.09, w: (w - 1.6) * st.v / 100, h: 0.07, round: 0.5, fill: st.conflicto ? COL.accent2 : COL.accent, name: tag, glow: COL.accent, blur: 6, go: 0.5 });
    T(s, String(st.v), { x: x + w - 0.4, y: yy, w: 0.4, h: 0.24, size: 10, bold: true, align: 'right', valign: 'middle', name: tag });
  });
  // Tarjeta de jugador (personajes, check-in, revelación)
  const card = (s, x, y, spec, tag, o = {}) => {
    const w = 3.3, h = o.h || 4.75;
    rect(s, { x, y, w, h, round: 0.12, fill: COL.surface, ft: 8, line: COL.accent, lt: o.hero ? 10 : 55, lw: o.hero ? 1.5 : 0.75, glow: COL.accent, blur: o.hero ? 26 : 14, go: o.hero ? 0.55 : 0.25, name: tag });
    T(s, spec.label.toUpperCase(), { x: x + 0.22, y: y + 0.2, w: w - 0.9, h: 0.22, size: 7, bold: true, cs: 3, color: COL.accent, name: tag });
    if (spec.badge) pill(s, spec.badge, { x: x + w - 0.6, y: y + 0.18, w: 0.38, h: 0.24, size: 7, fill: COL.surface2, name: tag });
    if (spec.imgFile) img(s, spec.imgFile, { cx: x + w / 2, y: y + 0.45, h: o.imgH || 1.95, name: tag, alt: spec.nombre });
    else { circ(s, { cx: x + w / 2, cy: y + 1.25, d: 0.75, line: COL.accent2, lw: 1.5, name: tag }); s.addShape(pres.shapes.ROUND_2_SAME_RECTANGLE, { x: x + w / 2 - 0.62, y: y + 1.72, w: 1.24, h: 0.62, fill: { type: 'none' }, line: { color: COL.accent2, width: 1.5 }, objectName: tag }); }
    let yy = y + 2.5;
    if (spec.pleca) { pill(s, spec.pleca.toUpperCase(), { x: x + w / 2 - 1.2, y: yy - 0.18, w: 2.4, h: 0.26, size: 7, cs: 1, fill: COL.accent, color: COL.bg, line: COL.accent, lt: 0, name: tag }); yy += 0.16; }
    T(s, spec.nombre, { x: x + 0.22, y: yy, w: w - 0.44, h: 0.36, size: 17, bold: true, name: tag });
    if (spec.rol) T(s, spec.rol, { x: x + 0.22, y: yy + 0.38, w: w - 0.44, h: 0.5, size: 9.5, color: COL.muted, name: tag });
    stats(s, spec.stats, x + 0.22, y + h - 0.2 - spec.stats.length * 0.27, w - 0.44, tag);
  };
  const islandRow = (s, xs, y, size, names, tagFn) => C.exploracion.islas.forEach((isla, i) => {
    img(s, `isla-${isla.icon}.png`, { cx: xs[i], y, w: size, name: tagFn(i), alt: isla.nombre });
    T(s, isla.nombre, { x: xs[i] - 0.9, y: y + size * 0.82, w: 1.8, h: 0.3, size: names, bold: true, align: 'center', name: tagFn(i) });
  });
  const person = (s, cx, top, sc, o = {}) => {
    const col = o.color || '4E7898', tr = o.t ?? 25;
    circ(s, { cx, cy: top + 0.16 * sc, d: 0.3 * sc, fill: col, ft: tr, name: o.name });
    s.addShape(pres.shapes.ROUND_2_SAME_RECTANGLE, { x: cx - 0.22 * sc, y: top + 0.34 * sc, w: 0.44 * sc, h: 0.62 * sc, rectRadius: 0.5, fill: { color: col, transparency: tr }, line: { type: 'none' }, objectName: o.name });
  };
  const notes = (s, ...lines) => s.addNotes(lines.join('\n'));
  const LBL = (t) => `✦  ${t.toUpperCase()}`;
  const slide = (master, sec, lbl) => { const s = pres.addSlide({ masterName: master, sectionTitle: sec }); s.transition = 'fade'; if (lbl) s.addText(LBL(lbl), { placeholder: 'label' }); return s; };

  // ================= APERTURA =================
  pres.addSection({ title: 'Apertura' });
  // 1 · Portada
  {
    const s = slide('PORTADA', 'Apertura');
    s.addShape(pres.shapes.OVAL, { x: 3.25, y: 2.35, w: 6.83, h: 2.0, rotate: -8, fill: { type: 'none' }, line: { color: COL.accent2, width: 1.25, transparency: 35 }, objectName: 'b1|Órbita del logo' });
    logo(s, { x: 2.67, y: 2.5, w: 8, h: 1.7, size: 110, name: 'b1|Logo TEC360' });
    T(s, C.brand.tagline.toUpperCase(), { x: 2.67, y: 4.55, w: 8, h: 0.4, size: 15, cs: 9, color: COL.accent2, align: 'center', name: 'b1a|Tagline' });
    notes(s, 'PORTADA', 'Clic: aparece el logo TEC360 con su tagline "Tú. Sin límites."', 'En la versión web, las estrellas se juntan para formar el logo.');
  }
  // 2–3 · Agenda (pestañas con hipervínculo entre las dos diapositivas)
  C.agenda.tabs.forEach((tab, ti) => {
    const s = slide('ESCENA', 'Apertura');
    const A2 = C.agenda;
    rect(s, { x: 0, y: 0, w: 5.6, h: H, fill: '0F1E28', ft: 25, name: 'Panel izquierdo' });
    T(s, A2.label.toUpperCase(), { x: 0.9, y: 2.05, w: 4, h: 0.35, size: 13, bold: true, cs: 8, color: COL.accent });
    T(s, [{ text: A2.titulo[0], options: { breakLine: true } }, { text: A2.titulo[1], options: { color: COL.accent } }], { x: 0.9, y: 2.5, w: 4.5, h: 1.8, size: 48, bold: true, lh: 0.95 });
    T(s, A2.texto, { x: 0.9, y: 4.55, w: 4.3, h: 0.7, size: 15, color: COL.muted });
    A2.tabs.forEach((t2, j) => s.addText(t2.nombre, {
      shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.5, x: 6.3 + j * 2.75, y: 0.9, w: 2.6, h: 0.46, fontFace: FONT, fontSize: 12, bold: true, align: 'center', valign: 'middle', margin: 0,
      color: j === ti ? COL.bg : COL.muted, fill: j === ti ? { color: COL.accent } : { color: COL.surface, transparency: 30 }, line: { color: COL.accent, width: 0.75, transparency: j === ti ? 0 : 60 },
      hyperlink: j === ti ? undefined : { slide: 2 + j, tooltip: `Ver ${t2.nombre}` }, objectName: `Pestaña ${t2.nombre}`,
    }));
    const top = 1.75, rowH = Math.min(1.0, 4.9 / tab.items.length);
    line(s, 6.3, top, 12.6, top, { color: COL.accent, t: 75, w: 0.75 });
    tab.items.forEach((it, k) => {
      const y = top + k * rowH;
      T(s, it.hora, { x: 6.3, y: y + 0.2, w: 1.6, h: 0.4, size: 17, bold: true, color: COL.accent, name: `b0a|${it.hora}` });
      T(s, it.titulo, { x: 8.1, y: y + 0.17, w: 4.5, h: 0.36, size: 18, bold: true, name: `b0|${it.titulo}` });
      T(s, it.texto, { x: 8.1, y: y + 0.53, w: 4.5, h: rowH - 0.6, size: 12.5, color: COL.muted, name: `b0|${it.titulo} texto` });
      line(s, 6.3, y + rowH, 12.6, y + rowH, { color: COL.accent, t: 75, w: 0.75 });
    });
    notes(s, `AGENDA · ${tab.nombre}`, 'Las pestañas de arriba son hipervínculos: en modo presentación, un clic en la otra pestaña cambia de agenda.', ...tab.items.map((it) => `${it.hora}  ${it.titulo} — ${it.texto}`));
  });
  // 4 · Línea del tiempo de la ceremonia
  {
    const L = C.lineaCeremonia;
    const s = slide('ESCENA', 'Apertura', L.label);
    T(s, L.titulo, { x: 1.0, y: 1.0, w: 11, h: 0.8, size: 40, bold: true });
    const x0 = 1.0, x1 = 12.33, tw = x1 - x0, ty = 3.55, th = 0.5;
    const total = L.momentos.reduce((a, m) => a + m.min, 0);
    const hhmm = (min) => { const t = L.inicio[0] * 60 + L.inicio[1] + min; return `${Math.floor(t / 60) % 12 || 12}:${String(Math.round(t % 60)).padStart(2, '0')}`; };
    let acc = 0; const segs = L.momentos.map((m, i) => { const g = { ...m, i, x: x0 + acc / total * tw, w: m.min / total * tw, t: hhmm(acc) }; acc += m.min; return g; });
    rect(s, { x: x0, y: ty, w: tw, h: th, round: 0.2, fill: COL.surface, ft: 20, name: 'Pista' });
    segs.forEach((g) => {
      rect(s, { x: g.x, y: ty, w: g.w, h: th, fill: g.eugenio ? COL.gold : (g.i % 2 ? '35698F' : '2E5E82'), line: g.eugenio ? null : COL.bg, lw: 1, glow: g.eugenio ? COL.gold : null, blur: 12, go: 0.8, name: `b0|${g.nombre}` });
      if (!g.eugenio) T(s, g.nombre, { x: g.x + 0.04, y: ty + th + 0.15, w: Math.max(g.w - 0.08, 0.9), h: 0.55, size: 10.5, bold: true, name: `b0|Nombre ${g.nombre}` });
    });
    const ticks = [...segs.filter((g, i) => !(i && segs[i - 1].eugenio)).map((g) => [g.x, g.t]), [x1, hhmm(total)]];
    ticks.forEach(([x, t], k) => T(s, t, { x: k === ticks.length - 1 ? x - 0.8 : k === 0 ? x : x - 0.4, y: ty - 0.4, w: 0.8, h: 0.3, size: 12, bold: true, color: COL.muted, align: k === ticks.length - 1 ? 'right' : k === 0 ? 'left' : 'center', name: 'b0a|Hora' }));
    segs.filter((g) => g.eugenio).forEach((g, k) => {
      const cx = g.x + g.w / 2;
      line(s, cx, ty - 0.45, cx, 2.55, { color: COL.gold, w: 1.25, name: `b1|Guía ${g.nombre}` });
      s.addText([{ text: g.nombre, options: { color: COL.gold, bold: true, fontSize: 14, breakLine: true } }, { text: g.nota.toUpperCase(), options: { color: COL.muted, fontSize: 8.5, bold: true, charSpacing: 3 } }], {
        shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.25, x: Math.min(Math.max(cx - 1.15, 0.6), W - 2.9), y: 1.95, w: 2.3, h: 0.62, fill: { color: COL.goldDark, transparency: 5 }, line: { color: COL.gold, width: 1, transparency: 40 },
        fontFace: FONT, align: 'center', valign: 'middle', margin: 0, objectName: `b1${k ? 'a' : ''}|Etiqueta ${g.nombre}`,
      });
    });
    T(s, [{ text: L.remate[0] + '  ', options: { color: COL.gold, fontSize: 40, bold: true } }, { text: L.remate[1], options: { color: COL.muted, fontSize: 20 } }], { x: 1.0, y: 5.35, w: 11.3, h: 0.9, valign: 'bottom', name: 'b2|Remate' });
    notes(s, 'LÍNEA DEL TIEMPO DE LA CEREMONIA (6:00 – 7:00 PM, a escala)', 'Clic 1: se marcan las dos participaciones de Don Eugenio (recreación de voz, 30 s cada una).', 'Clic 2: "1 minuto de 60. Pocas palabras, en el momento justo."',
      ...segs.map((g) => `${g.t}  ${g.nombre}${g.eugenio ? ' · ' + g.nota : ''}`), '', 'Ojo: solo 6:00, 6:55 y 7:00 vienen de la agenda interna; las demás duraciones son estimadas.');
  }

  // ================= LA HISTORIA =================
  pres.addSection({ title: 'La historia' });
  // 5 · La gran idea
  {
    const G = C.granIdea;
    const s = slide('ESCENA', 'La historia', G.label);
    T(s, 'Nacimos para aprender.\nPero el mundo cambia\nmás rápido que nosotros.', { x: 1.67, y: 1.55, w: 10, h: 2.1, size: 34, bold: true, align: 'center', valign: 'bottom', name: 'b0|Frase 1' });
    T(s, 'Hoy, millones se preguntan:\n¿y ahora qué sigue?', { x: 1.17, y: 4.05, w: 11, h: 1.6, size: 40, bold: true, color: COL.accent2, align: 'center', glow: true, name: 'b1|Frase 2' });
    notes(s, 'LA GRAN IDEA', `Entra: "${G.linea1}"`, `Clic: "${G.linea2}"`);
  }
  // 6 · Personajes
  {
    const P = C.personajes;
    const s = slide('ESCENA', 'La historia', P.label);
    card(s, 0.95, 1.0, { ...P.mascota, imgFile: 'mascota-v2.png' }, 'b0|Tarjeta mascota', { imgH: 1.95 });
    card(s, 9.09, 1.0, { ...P.eugenio, imgFile: 'eugenio-v2.png' }, 'b1|Tarjeta Don Eugenio');
    card(s, 5.02, 0.85, { ...P.heroina, imgFile: 'protagonista.png' }, 'b2|Tarjeta protagonista', { hero: true, h: 5.0 });
    T(s, P.remate, { x: 0.9, y: 6.2, w: 11.5, h: 0.6, size: 24, bold: true, align: 'center', name: 'b3|Remate' });
    notes(s, 'LOS PERSONAJES (tarjetas de jugador)', 'Entra la mascota oficial de TEC360. Clic 1: Don Eugenio, el guía. Clic 2: la protagonista (Directiva). Clic 3: el remate.', `"${P.remate}"`);
  }
  // 7 · Tres actos
  {
    const Ac = C.actos;
    const s = slide('ESCENA', 'La historia', Ac.label);
    T(s, Ac.titulo, { x: 1.67, y: 0.85, w: 10, h: 0.7, size: 34, bold: true, align: 'center' });
    const pts = [[1.6, 5.4], [4.7, 2.75], [8.35, 4.85], [11.6, 2.35]];
    Ac.nodos.forEach((n, i) => {
      const [cx, cy] = pts[i], tag = i ? `b${i}` : 'b0';
      if (i) line(s, pts[i - 1][0], pts[i - 1][1], cx, cy, { color: COL.accent, w: 1.5, t: 30, name: `${tag}|Camino ${i}` });
      circ(s, { cx, cy, d: 0.5, fill: COL.surface2, line: COL.accent2, lw: 1.5, glow: COL.accent, name: `${tag}a|Nodo ${n.titulo}` });
      circ(s, { cx, cy, d: 0.16, fill: COL.white, name: `${tag}a|Centro ${n.titulo}` });
      const up = i % 2 === 1;
      s.addText([{ text: n.tag.toUpperCase(), options: { fontSize: 9, bold: true, color: COL.accent, charSpacing: 4, breakLine: true } }, { text: n.titulo, options: { fontSize: 20, bold: true, color: COL.white, breakLine: true } }, { text: n.emocion, options: { fontSize: 11, color: COL.muted } }],
        { isTextBox: true, x: cx - 1.4, y: up ? cy - 1.25 : cy + 0.35, w: 2.8, h: 0.95, fontFace: FONT, align: 'center', valign: up ? 'bottom' : 'top', margin: 0, objectName: `${tag}a|Texto ${n.titulo}` });
    });
    notes(s, 'LA EXPERIENCIA EN 3 ACTOS', ...Ac.nodos.map((n) => `${n.tag} · ${n.titulo} — ${n.emocion}`), 'Cada clic agrega el siguiente acto.');
  }

  // ================= ACTO I =================
  pres.addSection({ title: 'Acto I · El origen' });
  const O = C.origen;
  // 8 · Check-in
  {
    const s = slide('ESCENA', 'Acto I · El origen', O.label);
    stepper(s, 0);
    const k = O.checkin;
    card(s, 5.02, 1.4, { label: k.tarjeta.label, nombre: k.tarjeta.nombre, stats: k.tarjeta.stats }, 'b0|Tarjeta del invitado', { h: 3.6 });
    T(s, k.titulo, { x: 1.17, y: 5.55, w: 11, h: 0.6, size: 26, bold: true, align: 'center', name: 'b1|Título check-in' });
    emo(s, O.emocion); nota(s, k.nota.hora, k.nota.texto);
    notes(s, 'ACTO I · EL ORIGEN · 1/3 CHECK-IN', `${k.nota.hora} · ${k.nota.texto}`, 'El QR del invitado se convierte en su tarjeta de jugador (Curiosidad 64 · Siguiente paso 30).', `Clic: "${k.titulo}"`);
  }
  // 9 · Concierge
  {
    const s = slide('ESCENA', 'Acto I · El origen', O.label);
    stepper(s, 1);
    const k = O.concierge;
    img(s, 'concierge.png', { cx: 6.667, y: 1.75, h: 2.3, name: 'b0|Concierge', alt: k.staff.etiqueta });
    pill(s, k.staff.etiqueta.toUpperCase(), { x: 5.17, y: 4.15, w: 3.0, h: 0.28, size: 8, cs: 1, name: 'b0a|Etiqueta concierge' });
    for (let i = 0; i < k.grupo; i++) {
      const a = -Math.PI / 2 + i / k.grupo * Math.PI * 2;
      const cx = 6.667 + Math.cos(a) * 3.0, cy = 3.15 + Math.sin(a) * 1.9;
      circ(s, { cx, cy: cy - 0.07, d: 0.15, fill: COL.accent2, name: 'b1|Viajero' });
      s.addShape(pres.shapes.ROUND_2_SAME_RECTANGLE, { x: cx - 0.11, y: cy + 0.03, w: 0.22, h: 0.16, rectRadius: 0.5, fill: { color: COL.accent }, line: { type: 'none' }, objectName: 'b1|Viajero' });
    }
    pill(s, `${k.grupo} / ${k.grupo} VIAJEROS`, { x: 5.67, y: 5.3, w: 2.0, h: 0.34, size: 10, name: 'b1a|Contador' });
    T(s, k.titulo, { x: 1.17, y: 5.85, w: 11, h: 0.6, size: 26, bold: true, align: 'center', name: 'b1a|Título concierge' });
    emo(s, O.emocion); nota(s, k.nota.hora, k.nota.texto);
    notes(s, 'ACTO I · EL ORIGEN · 2/3 CONCIERGE', `${k.nota.hora} · ${k.nota.texto}`, `Clic: llegan los ${k.grupo} viajeros del grupo. "${k.titulo}"`);
  }
  // 10 · Túnel (línea del tiempo de educación continua)
  {
    const s = slide('ESCENA', 'Acto I · El origen', O.label);
    stepper(s, 2);
    const k = O.tunel;
    img(s, 'mascota-v2.png', { x: 0.45, y: 0.55, h: 1.35, name: 'b0|Mascota narradora', alt: 'Mascota TEC360' });
    pill(s, C.personajes.mascota.pleca.toUpperCase(), { x: 0.15, y: 1.95, w: 2.3, h: 0.24, size: 7, cs: 1, name: 'b0|Etiqueta mascota' });
    pill(s, k.voz, { x: 1.45, y: 0.82, w: 2.25, h: 0.42, size: 11, bold: false, cs: 0, color: COL.white, r: 0.35, name: 'b0a|Globo de la mascota' });
    T(s, k.titulo, { x: 1.67, y: 1.45, w: 10, h: 0.5, size: 24, bold: true, align: 'center', name: 'b0a|Título túnel' });
    const n = k.hitos.length, pw = 1.78, gap = 0.2, x0 = (W - (n * pw + (n - 1) * gap)) / 2;
    k.hitos.forEach((h, i) => {
      const x = x0 + i * (pw + gap), y = 2.45, tag = `b${i + 1}`;
      if (h.foto) img(s, path.basename(h.foto), { x, y, w: pw, h: 1.78, cover: true, name: `${tag}|Foto ${h.anio}`, alt: `${h.anio} · ${h.corto} (${h.fuente})` });
      else { rect(s, { x, y, w: pw, h: 1.78, round: 0.08, fill: COL.surface2, line: COL.accent, lt: 40, glow: COL.accent, go: 0.35, name: `${tag}|Tarjeta ${h.anio}` }); logo(s, { x, y: y + 0.6, w: pw, h: 0.6, size: 28, name: `${tag}|Logo ${h.anio}` }); }
      T(s, h.anio, { x, y: 4.33, w: pw, h: 0.42, size: 22, bold: true, color: COL.accent2, name: `${tag}|Año ${h.anio}` });
      T(s, h.corto, { x, y: 4.75, w: pw, h: 0.6, size: 12, name: `${tag}|Hito ${h.anio}` });
    });
    T(s, 'Fotos: CONECTA (Tec de Monterrey · Tecmilenio) y Observatory · Archivo VideoTEC.', { x: 3.6, y: 6.45, w: 6.1, h: 0.25, size: 8, color: COL.muted2, align: 'center' });
    emo(s, O.emocion); nota(s, k.nota.hora, k.nota.texto);
    notes(s, 'ACTO I · EL ORIGEN · 3/3 TÚNEL DEL TIEMPO', `${k.nota.hora} · ${k.nota.texto}`, 'La mascota narra el viaje. Cada clic agrega un hito de educación continua:', ...k.hitos.map((h) => `${h.anio} · ${h.texto}${h.fuente ? ' (Foto: ' + h.fuente + ')' : ''}`), '', 'VERIFICAR fechas y textos con Comunicación Institucional antes del evento.');
  }

  // ================= ACTO II =================
  pres.addSection({ title: 'Acto II · La exploración' });
  {
    const E = C.exploracion;
    const s = slide('ESCENA', 'Acto II · La exploración', E.label);
    img(s, 'protagonista.png', { cx: 2.05, y: 2.25, h: 2.45, name: 'b0|Protagonista', alt: 'Protagonista' });
    pill(s, E.pregunta, { x: 2.75, y: 2.05, w: 2.25, h: 0.46, size: 14, cs: 0, color: COL.white, r: 0.3, name: 'b0a|Pregunta' });
    pill(s, E.anfitriona.k.toUpperCase(), { x: 0.3, y: 4.78, w: 3.5, h: 0.28, size: 7, cs: 1, fill: COL.accent, color: COL.bg, lt: 0, name: 'b0a|Anfitriona' });
    T(s, E.anfitriona.t, { x: 0.3, y: 5.12, w: 3.2, h: 0.3, size: 10, color: COL.muted, align: 'center', name: 'b0a|Instrucciones' });
    T(s, E.playground.etiqueta.toUpperCase(), { x: 5.4, y: 0.72, w: 7.4, h: 0.25, size: 8, bold: true, cs: 3, color: COL.accent, align: 'right', name: 'b1|Etiqueta Playground' });
    T(s, E.playground.titulo, { x: 5.4, y: 0.95, w: 7.4, h: 0.5, size: 24, bold: true, align: 'right', name: 'b1|Título Playground' });
    const xs = [5.7, 7.5, 9.3, 11.1, 6.6, 8.4, 10.2], ys = [1.65, 1.65, 1.65, 1.65, 3.55, 3.55, 3.55];
    E.islas.forEach((isla, i) => {
      img(s, `isla-${isla.icon}.png`, { cx: xs[i], y: ys[i], w: 1.45, name: `b1a|Isla ${isla.nombre}`, alt: isla.nombre });
      T(s, isla.nombre, { x: xs[i] - 0.9, y: ys[i] + 1.3, w: 1.8, h: 0.3, size: 11, bold: true, align: 'center', name: `b1a|Nombre ${isla.nombre}` });
    });
    T(s, E.remate, { x: 4.9, y: 5.65, w: 8, h: 0.55, size: 22, bold: true, align: 'center', name: 'b2|Remate' });
    emo(s, E.emocion); nota(s, E.nota.hora, E.nota.texto);
    notes(s, 'ACTO II · LA EXPLORACIÓN', `${E.anfitriona.k}: ${E.anfitriona.t}`, `Clic 1: ${E.playground.titulo} — ${E.playground.etiqueta}.`, ...E.islas.map((i) => `· ${i.nombre}`), `Clic 2: "${E.remate}"`, `${E.nota.hora} · ${E.nota.texto}`);
  }
  // 12 · 6:00 PM
  {
    const K = C.ceremonia;
    const s = slide('ESCENA', 'Acto II · La exploración', K.label);
    circ(s, { cx: 6.667, cy: 1.95, d: 1.9, fill: COL.surface, ft: 30, line: COL.accent2, lw: 2.5, glow: COL.accent, blur: 22, go: 0.7, name: 'b0|Reloj' });
    T(s, [{ text: K.hora, options: { fontSize: 46, bold: true } }, { text: ' ' + K.ampm, options: { fontSize: 14, bold: true, color: COL.accent2 } }], { x: 5.67, y: 1.55, w: 2.0, h: 0.8, align: 'center', valign: 'middle', name: 'b0|Hora' });
    T(s, K.linea1, { x: 2.67, y: 3.05, w: 8, h: 0.5, size: 24, bold: true, align: 'center', name: 'b0a|Línea 1' });
    // butacas en 4 filas curvas
    for (let r = 0; r < 4; r++) {
      const nrow = 14 + r * 2, rad = 3.2 + r * 0.42;
      for (let i = 0; i < nrow; i++) {
        const a = Math.PI / 2 + (i - (nrow - 1) / 2) * (0.62 / (nrow - 1)) * 2;
        const cx = 6.667 + Math.cos(a) * rad * 1.45, cy = 0.95 + Math.sin(a) * rad;
        circ(s, { cx, cy: cy - 0.03, d: 0.1, fill: COL.accent2, ft: 10, name: 'Persona' });
        rect(s, { x: cx - 0.08, y: cy + 0.03, w: 0.16, h: 0.12, round: 0.3, fill: '4E7898', name: 'Butaca' });
      }
    }
    T(s, K.linea2, { x: 1.67, y: 5.95, w: 10, h: 0.6, size: 30, bold: true, align: 'center', glow: true, name: 'b1|Línea 2' });
    nota(s, K.nota.hora, K.nota.texto);
    notes(s, '6:00 PM · ARRANCA LA CEREMONIA', `"${K.linea1}"`, `Clic: "${K.linea2}"`, `${K.nota.hora} · ${K.nota.texto}`);
  }

  // ================= ACTO III =================
  pres.addSection({ title: 'Acto III · La revelación' });
  const vozTags = (s, eugeClicks) => {
    // narrador visible al inicio; en cada clic de Don Eugenio se cambia la etiqueta
    pill(s, '●  VOZ EN OFF', { x: 0.9, y: 0.95, w: 1.75, h: 0.34, size: 9, name: eugeClicks.narr0 });
    pill(s, '|||  RECREACIÓN DE VOZ · DON EUGENIO', { x: 0.9, y: 0.95, w: 3.6, h: 0.34, size: 9, fill: COL.goldDark, ft: 0, line: COL.gold, lt: 30, color: COL.gold, name: eugeClicks.eu });
    if (eugeClicks.narr1) pill(s, '●  VOZ EN OFF', { x: 0.9, y: 0.95, w: 1.75, h: 0.34, size: 9, fill: COL.surface, ft: 0, name: eugeClicks.narr1 });
  };
  const quoteBlock = (s, y, text, size, tag, firmaTag) => {
    const qh = size / 72 * 2.55;
    rect(s, { x: 0.9, y: y + 0.05, w: 0.04, h: qh + 0.3, fill: COL.gold, glow: COL.gold, blur: 8, go: 0.6, name: tag.replace(/^t/, 'b') + '|Línea de la cita' });
    T(s, `“${text}”`, { x: 1.15, y, w: 11.2, h: qh, size, bold: true, color: 'FFF8EA', name: `${tag}|Cita de Don Eugenio` });
    T(s, Q.firma, { x: 1.15, y: y + qh + 0.05, w: 6, h: 0.3, size: 12, bold: true, cs: 2, color: COL.muted, name: `${firmaTag}|Firma` });
  };
  // 13 · La plática
  {
    const P = C.platica, N = P.narracion.length;
    const s = slide('ESCENA', 'Acto III · La revelación', P.label);
    vozTags(s, { narr0: `x${N + 1}|Voz en off`, eu: `b${N + 1},x${N + 2}|Recreación de voz · Don Eugenio`, narr1: `b${N + 2}|Voz en off (regresa)` });
    P.narracion.forEach((t, i) => T(s, t, { x: 0.9, y: 1.55 + i * 0.5, w: 11.5, h: 0.45, size: 19, color: i === N - 1 ? COL.white : COL.muted, name: `t${i + 1}|Narración ${i + 1}` }));
    quoteBlock(s, 3.1, Q[P.cita], 26, `t${N + 1}`, `b${N + 1}a`);
    T(s, P.remate, { x: 0.9, y: 4.75, w: 11.5, h: 0.5, size: 22, bold: true, color: COL.accent, glow: true, name: `t${N + 2}|Remate` });
    keyboard(s);
    notes(s, 'ACTO III · LA PLÁTICA (voz en off · máquina de escribir)', 'Un clic por línea. En la cita, la etiqueta cambia a "Recreación de voz · Don Eugenio"; en el remate regresa a "Voz en off".', '', 'GUION (~30 s):', P.guion, '', `Cita (recreación de voz): “${Q[P.cita]}” ${Q.firma}`);
  }
  // 14 · El reto
  {
    const R = C.problema;
    const s = slide('ESCENA', 'Acto III · La revelación', R.label);
    const chipX = [0.75, 3.5, 6.25, 2.1, 4.85], chipY = [0.95, 0.95, 0.95, 1.4, 1.4];
    R.retos.forEach((r, i) => pill(s, r.toUpperCase(), { x: chipX[i] + 1.6, y: chipY[i], w: 2.6, h: 0.32, size: 8, cs: 1, name: `b0|Reto ${r}` }));
    const ppl = [[1.4, 2.6, 1.1], [2.9, 3.3, 0.8], [4.2, 2.4, 1.2], [5.6, 3.1, 0.9], [7.1, 2.5, 1.15], [8.5, 3.35, 0.75], [9.9, 2.55, 1.1], [11.4, 3.0, 0.95]];
    ppl.forEach(([cx, top, sc], i) => {
      person(s, cx, top, sc, { name: 'b0a|Persona' });
      s.addText('?', { shape: pres.shapes.OVAL, x: cx - 0.17, y: top - 0.45, w: 0.34, h: 0.34, fill: { color: COL.surface }, line: { color: COL.accent, width: 1 }, fontFace: FONT, fontSize: 13, bold: true, color: COL.accent2, align: 'center', valign: 'middle', margin: 0, objectName: 'b0a|Pregunta' });
    });
    T(s, R.texto, { x: 1.67, y: 4.75, w: 10, h: 1.0, size: 24, bold: true, align: 'center', name: 'b1,x2|Texto del reto' });
    // clic 2: ella y su compañero activan TEC360
    img(s, 'protagonista.png', { cx: 5.75, y: 5.0, h: 0.9, name: 'b2|Protagonista' });
    img(s, 'mascota-v2.png', { cx: 6.75, y: 4.95, h: 1.0, name: 'b2|Mascota' });
    circ(s, { cx: 10.9, cy: 4.4, d: 0.32, fill: COL.white, glow: COL.accent2, blur: 20, go: 0.9, name: 'b2|Estrella TEC360' });
    line(s, 7.3, 5.3, 10.75, 4.5, { color: COL.accent2, w: 1.25, t: 20, name: 'b2a|Camino a TEC360' });
    T(s, R.viaje, { x: 1.67, y: 6.0, w: 10, h: 0.7, size: 20, bold: true, align: 'center', name: 'b2a|Viaje' });
    notes(s, 'ACTO III · EL RETO', `Las fuerzas del reto: ${R.retos.join(' · ')}.`, `Clic 1: "${R.texto}"`, `Clic 2: "${R.viaje}"`);
  }
  // 15 · La revelación (anillo + ecosistema + frase gigante)
  {
    const Rv = C.revelacion;
    const s = slide('ESCENA BRILLO', 'Acto III · La revelación', Rv.label);
    Rv.cuenta.forEach((c, i) => T(s, c, { x: 4.67, y: 2.3, w: 4, h: 2.2, size: 150, bold: true, color: COL.accent2, align: 'center', valign: 'middle', name: `${i ? 'b' + i + 'a' : 'b0'},x${i + 1}|Cuenta ${c}` }));
    const cx = 6.667, cy = 3.6;
    circ(s, { cx, cy, d: 2.3, fill: COL.surface, ft: 20, line: COL.accent2, lw: 2.5, glow: COL.accent, blur: 30, go: 0.9, name: 'b3a|Anillo TEC360' });
    logo(s, { x: cx - 1.3, y: cy - 0.4, w: 2.6, h: 0.8, size: 46, name: 'b3a|Logo TEC360' });
    const isl = C.exploracion.islas, R2 = 2.55;
    isl.forEach((it, i) => {
      const a = -Math.PI / 2 + i / isl.length * Math.PI * 2, ix = cx + Math.cos(a) * R2 * 1.25, iy = cy + Math.sin(a) * R2 * 0.95;
      line(s, cx + Math.cos(a) * 1.2, cy + Math.sin(a) * 1.2, ix, iy, { color: COL.accent, w: 1, t: 40, name: 'b4|Conexión' });
      img(s, `isla-${it.icon}.png`, { cx: ix, y: iy - 0.45, w: 0.95, name: 'b4|Isla', alt: it.nombre });
      T(s, it.nombre, { x: ix - 0.9, y: iy + 0.35, w: 1.8, h: 0.28, size: 10, bold: true, align: 'center', name: 'b4|Nombre isla' });
    });
    rect(s, { x: 0, y: 0.7, w: W, h: 6.8, fill: '0B141B', ft: 12, name: 'b5|Velo' });
    T(s, Rv.gigante[0], { x: 1.17, y: 2.0, w: 11, h: 0.8, size: 44, bold: true, color: COL.muted, align: 'center', name: 'b5a|Todo lo que viviste hoy' });
    s.addText([{ text: 'es ', options: { color: COL.white } }, { text: 'TEC', options: { color: COL.white } }, { text: '360', options: { color: COL.accent } }, { text: '.', options: { color: COL.white } }], { isTextBox: true, x: 1.17, y: 2.85, w: 11, h: 1.6, fontFace: FONT, fontSize: 96, bold: true, align: 'center', valign: 'middle', margin: 0, objectName: 'b5a|es TEC360', shadow: { type: 'outer', color: COL.accent, blur: 24, offset: 0, angle: 0, opacity: 0.55 } });
    T(s, Rv.gigante[2], { x: 1.17, y: 4.6, w: 11, h: 0.7, size: 32, bold: true, color: COL.accent2, align: 'center', name: 'b5a|Tú. Sin límites.' });
    emo(s, Rv.emocion);
    notes(s, 'ACTO III · LA REVELACIÓN', 'Clics 1–3: cuenta regresiva 3, 2, 1 y se enciende el anillo TEC360.', 'Clic 4: las islas del Playground se conectan al centro: todo era un mismo ecosistema.', `Clic 5: "${Rv.gigante.join(' ')}"`);
  }
  // 16 · Siguiente paso: 100
  {
    const Rv = C.revelacion, P = C.personajes;
    const s = slide('ESCENA BRILLO', 'Acto III · La revelación', Rv.label);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) if (!(c >= 0 && c <= 3)) rect(s, { x: 0.5 + c * 1.04, y: 0.95 + r * 1.42, w: 0.88, h: 1.25, round: 0.08, fill: COL.surface, ft: 55, line: COL.accent, lt: 80, name: 'Invitado' });
    const heroStats = P.heroina.stats.map((st) => (st.conflicto ? { k: st.k, v: 100 } : st));
    card(s, 0.9, 1.05, { ...P.heroina, imgFile: 'protagonista.png', stats: heroStats }, 'b0|Tarjeta protagonista al 100', { hero: true, h: 5.0 });
    rect(s, { x: 4.75, y: 1.6, w: 8.0, h: 4.1, round: 0.1, fill: '0B141B', ft: 15, name: 'b1|Fondo del mensaje' });
    T(s, Rv.rumbo.titulo, { x: 5.1, y: 1.9, w: 7.5, h: 1.6, size: 54, bold: true, color: COL.accent2, glow: true, name: 'b1a|Siguiente paso: 100' });
    T(s, Rv.rumbo.texto, { x: 5.1, y: 3.6, w: 7.2, h: 1.0, size: 22, name: 'b1a|Texto' });
    Rv.rumbo.chips.forEach((c, i) => pill(s, c.toUpperCase(), { x: 5.1 + i * 2.1, y: 4.85, w: 1.95, h: 0.4, size: 10, name: 'b1a|Chip' }));
    emo(s, Rv.emocion);
    notes(s, 'ACTO III · LA REVELACIÓN · SIGUIENTE PASO', 'La protagonista completa su barra de "Siguiente paso": 100.', `Clic: "${Rv.rumbo.titulo}" ${Rv.rumbo.texto}`, `Chips: ${Rv.rumbo.chips.join(' · ')}`);
  }
  // 17 · Cierre (agradecimiento)
  {
    const K = C.cierre, Nl = K.lineas.length;
    const s = slide('ESCENA', 'Acto III · La revelación', K.label);
    vozTags(s, { narr0: 'x1|Voz en off', eu: 'b1,x2|Recreación de voz · Don Eugenio', narr1: 'b2|Voz en off (regresa)' });
    quoteBlock(s, 1.45, Q[K.cita], 24, 't1', 'b1a');
    K.lineas.forEach((t, i) => T(s, t, { x: 0.9, y: 3.2 + i * 0.47, w: 11.5, h: 0.42, size: 19, name: `t${i + 2}|Línea ${i + 1}` }));
    T(s, K.continuacion, { x: 0.9, y: 3.15 + Nl * 0.47 + 0.05, w: 11.5, h: 0.45, size: 21, bold: true, color: COL.accent, glow: true, name: `t${Nl + 2}|Continuación` });
    T(s, K.gracias, { x: 0.9, y: 3.15 + Nl * 0.47 + 0.6, w: 11.5, h: 0.55, size: 28, bold: true, name: `t${Nl + 3}|Gracias, Don Eugenio` });
    T(s, K.firma, { x: 0.9, y: 3.15 + Nl * 0.47 + 1.15, w: 6, h: 0.3, size: 13, bold: true, cs: 2, color: COL.accent2, name: `b${Nl + 3}a|Firma TEC360` });
    keyboard(s);
    notes(s, 'ACTO III · CIERRE (agradecimiento a Don Eugenio · máquina de escribir)', 'Clic 1: la cita con la etiqueta "Recreación de voz · Don Eugenio". Después, un clic por línea con "Voz en off".', '', 'GUION (~30 s):', K.guion, '', `Cita (recreación de voz): “${Q[K.cita]}” ${Q.firma}`);
  }

  // ================= EPÍLOGO Y CIERRE =================
  pres.addSection({ title: 'Epílogo y cierre' });
  {
    const Ep = C.epilogo;
    const s = slide('ESCENA', 'Epílogo y cierre', Ep.label);
    T(s, Ep.momento.toUpperCase(), { x: 1.67, y: 0.65, w: 10, h: 0.3, size: 10, bold: true, cs: 4, color: COL.muted, align: 'center' });
    const xs = C.exploracion.islas.map((_, i) => 1.4 + i * 1.75);
    islandRow(s, xs, 1.05, 0.95, 9.5, () => 'b0|Isla');
    const groups = [[2.0, 3.6], [4.6, 3.9], [7.2, 3.55], [9.9, 3.85]];
    groups.forEach(([gx, gy], gi) => {
      [[-0.45, 0.1, 0.8], [0, 0, 0.95], [0.45, 0.12, 0.8]].forEach(([dx, dy, sc]) => person(s, gx + dx, gy + dy, sc, { color: '5E93BC', t: 10, name: `b0a|Grupo ${gi + 1}` }));
      if (gi) line(s, groups[gi - 1][0] + 0.5, groups[gi - 1][1] + 0.4, gx - 0.5, gy + 0.4, { color: COL.accent2, w: 1, t: 30, dash: 'dash', name: 'b0a|Conexión' });
    });
    T(s, Ep.texto, { x: 1.67, y: 5.75, w: 10, h: 0.7, size: 28, bold: true, align: 'center', name: 'b1|Texto epílogo' });
    nota(s, Ep.nota.hora, Ep.nota.texto);
    notes(s, 'EPÍLOGO · EL NUEVO RUMBO', `${Ep.nota.hora} · ${Ep.nota.texto}`, Ep.momento, `Clic: "${Ep.texto}"`);
  }
  {
    const F = C.final;
    const s = slide('PORTADA', 'Epílogo y cierre');
    T(s, F.linea1, { x: 1.67, y: 1.0, w: 10, h: 1.0, size: 26, color: COL.muted, align: 'center', name: 'b0|Línea 1' });
    s.addText([{ text: 'Hoy, ' }, { text: 'TEC', options: { color: COL.white } }, { text: '360', options: { color: COL.accent } }, { text: F.linea2.replace(/^Hoy, TEC360/, '') }], { isTextBox: true, x: 1.67, y: 2.2, w: 10, h: 1.1, fontFace: FONT, fontSize: 32, bold: true, color: COL.white, align: 'center', margin: 0, objectName: 'b1|Línea 2' });
    T(s, F.linea3, { x: 1.67, y: 3.75, w: 10, h: 0.6, size: 28, bold: true, align: 'center', name: 'b2|Línea 3' });
    logo(s, { x: 3.67, y: 4.6, w: 6, h: 1.2, size: 72, name: 'b2a|Logo TEC360' });
    T(s, C.brand.tagline, { x: 3.67, y: 5.85, w: 6, h: 0.45, size: 18, bold: true, color: COL.accent2, align: 'center', name: 'b2a|Tagline' });
    notes(s, 'FRASE FINAL', `"${F.linea1}"`, `Clic: "${F.linea2}"`, `Clic: "${F.linea3}" + logo TEC360 · ${C.brand.tagline}`);
  }

  await pres.writeFile({ fileName: process.argv[2] });
  console.log('ok', pres.slides.length);
})();
