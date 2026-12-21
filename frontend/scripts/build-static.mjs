import {cpSync, existsSync, rmSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';

const output = resolve('build');
if (!existsSync('public/static/js/tour.js') || !existsSync('public/index.html')) {
  throw new Error('Execute o build dentro de frontend/ com os arquivos da V5.');
}
rmSync(output, {recursive: true, force: true});
cpSync('public', output, {recursive: true});
const entrypoints = ['site.css','static/js/profile.js','static/js/network.js',
  'static/js/main.noc-v5.js','static/js/land.js','static/js/tour.js'];
const files = Object.fromEntries(['index.html', ...entrypoints].map(p => [p, './'+p]));
writeFileSync('build/asset-manifest.json', JSON.stringify({files, entrypoints}, null, 2)+'\n');
