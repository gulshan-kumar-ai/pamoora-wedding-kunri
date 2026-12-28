/**
 * Shared single-rAF elapsed-time clock for all living diya flames on the site.
 *
 * - Driven strictly by elapsed `performance.now()` time, completely independent of scrolling:
 *   flames burn and sway continuously even when the page is stationary for minutes.
 * - Combines three incommensurate frequency bands with smoothly modulated organic noise:
 *   1. Slow sway (1.2–3.0s cycles) + occasional gentle air breeze bends
 *   2. Medium combustion flicker (250–700ms cycles)
 *   3. Fine upper flame-tip flutter (80–180ms cycles)
 * - Auto-pauses only when 0 flames are subscribed (sections off-screen) or when `document.hidden`.
 * - Plays with the phone's "Reduce Motion" / "Remove animations" on too (Android's battery savers turn
 *   it on by themselves): it is small and stays in its place. See useAmbient.
 * - Throttles smoothly to ~30fps on constrained devices while targeting 60fps elsewhere.
 */

const listeners = new Set();
let rafId = 0;
let lastPerf = 0;
let lastFrameSent = 0;
let lastScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
let breeze = 0;
let visibilityBound = false;

const isBudgetDevice = () => {
  if (typeof navigator === 'undefined') return false;
  const coarse = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;
  const cores = navigator.hardwareConcurrency || 8;
  const mem = navigator.deviceMemory || 8;
  return coarse || cores <= 4 || mem <= 4;
};

// Just under two (or four) screen refreshes: at exactly 33 a refresh that comes a hair early is
// skipped, and an iPhone saving battery (30 refreshes a second) drops to 15
const MIN_FRAME_MS = isBudgetDevice() ? 28 : 15;

function sampleScrollBreeze(dt) {
  if (typeof window === 'undefined') return 0;
  const y = window.scrollY;
  const dy = y - lastScrollY;
  lastScrollY = y;
  // Subtle transient draft on scroll, decaying rapidly back to 0 so stationary burning dominates
  const impulse = Math.max(-0.5, Math.min(0.5, dy * 0.009));
  breeze = breeze * Math.exp(-dt * 4.2) + impulse * (1 - Math.exp(-dt * 12));
  return Math.max(-1.2, Math.min(1.2, breeze));
}

function tick(now) {
  rafId = 0;
  if (listeners.size === 0 || (typeof document !== 'undefined' && document.hidden)) {
    lastPerf = 0;
    return;
  }

  const scrolling = typeof document !== 'undefined' && document.documentElement.classList.contains('is-scrolling');
  if (!scrolling && (!lastFrameSent || now - lastFrameSent >= MIN_FRAME_MS)) {
    const dt = lastPerf ? Math.min(0.05, Math.max(0.001, (now - lastPerf) / 1000)) : 0.016;
    lastPerf = now;
    lastFrameSent = now;

    // Continuous monotonic elapsed time in seconds directly from performance.now()
    const t = now * 0.001;
    const air = sampleScrollBreeze(dt);
    // Gentle courtyard cross-draft over ~7–14s
    const crossDraft = Math.sin(t * 0.49) * 0.42 + Math.sin(t * 1.17 + 0.6) * 0.24;
    const sharedBreeze = crossDraft + air;

    listeners.forEach((fn) => {
      try {
        fn(t, sharedBreeze);
      } catch {
        /* isolate subscriber errors */
      }
    });
  }

  if (listeners.size > 0) {
    rafId = window.requestAnimationFrame(tick);
  }
}

function ensureRunning() {
  if (typeof window === 'undefined') return;
  if (!visibilityBound && typeof document !== 'undefined') {
    visibilityBound = true;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        lastPerf = 0;
        lastFrameSent = 0;
      } else if (listeners.size > 0 && !rafId) {
        lastScrollY = window.scrollY;
        lastPerf = performance.now();
        lastFrameSent = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    });
  }
  if (!rafId && listeners.size > 0 && !document.hidden) {
    lastScrollY = window.scrollY;
    lastPerf = performance.now();
    lastFrameSent = 0;
    rafId = window.requestAnimationFrame(tick);
  }
}

/**
 * Subscribe a flame updater `fn(timeSeconds, sharedBreeze)`.
 * Invokes immediately on subscribe when running so initial frame reflects unique seed phase.
 */
export function subscribeFlame(fn) {
  listeners.add(fn);
  if (typeof window !== 'undefined') {
    try {
      fn(performance.now() * 0.001, 0);
    } catch {
      /* noop */
    }
  }
  ensureRunning();
  return () => {
    listeners.delete(fn);
    if (listeners.size === 0 && rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
      lastPerf = 0;
      lastFrameSent = 0;
    }
  };
}

/**
 * Compute organic three-layer flame kinematics at time `t` for unique `seed`.
 * Target natural parameters:
 * - Height: ±12–18%
 * - Width: ±8–12%
 * - Tip displacement: ±12–20% of flame height (~±5–10° lean)
 * - Brightness: ±8–12%
 * - Cycles: slow sway 1.2–3.0s, medium flicker 250–700ms, fine tip flutter 80–180ms
 */
export function sampleFlameMotion(t, seed = 1, sharedBreeze = 0) {
  // Irrational phase offsets so no two flames ever synchronize
  const p1 = seed * 2.317 + 0.4;
  const p2 = seed * 4.129 + 1.9;
  const p3 = seed * 6.473 + 3.1;
  const p4 = seed * 8.911 + 0.7;

  // 1 · Slow swaying cycles (1.2–3.0s -> ~2.1–5.2 rad/s) + smooth breeze gusts
  const slowSway = Math.sin(t * 2.25 + p1) * 0.56 + Math.sin(t * 3.9 + p2) * 0.44;
  const slowBreath = Math.sin(t * 2.7 + p3) * 0.55 + Math.sin(t * 4.6 + p1) * 0.45;
  // Occasional stronger soft-breeze bend that smoothly swells and recovers
  const gustEnvelope = Math.max(0, Math.sin(t * 0.78 + p4)) ** 3;
  const gust = gustEnvelope * Math.sin(t * 2.6 + p2) * 0.85;

  // 2 · Medium flickering cycles (250–700ms -> ~9–25 rad/s)
  const medFlicker = Math.sin(t * 11.4 + p2) * 0.54 + Math.sin(t * 18.7 + p3) * 0.46;
  const medHeight = Math.sin(t * 13.2 + p4) * 0.58 + Math.sin(t * 21.3 + p1) * 0.42;

  // 3 · Fine flame-tip movement (80–180ms -> ~35–78 rad/s) — concentrated at upper tip/curl
  const fineTip = Math.sin(t * 41.0 + p3) * 0.58 + Math.sin(t * 63.5 + p4) * 0.42;
  const fineCore = Math.sin(t * 37.5 + p1) * 0.55 + Math.sin(t * 58.2 + p2) * 0.45;

  // Height variation: ±15% (range ~0.85 to 1.17)
  const heightScale = 1 + slowBreath * 0.095 + medHeight * 0.055 + fineCore * 0.015;

  // Width variation: ±10% (inversely coupled slightly + mid turbulence)
  const widthScale = 1 - slowBreath * 0.045 + Math.sin(t * 14.8 + p2) * 0.065 + medFlicker * 0.03;

  // Primary lateral lean (±1.0..±1.4 normalized -> ~±5–10° body lean, ±12–20% height tip travel)
  const lean = slowSway * 0.68 + medFlicker * 0.34 + gust * 0.6 + sharedBreeze * 0.36;

  // Upper tip whip / S-curve curvature flex (distinct phase/frequency from lower belly)
  const curl = medFlicker * 0.56 + fineTip * 0.42 + gust * 0.35 + sharedBreeze * 0.18;

  // Independent middle golden body flex (lags slightly behind outer flame tip)
  const midLean = slowSway * 0.58 + Math.sin(t * 10.6 + p2 - 0.35) * 0.28 + gust * 0.48 + sharedBreeze * 0.28;
  const midHeight = 1 + slowBreath * 0.085 + medHeight * 0.048;

  // Independent ivory-white inner core motion & vertical shimmer
  const coreLean = slowSway * 0.38 + Math.sin(t * 13.8 + p1 + 0.5) * 0.22 + fineCore * 0.14 + sharedBreeze * 0.16;
  const coreHeight = 1 + slowBreath * 0.07 + fineCore * 0.045;

  // Brightness fluctuation: ±10% (range ~0.89 to 1.12)
  const intensity =
    1 +
    Math.sin(t * 5.2 + p1) * 0.045 +
    medHeight * 0.042 +
    fineCore * 0.025 +
    gustEnvelope * 0.03;

  return {
    heightScale,
    widthScale,
    lean,
    curl,
    midLean,
    midHeight,
    coreLean,
    coreHeight,
    intensity,
  };
}
