import { useMemo } from 'react';
import ArtBoard from '../../layout/ArtBoard';
import { BoardPiece, CAN_LIFT } from '../../layout/BoardPiece';
import { seeded } from '../../layout/random';

/** Placeholder: twilight sky with stars, crescent moon and rising sky lanterns. `small`: phones,
 * which show only the middle of the sky (x 510…930) and twinkle its stars in a few groups. */
export default function DuskSkyArt({ animate = true, small = false }) {
  const stars = useMemo(() => {
    const rand = seeded(31);
    return Array.from({ length: 40 }, () => ({
      x: rand() * 1440,
      y: rand() ** 1.6 * 360,
      r: 0.5 + rand() * 1.2,
      d: (2.4 + rand() * 4).toFixed(1),
      delay: (rand() * 4).toFixed(1),
    }));
  }, []);

  const lanterns = small
    ? [[556, 0], [884, 8], [612, 16]]
    : [[260, 0], [430, 6], [1010, 3], [1180, 9], [1320, 12]];

  // Moving parts are small pictures of their own over the sky, so the sky is never redrawn for them
  const lifted = animate && CAN_LIFT;
  const grouped = small && lifted;
  const inGroup = (s) => grouped && s.x > 465 && s.x < 975;
  const star = (s, i, twinkle) => (
    <circle
      key={i}
      cx={s.x}
      cy={s.y}
      r={s.r}
      fill="#FFF6DE"
      opacity="0.68"
      className={twinkle ? 'animate-twinkle' : undefined}
      style={{ animationDuration: `${s.d}s`, animationDelay: `${s.delay}s` }}
    />
  );
  const lantern = (x) => (
    <g transform={`translate(${x} 260)`}>
      <circle r="22" fill="url(#lantern-glow)" />
      <path d="M-6 -8 h12 l2 14 h-16 z" fill="#FFB75E" />
      <rect x="-5" y="6" width="10" height="2" fill="#E67E22" />
    </g>
  );

  return (
    <ArtBoard
      over={
        lifted && (
          <>
            {grouped &&
              [0, 1, 2].map((g) => (
                <BoardPiece
                  key={g}
                  box={[460, 0, 520, 370]}
                  className="animate-twinkle"
                  style={{ animationDuration: `${2.6 + g * 0.9}s`, animationDelay: `${g * 0.7}s` }}
                >
                  {stars.map((s, i) => inGroup(s) && i % 3 === g && star(s, i, false))}
                </BoardPiece>
              ))}
            {lanterns.map(([x, delay], i) => (
              <BoardPiece
                key={x}
                box={[x - 24, 236, 48, 48]}
                className="amb amb-lantern"
                style={{ '--dur': `${26 + i * 4}s`, '--delay': `${delay}s` }}
              >
                {lantern(x)}
              </BoardPiece>
            ))}
          </>
        )
      }
    >
      <defs>
        <linearGradient id="dusk-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#12132E" />
          <stop offset="0.32" stopColor="#2A2350" />
          <stop offset="0.55" stopColor="#5E3462" />
          <stop offset="0.68" stopColor="#B65A5C" />
          <stop offset="0.76" stopColor="#F0985C" />
          <stop offset="1" stopColor="#F7B26E" />
        </linearGradient>
        <radialGradient id="dusk-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFC27A" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FFC27A" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lantern-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFD98A" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFB04A" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1440" height="900" fill="url(#dusk-sky)" />
      <ellipse cx="720" cy="700" rx="760" ry="200" fill="url(#dusk-glow)" />

      {stars.map((s, i) => !inGroup(s) && star(s, i, animate && !small))}

      {/* Crescent moon */}
      <circle cx="1190" cy="120" r="34" fill="#FFF3D1" />
      <circle cx="1206" cy="110" r="30" fill="#1A1838" />
      <circle cx="1190" cy="120" r="70" fill="#FFF3D1" opacity="0.06" />

      {/* Sky lanterns drifting upward */}
      {!lifted &&
        lanterns.map(([x], i) => (
          <g key={x} style={{ transform: `translateY(${-40 + i * 30}px)`, opacity: 0.9 }}>
            {lantern(x)}
          </g>
        ))}
    </ArtBoard>
  );
}
