import { useId } from 'react';
import { seeded } from '../layout/random';
import { BrassBell, GoldGradient, MarigoldDefs, bloom } from '../ui/Marigold';

/* The setting around the opening doors' card: warm lamplight, and strings of marigolds hanging at
   either side. Everything here is drawn and moved by CSS alone, so the doors written into the page at
   build time look and move the same before the page's script arrives. */

const rnd = seeded(83);

/* The strings at each side, from the outer edge in. Each has its own length, sway and timing, so no two
   swing together; the inner ones show only where there is room (sm: tablets, lg: laptops). */
const SIDE = [
  { at: '0.8%', flowers: 17, show: '' },
  { at: '3.8%', flowers: 12, show: 'hidden sm:block' },
  { at: '6.6%', flowers: 14, show: 'hidden lg:block' },
];
const STRINGS = ['left', 'right'].flatMap((side) =>
  SIDE.map((s, i) => ({
    side,
    ...s,
    // the two sides are not mirror images: lengths and rhythm differ a little
    flowers: s.flowers + (side === 'right' ? [-2, 2, -1][i] : 0),
    dur: 9.2 + rnd() * 4.4,
    delay: -rnd() * 12,
    amp: 0.32 + rnd() * 0.42,
    kinds: Array.from({ length: 24 }, () => ['orange', 'gold', 'saffron', 'orange'][Math.floor(rnd() * 4)]),
    turns: Array.from({ length: 24 }, () => rnd() * 360),
  })),
);

const STEP = 15.5; // between flowers on a string, in its own units (24 wide)

/** One string of marigolds, sharing defs with the other strings in HangingStrings. */
function MarigoldString({ flowers, kinds, turns, defsId }) {
  const id = `gate-str-${useId().replace(/:/g, '')}`;
  const height = 8 + flowers * STEP + 24;
  return (
    <svg viewBox={`0 0 24 ${height}`} className="block h-auto w-full overflow-visible" aria-hidden="true">
      <defs>
        <GoldGradient id={`${id}-brass`} />
      </defs>
      <path d={`M12 0 V${8 + flowers * STEP}`} stroke="#7A1E1E" strokeWidth="1.2" />
      {Array.from({ length: flowers }, (_, k) => {
        const y = 8 + k * STEP;
        return (
          <g key={k}>
            {bloom(defsId, { x: 12, y, r: 8.6, kind: kinds[k], turn: turns[k] })}
            {k % 5 === 4 && <circle cx="12" cy={y + STEP / 2} r="2.4" fill={`url(#${id}-brass)`} />}
          </g>
        );
      })}
      <BrassBell x={12} y={6 + flowers * STEP} s={0.78} gold={`${id}-brass`} />
    </svg>
  );
}

/** Strings of marigolds hanging at both sides of the doorway, each swaying slowly from its top. */
export function HangingStrings({ animate = true }) {
  const defsId = `gate-hs-${useId().replace(/:/g, '')}`;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <svg width="0" height="0" className="absolute">
        <defs>
          <MarigoldDefs id={defsId} />
        </defs>
      </svg>
      {STRINGS.map((s, i) => (
        <div
          key={i}
          className={`absolute top-0 w-[15px] sm:w-[19px] lg:w-[23px] ${s.show} ${animate ? 'amb amb-sway' : ''}`}
          style={{
            [s.side]: s.at,
            '--amp': `${s.amp.toFixed(2)}deg`,
            '--dur': `${s.dur.toFixed(2)}s`,
            '--delay': `${s.delay.toFixed(2)}s`,
          }}
        >
          {/* the shadow it casts on the doors behind, a little below and to the side: it hangs clear of them */}
          <div className="sm:drop-shadow-[3px_8px_5px_rgba(18,2,6,0.5)]">
            <MarigoldString flowers={s.flowers} kinds={s.kinds} turns={s.turns} defsId={defsId} />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Warm lamplight: soft illumination behind the landscape envelope with richer vignette darkening at outer edges. */
export function GateLight() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-[62%] bg-[radial-gradient(ellipse_54%_60%_at_50%_0%,rgba(255,210,138,0.14),transparent_72%)]" />
      <div className="gate-halo" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_78%_74%_at_50%_48%,transparent_36%,rgba(12,2,5,0.68)_100%)]" />
    </div>
  );
}

/* The wax seal's edge: a circle pressed a little out of true, as warm wax spreads */
const SEAL_EDGE = (() => {
  const r = seeded(61);
  const f = (v) => v.toFixed(1);
  const n = 22;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const d = 45 + (r() - 0.5) * 4.6;
    return [Math.cos(a) * d, Math.sin(a) * d];
  });
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const start = mid(pts[n - 1], pts[0]);
  return `M${f(start[0])} ${f(start[1])}${pts
    .map((p, i) => {
      const m = mid(p, pts[(i + 1) % n]);
      return `Q${f(p[0])} ${f(p[1])} ${f(m[0])} ${f(m[1])}`;
    })
    .join('')}Z`;
})();

/** A crimson wax seal pressed with a gilded Om, holding the closed invitation's band. */
export function GateSeal({ className = '' }) {
  const id = `seal-${useId().replace(/:/g, '')}`;
  const om = { textAnchor: 'middle', dominantBaseline: 'central', fontFamily: "'Noto Serif Devanagari', 'Nirmala UI', serif", fontSize: 34, fontWeight: 600 };
  return (
    <svg viewBox="-50 -50 100 100" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-wax`} cx="0.34" cy="0.28" r="0.82">
          <stop offset="0" stopColor="#C83D4B" />
          <stop offset="0.45" stopColor="#8E1628" />
          <stop offset="0.82" stopColor="#5D0B1A" />
          <stop offset="1" stopColor="#460612" />
        </radialGradient>
        <radialGradient id={`${id}-well`} cx="0.5" cy="0.6" r="0.62">
          <stop offset="0" stopColor="#9A1B2E" />
          <stop offset="1" stopColor="#650B1C" />
        </radialGradient>
        <GoldGradient id={`${id}-gold`} />
      </defs>
      <path d={SEAL_EDGE} fill={`url(#${id}-wax)`} stroke="#3B040E" strokeOpacity="0.65" strokeWidth="0.9" />
      {/* subtle outer organic wax rim sheen */}
      <circle r="37" fill="none" stroke="#F8B4AA" strokeOpacity="0.14" strokeWidth="1.2" transform="translate(-0.5 -0.8)" />
      {/* the pressed well: raised rim lit above and shadowed below */}
      <circle r="31.5" fill={`url(#${id}-well)`} />
      <circle r="31.5" fill="none" stroke="#FFC6B8" strokeOpacity="0.34" strokeWidth="1.35" transform="translate(0 -1)" />
      <circle r="31.5" fill="none" stroke="#280209" strokeOpacity="0.58" strokeWidth="1.6" transform="translate(0 1)" />
      <circle r="27.5" fill="none" stroke={`url(#${id}-gold)`} strokeOpacity="0.5" strokeWidth="0.55" />
      <circle r="25" fill="none" stroke={`url(#${id}-gold)`} strokeWidth="0.95" strokeDasharray="0.1 3.1" strokeLinecap="round" />
      {/* embossed gilded Om */}
      <text {...om} x="0.8" y="2.4" fill="#2A030A" fillOpacity="0.62">ॐ</text>
      <text {...om} x="-0.4" y="0.4" fill="#FFF3CC" fillOpacity="0.58">ॐ</text>
      <text {...om} x="0" y="1" fill={`url(#${id}-gold)`}>ॐ</text>
      {/* gentle directional wax gloss */}
      <ellipse cx="-16" cy="-24" rx="14" ry="5" fill="#FFFFFF" opacity="0.15" transform="rotate(-32 -16 -24)" />
    </svg>
  );
}

/** A gold corner for the invitation's cover: a double rule meeting at a small lotus-diamond. */
export function GateCorner({ className = '' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" stroke="currentColor" aria-hidden="true">
      <path d="M4 38V12M12 4h26" strokeWidth="1.1" />
      <path d="M9 38V17a8 8 0 0 1 8-8h21" strokeWidth="0.6" strokeOpacity="0.7" />
      <path d="M6 1.5L10.5 6L6 10.5L1.5 6Z" strokeWidth="1" />
      <path d="M6 4L8 6L6 8L4 6Z" fill="currentColor" stroke="none" />
      <circle cx="38" cy="4" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="4" cy="38" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

const mrnd = seeded(47);
/* A few motes of gold that drift up once as the invitation opens, each at its own pace, round the card
   (behind it, so none settles on its words like a stray dot) */
const MOTES = Array.from({ length: 7 }, () => ({
  x: 5 + mrnd() * 90,
  y: 30 + mrnd() * 60,
  size: 3 + mrnd() * 2.5,
  dur: 4.2 + mrnd() * 2,
  delay: 0.55 + mrnd() * 1.4,
  dx: (mrnd() - 0.5) * 32,
  dy: 70 + mrnd() * 75,
}));

/** Gold motes across the doorway, which rise and fade once when the card opens (.gate-mote in index.css). */
export function GateMotes() {
  return (
    <div aria-hidden="true" className="gate-motes pointer-events-none absolute inset-0 overflow-hidden">
      {MOTES.map((m, i) => (
        <span
          key={i}
          className="gate-mote"
          style={{
            left: `${m.x.toFixed(1)}%`,
            top: `${m.y.toFixed(1)}%`,
            width: `${m.size.toFixed(1)}px`,
            height: `${m.size.toFixed(1)}px`,
            '--dur': `${m.dur.toFixed(2)}s`,
            '--delay': `${m.delay.toFixed(2)}s`,
            '--dx': `${m.dx.toFixed(1)}px`,
            '--dy': `${(-m.dy).toFixed(1)}px`,
          }}
        />
      ))}
    </div>
  );
}
