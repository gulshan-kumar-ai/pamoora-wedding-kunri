/**
 * Shared single-rAF damped-pendulum physics clock for the two sacred hanging temple bells.
 *
 * - Runs completely independent of React state (direct DOM transform updates via subscribers).
 * - Models two slightly detuned natural pendulums (3.85s and 4.35s cycles) with gravity/inertia
 *   so each bell accelerates naturally through bottom-dead-center and slows softly at apexes.
 * - Normal stationary sway: ~±3.2°–4.8°; occasional staggered temple breeze: ~±6.0°–7.5°.
 * - Entrance kick on gate open (~±6.6°) decaying smoothly into calm ambient sway.
 * - Subtle bounded scroll-draft boost when walking toward the temple or returning to top.
 * - Secondary damped pendulum per inner clapper & red pendant (independent inertia & lag).
 * - Auto-pauses when unsubscribed (off-screen / past arch crown) or `document.hidden`.
 * - Plays with the phone's "Reduce Motion" / "Remove animations" on too (Android's battery savers turn
 *   it on by themselves): it is small and stays in its place. See useAmbient.
 */

const listeners = new Set();
let rafId = 0;
let lastPerf = 0;
let lastFrameSent = 0;
let simTime = 0;
let lastScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
let scrollTorque = 0;
let lastScrollDir = 1;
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

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function createBellState(cfg) {
  return {
    ...cfg,
    theta: cfg.initTheta, // degrees
    vel: cfg.initVel, // deg/s
    clapRel: cfg.initClap, // deg relative to bell body
    clapVel: 0,
    prevAccel: 0,
  };
}

const BELLS = {
  left: createBellState({
    omega: (2 * Math.PI) / 3.85,
    damping: 0.24,
    phase: 0.35,
    gustPhase: 9.2,
    clapOmega: (2 * Math.PI) / 0.92,
    clapDamping: 2.6,
    initTheta: -6.8,
    initVel: 3.4,
    initClap: 3.2,
  }),
  right: createBellState({
    omega: (2 * Math.PI) / 4.35,
    damping: 0.23,
    phase: 2.1,
    gustPhase: 10.1,
    clapOmega: (2 * Math.PI) / 0.99,
    clapDamping: 2.75,
    initTheta: 6.2,
    initVel: -2.9,
    initClap: -2.8,
  }),
};

export function triggerBellEntrance() {
  BELLS.left.theta = -6.8;
  BELLS.left.vel = 3.4;
  BELLS.left.clapRel = 3.2;
  BELLS.left.clapVel = -2.4;

  BELLS.right.theta = 6.2;
  BELLS.right.vel = -2.9;
  BELLS.right.clapRel = -2.8;
  BELLS.right.clapVel = 2.1;
}

function stepPhysics(dt) {
  // Clamp & substep for unconditional stability across slow or suspended frames
  const totalDt = Math.min(0.05, Math.max(0.001, dt));
  const substeps = totalDt > 0.022 ? 2 : 1;
  const h = totalDt / substeps;

  if (typeof window !== 'undefined') {
    const y = window.scrollY;
    const dy = y - lastScrollY;
    lastScrollY = y;
    if (Math.abs(dy) > 0.2) {
      lastScrollDir = dy >= 0 ? 1 : -1;
      const impulse = clamp((dy / Math.max(0.008, totalDt)) * 0.0022, -1.35, 1.35);
      scrollTorque = clamp(scrollTorque * Math.exp(-totalDt * 5.0) + impulse * (1 - Math.exp(-totalDt * 14)), -1.8, 1.8);
    } else {
      scrollTorque *= Math.exp(-totalDt * 4.5);
    }
  }

  for (let s = 0; s < substeps; s += 1) {
    simTime += h;

    // Gentle staggered temple breeze envelope (occasional peak ~ every 12.5s, smooth onset & decay)
    for (const side of ['left', 'right']) {
      const b = BELLS[side];
      const w = b.omega;
      const dirSign = side === 'left' ? 1 : -1;

      // Occasional soft raised-cosine wind swell (0..1) swept slightly later onto right bell
      const gustCycle = ((simTime - b.gustPhase) % 13.5 + 13.5) % 13.5;
      const gustEnv = gustCycle < 4.4 ? Math.sin((Math.PI * gustCycle) / 4.4) ** 2 : 0;

      // Steady near-resonant ambient drive (yields ~±3.4°–4.8° calm) + gentle multi-harmonic breeze (~±6.2°–7.5°)
      const calmAmp = 1.0 + 0.16 * Math.sin(simTime * 0.43 + b.phase) + 0.08 * Math.cos(simTime * 0.27 + b.phase * 0.7);
      const baseDrive =
        1.72 * calmAmp * Math.sin(w * simTime + b.phase) +
        0.38 * Math.sin(w * 0.81 * simTime + b.phase * 1.7) +
        0.16 * Math.cos(w * 1.19 * simTime + b.phase * 0.5);
      const gustDrive = gustEnv * 2.15 * Math.sin(w * simTime + b.phase + 0.2);
      const draftDrive = scrollTorque * (1.25 * dirSign + 0.4 * Math.sin(w * simTime));

      // Restoring torque: gravity-proportional omega^2 * sin(theta) ≈ real circular pendulum
      const rad = (b.theta * Math.PI) / 180;
      const restoring = -(w * w) * Math.sin(rad) * (180 / Math.PI);
      const accel = restoring - 2 * b.damping * w * b.vel + (baseDrive + gustDrive + draftDrive) * w * w;

      b.vel += accel * h;
      b.theta = clamp(b.theta + b.vel * h, -8.3, 8.3);

      // Clapper secondary pendulum: gravity tries to pull clapper toward vertical (-theta) while
      // inertia lags behind angular velocity and subtly vibrates independently inside the dome
      const cw2 = b.clapOmega * b.clapOmega;
      const clapTarget = -0.34 * b.theta - 0.16 * (b.vel / w) + 0.45 * Math.sin(simTime * 2.3 + b.phase);
      const clapAccel = cw2 * (clapTarget - b.clapRel) - b.clapDamping * b.clapVel - 0.35 * accel;
      b.clapVel += clapAccel * h;
      b.clapRel = clamp(b.clapRel + b.clapVel * h, -6.5, 6.5);
      b.prevAccel = accel;
    }
  }
}

function notifyAll() {
  listeners.forEach(({ side, fn }) => {
    const b = BELLS[side];
    if (!b) return;
    try {
      fn(b.theta, b.clapRel, b.vel);
    } catch {
      /* isolate subscriber errors */
    }
  });
}

function tick(now) {
  rafId = 0;
  if (listeners.size === 0 || (typeof document !== 'undefined' && document.hidden)) {
    lastPerf = 0;
    return;
  }

  if (!lastFrameSent || now - lastFrameSent >= MIN_FRAME_MS) {
    const dt = lastPerf ? (now - lastPerf) / 1000 : 0.016;
    lastPerf = now;
    lastFrameSent = now;
    stepPhysics(dt);
    notifyAll();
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
 * Subscribe a hanging bell updater `fn(bellAngleDeg, clapperRelAngleDeg, angularVelDegPerSec)`.
 */
export function subscribeBell(side, fn) {
  const entry = { side, fn };
  listeners.add(entry);
  if (typeof window !== 'undefined') {
    const b = BELLS[side];
    if (b) {
      try {
        fn(b.theta, b.clapRel, 0);
      } catch {
        /* noop */
      }
    }
  }
  ensureRunning();

  return () => {
    listeners.delete(entry);
    if (listeners.size === 0 && rafId && typeof window !== 'undefined') {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
      lastPerf = 0;
      lastFrameSent = 0;
    }
  };
}
