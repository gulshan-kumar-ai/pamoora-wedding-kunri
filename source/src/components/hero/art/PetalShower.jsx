import { useMemo } from 'react';
import { seeded } from '../../layout/random';

const COLORS = [
  ['#C83A52', '#F08898'],
  ['#D94B64', '#F6A5B2'],
  ['#E89224', '#F9C95A'],
  ['#B8253A', '#E6687A'],
];

/**
 * Gentle rose and marigold petals drifting along the outer flanks of the scene
 * so the central couple names and Ganesh Ji remain completely unobstructed.
 */
export default function PetalShower({ count = 6 }) {
  const petals = useMemo(() => {
    const rand = seeded(11);
    return Array.from({ length: count }, (_, idx) => {
      const rightSide = idx % 2 === 1;
      const lane = 3 + rand() * 15;
      return {
        left: rightSide ? 100 - lane : lane,
        size: 7 + rand() * 5,
        duration: 10 + rand() * 5,
        delay: rand() * 4.5,
        sway: (rightSide ? -1 : 1) * (14 + rand() * 22),
        spin: (rand() > 0.5 ? 1 : -1) * (110 + rand() * 160),
        color: COLORS[Math.floor(rand() * COLORS.length)],
      };
    });
  }, [count]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {petals.map((p, i) => (
        <svg
          key={i}
          viewBox="0 0 20 28"
          className="amb amb-petal absolute -top-10"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 1.4,
            animationIterationCount: 'infinite',
            animationFillMode: 'both',
            '--dur': `${p.duration}s`,
            '--delay': `${p.delay}s`,
            '--sway': `${p.sway}px`,
            '--spin': `${p.spin}deg`,
          }}
        >
          <path d="M10 1 C17 6 19 16 10 27 C1 16 3 6 10 1 Z" fill={p.color[0]} />
          <path d="M10 3 C14.5 7 15.5 14 10 22 C7 15 7 8 10 3 Z" fill={p.color[1]} opacity="0.6" />
          <path d="M10 4 C11 12 11 18 10 24" stroke="#000" strokeOpacity="0.1" fill="none" />
        </svg>
      ))}
    </div>
  );
}
