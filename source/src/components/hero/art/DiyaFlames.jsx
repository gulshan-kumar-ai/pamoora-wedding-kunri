import { useCallback, useRef } from 'react';
import LivingDiyaFlame from '../../ui/LivingDiyaFlame';
import { AXIS, FLAMES } from '../heroCamera';

/*
 * Animated living flames & dynamic courtyard lighting for all 8 brass diyas lining the red carpet.
 *
 * Each lamp in FLAMES is `[centre x, tip y, wick foot y]` in courtyard art units:
 * - Coordinates map through `place(left, top, width, height)` inside the transformed courtyard
 *   container so every flame, wick glow, bowl highlight, and marble reflection stays locked across
 *   scrolling, doorway zoom, parallax, and viewport resizing.
 * - LivingDiyaFlame renders 3 independently deforming SVG Bézier flame layers driven by
 *   performance.now() elapsed time — flames burn continuously when the page is completely still.
 */
const BASE_HEIGHT = 55.2;

function CarpetDiya({ x, top, foot, index, place, animate }) {
  const haloRef = useRef(null);
  const rimRef = useRef(null);
  const floorRef = useRef(null);

  const h = foot - top;
  const k = h / BASE_HEIGHT;
  // Perspective attenuation: foreground lamps fuller/brighter, distant lamps naturally softer
  const depthAlpha = Math.min(1, 0.82 + k * 0.18);
  const inward = x < AXIS ? 7 * k : -7 * k;

  // Map LivingDiyaFlame viewBox (-30 -66 60 74), where wick anchors at (0, 0) & resting tip is at -48
  const flameSpan = h * 1.28;
  const unit = flameSpan / 48;
  const svgW = 60 * unit;
  const svgH = 74 * unit;
  const svgLeft = x - 30 * unit;
  const svgTop = foot - 66 * unit + 2 * k;

  // Soft warm core cushion & ambient halo around the brass lamp
  const veilW = 34 * k;
  const veilH = 66 * k;
  const haloSize = 104 * k;
  const rimW = 40 * k;
  const rimH = 16 * k;
  const floorW = 118 * k;
  const floorH = 40 * k;

  const handleIntensity = useCallback(
    (lum) => {
      const f = (lum * depthAlpha).toFixed(3);
      if (haloRef.current) haloRef.current.style.opacity = f;
      if (rimRef.current) rimRef.current.style.opacity = Math.min(1, lum * 0.9 * depthAlpha).toFixed(3);
      if (floorRef.current) floorRef.current.style.opacity = Math.min(1, lum * 0.88 * depthAlpha).toFixed(3);
    },
    [depthAlpha],
  );

  return (
    <span aria-hidden="true">
      {/* 1 · Synchronised golden marble floor & carpet-edge bounce light */}
      <span
        ref={floorRef}
        className="pointer-events-none absolute rounded-full bg-[radial-gradient(closest-side,rgba(255,196,88,0.36)_0%,rgba(242,148,42,0.15)_52%,rgba(242,148,42,0)_100%)]"
        style={{
          ...place(x + inward - floorW / 2, foot + 18 * k - floorH / 2, floorW, floorH),
          opacity: (0.85 * depthAlpha).toFixed(3),
        }}
      />

      {/* 2 · Soft amber courtyard halo */}
      <span
        ref={haloRef}
        className="pointer-events-none absolute rounded-full bg-[radial-gradient(closest-side,rgba(255,222,126,0.44)_0%,rgba(250,176,68,0.18)_48%,rgba(250,176,68,0)_100%)]"
        style={{
          ...place(x - haloSize / 2, foot - 25 * k - haloSize / 2, haloSize, haloSize),
          opacity: depthAlpha.toFixed(3),
        }}
      />

      {/* 3 · Soft luminous core cushion blending painted backdrop glow into flame */}
      <span
        className="pointer-events-none absolute rounded-full bg-[radial-gradient(closest-side,rgba(255,212,110,0.36)_0%,rgba(255,176,64,0.16)_52%,rgba(255,176,64,0)_100%)]"
        style={place(x - veilW / 2, top - 2 * k, veilW, veilH)}
      />

      {/* 4 · Oil basin & brass rim reflection responding to flame flicker */}
      <span
        ref={rimRef}
        className="pointer-events-none absolute rounded-full bg-[radial-gradient(closest-side,rgba(255,232,158,0.56)_0%,rgba(245,168,54,0.24)_56%,rgba(245,168,54,0)_100%)]"
        style={{
          ...place(x - rimW / 2, foot + 2.5 * k - rimH / 2, rimW, rimH),
          opacity: (0.86 * depthAlpha).toFixed(3),
        }}
      />

      {/* 5 · Living 3-layer SVG flame anchored immovably to the wick */}
      <LivingDiyaFlame
        className="absolute max-w-none"
        style={{
          ...place(svgLeft, svgTop, svgW, svgH),
          opacity: Math.min(1, 0.9 + k * 0.1).toFixed(2),
        }}
        animate={animate}
        seed={index * 1.93 + 0.61}
        scaleX={1.08}
        scaleY={1.02}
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
