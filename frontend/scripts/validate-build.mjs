import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const root = path.resolve('build');
const read = name => fs.readFileSync(path.join(root,name),'utf8');
const {entrypoints} = JSON.parse(read('asset-manifest.json'));
const expected = ['index.html','projetos.html','bastidores.html','curriculo.html','favicon.svg',
  ...['index.html','app.js','data.js','style.css','vendor/maplibre-gl.js','vendor/maplibre-gl.css'].map(file=>'demos/mapa-cftv/'+file),
  'img/network.webp','img/lamina-rubra.webp','img/cftv/mapa-escuro.webp','img/cftv/capa.webp',
  'img/kubuntu.webp','img/selos.webp','img/vanguardeira.webp','img/sentinela.webp','img/luis-florencio.webp',
  ...['migracao-kubuntu','sistema-de-selos','sala-vanguardeira','sentinela-ai','mapa-cftv'].map(id=>'casos/'+id+'.html'),
  ...['lab-debian','lab-implantado','lote-b13','placa-arm','hardware-aberto','componentes-arm','tvbox-preparacao','desktop-linux','scripts-tvbox','ffmpeg-stream'].map(id=>'img/registro/'+id+'.webp'),
  ...entrypoints];
for (const p of expected) assert.ok(fs.statSync(path.join(root,p)).size, 'Arquivo vazio: '+p);
const html = read('index.html').replace(/\?v=[0-9.]+(?=")/g,'');
for (const file of entrypoints) {
  assert.ok(html.includes('"'+file+'"'), 'Referência ausente: '+file);
  if (file.endsWith('.js')) execFileSync(process.execPath,['--check',path.join(root,file)]);
}
for (const id of ['sphere','tour','playTour','steps','photo','topology','resume','console']) {
  assert.ok(html.includes('id="'+id+'"'), 'Elemento ausente: '+id);
}
for (const p of ['index.html','curriculo.html']) {
  assert.doesNotMatch(read(p), /noindex|homologaç[aã]o|%PUBLIC_URL%|chatgpt\.site/i);
  assert.match(read(p), /rel="canonical"/);
}
const css = read('site.css');
assert.match(css,/prefers-reduced-motion/);
for (const [,file] of css.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) {
  assert.ok(fs.existsSync(path.join(root,file)), 'Recurso CSS ausente: '+file);
}
console.log('PASS: build V5, imagens, scripts, páginas públicas e fontes.');
