/**
 * Shared vertical placement and sizing budget for the Royal Invitation scroll card
 * across every screen size (phones, landscape phones, tablets, laptops, 4K desktops).
 */
export function getCardViewportBounds(w, h) {
  const short = h <= 500 && w > h;
  if (short) {
    const topClear = w < 640 ? 52 : 62;
    const bottomClear = h <= 360 ? 68 : 76;
    return {
      short: true,
      topClear,
      bottomClear,
      avail: Math.max(180, h - topClear - bottomClear),
      minFit: 0.42,
    };
  }

  const narrow = w < 640;
  // Keep comfortable top clearance below the compact top-right control pill on smaller screens
  const topClear = narrow ? 52 : w < 1180 ? 58 : 16;
  // Leave room for QuickNav dock (~78px) plus bottom golden roller sphere protrusion (~20px)
  const bottomClear = 98;

  return {
    short: false,
    topClear,
    bottomClear,
    avail: Math.max(280, h - topClear - bottomClear),
    minFit: narrow ? 0.5 : 0.58,
  };
}

/**
 * Total sticky track length (in multiples of viewport height H) before the invitation scroll
 * releases upward into the next section, leaving room for a luxurious top-to-down unroll after
 * stepping through the temple doorway plus a generous calm review pause for every guest.
 */
export const CARD_STICKY_VH = 1.75;
export const CARD_UNROLL_START = 0.70;
export const CARD_UNROLL_END = 1.20;
export const CARD_REST_AT = 1.26;
