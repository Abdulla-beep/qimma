// يقود التطبيق داخل المحاكي ويسجّل النتائج في Documents/result.json. لا يدخل نسخة المتجر
const { Filesystem, Directory, LN } = window.QimmaNative._; const R = { log: [], errors: [], hidden: 0, seen: 0 }; const w = (ms) => new Promise((r) => setTimeout(r, ms));
addEventListener('error', (e) => R.errors.push(String(e.message))); addEventListener('unhandledrejection', (e) => R.errors.push('rej ' + String(e.reason?.message || e.reason)));
const pr = document.body.appendChild(Object.assign(document.createElement('div'), { style: 'position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top)' })); const inset = parseFloat(getComputedStyle(pr).paddingTop); R.screen = [innerWidth, innerHeight];
const save = () => Filesystem.writeFile({ path: 'result.json', data: JSON.stringify(R), directory: Directory.Documents, encoding: 'utf8' }).catch((e) => R.errors.push(String(e)));
const step = async (n, h, ms = 5000) => { if (h != null) location.hash = h; await w(1200); R.log.push({ n, at: Date.now(), h: location.hash, title: document.querySelector('h1,h2,b')?.textContent, over: document.documentElement.scrollWidth - innerWidth, inset, top: Math.round(Math.min(...[...document.querySelectorAll('.sos,.ib,h1')].map((e) => e.getBoundingClientRect()).filter((r) => r.width).map((r) => r.top + scrollY), 999)), tabGap: Math.round(innerHeight - (document.querySelector('.tab')?.getBoundingClientRect().bottom ?? innerHeight)), font: document.fonts.check('16px "Reem Kufi"', 'قمة') }); R.step = n; await save(); await w(ms); };
(async () => {
  const { track, active, T } = await import('./js/track.js'); const { store } = await import('./js/core.js');
  if (active()) { R.resumed = active().pts.length; }
  R.ua = navigator.userAgent; R.secure = isSecureContext; R.camera = !!navigator.mediaDevices?.getUserMedia; R.compass = 'DeviceOrientationEvent' in window; await w(1500);
  await step('welcome', null); store.set('profile', { name: 'عبدالله', level: 'mid', with: 'friends', ecName: 'خالد', ecPhone: '0501234567' });
  await step('home', '#/'); await step('trails', '#/trails'); await step('trail', '#/trail/shawka-dam'); await step('start', '#/start/shawka-dam', 2000);
  document.querySelector('#go').click(); await w(4000); await step('live', null, 9000); R.pending = (await LN.getPending()).notifications.map((n) => ({ id: n.id, t: n.title, at: n.schedule?.at }));
  await step('sos', '#/sos', 7000); R.ptsAfterSos = active()?.pts.length; R.ready = Date.now(); R.fix = { ...T }; await save();
  let n0 = active()?.pts.length || 0; setInterval(async () => { const a = active(); if (!a) return; if (document.hidden) R.hidden++; else R.seen++; (R.trace ||= []).push([Date.now() - R.ready, document.hidden ? 1 : 0, a.pts.length, Math.round(a.dist), Math.round(T.acc || 0)]); await save(); }, 3000);
  document.addEventListener('visibilitychange', async () => { (R.vis ||= []).push([Date.now() - R.ready, document.hidden, active()?.pts.length]); if (!document.hidden && R.vis.some((v) => v[1])) { await w(1500); await step('back', '#/live', 6000); await step('me', '#/me', 4000); R.done = true; await save(); } });
})();
