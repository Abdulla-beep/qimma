import { TRAILS, EMIRATES, DIFFS, DIFF_STYLE, EMIRATE_EN, WEATHER_ZONES, EMERGENCY, REPORT_TYPES, SEED_POSTS, POLICIES_URL } from './data.js';

/* ---------- storage (safe) ---------- */
const mem = {};
const store = {
  get(k, d) {
    try { const v = localStorage.getItem('q.' + k); return v == null ? (k in mem ? mem[k] : d) : JSON.parse(v); }
    catch { return k in mem ? mem[k] : d; }
  },
  set(k, v) { mem[k] = v; try { localStorage.setItem('q.' + k, JSON.stringify(v)); } catch {} },
  del(k) { delete mem[k]; try { localStorage.removeItem('q.' + k); } catch {} },
};
if (!store.get('installedAt')) store.set('installedAt', Date.now());

/* ---------- i18n ---------- */
let lang = store.get('lang', 'ar');
const L = (ar, en) => (lang === 'en' ? en : ar);
function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
}
applyLang();
const emName = (e) => (lang === 'en' ? EMIRATE_EN[e] || e : e);
const diffName = (d) => (lang === 'en' ? DIFF_STYLE[d]?.en || d : d);

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const trailById = (id) => TRAILS.find((t) => t.id === id);
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const pad = (n) => String(n).padStart(2, '0');
const fmtDur = (s) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return h ? `${h}:${pad(m)}:${pad(x)}` : `${pad(m)}:${pad(x)}`; };
const fmtKm = (m) => (m >= 1000 ? (m / 1000).toFixed(2) + ' ' + L('كم', 'km') : Math.round(m) + ' ' + L('م', 'm'));
const fmtTime = (ts) => new Date(ts).toLocaleTimeString(lang === 'en' ? 'en-GB' : 'ar-AE', { hour: 'numeric', minute: '2-digit' });
const fmtDate = (ts) => new Date(ts).toLocaleDateString(lang === 'en' ? 'en-GB' : 'ar-AE', { day: 'numeric', month: 'short', year: 'numeric' });
function ago(ts) {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return L('الحين', 'just now');
  const m = s / 60, h = m / 60, d = h / 24;
  if (m < 60) return L(`قبل ${Math.round(m)} دقيقة`, `${Math.round(m)} min ago`);
  if (h < 24) { const r = Math.round(h); return L(r === 1 ? 'قبل ساعة' : r === 2 ? 'قبل ساعتين' : `قبل ${r} ساعات`, `${r} h ago`); }
  const r = Math.round(d); return L(r === 1 ? 'أمس' : `قبل ${r} أيام`, `${r} d ago`);
}
function haversine(a, b) {
  const R = 6371000, toR = (x) => (x * Math.PI) / 180;
  const dLat = toR(b.lat - a.lat), dLng = toR(b.lng - a.lng);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}
function bearing(a, b) {
  const toR = (x) => (x * Math.PI) / 180, toD = (x) => (x * 180) / Math.PI;
  const y = Math.sin(toR(b.lng - a.lng)) * Math.cos(toR(b.lat));
  const x = Math.cos(toR(a.lat)) * Math.sin(toR(b.lat)) - Math.sin(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.cos(toR(b.lng - a.lng));
  return (toD(Math.atan2(y, x)) + 360) % 360;
}
const dirName = (deg) => {
  const ar = ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب'];
  const en = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const i = Math.round(deg / 45) % 8; return L(ar[i], en[i]);
};
let toastTimer;
function toast(msg) {
  let el = $('#toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}
function getPosition(opts = {}) {
  return new Promise((res, rej) => {
    if (!navigator.geolocation) return rej(new Error('nogeo'));
    navigator.geolocation.getCurrentPosition((p) => res({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }), rej, { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000, ...opts });
  });
}
const mapsLink = (p) => `https://maps.google.com/?q=${p.lat.toFixed(6)},${p.lng.toFixed(6)}`;
const waLink = (phone, text) => `https://wa.me/${String(phone || '').replace(/[^\d]/g, '').replace(/^0/, '971')}?text=${encodeURIComponent(text)}`;
const smsLink = (phone, text) => `sms:${phone || ''}${/iPhone|iPad/.test(navigator.userAgent) ? '&' : '?'}body=${encodeURIComponent(text)}`;

/* ---------- icons ---------- */
const P = {
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  back: '<path d="M9 5l7 7-7 7"/>',
  fwd: '<path d="M15 5l-7 7 7 7"/>',
  explore: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
  community: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.5a3.5 3.5 0 010 7M18 14c2.2.6 3.5 2.8 3.5 6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2"/>',
  shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/>',
  shieldCheck: '<path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  pin: '<path d="M12 21s-7-6.2-7-12a7 7 0 0114 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3.5 3.5 0 000-7H9a3.5 3.5 0 010-7h7"/>',
  share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M5 12l4 4 10-10"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  wave: '<path d="M7 15a4 4 0 010-8 5 5 0 019.6-1.5A3.5 3.5 0 1117 15z"/><path d="M3 20c1.5 0 1.5-1 3-1s1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  ban: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
  tool: '<path d="M14.7 6.3a4 4 0 00-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 005.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
  rock: '<path d="M4 18l3-8 5-3 5 4 3 7z"/><path d="M9 12l3 2"/>',
  sign: '<path d="M12 3v18M5 6h11l3 3-3 3H5z"/>',
  people: '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2 20c0-3 2.7-5 6-5s6 2 6 5M14 15.2c.6-.1 1.3-.2 2-.2 3.3 0 6 2 6 5"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 00-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 00-2-1.2L14 3h-4l-.5 2.6a7 7 0 00-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 005 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1c.6.5 1.3.9 2 1.2L10 21h4l.5-2.6c.7-.3 1.4-.7 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z"/>',
  heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.5-7 10-7 10z"/>',
  msg: '<path d="M4 5h16v11H8l-4 4z"/>',
  logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
  compass: '<path d="M12 2l4 10-4 10-4-10z"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5"/><path d="M5 20h14"/>',
  family: '<circle cx="7" cy="6" r="2.5"/><circle cx="17" cy="6" r="2.5"/><circle cx="12" cy="11" r="2"/><path d="M3 20v-4a4 4 0 014-4M21 20v-4a4 4 0 00-4-4M9 20v-2a3 3 0 016 0v2"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  water: '<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/>',
  battery: '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 11v2"/>',
};
const ic = (n, s = 22, sw = 1.9) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;
const icFill = (n, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${P[n]}</svg>`;

function mountainArt(seed = 0, h = 240) {
  const palettes = [
    ['#DCE9E0', '#8FB59C', '#4E8466', '#1F5C45'],
    ['#E6E1D3', '#C7A97B', '#8E6B45', '#5A4128'],
    ['#DCE6EF', '#9AB4C9', '#5C7E99', '#2E4A63'],
    ['#EDE3D6', '#D2A679', '#A86F43', '#6E4024'],
  ];
  const c = palettes[seed % palettes.length];
  return `<svg class="art" viewBox="0 0 390 ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="390" height="${h}" fill="${c[0]}"/>
    <circle cx="${70 + (seed * 37) % 240}" cy="${h * 0.3}" r="26" fill="#F2C46D"/>
    <path d="M0 ${h} L70 ${h * 0.45} L130 ${h * 0.7} L210 ${h * 0.3} L290 ${h * 0.66} L350 ${h * 0.5} L390 ${h * 0.62} L390 ${h} Z" fill="${c[1]}"/>
    <path d="M0 ${h} L60 ${h * 0.76} L140 ${h * 0.86} L220 ${h * 0.62} L300 ${h * 0.82} L390 ${h * 0.72} L390 ${h} Z" fill="${c[2]}"/>
    <path d="M0 ${h} L50 ${h * 0.93} L150 ${h * 0.97} L240 ${h * 0.87} L330 ${h * 0.95} L390 ${h * 0.91} L390 ${h} Z" fill="${c[3]}"/>
  </svg>`;
}
const thumb = (t) => `<div class="trail-thumb">${mountainArt(TRAILS.indexOf(t), 140)}</div>`;
const logo = (s = 48) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true"><path d="M4 40 L18 16 L26 28 L32 20 L44 40 Z" fill="#FFFFFF"/><path d="M18 16 L22 23 L15 23 Z" fill="#7FC29B"/><circle cx="36" cy="11" r="4" fill="#F2C46D"/></svg>`;

/* ---------- weather (Open-Meteo, free, no key) ---------- */
let weather = store.get('weather', null);
async function loadWeather(force = false) {
  if (!force && weather && Date.now() - weather.at < 60 * 60 * 1000) return weather;
  try {
    const lat = WEATHER_ZONES.map((z) => z.lat).join(','), lng = WEATHER_ZONES.map((z) => z.lng).join(',');
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,precipitation&daily=precipitation_sum,precipitation_probability_max,sunset,temperature_2m_max&forecast_days=2&timezone=Asia%2FDubai`;
    const r = await fetch(url);
    if (!r.ok) throw new Error('weather');
    let data = await r.json();
    if (!Array.isArray(data)) data = [data];
    const zones = {};
    data.forEach((d, i) => {
      const z = WEATHER_ZONES[i];
      const rainSum = Math.max(...(d.daily?.precipitation_sum || [0]).slice(0, 2).map((x) => x || 0));
      const rainProb = Math.max(...(d.daily?.precipitation_probability_max || [0]).slice(0, 2).map((x) => x || 0));
      zones[z.id] = {
        temp: d.current?.temperature_2m,
        rainNow: d.current?.precipitation || 0,
        rainSum, rainProb,
        maxTemp: d.daily?.temperature_2m_max?.[0],
        sunset: d.daily?.sunset?.[0],
        flood: rainSum >= 5 || rainProb >= 70 || (d.current?.precipitation || 0) >= 2,
      };
    });
    weather = { at: Date.now(), zones };
    store.set('weather', weather);
  } catch (e) { /* offline: keep cached */ }
  return weather;
}
function zoneFor(t) {
  let best = WEATHER_ZONES[0], bd = Infinity;
  for (const z of WEATHER_ZONES) { const d = haversine(t, z); if (d < bd) { bd = d; best = z; } }
  return best;
}
const wFor = (t) => weather?.zones?.[zoneFor(t).id];
function sunsetFor(t) {
  const s = wFor(t)?.sunset;
  if (s) return new Date(s + '+04:00').getTime();
  const d = new Date(); d.setHours(17, 45, 0, 0); return d.getTime();
}

/* ---------- trail status ---------- */
function statusOf(t) {
  const over = store.get('status', {})[t.id];
  const w = wFor(t);
  if (t.wadi && w?.flood) return { s: 'flood_auto', at: weather.at, by: L('إغلاق تلقائي · المركز الوطني للأرصاد (توقعات)', 'Auto-closed · weather forecast') };
  if (over) return over;
  const seedPost = SEED_POSTS.find((p) => p.trailId === t.id);
  if (seedPost) return { s: 'open', at: seedTime(seedPost), by: seedPost.author };
  return { s: 'open', at: null, by: null };
}
const STATUS = {
  open: { ar: 'مفتوح', en: 'Open', c: '#1E6B3F', bg: '#E3F2E8' },
  closed: { ar: 'مسكّر', en: 'Closed', c: '#A11C1C', bg: '#FBE0E0' },
  maintenance: { ar: 'صيانة', en: 'Maintenance', c: '#8A5A00', bg: '#FFF1D6' },
  flood: { ar: 'سيول', en: 'Flooding', c: '#1D3557', bg: '#E1E9F4' },
  flood_auto: { ar: 'مسكّر · خطر سيول', en: 'Closed · flood risk', c: '#1D3557', bg: '#E1E9F4' },
};
const statusBadge = (st) => { const s = STATUS[st.s] || STATUS.open; return `<span class="badge" style="background:${s.bg};color:${s.c}"><span class="dot" style="background:${s.c}"></span>${L(s.ar, s.en)}</span>`; };
const diffBadge = (d) => { const s = DIFF_STYLE[d] || DIFF_STYLE['غير محدد']; return `<span class="badge" style="background:${s.bg};color:${s.c}">${esc(diffName(d))}</span>`; };
const isUsable = (st) => st.s === 'open';

/* ---------- community ---------- */
const seedTime = (p) => store.get('installedAt') - p.hoursAgo * 3600 * 1000;
function allPosts() {
  const mine = store.get('posts', []);
  const conf = store.get('confirms', {});
  const seeds = SEED_POSTS.map((p) => ({ ...p, at: seedTime(p) }));
  return [...mine, ...seeds]
    .map((p) => ({ ...p, confirms: (p.confirms || 0) + (conf[p.id] ? 1 : 0), confirmed: !!conf[p.id] }))
    .sort((a, b) => b.at - a.at);
}
function reporterLevel(n) {
  if (n >= 15) return { id: 'guardian', ar: 'حارس المسار', en: 'Trail Guardian', next: null, c: '#8A5A00', bg: '#FFF1D6' };
  if (n >= 5) return { id: 'trusted', ar: 'مراسل موثوق', en: 'Trusted Reporter', next: 15, c: '#0B6B64', bg: '#DDF1EF' };
  return { id: 'reporter', ar: 'مراسل', en: 'Reporter', next: 5, c: '#1F5C45', bg: '#EAF1EC' };
}
const levelName = (id) => ({ guardian: L('حارس المسار', 'Trail Guardian'), trusted: L('مراسل موثوق', 'Trusted Reporter'), reporter: L('مراسل', 'Reporter') }[id] || '');

/* ---------- shared UI ---------- */
const profile = () => store.get('profile', null);
function topbar({ title, sub, back, sos = true, right = '' }) {
  return `<header class="topbar">
    ${back ? `<a class="icon-btn" href="${back}" aria-label="${L('رجوع', 'Back')}"><span class="flip">${ic('back')}</span></a>` : ''}
    <div class="grow"><h1 style="font-size:${back ? 20 : 24}px">${title}</h1>${sub ? `<p class="small muted">${sub}</p>` : ''}</div>
    ${right}
    ${sos ? `<a class="sos-btn" href="#/emergency" aria-label="${L('الطوارئ', 'Emergency')}">${ic('phone', 16, 2.2)} SOS</a>` : ''}
  </header>`;
}
function tabbar(active) {
  const tabs = [['explore', 'explore', L('استكشف', 'Explore')], ['map', 'map', L('الخريطة', 'Map')], ['community', 'community', L('المجتمع', 'Community')], ['profile', 'user', L('حسابي', 'Profile')]];
  return `<nav class="tabbar" aria-label="${L('التنقل الرئيسي', 'Main navigation')}">${tabs.map(([r, i, l]) => `<a href="#/${r}" ${active === r ? 'aria-current="page"' : ''}>${ic(i, 24, active === r ? 2.2 : 1.8)}${l}</a>`).join('')}</nav>`;
}
function trailCard(t) {
  const st = statusOf(t);
  return `<a class="trail-card" href="#/trail/${t.id}">
    ${thumb(t)}
    <div class="body">
      <span class="name">${esc(t.name)}</span>
      <span class="small muted">${esc(t.area)} · ${esc(emName(t.emirate))}</span>
      <div class="badges">${diffBadge(t.diff)}${statusBadge(st)}${t.family ? `<span class="badge" style="background:#F1F3F1;color:#3E4943">${L('عائلي', 'Family')}</span>` : ''}${t.guided ? `<span class="badge" style="background:#F1F3F1;color:#3E4943">${L('مع مرشد', 'Guided')}</span>` : ''}</div>
      <span class="tiny muted">${esc(t.dist)}${st.at ? ` · ${L('آخر تحديث', 'Updated')} ${ago(st.at)}` : ''}</span>
    </div>
  </a>`;
}

/* ---------- filters ---------- */
let filters = store.get('filters', { q: '', emirate: '', diff: '', family: false, guided: false });
const saveFilters = () => store.set('filters', filters);
function filtered() {
  const q = filters.q.trim().toLowerCase();
  return TRAILS.filter((t) =>
    (!q || (t.name + t.area + t.emirate + (EMIRATE_EN[t.emirate] || '')).toLowerCase().includes(q)) &&
    (!filters.emirate || t.emirate === filters.emirate) &&
    (!filters.diff || t.diff === filters.diff) &&
    (!filters.family || t.family) &&
    (!filters.guided || t.guided));
}
function filterChips() {
  return `<div class="chips" role="group" aria-label="${L('الإمارة', 'Emirate')}">
      <button class="chip" data-em="" aria-pressed="${!filters.emirate}">${L('كل الإمارات', 'All emirates')}</button>
      ${EMIRATES.map((e) => `<button class="chip" data-em="${e}" aria-pressed="${filters.emirate === e}">${esc(emName(e))}</button>`).join('')}
    </div>
    <div class="chips" role="group" aria-label="${L('الصعوبة', 'Difficulty')}">
      <button class="chip" data-fam aria-pressed="${filters.family}">${L('عائلي', 'Family')}</button>
      <button class="chip" data-guided aria-pressed="${filters.guided}">${L('مع مرشد', 'Guided')}</button>
      ${DIFFS.slice(0, 5).map((d) => `<button class="chip" data-diff="${d}" aria-pressed="${filters.diff === d}">${esc(diffName(d))}</button>`).join('')}
    </div>`;
}
function bindFilters(root, onChange) {
  $$('[data-em]', root).forEach((b) => b.onclick = () => { filters.emirate = b.dataset.em; saveFilters(); onChange(); });
  $$('[data-diff]', root).forEach((b) => b.onclick = () => { filters.diff = filters.diff === b.dataset.diff ? '' : b.dataset.diff; saveFilters(); onChange(); });
  $$('[data-fam]', root).forEach((b) => b.onclick = () => { filters.family = !filters.family; saveFilters(); onChange(); });
  $$('[data-guided]', root).forEach((b) => b.onclick = () => { filters.guided = !filters.guided; saveFilters(); onChange(); });
}

/* ================= VIEWS ================= */
const views = {};

/* ----- welcome ----- */
views.welcome = () => ({
  tabs: false,
  html: `<div class="welcome">
    <div class="art">
      <div class="logo-mark">${logo(60)}</div>
      <div style="font-size:40px;font-weight:700;line-height:1.1">${L('قِمّة', 'Qimma')}</div>
      <p style="font-size:16px;color:#D5E6DB;max-width:300px">${L('دليلك ومجتمعك للهايكنق في الإمارات', 'Your guide and community for hiking in the UAE')}</p>
      <div class="row" style="gap:18px;margin-top:10px;color:#D5E6DB;font-size:13px">
        <span class="row" style="gap:6px">${ic('shieldCheck', 18)}${L('مسارات مرخّصة', 'Licensed trails')}</span>
        <span class="row" style="gap:6px">${ic('route', 18)}${L('تتبّع الطلعة', 'Hike tracking')}</span>
        <span class="row" style="gap:6px">${ic('phone', 18)}${L('طوارئ', 'SOS')}</span>
      </div>
    </div>
    <div class="actions">
      <a class="btn" href="#/onboard">${L('ابدأ وسوّ حسابك', 'Get started')}</a>
      <button class="btn ghost" id="guest">${L('تصفّح بدون حساب', 'Browse as guest')}</button>
      <button class="btn link" id="lang" style="align-self:center">${ic('globe', 18)} ${L('English', 'العربية')}</button>
      <p class="tiny muted" style="text-align:center">${L('بالمتابعة توافق على', 'By continuing you agree to the')} <a href="${POLICIES_URL}" target="_blank" rel="noopener">${L('شروط الاستخدام وسياسة الخصوصية', 'Terms of Use and Privacy Policy')}</a></p>
    </div>
  </div>`,
  mount() {
    $('#guest').onclick = () => { store.set('profile', { guest: true, name: L('زائر', 'Guest'), createdAt: Date.now() }); location.hash = '#/explore'; };
    $('#lang').onclick = () => { lang = lang === 'ar' ? 'en' : 'ar'; store.set('lang', lang); applyLang(); render(); };
  },
});

/* ----- onboarding ----- */
views.onboard = () => {
  const p = profile() && !profile().guest ? profile() : { name: '', emirate: '', level: '', with: '', ecName: '', ecPhone: '' };
  const seg = (key, opts) => `<div class="seg" style="grid-template-columns:repeat(${opts.length},1fr)">${opts.map(([v, l]) => `<button type="button" data-k="${key}" data-v="${v}" aria-pressed="${p[key] === v}">${l}</button>`).join('')}</div>`;
  return {
    tabs: false,
    html: `<main class="screen no-tabs">
      ${topbar({ title: L('حسابك في قِمّة', 'Your Qimma profile'), back: profile() ? '#/profile' : '#/welcome', sos: false })}
      <p class="muted small">${L('نحفظ معلوماتك على جوالك بس. رقم جهة الطوارئ نستخدمه لما تشارك موقعك أو تتأخر.', 'Saved on your phone only. Your emergency contact is used when you share your location or are overdue.')}</p>
      <form id="f" class="stack" style="gap:16px">
        <div class="field"><label for="name">${L('اسمك', 'Your name')}</label><input class="input" id="name" required autocomplete="given-name" value="${esc(p.name)}"></div>
        <div class="field"><label for="em">${L('إمارتك', 'Home emirate')}</label>
          <select class="input" id="em"><option value="">${L('اختار', 'Choose')}</option>${EMIRATES.map((e) => `<option value="${e}" ${p.emirate === e ? 'selected' : ''}>${esc(emName(e))}</option>`).join('')}</select></div>
        <div class="field"><label>${L('مستواك', 'Your level')}</label>${seg('level', [['beginner', L('مبتدئ', 'Beginner')], ['mid', L('متوسط', 'Intermediate')], ['pro', L('محترف', 'Advanced')]])}</div>
        <div class="field"><label>${L('عادةً تطلع مع', 'Usually hike with')}</label>${seg('with', [['family', L('عائلة', 'Family')], ['friends', L('أصدقاء', 'Friends')], ['solo', L('بروحي', 'Solo')]])}</div>
        <div class="card flat" style="gap:12px">
          <h2>${L('جهة الطوارئ', 'Emergency contact')}</h2>
          <div class="field"><label for="ecn">${L('الاسم', 'Name')}</label><input class="input" id="ecn" value="${esc(p.ecName)}" placeholder="${L('مثلاً: أخوي خالد', 'e.g. my brother')}"></div>
          <div class="field"><label for="ecp">${L('رقم الجوال', 'Mobile number')}</label><input class="input" id="ecp" type="tel" inputmode="tel" dir="ltr" value="${esc(p.ecPhone)}" placeholder="05X XXX XXXX"></div>
        </div>
        <button class="btn" type="submit">${L('حفظ والمتابعة', 'Save and continue')}</button>
      </form>
    </main>`,
    mount() {
      $$('.seg button').forEach((b) => b.onclick = () => { p[b.dataset.k] = b.dataset.v; $$(`.seg button[data-k="${b.dataset.k}"]`).forEach((x) => x.setAttribute('aria-pressed', x === b)); });
      $('#f').onsubmit = (e) => {
        e.preventDefault();
        const name = $('#name').value.trim();
        if (!name) return toast(L('اكتب اسمك', 'Enter your name'));
        const old = profile() || {};
        store.set('profile', { ...old, guest: false, name, emirate: $('#em').value, level: p.level, with: p.with, ecName: $('#ecn').value.trim(), ecPhone: $('#ecp').value.trim(), createdAt: old.createdAt || Date.now() });
        toast(L(`هلا ${name}!`, `Welcome ${name}!`));
        location.hash = '#/explore';
      };
    },
  };
};

/* ----- explore ----- */
views.explore = () => {
  const p = profile();
  const hour = new Date().getHours();
  const greet = hour < 12 ? L('صباح الخير', 'Good morning') : L('مساء الخير', 'Good evening');
  return {
    tab: 'explore',
    html: `<main class="screen">
      ${topbar({ title: `${greet}${p?.name && !p.guest ? `، ${esc(p.name)}` : ''}`, sub: L('وين بتطلع اليوم؟', 'Where are you hiking today?') })}
      <div id="alerts" class="stack"></div>
      ${activeHikeBanner()}
      <div class="search">${ic('search', 20)}<input class="input" id="q" type="search" placeholder="${L('دوّر على مسار أو منطقة', 'Search a trail or area')}" value="${esc(filters.q)}" aria-label="${L('بحث', 'Search')}"></div>
      <div id="chips" class="stack">${filterChips()}</div>
      <div class="row between"><h2 id="count"></h2><button class="btn link small" id="clear">${L('مسح الفلاتر', 'Clear filters')}</button></div>
      <div id="list" class="stack" style="gap:10px"></div>
    </main>`,
    mount() {
      const draw = () => {
        const list = filtered();
        $('#count').textContent = L(`${list.length} مسار`, `${list.length} trails`);
        $('#list').innerHTML = list.length ? list.map(trailCard).join('') : `<div class="empty">${ic('search', 32)}<p>${L('ما في مسارات بهالفلاتر', 'No trails match these filters')}</p></div>`;
        $('#chips').innerHTML = filterChips();
        bindFilters($('#chips'), draw);
      };
      $('#q').oninput = (e) => { filters.q = e.target.value; saveFilters(); draw(); };
      $('#clear').onclick = () => { filters = { q: '', emirate: '', diff: '', family: false, guided: false }; saveFilters(); $('#q').value = ''; draw(); };
      draw();
      drawAlerts();
      loadWeather().then(() => { if (current === 'explore') { drawAlerts(); draw(); } });
    },
  };
};
function activeHikeBanner() {
  const a = store.get('active');
  if (!a) return '';
  const t = trailById(a.trailId);
  return `<a href="#/hike" class="banner good" style="text-decoration:none"><span class="ic">${ic('route')}</span><div class="stack" style="gap:2px"><b>${L('عندك طلعة شغّالة', 'You have an active hike')}</b><span class="small">${esc(t?.name || '')} · ${L('اضغط للرجوع', 'Tap to return')}</span></div></a>`;
}
function drawAlerts() {
  const el = $('#alerts'); if (!el) return;
  const out = [];
  const zones = weather?.zones || {};
  const floodZones = WEATHER_ZONES.filter((z) => zones[z.id]?.flood);
  if (floodZones.length) {
    const n = TRAILS.filter((t) => t.wadi && wFor(t)?.flood).length;
    out.push(`<div class="banner flood" role="alert"><span class="ic">${ic('wave')}</span><div class="stack" style="gap:2px"><span class="tiny" style="color:#A9C1E3">${L('إغلاق تلقائي حسب توقعات الطقس', 'Auto-closure from weather forecast')}</span><b>${L(`خطر سيول: سكّرنا ${n} مسار أودية مؤقتاً`, `Flood risk: ${n} wadi trails closed`)}</b><span class="small" style="color:#D6E2F2">${L('أمطار متوقعة في', 'Rain expected in')}: ${floodZones.map((z) => z.name).join('، ')}. ${L('تابع تنبيهات المركز الوطني للأرصاد.', 'Follow NCM alerts.')}</span></div></div>`);
  }
  const hot = WEATHER_ZONES.map((z) => zones[z.id]?.temp).filter((x) => x != null);
  const maxNow = hot.length ? Math.max(...hot) : null;
  if (maxNow != null && maxNow >= 35) {
    out.push(`<div class="banner heat" role="alert"><span class="ic">${ic('sun')}</span><div class="stack" style="gap:2px"><b>${L(`الحرارة عالية: ${Math.round(maxNow)}° الحين`, `High heat: ${Math.round(maxNow)}° now`)}</b><span class="small">${L('ما ننصح بالطلعة الحين. أفضل وقت قبل 10 الصبح.', 'Not recommended now. Best before 10 AM.')}</span></div></div>`);
  } else {
    const h = new Date().getHours();
    const tip = h >= 14 && h < 16 ? L('مسارات كثيرة تمنع الدخول من 2 لين 4 العصر.', 'Many trails restrict entry 2–4 PM.') : L('أفضل وقت للطلعة قبل 10 الصبح. خذ 3 لتر ماء لكل شخص.', 'Best time is before 10 AM. Carry 3 L of water per person.');
    out.push(`<div class="banner info"><span class="ic">${ic('water')}</span><div class="stack" style="gap:2px"><b>${maxNow != null ? L(`الجو الحين ${Math.round(maxNow)}° في الجبال`, `${Math.round(maxNow)}° in the mountains now`) : L('نصيحة اليوم', 'Tip of the day')}</b><span class="small">${tip}</span></div></div>`);
  }
  el.innerHTML = out.join('');
}

/* ----- map ----- */
let mapObj = null;
function makeMap(el, center, zoom) {
  if (typeof L === 'undefined' || !window.L?.map) { el.innerHTML = `<div class="empty">${L('الخريطة تحتاج إنترنت أول مرة', 'The map needs internet the first time')}</div>`; return null; }
  const m = window.L.map(el, { zoomControl: true, attributionControl: true }).setView(center, zoom);
  const osm = window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' });
  const topo = window.L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', { maxZoom: 17, subdomains: 'abc', attribution: '© OpenTopoMap (CC-BY-SA) © OpenStreetMap' });
  osm.addTo(m);
  window.L.control.layers({ [L('عادية', 'Standard')]: osm, [L('طبوغرافية', 'Topographic')]: topo }, {}, { position: 'topleft' }).addTo(m);
  return m;
}
const pinIcon = (color) => window.L.divIcon({ className: '', html: `<div class="pin" style="background:${color}"></div>`, iconSize: [18, 18], iconAnchor: [9, 9] });
const meIcon = () => window.L.divIcon({ className: '', html: '<div class="me-dot"></div>', iconSize: [18, 18], iconAnchor: [9, 9] });
views.map = () => ({
  tab: 'map',
  html: `<main class="screen">
    ${topbar({ title: L('الخريطة', 'Map'), sub: L('المسارات الرسمية في الإمارات', 'Official trails in the UAE') })}
    <div id="chips" class="stack">${filterChips()}</div>
    <div class="row between"><span class="small muted" id="cnt"></span><button class="btn ghost small" id="me">${ic('pin', 18)} ${L('موقعي', 'My location')}</button></div>
    <div id="map" class="map full"></div>
    <p class="tiny muted">${L('مواقع البداية تقريبية. تأكد من الاتجاهات قبل تطلع.', 'Trailhead positions are approximate. Check directions before you go.')}</p>
  </main>`,
  mount() {
    mapObj = makeMap($('#map'), [24.95, 55.95], 8);
    if (!mapObj) return;
    const layer = window.L.layerGroup().addTo(mapObj);
    const draw = () => {
      layer.clearLayers();
      const list = filtered();
      $('#cnt').textContent = L(`${list.length} مسار على الخريطة`, `${list.length} trails on the map`);
      list.forEach((t) => {
        const st = statusOf(t);
        const color = isUsable(st) ? (DIFF_STYLE[t.diff] || DIFF_STYLE['غير محدد']).c : '#1D3557';
        window.L.marker([t.lat, t.lng], { icon: pinIcon(color), title: t.name }).addTo(layer)
          .bindPopup(`<div style="font-family:inherit;min-width:180px;direction:${lang === 'en' ? 'ltr' : 'rtl'}"><b>${esc(t.name)}</b><br><span style="color:#5B6660;font-size:12px">${esc(t.area)}</span><div style="margin:6px 0;display:flex;gap:4px;flex-wrap:wrap">${diffBadge(t.diff)}${statusBadge(st)}</div><a href="#/trail/${t.id}" style="font-weight:600">${L('التفاصيل', 'Details')} ←</a></div>`);
      });
      $('#chips').innerHTML = filterChips();
      bindFilters($('#chips'), draw);
    };
    draw();
    let meMarker;
    $('#me').onclick = async () => {
      try {
        const p = await getPosition();
        if (meMarker) meMarker.remove();
        meMarker = window.L.marker([p.lat, p.lng], { icon: meIcon() }).addTo(mapObj);
        mapObj.setView([p.lat, p.lng], 11);
      } catch { toast(L('ما قدرنا نحدد موقعك. فعّل الموقع للمتصفح.', 'Could not get your location. Allow location access.')); }
    };
    setTimeout(() => mapObj?.invalidateSize(), 200);
  },
  unmount() { mapObj?.remove(); mapObj = null; },
});

/* ----- trail detail ----- */
views.trail = (id) => {
  const t = trailById(id);
  if (!t) return views.notfound();
  const st = statusOf(t);
  const reviews = store.get('reviews', []).filter((r) => r.trailId === id);
  const avg = reviews.length ? (reviews.reduce((a, r) => a + r.stars, 0) / reviews.length).toFixed(1) : null;
  const hiked = store.get('hikes', []).some((h) => h.trailId === id);
  const saved = store.get('saved', []).includes(id);
  const w = wFor(t);
  const verified = !/غير مؤكد|غير ممهد/.test(t.authority);
  const posts = allPosts().filter((p) => p.trailId === id).slice(0, 3);
  const s = STATUS[st.s] || STATUS.open;
  return {
    tabs: false,
    html: `<main class="screen no-tabs">
      <div class="hero">${mountainArt(TRAILS.indexOf(t))}
        <div class="bar">
          <a class="icon-btn" href="#/explore" aria-label="${L('رجوع', 'Back')}" style="border:0"><span class="flip">${ic('back')}</span></a>
          <div class="row">
            <button class="icon-btn" id="save" style="border:0" aria-pressed="${saved}" aria-label="${L('حفظ', 'Save')}">${saved ? icFill('bookmark', 20) : ic('bookmark', 20)}</button>
            <button class="icon-btn" id="share" style="border:0" aria-label="${L('مشاركة', 'Share')}">${ic('share', 20)}</button>
          </div>
        </div>
      </div>
      <div class="sheet">
        <div class="stack">
          <h1>${esc(t.name)}</h1>
          <p class="muted">${esc(t.area)} · ${esc(emName(t.emirate))}</p>
          <div class="badges">
            ${verified ? `<span class="badge" style="background:var(--green-soft);color:var(--green)">${ic('shieldCheck', 14, 2)} ${L('موثّق من', 'Verified by')} ${esc(t.authority)}</span>` : `<span class="badge" style="background:#ECEEEC;color:#5B6660">${L('غير موثّق رسمياً', 'Not officially verified')}</span>`}
            ${diffBadge(t.diff)}
            ${t.family ? `<span class="badge" style="background:#F1F3F1;color:#3E4943">${ic('family', 14)} ${L('عائلي', 'Family')}</span>` : ''}
          </div>
        </div>

        <section class="card tight" style="border:1px solid ${s.bg}" aria-label="${L('حالة المسار', 'Trail status')}">
          <div class="row">
            <span class="avatar" style="background:${s.bg};color:${s.c};border-radius:20px">${ic(st.s.startsWith('flood') ? 'wave' : st.s === 'open' ? 'shieldCheck' : st.s === 'maintenance' ? 'tool' : 'ban', 20)}</span>
            <div class="grow stack" style="gap:0">
              <b style="color:${s.c}">${L(s.ar, s.en)}${st.s === 'open' ? L(' · الحالة جيدة', ' · good condition') : ''}</b>
              <span class="tiny muted">${st.at ? `${L('آخر تحديث', 'Updated')} ${ago(st.at)}${st.by ? ` · ${esc(st.by)}` : ''}` : L('ما في تحديثات من المجتمع للحين. كن أول واحد!', 'No community updates yet. Be the first!')}</span>
            </div>
          </div>
        </section>

        ${w ? `<div class="grid3">
          <div class="stat"><b class="num">${w.temp != null ? Math.round(w.temp) + '°' : '–'}</b><span>${L('الحرارة الحين', 'Temp now')}</span></div>
          <div class="stat"><b class="num">${w.rainProb != null ? w.rainProb + '%' : '–'}</b><span>${L('احتمال مطر', 'Rain chance')}</span></div>
          <div class="stat"><b class="num">${fmtTime(sunsetFor(t))}</b><span>${L('الغروب', 'Sunset')}</span></div>
        </div>` : ''}

        <section class="card">
          <h2>${L('معلومات المسار', 'Trail info')}</h2>
          ${[['clock', L('المسافة / المدة', 'Distance / time'), t.dist], ['family', L('يناسب', 'Suitable for'), t.audience], ['flag', L('التصاريح والرسوم', 'Permits & fees'), t.fees], ['shield', L('الجهة', 'Authority'), t.authority]]
            .map(([i, k, v]) => `<div class="row" style="align-items:flex-start"><span class="muted" style="margin-top:2px">${ic(i, 18)}</span><div class="stack" style="gap:0"><span class="tiny muted">${k}</span><span>${esc(v)}</span></div></div>`).join('')}
          ${t.notes ? `<p class="small" style="background:var(--bg);border-radius:12px;padding:10px 12px">${esc(t.notes)}</p>` : ''}
          <a class="small" href="${esc(t.src)}" target="_blank" rel="noopener">${L('المصدر', 'Source')} ↗</a>
        </section>

        <div class="grid2">
          <a class="btn ghost" href="https://www.google.com/maps/dir/?api=1&destination=${t.lat},${t.lng}" target="_blank" rel="noopener">${ic('route', 18)} ${L('الاتجاهات', 'Directions')}</a>
          <a class="btn ghost" href="#/report/${t.id}">${ic('flag', 18)} ${L('بلّغ عن المسار', 'Report')}</a>
        </div>
        ${isUsable(st)
          ? `<a class="btn" href="#/plan/${t.id}" style="min-height:56px;font-size:16px">${ic('route', 20)} ${L('خطّط وابدأ الطلعة', 'Plan & start hike')}</a>`
          : `<div class="banner flood"><span class="ic">${ic('ban')}</span><div class="stack" style="gap:4px"><b>${L('المسار مسكّر حالياً', 'This trail is currently closed')}</b><span class="small" style="color:#D6E2F2">${L('اختار مسار مفتوح قريب من الخريطة.', 'Pick an open trail nearby on the map.')}</span><a class="btn white small" href="#/map" style="align-self:flex-start;margin-top:4px">${L('شوف المسارات المفتوحة', 'See open trails')}</a></div></div>`}

        <section class="stack">
          <div class="row between"><h2>${L('آخر التحديثات', 'Latest updates')}</h2><a class="small" href="#/community">${L('الكل', 'All')}</a></div>
          ${posts.length ? posts.map(postCard).join('') : `<p class="small muted">${L('ما في بلاغات عن هالمسار.', 'No reports for this trail.')}</p>`}
        </section>

        <section class="card">
          <div class="row between"><h2>${L('التقييمات', 'Reviews')}</h2>${avg ? `<span class="row" style="gap:4px;color:#B98500">${icFill('star', 18)}<b class="num" style="color:var(--ink)">${avg}</b><span class="small muted">(${reviews.length})</span></span>` : ''}</div>
          ${reviews.length ? reviews.slice(-5).reverse().map((r) => `<div class="stack" style="gap:2px;border-top:1px solid #EEF1EE;padding-top:10px"><div class="row between"><b class="small">${esc(r.name)}</b><span class="tiny muted">${ago(r.at)}</span></div><span style="color:#E0A100">${'★'.repeat(r.stars)}<span style="color:#D6D9D6">${'★'.repeat(5 - r.stars)}</span></span>${r.text ? `<p class="small">${esc(r.text)}</p>` : ''}</div>`).join('') : `<p class="small muted">${hiked ? L('خلّصت هالمسار، قيّمه من صفحة نهاية الطلعة.', 'You have hiked this, rate it from your hike summary.') : L('التقييم متاح بس للي خلّصوا المسار، عشان تكون التقييمات صادقة.', 'Only hikers who finished the trail can review it.')}</p>`}
        </section>
      </div>
    </main>`,
    mount() {
      $('#save').onclick = () => {
        let sv = store.get('saved', []);
        sv = sv.includes(id) ? sv.filter((x) => x !== id) : [...sv, id];
        store.set('saved', sv); toast(sv.includes(id) ? L('انحفظ المسار', 'Trail saved') : L('انشال من المحفوظات', 'Removed from saved')); render();
      };
      $('#share').onclick = async () => {
        const text = `${t.name} – ${t.area}\n${L('صعوبة', 'Difficulty')}: ${t.diff}\nhttps://www.google.com/maps?q=${t.lat},${t.lng}\n#قمة #طلعة`;
        try { if (navigator.share) await navigator.share({ title: t.name, text, url: location.href }); else { await navigator.clipboard.writeText(text); toast(L('انسخ الرابط', 'Copied')); } } catch {}
      };
      bindPostActions();
      loadWeather().then((w) => { if (w && current === 'trail' && !$('.grid3')) render(); });
    },
  };
};

/* ----- plan ----- */
views.plan = (id) => {
  const t = trailById(id);
  if (!t) return views.notfound();
  const p = profile() || {};
  const sunset = sunsetFor(t);
  const def = new Date(Date.now() + 3 * 3600 * 1000);
  const defStr = `${pad(def.getHours())}:${pad(def.getMinutes())}`;
  const items = [
    ['water', L('3 لتر ماء لكل شخص + أملاح', '3 L water per person + electrolytes')],
    ['shoe', L('حذاء هايكنق مناسب', 'Proper hiking shoes')],
    ['battery', L('جوال مشحون + باوربانك', 'Charged phone + power bank')],
    ['map', L('حمّلت خريطة المسار (افتحها مرة وأنت متصل)', 'Opened the trail map while online')],
    ['tell', L('أحد يعرف وين بتطلع ومتى بترجع', 'Someone knows where you go and when you return')],
    ['time', L('بتخلّص قبل الغروب وتتجنب 2–4 العصر', 'Finish before sunset and avoid 2–4 PM')],
  ];
  return {
    tabs: false,
    html: `<main class="screen no-tabs">
      ${topbar({ title: L('خطة الطلعة', 'Hike plan'), sub: esc(t.name), back: `#/trail/${id}` })}
      <section class="card">
        <h2>${L('قبل لا تطلع', 'Before you go')}</h2>
        ${items.map(([k, l]) => `<label class="check"><input type="checkbox" data-c="${k}"><span>${l}</span></label>`).join('')}
      </section>
      <section class="card">
        <h2>${L('وقت الرجوع المتوقع', 'Expected return time')}</h2>
        <input class="input" type="time" id="ret" value="${defStr}" dir="ltr">
        <p class="small muted">${L('الغروب اليوم', 'Sunset today')} ${fmtTime(sunset)}. ${L('إذا تأخرت عن هالوقت بننبهك ونسهّل عليك ترسل موقعك.', 'If you are late we will alert you and help you share your location.')}</p>
        <p id="sunwarn" class="small" style="color:#B3360B;display:none">${L('وقت الرجوع بعد الغروب! خله أبكر.', 'Return time is after sunset! Make it earlier.')}</p>
      </section>
      <section class="card">
        <div class="row between"><h2>${L('جهة الطوارئ', 'Emergency contact')}</h2><a class="small" href="#/onboard">${L('تعديل', 'Edit')}</a></div>
        ${p.ecPhone ? `<div class="row"><span class="avatar" style="background:var(--green-soft);color:var(--green)">${esc((p.ecName || '?')[0])}</span><div class="stack" style="gap:0"><b>${esc(p.ecName || L('جهة الطوارئ', 'Contact'))}</b><span class="small muted" dir="ltr">${esc(p.ecPhone)}</span></div></div>
          <a class="btn ghost" id="sendplan" target="_blank" rel="noopener">${ic('msg', 18)} ${L('أرسل له خطتي بالواتساب', 'Send my plan on WhatsApp')}</a>`
          : `<p class="small muted">${L('ما ضفت جهة طوارئ. ننصحك تضيفها قبل الطلعة.', 'No emergency contact yet. Add one before you go.')}</p><a class="btn ghost" href="#/onboard">${L('أضف جهة طوارئ', 'Add contact')}</a>`}
      </section>
      <button class="btn" id="start" style="min-height:56px;font-size:16px">${ic('route', 20)} ${L('ابدأ الطلعة', 'Start hike')}</button>
      <p class="tiny muted" style="text-align:center">${L('بنطلب إذن الموقع عشان نتتبع طلعتك. موقعك يبقى في جوالك.', 'We will ask for location to track your hike. It stays on your phone.')}</p>
    </main>`,
    mount() {
      const retTs = () => {
        const [h, m] = $('#ret').value.split(':').map(Number);
        const d = new Date(); d.setHours(h || 0, m || 0, 0, 0);
        if (d.getTime() < Date.now() - 60000) d.setDate(d.getDate() + 1);
        return d.getTime();
      };
      const check = () => {
        $('#sunwarn').style.display = retTs() > sunset ? 'block' : 'none';
        const sp = $('#sendplan');
        if (sp) sp.href = waLink(p.ecPhone, L(`أنا طالع طلعة هايكنق في ${t.name} (${t.area}). الموقع: https://maps.google.com/?q=${t.lat},${t.lng} . متوقع أرجع الساعة ${fmtTime(retTs())}. إذا ما تواصلت معاك بعدها، اتصل علي، وإذا ما رديت اتصل 999.`, `I'm hiking ${t.name} (${t.area}). Location: https://maps.google.com/?q=${t.lat},${t.lng} . Expected back at ${fmtTime(retTs())}. If you don't hear from me, call me, and if no answer call 999.`));
      };
      $('#ret').onchange = check; check();
      $('#start').onclick = () => {
        const unchecked = $$('[data-c]').filter((c) => !c.checked).length;
        if (unchecked && !confirm(L(`باقي ${unchecked} من قائمة التجهيز. تبي تبدأ؟`, `${unchecked} checklist items left. Start anyway?`))) return;
        store.set('active', { id: uid(), trailId: id, startedAt: Date.now(), returnAt: retTs(), points: [], dist: 0, okAt: null });
        location.hash = '#/hike';
      };
    },
  };
};

/* ----- hike tracking ----- */
let watchId = null, tick = null, wakeLock = null, hikeMap = null;
async function keepAwake() { try { wakeLock = await navigator.wakeLock?.request('screen'); } catch {} }
views.hike = () => {
  const a = store.get('active');
  if (!a) { setTimeout(() => (location.hash = '#/explore')); return { html: '' }; }
  const t = trailById(a.trailId);
  const p = profile() || {};
  return {
    tabs: false,
    html: `<main class="screen no-tabs">
      ${topbar({ title: L('الطلعة شغّالة', 'Hike in progress'), sub: esc(t.name), back: '#/explore' })}
      <div id="overdue"></div>
      <section class="hike-top" aria-live="polite">
        <div class="row between">
          <div class="stack" style="gap:0"><span class="lbl">${L('الوقت', 'Time')}</span><span class="big num" id="el">00:00</span></div>
          <div class="stack" style="gap:0;text-align:end"><span class="lbl">${L('المسافة', 'Distance')}</span><span class="big num" id="dist">0 ${L('م', 'm')}</span></div>
        </div>
        <div class="row between small" style="color:#D5DED8">
          <span>${L('الرجوع المتوقع', 'Return by')} <b class="num">${fmtTime(a.returnAt)}</b></span>
          <span id="gps">${L('نحدد موقعك…', 'Finding you…')}</span>
        </div>
      </section>
      <div id="hmap" class="map" style="height:260px"></div>
      <div class="grid2">
        <button class="btn ghost" id="back2">${ic('compass', 18)} ${L('رجّعني', 'Take me back')}</button>
        <button class="btn ghost" id="shareLoc">${ic('share', 18)} ${L('شارك موقعي', 'Share location')}</button>
      </div>
      <section class="card" id="backCard" hidden>
        <h2>${L('طريق الرجوع لنقطة البداية', 'Way back to the start')}</h2>
        <div class="compass"><span id="arrow" style="display:inline-flex;color:var(--green);transition:transform .3s">${icFill('compass', 64)}</span></div>
        <p style="text-align:center"><b class="num" id="backDist">–</b> · <span id="backDir">–</span></p>
        <p class="tiny muted" style="text-align:center">${L('السهم يشير لاتجاه البداية بالنسبة للشمال. ارجع من نفس الطريق اللي جيت منه (الخط الأخضر).', 'Arrow shows the start relative to north. Go back the way you came (green line).')}</p>
      </section>
      <a class="btn red" href="#/emergency">${ic('phone', 18)} ${L('طوارئ', 'Emergency')}</a>
      <button class="btn dark" id="end" style="min-height:56px">${ic('flag', 18)} ${L('إنهاء الطلعة', 'Finish hike')}</button>
      <p class="tiny muted" style="text-align:center">${L('خلّ الشاشة مفتوحة لتتبع أدق. الطلعة تنحفظ حتى لو انقطع الإرسال أو سكّرت التطبيق.', 'Keep the screen on for best tracking. Your hike is saved even without signal.')}</p>
    </main>`,
    mount() {
      keepAwake();
      const startPt = { lat: t.lat, lng: t.lng };
      hikeMap = makeMap($('#hmap'), [t.lat, t.lng], 14);
      let line, me;
      if (hikeMap) {
        window.L.marker([t.lat, t.lng], { icon: pinIcon('#1F5C45'), title: L('البداية', 'Start') }).addTo(hikeMap).bindPopup(L('نقطة البداية (تقريبية)', 'Trailhead (approx.)'));
        line = window.L.polyline(a.points.map((x) => [x.lat, x.lng]), { color: '#1F5C45', weight: 5 }).addTo(hikeMap);
        if (a.points.length) hikeMap.fitBounds(line.getBounds().pad(0.3));
        setTimeout(() => hikeMap?.invalidateSize(), 200);
      }
      const last = () => a.points[a.points.length - 1];
      const origin = () => a.points[0] || startPt;
      const update = () => {
        $('#el') && ($('#el').textContent = fmtDur((Date.now() - a.startedAt) / 1000));
        $('#dist') && ($('#dist').textContent = fmtKm(a.dist));
        const lp = last();
        if (lp && $('#backCard') && !$('#backCard').hidden) {
          const d = haversine(lp, origin()), b = bearing(lp, origin());
          $('#backDist').textContent = fmtKm(d);
          $('#backDir').textContent = dirName(b);
          $('#arrow').style.transform = `rotate(${b}deg)`;
        }
        const od = $('#overdue');
        if (od) {
          const late = Date.now() > a.returnAt && (!a.okAt || Date.now() - a.okAt > 30 * 60000);
          od.innerHTML = late ? `<div class="alert-red" role="alert"><b style="font-size:17px">${L('تأخرت عن وقت الرجوع', 'You are past your return time')}</b><span class="small">${L('إذا أنت بخير أكّد، وإذا تحتاج مساعدة أرسل موقعك.', 'If you are fine confirm, otherwise send your location.')}</span><div class="grid2"><button class="btn white" id="ok">${L('أنا بخير', "I'm OK")}</button><a class="btn white" style="color:var(--red)" id="lateShare" target="_blank" rel="noopener">${L('أرسل موقعي', 'Send location')}</a></div></div>` : '';
          if (late) {
            $('#ok').onclick = () => { a.okAt = Date.now(); store.set('active', a); update(); };
            const lp2 = last() || startPt;
            $('#lateShare').href = waLink(p.ecPhone, L(`تأخرت في طلعة ${t.name}. آخر موقع لي: ${mapsLink(lp2)}`, `I'm late on my hike at ${t.name}. Last location: ${mapsLink(lp2)}`));
          }
        }
      };
      if (navigator.geolocation) {
        watchId = navigator.geolocation.watchPosition((pos) => {
          const pt = { lat: pos.coords.latitude, lng: pos.coords.longitude, t: Date.now() };
          const acc = pos.coords.accuracy;
          $('#gps') && ($('#gps').textContent = `GPS ±${Math.round(acc)} ${L('م', 'm')}`);
          if (acc > 60) return;
          const lp = last();
          if (lp) { const d = haversine(lp, pt); if (d < 4) return; if (d < 500) a.dist += d; }
          a.points.push(pt);
          if (a.points.length > 5000) a.points.splice(1, 1);
          store.set('active', a);
          if (hikeMap) {
            line.addLatLng([pt.lat, pt.lng]);
            if (!me) me = window.L.marker([pt.lat, pt.lng], { icon: meIcon() }).addTo(hikeMap); else me.setLatLng([pt.lat, pt.lng]);
            if (a.points.length === 1) hikeMap.setView([pt.lat, pt.lng], 15);
          }
          update();
        }, (err) => {
          $('#gps') && ($('#gps').textContent = err.code === 1 ? L('الموقع مرفوض', 'Location denied') : L('ما في إشارة GPS', 'No GPS signal'));
        }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 30000 });
      } else { $('#gps').textContent = L('الجهاز ما يدعم الموقع', 'No location support'); }
      tick = setInterval(update, 1000); update();
      $('#back2').onclick = () => { const c = $('#backCard'); c.hidden = !c.hidden; if (!last()) toast(L('ننتظر إشارة GPS…', 'Waiting for GPS…')); update(); };
      $('#shareLoc').onclick = async () => {
        let lp = last();
        if (!lp) { try { lp = await getPosition(); } catch { lp = null; } }
        if (!lp) return toast(L('ما قدرنا نحدد موقعك', 'Could not get your location'));
        const text = L(`أنا في طلعة ${t.name}. موقعي الحين: ${mapsLink(lp)} · متوقع أرجع ${fmtTime(a.returnAt)}`, `I'm hiking ${t.name}. My location: ${mapsLink(lp)} · back by ${fmtTime(a.returnAt)}`);
        if (p.ecPhone) window.open(waLink(p.ecPhone, text), '_blank');
        else if (navigator.share) { try { await navigator.share({ text }); } catch {} }
        else { try { await navigator.clipboard.writeText(text); toast(L('انسخ موقعك', 'Location copied')); } catch {} }
      };
      $('#end').onclick = () => {
        if (!confirm(L('تبي تنهي الطلعة؟', 'Finish this hike?'))) return;
        const hikes = store.get('hikes', []);
        const h = { id: a.id, trailId: a.trailId, startedAt: a.startedAt, endedAt: Date.now(), dist: Math.round(a.dist), duration: Math.round((Date.now() - a.startedAt) / 1000), points: a.points.filter((_, i) => i % 3 === 0).map((x) => [+x.lat.toFixed(5), +x.lng.toFixed(5)]) };
        hikes.push(h); store.set('hikes', hikes); store.del('active');
        location.hash = `#/done/${h.id}`;
      };
    },
    unmount() {
      if (watchId != null) navigator.geolocation.clearWatch(watchId);
      watchId = null; clearInterval(tick); tick = null;
      try { wakeLock?.release(); } catch {} wakeLock = null;
      hikeMap?.remove(); hikeMap = null;
    },
  };
};

/* ----- hike done ----- */
views.done = (hid) => {
  const h = store.get('hikes', []).find((x) => x.id === hid);
  if (!h) return views.notfound();
  const t = trailById(h.trailId);
  const p = profile() || {};
  let stars = 0;
  return {
    tabs: false,
    html: `<main class="screen no-tabs">
      <div class="stack" style="align-items:center;text-align:center;padding-top:24px;gap:10px">
        <div class="logo-mark" style="background:var(--green)">${logo(56)}</div>
        <h1>${L('عاش! خلّصت الطلعة', 'Well done! Hike complete')}</h1>
        <p class="muted">${esc(t.name)}</p>
      </div>
      <div class="grid3">
        <div class="stat"><b class="num">${fmtKm(h.dist)}</b><span>${L('المسافة', 'Distance')}</span></div>
        <div class="stat"><b class="num">${fmtDur(h.duration)}</b><span>${L('الوقت', 'Time')}</span></div>
        <div class="stat"><b class="num">${store.get('hikes', []).length}</b><span>${L('طلعاتك', 'Your hikes')}</span></div>
      </div>
      <section class="card">
        <h2>${L('قيّم المسار', 'Rate the trail')}</h2>
        <div class="stars" role="radiogroup" aria-label="${L('التقييم', 'Rating')}">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-s="${n}" role="radio" aria-checked="false" aria-label="${n}">${icFill('star', 34)}</button>`).join('')}</div>
        <textarea class="input" id="rv" placeholder="${L('كيف كانت الطلعة؟ أي شي يفيد غيرك (الزحمة، الماء، العلامات…)', 'How was it? Anything useful for others (crowds, water, signs…)')}"></textarea>
        <button class="btn" id="saveRv">${L('نشر التقييم', 'Post review')}</button>
      </section>
      <a class="btn ghost" href="#/report/${t.id}">${ic('flag', 18)} ${L('حدّث حالة المسار للناس', 'Update trail status for others')}</a>
      <a class="btn link" href="#/explore" style="align-self:center">${L('رجوع للرئيسية', 'Back to home')}</a>
    </main>`,
    mount() {
      $$('.stars button').forEach((b) => b.onclick = () => { stars = +b.dataset.s; $$('.stars button').forEach((x) => { const on = +x.dataset.s <= stars; x.classList.toggle('on', on); x.setAttribute('aria-checked', +x.dataset.s === stars); }); });
      $('#saveRv').onclick = () => {
        if (!stars) return toast(L('اختار عدد النجوم', 'Choose a star rating'));
        const r = store.get('reviews', []);
        r.push({ id: uid(), trailId: t.id, stars, text: $('#rv').value.trim().slice(0, 600), name: p.name || L('هايكر', 'Hiker'), at: Date.now() });
        store.set('reviews', r); toast(L('شكراً! انضاف تقييمك', 'Thanks! Review added'));
        location.hash = `#/trail/${t.id}`;
      };
    },
  };
};

/* ----- community ----- */
let commTab = 'all';
function postCard(p) {
  const t = trailById(p.trailId);
  const type = REPORT_TYPES.find((x) => x.id === p.type) || REPORT_TYPES[7];
  const initials = (p.author || '?').trim()[0];
  return `<article class="post ${p.official ? 'official' : ''}">
    <div class="row">
      <span class="avatar" style="background:${p.official ? 'var(--green)' : '#ECEEEC'};color:${p.official ? '#fff' : 'var(--ink)'}">${p.official ? ic('shieldCheck', 20) : esc(initials)}</span>
      <div class="grow stack" style="gap:0;min-width:0">
        <span class="small" style="font-weight:600">${esc(p.author)}${p.level ? ` <span class="badge" style="background:#FFF1D6;color:#8A5A00;padding:1px 6px">${levelName(p.level)}</span>` : ''}</span>
        <span class="tiny muted">${ago(p.at)}${t ? ` · <a href="#/trail/${t.id}">${esc(t.name)}</a>` : ''}</span>
      </div>
      <span class="badge" style="background:${p.official ? 'var(--green-soft)' : '#F1F3F1'};color:${p.official ? 'var(--green)' : '#3E4943'}">${p.official ? L('رسمي', 'Official') : L(type.ar, type.en)}</span>
    </div>
    <p>${esc(p.text)}</p>
    <div class="row between">
      <span class="tiny muted">${p.confirms ? L(`${p.confirms} أكّدوا`, `${p.confirms} confirmed`) : ''}${p.mine ? ` · ${L('بلاغك', 'Your report')}` : ''}</span>
      ${p.mine ? '' : `<button class="btn ghost small" data-confirm="${p.id}" aria-pressed="${p.confirmed}" style="${p.confirmed ? 'background:var(--green-soft);border-color:var(--green);color:var(--green)' : ''}">${ic('check', 16)} ${p.confirmed ? L('أكّدت', 'Confirmed') : L('أكّد', 'Confirm')}</button>`}
    </div>
  </article>`;
}
function bindPostActions() {
  $$('[data-confirm]').forEach((b) => b.onclick = () => {
    const c = store.get('confirms', {});
    if (c[b.dataset.confirm]) delete c[b.dataset.confirm]; else c[b.dataset.confirm] = Date.now();
    store.set('confirms', c); render();
  });
}
views.community = () => {
  const posts = allPosts();
  const tabs = [['all', L('الكل', 'All')], ['official', L('رسمي', 'Official')], ['reports', L('بلاغات', 'Reports')], ['suggestions', L('اقتراحات', 'Suggestions')]];
  const shown = posts.filter((p) => commTab === 'all' || (commTab === 'official' && p.official) || (commTab === 'reports' && !p.official && p.type !== 'suggestion') || (commTab === 'suggestions' && p.type === 'suggestion'));
  return {
    tab: 'community',
    html: `<main class="screen">
      ${topbar({ title: L('تحديثات المسارات', 'Trail updates'), sub: L('من الجهات الرسمية والمجتمع', 'From authorities and the community') })}
      <div class="chips" role="tablist">${tabs.map(([k, l]) => `<button class="chip" role="tab" data-tab="${k}" aria-pressed="${commTab === k}" aria-selected="${commTab === k}">${l}</button>`).join('')}</div>
      <div class="stack" style="gap:10px">${shown.length ? shown.map(postCard).join('') : `<div class="empty">${ic('msg', 32)}<p>${L('ما في شي هنا للحين', 'Nothing here yet')}</p></div>`}</div>
      <p class="tiny muted" style="text-align:center">${L('نسخة تجريبية: بلاغاتك تنحفظ على جوالك. المزامنة بين كل المستخدمين بتنضاف مع السيرفر.', 'Beta: your reports are saved on your phone. Syncing between users comes with the server.')}</p>
      <a class="fab" href="#/report">${ic('plus', 20)} ${L('بلّغ أو اقترح', 'Report or suggest')}</a>
    </main>`,
    mount() {
      $$('[data-tab]').forEach((b) => b.onclick = () => { commTab = b.dataset.tab; render(); });
      bindPostActions();
    },
  };
};

/* ----- report ----- */
views.report = (trailId) => {
  const p = profile();
  if (!p || p.guest) {
    return {
      tabs: false,
      html: `<main class="screen no-tabs">${topbar({ title: L('بلّغ أو اقترح', 'Report or suggest'), back: '#/community' })}
        <div class="empty">${ic('user', 36)}<p>${L('سوّ حسابك أول عشان تقدر تنشر بلاغات.', 'Create your profile first to post reports.')}</p><a class="btn" href="#/onboard" style="width:auto">${L('سوّ حسابك', 'Create profile')}</a></div></main>`,
    };
  }
  let type = '';
  return {
    tabs: false,
    html: `<main class="screen no-tabs">
      ${topbar({ title: L('بلّغ أو اقترح', 'Report or suggest'), back: trailId ? `#/trail/${trailId}` : '#/community' })}
      <form id="f" class="stack" style="gap:16px">
        <div class="field"><label for="tr">${L('المسار', 'Trail')}</label>
          <select class="input" id="tr" required><option value="">${L('اختار المسار', 'Choose trail')}</option>${EMIRATES.map((e) => `<optgroup label="${esc(emName(e))}">${TRAILS.filter((t) => t.emirate === e).map((t) => `<option value="${t.id}" ${t.id === trailId ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</optgroup>`).join('')}</select></div>
        <div class="field"><label>${L('نوع البلاغ', 'Type')}</label>
          <div class="type-grid">${REPORT_TYPES.map((r) => `<button type="button" data-type="${r.id}" aria-pressed="false">${ic(r.icon, 22)}${L(r.ar, r.en)}</button>`).join('')}</div></div>
        <div class="field"><label for="tx">${L('التفاصيل', 'Details')}</label><textarea class="input" id="tx" maxlength="500" placeholder="${L('وين بالضبط؟ شو شفت؟', 'Where exactly? What did you see?')}"></textarea></div>
        <label class="check card flat tight" style="flex-direction:row"><input type="checkbox" id="auth" checked><span class="small">${L('أرسل نسخة للجهة المسؤولة عن المسار (لما تتفعّل الشراكات)', 'Send a copy to the trail authority (once partnerships are live)')}</span></label>
        <p class="tiny muted">${L('بلّغ عن اللي شفته بنفسك بس. البلاغات الكاذبة تنحذف وممكن يتوقف حسابك.', 'Only report what you saw yourself. False reports are removed.')}</p>
        <button class="btn" type="submit">${L('نشر', 'Post')}</button>
      </form>
    </main>`,
    mount() {
      $$('[data-type]').forEach((b) => b.onclick = () => { type = b.dataset.type; $$('[data-type]').forEach((x) => x.setAttribute('aria-pressed', x === b)); });
      $('#f').onsubmit = (e) => {
        e.preventDefault();
        const tid = $('#tr').value;
        if (!tid) return toast(L('اختار المسار', 'Choose a trail'));
        if (!type) return toast(L('اختار نوع البلاغ', 'Choose a report type'));
        const text = $('#tx').value.trim() || L(REPORT_TYPES.find((r) => r.id === type).ar, REPORT_TYPES.find((r) => r.id === type).en);
        const posts = store.get('posts', []);
        const n = posts.length + 1;
        posts.unshift({ id: uid(), mine: true, author: p.name, level: reporterLevel(n).id === 'reporter' ? null : reporterLevel(n).id, trailId: tid, type, text, at: Date.now(), confirms: 0, toAuthority: $('#auth').checked });
        store.set('posts', posts);
        const rt = REPORT_TYPES.find((r) => r.id === type);
        if (rt.status) { const s = store.get('status', {}); s[tid] = { s: rt.status, at: Date.now(), by: p.name }; store.set('status', s); }
        toast(L('شكراً! انتشر بلاغك', 'Thanks! Report posted'));
        location.hash = `#/trail/${tid}`;
      };
    },
  };
};

/* ----- emergency ----- */
views.emergency = () => {
  const p = profile() || {};
  const med = store.get('medical', { blood: '', allergy: '', notes: '' });
  return {
    tabs: false,
    html: `<main class="screen no-tabs">
      ${topbar({ title: L('الطوارئ', 'Emergency'), sub: L('أرقام مهمة للهايكنق', 'Key numbers for hikers'), back: 'javascript:history.back()', sos: false })}
      <section class="sos-hero">
        <div class="grid2">
          <a class="sos-big" href="tel:999"><b>999</b><span class="small" style="font-weight:600">${L('الشرطة', 'Police')}</span></a>
          <a class="sos-big" href="tel:995"><b>995</b><span class="small" style="font-weight:600">${L('البحث والإنقاذ', 'Search & Rescue')}</span></a>
        </div>
        <button class="btn white" id="loc">${ic('pin', 18)} ${L('حدّد موقعي واعرض الإحداثيات', 'Show my coordinates')}</button>
        <div id="locOut" class="stack" style="gap:8px" hidden>
          <div class="coords" id="coords">–</div>
          <p class="small" style="text-align:center;color:#FFE1E1">${L('اقرا هالأرقام للمسعف على التلفون', 'Read these numbers to the operator')}</p>
          <div class="grid2"><a class="btn white small" id="smsLoc" style="width:100%">${L('SMS بموقعي', 'SMS my location')}</a><a class="btn white small" id="waLoc" target="_blank" rel="noopener" style="width:100%">${L('واتساب بموقعي', 'WhatsApp location')}</a></div>
        </div>
      </section>
      <section class="card" style="padding:6px 16px">
        ${EMERGENCY.map((e) => `<div class="row" style="min-height:62px;border-bottom:1px solid #F0F2F0">
          <div class="grow stack" style="gap:0"><b>${L(e.name, e.en)}</b><span class="small muted">${L(e.hint, e.hintEn)}</span></div>
          <a class="tel" href="tel:${e.num}" style="background:${e.urgent ? 'var(--red)' : '#F1F3F1'};color:${e.urgent ? '#fff' : 'var(--ink)'}" aria-label="${L('اتصل', 'Call')} ${e.num}">${ic('phone', 16, 2)} ${e.num}</a>
        </div>`).join('')}
        ${p.ecPhone ? `<div class="row" style="min-height:62px"><div class="grow stack" style="gap:0"><b>${esc(p.ecName || L('جهة الطوارئ', 'My contact'))}</b><span class="small muted">${L('جهة الطوارئ الخاصة فيك', 'Your emergency contact')}</span></div><a class="tel" href="tel:${esc(p.ecPhone)}" style="background:var(--green);color:#fff">${ic('phone', 16, 2)} ${L('اتصل', 'Call')}</a></div>` : ''}
      </section>
      <section class="banner info"><span class="ic">${ic('info')}</span><div class="stack small" style="gap:4px">
        <b>${L('إذا ضعت', 'If you get lost')}</b>
        <span>${L('وقّف مكانك، لا تكمل بالظلام، خلك في مكان مفتوح يبين من بعيد، وفّر البطارية، واتصل 995 أو 999.', 'Stop, do not continue in the dark, stay visible in an open spot, save battery, and call 995 or 999.')}</span>
      </div></section>
      <section class="card">
        <div class="row between"><h2>${L('بطاقتي الطبية', 'My medical card')}</h2><span class="tiny muted">${L('على جوالك بس', 'On your phone only')}</span></div>
        <div class="grid2">
          <div class="field"><label for="bl" class="small">${L('فصيلة الدم', 'Blood type')}</label><input class="input" id="bl" value="${esc(med.blood)}" dir="ltr" placeholder="O+"></div>
          <div class="field"><label for="al" class="small">${L('حساسية', 'Allergies')}</label><input class="input" id="al" value="${esc(med.allergy)}"></div>
        </div>
        <div class="field"><label for="mn" class="small">${L('أدوية أو ملاحظات', 'Medication / notes')}</label><input class="input" id="mn" value="${esc(med.notes)}"></div>
        <button class="btn ghost" id="saveMed">${L('حفظ', 'Save')}</button>
      </section>
    </main>`,
    mount() {
      $('#loc').onclick = async () => {
        $('#loc').disabled = true; $('#loc').textContent = L('نحدد موقعك…', 'Locating…');
        try {
          const pos = await getPosition({ maximumAge: 0 });
          $('#locOut').hidden = false;
          $('#coords').textContent = `${pos.lat.toFixed(5)}, ${pos.lng.toFixed(5)}`;
          const text = L(`طوارئ! أنا محتاج مساعدة. موقعي: ${mapsLink(pos)} (دقة ±${Math.round(pos.acc)} م)`, `Emergency! I need help. My location: ${mapsLink(pos)} (±${Math.round(pos.acc)} m)`);
          $('#smsLoc').href = smsLink(p.ecPhone, text);
          $('#waLoc').href = waLink(p.ecPhone, text);
          $('#loc').textContent = L('تحديث الموقع', 'Refresh location');
        } catch { toast(L('ما قدرنا نحدد موقعك. فعّل الموقع.', 'Could not get location. Enable location.')); $('#loc').textContent = L('حاول مرة ثانية', 'Try again'); }
        $('#loc').disabled = false;
      };
      $('#saveMed').onclick = () => { store.set('medical', { blood: $('#bl').value.trim(), allergy: $('#al').value.trim(), notes: $('#mn').value.trim() }); toast(L('انحفظت', 'Saved')); };
    },
  };
};

/* ----- profile ----- */
views.profile = () => {
  const p = profile() || { guest: true, name: L('زائر', 'Guest') };
  const hikes = store.get('hikes', []);
  const km = hikes.reduce((a, h) => a + h.dist, 0);
  const secs = hikes.reduce((a, h) => a + h.duration, 0);
  const myPosts = store.get('posts', []).length;
  const lvl = reporterLevel(myPosts);
  const saved = store.get('saved', []).map(trailById).filter(Boolean);
  const levelLbl = { beginner: L('مبتدئ', 'Beginner'), mid: L('متوسط', 'Intermediate'), pro: L('محترف', 'Advanced') }[p.level] || '';
  return {
    tab: 'profile',
    html: `<main class="screen">
      ${topbar({ title: L('حسابي', 'Profile') })}
      <section class="row" style="gap:14px">
        <span class="avatar" style="width:64px;height:64px;border-radius:32px;background:var(--green);color:#fff;font-size:26px">${esc((p.name || '?')[0])}</span>
        <div class="grow stack" style="gap:4px">
          <b style="font-size:20px">${esc(p.name)}</b>
          <span class="small muted">${p.guest ? L('تتصفح كزائر', 'Browsing as guest') : [emName(p.emirate || ''), levelLbl].filter(Boolean).join(' · ')}</span>
          ${p.guest ? '' : `<span class="badge" style="align-self:flex-start;background:${lvl.bg};color:${lvl.c}">${ic('shield', 13, 2)} ${L(lvl.ar, lvl.en)}</span>`}
        </div>
      </section>
      ${p.guest ? `<a class="btn" href="#/onboard">${L('سوّ حسابك', 'Create your profile')}</a>` : ''}
      <div class="grid3">
        <div class="stat"><b class="num">${hikes.length}</b><span>${L('طلعات', 'Hikes')}</span></div>
        <div class="stat"><b class="num">${(km / 1000).toFixed(1)}</b><span>${L('كم', 'km')}</span></div>
        <div class="stat"><b class="num">${Math.round(secs / 3600)}</b><span>${L('ساعات', 'hours')}</span></div>
      </div>
      ${p.guest ? '' : `<a href="#/report" class="card" style="background:#FFF4E0;border:1px solid #F2DFB5;text-decoration:none;color:inherit;flex-direction:row;align-items:center;gap:12px">
        <span class="avatar" style="background:#fff;color:#8A5A00;border-radius:24px;width:48px;height:48px">${ic('shield', 24)}</span>
        <div class="grow stack" style="gap:4px">
          <b>${lvl.next ? L('صير حارس مسار', 'Become a Trail Guardian') : L('أنت حارس مسار!', 'You are a Trail Guardian!')}</b>
          <span class="tiny" style="color:#5B4A1F">${L('حدّث حالة المسارات وساعد غيرك، وتحصل على شارة ذهبية.', 'Update trail conditions to help others and earn a gold badge.')}</span>
          <div class="progress" style="background:#F2DFB5"><div style="width:${Math.min(100, (myPosts / 15) * 100)}%;background:#C98A0B"></div></div>
          <span class="tiny" style="color:#8A5A00">${lvl.next ? L(`${myPosts} من 15 بلاغ`, `${myPosts} of 15 reports`) : L('مستوى كامل', 'Max level')}</span>
        </div></a>`}
      ${hikes.length ? `<section class="stack"><h2>${L('طلعاتي', 'My hikes')}</h2><div class="list">${hikes.slice().reverse().slice(0, 8).map((h) => { const t = trailById(h.trailId); return `<a href="#/trail/${h.trailId}"><span class="muted">${ic('route', 20)}</span><span class="grow"><b class="small">${esc(t?.name || '')}</b><span class="tiny muted">${fmtDate(h.startedAt)} · ${fmtKm(h.dist)} · ${fmtDur(h.duration)}</span></span></a>`; }).join('')}</div></section>` : ''}
      ${saved.length ? `<section class="stack"><h2>${L('المحفوظة', 'Saved')}</h2>${saved.map(trailCard).join('')}</section>` : ''}
      <div class="list">
        <a href="#/emergency"><span style="color:var(--red)">${ic('phone', 20)}</span><span class="grow">${L('أرقام الطوارئ', 'Emergency numbers')}</span></a>
        ${p.guest ? '' : `<a href="#/onboard"><span>${ic('user', 20)}</span><span class="grow">${L('تعديل الحساب وجهة الطوارئ', 'Edit profile & contact')}</span></a>`}
        <button id="lang"><span>${ic('globe', 20)}</span><span class="grow">${L('اللغة', 'Language')}</span><span class="small muted">${L('العربية', 'English')}</span></button>
        <a href="#/feedback"><span>${ic('msg', 20)}</span><span class="grow">${L('اقتراحاتك وملاحظاتك', 'Feedback')}</span></a>
        <a href="#/about"><span>${ic('info', 20)}</span><span class="grow">${L('عن قِمّة والسياسات', 'About & policies')}</span><span class="small muted">v1.0</span></a>
        <button id="logout"><span style="color:var(--red)">${ic('logout', 20)}</span><span class="grow" style="color:var(--red)">${L('تسجيل خروج', 'Sign out')}</span></button>
      </div>
    </main>`,
    mount() {
      $('#lang').onclick = () => { lang = lang === 'ar' ? 'en' : 'ar'; store.set('lang', lang); applyLang(); render(); };
      $('#logout').onclick = () => {
        if (!confirm(L('تسجيل خروج؟ طلعاتك وبلاغاتك تبقى محفوظة على الجوال.', 'Sign out? Your hikes and reports stay on this phone.'))) return;
        store.del('profile'); location.hash = '#/welcome';
      };
    },
  };
};

/* ----- feedback ----- */
views.feedback = () => {
  let rating = 0;
  return {
    tabs: false,
    html: `<main class="screen no-tabs">
      ${topbar({ title: L('اقتراحاتك وملاحظاتك', 'Feedback'), back: '#/profile' })}
      <section class="card">
        <h2>${L('شو رأيك في قِمّة؟', 'How do you like Qimma?')}</h2>
        <div class="stars">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-s="${n}" aria-label="${n}">${icFill('star', 34)}</button>`).join('')}</div>
        <textarea class="input" id="fb" placeholder="${L('شو تبي نضيف أو نحسّن؟', 'What should we add or improve?')}"></textarea>
        <a class="btn" id="send">${L('أرسل', 'Send')}</a>
      </section>
    </main>`,
    mount() {
      $$('.stars button').forEach((b) => b.onclick = () => { rating = +b.dataset.s; $$('.stars button').forEach((x) => x.classList.toggle('on', +x.dataset.s <= rating)); });
      $('#send').onclick = () => {
        const text = $('#fb').value.trim();
        if (!rating && !text) return toast(L('اكتب ملاحظتك', 'Write your feedback'));
        const all = store.get('feedback', []); all.push({ rating, text, at: Date.now() }); store.set('feedback', all);
        location.href = `mailto:support@qimma.ae?subject=${encodeURIComponent('Qimma feedback ' + '★'.repeat(rating))}&body=${encodeURIComponent(text)}`;
        toast(L('شكراً على ملاحظتك!', 'Thanks for your feedback!'));
      };
    },
  };
};

/* ----- about ----- */
views.about = () => ({
  tabs: false,
  html: `<main class="screen no-tabs">
    ${topbar({ title: L('عن قِمّة', 'About Qimma'), back: profile() ? '#/profile' : '#/welcome', sos: false })}
    <section class="card" style="background:var(--green);color:#fff;align-items:center;text-align:center;padding:24px">
      <div class="logo-mark">${logo(48)}</div>
      <b style="font-size:28px">${L('قِمّة', 'Qimma')}</b>
      <span class="small" style="color:#D5E6DB">${L('دليلك ومجتمعك للهايكنق في الإمارات', 'Your guide and community for hiking in the UAE')}</span>
      <span class="badge" style="background:rgba(255,255,255,.14);color:#fff">${L('الإصدار 1.0 تجريبي', 'Version 1.0 beta')}</span>
    </section>
    <section class="card">
      <h2>${L('نبذة عن التطبيق', 'About the app')}</h2>
      <p class="small" style="line-height:1.9;color:var(--ink-2)">${L('قِمّة تطبيق إماراتي يجمع لك مسارات الهايكنق المرخّصة في الدولة بمعلومات موثوقة من الجهات الرسمية: الصعوبة، المسافة، ويناسب مين. يتتبّع طلعتك حتى بدون إرسال، ويحميك بأدوات سلامة مجانية، ويربطك بمجتمع الهايكرز اللي يحدّثون حالة المسارات أول بأول.', 'Qimma brings together licensed hiking trails in the UAE with trusted information from official authorities: difficulty, distance and who it suits. It tracks your hike even without signal, protects you with free safety tools, and connects you with hikers who keep trail conditions up to date.')}</p>
      <div class="grid3">
        ${[['shieldCheck', L('السلامة أولاً', 'Safety first'), 'var(--green-soft)', 'var(--green)'], ['route', L('بدون إرسال', 'Works offline'), 'var(--blue-soft)', '#2B4C7E'], ['community', L('مجتمع موثوق', 'Trusted community'), 'var(--amber-soft)', '#8A5A00']]
          .map(([i, l, bg, c]) => `<div class="stat" style="background:${bg};color:${c}">${ic(i, 22)}<span style="color:var(--ink);font-weight:600">${l}</span></div>`).join('')}
      </div>
    </section>
    <section class="stack">
      <h2>${L('السياسات والشروط', 'Policies & terms')}</h2>
      <div class="list">
        ${[[L('سياسة الخصوصية', 'Privacy policy'), L('بياناتك وموقعك وحقوقك', 'Your data, location and rights')], [L('شروط الاستخدام', 'Terms of use'), L('قواعد استخدام التطبيق', 'Rules for using the app')], [L('إخلاء المسؤولية عن السلامة', 'Safety disclaimer'), L('اقراها قبل أول طلعة', 'Read before your first hike')], [L('قواعد المجتمع', 'Community guidelines'), L('البلاغات والتقييمات والاحترام', 'Reports, reviews and respect')], [L('سياسة المنظمين', 'Organizer policy'), L('الترخيص والسلامة والاسترداد', 'Licensing, safety and refunds')]]
          .map(([n, h]) => `<a href="${POLICIES_URL}" target="_blank" rel="noopener"><span class="grow"><span>${n}</span><span class="tiny muted">${h}</span></span><span class="muted flip">${ic('fwd', 18)}</span></a>`).join('')}
      </div>
    </section>
    <section class="card">
      <h2>${L('تواصل معنا', 'Contact')}</h2>
      <div class="row between small"><span class="muted">${L('البريد', 'Email')}</span><a href="mailto:support@qimma.ae" dir="ltr">support@qimma.ae</a></div>
      <div class="row between small"><span class="muted">${L('هاشتاق المجتمع', 'Community hashtag')}</span><b>#طلعة</b></div>
    </section>
    <p class="tiny muted" style="text-align:center;line-height:1.8">${L('المعلومات للإرشاد فقط ومواقع البداية تقريبية. التزم بتعليمات الجهات الرسمية، وفي الطوارئ اتصل 999.', 'Information is for guidance only and trailheads are approximate. Follow official instructions; in an emergency call 999.')}<br>${L('بيانات الطقس من Open-Meteo · الخرائط من OpenStreetMap', 'Weather by Open-Meteo · Maps © OpenStreetMap')}<br>${L('صُنع في الإمارات', 'Made in the UAE')} · © 2026</p>
  </main>`,
});

views.notfound = () => ({ tabs: false, html: `<main class="screen no-tabs">${topbar({ title: L('ما لقينا الصفحة', 'Page not found'), back: '#/explore' })}<a class="btn" href="#/explore">${L('رجوع للرئيسية', 'Back home')}</a></main>` });

/* ---------- router ---------- */
let current = null, currentView = null;
function parse() {
  const h = location.hash.replace(/^#\/?/, '') || '';
  const [name, arg] = h.split('/');
  return { name: name || '', arg: arg ? decodeURIComponent(arg) : undefined };
}
function render() {
  let { name, arg } = parse();
  if (!profile() && !['welcome', 'onboard', 'about', 'emergency'].includes(name)) { location.replace('#/welcome'); return; }
  if (!name) { location.replace(store.get('active') ? '#/hike' : '#/explore'); return; }
  if (name === 'welcome' && profile()) { location.replace('#/explore'); return; }
  const fn = views[name] || views.notfound;
  try { currentView?.unmount?.(); } catch {}
  const v = fn(arg);
  current = name; currentView = v;
  const app = $('#app');
  app.innerHTML = v.html + (v.tabs === false ? '' : tabbar(v.tab));
  window.scrollTo(0, 0);
  try { v.mount?.(); } catch (e) { console.error(e); }
}
window.addEventListener('hashchange', render);
render();
loadWeather();

/* ---------- PWA ---------- */
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
