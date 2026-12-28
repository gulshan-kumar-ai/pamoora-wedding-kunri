/**
 * Publishes the Pre-Wedding Party card to party/ in the repository root
 * (https://gulshan-kumar-ai.github.io/pamoora-wedding-kunri/party/). It shares the main card's art, photos,
 * fonts and music, so if those changed run `npm run release` as well.
 *
 *   npm run release:party      then commit and push to publish
 */
import { copyFileSync, cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const from = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const to = (p) => fileURLToPath(new URL(`../../party/${p}`, import.meta.url));

// These guests are invited to the party only: stop if another celebration has found its way in
const OTHERS = /2027-01-(?!18|14)\d\d|\b(?:17|19|30|31)(?:–\d\d)? (?:Jan|جنور)|Mithi|Karachi(?!["'`])|مٹھی|مٺي|کراچی|ڪراچي|Lagan|Haldi|Mehndi|Mehfil|Binyak|Rasam|Baraat/;
for (const file of ['index.html', ...readdirSync(from('dist-party/assets')).filter((f) => f.endsWith('.js')).map((f) => `assets/${f}`)]) {
  const found = readFileSync(from(`dist-party/${file}`), 'utf8').match(OTHERS);
  if (found) throw new Error(`party card: "${found[0]}" is still in ${file}; nothing was published`);
}

rmSync(to('assets'), { recursive: true, force: true });
mkdirSync(to(''), { recursive: true });
cpSync(from('dist-party/assets'), to('assets'), { recursive: true });
copyFileSync(from('dist-party/index.html'), to('index.html'));
copyFileSync(from('public/pamoora-wedding-preview.jpg'), to('pamoora-wedding-preview.jpg'));

const icon = (src, sizes, purpose = 'any') => ({ src: `../${src}`, sizes, type: 'image/png', purpose });
writeFileSync(
  to('manifest.webmanifest'),
  `${JSON.stringify(
    {
      id: '/pamoora-wedding-kunri/party/',
      name: 'Pre-Wedding Party Invitation',
      short_name: 'Pamoora Party',
      description: 'Pre-Wedding Party of Dr. Gaurav and Engr. Gulshan, 18 January 2027',
      start_url: './',
      scope: './',
      display: 'standalone',
      orientation: 'portrait',
      background_color: '#FDF8F0',
      theme_color: '#E67E22',
      icons: [icon('apple-touch-icon.png', '180x180'), icon('icon-192.png', '192x192'), icon('icon-512.png', '512x512', 'any maskable')],
    },
    null,
    2,
  )}\n`,
);
console.log('✓ Pre-Wedding Party card copied to party/. Commit and push to publish it.');
