import { useEffect, useId, useRef } from 'react';
import { sampleFlameMotion, subscribeFlame } from './flameClock';

/*
 * LivingDiyaFlame — authentic multi-layer oil lamp flame anchored permanently to the wick at (0, 0).
 * viewBox="-30 -66 60 74":
 *   y = 0    is the fixed wick base (never translates or slides).
 *   y = -48  is the resting outer tip (~48 SVG units nominal height).
 *
 * Three independently deformed Bézier layers:
 *   1. Outer Flame (+ translucent amber sheath): orange-amber outer edges & flexible pointed tip (±12–20% height excursion)
 *   2. Middle Flame: rich golden-yellow curved teardrop body with continuous organic curvature waves
 *   3. Inner Core: incandescent ivory-white concentrated glow near the wick with subtle independent motion
 */

const BASE_H = 48;

export function buildSheathPath(m) {
  const h = (BASE_H + 3) * m.heightScale;
  const w = 13.6 * m.widthScale;
  const tipX = m.lean * 7.8 + m.curl * 3.8;
  const neckX = m.lean * 5.2 + m.curl * 3.4;
  const waistX = m.lean * 2.4 + m.curl * 1.1;

  return [
    'M -2.2 1.2',
    `C ${(-w).toFixed(1)} ${(-h * 0.14).toFixed(1)}, ${(-w * 0.96 + waistX).toFixed(1)} ${(-h * 0.42).toFixed(1)}, ${(-w * 0.34 + neckX).toFixed(1)} ${(-h * 0.72).toFixed(1)}`,
    `C ${(-w * 0.11 + neckX * 1.04).toFixed(1)} ${(-h * 0.87).toFixed(1)}, ${(tipX - 1.1).toFixed(1)} ${(-h * 0.96).toFixed(1)}, ${tipX.toFixed(1)} ${(-h).toFixed(1)}`,
    `C ${(tipX + 1.1).toFixed(1)} ${(-h * 0.96).toFixed(1)}, ${(w * 0.11 + neckX * 1.04).toFixed(1)} ${(-h * 0.87).toFixed(1)}, ${(w * 0.34 + neckX).toFixed(1)} ${(-h * 0.72).toFixed(1)}`,
    `C ${(w * 0.96 + waistX).toFixed(1)} ${(-h * 0.42).toFixed(1)}, ${w.toFixed(1)} ${(-h * 0.14).toFixed(1)}, 2.2 1.2`,
    'Q 0 2.5, -2.2 1.2 Z',
  ].join(' ');
}

export function buildOuterFlamePath(m) {
  const h = BASE_H * m.heightScale;
  const w = 10.6 * m.widthScale;
  const tipX = m.lean * 7.4 + m.curl * 3.6;
  const neckX = m.lean * 4.9 + m.curl * 3.2;
  const waistX = m.lean * 2.2 + m.curl * 0.95;
  // Asymmetric curve tension: leaning flame stretches convex edge & softens concave edge
  const swayBias = Math.max(-1.6, Math.min(1.6, m.lean + m.curl * 0.5));

  return [
    'M -1.6 0.6',
    `C ${(-w * (1 - swayBias * 0.06)).toFixed(1)} ${(-h * 0.13).toFixed(1)}, ${(-w * 0.94 + waistX).toFixed(1)} ${(-h * 0.42).toFixed(1)}, ${(-w * 0.32 + neckX).toFixed(1)} ${(-h * 0.72).toFixed(1)}`,
    `C ${(-w * 0.08 + neckX * 1.05).toFixed(1)} ${(-h * 0.87).toFixed(1)}, ${(tipX - 0.6).toFixed(1)} ${(-h * 0.96).toFixed(1)}, ${tipX.toFixed(1)} ${(-h).toFixed(1)}`,
    `C ${(tipX + 0.6).toFixed(1)} ${(-h * 0.96).toFixed(1)}, ${(w * 0.08 + neckX * 1.05).toFixed(1)} ${(-h * 0.87).toFixed(1)}, ${(w * 0.32 + neckX).toFixed(1)} ${(-h * 0.72).toFixed(1)}`,
    `C ${(w * 0.94 + waistX).toFixed(1)} ${(-h * 0.42).toFixed(1)}, ${(w * (1 + swayBias * 0.06)).toFixed(1)} ${(-h * 0.13).toFixed(1)}, 1.6 0.6`,
    'Q 0 1.6, -1.6 0.6 Z',
  ].join(' ');
}

export function buildMidFlamePath(m) {
  const h = 36 * m.midHeight;
  const w = 7.1 * m.widthScale;
  const tipX = m.midLean * 5.2 + m.curl * 1.7;
  const waistX = m.midLean * 2.1 + m.curl * 0.55;

  return [
    'M -1.0 -1.0',
    `C ${(-w).toFixed(1)} ${(-h * 0.18).toFixed(1)}, ${(-w * 0.85 + waistX).toFixed(1)} ${(-h * 0.5).toFixed(1)}, ${(-w * 0.24 + tipX * 0.82).toFixed(1)} ${(-h * 0.82).toFixed(1)}`,
    `Q ${tipX.toFixed(1)} ${(-h - 1.0).toFixed(1)}, ${(w * 0.24 + tipX * 0.82).toFixed(1)} ${(-h * 0.82).toFixed(1)}`,
    `C ${(w * 0.85 + waistX).toFixed(1)} ${(-h * 0.5).toFixed(1)}, ${w.toFixed(1)} ${(-h * 0.18).toFixed(1)}, 1.0 -1.0`,
    'Q 0 0.1, -1.0 -1.0 Z',
  ].join(' ');
}

export function buildCoreFlamePath(m) {
  const h = 21.5 * m.coreHeight;
  const w = 4.0 * (0.94 + (m.widthScale - 1) * 0.55);
  const tipX = m.coreLean * 3.1 + m.curl * 0.6;
  const waistX = m.coreLean * 1.2;

  return [
    'M -0.65 -2.2',
    `C ${(-w).toFixed(1)} ${(-h * 0.22 - 2.2).toFixed(1)}, ${(-w * 0.72 + waistX).toFixed(1)} ${(-h * 0.58 - 2.2).toFixed(1)}, ${tipX.toFixed(1)} ${(-h - 2.2).toFixed(1)}`,
    `C ${(w * 0.72 + waistX).toFixed(1)} ${(-h * 0.58 - 2.2).toFixed(1)}, ${w.toFixed(1)} ${(-h * 0.22 - 2.2).toFixed(1)}, 0.65 -2.2`,
    'Q 0 -1.4, -0.65 -2.2 Z',
  ].join(' ');
}

const STATIC_REST = {
  heightScale: 1,
  widthScale: 1,
  lean: 0.08,
  curl: 0.04,
  midLean: 0.06,
  midHeight: 1,
  coreLean: 0.04,
  coreHeight: 1,
  intensity: 1,
};

const INITIAL_SHEATH = buildSheathPath(STATIC_REST);
const INITIAL_OUTER = buildOuterFlamePath(STATIC_REST);
const INITIAL_MID = buildMidFlamePath(STATIC_REST);
const INITIAL_CORE = buildCoreFlamePath(STATIC_REST);

/**
 * Shared vector gradient definitions for LivingDiyaFlameGroup hosts.
 */
export function LivingDiyaFlameDefs({ prefix }) {
  return (
    <>
      <radialGradient id={`${prefix}-halo`} cx="0.5" cy="0.52" r="0.5">
        <stop offset="0" stopColor="#FFF0B8" stopOpacity="0.62" />
        <stop offset="0.38" stopColor="#FFAF38" stopOpacity="0.28" />
        <stop offset="0.72" stopColor="#E66412" stopOpacity="0.09" />
        <stop offset="1" stopColor="#E66412" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${prefix}-wick-glow`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#FFF8D8" stopOpacity="0.86" />
        <stop offset="0.45" stopColor="#FFBF48" stopOpacity="0.36" />
        <stop offset="1" stopColor="#E66412" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${prefix}-sheath`} cx="0.5" cy="0.6" r="0.54">
        <stop offset="0" stopColor="#FF8E1F" stopOpacity="0.46" />
        <stop offset="0.56" stopColor="#E65D0C" stopOpacity="0.24" />
        <stop offset="1" stopColor="#D64804" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${prefix}-outer`} x1="0.5" y1="1" x2="0.5" y2="0">
        <stop offset="0" stopColor="#C44106" stopOpacity="0.84" />
        <stop offset="0.16" stopColor="#EC6710" stopOpacity="0.94" />
        <stop offset="0.52" stopColor="#FFAD2E" stopOpacity="0.92" />
        <stop offset="0.84" stopColor="#FFE17A" stopOpacity="0.78" />
        <stop offset="1" stopColor="#FFF2B8" stopOpacity="0.38" />
      </linearGradient>
      <linearGradient id={`${prefix}-mid`} x1="0.5" y1="1" x2="0.5" y2="0">
        <stop offset="0" stopColor="#FFB830" stopOpacity="0.9" />
        <stop offset="0.55" stopColor="#FFE684" stopOpacity="0.96" />
        <stop offset="1" stopColor="#FFF8D6" stopOpacity="0.74" />
      </linearGradient>
      <linearGradient id={`${prefix}-core`} x1="0.5" y1="1" x2="0.5" y2="0">
        <stop offset="0" stopColor="#FFEA9E" stopOpacity="0.9" />
        <stop offset="0.34" stopColor="#FFFFFF" stopOpacity="0.99" />
        <stop offset="0.82" stopColor="#FFFDF2" stopOpacity="0.94" />
        <stop offset="1" stopColor="#FFF5CC" stopOpacity="0.4" />
      </linearGradient>
    </>
  );
}

/**
 * Animated SVG `<g>` flame rooted immovably at wick `(x, y)`.
 * Updates path contours and intensity directly on DOM nodes at 60/30fps with zero React re-renders.
 */
export function LivingDiyaFlameGroup({
  prefix,
  x = 0,
  y = 0,
  scaleX = 1,
  scaleY = 1,
  animate = true,
  seed = 1,
  showWick = true,
  showHalo = true,
  onIntensity,
}) {
  const sheathRef = useRef(null);
  const outerRef = useRef(null);
  const midRef = useRef(null);
  const coreRef = useRef(null);
  const wickGlowRef = useRef(null);
  const haloRef = useRef(null);
  const emberRef = useRef(null);
  const intensityCb = useRef(onIntensity);
  intensityCb.current = onIntensity;

  useEffect(() => {
    if (!animate) {
      sheathRef.current?.setAttribute('d', INITIAL_SHEATH);
      outerRef.current?.setAttribute('d', INITIAL_OUTER);
      midRef.current?.setAttribute('d', INITIAL_MID);
      coreRef.current?.setAttribute('d', INITIAL_CORE);
      if (wickGlowRef.current) wickGlowRef.current.style.opacity = '0.9';
      if (haloRef.current) haloRef.current.style.opacity = '0.88';
      return undefined;
    }

    return subscribeFlame((t, sharedBreeze) => {
      const m = sampleFlameMotion(t, seed, sharedBreeze);
      sheathRef.current?.setAttribute('d', buildSheathPath(m));
      outerRef.current?.setAttribute('d', buildOuterFlamePath(m));
      midRef.current?.setAttribute('d', buildMidFlamePath(m));
      coreRef.current?.setAttribute('d', buildCoreFlamePath(m));

      const k = Math.max(0.76, Math.min(1.18, m.intensity));
      if (wickGlowRef.current) wickGlowRef.current.style.opacity = (0.86 * k).toFixed(3);
      if (haloRef.current) haloRef.current.style.opacity = (0.82 * k).toFixed(3);
      if (sheathRef.current) sheathRef.current.style.opacity = Math.min(1, 0.88 * k).toFixed(3);
      if (emberRef.current) {
        emberRef.current.setAttribute('cx', (m.coreLean * 0.25).toFixed(2));
        emberRef.current.setAttribute('opacity', (0.74 * k).toFixed(2));
      }
      intensityCb.current?.(k, m);
    });
  }, [animate, seed]);

  return (
    <g transform={`translate(${x} ${y}) scale(${scaleX} ${scaleY})`} aria-hidden="true">
      {showHalo && <ellipse ref={haloRef} cx="0" cy="-24" rx="24" ry="32" fill={`url(#${prefix}-halo)`} opacity="0.88" />}
      <circle ref={wickGlowRef} cx="0" cy="-5" r="12" fill={`url(#${prefix}-wick-glow)`} opacity="0.9" />
      {showWick && (
        <>
          <path d="M-1.15 3.6 Q-0.8 0 -0.25 -3.4 L0.6 -3.4 Q1.1 0 1.2 3.6 Z" fill="#2A1308" />
          <circle ref={emberRef} cx="0" cy="-3.2" r="1.15" fill="#FF731A" opacity="0.78" />
        </>
      )}
      <path ref={sheathRef} d={INITIAL_SHEATH} fill={`url(#${prefix}-sheath)`} />
      <path ref={outerRef} d={INITIAL_OUTER} fill={`url(#${prefix}-outer)`} />
      <path ref={midRef} d={INITIAL_MID} fill={`url(#${prefix}-mid)`} />
      <path ref={coreRef} d={INITIAL_CORE} fill={`url(#${prefix}-core)`} />
    </g>
  );
}

/**
 * Stand-alone reusable `<LivingDiyaFlame />` anchored at the wick base `(0, 0)`.
 */
export default function LivingDiyaFlame({
  className = '',
  style,
  animate = true,
  seed = 1,
  scaleX = 1,
  scaleY = 1,
  showWick = true,
  showHalo = true,
  onIntensity,
}) {
  const uid = useId().replace(/:/g, '');
  const prefix = `ldf-${uid}`;

  return (
    <svg
      viewBox="-30 -66 60 74"
      className={`pointer-events-none select-none overflow-visible ${className}`}
      style={style}
      aria-hidden="true"
    >
      <defs>
        <LivingDiyaFlameDefs prefix={prefix} />
      </defs>
      <LivingDiyaFlameGroup
        prefix={prefix}
        x={0}
        y={0}
        scaleX={scaleX}
        scaleY={scaleY}
        animate={animate}
        seed={seed}
        showWick={showWick}
        showHalo={showHalo}
        onIntensity={onIntensity}
      />
    </svg>
  );
}
