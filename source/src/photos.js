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

/**
 * Downloads the photos one after another, in the order the guest meets them, and gets each ready to
 * show. Pictures not on the screen come after the page's fonts, so the page itself is not held up.
 */
export async function preloadPhotos(images) {
  const webp = await supportsWebp();
  for (const image of images) {
    const src = (webp && image?.webp) || image?.fallback;
    if (!src) continue;
    const img = new Image();
    img.decoding = 'async';
    const done = new Promise((resolve) => {
      img.onload = resolve;
      img.onerror = resolve;
    });
    img.src = src;
    kept.push(img);
    await done;
    await img.decode?.().catch(() => {});
  }
}
