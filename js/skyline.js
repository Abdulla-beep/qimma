// خط القمم: كل قمة هني اسمها وارتفاعها ومكانها حقيقي (OpenStreetMap)، وشكل الجبل بينها مرسوم.
import { PEAKS } from './geo.js';
import { L, S, clamp, RM, phase, sun, fNum } from './core.js';

const A = 26.12, B = 23.92, N = 1500, step = (A - B) / N;
const xOf = (lat) => (A - lat) / step;
const layerOf = (lng) => (lng < 56.08 ? 0 : lng < 56.145 ? 1 : lng < 56.195 ? 2 : 3);
function noise(x, s) { const f = (n) => { const v = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); }; const i = Math.floor(x), t = x - i, u = t * t * (3 - 2 * t); return f(i) * (1 - u) + f(i + 1) * u; }
let RIDGE = null;
function build() {
  RIDGE = [0, 1, 2, 3].map((k) => { const a = new Float32Array(N + 1); for (let i = 0; i <= N; i++) a[i] = 90 + 60 * k + noise(i / 26, k + 1) * 150 + noise(i / 9, k + 5) * 55; return a; });
  for (const [lat, lng, e] of PEAKS) {
    const k = layerOf(lng), a = RIDGE[k], c = xOf(lat); if (c < 0 || c > N) continue;
    const sl = 15 + noise(c, 9) * 6, w = Math.ceil(e / sl) + 2;
    for (let i = Math.max(0, Math.floor(c - w)); i <= Math.min(N, c + w); i++) { const d = Math.abs(i - c); a[i] = Math.max(a[i], e - d * sl * (i < c ? 1 : .82) + (d > 1 ? (noise(i / 3.1, k + 20) - .55) * 95 * Math.min(1, d / 5) : 0)); }
  }
}
export const SKY = {
  dawn: { s: ['#34356F', '#8B6FA6', '#EE9F86', '#FAD8AE'], r: ['#1D1C40', '#3C3468', '#6F5C8F', '#AB8DAA'], sun: '#FFE9BE' },
  day: { s: ['#4C8EC8', '#9CC6E4', '#DCE9F0', '#F3EFE6'], r: ['#28364F', '#48607F', '#7B94B0', '#B0C4D5'], sun: '#FFFBE6' },
  dusk: { s: ['#2A2559', '#86508A', '#E67F62', '#F9C07C'], r: ['#1A1738', '#3F2B5A', '#7A4872', '#B97687'], sun: '#FFD99A' },
  night: { s: ['#090A1C', '#15183A', '#292D5B', '#3A3D6C'], r: ['#0A0B1B', '#13152E', '#1D2044', '#2A2E5A'], sun: '#EDEBFF' },
};
export function drawSky(c, w, h, ph) {
  const g = c.createLinearGradient(0, 0, 0, h * .92); SKY[ph].s.forEach((q, i) => g.addColorStop(i / 3, q)); c.fillStyle = g; c.fillRect(0, 0, w, h);
  if (ph === 'night') for (let i = 0; i < 70; i++) { c.globalAlpha = .25 + noise(i, 3) * .65; c.fillStyle = '#fff'; const r = noise(i, 4) > .85 ? 1.5 : .8; c.fillRect(noise(i, 1) * w, noise(i, 2) * h * .55, r, r); } c.globalAlpha = 1;
}
/** يرسم السلسلة. mid = خط العرض في النص، span = كم درجة تبين. */
function tallest(mid, span) { let s = 0, n = 0; for (const p of PEAKS) { const d = (p[0] - mid) / (span * .5); const g = Math.exp(-d * d * 2.2), q = g * (p[2] / 1000) ** 7; s += q * p[2]; n += q; } return clamp(n ? s / n : 1200, 700, 1950); }
/* مقياس الارتفاع يتكيّف مع المنطقة، والأرقام المكتوبة هي الحقيقية */
export function drawRidge(c, w, h, { mid, span = .5, ph = phase(), base = h, top = h * .3, max } = {}) {
  if (!RIDGE) build(); max ||= tallest(mid, span) * 1.06; const pal = SKY[ph].r, x0 = xOf(mid + span / 2), x1 = xOf(mid - span / 2), sy = (base - top) / max;
  for (let k = 3; k >= 0; k--) {
    c.beginPath(); c.moveTo(0, h);
    for (let x = 0; x <= w; x += 1.5) { const f = clamp(x0 + (x1 - x0) * x / w, 0, N), i = Math.floor(f), v = RIDGE[k][i] * (1 - f + i) + (RIDGE[k][i + 1] ?? RIDGE[k][i]) * (f - i); c.lineTo(x, base - v * sy); }
    c.lineTo(w, h); c.closePath();
    const g = c.createLinearGradient(0, top, 0, base); g.addColorStop(0, pal[k]); g.addColorStop(1, k ? pal[Math.min(3, k + 1)] : pal[0]); c.fillStyle = g; c.fill();
  }
  return { x: (lat) => (xOf(lat) - x0) / (x1 - x0) * w, y: (e) => base - e * sy };
}
export function mountSkyline(el, { lat = 25.93, interactive = true, onpick } = {}) {
  const cv = el.querySelector('canvas'), c = cv.getContext('2d'); let mid = lat, v = 0, raf = 0, w = 0, h = 0, sel = null, drag = null, dead = false; const span = .46;
  const size = () => { const r = el.getBoundingClientRect(), d = Math.min(2.5, devicePixelRatio || 1); w = r.width; h = r.height; cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); paint(); };
  const pick = () => { let b = null; for (const p of PEAKS) { const d = Math.abs(p[0] - mid); if (d > .075) continue; const s = p[2] - d * 9000 + (S.lang !== 'en' && p[3] ? 260 : 0); if (!b || s > b.s) b = { s, p }; } return b?.p; };
  function paint() {
    if (!w) return; const ph = phase(); drawSky(c, w, h, ph);
    const s = sun(Date.now()), now = Date.now(), t = ph === 'night' ? .72 : clamp((now - s.rise) / (s.set - s.rise), 0, 1), sx = w * (.12 + .76 * (1 - t)), sy = h * (.62 - .4 * Math.sin(Math.PI * t));
    const G = c.createRadialGradient(sx, sy, 0, sx, sy, h * .5); G.addColorStop(0, SKY[ph].sun + (ph === 'night' ? '33' : 'AA')); G.addColorStop(1, SKY[ph].sun + '00'); c.fillStyle = G; c.fillRect(0, 0, w, h);
    c.fillStyle = SKY[ph].sun; c.beginPath(); c.arc(sx, sy, ph === 'night' ? 11 : 17, 0, 7); c.fill();
    const m = drawRidge(c, w, h, { mid, span, ph, base: h * .985, top: h * .42 });
    if (interactive) {
      const p = pick(); if (p !== sel) { sel = p; onpick?.(p); }
      if (p) { const x = m.x(p[0]), y = m.y(p[2]); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y - 5); c.lineTo(x, y - 24); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y - 1, 3.5, 0, 7); c.fill();
        c.font = '700 16px Alexandria, sans-serif'; c.textAlign = 'center'; c.direction = S.lang === 'en' ? 'ltr' : 'rtl'; const nm = L(p[3] || p[4], p[4] || p[3]), tw = c.measureText(nm).width / 2 + 10, tx = clamp(x, tw, w - tw); c.shadowColor = 'rgba(10,10,40,.55)'; c.shadowBlur = 8; c.fillText(nm, tx, y - 48); c.font = '500 13px Alexandria, sans-serif'; c.fillText(`${fNum(p[2])} ${L('م', 'm')}`, tx, y - 31); c.shadowBlur = 0; }
    }
  }
  const tick = () => { raf = 0; if (dead) return; if (!drag && Math.abs(v) > 1e-5) { mid = clamp(mid + v, 24.0, 26.03); v *= .93; paint(); ask(); } }; const ask = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const ro = new ResizeObserver(size); ro.observe(el); document.fonts?.ready.then(() => !dead && paint());
  if (interactive) {
    el.onpointerdown = (e) => { if (e.target.closest('a,button')) return; drag = { x: e.clientX, m: mid, t: e.timeStamp, l: e.clientX }; v = 0; };
    el.onpointermove = (e) => { if (!drag) return; const k = span / w; v = (e.clientX - drag.l) * k * .9; drag.l = e.clientX; mid = clamp(drag.m + (e.clientX - drag.x) * k, 24.0, 26.03); paint(); };
    el.onpointerup = el.onpointercancel = el.onpointerleave = () => { if (drag) { drag = null; if (RM.matches) v = 0; ask(); } };
    el.tabIndex = 0; el.onkeydown = (e) => { const d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (d) { e.preventDefault(); mid = clamp(mid + d * .03, 24.0, 26.03); paint(); } };
  }
  return { go(l) { const f = mid, t0 = performance.now(); if (RM.matches) { mid = l; return paint(); } const a = (t) => { if (dead) return; const q = clamp((t - t0) / 900, 0, 1), z = 1 - (1 - q) ** 3; mid = f + (l - f) * z; paint(); if (q < 1) requestAnimationFrame(a); }; requestAnimationFrame(a); }, destroy() { dead = true; ro.disconnect(); cancelAnimationFrame(raf); }, paint };
}
/** صورة ثابتة للسلسلة حول مسار */
export function stillRidge(cv, lat, { span = .22, ph = phase() } = {}) { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return; cv.width = r.width * d; cv.height = r.height * d; const c = cv.getContext('2d'); c.scale(d, d); drawSky(c, r.width, r.height, ph); drawRidge(c, r.width, r.height, { mid: clamp(lat, 24, 26), span, ph, base: r.height, top: r.height * .25 }); }

/* ---- سدو طلعاتك: كل طلعة خط منسوج ---- */
const COL = { 'رأس الخيمة': '#B3202C', 'الفجيرة': '#C8641E', 'دبي': '#1C1B3A', 'الشارقة': '#7C2340', 'أبوظبي': '#0E6B62', 'عجمان': '#A8852C', 'أم القيوين': '#345C8C' };
export function bandH(h, t) { return clamp(Math.round(5 + (h.dist || 0) / 1000 * .9), 6, 15); }
export function weave(cv, list, { cell = 4, bg = '#F4EFE4', ghost = false } = {}) { // list: [{h,t}]
  const W = Math.floor(cv.clientWidth / cell) || 80, rows = list.map(({ h, t }) => ({ t, h, n: bandH(h, t) })), H = rows.reduce((a, r) => a + r.n + 3, 4), d = Math.min(2, devicePixelRatio || 1);
  cv.style.height = H * cell + 'px'; cv.width = W * cell * d; cv.height = H * cell * d; const c = cv.getContext('2d'); c.scale(d, d); const px = (x, y, q) => { c.fillStyle = q; c.fillRect(x * cell, y * cell, cell, cell); };
  c.globalAlpha = ghost ? .28 : 1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) px(x, y, bg);
  const line = (y, q) => { for (let x = 0; x < W; x++) px(x, y, q); }; const ink = '#1A1622'; line(0, ink); line(1, '#B3202C'); let y = 2;
  for (const r of rows) {
    const q = COL[r.t?.emirate] || '#B3202C', df = r.t?.diff || 1, n = r.n; line(y, ink);
    for (let j = 0; j < n; j++) for (let x = 0; x < W; x++) {
      const m = (n - 1) / 2, u = Math.abs(j - m); let on, alt = false;
      if (df <= 1) on = (x + (j >> 1) * 2) % 4 < 2 && j % 2 === 0; // حبوب
      else if (df === 2) on = (x % 6) < 3 ? j < n * .62 : j >= n * .62; // ضروس الخيل
      else if (df === 3) { const p = n * 2, a = x % p; on = Math.abs(a - n) <= j; alt = Math.abs(a - n) <= j - 3; } // عويرجان
      else { const p = n + 3, a = Math.abs((x % p) - (p - 1) / 2); on = Math.abs(a + u - m) < 1.1 || a + u < 1.6; alt = a + u < 1.6; } // الشجرة
      if (on) px(x, y + 1 + j, alt ? '#D9A441' : q); else if (df === 2) px(x, y + 1 + j, '#D9A441');
    }
    line(y + n + 1, ink); y += n + 3;
  }
  line(H - 2, '#B3202C'); line(H - 1, ink);
  // نسيج خفيف
  c.globalAlpha = .07; c.fillStyle = '#000'; for (let yy = 0; yy < H; yy++) for (let x = yy % 2; x < W; x += 2) c.fillRect(x * cell, yy * cell, cell, 1);
}
