/**
 * Publishes the builds to the repository root, where GitHub Pages serves them:
 *   index.html + assets/       the code-split production card, https://gulshan-kumar-ai.github.io/pamoora-wedding-kunri/
 *   Wedding Invitation.html    the standalone single-file card, to open with a double-click
 *   art/village/chowk3d.js     the village page's 3D Om Chowk (vite build --mode chowk3d)
 *   + the files the cards load beside them (fonts, music, icons, pictures, preview images)
 *
 *   npm run release      then commit and push to publish
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const from = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const to = (p) => fileURLToPath(new URL(`../../${p}`, import.meta.url));

// 1. Code-split production site -> repo root index.html + assets/
const prodHtml = from('dist/index.html');
const prodKb = Math.round(statSync(prodHtml).size / 1024);
copyFileSync(prodHtml, to('index.html'));

const distAssets = from('dist/assets');
const rootAssets = to('assets');
if (existsSync(rootAssets)) rmSync(rootAssets, { recursive: true, force: true });
mkdirSync(rootAssets, { recursive: true });
for (const file of readdirSync(distAssets)) {
  copyFileSync(`${distAssets}/${file}`, `${rootAssets}/${file}`);
}

// 2. Standalone single-file HTML -> Wedding Invitation.html
const standalone = from('dist-standalone/index.html');
const standaloneKb = Math.round(statSync(standalone).size / 1024);
copyFileSync(standalone, to('Wedding Invitation.html'));

const art = (dir) =>
  existsSync(from(`public/${dir}`))
    ? readdirSync(from(`public/${dir}`))
        .filter((f) => !f.endsWith('.txt'))
        .map((f) => `${dir}/${f}`)
    : [];
const assets = [
  ...art('art/hero'),
  ...art('art/events'),
  ...art('art/logo'),
  ...art('art/village'),
  ...art('fonts'),
  ...art('photos'),
  'audio/ambient.mp3',
  'manifest.webmanifest',
  'favicon.svg',
  'apple-touch-icon.png',
  'icon-192.png',
  'icon-512.png',
  'og-image.jpg',
  'pamoora-wedding-preview.jpg',
  'share-card.jpg',
];
const copied = [];
for (const file of assets) {
  if (!existsSync(from(`public/${file}`))) continue;
  const dest = file;
  mkdirSync(dirname(to(dest)), { recursive: true });
  copyFileSync(from(`public/${file}`), to(dest));
  copied.push(dest);
}

const distSw = from('dist/sw.js');
if (existsSync(distSw)) {
  copyFileSync(distSw, to('sw.js'));
  copied.push('sw.js');
} else if (existsSync(from('public/sw.js'))) {
  copyFileSync(from('public/sw.js'), to('sw.js'));
  copied.push('sw.js');
}

const chowk = from('dist-chowk3d/chowk3d.js');
const chowkKb = Math.round(statSync(chowk).size / 1024);
mkdirSync(to('art/village'), { recursive: true });
copyFileSync(chowk, to('art/village/chowk3d.js'));
copied.push(`art/village/chowk3d.js (${chowkKb} KB)`);

console.log(`\n✓ Code-split card (${prodKb} KB HTML + assets/) copied to index.html in the repository root,`);
console.log(`  standalone card (${standaloneKb} KB) to "Wedding Invitation.html",`);
console.log(`  with ${copied.length} supporting files.`);
console.log('  Commit and push to publish them on GitHub Pages.\n');
