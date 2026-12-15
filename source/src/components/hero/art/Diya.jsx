import { useId } from 'react';
import { BoardPiece } from '../../layout/BoardPiece';

/**
 * Gradient ids for one SVG's diyas. Diyas are drawn in several SVGs on the page, so each SVG
 * calls this once and passes the ids to its <DiyaDefs> and every <DiyaGlyph> (ids stay unique).
 */
export function useDiyaIds() {
  const uid = useId().replace(/:/g, '');
  return { glow: `diya-glow-${uid}`, brass: `diya-brass-${uid}`, flame: `diya-flame-${uid}` };
}

/** Gradients used by <DiyaGlyph>. Include once inside the <defs> of any SVG that draws diyas. */
export function DiyaDefs({ ids }) {
  return (
    <>
      <radialGradient id={ids.glow} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#FFE9A8" stopOpacity="0.95" />
        <stop offset="0.35" stopColor="#FFC46B" stopOpacity="0.45" />
        <stop offset="1" stopColor="#FFB04A" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={ids.brass} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#F1D27A" />
        <stop offset="0.45" stopColor="#D4AF37" />
        <stop offset="1" stopColor="#8C6A1C" />
      </linearGradient>
      <linearGradient id={ids.flame} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#E67E22" />
        <stop offset="0.35" stopColor="#FFB347" />
        <stop offset="0.75" stopColor="#FFE08A" />
        <stop offset="1" stopColor="#FFF6D6" />
      </linearGradient>
    </>
  );
}

/**
 * Brass diya drawn around its base point (0, 0), ~70 units wide.
 * Place with x/y and scale; `seed` desynchronises the flicker between lamps.
 */
const timing = (seed) => ({ dur: 1.1 + ((seed * 37) % 10) / 14, delay: ((seed * 53) % 10) / 10 });

/* The diya's three parts, drawn about its base point: its pool of glow, the brass lamp, and the flame
   (with its white heart) */
const Glow = ({ ids, ...props }) => <circle cx="27" cy="-34" r="54" fill={`url(#${ids.glow})`} {...props} />;
const Lamp = ({ ids }) => (
  <>
    <ellipse cx="0" cy="9" rx="13" ry="3.5" fill="#8C6A1C" />
    <path d="M-30 -14 Q-26 6 0 8 Q24 6 36 -19 Q16 -12 0 -12 Q-16 -12 -30 -14 Z" fill={`url(#${ids.brass})`} />
    <ellipse cx="2" cy="-12.8" rx="24" ry="2.4" fill="#6E4310" opacity="0.85" />
    <path d="M-30 -14 Q-16 -12 0 -12 Q16 -12 36 -19" fill="none" stroke="#FBEFC2" strokeWidth="1.4" />
  </>
);
const Flame = ({ ids, ...props }) => <path d="M0 0 C-7 -6 -6 -18 0 -32 C6 -18 7 -6 0 0 Z" fill={`url(#${ids.flame})`} {...props} />;
const FlameHeart = () => <path d="M0 -2 C-3 -5 -2.5 -10 0 -15 C2.5 -10 3 -5 0 -2 Z" fill="#FFFDF2" />;

/**
 * Brass diya drawn around its base point (0, 0), ~70 units wide.
 * Place with x/y and scale; `seed` desynchronises the flicker between lamps.
 */
export function DiyaGlyph({ ids, x = 0, y = 0, scale = 1, animate = true, seed = 0 }) {
  const { dur, delay } = timing(seed);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <Glow
        ids={ids}
        className={animate ? 'amb amb-glow' : undefined}
        style={animate ? { '--dur': `${dur * 2.2}s`, '--delay': `${delay}s` } : undefined}
      />
      <Lamp ids={ids} />
      <g transform="translate(29 -17)">
        <Flame ids={ids} className={animate ? 'amb amb-flame' : undefined} style={animate ? { '--dur': `${dur}s`, '--delay': `${delay}s` } : undefined} />
        <FlameHeart />
      </g>
    </g>
  );
}

/**
 * A diya of a 1440 × 900 artboard drawn over it instead (for ArtBoard's `over`, where BoardPiece can
 * place it): its glow and its flame are pictures of their own, which the browser fades and flickers
 * on the GPU without redrawing the scene, with the lamp between them. Same place, size and timing as
 * DiyaGlyph; `ids` from the board's <DiyaDefs>.
 */
export function DiyaPieces({ ids, x, y, scale, seed = 0 }) {
  const { dur, delay } = timing(seed);
  const at = (bx, by, bw, bh) => [x + bx * scale, y + by * scale, bw * scale, bh * scale];
  const place = `translate(${x} ${y}) scale(${scale})`;
  return (
    <>
      <BoardPiece box={at(-27, -88, 108, 108)} className="amb amb-glow" style={{ '--dur': `${dur * 2.2}s`, '--delay': `${delay}s` }}>
        <g transform={place}>
          <Glow ids={ids} />
        </g>
      </BoardPiece>
      <BoardPiece box={at(-32, -22, 70, 34)}>
        <g transform={place}>
          <Lamp ids={ids} />
        </g>
      </BoardPiece>
      <BoardPiece
        box={at(29 - 9, -17 - 34, 18, 36)}
        origin={[x + 29 * scale, y - 17 * scale]}
        className="amb amb-flame"
        style={{ '--dur': `${dur}s`, '--delay': `${delay}s` }}
      >
        <g transform={`${place} translate(29 -17)`}>
          <Flame ids={ids} />
          <FlameHeart />
        </g>
      </BoardPiece>
    </>
  );
}

/** Stand-alone diya as its own SVG, for HTML-positioned placements. */
export default function Diya({ className = '', animate = true, seed = 0 }) {
  const ids = useDiyaIds();
  return (
    <svg viewBox="-60 -100 150 120" className={className} aria-hidden="true">
      <defs>
        <DiyaDefs ids={ids} />
      </defs>
      <DiyaGlyph ids={ids} animate={animate} seed={seed} />
    </svg>
  );
}
