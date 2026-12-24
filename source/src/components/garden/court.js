/** Pictures of the inner court, cut from the same master as the temple courtyard (see heroCamera.js). */
export const PEACOCK_URN = 'art/hero/peacock-urn.webp';
export const PILLAR = 'art/hero/pillar.webp';

/** The court itself, in art units: its middle for phones held upright, all of it for wider screens. */
export const COURT = { src: 'art/hero/court-core.webp', x: 549, y: 160, width: 640, height: 988 };
export const COURT_WIDE = { src: 'art/hero/court-wide.webp', x: -231, y: 160, width: 2200, height: 988 };

export const courtArtwork = (wide) => [wide ? COURT_WIDE.src : COURT.src, PEACOCK_URN, ...(wide ? [PILLAR] : [])];
