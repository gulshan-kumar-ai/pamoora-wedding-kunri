/**
 * The card's photos, fetched ahead of time so each one is already there when the guest scrolls to it.
 *
 * The twins' portrait is named here (and used by CouplesSection); the event photos come from
 * config/wedding.js. Each photo is offered as WebP (much smaller) with a PNG or JPEG as the fallback.
 */
export const TWINS_PORTRAIT = { webp: 'photos/twins-grooms.webp', fallback: 'photos/twins-grooms.jpg' };

// A 1×1 WebP: whether this browser shows WebP, so it fetches the same file the page will ask for
const WEBP_TEST = 'data:image/webp;base64,UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==';
let webpCheck = null;
const supportsWebp = () =>
  (webpCheck ??= new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.width === 1);
    img.onerror = () => resolve(false);
    img.src = WEBP_TEST;
  }));

const kept = []; // the fetched photos stay in memory for the page to use
const seen = new Set();

function loadOne(src) {
  if (!src || seen.has(src)) return Promise.resolve();
  seen.add(src);
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      img.decode?.().catch(() => {}).finally(resolve);
    };
    img.onerror = resolve;
    img.src = src;
    kept.push(img);
  });
}

/**
 * Downloads photos in bounded parallel batches so HTTP/2 fetches concurrently without blocking
 * the main thread with serial round trips.
 */
export async function preloadPhotos(images, concurrency = 4) {
  const webp = await supportsWebp();
  const queue = images
    .map((image) => (webp && image?.webp) || image?.fallback)
    .filter((src) => src && !seen.has(src));
  if (!queue.length) return;

  let cursor = 0;
  const workers = Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
    while (cursor < queue.length) {
      const idx = cursor;
      cursor += 1;
      await loadOne(queue[idx]);
    }
  });
  await Promise.all(workers);
}
