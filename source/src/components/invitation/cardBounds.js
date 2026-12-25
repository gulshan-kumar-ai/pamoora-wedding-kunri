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
  // Below 1180px the centred card (up to 680px wide) sits horizontally near the TopBar pills
  const topClear = narrow ? 58 : w < 1180 ? 66 : 16;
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
export const CARD_STICKY_VH = 2.15;
export const CARD_UNROLL_START = 0.70;
export const CARD_UNROLL_END = 1.24;
export const CARD_REST_AT = 1.32;
