/* ==========================================================================
   TEC360 · Universo de estrellas (canvas)
   Un solo campo 3D que sirve para todo:
   · deriva lenta (parallax) · revelado una a una · atenuado
   · warp (túnel) · dispersión (sin rumbo) · formar texto (logo) · destellos
   ========================================================================== */

const TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

export class Stars {
  constructor(canvas, { reducedMotion = false } = {}) {
    this.c = canvas;
    this.ctx = canvas.getContext('2d');
    this.rm = reducedMotion;
    this.stars = [];
    this.particles = [];
    this.brightness = 1;   this.brightnessTarget = 1;
    this.speed = 0.012;    this.speedTarget = 0.012;  // avance en z por segundo
    this.warp = 0;         this.warpTarget = 0;       // 0..1 estela
    this.scatter = 0;      this.scatterTarget = 0;    // 0..1 caos
    this.form = 0;         this.formTarget = 0;       // 0..1 formación de texto
    this.flash = 0;
    this.revealStart = 0;  this.revealDur = 0;        // revelado una a una
    this.mouse = { x: 0, y: 0, sx: 0, sy: 0 };
    this.last = performance.now();
    this.formSpec = null;

    this.resize();
    addEventListener('resize', () => this.resize());
    addEventListener('pointermove', (e) => {
      this.mouse.x = e.clientX / innerWidth - 0.5;
      this.mouse.y = e.clientY / innerHeight - 0.5;
    });
    requestAnimationFrame((t) => this.loop(t));
  }

  resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.dpr = dpr;
    this.w = innerWidth; this.h = innerHeight;
    this.c.width = this.w * dpr; this.c.height = this.h * dpr;
    this.c.style.width = this.w + 'px'; this.c.style.height = this.h + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const target = Math.round(clamp((this.w * this.h) / 1900, 380, 1100));
    while (this.stars.length < target) this.stars.push(this.makeStar(true));
    if (this.stars.length > target) this.stars.length = target;
    if (this.formSpec) this.formText(this.formSpec.text, this.formSpec.getRect, this.formSpec.opts, true);
  }

  makeStar(initial) {
    const hue = Math.random();
    return {
      x: (Math.random() * 2 - 1) * 2.2,
      y: (Math.random() * 2 - 1) * 1.4,
      z: initial ? Math.random() * 0.95 + 0.05 : 1,
      r: Math.random() < 0.06 ? 1.6 + Math.random() * 1.2 : 0.5 + Math.random() * 0.9,
      tw: Math.random() * TAU, tws: 0.6 + Math.random() * 1.8,
      // color: casi blanco o azul cielo
      col: hue < 0.55 ? [255, 255, 255] : hue < 0.85 ? [168, 216, 245] : [108, 180, 228],
      reveal: Math.random(),
      sdx: 0, sdy: 0, svx: (Math.random() - 0.5), svy: (Math.random() - 0.5), spin: Math.random() * TAU,
      tx: null, ty: null, fx: 0, fy: 0, fw: 0, // destino de formación
      px: null, py: null,
    };
  }

  respawn(s, z) {
    const keep = { reveal: s.reveal, tx: s.tx, ty: s.ty, delay: s.delay, fw: s.fw };
    Object.assign(s, this.makeStar(false), keep, { z });
    s.px = null;
  }

  /* ---------------- API ---------------- */
  setBrightness(v) { this.brightnessTarget = v; }
  setSpeed(v) { this.speedTarget = v; }
  setWarp(on) { this.warpTarget = on && !this.rm ? 1 : 0; this.speedTarget = on && !this.rm ? 0.55 : 0.012; }
  setScatter(on) { this.scatterTarget = on ? 1 : 0; }
  push(amount = 0.25) { if (!this.rm) this.speed = Math.max(this.speed, amount); }
  pulse(v = 1) { this.flash = Math.max(this.flash, v); }
  /** Revelar las estrellas una a una a lo largo de `ms`. ms=0 → todas visibles. */
  reveal(ms = 3000) { this.revealStart = performance.now(); this.revealDur = this.rm ? 0 : ms; if (ms === -1) this.revealDur = Infinity; }
  hideAll() { this.revealStart = performance.now(); this.revealDur = Infinity; }
  reset() {
    this.setBrightness(1); this.setWarp(false); this.setScatter(false); this.release();
  }

  /** Destellos desde un punto de pantalla (px CSS). */
  burst(x, y, n = 140, { speed = 520, colors } = {}) {
    if (this.rm) n = Math.round(n / 4);
    const pal = colors || [[255, 255, 255], [168, 216, 245], [108, 180, 228]];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, s = speed * (0.25 + Math.random() * 0.9);
      this.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0, max: 0.9 + Math.random() * 1.3,
        r: 0.8 + Math.random() * 2.2, col: pal[(Math.random() * pal.length) | 0] });
    }
  }

  /** Formar un texto con estrellas dentro del rectángulo que devuelve getRect() (px CSS de pantalla). */
  formText(text, getRect, opts = {}, silent = false) {
    this.formSpec = { text, getRect, opts };
    const rect = getRect();
    if (!rect || rect.width < 10) return;
    const off = document.createElement('canvas');
    const W = Math.round(rect.width), H = Math.round(rect.height);
    off.width = W; off.height = H;
    const o = off.getContext('2d');
    o.fillStyle = '#fff';
    o.textAlign = 'center'; o.textBaseline = 'middle';
    const weight = opts.weight || 700;
    let size = H * (opts.sizeRatio || 0.9);
    o.font = `${weight} ${size}px Outfit, system-ui, sans-serif`;
    const mw = o.measureText(text).width;
    if (mw > W * 0.98) { size *= (W * 0.98) / mw; o.font = `${weight} ${size}px Outfit, system-ui, sans-serif`; }
    o.fillText(text, W / 2, H / 2 + size * 0.04);
    const data = o.getImageData(0, 0, W, H).data;
    const pts = [];
    const maxPts = Math.min(this.stars.length * 0.75, opts.maxPoints || 620);
    let step = Math.max(3, Math.round(Math.sqrt((W * H * 0.22) / maxPts)));
    for (let tries = 0; tries < 6; tries++) {
      pts.length = 0;
      for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) {
        if (data[(y * W + x) * 4 + 3] > 128) pts.push([rect.left + x + (Math.random() - 0.5) * step * 0.5, rect.top + y + (Math.random() - 0.5) * step * 0.5]);
      }
      if (pts.length <= maxPts) break;
      step += 1;
    }
    // asignar estrellas (aleatorias) a puntos
    const pool = this.stars.slice().sort(() => Math.random() - 0.5);
    this.stars.forEach((s) => { s.tx = null; });
    pts.forEach((p, i) => { const s = pool[i]; if (s) { s.tx = p[0]; s.ty = p[1]; s.delay = silent ? 0 : Math.random() * 0.6; } });
    this.formTarget = 1;
    if (!silent) { this.formStart = performance.now(); this.formDur = this.rm ? 1 : (opts.duration || 3200); }
  }

  release() { this.formTarget = 0; this.formSpec = null; }

  /* ---------------- render ---------------- */
  loop(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now;
    const k = (rate) => 1 - Math.exp(-dt * rate);
    this.brightness = lerp(this.brightness, this.brightnessTarget, k(1.6));
    this.speed = lerp(this.speed, this.speedTarget, k(this.speedTarget > this.speed ? 2.2 : 1.2));
    this.warp = lerp(this.warp, this.warpTarget, k(1.8));
    this.scatter = lerp(this.scatter, this.scatterTarget, k(this.scatterTarget ? 0.9 : 1.6));
    if (this.formTarget === 0) this.form = lerp(this.form, 0, k(1.4));
    this.flash = Math.max(0, this.flash - dt * 1.4);
    this.mouse.sx = lerp(this.mouse.sx, this.mouse.x, k(1.5));
    this.mouse.sy = lerp(this.mouse.sy, this.mouse.y, k(1.5));

    const { ctx, w, h } = this;
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, f = Math.max(w, h) * 0.5;
    const rmF = this.rm ? 0 : 1;
    const revealT = this.revealDur === Infinity ? -1 : this.revealDur ? (now - this.revealStart) / this.revealDur : 2;
    const forming = this.formTarget === 1 && this.formStart != null;
    const formT = forming ? (now - this.formStart) / this.formDur : 0;

    ctx.globalCompositeOperation = 'lighter';
    for (const s of this.stars) {
      // avance en z (parallax: lo cercano se mueve más)
      if (!this.rm) {
        s.z -= this.speed * dt;
        if (s.z <= 0.04) this.respawn(s, 1);
      }
      // proyección
      let sx = cx + (s.x / s.z) * f * 0.5 - this.mouse.sx * 24 * (1 - s.z) * rmF;
      let sy = cy + (s.y / s.z) * f * 0.5 - this.mouse.sy * 16 * (1 - s.z) * rmF;
      if (sx < -60 || sx > w + 60 || sy < -60 || sy > h + 60) {
        if (this.warp > 0.05 || this.speed > 0.1) this.respawn(s, 0.6 + Math.random() * 0.4);
        if (!s.tx) continue;
      }
      // dispersión: cada estrella se va por su lado
      if (this.scatter > 0.001) {
        s.spin += dt * (0.3 + Math.abs(s.svx));
        s.sdx = Math.cos(s.spin) * 60 * s.svy + s.svx * 260;
        s.sdy = Math.sin(s.spin * 0.8) * 60 * s.svx + s.svy * 200;
        sx += s.sdx * this.scatter; sy += s.sdy * this.scatter;
      }
      // formación de texto
      let fw = 0;
      if (s.tx != null && (this.formTarget === 1 || this.form > 0.001)) {
        if (this.formTarget === 1) {
          s.fw = clamp((formT - (s.delay || 0) * 0.5) / 0.7);
          fw = easeOut(s.fw);
          this.form = 1;
        } else { fw = easeOut(s.fw) * this.form; }
        sx = lerp(sx, s.tx, fw); sy = lerp(sy, s.ty, fw);
      }
      // brillo
      let a = (0.35 + 0.65 * (1 - s.z)) * (0.75 + 0.25 * Math.sin(now / 1000 * s.tws + s.tw) * rmF);
      if (revealT === -1) a = 0; else if (revealT < 1.2) a *= clamp((revealT - s.reveal) * 6);
      const bright = lerp(this.brightness, 1, fw);
      a *= bright;
      a = Math.min(1, a + this.flash * 0.6);
      if (fw > 0.5) a = Math.min(1, a + 0.35 * fw);
      if (a <= 0.01) { s.px = sx; s.py = sy; continue; }
      const r = s.r * (0.6 + (1 - s.z) * 1.1) * (fw > 0 ? lerp(1, 1.25, fw) : 1);
      const [R, G, B] = s.col;
      if (this.warp > 0.05 && s.px != null && fw < 0.1) {
        ctx.strokeStyle = `rgba(${R},${G},${B},${a * this.warp})`;
        ctx.lineWidth = r;
        ctx.beginPath(); ctx.moveTo(s.px, s.py); ctx.lineTo(sx, sy); ctx.stroke();
      }
      ctx.fillStyle = `rgba(${R},${G},${B},${a})`;
      ctx.beginPath(); ctx.arc(sx, sy, r, 0, TAU); ctx.fill();
      if (r > 1.7 || fw > 0.6) { // halo suave en las grandes
        ctx.fillStyle = `rgba(${R},${G},${B},${a * 0.12})`;
        ctx.beginPath(); ctx.arc(sx, sy, r * 4, 0, TAU); ctx.fill();
      }
      s.px = sx; s.py = sy;
    }

    // partículas (destellos)
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life > p.max) { this.particles.splice(i, 1); continue; }
      p.vx *= 1 - dt * 1.6; p.vy *= 1 - dt * 1.6;
      p.x += p.vx * dt; p.y += p.vy * dt;
      const a = (1 - p.life / p.max);
      const [R, G, B] = p.col;
      ctx.fillStyle = `rgba(${R},${G},${B},${a})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
      ctx.fillStyle = `rgba(${R},${G},${B},${a * 0.15})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 5, 0, TAU); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    requestAnimationFrame((t) => this.loop(t));
  }
}
