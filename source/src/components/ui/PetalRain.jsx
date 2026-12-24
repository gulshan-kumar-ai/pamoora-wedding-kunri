import { useMemo } from 'react';

const PETAL_PATH = 'M5,0 C9,2 10,8 5,16 C0,8 1,2 5,0 Z';
const PETAL_COLORS = ['#E67E22', '#F39C12', '#E05810', '#F4A030', '#CC5500'];

/** Restrained drifting petals behind the garden scene (z-5, never obscuring card typography). */
export default function PetalRain({ count = 7 }) {
  const items = useMemo(() => {
    let seed = 42;
    const r = () => {
      seed = (seed * 1664525 + 1013904223) & 0x7fffffff;
      return seed / 0x7fffffff;
    };

    return Array.from({ length: count }, (_, i) => {
      const drift = (r() - 0.5) * 140;
      const spin = 180 + r() * 320;
      return {
        id: i,
        left: r() * 92 + 4,
        size: 8 + r() * 6,
        dur: 12 + r() * 8,
        delay: r() * 10,
        color: PETAL_COLORS[Math.floor(r() * PETAL_COLORS.length)],
        d: drift,
        dm: drift * 0.42,
        s: spin,
        sm: spin * 0.42,
      };
    });
  }, [count]);

  return (
    <div className="petal-rain pointer-events-none absolute inset-0 z-[5] overflow-hidden" aria-hidden="true">
      {items.map((p) => (
        <svg
          key={p.id}
          className="pf absolute overflow-visible"
          viewBox="0 0 10 16"
          style={{
            left: `${p.left}%`,
            top: 0,
            width: p.size,
            height: 'auto',
            opacity: 0,
            '--d': `${p.d}px`,
            '--dm': `${p.dm}px`,
            '--s': `${p.s}deg`,
            '--sm': `${p.sm}deg`,
            '--dur': `${p.dur}s`,
            '--delay': `${p.delay}s`,
          }}
        >
          <path d={PETAL_PATH} fill={p.color} />
        </svg>
      ))}
    </div>
  );
}
