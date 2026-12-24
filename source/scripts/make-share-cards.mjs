/**
 * Draws the Radha-Krishna card's link-preview picture (1200 × 630), the card WhatsApp, Facebook, Telegram and others
 * show under a pasted link, so a guest sees at a glance what the link is:
 *   public/rk-invite/rk-share-card.jpg    the Radha-Krishna card (…/pamoora-wedding-kunri/invitation/)
 * The main card's picture, public/pamoora-wedding-preview.jpg, is the family's own and is not drawn here.
 * The names, dates and towns come from src/config/wedding.js, so run it again after changing them:
 *
 *   npm run share-cards      (then npm run release, commit and push)
 *
 * Uses your installed Chrome or Edge via playwright-core, and Google Fonts (needs the internet).
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { wedding } from '../src/config/wedding.js';
import { weddingDays } from '../src/config/weddingDays.js';

const pub = (p) => fileURLToPath(new URL(`../public/${p}`, import.meta.url));
const dataUrl = (p, type) => `data:${type};base64,${readFileSync(pub(p)).toString('base64')}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

const days = weddingDays(wedding); // [{ couple: 'Grouve & Payal', day: '19 January 2027', town: 'Mithi' }, …]
const first = wedding.events.map((e) => e.date ?? e.start).filter(Boolean).sort()[0];
const last = wedding.events.map((e) => e.date ?? e.start).filter(Boolean).sort().at(-1);
const dayOf = (iso) => Number(iso.slice(8, 10));
const monthYear = new Date(`${last.slice(0, 10)}T12:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
// "17 – 31 January 2027"
const span = `${dayOf(first)} – ${dayOf(last)} ${monthYear}`;
const town = wedding.location.split(',').slice(0, 2).join(',').trim(); // "Kunri, Sindh"

const FONTS =
  'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@500;600;700&family=Cinzel:wght@500;600;700&family=Great+Vibes&family=Noto+Serif+Devanagari:wght@600&display=block';

/** "Grouve & Payal" with a script ampersand */
const couple = (c) => esc(c).replace(' &amp; ', ' <span class="amp">&amp;</span> ');

const base = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1200px; height: 630px; overflow: hidden; }
  body { position: relative; font-family: 'Plus Jakarta Sans', sans-serif; -webkit-font-smoothing: antialiased; }
  .amp { font-family: 'Great Vibes', cursive; font-weight: 400; color: #E9C46A; padding: 0 .06em; }
  .gilt { background: linear-gradient(180deg, #FCEBB6 0%, #E5BE62 45%, #B8893A 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
  .cta { display: inline-flex; align-items: center; gap: 12px; border-radius: 999px; font-weight: 700; letter-spacing: .02em; }
  .cta svg { width: 22px; height: 22px; }
`;

const tapIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;

/* ── The Radha-Krishna card: the painting, and the invitation beside it on a twilight panel ── */
function rkCard() {
  const art = dataUrl('rk-invite/rk-share.jpg', 'image/jpeg');
  const rows = days
    .map((d) => `<p class="names">${couple(d.couple)}</p><p class="when">${esc(d.day)} · ${esc(d.town)}</p>`)
    .join('');
  return `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${FONTS}"><style>${base}
    body { background: #1C1430; color: #F6EBD9; }
    .art { position: absolute; left: 0; top: 0; width: 820px; height: 630px; background: url(${art}) -40px 0 / 1200px 630px no-repeat; }
    .fade { position: absolute; left: 600px; top: 0; width: 260px; height: 630px; background: linear-gradient(90deg, rgba(28,20,48,0), #1C1430 85%); }
    .panel { position: absolute; left: 800px; top: 0; right: 0; height: 630px; background: radial-gradient(120% 80% at 70% 40%, #34224F, #1C1430 70%); }
    .frame { position: absolute; left: 770px; top: 26px; right: 26px; bottom: 26px; border: 1.5px solid rgba(233,200,119,.6); border-radius: 14px; }
    .text { position: absolute; left: 790px; right: 40px; top: 0; bottom: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
    .om { font-family: 'Cinzel', serif; font-size: 14px; letter-spacing: .24em; color: #E9C877; }
    .title { margin-top: 10px; font-family: 'Cinzel', serif; font-weight: 700; font-size: 31px; letter-spacing: .12em; line-height: 1.15; }
    .rule { margin: 14px auto 12px; display: flex; align-items: center; gap: 9px; }
    .rule i { display: block; height: 1.5px; width: 56px; background: linear-gradient(270deg, #E9C877, transparent); }
    .rule i:last-child { background: linear-gradient(90deg, #E9C877, transparent); }
    .rule s { display: block; width: 8px; height: 8px; transform: rotate(45deg); background: #E9C877; }
    .names { margin-top: 6px; font-family: 'Cormorant Garamond', serif; font-weight: 700; font-size: 46px; line-height: 1.05; color: #FFF6E6; white-space: nowrap; }
    .when { margin-top: 2px; font-size: 18px; font-weight: 600; color: #F0CF86; }
    .where { margin-top: 16px; font-size: 17px; font-weight: 500; color: rgba(246,235,217,.82); }
    .cta { margin-top: 18px; padding: 11px 22px; font-size: 18px; background: linear-gradient(180deg, #FFF1D2, #EBC77A); color: #2A1838; box-shadow: 0 8px 20px rgba(0,0,0,.45); }
    .cta svg { width: 19px; height: 19px; }
  </style></head><body>
    <div class="art"></div><div class="panel"></div><div class="fade"></div><div class="frame"></div>
    <div class="text">
      <p class="om">${esc(wedding.invocation)}</p>
      <h1 class="title gilt">Wedding<br>Invitation</h1>
      <div class="rule"><i></i><s></s><i></i></div>
      ${rows}
      <p class="where">Celebrations ${esc(span)}<br>${esc(town)}</p>
      <span class="cta">Tap to open ${tapIcon}</span>
    </div>
  </body></html>`;
}

async function launch() {
  for (const channel of ['chrome', 'msedge']) {
    try {
      return await chromium.launch({ channel, headless: true });
    } catch {
      /* try the next browser */
    }
  }
  throw new Error('Could not find Chrome or Edge. Install one of them and try again.');
}

const browser = await launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const [html, out] of [
    [rkCard(), 'rk-invite/rk-share-card.jpg'],
  ]) {
    await page.setContent(html, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    // Shrink any name line that would run past its column
    await page.evaluate(() => {
      for (const el of document.querySelectorAll('.names')) {
        const max = el.parentElement.clientWidth;
        let size = parseFloat(getComputedStyle(el).fontSize);
        while (el.scrollWidth > max && size > 24) el.style.fontSize = `${(size -= 1)}px`;
      }
    });
    await page.screenshot({ path: pub(out), type: 'jpeg', quality: 88 });
    console.log(`✓ Wrote public/${out}`);
  }
} finally {
  await browser.close();
}
