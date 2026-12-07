/* ==========================================================================
   TEC360 · Motor de presentación
   Slides + builds (tipo Keynote), navegación, deep linking, fullscreen,
   escalado 1920×1080 con letterbox, precarga del slide siguiente.
   ========================================================================== */
import { scenes as META, config as C } from './config.js';
import { Stars } from './stars.js';
import { SCENES } from './scenes.js';

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.toggle('rm', RM);
const W = 1920, H = 1080;
const $ = (s) => document.querySelector(s);

const stage = $('#stage');
const stars = new Stars($('#stars'), { reducedMotion: RM });
const cursor = Object.assign(document.createElement('span'), { className: 'tw-cursor' });

/* ---------------- escalado (letterbox) ---------------- */
let scale = 1;
function fit() {
  scale = Math.min(innerWidth / W, innerHeight / H);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
addEventListener('resize', fit); fit();

/* ---------------- construir slides ---------------- */
const slides = META.map((m, i) => {
  const el = document.createElement('section');
  el.className = `slide s-${m.id}`;
  el.dataset.scene = m.id;
  el.setAttribute('aria-label', m.name);
  el.setAttribute('aria-hidden', 'true');
  const scene = SCENES[m.id];
  scene.build(el);
  stage.appendChild(el);
  const builds = [...el.querySelectorAll('[data-build]')];
  const maxBuild = builds.reduce((a, b) => Math.max(a, +b.dataset.build), 0);
  return { i, el, meta: m, scene, builds, steps: scene.steps ?? maxBuild };
});
const totalPositions = slides.reduce((a, s) => a + s.steps + 1, 0);

/* ---------------- puntitos ---------------- */
const dots = $('#dots');
slides.forEach((s) => {
  const b = document.createElement('button');
  b.className = 'dot';
  b.dataset.label = s.meta.name;
  b.setAttribute('aria-label', `Ir a: ${s.meta.name}`);
  b.addEventListener('click', (e) => { e.stopPropagation(); go(s.i, 0, { jump: true }); });
  dots.appendChild(b);
});

/* ---------------- contexto de ejecución por render ---------------- */
let run = null;
function makeCtx(slide) {
  run && kill(run);
  const r = { alive: true, pending: new Set(), busy: false };
  run = r;
  return {
    el: slide.el, stars, RM, cursor,
    alive: () => r.alive,
    busy: (v) => { r.busy = v; },
    sleep: (ms) => new Promise((res) => {
      if (!r.alive) return;
      const e = { res, t: setTimeout(() => { r.pending.delete(e); if (r.alive) res(); }, ms) };
      r.pending.add(e);
    }),
    scale: () => scale,
    stageRect: () => stage.getBoundingClientRect(),
    toScreen: (x, y) => { const sr = stage.getBoundingClientRect(); return { x: sr.left + x * scale, y: sr.top + y * scale }; },
    killAnims: (root) => root.getAnimations({ subtree: true }).forEach((a) => {
      if (!(a instanceof CSSAnimation) && !(a instanceof CSSTransition)) a.cancel();
    }),
  };
}
function kill(r) { r.alive = false; r.pending.forEach((e) => clearTimeout(e.t)); r.pending.clear(); }

/* ---------------- estado y navegación ---------------- */
let cur = -1, step = 0, lastSwitch = 0;

function applyBuilds(slide, n, instant) {
  if (instant) slide.el.classList.add('instant');
  slide.el.dataset.step = n;
  slide.builds.forEach((b) => b.classList.toggle('in', +b.dataset.build <= n));
  if (instant) requestAnimationFrame(() => requestAnimationFrame(() => slide.el.classList.remove('instant')));
}

function render(slide, n, from, instant) {
  applyBuilds(slide, n, instant);
  const ctx = makeCtx(slide);
  slide.scene.render(ctx, n, { from, instant });
}

function go(i, n = 0, { jump = false, instant: forceInstant = false } = {}) {
  i = Math.max(0, Math.min(slides.length - 1, i));
  const target = slides[i];
  n = Math.max(0, Math.min(target.steps, n));

  if (i === cur) {
    if (n === step) return;
    const from = step; step = n;
    render(target, n, from, n < from || jump || forceInstant);
    updateChrome();
    return;
  }

  const dir = i > cur ? 1 : -1;
  const prev = slides[cur];
  if (prev) {
    run && kill(run);
    prev.scene.leave?.(makeCtx(prev));
    run && kill(run);
    prev.el.classList.remove('is-active');
    prev.el.classList.add('is-leaving');
    prev.el.dataset.dir = dir;
    prev.el.setAttribute('aria-hidden', 'true');
    clearTimeout(prev._t);
    prev._t = setTimeout(() => prev.el.classList.remove('is-leaving'), C.timing.transicion + 100);
  }

  // estado base del universo; cada escena lo ajusta
  stars.setWarp(false); stars.setScatter(false); stars.release(); stars.setBrightness(1); stars.setSpeed(0.012);
  if (prev) stars.reveal(0);
  if (prev && dir > 0) stars.push(0.18);

  cur = i; step = n;
  const el = target.el;
  clearTimeout(el._t);
  el.classList.remove('is-leaving');
  el.dataset.dir = dir;
  el.classList.add('pre');
  void el.offsetWidth;
  el.classList.remove('pre');
  el.classList.add('is-active');
  el.setAttribute('aria-hidden', 'false');
  // al regresar (o saltar a un build > 0), mostramos el estado completo al instante
  render(target, n, -1, (prev && dir < 0) || n > 0 || forceInstant);
  lastSwitch = performance.now();
  preload(i); preload(i + 1);
  updateChrome();
}

function next() {
  if (run?.busy) { finish(); return; }
  const s = slides[cur];
  if (step < s.steps) go(cur, step + 1);
  else if (cur < slides.length - 1) go(cur + 1, 0);
}
function prev() {
  if (step > 0) go(cur, step - 1);
  else if (cur > 0) go(cur - 1, slides[cur - 1].steps);
}
/** Si una animación larga está en curso, el primer avance la completa. */
function finish() {
  const s = slides[cur];
  render(s, step, step, true);
}

/* ---------------- UI: progreso, puntitos, URL ---------------- */
function updateChrome() {
  const before = slides.slice(0, cur).reduce((a, s) => a + s.steps + 1, 0);
  const p = (before + step) / (totalPositions - 1);
  $('#progress i').style.transform = `scaleX(${p})`;
  [...dots.children].forEach((d, k) => { d.classList.toggle('on', k === cur); d.setAttribute('aria-current', k === cur ? 'step' : 'false'); });
  const hash = `#/${slides[cur].meta.id}`;
  if (location.hash !== hash) history.replaceState(null, '', hash);
  document.title = `${slides[cur].meta.name} · TEC360 · El rumbo`;
}
function parseHash() {
  const m = location.hash.replace(/^#\/?/, '').split('/');
  if (!m[0]) return null;
  let i = /^\d+$/.test(m[0]) ? +m[0] : slides.findIndex((s) => s.meta.id === m[0]);
  if (i < 0 || i >= slides.length) return null;
  return { i, n: m[1] ? +m[1] || 0 : 0 };
}
addEventListener('hashchange', () => { const h = parseHash(); if (h && h.i !== cur) go(h.i, h.n, { jump: true }); });

/* ---------------- precarga ---------------- */
function preload(i) {
  const s = slides[i]; if (!s || s.loaded) return;
  s.loaded = true;
  s.el.querySelectorAll('img[data-src]').forEach((img) => { img.src = img.dataset.src; img.removeAttribute('data-src'); img.decode?.().catch(() => {}); });
}

/* ---------------- fullscreen ---------------- */
const fsBtn = $('#fs');
function toggleFS() {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
  else document.exitFullscreen?.();
}
fsBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleFS(); });
document.addEventListener('fullscreenchange', () => {
  const on = !!document.fullscreenElement;
  fsBtn.classList.toggle('is-fs', on);
  fsBtn.setAttribute('aria-label', on ? 'Salir de pantalla completa' : 'Pantalla completa');
  fsBtn.title = on ? 'Salir de pantalla completa (F)' : 'Pantalla completa (F)';
});

/* ---------------- entrada: teclado, clic, swipe, clickers ---------------- */
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key;
  if (['ArrowRight', 'ArrowDown', ' ', 'PageDown', 'Enter', 'n', 'N'].includes(k)) { e.preventDefault(); next(); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace', 'p', 'P'].includes(k)) { e.preventDefault(); prev(); }
  else if (k === 'f' || k === 'F') { e.preventDefault(); toggleFS(); }
  else if (k === 'Home') go(0, 0, { jump: true });
  else if (k === 'End') go(slides.length - 1, 0, { jump: true });
  else if (k === 'b' || k === 'B' || k === '.') document.body.classList.toggle('blackout');
  else if (k === '?' || k === 'h' || k === 'H') document.body.classList.toggle('show-help');
  else if (k === 'Escape') document.body.classList.remove('show-help', 'blackout');
  wake();
});

$('#viewport').addEventListener('click', (e) => {
  if (e.target.closest('button, a')) return;
  if (document.body.classList.contains('blackout')) { document.body.classList.remove('blackout'); return; }
  (e.clientX > innerWidth / 2 ? next : prev)();
});

let tx = 0, ty = 0, tt = 0;
addEventListener('touchstart', (e) => { const t = e.changedTouches[0]; tx = t.clientX; ty = t.clientY; tt = Date.now(); }, { passive: true });
addEventListener('touchend', (e) => {
  const t = e.changedTouches[0]; const dx = t.clientX - tx, dy = t.clientY - ty;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) && Date.now() - tt < 800) {
    e.preventDefault();
    (dx < 0 ? next : prev)();
  }
}, { passive: false });

/* ---------------- ocultar controles y cursor en reposo ---------------- */
let idleT;
function wake() {
  document.body.classList.remove('idle');
  clearTimeout(idleT);
  idleT = setTimeout(() => document.body.classList.add('idle'), 2600);
}
addEventListener('pointermove', wake); wake();

/* ---------------- arranque ---------------- */
const start = parseHash();
if (!start || start.i === 0) stars.hideAll();
preload(0);
document.fonts.ready.then(() => {
  go(start ? start.i : 0, start ? start.n : 0, { instant: !!start && start.i !== 0 });
  document.body.classList.add('ready');
});

// expuesto para pruebas
window.__deck = { go, next, prev, get state() { return { cur, step, steps: slides[cur]?.steps, busy: !!run?.busy }; } };
