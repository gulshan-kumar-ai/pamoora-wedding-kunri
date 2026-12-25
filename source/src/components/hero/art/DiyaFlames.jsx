import { useCallback, useRef } from 'react';
import DiyaFlame from '../../ui/DiyaFlame';
import { AXIS, FLAMES } from '../heroCamera';

/*
 * Animated realistic flames & dynamic golden courtyard illumination for every painted brass diya
 * along both sides of the red carpet.
 *
 * Each entry in FLAMES is `[centre x, tip y, wick foot y]` in courtyard art units:
 * - Placed inside the exact transformed courtyard container via `place(left, top, width, height)`,
 *   so flames, bowl reflections, and floor light stay 100% locked during scroll, doorway zoom,
 *   parallax transitions, and viewport resizing.
 * - Behind the animated flame sits a soft amber courtyard-blend cushion that merges any static
 *   painted flame pixels seamlessly into warm wick light with zero duplicate outlines or ghosting.
 */
const BASE_HEIGHT = 55.2;

function CarpetDiya({ x, top, foot, index, place, animate }) {
  const haloRef = useRef(null);
  const rimRef = useRef(null);
  const floorRef = useRef(null);

  const h = foot - top;
  const k = h / BASE_HEIGHT;
  // Subtle perspective luminance: foreground lamps slightly warmer/brighter, distant lamps softer
  const depthAlpha = Math.min(1, 0.78 + k * 0.22);
  const inward = x < AXIS ? 7 * k : -7 * k;

  // Map DiyaFlame viewBox (-26 -60 52 68), where wick base sits at (0, 0) & resting flame reaches -44
  const flameSpan = h * 1.16;
  const unit = flameSpan / 44;
  const svgW = 52 * unit;
  const svgH = 68 * unit;
  const svgLeft = x - 26 * unit;
  const svgTop = foot - 60 * unit + 2 * k;

  // Cushion directly over painted flame footprint to eliminate static duplicate edges when swaying
  const veilW = 34 * k;
  const veilH = 68 * k;

  // Warm ambient aura + concentrated bowl rim reflection + polished marble/carpet edge reflection
  const haloSize = 98 * k;
  const rimW = 38 * k;
  const rimH = 15 * k;
  const floorW = 112 * k;
  const floorH = 38 * k;

  const handleIntensity = useCallback(
    (lum) => {
      const f = (lum * depthAlpha).toFixed(3);
      if (haloRef.current) haloRef.current.style.opacity = f;
      if (rimRef.current) rimRef.current.style.opacity = Math.min(1, lum * 0.86 * depthAlpha).toFixed(3);
      if (floorRef.current) floorRef.current.style.opacity = Math.min(1, lum * 0.84 * depthAlpha).toFixed(3);
    },
    [depthAlpha],
  );

  return (
    <span aria-hidden="true">
      {/* 1 · Soft golden marble floor & carpet-edge bounce reflection below the brass bowl */}
      <span
        ref={floorRef}
        className="pointer-events-none absolute rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,196,88,0.34)_0%,rgba(242,148,42,0.14)_48%,transparent_74%)]"
        style={{
          ...place(x + inward - floorW / 2, foot + 18 * k - floorH / 2, floorW, floorH),
          opacity: (0.82 * depthAlpha).toFixed(3),
        }}
      />

      {/* 2 · Soft amber halo surrounding wick & lamp upper courtyard */}
      <span
        ref={haloRef}
        className="pointer-events-none absolute rounded-full bg-[radial-gradient(circle,rgba(255,222,126,0.42)_0%,rgba(250,176,68,0.16)_44%,transparent_72%)]"
        style={{
          ...place(x - haloSize / 2, foot - 24 * k - haloSize / 2, haloSize, haloSize),
          opacity: depthAlpha.toFixed(3),
        }}
      />

      {/* 3 · Soft luminous core blend cushion preventing ghosting from baked flame stroke */}
      <span
        className="pointer-events-none absolute rounded-full bg-[radial-gradient(ellipse_at_50%_62%,rgba(255,212,110,0.42)_0%,rgba(255,176,64,0.18)_46%,transparent_74%)]"
        style={place(x - veilW / 2, top - 4 * k, veilW, veilH)}
      />

      {/* 4 · Oil basin sheen & brass lip metallic catchlight */}
      <span
        ref={rimRef}
        className="pointer-events-none absolute rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,232,158,0.52)_0%,rgba(245,168,54,0.22)_52%,transparent_78%)]"
        style={{
          ...place(x - rimW / 2, foot + 2.5 * k - rimH / 2, rimW, rimH),
          opacity: (0.84 * depthAlpha).toFixed(3),
        }}
      />

      {/* 5 · Organic layered SVG teardrop flame locked to the wick */}
      <DiyaFlame
        className="absolute max-w-none"
        style={{
          ...place(svgLeft, svgTop, svgW, svgH),
          opacity: Math.min(1, 0.88 + k * 0.12).toFixed(2),
        }}
        animate={animate}
        seed={index * 1.37 + 0.8}
        showHalo={false}
        onIntensity={animate ? handleIntensity : undefined}
      />
    </span>
  );
}

export default function DiyaFlames({ place, animate }) {
  return FLAMES.map(([x, top, foot], i) => (
    <CarpetDiya key={x} x={x} top={top} foot={foot} index={i} place={place} animate={animate} />
  ));
}
