// الجسر بين الموقع ومزايا iOS. يُحمَّل قبل js/app.js داخل التطبيق فقط
import { registerPlugin, SystemBars, SystemBarsStyle } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { LocalNotifications as LN } from '@capacitor/local-notifications';
import { Share } from '@capacitor/share';
import { Filesystem, Directory } from '@capacitor/filesystem';
const BG = registerPlugin('BackgroundGeolocation');
const quiet = (p) => p?.catch?.(() => {});
const geo = (l) => ({ timestamp: l.time, coords: { latitude: l.latitude, longitude: l.longitude, accuracy: l.accuracy, altitude: l.altitude } });
const LATE = [1, 3, 4].map((id) => ({ id }));
const b64 = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(blob); });

let cancelled = false;
window.QimmaNative = {
  // تتبّع مستمر، ويبقى يعمل والشاشة مقفلة
  watch(fix, fail, message) {
    cancelled = false;
    let id = null, dead = false;
    BG.addWatcher({ backgroundTitle: 'قِمّة', backgroundMessage: message, requestPermissions: true, stale: false, distanceFilter: 0 }, (l, e) => {
      if (dead) return; if (e) return fail({ code: e.code === 'NOT_AUTHORIZED' ? 1 : 2 }); if (l) fix(geo(l));
    }).then((x) => { id = x; if (dead) quiet(BG.removeWatcher({ id })); }).catch(() => fail({ code: 2 }));
    return () => { dead = true; if (id) quiet(BG.removeWatcher({ id })); };
  },
  getPos: ({ timeout = 15000 } = {}) => new Promise((ok, no) => {
    let id = null, best = null, done = false;
    const end = (e) => { if (done) return; done = true; clearTimeout(tm); if (id) quiet(BG.removeWatcher({ id })); best ? ok({ lat: best.latitude, lng: best.longitude, acc: best.accuracy, alt: best.altitude }) : no(e || new Error('timeout')); };
    const tm = setTimeout(() => end(), timeout);
    BG.addWatcher({ requestPermissions: true, stale: true }, (l, e) => { if (e) return end(Object.assign(new Error('denied'), { code: e.code === 'NOT_AUTHORIZED' ? 1 : 2 })); if (!l) return; if (!best || l.accuracy < best.accuracy) best = l; if (l.accuracy <= 30) end(); })
      .then((x) => { id = x; if (done) quiet(BG.removeWatcher({ id })); }).catch(end);
  }),
  async share(text, url) { try { await Share.share(url ? { text, url } : { text }); } catch { /* أغلق المستخدم النافذة */ } },
  async file(name, blob) { const { uri } = await Filesystem.writeFile({ path: name, data: await b64(blob), directory: Directory.Cache }); try { await Share.share({ files: [uri] }); } catch { /* أُغلقت النافذة */ } },
  haptic(p) { quiet(Array.isArray(p) ? Haptics.notification({ type: NotificationType.Warning }) : Haptics.impact({ style: ImpactStyle.Light })); },
  theme(dark) { quiet(SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light })); },
  async askNotify() { try { const s = await LN.checkPermissions(); if (s.display.startsWith('prompt')) await LN.requestPermissions(); } catch { /* التطبيق يعمل من دون إشعارات */ } },
  notify(id, title, body) { quiet(LN.schedule({ notifications: [{ id, title, body, schedule: { at: new Date(Date.now() + 500) } }] })); },
  async scheduleLate(list) { try { await this.askNotify(); if (cancelled) return; await LN.cancel({ notifications: LATE }); const notifications = list.filter((x) => x[1] > Date.now() + 2000).map(([id, at, title, body]) => ({ id, title, body, schedule: { at: new Date(at), allowWhileIdle: true } })); if (notifications.length) await LN.schedule({ notifications }); } catch { /* الإذن مرفوض */ } },
  cancelLate() { cancelled = true; quiet(LN.cancel({ notifications: LATE })); },
  _: { LN, Filesystem, Directory },
};
