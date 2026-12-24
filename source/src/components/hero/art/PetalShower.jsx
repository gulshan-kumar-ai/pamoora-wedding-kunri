import { useMemo } from 'react';
import { seeded } from '../../layout/random';

/**
 * Now and then a rose petal falls: the same painted petals that lie on the carpet, tumbling down the
 * outer flanks so Ganesh Ji and the names stay clear. Each one falls for about half of its cycle and
 * rests unseen for the other half, so only one or two are ever in the air.
 */
export default function PetalShower({ count = 5, narrow = false }) {
  const petals = useMemo(() => {
    const rand = seeded(11);
    return Array.from({ length: count }, (_, i) => {
      const right = i % 2 === 1;
      const lane = narrow ? 0.3 + rand() * 2 : 2 + rand() * 6; // % from the edge: clear of the names
      const cycle = 21 + rand() * 6;
      return {
        edge: right ? 'right' : 'left',
        lane,
        size: (narrow ? 13 : 16) + rand() * 6,
        cycle,
        delay: 0.8 + (cycle * i) / count,
        sway: (right ? -1 : 1) * (narrow ? 2 + rand() * 4 : 10 + rand() * 14),
        turn: (rand() > 0.5 ? 1 : -1) * (150 + rand() * 130),
        tumble: 4.6 + rand() * 2.4,
        art: i % 4,
      };
    });
  }, [count, narrow]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {petals.map((p, i) => (
        <span
          key={i}
          className="amb amb-rose absolute top-0 block"
          style={{ [p.edge]: `${p.lane}%`, '--dur': `${p.cycle}s`, '--delay': `${p.delay}s`, '--sway': `${p.sway}px`, '--spin': `${p.turn}deg` }}
        >
          <span
            className="amb amb-tumble block"
            style={{
              width: p.size,
              height: p.size * 0.6875,
              backgroundImage: 'url(art/hero/petals.webp)',
              backgroundSize: '400% 100%',
              backgroundPosition: `${(p.art * 100) / 3}% 0`,
              '--dur': `${p.tumble}s`,
            }}
          />
        </span>
      ))}
    </div>
  );
}
