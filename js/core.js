// قِمّة – الأساس: التخزين، اللغة، الشمس، الطقس، التقييم
import { TRAILS, PHOTOS } from './trails.js';
import { ROUTES, PEAKS } from './geo.js';
import { mountainArt, hashStr } from './art.js';

const mem = {};
export const store = {
  get(k, d) { try { const v = localStorage.getItem('q.' + k); return v == null ? (k in mem ? mem[k] : d) : JSON.parse(v); } catch { return k in mem ? mem[k] : d; } },
  set(k, v) { mem[k] = v; try { localStorage.setItem('q.' + k, JSON.stringify(v)); return true; } catch { return false; } },
  del(k) { delete mem[k]; try { localStorage.removeItem('q.' + k); } catch {} },
};
export const S = { lang: store.get('lang', 'ar') };
export const L = (ar, en) => (S.lang === 'en' ? en : ar);
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const RM = matchMedia('(prefers-reduced-motion: reduce)');
export const profile = () => store.get('profile', null);
export const hikes = () => store.get('hikes', []);
export const byId = (id) => TRAILS.find((t) => t.id === id);

export const EMIRATES = ['رأس الخيمة', 'الفجيرة', 'دبي', 'الشارقة', 'أبوظبي', 'عجمان', 'أم القيوين'];
const EE = { 'أم القيوين': 'Umm Al Quwain', 'دبي': 'Dubai', 'رأس الخيمة': 'Ras Al Khaimah', 'الفجيرة': 'Fujairah', 'الشارقة': 'Sharjah', 'عجمان': 'Ajman', 'أبوظبي': 'Abu Dhabi' };
export const em = (e) => L(e, EE[e] || e);
export const DIFF = [['غير مصنّف', 'Unrated'], ['سهل', 'Easy'], ['سهل إلى متوسط', 'Easy–moderate'], ['متوسط', 'Moderate'], ['صعب', 'Hard'], ['صعب جدًّا', 'Very hard']];
export const diffName = (d) => L(...DIFF[d]);
export const tn = (t) => L(t.name, t.en);

/* ---- format ---- */
const loc = () => (S.lang === 'en' ? 'en-GB' : 'ar-AE-u-nu-latn');
export const fTime = (ts) => new Date(ts).toLocaleTimeString(loc(), { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Dubai' });
export const fDate = (ts, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Date(ts).toLocaleDateString(loc(), { ...o, timeZone: 'Asia/Dubai' });
export const fNum = (n) => Number(n).toLocaleString('en-US');
export const fDur = (s) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return `${h}:${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
export const fHours = (h) => { const m = Math.round(h * 60 / 15) * 15, H = Math.floor(m / 60), r = m % 60; if (S.lang === 'en') return `${H ? H + ' h ' : ''}${r ? r + ' min' : ''}`.trim(); const hw = H === 1 ? 'ساعة' : H === 2 ? 'ساعتان' : H < 11 ? `${H} ساعات` : `${H} ساعة`; const q = { 0: '', 15: 'وربع', 30: 'ونصف', 45: 'و45 دقيقة' }[r]; return H ? `${hw} ${q}`.trim() : `${r} دقيقة`; };
// تمييز العدد: 1 و2 بلا رقم، 3–10 جمع مجرور، 11–99 مفرد منصوب، المئة ومضاعفاتها مفرد مجرور
export const cnt = (n, one, two, few, acc, gen) => { const r = n % 100; return n === 1 ? one : n === 2 ? two : `${fNum(n)} ${r >= 3 && r <= 10 ? few : r >= 11 ? acc : gen}`; };
export const nTr = (n) => (n === 0 ? 'لا مسارات' : cnt(n, 'مسار واحد', 'مساران', 'مسارات', 'مسارًا', 'مسار'));
export const nM = (n) => { n = Math.round(n); return n === 0 ? 'أقل من متر' : cnt(n, 'متر واحد', 'متران', 'أمتار', 'مترًا', 'متر'); };
export const nL = (n) => (n === 1 ? 'لتر واحد' : n === 2 ? 'لتران' : Number.isInteger(n) ? cnt(n, '', '', 'لترات', 'لترًا', 'لتر') : `${n} لتر`);
export const fKm = (m) => (m < 1000 ? `${Math.round(m)} ${L('م', 'm')}` : `${(m / 1000).toFixed(m < 10000 ? 2 : 1)} ${L('كم', 'km')}`);
export function ago(ts) { const m = Math.round((Date.now() - ts) / 60000); if (m < 2) return L('الآن', 'now'); if (m < 60) return L(`منذ ${cnt(m, 'دقيقة', 'دقيقتين', 'دقائق', 'دقيقة', 'دقيقة')}`, `${m} min ago`); const h = Math.round(m / 60); if (h < 24) return L(`منذ ${cnt(h, 'ساعة', 'ساعتين', 'ساعات', 'ساعة', 'ساعة')}`, `${h} h ago`); const d = Math.round(h / 24); return d === 1 ? L('أمس', 'yesterday') : L(`منذ ${cnt(d, 'يوم', 'يومين', 'أيام', 'يومًا', 'يوم')}`, `${d} days ago`); }

/* ---- geo ---- */
const R = Math.PI / 180;
export function dist(a, b) { const x = (b.lng - a.lng) * R * Math.cos((a.lat + b.lat) / 2 * R), y = (b.lat - a.lat) * R; return Math.hypot(x, y) * 6371000; }
export function bearing(a, b) { const y = Math.sin((b.lng - a.lng) * R) * Math.cos(b.lat * R), x = Math.cos(a.lat * R) * Math.sin(b.lat * R) - Math.sin(a.lat * R) * Math.cos(b.lat * R) * Math.cos((b.lng - a.lng) * R); return (Math.atan2(y, x) / R + 360) % 360; }
export const compass = (d) => { const i = Math.round(d / 45) % 8; return L(['الشمال', 'الشمال الشرقي', 'الشرق', 'الجنوب الشرقي', 'الجنوب', 'الجنوب الغربي', 'الغرب', 'الشمال الغربي'][i], ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][i]); };
export function offRoute(p, key) { // أقرب مسافة لخط المسار بالمتر
  const k = Math.cos(p.lat * R); let best = 1e9;
  for (const seg of ROUTES[key] || []) for (let i = 1; i < seg.length; i++) {
    const ax = (seg[i - 1][1] - p.lng) * k * 111320, ay = (seg[i - 1][0] - p.lat) * 111320, bx = (seg[i][1] - p.lng) * k * 111320, by = (seg[i][0] - p.lat) * 111320;
    const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? clamp(-(ax * dx + ay * dy) / l, 0, 1) : 0;
    best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy));
  }
  return best;
}
export const nearPeaks = (p, km = 40) => PEAKS.map(([lat, lng, e, ar, en]) => ({ lat, lng, e, ar, en, name: L(ar || en, en || ar), d: dist(p, { lat, lng }), b: bearing(p, { lat, lng }) })).filter((x) => x.d < km * 1000 && x.d > 60).sort((a, b) => a.d - b.d);
// طبقة iOS: يضبطها native/src/native.js داخل التطبيق فقط، وتبقى null في الموقع
export const N = window.QimmaNative || null;
export const getPos = (o = {}) => N ? N.getPos(o) : new Promise((ok, no) => { if (!navigator.geolocation) return no(new Error('no')); navigator.geolocation.getCurrentPosition((p) => ok({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy, alt: p.coords.altitude }), no, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000, ...o }); });
export const gmaps = (p) => `https://maps.google.com/?q=${p.lat.toFixed(5)},${p.lng.toFixed(5)}`;
export const phone = (p) => String(p || '').replace(/[^\d+]/g, '').replace(/^\+/, '').replace(/^00/, '').replace(/^0(?=5)/, '971');
export const wa = (p, text) => `https://wa.me/${phone(p)}?text=${encodeURIComponent(text)}`;
export async function share(text, url) { if (N) return N.share(text, url); try { if (navigator.share) { await navigator.share(url ? { text, url } : { text }); return; } } catch (e) { if (e.name === 'AbortError') return; } await copy(url ? `${text}\n${url}` : text); }
export async function copy(t) { try { await navigator.clipboard.writeText(t); toast(L('تم النسخ', 'Copied')); } catch { toast(L('تعذّر النسخ', 'Could not copy')); } }

/* ---- sun (يشتغل بدون شبكة) ---- */
export function sun(date, lat = 25.3, lng = 56.1) {
  const d0 = new Date(new Date(date).getTime() + 4 * 36e5), day = Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth(), d0.getUTCDate());
  const n = Math.round((day - Date.UTC(2000, 0, 1)) / 864e5), J = n - lng / 360 + .0009, M = (357.5291 + .98560028 * J) % 360;
  const C = 1.9148 * Math.sin(M * R) + .02 * Math.sin(2 * M * R) + .0003 * Math.sin(3 * M * R), l = (M + C + 282.9372) % 360;
  const tr = J + .0053 * Math.sin(M * R) - .0069 * Math.sin(2 * l * R), sd = Math.sin(l * R) * Math.sin(23.44 * R), cd = Math.cos(Math.asin(sd));
  const w = (a) => Math.acos((Math.sin(a * R) - Math.sin(lat * R) * sd) / (Math.cos(lat * R) * cd)) / R / 360;
  const ts = (j) => (j + 2451545 - 2440587.5) * 864e5;
  return { rise: ts(tr - w(-.833)), set: ts(tr + w(-.833)), dawn: ts(tr - w(-6)), dusk: ts(tr + w(-6)), noon: ts(tr) };
}
export function phase(ts = Date.now()) { const s = sun(ts); if (ts < s.dawn - 12e5 || ts > s.dusk + 12e5) return 'night'; if (ts < s.rise + 27e5) return 'dawn'; if (ts > s.set - 36e5) return 'dusk'; return 'day'; }

/* ---- weather ---- */
const ZONES = [[24.80, 56.14], [25.93, 56.14], [25.72, 56.11], [25.10, 56.05], [25.13, 56.28], [25.41, 56.18], [25.57, 56.16], [25.35, 56.32], [25.10, 55.82], [24.08, 55.77], [25.23, 55.45], [24.99, 56.24]];
let W = store.get('wx2', null), pend = null;
export const weatherAt = () => W?.at;
export function loadWeather(force) {
  if (!force && W && Date.now() - W.at < 45 * 6e4) return Promise.resolve(W);
  return pend ||= (async () => {
    try {
      const u = `https://api.open-meteo.com/v1/forecast?latitude=${ZONES.map((z) => z[0])}&longitude=${ZONES.map((z) => z[1])}&hourly=temperature_2m,apparent_temperature,precipitation,precipitation_probability,wind_gusts_10m,uv_index&past_days=1&forecast_days=4&timezone=Asia%2FDubai&timeformat=unixtime`;
      const r = await fetch(u); if (!r.ok) throw 0; let d = await r.json(); if (!Array.isArray(d)) d = [d];
      W = { at: Date.now(), z: d.map((x) => ({ t0: x.hourly.time[0], e: x.elevation, t: x.hourly.temperature_2m, f: x.hourly.apparent_temperature, r: x.hourly.precipitation, p: x.hourly.precipitation_probability, g: x.hourly.wind_gusts_10m, u: x.hourly.uv_index })) };
      store.set('wx2', W);
    } catch {} finally { pend = null; }
    return W;
  })();
}
export function wx(t, ts = Date.now()) {
  if (!W || !t) return null; let bi = 0, bd = 1e12;
  ZONES.forEach((z, i) => { const d = dist(t, { lat: z[0], lng: z[1] }); if (d < bd) { bd = d; bi = i; } });
  const z = W.z[bi], i = Math.floor(ts / 1000 / 3600 - z.t0 / 3600); if (!z || i < 0 || i >= z.t.length) return null;
  const a = Math.max(0, i - 24), rain24 = z.r.slice(a, i + 1).reduce((s, x) => s + (x || 0), 0), next = z.r.slice(i, i + 8).reduce((s, x) => s + (x || 0), 0), p = Math.max(0, ...z.p.slice(i, i + 8).map((x) => x || 0));
  return { temp: z.t[i], feels: z.f[i], gust: z.g[i] || 0, uv: z.u[i] || 0, rain24, next, p };
}

/* ---- هل المسار مفتوح ---- */
export const JAIS = { ar: 'جبل جيس مفتوح جزئيًّا منذ 8 ديسمبر 2026، والدخول بحجز مسبق يُبرَز عند نقطة التفتيش. تأكد من أن المسارات نفسها مفتوحة قبل أن تنطلق.', en: 'Jebel Jais has been partly open since 8 December 2026 by advance booking shown at the checkpoint. Confirm the trails themselves are open before you go.', url: 'https://visitjebeljais.com/jais-hiking' };
export function status(t, ts = Date.now()) {
  const w = wx(t, ts);
  if (t.closed) return { k: 'closed', t: L('مغلق إلا بإذن', 'Closed without a permit') };
  if (t.wadi && w && (w.next >= 3 || w.p >= 60 || w.rain24 >= 8)) return { k: 'flood', t: L('لا تدخل الوادي: خطر سيول', 'Stay out: flash-flood risk') };
  const o = store.get('status', {})[t.id];
  if (o && Date.now() - o.at < 14 * 864e5 && o.s !== 'open') return { k: 'warn', t: L({ closed: 'بلاغ: المسار مغلق', maintenance: 'بلاغ: صيانة', flood: 'بلاغ: سيول' }[o.s] || 'بلاغ جديد', { closed: 'Reported closed', maintenance: 'Reported maintenance', flood: 'Reported flooding' }[o.s] || 'New report'), at: o.at };
  if (t.access === 'jais') return { k: 'book', t: L('يتطلب حجزًا', 'Booking needed') };
  if (t.guided) return { k: 'guide', t: L('مع مرشد', 'Guided') };
  return { k: 'ok', t: L('لا توجد تنبيهات', 'No alerts') };
}

/* ---- وقتك ومايك ---- */
export function estimate(t, o = {}) {
  if (!t.km) return null; const p = profile() || {}, lvl = o.level || p.level || 'beginner', kids = o.kids ?? p.with === 'family';
  const gain = t.gain ?? [40, 40, 45, 60, 80, 95][t.diff] * t.km * .7;
  let h = t.km / (4.6 - t.diff * .28) + gain / 620; h *= { beginner: 1.3, mid: 1.08, pro: .88 }[lvl] || 1.2; if (kids) h *= 1.3;
  h = Math.max(.4, h); const min3 = t.km > 3 ? 3 : 1; const w = wx(t, o.ts); const hot = (w?.feels ?? 24) > 30 ? 1.35 : 1;
  return { h, water: Math.max(min3, Math.ceil(h * hot * 2) / 2), gain: Math.round(gain), known: t.gain != null };
}
/* ---- هل أنطلق؟ ---- */
export function assess(t, ts = Date.now()) {
  const w = wx(t, ts), st = status(t, ts), s = sun(ts, t.lat, t.lng), e = estimate(t, { ts }), why = []; let n = 100;
  const hit = (v, ar, en) => { n -= v; why.push({ v, t: L(ar, en) }); };
  if (st.k === 'closed') return { n: 0, why: [{ v: 100, t: st.t }], st };
  if (st.k === 'flood') return { n: 0, why: [{ v: 100, t: st.t }], st };
  if (st.k === 'warn') hit(45, 'يوجد بلاغ عن المسار', 'There is a trail report');
  if (!w) hit(30, 'لا تتوفر بيانات الطقس، فتحقق منها قبل الانطلاق', 'No weather data, check it first');
  if (w) {
    if (w.feels >= 40) hit(75, `حرّ خطير، والحرارة المحسوسة ${Math.round(w.feels)}°`, `Dangerous heat, feels ${Math.round(w.feels)}°`); else if (w.feels >= 35) hit(48, `حرّ، والحرارة المحسوسة ${Math.round(w.feels)}°`, `Hot, feels ${Math.round(w.feels)}°`); else if (w.feels >= 30) hit(20, `جو دافئ، والحرارة المحسوسة ${Math.round(w.feels)}°`, `Warm, feels ${Math.round(w.feels)}°`);
    if (!t.wadi && w.p >= 60) hit(35, 'مطر متوقع', 'Rain expected'); else if (w.p >= 30) hit(18, 'احتمال مطر', 'Chance of rain');
    if (w.gust >= 50) hit(35, `هبّات رياح ${Math.round(w.gust)} كم/س`, `Gusts ${Math.round(w.gust)} km/h`); else if (w.gust >= 35) hit(12, 'رياح قوية', 'Windy');
    if (w.uv >= 8) hit(12, 'شمس قوية', 'Strong UV');
  }
  const end = ts + (e?.h || 2) * 36e5;
  if (t.access === 'jais') hit(30, 'الدخول بحجز مسبق، وتأكد من أن المسار مفتوح', 'Booking needed; confirm the trail is open');
  if (ts < s.dawn && ts > s.dawn - 27e5) hit(8, 'ستنطلق قبل طلوع الضوء، فخذ مصباحًا', 'Starts before light, bring a torch'); else if (ts < s.dawn || ts > s.dusk) hit(55, 'ظلام', 'Dark'); else if (end > s.set - 18e5) hit(end > s.set ? 50 : 25, 'قد لا تعود قبل الغروب', 'You may not be back before sunset');
  return { n: clamp(Math.round(n), 0, 100), why, st, w, s, e };
}
export const verdict = (n) => (n >= 75 ? { t: L('انطلق', 'Go'), c: 'go' } : n >= 45 ? { t: L('احذر', 'Take care'), c: 'care' } : { t: L('أجّل الرحلة', 'Hold off'), c: 'no' });
export function bestStart(t, day = 0) {
  const base = new Date(Date.now() + 4 * 36e5); base.setUTCHours(0, 0, 0, 0); const d0 = base.getTime() - 4 * 36e5 + day * 864e5; let b = null;
  for (let h = 4.5; h < 18; h += .5) { const ts = d0 + h * 36e5; if (ts < Date.now()) continue; const a = assess(t, ts), sc = a.n - Math.abs(ts - a.s?.rise || 0) / 36e5; if (!b || sc > b.sc) b = { ts, sc, a }; }
  return b;
}

/* ---- photos ---- */
export const photoUrl = (k, w = 960) => { const p = PHOTOS[k]; const f = encodeURIComponent(p.f); return `https://upload.wikimedia.org/wikipedia/commons/thumb/${p.p}/${f}/${w}px-${f}${/\.png$/i.test(p.f) ? '' : ''}`; };
export const photoPage = (k) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(PHOTOS[k].f)}`;
export const pic = (t, w = 500, cls = '') => `<span class="pic ${cls}">${mountainArt(hashStr(t.id || t.photo))}${t.photo ? `<img src="${photoUrl(t.photo, w)}" alt="${esc(PHOTOS[t.photo].place)}" loading="lazy" decoding="async" onerror="this.remove()">` : ''}</span>`;

/* ---- ui ---- */
export function toast(m) { let e = $('#toast'); if (!e) { e = document.createElement('div'); e.id = 'toast'; e.setAttribute('role', 'status'); document.body.append(e); } e.textContent = m; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), 2800); }
export const buzz = (p = 10) => { if (N) return N.haptic(p); try { navigator.vibrate?.(p); } catch {} };
export function applyTheme() { const m = store.get('theme', 'light'), d = m === 'dark' || (m === 'auto' && (matchMedia('(prefers-color-scheme: dark)').matches || phase() === 'night')); document.documentElement.dataset.theme = d ? 'dark' : 'light'; document.documentElement.lang = S.lang; document.documentElement.dir = S.lang === 'en' ? 'ltr' : 'rtl'; $('meta[name=theme-color]')?.setAttribute('content', d ? '#17150F' : '#F6F0E4'); N?.theme(d); }
export const standalone = () => !!N || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const I = {
  today: '<path d="M2 19 8.5 8l3.6 6L15 9.5 22 19z"/><circle cx="17.5" cy="5" r="2"/>', trails: '<path d="M5 20c0-4 6-3.5 6-7S6 9.500 6 6.500 9 3 12 3"/><circle cx="16" cy="3.500" r="1.600"/><path d="M14 20h6M17 20v-6l3-2-3-2"/>', people: '<circle cx="9" cy="8" r="3.200"/><path d="M3 20c0-3.500 2.700-6 6-6s6 2.500 6 6M16 5.300a3 3 0 0 1 0 5.600M18 14.500c1.900.9 3 2.800 3 5.500"/>', me: '<circle cx="12" cy="8" r="3.800"/><path d="M4.500 20.500c.6-4 3.700-6.500 7.500-6.500s6.900 2.500 7.500 6.500"/>', boot: '<path d="M7 3v10.500L4.500 16v3H20v-1.500c0-2-1.500-2.700-3.500-3.200L12 13V3zM4.500 16.500H20M12 6h-2M12 9h-2"/>',
  back: '<path d="m9 5 7 7-7 7"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', pin: '<path d="M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0c0 5-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.200"/>', phone: '<path d="M6 3h3l1.500 5-2 1.500a12 12 0 0 0 6 6l1.500-2 5 1.500v3a2 2 0 0 1-2.200 2A17 17 0 0 1 4 5.200 2 2 0 0 1 6 3z"/>', share: '<path d="M12 15V3M8 7l4-4 4 4M5 12v7a1.500 1.500 0 0 0 1.500 1.500h11A1.500 1.500 0 0 0 19 19v-7"/>', save: '<path d="M6 3.500h12V21l-6-4.500L6 21z"/>', water: '<path d="M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"/>', clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>', up: '<path d="M4 18 10 8l3.500 5.500L16 10l4 8"/><path d="M10 4V1.500"/>', route: '<path d="M5 20c0-4 6-3.500 6-7s-5-3.500-5-6.500S9 3 12 3h6"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', plus: '<path d="M12 5v14M5 12h14"/>', map: '<path d="m3 6 6-2.500 6 2.500 6-2.500v14.500L15 20.500 9 18l-6 2.500zM9 3.500V18M15 6v14.500"/>', list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>', compass: '<circle cx="12" cy="12" r="9"/><path d="m15.500 8.500-2 5-5 2 2-5z"/>', bag: '<path d="M8 7c0-2 1-4 4-4s4 2 4 4M6 7h12l1.500 13h-15z"/>', star: '<path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>', down: '<path d="M12 4v11M7.500 11 12 15.500 16.500 11M5 20h14"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M18.700 5.300l-2.100 2.100M7.400 16.600l-2.100 2.100"/>', aid: '<rect x="3" y="7" width="18" height="13" rx="2.500"/><path d="M9 7V4.500h6V7M12 10.500v6M9 13.500h6"/>', cal: '<rect x="3.500" y="5" width="17" height="15.500" rx="2.500"/><path d="M3.500 10h17M8 3v4M16 3v4"/>', car: '<path d="M4 16v-3.500L6 7h12l2 5.500V16zM4 16v2.500M20 16v2.500M4 12.500h16M7.500 14.500h.01M16.500 14.500h.01"/>', flag: '<path d="M6 21V4M6 4.500c4-2 7 2 12 0v8c-5 2-8-2-12 0"/>', pause: '<path d="M8 5v14M16 5v14"/>', play: '<path d="M7 4.500v15l12-7.500z"/>', book: '<path d="M12 6c-2-1.700-5-2-8-1.500V18c3-.5 6-.2 8 1.500 2-1.700 5-2 8-1.500V4.500C17 4 14 4.300 12 6zM12 6v13.500"/>', bulb: '<path d="M9 18h6M10 21h4M7.500 13.500A6 6 0 1 1 16.500 13.500c-1 1-1.500 1.700-1.500 3h-6c0-1.300-.5-2-1.500-3z"/>', warn: '<path d="M12 4 2.500 20h19zM12 10v4.500M12 17.300h.01"/>', search: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>', family: '<circle cx="8" cy="6" r="2.500"/><path d="M4 20v-6c0-2 1.500-3.500 4-3.500S12 12 12 14v6M17 20v-5M14.500 20v-4c0-1.500 1-2.500 2.500-2.500s2.500 1 2.500 2.500v4"/><circle cx="17" cy="10" r="1.800"/>',
};
export const ic = (n, s = 22) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || ''}</svg>`;
export const peaksMark = (d) => `<span class="diff d${d}" role="img" aria-label="${esc(diffName(d))}">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= d ? 'on' : ''}"></i>`).join('')}</span>`;

/* ---- روابط المشاركة بدون سيرفر ---- */
export const pack = (o) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export function unpack(s) { try { if (s.length > 3000) return null; const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)))); return o && typeof o === 'object' ? o : null; } catch { return null; } }
export const appUrl = (h) => (N ? 'https://abdulla-beep.github.io/qimma/' : location.href).split('#')[0] + h;
