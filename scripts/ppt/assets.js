// Prepara recursos raster para el PPT: fondo de estrellas, personajes, islas e íconos.
const fs = require('fs');
const sharp = require('sharp');
const SRC = process.argv[2]; // .../public
const OUT = __dirname + '/assets';
fs.mkdirSync(OUT, { recursive: true });

const ICONS = {
  robot: '<rect x="4" y="8" width="16" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 8V4.5M10 4h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M9.5 13v2M14.5 13v2M2 13v3M22 13v3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  birrete: '<path d="M2 9l10-5 10 5-10 5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M6 11v5c2 2 10 2 12 0v-5M22 9v5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  esfera: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  espejo: '<rect x="6" y="2.5" width="12" height="19" rx="6" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="9.5" r="2" fill="currentColor"/><path d="M8.8 17c.4-2.4 1.6-3.6 3.2-3.6s2.8 1.2 3.2 3.6" fill="currentColor"/>',
  busqueda: '<circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  microfono: '<rect x="9" y="2.5" width="6" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21M9 21h6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="9" cy="10.5" r="1.1" fill="currentColor"/><circle cx="12" cy="10.5" r="1.1" fill="currentColor"/><circle cx="15" cy="10.5" r="1.1" fill="currentColor"/>',
};
function islandSVG(icon) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220" width="440" height="440">
    <defs>
      <linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A8D8F5"/><stop offset="1" stop-color="#6CB4E4"/></linearGradient>
      <linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1F4561"/><stop offset="1" stop-color="#0F1E28" stop-opacity="0"/></linearGradient>
      <radialGradient id="g"><stop offset="0" stop-color="#6CB4E4" stop-opacity=".55"/><stop offset="1" stop-color="#6CB4E4" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="110" cy="100" r="104" fill="url(#g)"/>
    <path d="M32 118 C 52 176, 90 212, 112 214 C 136 210, 170 172, 188 118 Z" fill="url(#r)"/>
    <path d="M70 150 l10 24 M140 150 l-8 30 M108 170 v28" stroke="#2C5C80" stroke-width="3" stroke-linecap="round" opacity=".7"/>
    <ellipse cx="110" cy="118" rx="80" ry="22" fill="url(#t)"/>
    <ellipse cx="110" cy="114" rx="70" ry="15" fill="#CFEAFB" opacity=".55"/>
    <g transform="translate(86 52) scale(2)" color="#FFFFFF" style="color:#FFFFFF">${ICONS[icon].replace(/currentColor/g, '#FFFFFF')}</g>
  </svg>`;
}

// Fondo: degradado profundo + estrellas (determinista)
function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }
function starfield(seed, glow) {
  const r = rng(seed);
  let stars = '';
  for (let i = 0; i < 520; i++) {
    const x = r() * 1920, y = r() * 1080, s = r() < .92 ? .6 + r() * 1.1 : 1.6 + r() * 1.4, o = .18 + r() * .7;
    stars += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s.toFixed(2)}" fill="#${r() < .7 ? 'FFFFFF' : 'A8D8F5'}" opacity="${o.toFixed(2)}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080">
    <defs>
      <radialGradient id="bg" cx="50%" cy="42%" r="75%"><stop offset="0" stop-color="#12283A"/><stop offset=".55" stop-color="#0D1A24"/><stop offset="1" stop-color="#080F15"/></radialGradient>
      <radialGradient id="gl" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#3A78AE" stop-opacity="${glow}"/><stop offset="1" stop-color="#3A78AE" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="1920" height="1080" fill="url(#bg)"/>
    <ellipse cx="960" cy="470" rx="900" ry="520" fill="url(#gl)"/>
    ${stars}
  </svg>`;
}

(async () => {
  await sharp(Buffer.from(starfield(7, .22))).jpeg({ quality: 88 }).toFile(`${OUT}/bg.jpg`);
  await sharp(Buffer.from(starfield(11, .45))).jpeg({ quality: 88 }).toFile(`${OUT}/bg-glow.jpg`);
  for (const f of ['mascota-v2', 'protagonista', 'eugenio-v2', 'concierge']) {
    await sharp(fs.readFileSync(`${SRC}/assets/img/${f}.svg`), { density: 200 }).resize({ width: 800 }).png().toFile(`${OUT}/${f}.png`);
  }
  for (const k of Object.keys(ICONS)) await sharp(Buffer.from(islandSVG(k))).png().toFile(`${OUT}/isla-${k}.png`);
  for (const f of fs.readdirSync(`${SRC}/assets/img/hitos`)) fs.copyFileSync(`${SRC}/assets/img/hitos/${f}`, `${OUT}/${f}`);
  const meta = {};
  for (const f of fs.readdirSync(OUT)) { const m = await sharp(`${OUT}/${f}`).metadata(); meta[f] = [m.width, m.height]; }
  fs.writeFileSync(`${OUT}/meta.json`, JSON.stringify(meta));
  console.log(Object.keys(meta).length, 'recursos');
})();
