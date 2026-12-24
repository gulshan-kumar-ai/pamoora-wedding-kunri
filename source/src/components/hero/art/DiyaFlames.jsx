import { FLAMES } from '../heroCamera';

/*
 * The flames of the diyas beside the carpet. They are cut from the picture itself (the lamps under
 * them are painted unlit), so they stand exactly where they were painted and can really flicker.
 * `place(x, y, width, height)` turns art units into a style box.
 */
const SPRITE = { top: 742.4, foot: 797.6, centre: 516.9, x: 505, y: 738, width: 24, height: 62 };

export default function DiyaFlames({ place, animate }) {
  return FLAMES.map(([x, top, foot], i) => {
    const k = (foot - top) / (SPRITE.foot - SPRITE.top);
    const glow = 92 * k;
    return (
      <span key={x} aria-hidden="true">
        <span
          className={`absolute rounded-full bg-[radial-gradient(circle,rgba(255,226,140,0.46)_0%,rgba(250,196,92,0.15)_45%,transparent_70%)] ${animate ? 'amb amb-glow' : ''}`}
          style={{ ...place(x - glow / 2, top + 26 * k - glow / 2, glow, glow), '--dur': `${3.1 + ((i * 5) % 8) * 0.23}s`, '--delay': `${-i * 0.7}s` }}
        />
        <img
          src="art/hero/flame.webp"
          alt=""
          width={96}
          height={248}
          draggable="false"
          className={`absolute max-w-none select-none ${animate ? 'amb amb-flicker' : ''}`}
          style={{
            ...place(x - (SPRITE.centre - SPRITE.x) * k, top - (SPRITE.top - SPRITE.y) * k, SPRITE.width * k, SPRITE.height * k),
            '--dur': `${3.3 + ((i * 3) % 8) * 0.29}s`,
            '--delay': `${-i * 1.13}s`,
          }}
        />
      </span>
    );
  });
}
