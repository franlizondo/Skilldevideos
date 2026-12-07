// Fotos sueltas (adaptado de la skill): node scripts/fotos.mjs <prefijo> <f,f,...> [escala]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const [prefix, frames, scale = '0.4'] = process.argv.slice(2);
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public')});
const composition = await selectComposition({serveUrl, id: 'FERNANDO', browserExecutable});
const onBrowserLog = (l) => { if (l.type === 'error') console.log('[error]', l.text.slice(0, 300)); };
for (const f of frames.split(',').map(Number)) {
  await renderStill({composition, serveUrl, frame: f, output: `${prefix}${String(f).padStart(4, '0')}.jpg`, imageFormat: 'jpeg', jpegQuality: 85, scale: Number(scale), browserExecutable, onBrowserLog});
}
console.log('listo', frames.split(',').length);
