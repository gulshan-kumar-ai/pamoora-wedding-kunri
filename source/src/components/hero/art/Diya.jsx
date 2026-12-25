import { useCallback, useId, useRef } from 'react';
import { BoardPiece } from '../../layout/BoardPiece';
import { DiyaFlameDefs, DiyaFlameGroup } from '../../ui/DiyaFlame';

/**
 * Gradient ids for one SVG's diyas. Diyas are drawn in several SVGs on the page, so each SVG
 * calls this once and passes the ids to its <DiyaDefs> and every <DiyaGlyph> (ids stay unique).
 */
export function useDiyaIds() {
  const uid = useId().replace(/:/g, '');
  return {
    glow: `diya-glow-${uid}`,
    brass: `diya-brass-${uid}`,
    flamePrefix: `diya-fl-${uid}`,
  };
}

/** Gradients used by <DiyaGlyph>. Include once inside the <defs> of any SVG that draws diyas. */
export function DiyaDefs({ ids }) {
  return (
    <>
      <radialGradient id={ids.glow} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#FFE9A8" stopOpacity="0.9" />
        <stop offset="0.38" stopColor="#FFC05C" stopOpacity="0.4" />
        <stop offset="1" stopColor="#FFB04A" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={ids.brass} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#F5DA88" />
        <stop offset="0.45" stopColor="#D4AF37" />
        <stop offset="1" stopColor="#856216" />
      </linearGradient>
      <DiyaFlameDefs prefix={ids.flamePrefix} />
    </>
  );
}

/**
 * Brass diya drawn around its base point (0, 0), ~70 units wide.
 * Place with x/y and scale; `seed` desynchronises the flicker between lamps.
 */
const timing = (seed) => ({ dur: 1.4 + ((seed * 37) % 10) / 14, delay: ((seed * 53) % 10) / 10 });

const Glow = ({ ids, ...props }) => <circle cx="27" cy="-34" r="54" fill={`url(#${ids.glow})`} {...props} />;
const Lamp = ({ ids }) => (
  <>
    <ellipse cx="0" cy="9" rx="13" ry="3.5" fill="#7C5C14" />
    <path d="M-30 -14 Q-26 6 0 8 Q24 6 36 -19 Q16 -12 0 -12 Q-16 -12 -30 -14 Z" fill={`url(#${ids.brass})`} />
    <ellipse cx="2" cy="-12.8" rx="24" ry="2.4" fill="#6E4310" opacity="0.88" />
    <ellipse cx="14" cy="-13.4" rx="14" ry="1.8" fill="#E69828" opacity="0.65" />
    <path d="M-30 -14 Q-16 -12 0 -12 Q16 -12 36 -19" fill="none" stroke="#FBEFC2" strokeWidth="1.4" />
  </>
);

/**
 * Brass diya drawn around its base point (0, 0), ~70 units wide.
 * Place with x/y and scale; `seed` desynchronises the flicker between lamps.
 */
export function DiyaGlyph({ ids, x = 0, y = 0, scale = 1, animate = true, seed = 0 }) {
  const glowRef = useRef(null);
  const onIntensity = useCallback((lum) => {
    if (glowRef.current) glowRef.current.style.opacity = Math.min(1, 0.85 * lum).toFixed(3);
  }, []);

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <Glow ref={glowRef} ids={ids} opacity="0.85" />
      <Lamp ids={ids} />
      <DiyaFlameGroup
        prefix={ids.flamePrefix}
        x={29}
        y={-17}
        scaleX={0.72}
        scaleY={0.78}
        animate={animate}
        seed={seed + 1.2}
        showHalo={false}
        onIntensity={animate ? onIntensity : undefined}
      />
    </g>
  );
}

/**
 * Vector fallback courtyard diya pieces using BoardPiece + layered teardrop flame.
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
      <BoardPiece box={at(29 - 20, -17 - 48, 40, 54)}>
        <g transform={place}>
          <DiyaFlameGroup prefix={ids.flamePrefix} x={29} y={-17} scaleX={0.72} scaleY={0.78} animate={false} seed={seed + 1.2} showHalo={false} />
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
