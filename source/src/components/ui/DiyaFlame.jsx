import { useEffect, useId, useRef } from 'react';
import { sampleFlameMotion, subscribeFlame } from './flameClock';

/*
 * Coordinate space for one teardrop flame: viewBox="-26 -64 52 72"
 * (0, 0) is right at the upper wick collar where the base of the flame anchors immovably.
 */

export function buildSheathFlamePath(m) {
  const h = 46.5 * m.heightScale;
  const w = 13.0 * m.widthScale;
  const lean = m.lean * 3.6;
  const curl = m.curl * 2.6;
  const midX = lean * 0.46 + curl * 0.36;
  const neckX = lean * 0.8 + curl * 0.45;
  const tipX = lean + curl * 0.28;

  return [
    `M -2.2 1.2`,
    `C ${(-w).toFixed(2)} ${(-h * 0.13).toFixed(2)}, ${(-w * 0.98 + midX * 0.3).toFixed(2)} ${(-h * 0.42).toFixed(2)}, ${(-w * 0.34 + neckX * 0.85).toFixed(2)} ${(-h * 0.72).toFixed(2)}`,
    `C ${(-w * 0.1 + neckX * 0.94).toFixed(2)} ${(-h * 0.87).toFixed(2)}, ${(tipX - 1.1).toFixed(2)} ${(-h * 0.96).toFixed(2)}, ${tipX.toFixed(2)} ${(-h).toFixed(2)}`,
    `C ${(tipX + 1.1).toFixed(2)} ${(-h * 0.96).toFixed(2)}, ${(w * 0.1 + neckX * 0.94).toFixed(2)} ${(-h * 0.87).toFixed(2)}, ${(w * 0.34 + neckX * 0.85).toFixed(2)} ${(-h * 0.72).toFixed(2)}`,
    `C ${(w * 0.98 + midX * 0.3).toFixed(2)} ${(-h * 0.42).toFixed(2)}, ${w.toFixed(2)} ${(-h * 0.13).toFixed(2)}, 2.2 1.2`,
    `Q 0 2.4, -2.2 1.2 Z`,
  ].join(' ');
}

export function buildOuterFlamePath(m) {
  const h = 44 * m.heightScale;
  const w = 10.2 * m.widthScale;
  const lean = m.lean * 3.6;
  const curl = m.curl * 2.6;
  const midX = lean * 0.46 + curl * 0.36;
  const neckX = lean * 0.8 + curl * 0.45;
  const tipX = lean + curl * 0.28;

  return [
    `M -1.5 0.6`,
    `C ${(-w).toFixed(2)} ${(-h * 0.13).toFixed(2)}, ${(-w * 0.98 + midX * 0.3).toFixed(2)} ${(-h * 0.42).toFixed(2)}, ${(-w * 0.33 + neckX * 0.85).toFixed(2)} ${(-h * 0.72).toFixed(2)}`,
    `C ${(-w * 0.09 + neckX * 0.94).toFixed(2)} ${(-h * 0.87).toFixed(2)}, ${(tipX - 0.65).toFixed(2)} ${(-h * 0.96).toFixed(2)}, ${tipX.toFixed(2)} ${(-h).toFixed(2)}`,
    `C ${(tipX + 0.65).toFixed(2)} ${(-h * 0.96).toFixed(2)}, ${(w * 0.09 + neckX * 0.94).toFixed(2)} ${(-h * 0.87).toFixed(2)}, ${(w * 0.33 + neckX * 0.85).toFixed(2)} ${(-h * 0.72).toFixed(2)}`,
    `C ${(w * 0.98 + midX * 0.3).toFixed(2)} ${(-h * 0.42).toFixed(2)}, ${w.toFixed(2)} ${(-h * 0.13).toFixed(2)}, 1.5 0.6`,
    `Q 0 1.6, -1.5 0.6 Z`,
  ].join(' ');
}

export function buildMidFlamePath(m) {
  const h = 34 * m.heightScale;
  const w = 6.7 * m.widthScale;
  const lean = m.lean * 2.5;
  const curl = m.curl * 1.5;
  const midX = lean * 0.45 + curl * 0.25;
  const tipX = lean * 0.9 + curl * 0.25;

  return [
    `M -0.9 -1.2`,
    `C ${(-w).toFixed(2)} ${(-h * 0.16).toFixed(2)}, ${(-w * 0.88 + midX * 0.35).toFixed(2)} ${(-h * 0.48).toFixed(2)}, ${(tipX - 0.45).toFixed(2)} ${(-h * 0.95).toFixed(2)}`,
    `Q ${tipX.toFixed(2)} ${(-h - 1.2).toFixed(2)}, ${(tipX + 0.45).toFixed(2)} ${(-h * 0.95).toFixed(2)}`,
    `C ${(w * 0.88 + midX * 0.35).toFixed(2)} ${(-h * 0.48).toFixed(2)}, ${w.toFixed(2)} ${(-h * 0.16).toFixed(2)}, 0.9 -1.2`,
    `Q 0 -0.2, -0.9 -1.2 Z`,
  ].join(' ');
}

export function buildCoreFlamePath(m) {
  const h = 21 * m.heightScale;
  const w = 3.85 * m.widthScale;
  const lean = m.lean * 1.2;
  const tipX = lean * 0.72 + m.curl * 0.5;

  return [
    `M -0.6 -2.4`,
    `C ${(-w).toFixed(2)} ${(-h * 0.22 - 2.4).toFixed(2)}, ${(-w * 0.75 + lean * 0.25).toFixed(2)} ${(-h * 0.56 - 2.4).toFixed(2)}, ${tipX.toFixed(2)} ${(-h - 2.4).toFixed(2)}`,
    `C ${(w * 0.75 + lean * 0.25).toFixed(2)} ${(-h * 0.56 - 2.4).toFixed(2)}, ${w.toFixed(2)} ${(-h * 0.22 - 2.4).toFixed(2)}, 0.6 -2.4`,
    `Q 0 -1.6, -0.6 -2.4 Z`,
  ].join(' ');
}

const STATIC_REST = { heightScale: 1, widthScale: 1, lean: 0.1, curl: 0.06, intensity: 1 };
const INITIAL_SHEATH = buildSheathFlamePath(STATIC_REST);
const INITIAL_OUTER = buildOuterFlamePath(STATIC_REST);
const INITIAL_MID = buildMidFlamePath(STATIC_REST);
const INITIAL_CORE = buildCoreFlamePath(STATIC_REST);

/**
 * Reusable vector gradient definitions for inline SVG-embedded DiyaFlameGroup instances.
 */
export function DiyaFlameDefs({ prefix }) {
  return (
    <>
      <radialGradient id={`${prefix}-halo`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#FFF0B8" stopOpacity="0.62" />
        <stop offset="0.38" stopColor="#FFAF38" stopOpacity="0.28" />
        <stop offset="0.72" stopColor="#E66412" stopOpacity="0.09" />
        <stop offset="1" stopColor="#E66412" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${prefix}-wick-glow`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#FFF7D4" stopOpacity="0.82" />
        <stop offset="0.45" stopColor="#FFBF48" stopOpacity="0.34" />
        <stop offset="1" stopColor="#E66412" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${prefix}-sheath`} cx="0.5" cy="0.62" r="0.54">
        <stop offset="0" stopColor="#FF9624" stopOpacity="0.46" />
        <stop offset="0.55" stopColor="#F06A14" stopOpacity="0.26" />
        <stop offset="1" stopColor="#E65808" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${prefix}-outer`} x1="0.5" y1="1" x2="0.5" y2="0">
        <stop offset="0" stopColor="#C8460A" stopOpacity="0.78" />
        <stop offset="0.16" stopColor="#EC6B14" stopOpacity="0.92" />
        <stop offset="0.5" stopColor="#FFB034" stopOpacity="0.9" />
        <stop offset="0.82" stopColor="#FFE17A" stopOpacity="0.78" />
        <stop offset="1" stopColor="#FFF2B8" stopOpacity="0.44" />
      </linearGradient>
      <linearGradient id={`${prefix}-mid`} x1="0.5" y1="1" x2="0.5" y2="0">
        <stop offset="0" stopColor="#FFBA38" stopOpacity="0.9" />
        <stop offset="0.55" stopColor="#FFE78C" stopOpacity="0.96" />
        <stop offset="1" stopColor="#FFF7D2" stopOpacity="0.76" />
      </linearGradient>
      <linearGradient id={`${prefix}-core`} x1="0.5" y1="1" x2="0.5" y2="0">
        <stop offset="0" stopColor="#FFE89E" stopOpacity="0.9" />
        <stop offset="0.35" stopColor="#FFFFFF" stopOpacity="0.98" />
        <stop offset="0.82" stopColor="#FFFDF2" stopOpacity="0.94" />
        <stop offset="1" stopColor="#FFF5CC" stopOpacity="0.42" />
      </linearGradient>
    </>
  );
}

/**
 * Animated realistic teardrop diya flame `<g>` rooted at `(x, y)` inside any host SVG.
 * Updates DOM paths & luminance directly via `flameClock` with zero React re-renders.
 */
export function DiyaFlameGroup({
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
      sheathRef.current?.setAttribute('d', buildSheathFlamePath(m));
      outerRef.current?.setAttribute('d', buildOuterFlamePath(m));
      midRef.current?.setAttribute('d', buildMidFlamePath(m));
      coreRef.current?.setAttribute('d', buildCoreFlamePath(m));

      const k = Math.max(0.75, Math.min(1.18, m.intensity));
      if (wickGlowRef.current) wickGlowRef.current.style.opacity = (0.85 * k).toFixed(3);
      if (haloRef.current) haloRef.current.style.opacity = (0.82 * k).toFixed(3);
      if (emberRef.current) {
        emberRef.current.setAttribute('cx', (m.lean * 0.14).toFixed(2));
        emberRef.current.setAttribute('opacity', (0.72 * k).toFixed(2));
      }
      intensityCb.current?.(k, m);
    });
  }, [animate, seed]);

  return (
    <g transform={`translate(${x} ${y}) scale(${scaleX} ${scaleY})`} aria-hidden="true">
      {showHalo && <ellipse ref={haloRef} cx="0" cy="-22" rx="22" ry="30" fill={`url(#${prefix}-halo)`} opacity="0.88" />}
      <circle ref={wickGlowRef} cx="0" cy="-5" r="11" fill={`url(#${prefix}-wick-glow)`} opacity="0.9" />
      {showWick && (
        <>
          <path d="M-1.1 3.6 Q-0.8 0 -0.2 -3.4 L0.6 -3.4 Q1.1 0 1.2 3.6 Z" fill="#2A1308" />
          <circle ref={emberRef} cx="0" cy="-3.2" r="1.1" fill="#FF731A" opacity="0.78" />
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
 * Stand-alone reusable `<DiyaFlame />` SVG centered at the wick collar (bottom of the frame).
 */
export default function DiyaFlame({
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
  const prefix = `df-${uid}`;

  return (
    <svg
      viewBox="-26 -60 52 68"
      className={`pointer-events-none select-none overflow-visible ${className}`}
      style={style}
      aria-hidden="true"
    >
      <defs>
        <DiyaFlameDefs prefix={prefix} />
      </defs>
      <DiyaFlameGroup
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
