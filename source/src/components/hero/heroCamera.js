/**
 * The camera of the temple approach.
 *
 * The courtyard is one picture, measured in "art units" (public/art/hero/*.webp, all cut from the
 * same master, so they meet without a seam). The camera only ever changes how near the doorway is
 * and how high it stands on the screen. Crown, doorway, stairs and carpet are therefore locked
 * together, and scrolling back retraces the same path exactly.
 *
 * The walk, by scroll progress p:
 *   0–.35    the arch and the names lift away, the temple rises to the centre
 *   .35–.65  along the red carpet
 *   .65–.80  up to the doorway; its shrine fills with light
 *   .755–1   through the doorway, which is a real opening in the picture, into the inner court
 */
export const AXIS = 869; // centre line: crown, doorway, stairs, carpet
export const WORLD_HEIGHT = 1150;
const CROWN = 10;
const DOOR = 420;
const STAIRS_FOOT = 605;
const SILL = 513;

/** Scroll distance of the whole walk, in screen heights (the scene itself is one screen more). */
export const TRAVEL = 0.75;

/** The pieces of the picture, side by side (each overlaps its neighbour by 10 units of the same paint). */
export const CORE = { src: 'art/hero/courtyard-core.webp', mobileSrc: 'art/hero/courtyard-core-md.webp', x: 199, y: 0, width: 1340, height: WORLD_HEIGHT };
export const WINGS = [
  { src: 'art/hero/courtyard-wing-left.webp', x: -1131, y: 0, width: 1340, height: WORLD_HEIGHT },
  { src: 'art/hero/courtyard-wing-right.webp', x: 1529, y: 0, width: 1340, height: WORLD_HEIGHT },
];
/** The floor and carpet carried on below the picture, for a phone whose address bar slides away. */
export const FOOT = { src: 'art/hero/courtyard-foot.webp', x: -131, y: 1140, width: 2000, height: 280 };
const FOOT_END = 1418;
/** The same paint at twice the detail, for the close view: the porch, and what stands inside it. */
export const FRONT = { src: 'art/hero/temple-front.webp', mobileSrc: 'art/hero/temple-front-md.webp', x: 690, y: 100, width: 358, height: 490 };
/** The doorway and its pillars once more, for the last steps, when they fill the screen. */
export const DOORWAY = { src: 'art/hero/temple-door.webp', mobileSrc: 'art/hero/temple-door-md.webp', x: 720, y: 262, width: 298, height: 298 };
export const ARCHES = { src: 'art/hero/doorway-arches.webp', mobileSrc: 'art/hero/doorway-arches-md.webp', x: 783, y: 272, width: 172, height: 244 };
export const SHRINE = { src: 'art/hero/doorway-shrine.webp', x: 818, y: 346, width: 102, height: 152 };

export const pickSrc = (piece, small) => (small && piece.mobileSrc ? piece.mobileSrc : piece.src);
const WORLD_WIDTH = 4000;

/** Flames of the diyas along the carpet: [centre x, tip y, foot y] in art units. */
export const FLAMES = [
  [702.6, 592, 621], [659.6, 624, 659], [601, 666.5, 710.5], [516.6, 742, 797.6],
  [1039, 593, 621], [1084.5, 624.5, 659.5], [1142.4, 668, 710.5], [1223, 742, 797.6],
];

const PHONE_ASPECT = 0.68;
/** Screens wide enough to see past the core picture (portrait phones never do). */
export const WINGS_QUERY = '(min-aspect-ratio: 68/100)';

/* Moments of the walk */
export const LIGHT = [0.655, 0.745]; // the shrine fills with golden light
export const PASS = 0.755; // from here the doorway stands open on the inner court
const THROUGH = 0.965; // the last of the porch has passed the edges of the screen
export const UNROLL = [0.85, 0.985]; // the invitation unrolls

export const clamp01 = (v) => Math.max(0, Math.min(1, v));
/** 0 → 1 as p goes from a to b, easing in and out. */
export const ramp = (p, a, b) => {
  const t = clamp01((p - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Piecewise-linear reading of `ys` at `x`. */
function read(x, xs, ys) {
  if (x <= xs[0]) return ys[0];
  for (let i = 1; i < xs.length; i += 1) {
    if (x <= xs[i]) return ys[i - 1] + ((ys[i] - ys[i - 1]) * (x - xs[i - 1])) / (xs[i] - xs[i - 1]);
  }
  return ys[ys.length - 1];
}

/** A smooth curve through the points that never overshoots them (monotone cubic). */
function curve(xs, ys) {
  const n = xs.length;
  const d = [];
  for (let i = 0; i < n - 1; i += 1) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  const m = [d[0]];
  for (let i = 1; i < n - 1; i += 1) m.push(d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
  m.push(d[n - 2]);
  return (x) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (x > xs[i + 1]) i += 1;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const u = 1 - t;
    return (
      ys[i] * (1 + 2 * t) * u * u + m[i] * h * t * u * u + ys[i + 1] * t * t * (3 - 2 * t) - m[i + 1] * h * t * t * u
    );
  };
}

/* The doorway's arch: how far down (y) it has become a given half-width, in art units */
const ARCH_HALF = [0, 12, 20, 35, 40, 54, 57, 68, 69, 72, 76];
const ARCH_Y = [280, 288, 295, 298, 306, 310, 322, 330, 353, 363, 370];

/** The nearest view that has the whole porch off the screen: [scale, height of the doorway on screen]. */
function beyondPorch(W, H, L) {
  for (let s = W / 2 / 76; ; s *= 1.02) {
    const highest = (DOOR - read(W / 2 / s, ARCH_HALF, ARCH_Y)) * s; // the arch clears the top above this
    const lowest = L - (SILL - DOOR) * s; // the sill clears the bottom below this
    if (highest >= lowest && highest > H * 0.4) return [s, Math.max(lowest, Math.min(highest, H * 0.52))];
  }
}

/**
 * Works out the walk for a W × H screen. L is the screen's height once a phone's address bar has slid
 * away: the picture is composed for H, and reaches down to L throughout.
 */
export function createCamera(W, H, L = H, minCrownTop = 0) {
  const aspect = W / H;
  const upright = aspect < PHONE_ASPECT;

  // Opening view: the whole courtyard along the foot of the screen, below the names
  let start = Math.max(
    H * read(aspect, [0.5, 0.643, 0.837, 1.0, 1.38, 1.75], [0.00042, 0.000435, 0.000475, 0.000545, 0.00057, 0.00056]),
    W / (upright ? CORE.width - 10 : WORLD_WIDTH - 10),
  );
  let stairsY = H * read(aspect, [0.5, 0.643, 0.837, 1.0, 1.5, 2.2], [0.79, 0.842, 0.878, 0.88, 0.895, 0.945]);
  let doorStart = stairsY - (STAIRS_FOOT - DOOR) * start;

  // Content-driven collision guard: guarantee visible temple crown stays clear below HeroTitle / lotus divider
  const defaultCrown = doorStart - (DOOR - CROWN) * start;
  if (minCrownTop > defaultCrown && minCrownTop < H - 60) {
    const needed = minCrownTop - defaultCrown;
    const maxStairs = Math.max(stairsY, H * (aspect >= 1.35 ? 0.96 : 0.925));
    const shiftStairs = Math.min(needed, Math.max(0, maxStairs - stairsY));
    stairsY += shiftStairs;
    doorStart = stairsY - (STAIRS_FOOT - DOOR) * start;
    if (minCrownTop > doorStart - (DOOR - CROWN) * start) {
      const availAbove = Math.max(120, stairsY - minCrownTop);
      const maxScaleForGap = availAbove / (STAIRS_FOOT - CROWN);
      const floorScale = W / (upright ? CORE.width - 10 : WORLD_WIDTH - 10);
      start = Math.max(floorScale, Math.min(start, maxScaleForGap));
      doorStart = stairsY - (STAIRS_FOOT - DOOR) * start;
    }
  }
  const [gone, doorGone] = beyondPorch(W, H, L);

  const carpet = Math.max(H * 0.00136, start * 2);
  const steps = Math.max(H * 0.0026, carpet * 1.6);
  const scales = [start, start * 1.08, start * 1.45, carpet, steps, Math.max(gone * 1.03, steps * 1.2)];
  const logScale = curve([0, 0.15, 0.35, 0.65, 0.8, THROUGH], scales.map(Math.log));
  // The doorway rises to the middle of the screen, never faster than the carpet can keep the foot of it covered
  const covered = (scale) => L + 2 - (FOOT_END - DOOR) * scale;
  const doorKnots = [doorStart, doorStart * 0.8 + H * 0.096, doorStart * 0.42 + H * 0.278].map((y, i) => Math.max(y, covered(scales[i])));
  const doorCurve = curve([0, 0.15, 0.35, 0.62, 0.8, THROUGH], [...doorKnots, H * 0.48, H * 0.5, doorGone]);
  const doorAt = (p) => Math.max(doorCurve(p), covered(Math.exp(logScale(p))));
  const scaleAt = (p) => Math.exp(logScale(p));

  // The inner court always fills the doorway, and has reached its full size before the porch is gone
  const courtScale = (p) => {
    const s = scaleAt(p);
    const y = doorAt(p);
    return Math.min(1, 1.07 * Math.max((158 * s) / W, (140 * s) / y, ((SILL - DOOR) * s) / (L - y)));
  };

  const unit = Math.max(H * 0.0013, start * 1.8);
  const crownAt = (p) => doorAt(p) - (DOOR - CROWN) * scaleAt(p);

  return {
    W,
    H,
    L,
    /** Size the courtyard is laid out at, px per art unit. */
    unit,
    centreX: W / 2,
    scaleAt,
    doorAt,
    through: THROUGH,
    /** The courtyard's transform, about the doorway's centre at the origin. */
    world: (p) => `translate3d(${W / 2}px, ${doorAt(p).toFixed(2)}px, 0) scale(${(scaleAt(p) / unit).toFixed(5)})`,
    /** How many times nearer than at the opening. */
    nearer: (p) => scaleAt(p) / start,
    /** Pixels the temple's crown has risen since the opening. */
    crownRise: (p) => crownAt(0) - crownAt(p),
    courtScale,
    /**
     * The inner court is only ever seen through the doorway: a box a little larger than the opening
     * (its edges stay behind the stone), and the court's own place inside it. Two plain transforms.
     */
    courtWindow: (p) => {
      const s = scaleAt(p);
      const y = doorAt(p);
      const e = courtScale(p);
      const x0 = Math.max(0, W / 2 - 97 * s);
      const y0 = Math.max(0, y - (DOOR - 262) * s);
      const a = 1 - (2 * x0) / W;
      const b = (Math.min(L, y + (540 - DOOR) * s) - y0) / L;
      if (x0 === 0 && y0 === 0 && b >= 1 && e === 1) return ['none', 'none'];
      const cx = (W / 2) * (1 - e);
      const cy = y * (1 - e);
      return [
        `matrix(${a},0,0,${b},${x0},${y0})`,
        `matrix(${e / a},0,0,${e / b},${(cx - x0) / a},${(cy - y0) / b})`,
      ];
    },
    /** Size of the invitation as it hangs in the doorway: always a little narrower than the opening. */
    cardScale: (p, cardWidth) => Math.min(1, (138 * scaleAt(p)) / cardWidth),
    /** How far below its own place (`top`) it hangs: just under the arch's cusps, then rising to it. */
    cardDrop: (p, cardWidth, top) => {
      const e = Math.min(1, (138 * scaleAt(p)) / cardWidth);
      const drop = (1 - e) * (doorAt(p) - top);
      const underArch = doorAt(p) - 96 * scaleAt(p) - top;
      return drop + Math.max(0, underArch - drop) * (1 - ramp(p, 0.86, 0.955));
    },
  };
}
