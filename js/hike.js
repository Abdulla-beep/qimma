// الطلعة: التجهيز، التتبّع، الملخص، وكاشف القمم
import { TRAILS } from './trails.js';
import { ROUTES } from './geo.js';
import { store, S, L, $, $$, esc, uid, clamp, profile, hikes, byId, tn, em, dist, bearing, compass, offRoute, nearPeaks, getPos, gmaps, wa, share, toast, buzz, ic, fTime, fDate, fDur, fKm, fNum, fHours, estimate, assess, verdict, sun, loadWeather, status, JAIS, EMIRATES, peaksMark, isIOS, RM, cnt, nTr, nM, nL } from './core.js';
import { drawSky, drawRidge, weave } from './skyline.js';

export function rulesFor(t, n = 2) {
  const r = [];
  if (t.emirate === 'الفجيرة') { r.push([L('سجّل دخولك بالرمز الموجود عند بداية المسار قبل أن تنطلق.', 'Register with the code posted at the trailhead before you start.'), 0]); if (n < 2) r.push([L('يُمنع المشي منفردًا على مسارات الفجيرة الجبلية. اصطحب معك مرافقًا.', 'Solo hiking is not allowed on Fujairah mountain trails. Bring someone.'), 1]); if (n >= 10) r.push([L('تحتاج المجموعات من 10 أشخاص فأكثر إلى قائد جبلي مؤهَّل، وتصل الغرامة إلى 50 ألف درهم إذا تعرّض أحد للخطر.', 'Groups of 10 or more need a qualified leader; endangering people can bring a fine of AED 50,000.'), 1]); }
  if (t.emirate === 'رأس الخيمة') { if (n > 10) r.push([L('يلزم التسجيل المسبق لدى هيئة رأس الخيمة لتنمية السياحة إذا زاد العدد على 10 أشخاص.', 'Groups over 10 must register in advance with RAKTDA.'), 1]); if (n < 2) r.push([L('لا تمشِ منفردًا في جبال رأس الخيمة.', 'Do not hike alone in the RAK mountains.'), 1]); }
  if (t.access === 'jais') r.push([L(JAIS.ar, JAIS.en), 1]);
  if (t.need4) r.push([L('يتطلب الوصول إلى نقطة البداية سيارة ذات دفع رباعي.', 'You need a 4x4 to reach the start.'), 0]);
  if (t.wadi) r.push([L('إذا تلبّدت السماء بالغيوم أو سمعت صوت ماء، فاصعد إلى مكان مرتفع فورًا.', 'If clouds build or you hear water, move to high ground at once.'), 0]);
  if (n < 2 && !r.some((x) => x[0].includes(L('بمفردك', 'alone')))) r.push([L('يُفضَّل ألا تخرج بمفردك.', 'Better not to go alone.'), 0]);
  return r;
}
const saveA = (a) => store.set('active2', a);
export const active = () => store.get('active2', null);

/* ---------- التجهيز ---------- */
export function viewStart(id, X) {
  if (active()) { location.replace('#/live'); return { html: '' }; }
  let t = byId(id) || null, n = store.get('mates', 2), ret = 0, sent = false;
  const p = profile() || {};
  return {
    nt: 1, html: `<main class="nt">${X.top(L('استعد لرحلتك', 'Get ready'), id ? `#/trail/${id}` : '#/')}
      <label class="f">${L('إلى أين؟', 'Where to?')}<select class="inp" id="tr"><option value="">${L('رحلة حرة من دون مسار', 'Free hike, no trail')}</option>${EMIRATES.map((e) => { const l = TRAILS.filter((x) => x.emirate === e); return l.length ? `<optgroup label="${esc(em(e))}">${l.map((x) => `<option value="${x.id}" ${x.id === id ? 'selected' : ''}>${esc(tn(x))}</option>`).join('')}</optgroup>` : ''; }).join('')}</select></label>
      <div class="row sb"><b>${L('كم عدد المشاركين؟', 'How many people?')}</b><div class="cnt"><button id="m1" aria-label="${L('أقل', 'Fewer')}">−</button><b id="mn">${n}</b><button id="p1" aria-label="${L('أكثر', 'More')}">+</button></div></div>
      <div id="dyn" class="st" style="gap:22px"></div>
      <button class="btn sun" id="go">${ic('up')} ${L('ابدأ الرحلة', 'Start hiking')}</button>
      <p class="sm mut">${L('أبقِ التطبيق مفتوحًا والشاشة مضاءة أثناء المشي، لأن الآيفون يوقف التتبّع عند إطفاء الشاشة.', 'Keep the app open with the screen on. iPhone pauses tracking when the screen locks.')}</p></main>`,
    mount() {
      const need = [['w', () => { const e = t && estimate(t); return L(`${nL(e ? e.water : 3)} من الماء لكل شخص`, `${e ? e.water : 3} L of water each`); }], ['s', () => L('أملاح إماهة ووجبة خفيفة', 'Electrolytes and snacks')], ['b', () => L('هاتف مشحون وشاحن متنقل', 'Charged phone and power bank')], ['h', () => L('قبعة وواقي شمس وحذاء مشي جبلي', 'Hat, sunscreen, hiking shoes')], ['f', () => L('إسعافات أولية وصفارة', 'First-aid kit and whistle')], ['l', () => L('مصباح يدوي', 'Torch')], ['g', () => L('كيس للمخلفات', 'A rubbish bag')]];
      const done = {};
      const draw = () => {
        const a = t && assess(t), e = t && estimate(t), v = a && verdict(a.n); if (!ret || ret.auto) { const x = new Date(Date.now() + ((e?.h || 2) + 1) * 36e5); x.setMinutes(Math.ceil(x.getMinutes() / 15) * 15, 0, 0); ret = { ts: +x, auto: 1 }; }
        const hhmm = new Date(ret.ts + 4 * 36e5).toISOString().slice(11, 16), rl = t ? rulesFor(t, n) : [], sn = sun(Date.now()).set;
        $('#dyn').innerHTML = `${a ? `<div class="note ${v.c}">${ic(v.c === 'go' ? 'check' : 'warn')}<div><b>${v.t}</b>${a.why.length ? `<p class="sm">${a.why.map((w) => esc(w.t)).join('، ')}</p>` : ''}</div></div>` : ''}
          ${rl.map(([x, h]) => `<div class="note ${h ? 'care' : ''}">${ic(h ? 'warn' : 'book')}<p class="sm">${esc(x)}</p></div>`).join('')}
          <section><h2>${L('متى ستعود؟', 'Back by when?')}</h2><input class="inp n" type="time" id="rt" value="${hhmm}"><p class="sm mut">${L(`الغروب ${fTime(sn)}. ينبّهك التطبيق إذا تأخرت، ويعرف من أرسلت إليه الخطة متى يطلب المساعدة.`, `Sunset is ${fTime(sn)}. The app alerts you if you are late, and the person holding your plan knows when to worry.`)}</p>
          <button class="btn soft" id="plan">${ic(sent ? 'check' : 'share')} ${sent ? L('أُرسلت الخطة', 'Plan sent') : p.ecName ? L(`أرسل الخطة إلى ${esc(p.ecName)}`, `Send the plan to ${esc(p.ecName)}`) : L('أرسل الخطة إلى شخص تثق به', 'Send the plan to someone you trust')}</button></section>
          <section><h2>${L('حقيبتك', 'Your bag')}</h2><div>${need.map(([k, f]) => `<label class="ck"><input type="checkbox" data-n="${k}" ${done[k] ? 'checked' : ''}><span>${f()}</span></label>`).join('')}</div></section>`;
        $$('[data-n]').forEach((i) => i.onchange = () => { done[i.dataset.n] = i.checked; });
        $('#rt').onchange = (ev) => { const [h, m] = ev.target.value.split(':').map(Number); const b = new Date(Date.now() + 4 * 36e5); b.setUTCHours(h, m, 0, 0); let ts = +b - 4 * 36e5; if (ts < Date.now()) ts += 864e5; ret = { ts }; };
        $('#plan').onclick = async () => {
          const st = t ? `${gmaps(t)}${t.approx ? L(' (موقع تقريبي)', ' (approximate)') : ''}` : ''; const x = L(`سأخرج في رحلة مشي جبلي${t ? ' في ' + t.name + ' (' + t.emirate + ')' : ''}، وعددنا ${n}.\nموعد العودة المتوقع: ${fTime(ret.ts)}.\n${st}\nإذا لم أردّ عليك حتى الساعة ${fTime(ret.ts + 36e5)}، فاتصل بالشرطة على الرقم 999 وأبلغهم بهذه المعلومات.`, `Going hiking ${t ? 'at ' + t.en + ' (' + em(t.emirate) + ')' : ''}, ${n} of us.\nBack by ${fTime(ret.ts)}.\n${st}\nIf you have not heard from me by ${fTime(ret.ts + 36e5)}, call the police on 999 with this information.`);
          sent = true; draw(); if (p.ecPhone) window.open(wa(p.ecPhone, x), '_blank'); else await share(x);
        };
      };
      const cnt = (d) => { n = clamp(n + d, 1, 60); $('#mn').textContent = n; store.set('mates', n); draw(); }; $('#m1').onclick = () => cnt(-1); $('#p1').onclick = () => cnt(1);
      $('#tr').onchange = (e) => { t = byId(e.target.value) || null; if (ret.auto) ret = 0; draw(); }; draw(); loadWeather().then(() => $('#dyn') && draw());
      $('#go').onclick = async () => {
        if (t && ['closed', 'flood'].includes(status(t).k)) { toast(status(t).t); return; }
        getPos({ timeout: 8000 }).catch(() => {}); try { AC ||= new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch {}
        saveA({ id: uid(), trailId: t?.id || null, startedAt: Date.now(), ret: ret.ts, n, sent, dist: 0, gain: 0, pts: [], paused: 0, car: null, drink: Date.now() }); location.hash = '#/live';
      };
    },
  };
}
let AC = null;
export function beep(f = 2900, d = .5, at = 0) { try { AC ||= new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + at; o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.5, t + .02); g.gain.setValueAtTime(.5, t + d - .04); g.gain.linearRampToValueAtTime(.0001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d); } catch {} }

/* ---------- البوصلة ---------- */
const camHead = (e) => { const r = Math.PI / 180, a = e.alpha * r, b = e.beta * r, g = e.gamma * r; return (Math.atan2(-Math.cos(a) * Math.sin(g) - Math.sin(a) * Math.sin(b) * Math.cos(g), -Math.sin(a) * Math.sin(g) + Math.cos(a) * Math.sin(b) * Math.cos(g)) / r + 360) % 360; };
export function heading(cb, cam) { const f = (e) => { const h = e.webkitCompassHeading ?? (e.absolute && e.alpha != null ? (cam ? camHead(e) : (360 - e.alpha) % 360) : null); if (h != null) cb((h + (screen.orientation?.angle || 0)) % 360, e); }; const n = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation'; addEventListener(n, f); return () => removeEventListener(n, f); }
export async function askHeading() { try { if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) return (await DeviceOrientationEvent.requestPermission()) === 'granted'; } catch { return false; } return 'DeviceOrientationEvent' in window; }

/* ---------- الطلعة المباشرة ---------- */
export function viewLive(_, X) {
  const a = active(); if (!a) { location.replace('#/start'); return { html: '' }; }
  const t = byId(a.trailId); let map, line, me, wid = null, iv, lock, hd = null, stopH, off = 0, offAt = 0, late = 0, lastFix = 0, backOn = false, follow = true;
  const last = () => a.pts.at(-1), pos = () => { const q = last(); return q && { lat: q[0], lng: q[1] }; };
  return {
    nt: 1, html: `<main class="nt live"><div class="row sb"><b>${t ? esc(tn(t)) : L('رحلة حرة', 'Free hike')}</b><a class="sos" href="#/sos">${ic('phone', 16)} SOS</a></div>
      <div id="al" class="st"></div>
      <div class="row sb" style="align-items:flex-end"><div><div class="big" id="ds">0</div><span class="mut" style="color:#B9C6BE">${L('كم', 'kilometres')}</span></div><div style="text-align:end"><div class="n" style="font-size:30px" id="tm">0:00</div><span style="color:#B9C6BE" id="gp">${L('نبحث عن إشارة GPS…', 'Finding GPS…')}</span></div></div>
      <div class="map" id="mp" style="height:44dvh"></div>
      <div class="fact" style="--line:#3B4D57"><div><b class="n" id="al1">–</b><span style="color:#B9C6BE">${L('ارتفاعك', 'altitude')}</span></div><div><b class="n" id="gn">0</b><span style="color:#B9C6BE">${L('الصعود (م)', 'm climbed')}</span></div><div><b class="n" id="sn"></b><span style="color:#B9C6BE">${L('حتى الغروب', 'to sunset')}</span></div></div>
      <div class="g2"><button class="btn soft" id="bk">${ic('car')} ${L('العودة إلى السيارة', 'Back to start')}</button><a class="btn soft" href="#/peaks">${ic('compass')} ${L('ما هذا الجبل؟', 'Name that peak')}</a><button class="btn soft" id="ps"></button><button class="btn soft" id="sh">${ic('share')} ${L('أرسل موقعي', 'Send location')}</button></div>
      <div id="bc" hidden class="box" style="align-items:center;text-align:center"><svg class="arrow" id="ar" width="96" height="96" viewBox="0 0 96 96"><path d="M48 8 80 84 48 68 16 84z" fill="#F2C46D"/></svg><b class="n" id="bd"></b><p class="sm mut" id="bh"></p></div>
      <button class="btn red hold" id="en"><span>${L('اضغط مطوّلًا لإنهاء الرحلة', 'Hold to finish')}</span></button></main>`,
    mount() {
      const G = window.L; if (G?.map) { map = G.map('mp', { zoomControl: false }).setView(pos() ? [pos().lat, pos().lng] : t ? [t.lat, t.lng] : [25.4, 56.1], pos() ? 16 : 14); X.tiles(map); if (t?.route) ROUTES[t.route].forEach((s) => G.polyline(s, { color: '#fff', weight: 8, opacity: .8 }).addTo(map) && G.polyline(s, { color: '#0F5B3D', weight: 4 }).addTo(map)); line = G.polyline(a.pts.map((q) => [q[0], q[1]]), { color: '#C62828', weight: 6 }).addTo(map); map.on('dragstart', () => { follow = false; setTimeout(() => { follow = true; }, 15000); }); }
      const alerts = () => { const o = [], now = Date.now(), s = sun(now).set;
        if (now > a.ret) o.push(['no', L(`مضى موعد عودتك (${fTime(a.ret)}). طمئن أهلك.`, `You are past your return time (${fTime(a.ret)}). Let someone know.`), 'late']); 
        if (off > 60) o.push(['care', L(`ابتعدت عن المسار نحو ${nM(Math.round(off / 10) * 10)}`, `About ${Math.round(off / 10) * 10} m off the trail`)]);
        const p = pos(); if (p && a.pts.length > 5 && now < s) { const back = a.dist / 1000 / 3.2 * 36e5; if (now + back > s - 18e5) o.push(['care', L('إذا كنت ستعود من الطريق نفسه، فاستدر الآن لتصل قبل حلول الظلام.', 'If you are returning the same way, turn around now to beat the dark.')]); }
        if (now - a.drink > 30 * 6e4) o.push(['', L('اشرب الماء حتى إن لم تشعر بالعطش', 'Drink some water, thirsty or not'), 'drink']);
        const h = o.map(([c, x, k]) => `<div class="note ${c}">${ic(k === 'drink' ? 'water' : 'warn')}<p class="g">${x}</p>${k ? `<button class="tag" data-al="${k}" style="min-height:36px">${k === 'late' ? L('مدّد نصف ساعة', 'Add 30 min') : L('شربتُ', 'Done')}</button>` : ''}</div>`).join('');
        const E = $('#al'); if (E._h !== h) { E._h = h; E.innerHTML = h; $$('[data-al]').forEach((b) => b.onclick = () => { if (b.dataset.al === 'late') a.ret = Date.now() + 18e5; else a.drink = Date.now(); saveA(a); alerts(); }); }
        if (now > a.ret && now - late > 6e4) { late = now; buzz([300, 150, 300]); beep(880, .3); beep(880, .3, .45); } };
      const ui = () => { const now = Date.now(), el = (now - a.startedAt - a.paused - (a.pAt ? now - a.pAt : 0)) / 1000, s = sun(now).set; $('#ds').textContent = (a.dist / 1000).toFixed(2); $('#tm').textContent = fDur(el); $('#gn').textContent = Math.round(a.gain); $('#sn').textContent = now > s ? L('غربت', 'set') : fDur((s - now) / 1000).slice(0, -3); if (lastFix && now - lastFix > 40000) $('#gp').textContent = L('الإشارة ضعيفة', 'Weak signal'); alerts(); };
      const P = () => { $('#ps').innerHTML = a.pAt ? `${ic('play')} ${L('تابع', 'Resume')}` : `${ic('pause')} ${L('إيقاف مؤقت', 'Pause')}`; }; P();
      const back = () => { const p = pos(), c = a.car || (a.pts[0] && { lat: a.pts[0][0], lng: a.pts[0][1] }); if (!backOn) return; if (!p || !c) { $('#bd').textContent = L('في انتظار إشارة GPS', 'Waiting for GPS'); return; } const b = bearing(p, c), d = dist(p, c); $('#ar').style.transform = `rotate(${b - (hd ?? 0)}deg)`; $('#bd').textContent = d < 25 ? L('وصلت', 'You are there') : fKm(d); $('#bh').textContent = hd == null ? L(`سِر باتجاه ${compass(b)}. أعلى الشاشة هو الشمال.`, `Head ${compass(b)}. Up is north.`) : L('هذا خط مستقيم. احذر الحواف وعُد من الطريق الذي سلكته.', 'Straight line. Mind the edges and retrace your path.'); };
      const fix = (g) => {
        lastFix = Date.now(); const q = { lat: g.coords.latitude, lng: g.coords.longitude }, acc = g.coords.accuracy; $('#gp').textContent = L(`الدقة: ${nM(acc)}`, `±${Math.round(acc)} m`);
        const alt = g.coords.altitude; if (alt != null) $('#al1').textContent = Math.round(alt); if (acc > 45) return;
        if (!a.car) a.car = q; const G = window.L; if (map) { if (!me) me = G.marker([q.lat, q.lng], { icon: G.divIcon({ className: '', html: '<div class="mep"></div>', iconSize: [20, 20] }) }).addTo(map); else me.setLatLng([q.lat, q.lng]); if (follow) a.pts.length < 2 ? map.setView([q.lat, q.lng], 16) : map.panTo([q.lat, q.lng]); }
        if (t?.route) { const o = offRoute(q, t.route); if (o > 60 && dist(q, t) < 15000) { if (++offAt === 3) { buzz([200, 100, 200]); beep(660, .25); } off = offAt >= 3 ? o : 0; } else { off = 0; offAt = 0; } }
        if (!a.pAt) { const l = last(), now = g.timestamp || Date.now(); if (!l) a.pts.push([+q.lat.toFixed(6), +q.lng.toFixed(6), alt == null ? null : Math.round(alt), now]); else { const d = dist({ lat: l[0], lng: l[1] }, q), dt = Math.max(.5, (now - l[3]) / 1000); if (d > Math.max(6, acc * .45)) { if (d / dt < 4.5) { a.dist += d; if (alt != null) { a.ra ??= alt; if (alt - a.ra > 8) { a.gain += alt - a.ra; a.ra = alt; } else if (alt < a.ra) a.ra = alt; } } a.pts.push([+q.lat.toFixed(6), +q.lng.toFixed(6), alt == null ? null : Math.round(alt), now]); line?.addLatLng([q.lat, q.lng]); saveA(a); } } }
        back(); ui();
      };
      if (navigator.geolocation) wid = navigator.geolocation.watchPosition(fix, (e) => { $('#gp').textContent = e.code === 1 ? L('إذن الموقع مرفوض في الإعدادات', 'Location is blocked in settings') : L('لا توجد إشارة', 'No signal'); }, { enableHighAccuracy: true, maximumAge: 3000, timeout: 30000 });
      iv = setInterval(ui, 1000); ui(); const wl = async () => { try { lock = await navigator.wakeLock?.request('screen'); } catch {} }; wl(); this.vis = () => { if (!document.hidden) wl(); }; document.addEventListener('visibilitychange', this.vis);
      $('#ps').onclick = () => { if (a.pAt) { a.paused += Date.now() - a.pAt; a.pAt = null; } else a.pAt = Date.now(); saveA(a); P(); buzz(); };
      $('#bk').onclick = async () => { backOn = !backOn; $('#bc').hidden = !backOn; if (backOn) { if (await askHeading()) stopH ||= heading((h) => { hd = h; back(); }); back(); $('#bc').scrollIntoView({ block: 'center' }); } };
      $('#sh').onclick = async () => { let p = pos(); if (!p) { try { p = await getPos(); } catch { return toast(L('تعذّر تحديد موقعك', 'Could not find your location')); } } const x = L(`هذا موقعي الآن في الرحلة${t ? ' (' + t.name + ')' : ''}: ${gmaps(p)}\nموعد العودة المتوقع: ${fTime(a.ret)}`, `My location now${t ? ' (' + t.en + ')' : ''}: ${gmaps(p)}\nBack by ${fTime(a.ret)}`); const ph = profile()?.ecPhone; if (ph) window.open(wa(ph, x), '_blank'); else share(x); };
      const E = $('#en'); let h0 = 0, hr = 0; const stop = () => { h0 = 0; cancelAnimationFrame(hr); E.style.setProperty('--p', 0); };
      const fin = () => { stop(); buzz([30, 40, 60]); const now = Date.now(), H = hikes(), hi = Math.max(...a.pts.map((q) => q[2] ?? -1e4)); const h = { id: a.id, trailId: a.trailId, startedAt: a.startedAt, endedAt: now, dist: Math.round(a.dist), gain: Math.round(a.gain), hi: hi > -1e3 ? hi : null, n: a.n, duration: Math.round((now - a.startedAt - a.paused - (a.pAt ? now - a.pAt : 0)) / 1000), points: a.pts.filter((_, i, z) => i % Math.ceil(z.length / 700) === 0 || i === z.length - 1).map((q) => [+q[0].toFixed(5), +q[1].toFixed(5), q[2]]) }; H.push(h); if (!store.set('hikes', H)) { h.points = h.points.filter((_, i) => i % 5 === 0); store.set('hikes', H); } store.del('active2'); location.hash = `#/done/${h.id}`; };
      E.onpointerdown = (e) => { e.preventDefault(); h0 = performance.now(); const z = () => { if (!h0) return; const q = (performance.now() - h0) / 1100; E.style.setProperty('--p', q); if (q >= 1) return fin(); hr = requestAnimationFrame(z); }; z(); }; E.onpointerup = E.onpointerleave = E.onpointercancel = stop; E.oncontextmenu = (e) => e.preventDefault(); E.onkeydown = (e) => { if (e.key === 'Enter' && confirm(L('هل تريد إنهاء الرحلة؟', 'Finish the hike?'))) fin(); };
    },
    unmount() { if (wid != null) navigator.geolocation.clearWatch(wid); clearInterval(iv); stopH?.(); document.removeEventListener('visibilitychange', this.vis); try { lock?.release(); } catch {} map?.remove(); },
  };
}

/* ---------- الملخص ---------- */
export function gpx(name, segs) { return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Qimma" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>${esc(name)}</name>${segs.map((s) => `<trkseg>${s.map((p) => `<trkpt lat="${p[0]}" lon="${p[1]}">${p[2] != null ? `<ele>${p[2]}</ele>` : ''}</trkpt>`).join('')}</trkseg>`).join('')}</trk></gpx>`; }
export function saveFile(name, data, type) { const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type })), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); }
async function card(h, t) {
  await document.fonts?.ready; const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d'), H = new Date(h.startedAt + 4 * 36e5).getUTCHours(), ph = H < 8 ? 'dawn' : H < 16 ? 'day' : H < 19 ? 'dusk' : 'night'; drawSky(x, 1080, 1350, ph); drawRidge(x, 1080, 1350, { mid: clamp(t?.lat || 25.6, 24, 26), span: .3, ph, base: 1150, top: 480 }); x.fillStyle = '#1C2A33'; x.fillRect(0, 1050, 1080, 300);
  x.direction = S.lang === 'en' ? 'ltr' : 'rtl'; const e = S.lang === 'en' ? 70 : 1010; x.textAlign = S.lang === 'en' ? 'left' : 'right'; x.fillStyle = '#fff'; x.shadowColor = 'rgba(20,20,60,.4)'; x.shadowBlur = 24;
  x.font = '700 64px "Reem Kufi"'; const nm = t ? tn(t) : L('رحلة حرة', 'Free hike'), ws = nm.split(' '); let l = '', y = 150; for (const w of ws) { if (x.measureText(l + w).width > 900) { x.fillText(l, e, y); y += 88; l = ''; } l += w + ' '; } x.fillText(l, e, y); x.font = '400 38px Plex'; x.fillText(`${t ? em(t.emirate) + '، ' : ''}${fDate(h.startedAt, { day: 'numeric', month: 'long', year: 'numeric' })}`, e, y + 66); x.shadowBlur = 0;
  if (h.points.length > 3) { const la = h.points.map((p) => p[0]), ln = h.points.map((p) => p[1]), a0 = Math.min(...la), a1 = Math.max(...la), b0 = Math.min(...ln), b1 = Math.max(...ln), k = Math.min(560 / ((b1 - b0) * .9 || 1e-6), 330 / ((a1 - a0) || 1e-6)); x.beginPath(); h.points.forEach((p, i) => { const X = 540 + (p[1] - (b0 + b1) / 2) * .9 * k, Y = 700 - (p[0] - (a0 + a1) / 2) * k; i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.lineJoin = x.lineCap = 'round'; x.strokeStyle = 'rgba(20,20,43,.5)'; x.lineWidth = 20; x.stroke(); x.strokeStyle = '#FFD9A6'; x.lineWidth = 9; x.stroke(); }
  const f = [[(h.dist / 1000).toFixed(1), L('كم', 'km')], [fDur(h.duration).slice(0, -3), L('المدة', 'hours')], [h.gain ?? '–', L('الصعود (م)', 'm climbed')]]; f.forEach(([a, b], i) => { const X = S.lang === 'en' ? 70 + i * 330 : 1010 - i * 330; x.fillStyle = '#fff'; x.font = '700 74px Plex'; x.fillText(String(a), X, 1170); x.fillStyle = '#B9C6BE'; x.font = '400 34px Plex'; x.fillText(b, X, 1222); });
  x.fillStyle = '#F2C46D'; x.font = '700 44px "Reem Kufi"'; x.fillText(L('قِمّة', 'Qimma'), e, 1305); return new Promise((r) => c.toBlob(r, 'image/jpeg', .92));
}
export function viewDone(id, X) {
  const h = hikes().find((q) => q.id === id); if (!h) return X.nf(); const t = byId(h.trailId); let map; const set = (o) => { const H = hikes(), q = H.find((z) => z.id === id); Object.assign(q, o); Object.assign(h, o); store.set('hikes', H); };
  const al = h.points.map((p) => p[2]).filter((v) => v != null);
  const prof = al.length > 8 ? (() => { const a = Math.min(...al), b = Math.max(...al, a + 30), W = 340, Hh = 90; return `<svg viewBox="0 0 ${W} ${Hh}" style="width:100%" role="img" aria-label="${L('ارتفاع الرحلة', 'Elevation')}"><path d="M0 ${Hh}${al.map((v, i) => `L${(i / (al.length - 1) * W).toFixed(1)} ${(Hh - 6 - (v - a) / (b - a) * (Hh - 14)).toFixed(1)}`).join('')}L${W} ${Hh}Z" fill="var(--gold)" opacity=".85"/></svg><div class="row sb sm mut"><span class="n">${a} ${L('م', 'm')}</span><span class="n">${b} ${L('م', 'm')}</span></div>`; })() : '';
  return {
    nt: 1, html: `<main class="nt">${X.top(L('أتممت الرحلة', 'Hike complete'), '#/me')}
      <div><h2 style="font-size:24px">${t ? esc(tn(t)) : L('رحلة حرة', 'Free hike')}</h2><p class="mut">${fDate(h.startedAt)}</p></div>
      <div class="fact"><div><b class="n">${(h.dist / 1000).toFixed(2)}</b><span>${L('المسافة (كم)', 'km')}</span></div><div><b class="n">${fDur(h.duration).slice(0, -3)}</b><span>${L('المدة', 'h:min')}</span></div><div><b class="n">${h.gain ?? '–'}</b><span>${L('الصعود (م)', 'm climbed')}</span></div></div>
      ${h.points.length > 1 ? '<div class="map" id="mp"></div>' : `<div class="note">${ic('pin')}<p class="sm">${L('لم نلتقط إشارة GPS كافية لرسم المسار.', 'Not enough GPS signal to draw your path.')}</p></div>`}${prof ? `<div>${prof}</div>` : ''}
      <section><h2>${L('سطر جديد في سدوك', 'A new row in your Sadu')}</h2><div class="sadu"><canvas id="sd"></canvas></div><p class="sm mut">${L('النقشة بحسب صعوبة المسار، واللون بحسب الإمارة، والعرض بحسب المسافة.', 'Pattern from difficulty, colour from the emirate, width from distance.')}</p></section>
      <button class="btn sun" id="cd">${ic('share')} ${L('شارك صورة الرحلة', 'Share a hike picture')}</button>
      <section class="box"><h2>${L('هل جمعت مخلفات من الطريق؟', 'Picked up any rubbish?')}</h2><div class="row sb"><span class="mut">${L('عدد الأكياس', 'Bags')}</span><div class="cnt"><button id="b-" aria-label="−">−</button><b id="bg">${h.bags || 0}</b><button id="b+" aria-label="+">+</button></div></div></section>
      ${t ? `<section class="box"><h2>${L('كيف كان المسار؟', 'How was the trail?')}</h2><div class="stars">${[1, 2, 3, 4, 5].map((i) => `<button data-s="${i}" class="${(h.stars || 0) >= i ? 'on' : ''}" aria-label="${i}/5">${ic('star', 28)}</button>`).join('')}</div><a class="btn soft" href="#/report/${t.id}">${ic('flag')} ${L('أبلغ عن حالة المسار', 'Report trail condition')}</a></section>` : ''}
      <div class="g2"><button class="btn soft" id="gx">${ic('down')} GPX</button><button class="btn soft no" id="dl">${L('احذف الرحلة', 'Delete hike')}</button></div></main>`,
    mount() {
      weave($('#sd'), [{ h, t }]); const G = window.L; if ($('#mp') && G?.map) { map = G.map('mp', { zoomControl: false, scrollWheelZoom: false }); X.tiles(map); const l = G.polyline(h.points.map((p) => [p[0], p[1]]), { color: '#C62828', weight: 5 }).addTo(map); map.fitBounds(l.getBounds().pad(.2)); }
      const bag = (d) => { set({ bags: clamp((h.bags || 0) + d, 0, 50) }); $('#bg').textContent = h.bags; buzz(); }; $('#b-').onclick = () => bag(-1); $('#b\\+').onclick = () => bag(1);
      $$('[data-s]').forEach((b) => b.onclick = () => { set({ stars: +b.dataset.s }); $$('[data-s]').forEach((q) => q.classList.toggle('on', +q.dataset.s <= h.stars)); buzz(); });
      $('#gx').onclick = () => saveFile('qimma.gpx', gpx(t ? t.en : 'Qimma', [h.points]), 'application/gpx+xml');
      $('#dl').onclick = () => { if (confirm(L('هل تريد حذف هذه الرحلة نهائيًّا؟', 'Delete this hike for good?'))) { store.set('hikes', hikes().filter((q) => q.id !== id)); location.hash = '#/me'; } };
      let blob; card(h, t).then((b) => { blob = b; }); $('#cd').onclick = async () => { blob ||= await card(h, t); const f = new File([blob], 'qimma.jpg', { type: 'image/jpeg' }); try { if (navigator.canShare?.({ files: [f] })) return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; } saveFile('qimma.jpg', blob); };
    }, unmount() { map?.remove(); },
  };
}

/* ---------- شو هالجبل؟ ---------- */
export function viewPeaks() {
  let stopH, stream, raf, hd = 90, live = false, here = null, list = [], tilt = 0, drag = null, dead = false;
  return {
    nt: 1, html: `<div class="pf"><video id="vd" playsinline muted hidden></video><canvas id="cv"></canvas><div class="tp"><button class="glass" id="cl">${ic('x', 20)} ${L('إغلاق', 'Close')}</button><span class="glass n" id="hb"></span></div><div class="bt st" style="align-items:center"><p id="ms" style="text-shadow:0 1px 8px #000">${L('نحدد موقعك…', 'Finding you…')}</p><button class="btn sun" id="on" hidden>${ic('compass')} ${L('شغّل الكاميرا والبوصلة', 'Turn on camera and compass')}</button></div></div>`,
    mount() {
      const cv = $('#cv'), c = cv.getContext('2d'), FOV = 58; $('#cl').onclick = () => (history.length > 1 ? history.back() : (location.hash = '#/'));
      const draw = () => {
        if (dead) return; const w = innerWidth, h = innerHeight, d = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); if ($('#vd').hidden) { drawSky(c, w, h, 'dusk'); c.fillStyle = '#2E1B1C'; c.fillRect(0, h * .56, w, h); }
        const X = (b) => w / 2 + (((b - hd + 540) % 360) - 180) / FOV * w, hor = h * .52 + tilt; c.textAlign = 'center'; c.direction = S.lang === 'en' ? 'ltr' : 'rtl'; c.fillStyle = 'rgba(255,255,255,.85)';
        for (let b = 0; b < 360; b += 15) { const x = X(b); if (x < -40 || x > w + 40) continue; c.fillRect(x, hor, 1, b % 45 ? 7 : 14); if (b % 45 === 0) { c.font = '600 13px Plex'; c.fillText(compass(b), x, hor + 32); } }
        const eye = here?.alt ?? 50, V = list.map((p) => ({ ...p, x: X(p.b), a: (p.e - eye) / p.d - p.d * 6.75e-8 })).filter((p) => p.x > -20 && p.x < w + 20 && p.a > -.03).sort((a, b) => b.a - a.a); const put = [];
        for (const p of V) { const y = hor - p.a * w / (FOV * Math.PI / 180); c.font = '700 15px Plex'; const tw = Math.max(c.measureText(p.name).width, 70) / 2 + 8; let k = 0; while (k < 5 && put.some((q) => q.k === k && Math.abs(q.x - p.x) < q.tw + tw)) k++; if (k > 4 || put.length > 9) continue; put.push({ k, x: p.x, tw }); const ty = Math.max(120, h * .16) + k * 46; if (y < ty + 26) continue; c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(p.x, y); c.lineTo(p.x, ty + 24); c.stroke(); c.beginPath(); c.moveTo(p.x, y - 6); c.lineTo(p.x + 6, y + 5); c.lineTo(p.x - 6, y + 5); c.fillStyle = '#F2C46D'; c.fill(); c.fillStyle = '#fff'; c.shadowColor = '#000'; c.shadowBlur = 7; c.fillText(p.name, p.x, ty); c.font = '500 12px Plex'; c.fillText(`${fNum(p.e)} ${L('م', 'm')}  ${(p.d / 1000).toFixed(p.d < 1e4 ? 1 : 0)} ${L('كم', 'km')}`, p.x, ty + 17); c.shadowBlur = 0; }
        $('#hb').textContent = `${compass(hd)} ${Math.round(hd)}°`;
      };
      const msg = () => { $('#ms').textContent = !list.length ? L('لا توجد قمم مسجّلة ضمن 40 كم من موقعك.', 'No mapped peaks within 40 km.') : live ? L('وجّه الهاتف نحو الجبل. قد يحجب القمةَ جبلٌ أقرب.', 'Point at a mountain. A peak may be hidden behind a nearer one.') : L('اسحب يمينًا ويسارًا، أو شغّل البوصلة.', 'Drag to look around, or turn on the compass.'); };
      const at = (p) => { here = p; list = nearPeaks(p); if (list.length && !live) hd = [...list].sort((a, b) => b.e / b.d - a.e / a.d)[0].b; msg(); $('#on').hidden = false; draw(); };
      getPos({ timeout: 10000 }).then((p) => !dead && at(p)).catch(() => { if (dead) return; at({ lat: 25.79, lng: 55.96, alt: 5 }); $('#ms').textContent = L('تعذّر تحديد موقعك، وهذا المنظر من مدينة رأس الخيمة.', 'No location, so this is the view from Ras Al Khaimah city.'); });
      $('#on').onclick = async () => { const ok = await askHeading(); if (ok) { stopH = heading((h, e) => { live = true; const df = ((h - hd + 540) % 360) - 180; hd = (hd + df * .25 + 360) % 360; if (e.beta != null) tilt = clamp((e.beta - 90) * -9, -260, 260) * -1; cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }, true); } try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); if (dead) return stream.getTracks().forEach((q) => q.stop()); const v = $('#vd'); v.srcObject = stream; v.hidden = false; await v.play(); } catch { toast(L('الكاميرا غير متاحة، والبوصلة تكفي', 'No camera, the compass is enough')); } $('#on').hidden = true; setTimeout(() => { if (!dead) { msg(); draw(); } }, 700); };
      cv.onpointerdown = (e) => { drag = { x: e.clientX, h: hd }; }; cv.onpointermove = (e) => { if (drag && !live) { hd = (drag.h - (e.clientX - drag.x) / innerWidth * FOV + 360) % 360; draw(); } }; cv.onpointerup = cv.onpointercancel = () => { drag = null; }; draw();
    }, unmount() { dead = true; stopH?.(); stream?.getTracks().forEach((q) => q.stop()); cancelAnimationFrame(raf); },
  };
}
