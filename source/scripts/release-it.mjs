/**
 * Publishes the Italian card to it/ in the repository root (https://gulshan-kumar-ai.github.io/pamoora-wedding-kunri/it/).
 * It shares the main card's art, photos, fonts and music, so if those changed run `npm run release` as well.
 *
 *   npm run release:it      then commit and push to publish
 */
import { copyFileSync, cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const from = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const to = (p) => fileURLToPath(new URL(`../../it/${p}`, import.meta.url));

rmSync(to('assets'), { recursive: true, force: true });
mkdirSync(to(''), { recursive: true });
cpSync(from('dist-it/assets'), to('assets'), { recursive: true });
copyFileSync(from('dist-it/index.html'), to('index.html'));
copyFileSync(from('it/anteprima-invito.jpg'), to('anteprima-invito.jpg'));

const icon = (src, sizes, purpose = 'any') => ({ src: `../${src}`, sizes, type: 'image/png', purpose });
writeFileSync(
  to('manifest.webmanifest'),
  `${JSON.stringify(
    {
      id: '/pamoora-wedding-kunri/it/',
      name: 'Una doppia unione regale',
      short_name: 'Matrimonio Pamoora',
      description: 'Invito di nozze di Grouve e Payal, Gulshan e Prena',
      lang: 'it',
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
console.log('✓ Italian card copied to it/. Commit and push to publish it.');
