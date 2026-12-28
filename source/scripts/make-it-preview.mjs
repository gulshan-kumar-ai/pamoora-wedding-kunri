/**
 * Draws the Italian card's link-preview picture, it/anteprima-nozze.jpg (1200 × 630): the main card's
 * picture with its English lettering replaced. Photo, garland and frame are left as they are.
 *
 *   node scripts/make-it-preview.mjs      (needs Chrome or Edge, and the internet for Google Fonts)
 */
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const at = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const photo = `data:image/jpeg;base64,${readFileSync(at('public/pamoora-wedding-preview.jpg')).toString('base64')}`;
const html = `<!doctype html><html lang="it"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Source+Serif+4:opsz,wght@8..60,800&family=Figtree:wght@700;800&display=block">
<style>
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; background: url(${photo}); overflow: hidden; }
  .panel { position: absolute; left: 24px; top: 107px; width: 706px; height: 492px; background: #2F0410; }
  p { position: absolute; left: 31px; white-space: nowrap; line-height: 1; color: #FFF6E0; }
  .serif { font-family: 'Source Serif 4', serif; font-weight: 800; letter-spacing: -.01em; }
  .sans { font-family: 'Figtree', sans-serif; font-weight: 700; }
  .gold { color: #F5CB45; }
</style></head><body><div style="position:absolute;left:112px;top:58px;width:600px;height:50px;background:#2F0410"></div>
<p class="sans gold" style="left:120px;top:68px;font-size:31px;letter-spacing:.05em">OMAGGIO AL DIO GANESHA</p>
<div class="panel">
  <p class="serif" style="top:9px;font-size:76px">Invito di nozze</p>
  <p class="sans gold" style="top:93px;font-size:33px;letter-spacing:.06em">FRATELLI GEMELLI</p>
  <p class="serif" style="top:131px;font-size:45px">Dott. Gaurav e Ing. Gulshan</p>
  <i style="position:absolute;left:31px;top:194px;width:655px;height:3px;background:#D9A93A"></i>
  <p class="serif gold" style="top:212px;font-size:66px">Festa prenuziale</p>
  <p class="sans" style="top:289px;font-size:39px">Lun 18 gen 2027 · ore 12:00</p>
  <p class="sans" style="top:337px;font-size:39px">Kunri, Sindh (Pakistan)</p>
  <p class="sans" style="left:23px;top:400px;height:76px;padding:20px 38px;border-radius:38px;background:#FFF6E0;color:#3A0712;font-size:36px">Tocca per aprire l’invito →</p>
</div></body></html>`;

let browser;
for (const channel of ['chrome', 'msedge']) {
  browser = await chromium.launch({ channel, headless: true }).catch(() => null);
  if (browser) break;
}
if (!browser) throw new Error('Could not find Chrome or Edge.');
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(html, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  mkdirSync(at('it'), { recursive: true });
  await page.screenshot({ path: at('it/anteprima-nozze.jpg'), type: 'jpeg', quality: 88 });
} finally {
  await browser.close();
}
console.log('✓ Wrote it/anteprima-nozze.jpg');
