// الرسم الإماراتي: السما والحصن والغافة والصقر، والجبال اللي تبين قبل الصور
import { L, S, $$ } from './core.js';
export function mountainArt(seed = 0, h = 240) {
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
export const hashStr = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
export function skyArt(phase) {
  const P2 = {
    dawn: { top: '#5E6FA3', mid: '#E9A07F', bot: '#F6D2A2', m: ['#B88C7E', '#7E5E5A', '#4A3A3C'], sun: '#FFD9A0', sy: 150 },
    day: { top: '#4C9CC9', mid: '#9ED0E6', bot: '#F3E3C2', m: ['#C9A574', '#9A7347', '#5E4426'], sun: '#FFF1C2', sy: 70 },
    dusk: { top: '#2E3366', mid: '#C65F4E', bot: '#F2B35E', m: ['#8C4B3E', '#5C2F2C', '#2E1B1C'], sun: '#FFC66B', sy: 160 },
    night: { top: '#0B1626', mid: '#1C2E48', bot: '#33476A', m: ['#2A3550', '#1B2438', '#0F1524'], sun: '#F6EBD3', sy: 64 },
  }[phase];
  const stars = phase === 'night' ? Array.from({ length: 26 }, (_, i) => `<circle class="twinkle" style="animation-delay:${(i % 7) * 0.4}s" cx="${(i * 53) % 390}" cy="${(i * 37) % 150 + 8}" r="${i % 3 ? 1 : 1.6}" fill="#fff"/>`).join('') : '';
  const celestial = phase === 'night'
    ? `<path transform="translate(${S.lang === 'en' ? 0 : -165} 0)" d="M318 ${P2.sy - 16} a20 20 0 1 0 14 34 a16 16 0 1 1 -14 -34z" fill="${P2.sun}"/>`
    : `<circle cx="${phase === 'day' ? (S.lang === 'en' ? 300 : 158) : 96}" cy="${P2.sy}" r="${phase === 'day' ? 24 : 30}" fill="${P2.sun}" opacity=".95"/>`;
  const fg = P2.m[2];
  return `<svg class="layer" viewBox="0 0 390 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P2.top}"/><stop offset=".6" stop-color="${P2.mid}"/><stop offset="1" stop-color="${P2.bot}"/></linearGradient></defs>
    <rect width="390" height="300" fill="url(#sk)"/>${stars}${celestial}
    <path d="M0 300 L0 190 L50 150 L95 175 L150 110 L205 160 L250 128 L310 172 L355 140 L390 160 L390 300Z" fill="${P2.m[0]}" opacity=".9"/>
    <path d="M0 300 L0 220 L70 186 L120 210 L185 172 L240 206 L300 182 L390 214 L390 300Z" fill="${P2.m[1]}"/>
    <path d="M0 300 L0 250 L90 236 L170 248 L260 232 L390 246 L390 300Z" fill="${fg}"/>
    <g fill="${fg}"><path d="M300 240 q2 -16 0 -26 h5 q-2 10 0 26z"/><ellipse cx="303" cy="210" rx="28" ry="11"/><ellipse cx="289" cy="204" rx="15" ry="8"/><ellipse cx="318" cy="205" rx="16" ry="8"/></g>
    <g fill="${fg}"><path d="M52 246 v-44 l3 -3 h26 l3 3 v44z"/><rect x="53" y="193" width="5" height="7"/><rect x="62" y="193" width="5" height="7"/><rect x="71" y="193" width="5" height="7"/><rect x="80" y="193" width="5" height="7"/></g>
    <rect x="64" y="226" width="8" height="14" rx="4" fill="${phase === 'night' ? '#F2C46D' : P2.m[1]}"/>
  </svg>`;
}
export const falconSvg = (c = '#1E1A14') => `<svg class="falcon" viewBox="0 0 46 20" aria-hidden="true"><path d="M2 12 C10 6 16 6 22 10 C26 5 34 3 44 7 C36 9 30 13 26 16 C22 14 14 14 2 12Z" fill="${c}"/></svg>`;

export const COLS = { go: '#1E6B3F', care: '#B7791F', no: '#B91C1C' };
export function gauge(score, c, size = 96) { const l = Math.PI * 38; return `<svg width="${size}" height="${size * .62}" viewBox="0 0 92 57" aria-hidden="true"><path d="M8 50 A38 38 0 0 1 84 50" fill="none" stroke="var(--line)" stroke-width="9" stroke-linecap="round"/>${score > 0 ? `<path class="garc" d="M8 50 A38 38 0 0 1 84 50" fill="none" stroke="var(--${c})" stroke-width="9" stroke-linecap="round" stroke-dasharray="${l}" stroke-dashoffset="${l}" data-off="${l * (1 - score / 100)}"/>` : ''}</svg>`; }
export const runGauges = () => requestAnimationFrame(() => setTimeout(() => $$('.garc').forEach((a) => { a.style.strokeDashoffset = a.dataset.off; }), 50));
export function ring(p, size = 64, color = '#B8862B') {
  const r = 26, c = 2 * Math.PI * r;
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${r}" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="7"/><circle cx="32" cy="32" r="${r}" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.min(1, p))}" transform="rotate(-90 32 32)"/></svg>`;
}

/* image compression for community photos (kept on the phone) */
export const logo = (s = 40) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true"><path d="M4 40 18 16l8 12 6-8 12 20z" fill="#fff"/><path d="M18 16l4 7h-7z" fill="#7FC29B"/><circle cx="36" cy="11" r="4" fill="#F2C46D"/></svg>`;
export const sadu = (c = '') => `<div class="sadub ${c}" aria-hidden="true"></div>`;
