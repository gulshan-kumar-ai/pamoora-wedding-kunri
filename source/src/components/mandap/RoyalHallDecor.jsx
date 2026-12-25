import { useId } from 'react';
import { CAN_LIFT } from '../layout/BoardPiece';

/**
 * Ornate gold mandala pattern etched subtly into the burgundy velvet hall wall behind the arch.
 */
export function MandalaMedallion({ className = '' }) {
  const spokes = Array.from({ length: 16 }, (_, i) => i * 22.5);
  return (
    <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
      <g transform="translate(120 120)" fill="none" stroke="#E2BA64">
        <circle r="108" strokeWidth="1.2" strokeOpacity="0.45" strokeDasharray="3 5" />
        <circle r="92" strokeWidth="1.6" strokeOpacity="0.6" />
        <circle r="72" strokeWidth="1" strokeOpacity="0.5" />
        <circle r="48" strokeWidth="1.4" strokeOpacity="0.6" />
        <circle r="24" strokeWidth="1.2" strokeOpacity="0.7" />
        <circle r="8" fill="#E2BA64" fillOpacity="0.4" stroke="none" />
        {spokes.map((deg) => (
          <g key={deg} transform={`rotate(${deg})`}>
            <path d="M0,-24 C10,-46 10,-66 0,-90 C-10,-66 -10,-46 0,-24 Z" strokeWidth="1.1" strokeOpacity="0.52" />
            <path d="M0,-72 C6,-84 6,-98 0,-108 C-6,-98 -6,-84 0,-72 Z" strokeWidth="1" strokeOpacity="0.45" />
            <circle cx="0" cy="-98" r="2.2" fill="#E2BA64" fillOpacity="0.55" stroke="none" />
          </g>
        ))}
      </g>
    </svg>
  );
}

/**
 * Swept crimson velvet curtains with braided antique-gold rope trim & hanging gold tassels (top corners).
 */
export function VelvetCurtains({ side = 'left', className = '' }) {
  const uid = useId().replace(/:/g, '');
  const drape = `curtain-velvet-${uid}`;
  const gold = `curtain-gold-${uid}`;

  return (
    <svg
      viewBox="0 0 260 220"
      className={className}
      style={side === 'right' ? { transform: 'scaleX(-1)' } : undefined}
      preserveAspectRatio="xMinYMin meet"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={drape} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#841222" />
          <stop offset="48%" stopColor="#5C0A16" />
          <stop offset="100%" stopColor="#2B0208" />
        </linearGradient>
        <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF0A8" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#855A12" />
        </linearGradient>
      </defs>

      {/* Deep outer fold */}
      <path d="M0 0 L248 0 C212 42, 134 94, 48 164 L0 205 Z" fill={`url(#${drape})`} />
      {/* Drape pleats */}
      <path d="M0 0 L195 0 C156 46, 94 92, 26 144 L0 165 Z" fill="#41050D" fillOpacity="0.48" />
      <path d="M0 0 L132 0 C96 42, 54 78, 12 114 L0 124 Z" fill="#8C1829" fillOpacity="0.45" />
      <path d="M0 44 C56 32, 128 18, 184 0" fill="none" stroke="#260106" strokeOpacity="0.45" strokeWidth="6" />
      <path d="M0 98 C66 76, 146 44, 214 0" fill="none" stroke="#260106" strokeOpacity="0.42" strokeWidth="5" />

      {/* Antique-gold braided trim along the swooping edge */}
      <path d="M248 0 C212 42, 134 94, 48 164 L0 205" fill="none" stroke={`url(#${gold})`} strokeWidth="5.5" strokeLinecap="round" />
      <path d="M238 0 C202 39, 126 90, 42 158 L0 194" fill="none" stroke="#FFF2B8" strokeOpacity="0.55" strokeWidth="1.2" strokeDasharray="3 4" />

      {/* Hanging gold tassels along the drape curve */}
      {[
        [152, 74, 24],
        [94, 120, 26],
        [36, 168, 28],
      ].map(([x, y, len], idx) => (
        <g key={idx}>
          <circle cx={x} cy={y} r="4.2" fill={`url(#${gold})`} />
          <line x1={x} y1={y} x2={x} y2={y + len * 0.45} stroke="#D4AF37" strokeWidth="1.6" />
          <path d={`M${x - 4.5} ${y + len * 0.45} L${x + 4.5} ${y + len * 0.45} L${x + 6} ${y + len} L${x - 6} ${y + len} Z`} fill={`url(#${gold})`} />
        </g>
      ))}
    </svg>
  );
}

/**
 * Ornate gold temple pilasters hugging far left and right edges on desktop screens.
 */
export function GoldTemplePilaster({ side = 'left', className = '' }) {
  const uid = useId().replace(/:/g, '');
  const shaft = `pilaster-shaft-${uid}`;
  return (
    <svg viewBox="0 0 64 900" preserveAspectRatio="none" className={className} style={side === 'right' ? { transform: 'scaleX(-1)' } : undefined} aria-hidden="true">
      <defs>
        <linearGradient id={shaft} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#6D480A" />
          <stop offset="32%" stopColor="#D4AF37" />
          <stop offset="52%" stopColor="#FFF0A8" />
          <stop offset="72%" stopColor="#B88722" />
          <stop offset="100%" stopColor="#3B1A06" />
        </linearGradient>
      </defs>
      <rect x="6" y="0" width="46" height="900" fill={`url(#${shaft})`} opacity="0.72" />
      <rect x="16" y="40" width="26" height="820" fill="none" stroke="#FFF2BE" strokeOpacity="0.4" strokeWidth="1.2" />
      <line x1="29" y1="50" x2="29" y2="850" stroke="#7A4F0B" strokeOpacity="0.45" strokeWidth="1.5" />
      {/* Carved horizontal lotus rings */}
      {[180, 420, 660, 815].map((y) => (
        <g key={y}>
          <rect x="2" y={y} width="54" height="14" rx="4" fill={`url(#${shaft})`} stroke="#754909" strokeWidth="1" />
          <rect x="6" y={y + 4} width="46" height="3" fill="#FFF3C4" opacity="0.65" />
        </g>
      ))}
    </svg>
  );
}

const MARIGOLD_SHADES = ['#E57816', '#F3A81B', '#DC6512'];

function MarigoldBloom({ x, y, r, i }) {
  const c = MARIGOLD_SHADES[i % 3];
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={c} />
      <circle cx={x - r * 0.16} cy={y - r * 0.16} r={r * 0.62} fill="#FFB938" fillOpacity="0.45" />
      <circle cx={x} cy={y} r={r * 0.56} fill="none" stroke="#A64607" strokeOpacity="0.4" strokeWidth={r * 0.15} />
    </g>
  );
}

/** A vertical marigold strand hanging from y = 6, with an ivory mogra bud bell and crimson tip. */
function MarigoldStrand({ x, count, idx }) {
  return (
    <>
      <line x1={x} y1="6" x2={x} y2={20 + count * 16 + 18} stroke="#855E15" strokeWidth="0.9" />
      {Array.from({ length: count }, (_, k) => (
        <MarigoldBloom key={k} x={x} y={18 + k * 16} r={k === count - 1 ? 7 : 8.5} i={k + idx} />
      ))}
      <path d={`M${x - 7} ${22 + count * 16} Q${x} ${8 + count * 16} ${x + 7} ${22 + count * 16} Z`} fill="#FAF0DC" stroke="#D4AF37" strokeWidth="0.9" />
      <circle cx={x} cy={25 + count * 16} r="3" fill="#9E1B32" />
    </>
  );
}

/* Half the width of a strand's own picture, and its height below the strand's last bloom */
const STRAND_HALF = 12;
const strandH = (count) => 40 + count * 16;

/**
 * Festive draped marigold garlands across the top hall plus vertical strands flanking the arch.
 * With `animate` the strands sway, each drawn as a picture of its own placed over the garlands
 * exactly where the garlands' picture (xMidYMin slice) would draw it, so that it turns on the GPU
 * instead of the whole picture being redrawn every frame; browsers without container query units
 * draw them in the picture, still.
 */
export function HallMarigolds({ animate = true, compact = false }) {
  const swags = compact
    ? [
        [20, 260, 54],
        [260, 500, 48],
        [940, 1180, 48],
        [1180, 1420, 54],
      ]
    : [
        [-40, 210, 68],
        [210, 470, 58],
        [470, 720, 44],
        [720, 970, 44],
        [970, 1230, 58],
        [1230, 1480, 68],
      ];

  const drops = compact
    ? [
        [52, 8],
        [1388, 8],
      ]
    : [
        [78, 11],
        [152, 14],
        [216, 10],
        [1224, 10],
        [1288, 14],
        [1362, 11],
      ];

  const lifted = animate && CAN_LIFT;
  return (
    <div className="relative h-full w-full" style={lifted ? { containerType: 'size' } : undefined}>
    <svg viewBox="0 0 1440 310" preserveAspectRatio="xMidYMin slice" className="h-full w-full" aria-hidden="true">
      {/* Subtle corner cords behind the marigold swags (no center bar on compact mobile view) */}
      {!compact && (
        <path d="M0 4 Q360 12 720 4 Q1080 12 1440 4" fill="none" stroke="#855E15" strokeOpacity="0.4" strokeWidth="1.2" />
      )}

      {/* Festive upper swags — higher in center so apex of arch shines unobstructed */}
      {swags.map(([x0, x1, sag], idx) => {
        const steps = 14;
        const w = x1 - x0;
        return (
          <g key={idx}>
            {Array.from({ length: steps + 1 }, (_, k) => {
              const t = k / steps;
              const x = x0 + t * w;
              const y = 10 + Math.sin(t * Math.PI) * sag;
              return <MarigoldBloom key={k} x={x} y={y} r={k % 2 === 0 ? 10 : 8.8} i={k + idx} />;
            })}
          </g>
        );
      })}

      {/* Vertical marigold strands with ivory mogra buds and gold bell tassels */}
      {!lifted && drops.map(([x, count], idx) => <MarigoldStrand key={x} x={x} count={count} idx={idx} />)}
    </svg>
    {lifted && (
      <div className="absolute inset-0 overflow-hidden">
        {drops.map(([x, count], idx) => (
          <svg
            key={x}
            viewBox={`${x - STRAND_HALF} 0 ${STRAND_HALF * 2} ${strandH(count)}`}
            className="hall-strand amb amb-sway"
            style={{
              '--sx': x - STRAND_HALF - 720,
              '--sw': STRAND_HALF * 2,
              '--sh': strandH(count),
              '--amp': '1.8deg',
              '--dur': `${3.8 + (idx % 3) * 0.6}s`,
              transformOrigin: `50% ${((6 / strandH(count)) * 100).toFixed(2)}%`,
            }}
            aria-hidden="true"
          >
            <MarigoldStrand x={x} count={count} idx={idx} />
          </svg>
        ))}
      </div>
    )}
    </div>
  );
}

/**
 * Suspended antique-brass & glass Rajasthani lantern (fanoos) with warm glowing inner flame.
 */
export function HangingLantern({ className = '', animate = true, delay = '0s' }) {
  const uid = useId().replace(/:/g, '');
  const glow = `lant-glow-${uid}`;
  const brass = `lant-brass-${uid}`;

  /* The lantern swings from the top of its chain as a whole, and its halo is a picture of its own
     under it: both move on the GPU, without the lantern being redrawn every frame */
  return (
    <div
      className={`relative ${className} ${animate ? 'amb amb-sway' : ''}`}
      style={animate ? { '--amp': '1.6deg', '--dur': '5.2s', '--delay': delay } : undefined}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 110 210"
        className={`absolute inset-0 h-full w-full ${animate ? 'amb amb-glow' : ''}`}
        style={animate ? { '--dur': '3s' } : undefined}
      >
        <defs>
          <radialGradient id={glow} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#FFF7CC" stopOpacity="0.96" />
            <stop offset="30%" stopColor="#FFBA42" stopOpacity="0.55" />
            <stop offset="70%" stopColor="#E66C14" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#E66C14" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Ambient lantern halo */}
        <circle cx="55" cy="116" r="50" fill={`url(#${glow})`} />
      </svg>
    <svg viewBox="0 0 110 210" className="relative block h-auto w-full">
      <defs>
        <linearGradient id={brass} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#7C5310" />
          <stop offset="45%" stopColor="#F5DC86" />
          <stop offset="100%" stopColor="#855A12" />
        </linearGradient>
      </defs>

      <g>
        {/* Suspension chain */}
        <line x1="55" y1="0" x2="55" y2="54" stroke="#D4AF37" strokeWidth="1.6" strokeDasharray="3 2" />
        <circle cx="55" cy="56" r="4.5" fill="none" stroke={`url(#${brass})`} strokeWidth="2" />


        {/* Domed filigree cap */}
        <path d="M55 60 C46 69, 34 77, 29 86 L81 86 C76 77, 64 69, 55 60 Z" fill={`url(#${brass})`} stroke="#FFF2B8" strokeWidth="0.7" />
        <rect x="26" y="85" width="58" height="6" rx="2.5" fill={`url(#${brass})`} />

        {/* Illuminated glass cage */}
        <polygon points="31,91 79,91 74,144 36,144" fill="#FFD17A" fillOpacity="0.28" stroke={`url(#${brass})`} strokeWidth="2.2" />
        <line x1="45" y1="91" x2="43" y2="144" stroke={`url(#${brass})`} strokeWidth="1.4" />
        <line x1="65" y1="91" x2="67" y2="144" stroke={`url(#${brass})`} strokeWidth="1.4" />
        {/* Warm flame core inside lantern */}
        <ellipse cx="55" cy="119" rx="11" ry="15" fill="#FFCE5C" opacity="0.82" />
        <path d="M55 104 C50 114, 51 124, 55 129 C59 124, 60 114, 55 104 Z" fill="#FFFDF0" />

        {/* Lower base cup & finial drop */}
        <path d="M32 144 L78 144 L66 157 L44 157 Z" fill={`url(#${brass})`} />
        <polygon points="55,157 59,169 55,178 51,169" fill={`url(#${brass})`} />
      </g>
    </svg>
    </div>
  );
}

/**
 * Paired ceremonial cream-and-gold royal elephants facing inward above "Two Brothers · Two Brides".
 */
export function RoyalElephants({ className = '' }) {
  const uid = useId().replace(/:/g, '');
  const cream = `r-el-cream-${uid}`;
  const gold = `r-el-gold-${uid}`;

  const SingleElephant = ({ flip = false }) => (
    <svg viewBox="0 0 180 140" className="h-full w-auto" style={flip ? { transform: 'scaleX(-1)' } : undefined} aria-hidden="true">
      {/* Ground shadow */}
      <ellipse cx="86" cy="131" rx="48" ry="4" fill="#7D541D" fillOpacity="0.16" />

      {/* Back legs */}
      <rect x="48" y="88" width="14" height="41" rx="6" fill="#C9AF82" />
      <rect x="98" y="88" width="14" height="41" rx="6" fill="#C9AF82" />

      {/* Tail */}
      <path d="M36 68 Q26 84 28 100" stroke="#B79867" strokeWidth="2.5" fill="none" strokeLinecap="round" />

      {/* Body */}
      <path d="M34 68 C34 40, 62 28, 96 30 C116 32, 130 44, 134 62 L134 96 C116 102, 54 102, 38 92 Z" fill={`url(#${cream})`} stroke="#9E763B" strokeOpacity="0.35" strokeWidth="0.9" />

      {/* Front legs with gold anklets */}
      {[38, 88].map((lx) => (
        <g key={lx}>
          <rect x={lx} y="86" width="15" height="44" rx="6.5" fill={`url(#${cream})`} stroke="#9E763B" strokeOpacity="0.3" strokeWidth="0.8" />
          <rect x={lx - 1} y="120" width="17" height="3.5" rx="1.5" fill={`url(#${gold})`} />
        </g>
      ))}

      {/* Crimson & gold royal saddle cloth (jhool) */}
      <path d="M54 32 C72 24, 104 25, 120 35 L118 85 Q102 91 86 85 Q70 91 54 85 Z" fill="#9E1B32" stroke={`url(#${gold})`} strokeWidth="2.6" />
      <circle cx="86" cy="56" r="10" fill="#731021" stroke={`url(#${gold})`} strokeWidth="1.5" />
      <circle cx="86" cy="56" r="3.5" fill="#FCE69E" />
      {/* Gold pearls across neck blanket */}
      <path d="M116 40 Q128 54 128 70" fill="none" stroke="#FFF2B8" strokeWidth="1.6" strokeDasharray="1.5 3" strokeLinecap="round" />

      {/* Head & gently lifted celebratory trunk */}
      <path d="M116 36 C132 24, 152 30, 154 50 C156 64, 150 74, 138 78 L120 76 Z" fill={`url(#${cream})`} stroke="#9E763B" strokeOpacity="0.35" strokeWidth="0.9" />
      {/* Raised curl trunk */}
      <path
        d="M148 56 C162 62, 168 48, 166 30 C165 20, 156 18, 156 26 C156 32, 162 32, 160 27"
        fill="none"
        stroke={`url(#${cream})`}
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M148 56 C162 62, 168 48, 166 30 C165 20, 156 18, 156 26"
        fill="none"
        stroke="#9E763B"
        strokeOpacity="0.32"
        strokeWidth="9.5"
        strokeLinecap="round"
      />
      {/* Ivory tusk */}
      <path d="M144 68 Q154 74 162 66 Q153 79 142 74 Z" fill="#FFFDF7" stroke="#D1B98E" strokeWidth="0.7" />
      {/* Ear */}
      <path d="M118 42 C104 42, 102 64, 114 76 C122 72, 124 54, 118 42 Z" fill="#E3CEAA" stroke="#9E763B" strokeOpacity="0.3" strokeWidth="0.8" />
      {/* Gold forehead crown / mukhauta */}
      <path d="M126 30 Q140 16 148 30 L146 52 L134 52 Z" fill={`url(#${gold})`} />
      <circle cx="139" cy="24" r="3" fill="#9E1B32" stroke="#FFF2B8" strokeWidth="0.8" />
      <circle cx="138" cy="48" r="1.8" fill="#2A1710" />
    </svg>
  );

  return (
    <div className={`flex items-center justify-center gap-3 sm:gap-6 ${className}`} aria-hidden="true">
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <linearGradient id={cream} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FAF0DC" />
            <stop offset="65%" stopColor="#ECD8B6" />
            <stop offset="100%" stopColor="#D3B88C" />
          </linearGradient>
          <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF0A8" />
            <stop offset="50%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#8F6314" />
          </linearGradient>
        </defs>
      </svg>
      <SingleElephant />
      <SingleElephant flip />
    </div>
  );
}

/**
 * Embossed antique-gold scalloped mehrab crown matching the reference panel arch geometry.
 * Left/right vertical jambs run down to connect cleanly with the rectangular lower frame at x=8..792 (1% inset).
 */
export function ArchCrownCap({ className = '' }) {
  const uid = useId().replace(/:/g, '');
  const parchment = `arch-parch-${uid}`;
  const goldTrim = `arch-gold-${uid}`;

  // Symmetrical Rajput scalloped dome path (0..800 width, 168 height).
  // Closed shape for parchment fill; open curve (no `Z`) for gold frame strokes so no horizontal bar crosses y=168.
  const openArch =
    'M8 168 L8 122 L88 122 C110 120 124 102 134 88 C156 80 174 66 190 50 C216 48 242 40 264 26 C294 30 326 26 352 14 C374 16 390 10 400 2 C410 10 426 16 448 14 C474 26 506 30 536 26 C558 40 584 48 610 50 C626 66 644 80 666 88 C676 102 690 120 712 122 L792 122 L792 168';
  const fillArch = `${openArch} Z`;
  const innerLine =
    'M20 168 L20 134 L94 134 C118 131 132 114 143 100 C166 91 184 77 199 61 C224 59 249 51 271 38 C299 42 330 37 356 26 C376 28 391 22 400 14 C409 22 424 28 444 26 C470 37 501 42 529 38 C551 51 576 59 601 61 C616 77 634 91 657 100 C668 114 682 131 706 134 L780 134 L780 168';

  return (
    <svg viewBox="0 0 800 168" preserveAspectRatio="xMidYMax meet" className={`block w-full ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id={parchment} cx="50%" cy="85%" r="72%">
          <stop offset="0%" stopColor="#FFFDF7" />
          <stop offset="68%" stopColor="#F8EDD6" />
          <stop offset="100%" stopColor="#EBDCBA" />
        </radialGradient>
        <linearGradient id={goldTrim} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF2B4" />
          <stop offset="35%" stopColor="#D4AF37" />
          <stop offset="70%" stopColor="#9E6E14" />
          <stop offset="100%" stopColor="#E6C364" />
        </linearGradient>
      </defs>

      {/* Warm parchment dome fill flush to bottom edge */}
      <path d={fillArch} fill={`url(#${parchment})`} />

      {/* Recessed bevel + double antique-gold molding (open curve: never draws across y=168) */}
      <path d={openArch} fill="none" stroke="#6E4909" strokeWidth="7.5" strokeLinejoin="round" />
      <path d={openArch} fill="none" stroke={`url(#${goldTrim})`} strokeWidth="5.2" strokeLinejoin="round" />
      <path d={openArch} fill="none" stroke="#FFF6C9" strokeOpacity="0.68" strokeWidth="1.2" strokeLinejoin="round" />
      <path d={innerLine} fill="none" stroke="#C59835" strokeOpacity="0.72" strokeWidth="1.35" strokeLinejoin="round" />

      {/* Subtle gold floral shoulder swirls */}
      {[1, -1].map((dir) => (
        <g key={dir} transform={dir < 0 ? 'translate(800 0) scale(-1 1)' : undefined} fill="none" stroke="#C89B38" strokeOpacity="0.58" strokeLinecap="round">
          <path d="M36 156 C36 144, 48 140, 62 146 C54 152, 46 154, 36 156 Z" fill="#C89B38" fillOpacity="0.22" />
          <path d="M40 164 C52 158, 66 158, 76 164" strokeWidth="1.1" />
          <circle cx="116" cy="126" r="2.2" fill="#D4AF37" stroke="none" />
          <path d="M132 114 Q146 116 154 106" strokeWidth="1" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Matching vertical left/right gold beveled jambs & inner hairline rules spanning the fluid lower card height.
 */
export function ArchSideRails() {
  const uid = useId().replace(/:/g, '');
  const goldRail = `arch-rail-${uid}`;
  return (
    <svg viewBox="0 0 800 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id={goldRail} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8C5E10" />
          <stop offset="45%" stopColor="#F5DC86" />
          <stop offset="100%" stopColor="#9C6E14" />
        </linearGradient>
      </defs>
      {/* Left vertical frame jamb & inner hairline */}
      <line x1="8" y1="0" x2="8" y2="100" stroke="#6E4909" strokeWidth="7.5" />
      <line x1="8" y1="0" x2="8" y2="100" stroke={`url(#${goldRail})`} strokeWidth="5.2" />
      <line x1="8" y1="0" x2="8" y2="100" stroke="#FFF6C9" strokeOpacity="0.65" strokeWidth="1.1" />
      <line x1="20" y1="0" x2="20" y2="100" stroke="#C59835" strokeOpacity="0.72" strokeWidth="1.35" />

      {/* Right vertical frame jamb & inner hairline */}
      <line x1="792" y1="0" x2="792" y2="100" stroke="#6E4909" strokeWidth="7.5" />
      <line x1="792" y1="0" x2="792" y2="100" stroke={`url(#${goldRail})`} strokeWidth="5.2" />
      <line x1="792" y1="0" x2="792" y2="100" stroke="#FFF6C9" strokeOpacity="0.65" strokeWidth="1.1" />
      <line x1="780" y1="0" x2="780" y2="100" stroke="#C59835" strokeOpacity="0.72" strokeWidth="1.35" />
    </svg>
  );
}

/**
 * Carved antique-gold horizontal plinth molding grounding the lower edge of the ivory arch panel.
 */
export function ArchPlinthCap({ className = '' }) {
  const uid = useId().replace(/:/g, '');
  const plinthGold = `plinth-g-${uid}`;
  return (
    <svg viewBox="0 0 800 28" preserveAspectRatio="xMidYMin meet" className={`block w-full ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={plinthGold} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF0A8" />
          <stop offset="42%" stopColor="#D4AF37" />
          <stop offset="80%" stopColor="#9C6E14" />
          <stop offset="100%" stopColor="#5D3A08" />
        </linearGradient>
      </defs>
      {/* Inner cream overlap band & hairline */}
      <rect x="8" y="0" width="784" height="8" fill="#EBDCBA" />
      <line x1="20" y1="3" x2="780" y2="3" stroke="#C59835" strokeOpacity="0.72" strokeWidth="1.35" />
      {/* Carved lotus-relief horizontal frieze */}
      <rect x="4" y="6" width="792" height="12" rx="2" fill={`url(#${plinthGold})`} stroke="#6E4909" strokeWidth="1.2" />
      {Array.from({ length: 24 }, (_, i) => {
        const cx = 24 + i * 32.7;
        return (
          <g key={i}>
            <polygon points={`${cx},8 ${cx + 5},12 ${cx},16 ${cx - 5},12`} fill="#7A4F0B" fillOpacity="0.45" />
            <circle cx={cx} cy="12" r="1.4" fill="#FFF3C4" fillOpacity="0.8" />
          </g>
        );
      })}
      {/* Stepped pedestal lip */}
      <rect x="0" y="18" width="800" height="7" rx="2" fill={`url(#${plinthGold})`} stroke="#523206" strokeWidth="1" />
    </svg>
  );
}

/**
 * Rich floral cluster (deep red roses, warm cream gardenias, marigold buds & gold leaves) for bottom panel corners.
 */
export function CornerFloralCluster({ side = 'left', className = '' }) {
  const uid = useId().replace(/:/g, '');
  const rose = `fl-rose-${uid}`;
  const leaf = `fl-leaf-${uid}`;

  return (
    <svg
      viewBox="0 0 180 160"
      className={className}
      style={side === 'right' ? { transform: 'scaleX(-1)' } : undefined}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={rose} cx="38%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#D62C3C" />
          <stop offset="55%" stopColor="#9B1120" />
          <stop offset="100%" stopColor="#580610" />
        </radialGradient>
        <linearGradient id={leaf} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8E7531" />
          <stop offset="100%" stopColor="#463E18" />
        </linearGradient>
      </defs>

      {/* Olive & gold botanical leaves fanning behind blossoms */}
      {[
        'M68 128 Q42 82 20 34 Q48 64 76 122 Z',
        'M76 120 Q72 68 86 24 Q94 72 86 124 Z',
        'M88 126 Q116 92 154 88 Q126 114 90 132 Z',
        'M64 132 Q28 112 8 92 Q42 104 68 128 Z',
      ].map((d, i) => (
        <path key={i} d={d} fill={`url(#${leaf})`} opacity={0.86 - i * 0.08} />
      ))}

      {/* Delicate berry sprigs */}
      <path d="M58 98 L40 52 M88 94 L112 62" stroke="#A67E2B" strokeWidth="1.2" fill="none" />
      {[
        [36, 46], [44, 62], [116, 56], [104, 72],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="3" fill="#E8A33D" />
      ))}

      {/* Ivory gardenia blossoms */}
      {[
        [76, 84, 18],
        [108, 118, 15],
      ].map(([cx, cy, r], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r={r} fill="#FBF2DF" stroke="#D1B27A" strokeWidth="0.9" />
          <circle cx={cx} cy={cy} r={r * 0.62} fill="#F2DEC0" stroke="#C9A24B" strokeWidth="0.7" />
          <circle cx={cx} cy={cy} r={r * 0.28} fill="#E69A28" />
        </g>
      ))}

      {/* Crimson royal roses */}
      {[
        [52, 120, 22],
        [82, 134, 17],
        [44, 88, 13],
      ].map(([cx, cy, r], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r={r} fill={`url(#${rose})`} />
          <circle cx={cx} cy={cy} r={r * 0.66} fill="none" stroke="#F08A95" strokeOpacity="0.28" strokeWidth="1.4" />
          <circle cx={cx} cy={cy} r={r * 0.34} fill="#5C050F" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Ornate brass pedestal diya resting beside the arch with rose petals and warm flame reflection.
 */
export function BrassPedestalDiya({ className = '', animate = true, seed = 1 }) {
  const uid = useId().replace(/:/g, '');
  const brass = `p-diya-br-${uid}`;
  const glow = `p-diya-gl-${uid}`;
  const flame = `p-diya-fl-${uid}`;
  const dur = 1.15 + seed * 0.12;

  /* The aura and the flame are pictures of their own, under and over the lamp, so that they breathe
     and flicker on the GPU without the lamp being redrawn every frame. The flame's picture is the box
     round it (x 65–85, y 44–86), flickering from the middle of its base. */
  return (
    <div className={`relative ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 150 150"
        className={`absolute inset-0 h-full w-full ${animate ? 'amb amb-glow' : ''}`}
        style={animate ? { '--dur': `${dur * 2}s` } : undefined}
      >
        <defs>
          <radialGradient id={glow} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#FFF7C8" stopOpacity="0.95" />
            <stop offset="32%" stopColor="#FFBC47" stopOpacity="0.52" />
            <stop offset="72%" stopColor="#DE6112" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#DE6112" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Warm aura */}
        <circle cx="75" cy="62" r="52" fill={`url(#${glow})`} />
      </svg>
    <svg viewBox="0 0 150 150" className="relative block h-auto w-full">
      <defs>
        <linearGradient id={brass} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#7C520D" />
          <stop offset="35%" stopColor="#F5DC87" />
          <stop offset="68%" stopColor="#C99628" />
          <stop offset="100%" stopColor="#613D07" />
        </linearGradient>
        <linearGradient id={flame} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#E6600E" />
          <stop offset="45%" stopColor="#FFB838" />
          <stop offset="85%" stopColor="#FFF3B8" />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>
      </defs>

      {/* Reflective floor gold pool */}
      <ellipse cx="75" cy="136" rx="46" ry="8" fill="#E89D32" fillOpacity="0.22" />
      <ellipse cx="75" cy="134" rx="28" ry="4.5" fill="#7B4C0B" fillOpacity="0.65" />

      {/* Turned brass pedestal base & stem */}
      <path d="M48 134 C56 124, 94 124, 102 134 Z" fill={`url(#${brass})`} />
      <rect x="68" y="114" width="14" height="14" rx="3" fill={`url(#${brass})`} />
      <ellipse cx="75" cy="121" rx="11" ry="3.2" fill="#FFF1B0" opacity="0.55" />

      {/* Wide saucer cradled with crimson rose petals */}
      <path d="M28 96 C32 115, 118 115, 122 96 Z" fill={`url(#${brass})`} />
      <ellipse cx="75" cy="96" rx="47" ry="6.5" fill="#6F440B" stroke="#F7DE8A" strokeWidth="1.2" />
      {[
        [44, 96, 6], [56, 98, 5.5], [96, 97, 6], [107, 95, 5],
      ].map(([cx, cy, r], i) => (
        <ellipse key={i} cx={cx} cy={cy} rx={r} ry={r * 0.52} fill={i % 2 ? '#B5172A' : '#E66875'} />
      ))}

      {/* Inner small oil cup */}
      <path d="M60 88 C62 97, 88 97, 90 88 Z" fill={`url(#${brass})`} />
      <ellipse cx="75" cy="88" rx="15" ry="3.2" fill="#633A08" stroke="#FCE59B" strokeWidth="0.9" />

    </svg>
      {/* Flame, flickering from its base */}
      <svg
        viewBox="65 44 20 42"
        className={`absolute overflow-visible ${animate ? 'amb amb-flame' : ''}`}
        style={{ left: '43.333%', top: '29.333%', width: '13.333%', height: '28%', ...(animate && { '--dur': `${dur}s` }) }}
      >
        <path d="M0 0 C-10 -9, -8 -24, 0 -42 C8 -24, 10 -9, 0 0 Z" transform="translate(75 86)" fill={`url(#${flame})`} />
      </svg>
      {/* Its white heart, still */}
      <svg viewBox="0 0 150 150" className="absolute inset-0 h-full w-full">
        <path d="M0 -3 C-4 -8, -3 -15, 0 -22 C3 -15, 4 -8, 0 -3 Z" transform="translate(75 86)" fill="#FFFDF6" />
      </svg>
    </div>
  );
}

/**
 * Polished reflective burgundy hall floor with scattered flower petals across the base.
 */
export function HallFloor({ className = '' }) {
  const petals = [
    ['10%', '62%', -18, '#B81C2E'],
    ['16%', '76%', 24, '#E87722'],
    ['24%', '54%', 12, '#A91727'],
    ['74%', '56%', -22, '#B81C2E'],
    ['83%', '74%', 16, '#E89B32'],
    ['89%', '58%', -12, '#A91727'],
  ];
  return (
    <div className={`pointer-events-none overflow-hidden ${className}`} aria-hidden="true">
      {/* Mirror sheen under the carved ivory arch plinth */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(18,1,4,0.86) 0%, rgba(74,10,20,0.82) 32%, rgba(44,4,10,0.96) 100%)',
        }}
      />
      <div
        className="absolute inset-x-[12%] top-0 h-[55%]"
        style={{
          background:
            'radial-gradient(ellipse 65% 95% at 50% 0%, rgba(252,226,166,0.24) 0%, rgba(212,175,55,0.08) 52%, transparent 80%)',
        }}
      />
      {/* Thin horizon plinth glow */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/65 to-transparent" />
      {petals.map(([left, top, rot, color], i) => (
        <svg
          key={i}
          viewBox="0 0 18 10"
          className="absolute h-2.5 w-4 opacity-85"
          style={{ left, top, transform: `rotate(${rot}deg)` }}
        >
          <path d="M1 5 Q9 0 17 5 Q9 10 1 5 Z" fill={color} />
        </svg>
      ))}
    </div>
  );
}

