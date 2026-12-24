// ينسخ الموقع كما هو إلى www ويضيف إليه جسر iOS
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';
const root = new URL('../../', import.meta.url).pathname, out = new URL('../www/', import.meta.url).pathname, test = process.argv.includes('--test');
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
for (const d of ['css', 'fonts', 'js', 'vendor']) cpSync(root + d, out + d, { recursive: true });
mkdirSync(out + 'icons'); for (const f of ['icon.svg', 'favicon-32.png', 'icon-180.png']) cpSync(`${root}icons/${f}`, `${out}icons/${f}`);
const here = new URL('../', import.meta.url).pathname;
await build({ entryPoints: [here + 'src/native.js'], outfile: out + 'native.js', bundle: true, format: 'iife', target: 'safari16', minify: !test });
if (test) cpSync(here + 'test/autopilot.js', out + 'autopilot.js');
let h = readFileSync(root + 'index.html', 'utf8').replace(/<link rel="(manifest|apple-touch-icon|apple-touch-startup-image)"[^>]*>\n?/g, '');
const tag = '<script src="vendor/leaflet/leaflet.js" defer></script>'; if (!h.includes(tag)) throw new Error('index.html changed');
h = h.replace(tag, `<script src="native.js"></script>\n${tag}`); if (test) h = h.replace('</body>', '<script type="module" src="autopilot.js"></script>\n</body>');
writeFileSync(out + 'index.html', h); console.log('www ready', test ? '(test)' : '');
