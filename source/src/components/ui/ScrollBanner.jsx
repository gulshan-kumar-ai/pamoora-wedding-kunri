import { useRef } from 'react';
import { motion, useTransform } from 'framer-motion';
import { useElementSize } from '../../hooks/useElementSize';

/* ── Corner ornament ─────────────────────────────────────────────── */
/* Rotated 0°/90°/180°/270° for each corner; `s` = arm length */
function CornerOrnament({ x, y, rotate, s = 46 }) {
  const gold = 'url(#scroll-gilt)';
  const dark = '#6B1010';
  return (
    <g transform={`translate(${x},${y}) rotate(${rotate})`}>
      {/* L-bracket extending along border */}
      <path d={`M${s},0 L0,0 L0,${s}`} stroke={gold} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      {/* Leaf accent along horizontal arm */}
      <ellipse cx={s * 0.38} cy="-3.8" rx="6.5" ry="3.4" fill="#E3C371" fillOpacity="0.7"
               transform={`rotate(-12,${s * 0.38},-3.8)`} />
      {/* Leaf accent along vertical arm */}
      <ellipse cx="-3.8" cy={s * 0.38} rx="3.4" ry="6.5" fill="#E3C371" fillOpacity="0.7"
               transform={`rotate(-12,-3.8,${s * 0.38})`} />
      {/* Central jewel */}
      <circle cx="0" cy="0" r="6.5" fill={gold} />
      <circle cx="0" cy="0" r="3.5" fill={dark} />
      <circle cx="0" cy="0" r="1.4" fill="#F3D98B" />
    </g>
  );
}

/* ── Responsive gold border overlay ─────────────────────────────── */
/* A gilded triple frame (gold leaf that catches the light at its top-left), the corner jewels,
   and a small jewel at the middle of each side. */
function BorderDecoration({ w, h }) {
  // Closer to the edge on phones, to leave the words more room
  const narrow = w < 440;
  const inset = narrow ? 12 : 18;
  const arm = narrow ? 34 : 46;
  if (!w || !h) return null;
  const gold = 'url(#scroll-gilt)';
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox={`0 0 ${w} ${h}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="scroll-gilt" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={w} y2={h}>
          <stop offset="0" stopColor="#FFF1B8" />
          <stop offset="0.28" stopColor="#D9B45A" />
          <stop offset="0.55" stopColor="#9C7425" />
          <stop offset="0.78" stopColor="#E3C371" />
          <stop offset="1" stopColor="#A47B2C" />
        </linearGradient>
      </defs>
      {/* Hairline just inside the edge */}
      <rect x={inset - 7} y={inset - 7} width={w - (inset - 7) * 2} height={h - (inset - 7) * 2}
            fill="none" stroke={gold} strokeWidth="0.7" strokeOpacity="0.7" />
      {/* Main gilt rule */}
      <rect x={inset} y={inset} width={w - inset * 2} height={h - inset * 2}
            fill="none" stroke={gold} strokeWidth="2.6" />
      {/* Inner rule */}
      <rect x={inset + 7} y={inset + 7}
            width={w - (inset + 7) * 2} height={h - (inset + 7) * 2}
            fill="none" stroke={gold} strokeWidth="1" strokeOpacity="0.75" />

      {/* Jewels at the middle of each side */}
      {[[w / 2, inset], [w / 2, h - inset], [inset, h / 2], [w - inset, h / 2]].map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x},${y})`}>
          <path d="M0 -6.5 L6.5 0 L0 6.5 L-6.5 0 Z" fill="#6B1010" stroke={gold} strokeWidth="1.6" />
          <circle r="1.8" fill="#F3D98B" />
        </g>
      ))}

      {/* Corner ornaments */}
      <CornerOrnament x={inset}     y={inset}     rotate={0}   s={arm} />
      <CornerOrnament x={w - inset} y={inset}     rotate={90}  s={arm} />
      <CornerOrnament x={w - inset} y={h - inset} rotate={180} s={arm} />
      <CornerOrnament x={inset}     y={h - inset} rotate={270} s={arm} />
    </svg>
  );
}

/* A faint gold damask (a four-petal flower on a diamond lattice), tiled subtly over deep burgundy */
const DAMASK = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">' +
    '<g fill="none" stroke="#F3D98B" stroke-opacity="0.05" stroke-width="0.9">' +
    '<path d="M32 0 L64 32 L32 64 L0 32 Z"/>' +
    '<path d="M32 22 C36 27 36 37 32 42 C28 37 28 27 32 22 Z M22 32 C27 28 37 28 42 32 C37 36 27 36 22 32 Z"/>' +
    '</g><circle cx="32" cy="32" r="1.4" fill="#F3D98B" fill-opacity="0.075"/>' +
    '</svg>',
)}")`;

/* ── Tassel ──────────────────────────────────────────────────────── */
function Tassel() {
  return (
    <div className="absolute left-1/2 top-[92%] z-30 flex -translate-x-1/2 flex-col items-center">
      {/* Satin gold bead */}
      <div
        className="h-2.5 w-2.5 rounded-full"
        style={{ background: 'radial-gradient(circle at 35% 32%, #FFF7C8, #C99616 58%, #704E09)' }}
      />
      {/* Slender cord */}
      <div className="h-4 w-[2px]" style={{ background: 'linear-gradient(to bottom, #D4AF37, #8A1E1E)' }} />
      {/* Silk teardrop crown */}
      <div
        className="h-5 w-4 rounded-b-full"
        style={{
          background: 'linear-gradient(160deg, #A3262A 0%, #631014 100%)',
          boxShadow: 'inset 1px 1px 3px rgba(255,255,255,0.14)',
        }}
      />
      {/* Delicate fringe threads */}
      <div className="mt-[1px] flex gap-[1.5px]">
        {Array.from({ length: 7 }).map((_, i) => (
          <div
            key={i}
            className="h-7 w-[1.5px] rounded-b-full"
            style={{
              background: 'linear-gradient(to bottom, #942024, #580D11)',
              transformOrigin: 'top center',
              transform: `rotate(${(i - 3) * 3.8}deg)`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

/* ── Gold rod (top, with the tassel, and bottom) ─────────────────── */
function Rod({ tassel = false }) {
  /* Reduced ~15% rod thickness and ~20% end-sphere size with satin brass highlights */
  const capSize = 'clamp(18px, min(6.2vw, 4.1vh), 35px)';
  const rodHeight = 'clamp(9.5px, min(2.7vw, 2.05vh), 17px)';
  const capStyle = {
    width: capSize,
    height: capSize,
    borderRadius: '50%',
    background: 'radial-gradient(circle at 34% 30%, #FFF8D2 0%, #E0B952 42%, #9B6F18 76%, #664509 100%)',
    boxShadow: '1px 2px 6px rgba(28,3,6,0.42), inset -1px -1px 3px rgba(68,42,0,0.28), inset 1.5px 1.5px 3px rgba(255,248,204,0.42)',
    flexShrink: 0,
  };
  return (
    <div className="relative flex items-center" style={{ height: capSize, marginLeft: '5px', marginRight: '5px' }}>
      <div className="relative z-20" style={capStyle}>
        {tassel && <Tassel />}
      </div>

      <div
        className="flex-1"
        style={{
          height: rodHeight,
          background: 'linear-gradient(to bottom, #8E6818 0%, #FFF4BA 22%, #D7AF41 48%, #7C5810 74%, #E8C76A 100%)',
          boxShadow: '0 2px 6px rgba(32,3,6,0.34), inset 0 1px 2px rgba(255,250,210,0.35)',
        }}
      />

      <div className="relative z-20" style={capStyle} />
    </div>
  );
}

/**
 * Royal red scroll banner — a hanging scroll with a golden cylindrical rod,
 * decorative gold border with corner ornaments, a tassel and a crimson fabric body.
 * `open` (a motion value, 0 rolled up under the top rod → 1 fully open) unrolls it: the guest's own
 * scrolling drives it, both ways. The card keeps its full height throughout, so nothing on the page
 * moves.
 */
export default function ScrollBanner({ children, open, contentClassName = '', sheenStyle }) {
  const bodyRef = useRef(null);
  const { width: w, height: h } = useElementSize(bodyRef);

  // The cloth is uncovered by a window sliding down over it while the cloth stays put: two plain moves
  // on the GPU, so the card is painted once and never again while it unrolls. (The window reaches 2 px
  // past the cloth on every side, for its gold edge.) Once open, all of it is let go, and lies flat.
  const windowY = useTransform(open, (v) => (v >= 1 ? '0%' : `${(v - 1) * 100}%`));
  const clothY = useTransform(open, (v) => (v >= 1 ? '0%' : `${(1 - v) * 100}%`));
  const layer = useTransform(open, (v) => (v >= 1 ? 'auto' : 'transform'));
  const rollerY = useTransform(open, (v) => `${(v - 1) * 100}%`);
  const rollScale = useTransform(open, [0, 1], [1, 0.42]); // the roll gets thinner as the cloth leaves it
  const shadow = useTransform(open, [0, 0.3], [0, 1]);
  const unfoldSeamOpacity = useTransform(open, [0.02, 0.16, 0.88, 1], [0, 0.95, 0.75, 0]);

  return (
    <div
      className="relative mx-auto w-full max-w-[min(520px,calc(100vw-24px))] lg:max-w-[min(620px,calc(100vw-24px))] xl:max-w-[min(680px,calc(100vw-24px))] short:max-w-[min(820px,calc(100vw-24px))]"
    >
      <div className="relative z-30">
        <Rod tassel />
      </div>

      <div className="relative flow-root" style={{ marginTop: '-2px' }}>
      {/* Warm lamplight behind the card, lifting it off the court. It and the shadow grow down
          with the cloth, so nothing shows below the rod before the scroll gets there. */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3 bottom-[3%] top-0 rounded-[48px]"
        style={{ scaleY: open, originY: 0, opacity: shadow, willChange: layer, background: 'rgba(255,214,140,0.34)', boxShadow: '0 0 60px 18px rgba(255,206,128,0.26)' }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ scaleY: open, originY: 0, opacity: shadow, willChange: layer, boxShadow: '0 22px 52px rgba(22,2,4,0.46), 0 6px 16px rgba(22,2,4,0.26)' }}
      />
      {/* Scroll body, uncovered from the top down */}
      <motion.div className="relative -m-[2px] overflow-hidden" style={{ y: windowY, willChange: layer }}>
      <motion.div className="p-[2px]" style={{ y: clothY, willChange: layer }}>
      <div
        ref={bodyRef}
        className="relative overflow-hidden"
        style={{
          background: `${DAMASK}, linear-gradient(115deg, rgba(255,255,255,0) 30%, rgba(255,225,190,0.05) 46%, rgba(255,255,255,0) 60%), radial-gradient(ellipse at 50% 24%, #8E1B24 0%, #6D1119 46%, #4D0910 80%, #37050A 100%)`,
          backgroundSize: '64px 64px, 100% 100%, 100% 100%',
          boxShadow: '0 0 0 1px rgba(227,195,113,0.5), inset 0 0 64px rgba(18,1,3,0.44)',
        }}
      >
        {/* Subtle dynamic gold sheen reacting to 3D tilt */}
        {sheenStyle && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10"
            style={sheenStyle}
          />
        )}
        {/* Rolled-up shadow at top — suggests the scroll comes from under the rod */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-6 z-10"
             style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.35), transparent)' }} />

        {/* Gold ornamental border + corner decorations */}
        <BorderDecoration w={w} h={h} />

        {/* Content */}
        <div className={`relative z-20 ${contentClassName}`}>
          {children}
        </div>
      </div>
      </motion.div>
      </motion.div>

      {/* Bottom rod with the cloth still rolled on it: travels down as the scroll opens, then stays */}
      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20" style={{ y: rollerY, willChange: layer }}>
        <div className="absolute inset-x-0 bottom-0 translate-y-1/2">
          {/* Warm gold-kissed silk curl shadow gliding just above the unrolling bottom rod */}
          <motion.div
            className="pointer-events-none absolute inset-x-1 bottom-full mb-[10px] h-10"
            style={{
              opacity: unfoldSeamOpacity,
              background: 'linear-gradient(to top, rgba(32,2,6,0.58) 0%, rgba(232,192,104,0.16) 38%, rgba(255,226,154,0) 100%)',
            }}
          />
          <motion.div
            className="absolute inset-x-[2px] top-1/2 -mt-[16px] h-[32px] rounded-[8px]"
            style={{
              scaleY: rollScale,
              willChange: layer,
              background: 'linear-gradient(to bottom, #3E060A 0%, #C79C3E 6%, #8E1B24 30%, #6D1119 56%, #2F0407 100%)',
              boxShadow: '0 8px 14px rgba(28,3,4,0.42)',
            }}
          />
          <Rod />
        </div>
      </motion.div>
      </div>
    </div>
  );
}
