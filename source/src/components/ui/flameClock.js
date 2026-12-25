/**
 * Shared single-rAF animation clock for every flickering diya flame on the page.
 *
 * - Runs at most one requestAnimationFrame loop across all mounted flames.
 * - Automatically pauses when no flames are subscribed, when the tab is hidden,
 *   or when the visitor prefers reduced motion.
 * - Computes smooth incommensurate multi-frequency flicker per seed plus a subtle
 *   scroll-coupled air breeze (smoothed & bounded so fast scrolls gently stir flames
 *   and settle smoothly back upright).
 */

const listeners = new Set();
let rafId = 0;
let lastNow = 0;
let lastFrameSent = 0;
let simTime = 0;
let lastScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
let breeze = 0;
let visibilityBound = false;

const isBudgetDevice = () => {
  if (typeof navigator === 'undefined') return false;
  const cores = navigator.hardwareConcurrency || 8;
  const mem = navigator.deviceMemory || 8;
  return cores <= 4 || mem <= 3;
};

const MIN_FRAME_MS = isBudgetDevice() ? 33 : 16; // ~30fps on constrained phones, 60fps otherwise

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function sampleScrollBreeze(dt) {
  if (typeof window === 'undefined') return 0;
  const y = window.scrollY;
  const dy = y - lastScrollY;
  lastScrollY = y;
  // Tiny downward scroll creates a gentle upward/sideways draft, clamped subtly
  const impulse = Math.max(-0.45, Math.min(0.45, dy * 0.008));
  breeze = breeze * Math.exp(-dt * 3.8) + impulse * (1 - Math.exp(-dt * 10));
  return Math.max(-1.6, Math.min(1.6, breeze));
}

function tick(now) {
  rafId = 0;
  if (listeners.size === 0 || (typeof document !== 'undefined' && document.hidden) || prefersReducedMotion()) {
    lastNow = 0;
    return;
  }

  if (now - lastFrameSent >= MIN_FRAME_MS) {
    const dt = lastNow ? Math.min(0.06, (now - lastNow) / 1000) : 0.016;
    lastNow = now;
    lastFrameSent = now;
    simTime += dt;

    const air = sampleScrollBreeze(dt);
    // Gentle atmospheric cross-breeze across the courtyard (period ~13s)
    const ambientDraft = Math.sin(simTime * 0.48) * 0.45 + Math.sin(simTime * 1.13) * 0.25;
    const sharedBreeze = ambientDraft + air;

    listeners.forEach((fn) => {
      try {
        fn(simTime, sharedBreeze);
      } catch {
        /* isolate individual callback */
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
        lastNow = 0;
      } else if (listeners.size > 0 && !rafId && !prefersReducedMotion()) {
        lastScrollY = window.scrollY;
        rafId = window.requestAnimationFrame(tick);
      }
    });
  }
  if (!rafId && listeners.size > 0 && !document.hidden && !prefersReducedMotion()) {
    lastScrollY = window.scrollY;
    lastNow = performance.now();
    lastFrameSent = 0;
    rafId = window.requestAnimationFrame(tick);
  }
}

/**
 * Subscribe a flame updater `fn(timeSeconds, sharedBreeze)`.
 * Returns an unsubscribe cleanup function.
 */
export function subscribeFlame(fn) {
  listeners.add(fn);
  ensureRunning();
  return () => {
    listeners.delete(fn);
    if (listeners.size === 0 && rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
      lastNow = 0;
    }
  };
}

/**
 * Compute continuous, non-periodic organic flame kinematics for a given time `t` and lamp `seed`.
 * Returns normalized parameters usable by SVG silhouette paths, lighting halos, and floor reflections.
 */
export function sampleFlameMotion(t, seed = 1, sharedBreeze = 0) {
  // Two irrational-spaced seeds so lamps never align
  const p1 = seed * 2.173;
  const p2 = seed * 3.819 + 1.4;
  const p3 = seed * 5.291 + 0.7;

  // Height (±9–11% variation): overlapping slow breath + rapid combustion flutter
  const hNoise =
    Math.sin(t * 3.1 + p1) * 0.45 +
    Math.sin(t * 7.4 + p2) * 0.34 +
    Math.sin(t * 13.7 + p3) * 0.21;
  const heightScale = 1 + hNoise * 0.095;

  // Width (±5–7% inverse breath + slight tremor)
  const widthScale = 1 - hNoise * 0.045 + Math.sin(t * 9.8 + p2) * 0.025;

  // Lateral lean (~ ±3–6° equivalent tip excursion + occasional gentle breeze swell)
  const breezeSwell = Math.max(0, Math.sin(t * 0.85 + p3)) ** 3 * Math.sin(t * 2.1 + p1) * 0.85;
  const lean =
    Math.sin(t * 2.4 + p2) * 0.44 +
    Math.sin(t * 5.9 + p1) * 0.32 +
    Math.sin(t * 11.3 + p3) * 0.16 +
    breezeSwell * 0.55 +
    sharedBreeze * 0.35;

  // Upper tip curl leads/lags the mid-flame slightly like real hot rising gas
  const curl =
    Math.sin(t * 6.8 + p3 + 0.9) * 0.55 +
    Math.sin(t * 14.2 + p1) * 0.32 +
    sharedBreeze * 0.22;

  // Brightness (±6–9% variation)
  const lumNoise =
    Math.sin(t * 4.3 + p1) * 0.5 +
    Math.sin(t * 10.6 + p2) * 0.35 +
    Math.sin(t * 17.1 + p3) * 0.15;
  const intensity = 1 + lumNoise * 0.075;

  return { heightScale, widthScale, lean, curl, intensity };
}
