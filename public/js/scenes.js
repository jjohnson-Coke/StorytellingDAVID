/* ==========================================================================
   TEC360 · Escenas
   Cada escena exporta:
     build(el, api)               → arma el DOM una sola vez (con textos de config.js)
     steps                        → número de builds (además del estado inicial 0)
     render(ctx, n, {from, instant}) → lleva la escena al build n.
        · instant=true: estado final inmediato (al regresar, saltar o terminar)
        · from: build anterior (-1 al entrar)
     leave(ctx)                   → (opcional) limpieza al salir
   Los elementos con [data-build="n"] se muestran solos (clase .in) cuando step ≥ n.
   ========================================================================== */
import { config as C, quotes as Q } from './config.js';

/* ---------------- utilidades ---------------- */
const html = (s) => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content.firstElementChild; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const $ = (root, sel) => root.querySelector(sel);
const $$ = (root, sel) => [...root.querySelectorAll(sel)];
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

const label = (text, extra = '') => `<div class="scene-label ${extra}"><span class="spark"></span>${esc(text)}</div>`;
const emotion = (text, build = 0) => `<div class="emotion b" data-build="${build}"><span class="emotion-k">Emoción</span><span class="emotion-v">${esc(text)}</span></div>`;

function statRow({ k, v, conflicto }) {
  const num = typeof v === 'number';
  return `<li class="stat${conflicto ? ' is-conflict' : ''}${num ? '' : ' is-infinite'}" style="--v:${num ? v : 100}">
    <span class="stat-k">${esc(k)}</span><span class="stat-track"><i></i></span>
    <span class="stat-v" data-to="${num ? v : ''}">${num ? 0 : esc(v)}</span></li>`;
}

function card(spec, kind = '') {
  const stats = spec.legado ? [spec.legado] : spec.stats || [];
  return `<article class="card ${kind}">
    ${kind.includes('legend') ? '<div class="card-particles">' + '<i></i>'.repeat(14) + '</div>' : ''}
    <header class="card-head"><span class="card-label">${esc(spec.label)}</span>${spec.badge ? `<span class="card-badge">${esc(spec.badge)}</span>` : ''}</header>
    <div class="card-art">${spec.img ? `<img data-src="${spec.img}" alt="${esc(spec.nombre)}" draggable="false">` : avatarSVG()}${spec.pleca ? `<span class="card-pleca">${esc(spec.pleca)}</span>` : ''}</div>
    <h3 class="card-name">${esc(spec.nombre)}</h3>
    ${spec.rol ? `<p class="card-role">${esc(spec.rol)}</p>` : ''}
    <ul class="stats">${stats.map(statRow).join('')}</ul>
  </article>`;
}

function fillCard(cardEl, instant, delay = 0) {
  cardEl.classList.add('is-filled');
  $$(cardEl, '.stat-v[data-to]').forEach((n, i) => {
    const to = +n.dataset.to;
    if (!n.dataset.to) return;
    countUp(n, 0, to, instant ? 0 : 1300, instant ? 0 : delay + 250 + i * 120);
  });
}
function resetCard(cardEl) {
  cardEl.classList.remove('is-filled');
  $$(cardEl, '.stat-v[data-to]').forEach((n) => { if (n.dataset.to) n.textContent = '0'; });
}
function countUp(el, from, to, dur, delay = 0) {
  clearTimeout(el._t); cancelAnimationFrame(el._raf);
  if (!dur) { el.textContent = to; return; }
  el._t = setTimeout(() => {
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) el._raf = requestAnimationFrame(tick);
    };
    el._raf = requestAnimationFrame(tick);
  }, delay);
}

const avatarSVG = () => `<svg viewBox="0 0 200 200" class="avatar"><circle cx="100" cy="100" r="96" fill="#132A3A" stroke="#6CB4E4" stroke-opacity=".5" stroke-width="2"/><circle cx="100" cy="80" r="34" fill="#6CB4E4" opacity=".75"/><path d="M38 170c8-36 34-52 62-52s54 16 62 52" fill="#6CB4E4" opacity=".75"/></svg>`;

const ICONS = {
  robot: '<rect x="4" y="8" width="16" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 8V4.5M10 4h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M9.5 13v2M14.5 13v2M2 13v3M22 13v3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  birrete: '<path d="M2 9l10-5 10 5-10 5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M6 11v5c2 2 10 2 12 0v-5M22 9v5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  esfera: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  espejo: '<rect x="6" y="2.5" width="12" height="19" rx="6" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="9.5" r="2" fill="currentColor"/><path d="M8.8 17c.4-2.4 1.6-3.6 3.2-3.6s2.8 1.2 3.2 3.6" fill="currentColor"/>',
  busqueda: '<circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  microfono: '<rect x="9" y="2.5" width="6" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21M9 21h6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="9" cy="10.5" r="1.1" fill="currentColor"/><circle cx="12" cy="10.5" r="1.1" fill="currentColor"/><circle cx="15" cy="10.5" r="1.1" fill="currentColor"/>',
  brujula: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 5l2.4 7L12 19l-2.4-7z" fill="currentColor"/>',
  red: '<circle cx="5" cy="17" r="2.6" fill="currentColor"/><circle cx="19" cy="17" r="2.6" fill="currentColor"/><circle cx="12" cy="5" r="2.6" fill="currentColor"/><path d="M5 17L12 5l7 12z" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  chispa: '<path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z" fill="currentColor"/>',
  trofeo: '<path d="M7 3h10v5a5 5 0 01-10 0zM7 5H3v2a4 4 0 004 4M17 5h4v2a4 4 0 01-4 4M12 13v4M8 21h8l-1-4H9z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  brote: '<path d="M12 21V11M12 12C12 7 8 5 4 5c0 5 3 7 8 7zM12 10c0-4 3-7 8-7 0 5-3 8-8 8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
};
let islandUid = 0;
function islandSVG(icon) {
  const id = 'is' + (islandUid++);
  return `<svg viewBox="0 0 220 220" class="island-svg" aria-hidden="true">
    <defs>
      <linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A8D8F5"/><stop offset="1" stop-color="#6CB4E4"/></linearGradient>
      <linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1F4561"/><stop offset="1" stop-color="#0F1E28" stop-opacity="0"/></linearGradient>
      <radialGradient id="${id}g"><stop offset="0" stop-color="#6CB4E4" stop-opacity=".55"/><stop offset="1" stop-color="#6CB4E4" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="110" cy="100" r="104" fill="url(#${id}g)"/>
    <path d="M32 118 C 52 176, 90 212, 112 214 C 136 210, 170 172, 188 118 Z" fill="url(#${id}r)"/>
    <path d="M70 150 l10 24 M140 150 l-8 30 M108 170 v28" stroke="#2C5C80" stroke-width="3" stroke-linecap="round" opacity=".7"/>
    <ellipse cx="110" cy="118" rx="80" ry="22" fill="url(#${id}t)"/>
    <ellipse cx="110" cy="114" rx="70" ry="15" fill="#CFEAFB" opacity=".55"/>
    <g transform="translate(86 52) scale(2)" color="#FFFFFF">${ICONS[icon] || ICONS.chispa}</g>
  </svg>`;
}

function personSVG() {
  return `<svg viewBox="0 0 80 160" class="person" aria-hidden="true"><circle cx="40" cy="26" r="18"/><path d="M12 160 L16 84 C 18 58, 28 50, 40 50 C 52 50, 62 58, 64 84 L 68 160 Z"/></svg>`;
}
function questionSVG() {
  return `<svg viewBox="0 0 40 40" class="qmark" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="rgba(18,34,46,.85)" stroke="#6CB4E4" stroke-width="1.5"/><text x="20" y="27.5" text-anchor="middle" font-size="22" font-weight="700" fill="#A8D8F5">?</text></svg>`;
}
function compassSVG() {
  return `<svg viewBox="0 0 40 40" class="compass" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="none" stroke="#6CB4E4" stroke-width="1.5" opacity=".7"/><g class="needle"><path d="M20 5 L24 20 L20 35 L16 20Z" fill="#A8D8F5" opacity=".9"/><path d="M20 5 L24 20 L16 20Z" fill="#fff"/></g></svg>`;
}

function hitoPhoto(h) {
  if (h.foto) return `<img data-src="${h.foto}" alt="${esc(h.texto)}" draggable="false">`;
  if (h.inst === C.brand.name) return `<div class="brand-photo"><div class="logo-word"><span class="w-tec">TEC</span><span class="w-360">360</span></div></div>`;
  return photoPlaceholder(h.anio);
}
function photoPlaceholder(anio) {
  return `<svg viewBox="0 0 320 200" class="photo-ph" aria-hidden="true"><defs><linearGradient id="ph${anio}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1A3A52"/><stop offset="1" stop-color="#0F1E28"/></linearGradient></defs>
  <rect width="320" height="200" fill="url(#ph${anio})"/><path d="M0 160 L90 96 L150 140 L210 80 L320 156 V200 H0Z" fill="#6CB4E4" opacity=".22"/>
  <circle cx="246" cy="54" r="16" fill="#A8D8F5" opacity=".5"/><text x="16" y="186" fill="#B8C7D3" font-size="13" letter-spacing="3" opacity=".7">FOTO · ${esc(anio)}</text></svg>`;
}

/* Pseudo-QR determinista */
function qrSVG() {
  const N = 25, cell = 12; let rects = '';
  let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const finder = (x, y) => x < 7 && y < 7 || x >= N - 7 && y < 7 || x < 7 && y >= N - 7;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (finder(x, y)) continue;
    if (rnd() > 0.52) rects += `<rect x="${x * cell}" y="${y * cell}" width="${cell}" height="${cell}" rx="2"/>`;
  }
  const f = (x, y) => `<rect x="${x * cell + 3}" y="${y * cell + 3}" width="${7 * cell - 6}" height="${7 * cell - 6}" rx="14" fill="none" stroke="#fff" stroke-width="12"/><rect x="${(x + 2) * cell}" y="${(y + 2) * cell}" width="${3 * cell}" height="${3 * cell}" rx="6"/>`;
  return `<svg viewBox="-12 -12 ${N * cell + 24} ${N * cell + 24}" class="qr-svg" fill="#fff">${rects}${f(0, 0)}${f(N - 7, 0)}${f(0, N - 7)}</svg>`;
}

/* Aro del logo en 3D: la mitad de arriba pasa por detrás de las letras y la de abajo por enfrente.
   Se dibujan dos copias sincronizadas; la de enfrente solo muestra la mitad inferior. */
function orbitSVG(side, key = 'cover') {
  const id = `orbit-${key}-${side}`;
  const clip = side === 'front' ? `<clipPath id="${id}-clip"><rect x="0" y="150" width="1000" height="160"/></clipPath>` : '';
  return `<svg class="logo-orbit orbit-${side}" viewBox="0 0 1000 300" aria-hidden="true">
    <defs><linearGradient id="${id}-g"><stop offset="0" stop-color="#6CB4E4" stop-opacity="0"/><stop offset=".5" stop-color="#A8D8F5"/><stop offset="1" stop-color="#6CB4E4" stop-opacity="0"/></linearGradient>${clip}</defs>
    <g ${side === 'front' ? `clip-path="url(#${id}-clip)"` : ''}>
      <ellipse cx="500" cy="150" rx="470" ry="96" fill="none" stroke="url(#${id}-g)" stroke-width="2"/>
      <circle r="6" fill="#fff" class="orbit-dot"><animateMotion begin="0s" dur="9s" repeatCount="indefinite" path="M30,150 a470,96 0 1,0 940,0 a470,96 0 1,0 -940,0"/></circle>
    </g></svg>`;
}

/* Máquina de escribir */
function keyboardHTML() {
  const rows = ['QWERTYUIOP', 'ASDFGHJKLÑ', 'ZXCVBNM'];
  return `<div class="keyboard" aria-hidden="true">${rows.map((r) => `<div class="krow">${[...r].map((k) => `<span class="key" data-k="${k}">${k}</span>`).join('')}</div>`).join('')}<div class="krow"><span class="key key-space" data-k=" "></span></div></div>`;
}
function pressKey(kb, ch) {
  if (!kb) return;
  const k = ch === ' ' ? ' ' : ch.toUpperCase();
  let key = kb.querySelector(`.key[data-k="${CSS.escape(k)}"]`);
  if (!key) { const keys = kb.querySelectorAll('.key'); key = keys[(ch.charCodeAt(0) * 7) % keys.length]; }
  key.classList.remove('down'); void key.offsetWidth; key.classList.add('down');
}
async function type(ctx, line, text, kb) {
  const out = $(line, '.tw-text');
  line.appendChild(ctx.cursor);
  line.classList.add('in');
  for (let i = 0; i <= text.length; i++) {
    if (!ctx.alive()) return;
    out.textContent = text.slice(0, i);
    if (i < text.length) {
      const ch = text[i];
      pressKey(kb, ch);
      const base = C.timing.tecleo;
      await ctx.sleep(/[,.…:]/.test(ch) ? base * 7 : base * (0.55 + Math.random() * 0.9));
    }
  }
}
function setTyped(line, text, cursor) { $(line, '.tw-text').textContent = text; line.classList.add('in'); if (cursor) line.appendChild(cursor); }
function clearTyped(line) { $(line, '.tw-text').textContent = ''; line.classList.remove('in'); }
/* Máquina de escribir por pasos: seq[k] son las líneas del clic k+1 ([línea, texto, pausa]).
   Lo de clics anteriores aparece ya escrito; solo se teclea lo del clic actual. */
function typeSteps(ctx, seq, n, instant, kb, first) {
  // Lo de clics anteriores se queda escrito y pasa a segundo plano (sin borrarse, para que la transición sea suave);
  // solo se teclea lo del clic actual, que entra con su propia animación.
  seq.forEach((group, k) => group.forEach(([l, t]) => {
    l.classList.remove('cur');
    if (k < n - 1) { if (l.classList.contains('in')) $(l, '.tw-text').textContent = t; else setTyped(l, t); l.classList.add('past'); }
    else { clearTyped(l); l.classList.remove('past'); }
  }));
  if (n === 0) { first.classList.add('in', 'cur'); first.appendChild(ctx.cursor); return; }
  const now = seq[n - 1] || [];
  now.forEach(([l]) => l.classList.add('cur'));
  if (instant) { now.forEach(([l, t]) => setTyped(l, t)); const last = now.at(-1); if (last) last[0].appendChild(ctx.cursor); return; }
  ctx.busy(true);
  (async () => {
    for (const [l, t, wait] of now) { if (wait) await ctx.sleep(wait); if (!ctx.alive()) return; await type(ctx, l, t, kb); }
    ctx.busy(false);
  })();
}
/* Etiqueta de quién habla: narrador (voz en off) o recreación de voz de Don Eugenio */
function vozTagHTML(t) {
  return `<div class="vo-tag"><span class="vt vt-n">${t.narrador}</span><span class="vt vt-e"><i class="wave"><b></b><b></b><b></b><b></b></i>${t.eugenio}</span></div>`;
}


/* ==========================================================================
   ESCENAS
   ========================================================================== */
export const SCENES = {

  /* 0 · PORTADA ------------------------------------------------------------ */
  portada: {
    // Paso 0: negro total, esperando. El primer clic (o →) arranca la animación.
    steps: 1,
    build(el) {
      el.innerHTML = `<div class="cover">
        <div class="logo" aria-label="${esc(C.brand.name)}">
          ${orbitSVG('back')}${orbitSVG('front')}
          <div class="logo-word"><span class="w-tec">TEC</span><span class="w-360">360</span></div>
        </div>
        <p class="cover-sub">${esc(C.brand.tagline)}</p>
      </div>`;
    },
    render(ctx, n, { instant }) {
      const { el, stars } = ctx;
      const word = $(el, '.logo-word');
      const rect = () => word.getBoundingClientRect();
      if (n === 0) {
        el.classList.remove('show-logo', 'show-sub');
        stars.release();
        stars.hideAll();
        return;
      }
      if (instant) {
        stars.reveal(0);
        stars.release();
        el.classList.add('show-logo', 'show-sub');
        return;
      }
      el.classList.remove('show-logo', 'show-sub');
      ctx.busy(true);
      (async () => {
        stars.hideAll();
        await ctx.sleep(200);
        stars.reveal(2600);
        await ctx.sleep(2700);
        await document.fonts.ready;
        if (!ctx.alive()) return;
        stars.formText(C.brand.name, rect, { sizeRatio: 1, duration: 2600 });
        await ctx.sleep(2500);
        el.classList.add('show-logo');
        await ctx.sleep(1100);
        el.classList.add('show-sub');
        // las estrellas que formaron las letras regresan al cielo: queda el logo limpio
        await ctx.sleep(700);
        stars.release();
        ctx.busy(false);
      })();
    },
  },

  /* 1 · LA GRAN IDEA ------------------------------------------------------- */
  'gran-idea': {
    steps: 1,
    build(el) {
      el.innerHTML = `${label(C.granIdea.label)}
        <div class="center-stack">
          <h1 class="display l1 b" data-build="0">${esc(C.granIdea.linea1)}</h1>
          <h1 class="display l2 b" data-build="1">${esc(C.granIdea.linea2)}</h1>
        </div>`;
    },
    render(ctx, n) {
      // centra la frase 1 sola: la baja la mitad de lo que ocupa la frase 2 (+ separación)
      const l2 = $(ctx.el, '.l2');
      ctx.el.style.setProperty('--l1-shift', `${(l2.offsetHeight + 56) / 2}px`);
      ctx.stars.setBrightness(n >= 1 ? 0.22 : 1);
      ctx.el.classList.toggle('is-lost', n >= 1);
    },
  },

  /* 2 · LOS PERSONAJES ----------------------------------------------------- */
  personajes: {
    steps: 3,
    build(el) {
      const P = C.personajes;
      el.innerHTML = `${label(P.label)}
        <div class="cards-zoom"><div class="cards">
          <div class="card-slot slot-left b" data-build="0">${card(P.mascota, 'card--side')}</div>
          <div class="card-slot slot-center b" data-build="2">${card(P.heroina, 'card--hero')}</div>
          <div class="card-slot slot-right b" data-build="1">${card(P.eugenio, 'card--side card--mentor')}</div>
        </div></div>
        <p class="remate b" data-build="3">${esc(P.remate)}</p>`;
    },
    render(ctx, n, { instant }) {
      const { el } = ctx;
      ctx.stars.setBrightness(0.7);
      const order = [['.slot-left', 0], ['.slot-right', 1], ['.slot-center', 2]];
      order.forEach(([sel, b]) => {
        const c = $(el, sel + ' .card');
        if (n >= b) { if (!c.classList.contains('is-filled') || instant) fillCard(c, instant || n > b, 350); }
        else resetCard(c);
      });
      const zoom = $(el, '.cards-zoom');
      if (n >= 3) {
        // acercar la cámara a la barra de Rumbo
        zoom.style.transition = 'none'; zoom.style.transform = 'none'; void zoom.offsetWidth;
        const bar = $(el, '.card--hero .is-conflict');
        const s = ctx.scale();
        const sr = ctx.stageRect();
        const r = bar.getBoundingClientRect();
        const bx = (r.left + r.width / 2 - sr.left) / s, by = (r.top + r.height / 2 - sr.top) / s;
        const Z = 2.15;
        const tx = 960 - bx, ty = 470 - by;
        zoom.style.transformOrigin = `${bx}px ${by}px`;
        void zoom.offsetWidth;
        zoom.style.transition = instant ? 'none' : `transform 1.8s ${EASE}`;
        zoom.style.transform = `translate(${tx}px, ${ty}px) scale(${Z})`;
        el.classList.add('zoomed');
      } else {
        zoom.style.transition = instant ? 'none' : `transform 1.2s ${EASE}`;
        zoom.style.transform = 'none';
        el.classList.remove('zoomed');
      }
    },
  },

  /* 3 · LA EXPERIENCIA EN 3 ACTOS ----------------------------------------- */
  'tres-actos': {
    steps: 3,
    build(el) {
      const A = C.actos;
      const P = [[330, 700], [800, 450], [1290, 640], [1650, 330]];
      const paths = [
        `M${P[0][0]},${P[0][1]} C 480,560 600,470 ${P[1][0]},${P[1][1]}`,
        `M${P[1][0]},${P[1][1]} C 1000,430 1100,640 ${P[2][0]},${P[2][1]}`,
        `M${P[2][0]},${P[2][1]} C 1450,640 1520,380 ${P[3][0]},${P[3][1]}`,
      ];
      const node = (p, a, i) => `<g transform="translate(${p[0]} ${p[1]})"><g class="node b ${i === 3 ? 'is-epilogue' : ''}" data-build="${i}">
          <circle r="70" class="node-halo"/><circle r="15" class="node-core"/><circle r="30" class="node-ring"/>
          <path d="M0 -24 L5 -5 L24 0 L5 5 L0 24 L-5 5 L-24 0 L-5 -5Z" class="node-star"/>
          <text y="${i === 1 || i === 3 ? -112 : 104}" class="node-tag" text-anchor="middle">${esc(a.tag.toUpperCase())}</text>
          <text y="${i === 1 || i === 3 ? -62 : 154}" class="node-title" text-anchor="middle">${esc(a.titulo)}</text>
          <text y="${i === 1 || i === 3 ? -28 : 190}" class="node-emo" text-anchor="middle">${esc(a.emocion)}</text>
        </g></g>`;
      el.innerHTML = `${label(A.label)}
        <h2 class="title-top b" data-build="0">${esc(A.titulo)}</h2>
        <svg class="constellation" viewBox="0 0 1920 1080">
          ${paths.map((d, i) => `<path d="${d}" pathLength="1" class="c-line b ${i === 2 ? 'is-epilogue' : ''}" data-build="${i + 1}"/>`).join('')}
          ${A.nodos.map((a, i) => node(P[i], a, i)).join('')}
        </svg>`;
    },
    render() {},
  },

  /* 4 · ACTO I · EL ORIGEN ------------------------------------------------- */
  origen: {
    steps: 2,
    build(el) {
      const O = C.origen;
      const t = O.checkin.tarjeta;
      el.innerHTML = `${label(O.label)}
        <ol class="stepper">${O.pasos.map((p, i) => `<li data-i="${i}"><b>${i + 1}</b>${esc(p)}</li>`).join('')}</ol>
        <div class="panel panel-checkin">
          <div class="qr-wrap"><div class="qr">${qrSVG()}<span class="scanline"></span><span class="qr-corners"></span></div></div>
          <div class="guest-card">${card({ label: t.label, nombre: t.nombre, stats: t.stats }, 'card--guest')}</div>
          <p class="caption">${esc(O.checkin.titulo)}</p>
        </div>
        ${[O.checkin.nota, O.concierge.nota, O.tunel.nota].map((nt, i) => nt ? `<div class="note note-panel" data-p="${i}"><span class="note-time">${esc(nt.hora)}</span><span>${esc(nt.texto)}</span></div>` : '').join('')}
        <div class="panel panel-concierge">
          <div class="welcome">
            <div class="welcome-mascot welcome-staff"><img data-src="${O.concierge.staff.img}" alt=""><span class="staff-tag">${esc(O.concierge.staff.etiqueta)}</span></div>
            <div class="travelers">${Array.from({ length: O.concierge.grupo }, (_, i) => `<span class="traveler" style="--i:${i}"></span>`).join('')}</div>
            <div class="group-count"><span class="gc-n">0</span><span class="gc-k">/ ${O.concierge.grupo} viajeros</span></div>
          </div>
          <p class="caption">${esc(O.concierge.titulo)}</p>
        </div>
        <div class="panel panel-tunel">
          <div class="tunnel">${O.tunel.hitos.map((h, i) => `<div class="hito" data-i="${i}">
              <div class="hito-photo">${hitoPhoto(h)}${h.fuente ? `<span class="hito-src">Foto: ${esc(h.fuente)}</span>` : ''}</div>
              <div class="hito-row"><div class="hito-anio">${esc(h.anio)}</div>${h.inst ? `<span class="hito-inst">${esc(h.inst)}</span>` : ''}</div><p class="hito-txt">${esc(h.texto)}</p></div>`).join('')}</div>
          <div class="photo-strip">${O.tunel.hitos.map((h, i) => `<figure class="tl-star" data-i="${i}" style="--i:${i}"><span class="ps-photo">${hitoPhoto(h)}</span><figcaption><b>${esc(h.anio)}</b><em>${esc(h.corto || h.inst || '')}</em></figcaption></figure>`).join('')}</div>
          <div class="narrator"><img data-src="${C.personajes.mascota.img}" alt="">${C.personajes.mascota.pleca ? `<span class="narrator-tag">${esc(C.personajes.mascota.pleca)}</span>` : ''}<span class="bubble">${esc(O.tunel.voz)}</span></div>
          <p class="caption caption-top">${esc(O.tunel.titulo)}</p>
        </div>
        ${emotion(O.emocion)}`;
    },
    render(ctx, n, { instant, from }) {
      const { el, stars } = ctx;
      el.dataset.panel = n;
      $$(el, '.stepper li').forEach((li, i) => { li.classList.toggle('on', i === n); li.classList.toggle('done', i < n); });
      stars.setWarp(false); stars.setBrightness(0.8);
      ctx.killAnims(el);

      // (a) Check-in
      const pc = $(el, '.panel-checkin');
      if (n === 0) {
        pc.classList.remove('scanned');
        resetCard($(pc, '.card'));
        if (instant) { pc.classList.add('scanned'); fillCard($(pc, '.card'), true); }
        else (async () => {
          ctx.busy(true);
          await ctx.sleep(2300);
          pc.classList.add('scanned');
          stars.pulse(0.25);
          await ctx.sleep(500);
          fillCard($(pc, '.card'), false);
          ctx.busy(false);
        })();
      }

      // (b) Concierge
      const pg = $(el, '.panel-concierge');
      const gc = $(pg, '.gc-n');
      pg.classList.toggle('arrived', n === 1);
      if (n === 1) countUp(gc, 0, C.origen.concierge.grupo, instant ? 0 : 1600, instant ? 0 : 500);
      else gc.textContent = '0';

      // (c) Túnel línea del tiempo
      const pt = $(el, '.panel-tunel');
      const hitos = $$(pt, '.hito');
      const tls = $$(pt, '.tl-star');
      pt.classList.remove('settled');
      hitos.forEach((h) => h.classList.remove('flying'));
      tls.forEach((s) => s.classList.remove('lit'));
      if (n !== 2) return;
      if (instant || ctx.RM) {
        tls.forEach((s) => s.classList.add('lit'));
        pt.classList.add('settled');
        stars.setSpeed(0.05);
        return;
      }
      ctx.busy(true);
      (async () => {
        stars.setWarp(true);
        await ctx.sleep(900);
        const D = C.timing.hitoMs;
        for (let i = 0; i < hitos.length; i++) {
          if (!ctx.alive()) return;
          const h = hitos[i];
          const side = i % 2 ? 1 : -1;
          h.classList.add('flying');
          h.animate([
            { transform: 'translate(-50%,-50%) translate(0px,-40px) scale(.12)', opacity: 0, filter: 'blur(6px)' },
            { transform: `translate(-50%,-50%) translate(${side * 330}px,-10px) scale(1)`, opacity: 1, filter: 'blur(0)', offset: 0.42 },
            { transform: `translate(-50%,-50%) translate(${side * 400}px,0px) scale(1.08)`, opacity: 1, filter: 'blur(0)', offset: 0.78 },
            { transform: `translate(-50%,-50%) translate(${side * 1100}px,90px) scale(2.3)`, opacity: 0, filter: 'blur(8px)' },
          ], { duration: D * 1.7, easing: 'cubic-bezier(.45,0,.35,1)', fill: 'forwards' });
          await ctx.sleep(D * 0.62);
          tls[i].classList.add('lit');
          await ctx.sleep(D * 0.38);
        }
        await ctx.sleep(D * 0.7);
        if (!ctx.alive()) return;
        stars.setWarp(false); stars.setSpeed(0.05);
        pt.classList.add('settled');
        ctx.busy(false);
      })();
    },
    leave(ctx) { ctx.stars.setWarp(false); },
  },

  /* 5 · ACTO II · LA EXPLORACIÓN ------------------------------------------ */
  exploracion: {
    steps: 2,
    build(el) {
      const E = C.exploracion;
      const POS = [[720, 330], [1020, 290], [1320, 330], [1620, 290], [870, 630], [1170, 660], [1470, 630]];
      el.innerHTML = `${label(E.label)}
        <div class="explorer"><img data-src="${C.personajes.heroina.img}" alt=""><span class="bubble bubble-big">${esc(E.pregunta)}</span>${E.anfitriona ? `<div class="host-tag"><span class="host-k">${esc(E.anfitriona.k)}</span><span class="host-t">${esc(E.anfitriona.t)}</span></div>` : ''}</div>
        <div class="playground b" data-build="1"><span class="pg-k">${esc(E.playground.etiqueta)}</span><span class="pg-t">${esc(E.playground.titulo)}</span></div>
        <div class="islands">${E.islas.map((is, i) => `<div class="island b" data-build="1" style="--x:${POS[i % POS.length][0]}px;--y:${POS[i % POS.length][1]}px;--d:${200 + i * 130}ms;--bob:${4.5 + i * 0.6}s">
            <div class="island-float">${islandSVG(is.icon)}
            <div class="island-meta"><span class="island-k">Isla ${i + 1}</span><span class="island-n">${esc(is.nombre)}</span></div></div></div>`).join('')}</div>
        <p class="remate b" data-build="2">${esc(E.remate)}</p>
        <div class="note b" data-build="2"><span class="note-time">${esc(E.nota.hora)}</span><span>${esc(E.nota.texto)}</span></div>
        ${emotion(E.emocion)}`;
    },
    render(ctx, n) {
      ctx.stars.setBrightness(0.85);
      ctx.el.dataset.phase = n;
    },
  },

  /* 5b · 6:00 PM · ARRANCA LA CEREMONIA --------------------------------- */
  ceremonia: {
    steps: 2,
    build(el) {
      const K = C.ceremonia;
      // butacas del Ágora en filas curvas
      const seats = [];
      [13, 15, 17, 19].forEach((k, row) => {
        const w = 820 + row * 170;
        for (let j = 0; j < k; j++) {
          const x = 960 - w / 2 + (w * j) / (k - 1);
          const y = 560 + row * 68 - Math.pow((x - 960) / 960, 2) * 120;
          seats.push(`<span class="seat" style="--x:${x.toFixed(0)}px;--y:${y.toFixed(0)}px;--d:${(row * 0.15 + Math.abs(j - (k - 1) / 2) * 0.04).toFixed(2)}s"></span>`);
        }
      });
      el.innerHTML = `${label(K.label)}
        <div class="clock-wrap">
          <svg class="clock-ring" viewBox="0 0 400 400"><circle cx="200" cy="200" r="186" class="cr-bg"/><circle cx="200" cy="200" r="186" pathLength="1" class="cr-fg"/></svg>
          <div class="clock-time"><b>${esc(K.hora)}</b><span>${esc(K.ampm)}</span></div>
        </div>
        <div class="seats">${seats.join('')}</div>
        <p class="cer-l1 b" data-build="1">${esc(K.linea1)}</p>
        <p class="cer-l2 b" data-build="2">${esc(K.linea2)}</p>
        <div class="note b" data-build="0"><span class="note-time">${esc(K.nota.hora)}</span><span>${esc(K.nota.texto)}</span></div>`;
    },
    render(ctx, n) {
      ctx.stars.setBrightness(n >= 2 ? 0.35 : 0.7);
      ctx.el.dataset.phase = n;
      if (n === 2) ctx.stars.pulse(0.3);
    },
  },

  /* 6 · ACTO III · LA PLÁTICA (máquina de escribir + voz en off) ------- */
  platica: {
    steps: C.platica.narracion.length + 2, // narración (1 clic por línea) → cita → remate
    build(el) {
      const P = C.platica;
      el.innerHTML = `${label(P.label)}
        ${vozTagHTML(P.vozTag)}
        <div class="typewriter">
          <div class="tw-group g-narr">${P.narracion.map(() => '<p class="tw-line narr"><span class="tw-text"></span></p>').join('')}</div>
          <div class="tw-group g-quote"><p class="tw-line quote"><span class="tw-text"></span></p><p class="tw-line sign"><span class="tw-text"></span></p></div>
          <div class="tw-group g-remate"><p class="tw-line tw-remate"><span class="tw-text"></span></p></div>
        </div>
        ${keyboardHTML()}`;
    },
    render(ctx, n, { instant }) {
      const { el } = ctx; const P = C.platica; const N = P.narracion.length;
      ctx.stars.setBrightness(n > N + 1 ? 0.3 : 0.12);
      const narr = $$(el, '.narr');
      // cada clic: lista de [línea, texto, pausa previa]
      const seq = [
        ...narr.map((l, i) => [[l, P.narracion[i], 0]]),
        [[$(el, '.quote'), `“${Q[P.cita]}”`, 900], [$(el, '.sign'), Q.firma, 700]],
        [[$(el, '.tw-remate'), P.remate, 700]],
      ];
      el.classList.toggle('quoting', n > N);
      el.classList.toggle('closing', n > N + 1);
      el.dataset.voz = n === N + 1 ? 'eugenio' : 'narrador';
      typeSteps(ctx, seq, n, instant, $(el, '.keyboard'), narr[0]);
    },
  },

  /* 7 · ACTO III · EL PROBLEMA -------------------------------------------- */
  problema: {
    steps: 2,
    build(el) {
      const P = C.problema;
      const people = [[260, 520, 1.1], [520, 360, 0.7], [760, 560, 1.25], [1010, 330, 0.8], [1240, 540, 1.05], [1500, 380, 0.75], [1700, 560, 1.15], [400, 700, 0.6], [1380, 720, 0.6]];
      el.innerHTML = `${label(P.label)}
        <div class="lost-people">${people.map(([x, y, s], i) => `<div class="lost" style="--x:${x}px;--y:${y}px;--s:${s};--i:${i}">${questionSVG()}${personSVG()}</div>`).join('')}</div>
        <div class="retos">${(P.retos || []).map((r, i) => `<span class="reto" style="--x:${[330, 960, 1590, 640, 1280][i % 5]}px;--y:${[150, 150, 150, 235, 235][i % 5]}px;--i:${i}">${esc(r)}</span>`).join('')}</div>
        <p class="problem-text b" data-build="1">${esc(P.texto)}</p>
        <div class="journey">
          <svg class="journey-path" viewBox="0 0 1920 1080"><path d="M200 760 C 600 700, 900 860, 1300 640 S 1650 420, 1700 420" pathLength="1"/></svg>
          <div class="beacon"><span></span></div>
          <div class="duo"><span class="token tk-hero"><img data-src="${C.personajes.heroina.img}" alt=""></span><span class="token tk-mascot"><img data-src="${C.personajes.mascota.img}" alt=""></span></div>
          <p class="journey-text">${esc(P.viaje)}</p>
        </div>`;
    },
    render(ctx, n) {
      const { el, stars } = ctx;
      stars.setScatter(n < 2);
      stars.setBrightness(n < 2 ? 0.75 : 0.9);
      el.dataset.phase = n;
    },
    leave(ctx) { ctx.stars.setScatter(false); },
  },

  /* 8 · ACTO III · LA REVELACIÓN (clímax) --------------------------------- */
  revelacion: {
    steps: 5,
    build(el) {
      const R = C.revelacion;
      const isl = C.exploracion.islas;
      const N = isl.length, RAD = 395;
      const pos = isl.map((_, i) => { const a = -Math.PI / 2 + (i / N) * Math.PI * 2; return [960 + Math.cos(a) * RAD * 1.3, 530 + Math.sin(a) * RAD * 0.9]; });
      const from = pos.map(([x, y]) => [960 + (x - 960) * 3.2, 540 + (y - 540) * 3.2]);
      const links = pos.map((p, i) => { const q = pos[(i + 1) % N]; return `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" pathLength="1" class="k-line" style="--d:${i * 120}ms"/>`; }).join('')
        + pos.map((p, i) => `<line x1="960" y1="540" x2="${p[0]}" y2="${p[1]}" pathLength="1" class="k-line k-spoke" style="--d:${600 + i * 80}ms"/>`).join('');
      const crowd = Array.from({ length: R.invitados }, (_, i) => `<div class="mini" style="--i:${i};--v:${55 + ((i * 37) % 45)}"><span class="mini-av"></span><span class="mini-bar"><i></i></span></div>`).join('');
      const h = C.personajes.heroina;
      el.innerHTML = `${label(R.label)}
        <div class="core"><span></span></div>
        <div class="count">${R.cuenta.map((c) => `<span>${esc(c)}</span>`).join('')}</div>
        <div class="ring360"><svg viewBox="0 0 700 700">
          <defs><linearGradient id="ringG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A8D8F5"/><stop offset=".5" stop-color="#6CB4E4"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient>
          <filter id="ringGlow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="10" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
          <g class="ticks">${Array.from({ length: 72 }, (_, i) => `<line x1="350" y1="${i % 6 ? 42 : 30}" x2="350" y2="54" transform="rotate(${i * 5} 350 350)"/>`).join('')}</g>
          <circle cx="350" cy="350" r="270" pathLength="1" class="ring-arc" transform="rotate(-90 350 350)" filter="url(#ringGlow)"/>
          </svg><div class="ring-word"><span class="w-tec">TEC</span><span class="w-360">360</span></div></div>
        <div class="flash"></div>
        <svg class="links" viewBox="0 0 1920 1080">${links}</svg>
        <div class="r-islands">${isl.map((is, i) => `<div class="r-island" style="--x:${pos[i][0]}px;--y:${pos[i][1]}px;--fx:${from[i][0]}px;--fy:${from[i][1]}px;--d:${i * 110}ms">${islandSVG(is.icon)}<span>${esc(is.nombre)}</span></div>`).join('')}</div>
        <h1 class="giant"><span class="g1">${esc(R.gigante[0])}</span><span class="g2">${R.gigante[1].split(C.brand.name).map(esc).join(`<span class="giant-logo">${orbitSVG('back', 'giant')}${orbitSVG('front', 'giant')}<span class="logo-word"><span class="w-tec">TEC</span><span class="w-360">360</span></span></span>`)}</span>${R.gigante[2] ? `<span class="g3">${esc(R.gigante[2])}</span>` : ''}</h1>
        <div class="crowd">${crowd}</div>
        <div class="hero-final">${card(h, 'card--hero card--final')}</div>
        <div class="hero-msg b" data-build="5"><h2 class="hm-t">${esc(R.rumbo.titulo)}</h2><p class="hm-p">${esc(R.rumbo.texto)}</p>
          <div class="hm-chips">${R.rumbo.chips.map((c) => `<span>${esc(c)}</span>`).join('')}</div></div>
        ${emotion(R.emocion, 4)}`;
    },
    render(ctx, n, { instant }) {
      const { el, stars } = ctx;
      ctx.killAnims(el);
      el.dataset.phase = n;
      el.classList.toggle('activated', n >= 1 && (instant || n > 1));
      const heroCard = $(el, '.hero-final .card');
      const rumbo = $(heroCard, '.is-conflict');
      const rv = $(rumbo, '.stat-v');
      stars.setBrightness(n === 0 ? 0.25 : n === 3 ? 0.55 : 1);

      if (n < 4) { resetCard(heroCard); rumbo.style.setProperty('--v', 35); heroCard.classList.remove('maxed'); el.classList.remove('crowd-full'); }

      if (n === 1 && !instant) {
        ctx.busy(true);
        el.classList.remove('activated');
        (async () => {
          const nums = $$(el, '.count span');
          for (const s of nums) {
            s.classList.remove('go'); void s.offsetWidth; s.classList.add('go');
            stars.pulse(0.18);
            await ctx.sleep(ctx.RM ? 300 : 820);
          }
          el.classList.add('activated');
          await ctx.sleep(ctx.RM ? 100 : 1250); // el anillo se dibuja
          const c = ctx.toScreen(960, 540);
          stars.burst(c.x, c.y, 320, { speed: 900 * ctx.scale() + 200 });
          stars.pulse(1);
          el.classList.add('flashing');
          await ctx.sleep(900);
          el.classList.remove('flashing');
          ctx.busy(false);
        })();
      }
      if (n === 5) {
        fillCard(heroCard, true);
        rumbo.style.setProperty('--v', 100); rv.textContent = 100; heroCard.classList.add('maxed'); el.classList.add('crowd-full');
      }
      if (n === 4) {
        fillCard(heroCard, true);
        rv.textContent = 35;
        if (instant) {
          rumbo.style.setProperty('--v', 100); rv.textContent = 100; heroCard.classList.add('maxed'); el.classList.add('crowd-full');
          return;
        }
        ctx.busy(true);
        (async () => {
          await ctx.sleep(1100);
          rumbo.style.setProperty('--v', 100);
          countUp(rv, 35, 100, 2200);
          el.classList.add('crowd-full');
          await ctx.sleep(2200);
          heroCard.classList.add('maxed');
          const r = heroCard.getBoundingClientRect();
          stars.burst(r.left + r.width / 2, r.top + r.height / 2, 220, { speed: 700 * ctx.scale() + 150 });
          stars.pulse(0.7);
          ctx.busy(false);
        })();
      }
    },
  },

  /* 9 · ACTO III · CIERRE (máquina de escribir + voz en off) ----------- */
  cierre: {
    steps: C.cierre.lineas.length + 3, // cita → líneas → continuación → gracias
    build(el) {
      const K = C.cierre;
      el.innerHTML = `${label(K.label)}
        ${vozTagHTML(K.vozTag)}
        <div class="typewriter tw-close">
          <div class="tw-group g-quote"><p class="tw-line quote"><span class="tw-text"></span></p><p class="tw-line sign"><span class="tw-text"></span></p></div>
          <div class="tw-group g-lineas">${K.lineas.map(() => '<p class="tw-line linea"><span class="tw-text"></span></p>').join('')}</div>
          <div class="tw-group g-cont"><p class="tw-line cont"><span class="tw-text"></span></p><p class="tw-line gracias"><span class="tw-text"></span></p><p class="tw-line sign sign-tec"><span class="tw-text"></span></p></div>
        </div>
        ${keyboardHTML()}`;
    },
    render(ctx, n, { instant }) {
      const { el } = ctx; const K = C.cierre;
      const lin = $$(el, '.linea');
      const seq = [
        [[$(el, '.quote'), `“${Q[K.cita]}”`, 500], [$(el, '.sign'), Q.firma, 600]],
        ...lin.map((l, i) => [[l, K.lineas[i], 500]]),
        [[$(el, '.cont'), K.continuacion, 500]],
        [[$(el, '.gracias'), K.gracias, 700], [$(el, '.sign-tec'), K.firma, 700]],
      ];
      el.classList.toggle('continued', n >= 2);
      el.dataset.voz = n === 1 ? 'eugenio' : 'narrador';
      ctx.stars.setBrightness(n >= 2 ? 0.45 : 0.12);
      typeSteps(ctx, seq, n, instant, $(el, '.keyboard'), $(el, '.quote'));
    },
  },

  /* 10 · EPÍLOGO · NETWORKING ------------------------------------------- */
  epilogo: {
    steps: 1,
    build(el) {
      const isl = C.exploracion.islas;
      // islas conectadas al fondo, en arco
      const ipos = isl.map((_, i) => { const t = isl.length > 1 ? i / (isl.length - 1) : .5; return [260 + t * 1400, 300 - Math.sin(t * Math.PI) * 70]; });
      // grupos de personas platicando
      const groups = [[360, 640, 4], [790, 720, 5], [1200, 620, 4], [1600, 710, 4]];
      const people = [];
      groups.forEach(([gx, gy, k], g) => {
        for (let j = 0; j < k; j++) {
          const a = (j / k) * Math.PI * 2 + g;
          people.push({ x: gx + Math.cos(a) * 92, y: gy + Math.sin(a) * 48, g, j });
        }
      });
      // conexiones dentro de cada grupo y entre grupos
      const pairs = [];
      people.forEach((p, i) => { const q = people.find((o, k) => k > i && o.g === p.g); if (q) pairs.push([p, q, 'in']); });
      [[0, 5], [3, 9], [6, 12], [10, 15], [2, 13], [7, 16], [1, 11]].forEach(([i, k]) => { if (people[i] && people[k]) pairs.push([people[i], people[k], 'out']); });
      const lines = pairs.map(([p, q, t], i) => `<path d="M${p.x},${p.y} Q${(p.x + q.x) / 2},${Math.min(p.y, q.y) - (t === 'out' ? 120 : 30)} ${q.x},${q.y}" pathLength="1" class="nw-line nw-${t}" style="--d:${0.6 + i * 0.22}s"/>`).join('');
      const pulses = pairs.filter(([, , t]) => t === 'out').map(([p, q], i) => `<circle r="5" class="nw-pulse"><animateMotion dur="${2.6 + (i % 3) * 0.5}s" begin="${2 + i * 0.4}s" repeatCount="indefinite" path="M${p.x},${p.y} Q${(p.x + q.x) / 2},${Math.min(p.y, q.y) - 120} ${q.x},${q.y}"/></circle>`).join('');
      const talkers = people.filter((_, i) => i % 3 === 0);
      el.innerHTML = `${label(C.epilogo.label)}
        <div class="chip-top">${esc(C.epilogo.momento)}</div>
        <svg class="epi-net" viewBox="0 0 1920 1080">
          ${ipos.map((p, i) => i ? `<line x1="${ipos[i - 1][0]}" y1="${ipos[i - 1][1]}" x2="${p[0]}" y2="${p[1]}" pathLength="1" class="k-line" style="--d:${200 + i * 90}ms"/>` : '').join('')}
          ${lines}${pulses}
        </svg>
        <div class="e-islands">${isl.map((is, i) => `<div class="e-island" style="--x:${ipos[i][0]}px;--y:${ipos[i][1]}px;--d:${i * 90}ms">${islandSVG(is.icon)}<span>${esc(is.nombre)}</span></div>`).join('')}</div>
        <div class="nw-people">${people.map((p, i) => `<div class="nw-person" style="--x:${p.x}px;--y:${p.y}px;--d:${0.2 + i * 0.07}s;--h:${(i * 47) % 360}">${personSVG()}</div>`).join('')}</div>
        <div class="nw-bubbles">${talkers.map((p, i) => `<span class="nw-bubble" style="--x:${p.x}px;--y:${p.y - 70}px;--d:${1.4 + i * 0.9}s"><i></i><i></i><i></i></span>`).join('')}
          ${people.filter((_, i) => i % 4 === 1).map((p, i) => `<span class="nw-plus" style="--x:${p.x}px;--y:${p.y - 60}px;--d:${2.2 + i * 1.3}s">+1 conexión</span>`).join('')}</div>
        <p class="remate remate-epi b" data-build="1">${esc(C.epilogo.texto)}</p>
        ${C.epilogo.nota ? `<div class="note b" data-build="0"><span class="note-time">${esc(C.epilogo.nota.hora)}</span><span>${esc(C.epilogo.nota.texto)}</span></div>` : ''}`;
    },
    render(ctx, n, { instant }) {
      ctx.stars.setBrightness(1);
      ctx.el.dataset.phase = n;
    },
  },

  /* 12 · AGENDA (pestañas: invitado / interna) --------------------------- */
  agenda: {
    steps: 0,
    build(el) {
      const A = C.agenda;
      el.innerHTML = `<div class="agenda">
        <div class="ag-left">
          <span class="ag-k">${esc(A.label)}</span>
          <h2 class="ag-t">${esc(A.titulo[0])}<br><span>${esc(A.titulo[1])}</span></h2>
          <span class="ag-bar"></span>
          <p class="ag-p">${esc(A.texto)}</p>
        </div>
        <div class="ag-right">
          <div class="ag-tabs" role="tablist">${A.tabs.map((t, i) => `<button type="button" role="tab" class="ag-tab${i ? '' : ' on'}" data-i="${i}" aria-selected="${!i}">${esc(t.nombre)}</button>`).join('')}</div>
          <div class="ag-lists">${A.tabs.map((t, i) => `<ol class="ag-list${i ? '' : ' on'}" data-i="${i}">${t.items.map((it, j) => `<li style="--j:${j}"><span class="ag-h">${esc(it.hora)}</span><div><b>${esc(it.titulo)}</b><p>${esc(it.texto)}</p></div></li>`).join('')}</ol>`).join('')}</div>
        </div>
      </div>`;
      el.querySelectorAll('.ag-tab').forEach((b) => b.addEventListener('click', (e) => {
        e.stopPropagation();
        const i = b.dataset.i;
        el.querySelectorAll('.ag-tab').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); });
        el.querySelectorAll('.ag-list').forEach((l) => l.classList.toggle('on', l.dataset.i === i));
      }));
    },
    render(ctx) { ctx.stars.setBrightness(0.45); },
  },

  /* LÍNEA DEL TIEMPO DE LA CEREMONIA (a escala; resalta a Don Eugenio) ----- */
  'linea-ceremonia': {
    steps: 2,
    build(el) {
      const L = C.lineaCeremonia;
      const total = L.momentos.reduce((a, m) => a + m.min, 0);
      const hhmm = (min) => { const t = L.inicio[0] * 60 + L.inicio[1] + min; const h = Math.floor(t / 60) % 12 || 12; const m = Math.round(t % 60); return `${h}:${String(m).padStart(2, '0')}`; };
      let acc = 0;
      const segs = L.momentos.map((m, i) => { const x = acc / total * 100, w = m.min / total * 100; const r = { ...m, i, x, w, t: hhmm(acc) }; acc += m.min; return r; });
      const ticks = [...segs.filter((g, i) => !(i && segs[i - 1].eugenio)).map((g) => g.x), 100]; // horas redondas: no marca el inicio justo después de una participación de 30 s
      el.innerHTML = `${label(L.label)}
        <h2 class="lc-t">${esc(L.titulo)}</h2>
        <div class="lc">
          <div class="lc-ticks">${ticks.map((x) => `<span style="--x:${x}">${hhmm(x / 100 * total)}</span>`).join('')}</div>
          <div class="lc-track">${segs.map((g) => `<div class="lc-seg${g.eugenio ? ' eu' : ''}" style="--x:${g.x};--w:${g.w};--i:${g.i}">${g.eugenio ? '' : `<span class="lc-n">${esc(g.nombre)}</span>`}</div>`).join('')}</div>
          ${segs.filter((g) => g.eugenio).map((g, k) => `<div class="lc-eu" style="--x:${g.x + g.w / 2};--k:${k}"><span class="lc-eu-line"></span><div class="lc-eu-card"><b>${esc(g.nombre)}</b><span>${esc(g.nota)}</span></div></div>`).join('')}
        </div>
        <div class="lc-rem"><p class="lc-r1">${esc(L.remate[0])}</p><p class="lc-r2">${esc(L.remate[1])}</p></div>`;
    },
    render(ctx, n) {
      ctx.stars.setBrightness(0.35);
      ctx.el.classList.toggle('show-eu', n >= 1);
      ctx.el.classList.toggle('show-rem', n >= 2);
    },
  },

  /* 11 · FRASE FINAL ------------------------------------------------------- */
  final: {
    steps: 2,
    build(el) {
      const F = C.final;
      const hl = esc(F.linea2).replace(esc(C.brand.name), `<span class="accent-word">${esc(C.brand.name)}</span>`);
      el.innerHTML = `<div class="final">
          <p class="f1 b" data-build="0">${esc(F.linea1)}</p>
          <p class="f2 b" data-build="1">${hl}</p>
          ${F.linea3 ? `<p class="f3">${esc(F.linea3)}</p>` : ''}
          <div class="final-logo"><div class="logo-word"><span class="w-tec">TEC</span><span class="w-360">360</span></div><p class="final-tag">${esc(C.brand.tagline)}</p></div>
        </div>`;
    },
    render(ctx, n, { instant }) {
      const { el, stars } = ctx;
      el.classList.remove('show-logo');
      el.classList.toggle('closing', n >= 2); // las dos frases dan paso al cierre de campaña
      stars.setBrightness(n >= 2 ? 0.9 : 0.6);
      if (n < 2) { stars.release(); return; }
      const word = $(el, '.final-logo .logo-word');
      const rect = () => word.getBoundingClientRect();
      if (instant) { stars.release(); el.classList.add('show-logo'); return; }
      ctx.busy(true);
      (async () => {
        await ctx.sleep(ctx.RM ? 0 : 1600); // primero se lee "Naciste para aprender…"
        if (!ctx.alive()) return;
        stars.formText(C.brand.name, rect, { sizeRatio: 1, duration: ctx.RM ? 1 : 4600 });
        await ctx.sleep(ctx.RM ? 200 : 4400);
        el.classList.add('show-logo');
        // como en la portada: las estrellas regresan al cielo y queda el logo limpio
        await ctx.sleep(1800);
        stars.release();
        ctx.busy(false);
      })();
    },
  },
};
