// التتبّع: يعمل على مستوى التطبيق ولا يتوقف عند الانتقال بين الشاشات، وفي iOS يستمر والشاشة مقفلة
import { N, store, L, byId, dist, offRoute, sun, buzz, fTime, nM } from './core.js';

let A = null, stopW = null, on = null, offAt = 0;
export const T = { off: 0, lastFix: 0, err: '', acc: null, alt: null, at: null };
export const saveA = (a) => { A = a; return store.set('active2', a); };
export const active = () => A || (A = store.get('active2', null));
export const listen = (f) => { on = f; };

function fix(g) {
  const a = active(); if (!a) return stopTrack();
  const c = g.coords, q = { lat: c.latitude, lng: c.longitude }, acc = c.accuracy, alt = c.altitude, t = byId(a.trailId);
  Object.assign(T, { lastFix: Date.now(), err: '', acc, alt }); if (acc > 45) return on?.({}); T.at = q; if (!a.car) a.car = q; let add = null, alarm = false;
  if (t?.route) {
    const o = offRoute(q, t.route);
    if (o > 60 && dist(q, t) < 15000) { if (++offAt === 3) { alarm = true; buzz([200, 100, 200]); if (document.hidden) N?.notify(2, L('ابتعدت عن المسار', 'You are off the trail'), L(`المسافة نحو ${nM(Math.round(o / 10) * 10)}. توقف وراجع الخريطة.`, `About ${Math.round(o / 10) * 10} m away. Stop and check the map.`)); } T.off = offAt >= 3 ? o : 0; } else { T.off = 0; offAt = 0; }
  }
  if (!a.pAt) {
    const l = a.pts.at(-1), now = g.timestamp || Date.now(), p = [+q.lat.toFixed(6), +q.lng.toFixed(6), alt == null ? null : Math.round(alt), now];
    if (!l) { a.pts.push(p); add = q; saveA(a); } else {
      const d = dist({ lat: l[0], lng: l[1] }, q), dt = Math.max(.5, (now - l[3]) / 1000);
      if (d > Math.max(6, acc * .45)) {
        if (d / dt < 4.5) { a.dist += d; if (alt != null) { a.ra ??= alt; if (alt - a.ra > 8) { a.gain += alt - a.ra; a.ra = alt; } else if (alt < a.ra) a.ra = alt; } }
        a.pts.push(p); add = q; saveA(a);
      }
    }
  }
  on?.({ q, add, alarm });
}
const fail = (e) => { T.err = e?.code === 1 ? L('إذن الموقع مرفوض في الإعدادات', 'Location is blocked in settings') : L('لا توجد إشارة', 'No signal'); on?.({}); };
export function track() {
  if (stopW || !active()) return;
  if (N) { stopW = N.watch(fix, fail, L('قِمّة يسجّل رحلتك', 'Qimma is recording your hike')); late(); return; }
  if (!navigator.geolocation) return fail();
  const id = navigator.geolocation.watchPosition(fix, fail, { enableHighAccuracy: true, maximumAge: 3000, timeout: 30000 }); stopW = () => navigator.geolocation.clearWatch(id);
}
export function stopTrack() { stopW?.(); stopW = null; offAt = 0; Object.assign(T, { off: 0, lastFix: 0, err: '', acc: null, alt: null, at: null }); N?.cancelLate(); }
export function endTrack() { stopTrack(); A = null; store.del('active2'); }
// تنبيهات النظام: التأخر عن موعد العودة، وقبل الغروب بنصف ساعة
export function late() {
  const a = active(); if (!N || !a) return; const s = sun(a.startedAt).set - 18e5;
  N.scheduleLate([[1, a.ret, L('مضى موعد عودتك', 'You are past your return time'), L(`كان موعدك ${fTime(a.ret)}. طمئن أهلك أو مدّد الوقت.`, `You planned ${fTime(a.ret)}. Let someone know, or add time.`)], [3, a.ret + 18e5, L('هل أنت بخير؟', 'Are you all right?'), L('مضت نصف ساعة على موعد عودتك. إذا احتجت إلى مساعدة، فافتح صفحة الطوارئ.', 'It is 30 minutes past your return time. If you need help, open Emergency.')], [4, s, L('الغروب بعد نصف ساعة', 'Sunset in 30 minutes'), L('جهّز المصباح وابدأ العودة.', 'Get your torch ready and head back.')]]);
}
