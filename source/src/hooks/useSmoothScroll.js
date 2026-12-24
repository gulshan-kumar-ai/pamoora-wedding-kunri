import { useEffect } from 'react';
import Lenis from 'lenis';

let instance = null;
let locked = false;
// Starts Lenis's frame loop again (it rests while nothing scrolls)
let wakeLenis = () => {};
// Until when a scroll the page itself started (a menu jump) is still under way
let guidedUntil = 0;
let endHold = null;

/** True while the page is carrying the guest somewhere (a menu jump), rather than being scrolled by them. */
export const isGuided = () => performance.now() < guidedUntil;

/** Scroll to a y-position (px) using Lenis when active, native scroll otherwise. */
export function scrollToY(y, duration = 1.0) {
  endHold?.();
  guidedUntil = performance.now() + duration * 1000 + 500;
  wakeLenis();
  if (instance) instance.scrollTo(y, { duration });
  else window.scrollTo({ top: y, behavior: 'smooth' });
}

/** Jump to a y-position (px) with no animation, even while scrolling is locked. */
export function jumpToY(y) {
  endHold?.();
  guidedUntil = performance.now() + 300;
  wakeLenis();
  if (instance) instance.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo({ top: y, behavior: 'instant' });
}

/** Page offset of a section by id, or null if it isn't on the page. */
export function sectionY(id) {
  const el = document.getElementById(id);
  if (!el) return null;
  // Centre the card in the visible area above the dock (~56 px), keeping at least 12 px headroom.
  if (id === 'invitation') {
    const rect = el.getBoundingClientRect();
    const dock = 56;
    const avail = window.innerHeight - dock;
    const topPad = Math.max(12, Math.round((avail - rect.height) / 2));
    return Math.max(0, rect.top + window.scrollY - topPad);
  }
  return Math.max(0, el.getBoundingClientRect().top + window.scrollY);
}

export function scrollToSection(id, { immediate = false } = {}) {
  const y = sectionY(id);
  if (y == null) return;
  if (immediate) jumpToY(y);
  else scrollToY(y, 0.9);
}

const SCROLL_KEYS = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '];

/**
 * Glide to a y-position (px) and hold the page there until the returned function is called. The menu
 * still works: a jump from it ends the hold. The scrollbar stays, so nothing on the page shifts.
 */
export function holdPageAt(y, glideMs = 700) {
  endHold?.();
  const root = document.documentElement;
  const touch = window.matchMedia('(pointer: coarse)').matches;
  const block = (e) => e.cancelable && e.preventDefault();
  const blockKeys = (e) => {
    if (!SCROLL_KEYS.includes(e.key) || e.target.closest?.('button, a, input, textarea, select, [role="button"]')) return;
    e.preventDefault();
  };
  const opts = { passive: false, capture: true };
  window.addEventListener('wheel', block, opts);
  window.addEventListener('touchmove', block, opts);
  window.addEventListener('keydown', blockKeys, true);
  instance?.stop();
  // Ends a flick still running on a phone (its scrollbar takes no room, so nothing shifts)
  if (touch) root.style.overflow = 'hidden';

  const from = window.scrollY;
  let start = 0;
  let frame = 0;
  const step = (now) => {
    start = start || now;
    const k = Math.min(1, (now - start) / glideMs);
    const at = from + (y - from) * (1 - (1 - k) ** 3);
    if (Math.abs(window.scrollY - at) > 0.5) window.scrollTo({ top: at, behavior: 'instant' });
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);

  const end = () => {
    if (endHold !== end) return;
    endHold = null;
    cancelAnimationFrame(frame);
    window.removeEventListener('wheel', block, opts);
    window.removeEventListener('touchmove', block, opts);
    window.removeEventListener('keydown', blockKeys, true);
    if (touch && !locked) root.style.overflow = '';
    if (instance && !locked) {
      instance.start();
      instance.scrollTo(window.scrollY, { immediate: true, force: true });
    }
  };
  endHold = end;
  return end;
}

/** Freeze page scrolling (used while the opening doors are closed). */
export function lockScroll(lock) {
  locked = lock;
  document.documentElement.style.overflow = lock ? 'hidden' : '';
  document.body.style.overflow = lock ? 'hidden' : '';
  if (instance) {
    if (lock) instance.stop();
    else instance.start();
  }
}

/**
 * Inertial smooth scrolling for the whole page.
 * Lenis drives native window scroll, so Framer Motion's useScroll keeps working.
 * Skipped when the visitor prefers reduced motion.
 */
export function useSmoothScroll() {
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const narrowScreen = window.matchMedia('(max-width: 767px)').matches;

    if (reducedMotion || coarsePointer || narrowScreen) return undefined;

    const lenis = new Lenis({
      lerp: 0.16,
      smoothWheel: true,
      wheelMultiplier: 1.25,
      touchMultiplier: 1.4,
    });
    instance = lenis;
    if (locked) lenis.stop();

    // Lenis needs a call on every frame while it eases the page, but only then: a loop that ran for
    // ever would have the browser prepare a frame 60 times a second for nothing. It wakes on the
    // wheel (and on scrollToY / jumpToY) and rests once the page has stood still for a few frames.
    let frame = 0;
    let still = 0;
    const raf = (time) => {
      lenis.raf(time);
      still = lenis.isScrolling ? 0 : still + 1;
      frame = still > 8 ? 0 : requestAnimationFrame(raf);
    };
    const wake = () => {
      still = 0;
      if (frame) return;
      lenis.time = 0; // the first frame back counts no time, so the easing carries on from where it is
      frame = requestAnimationFrame(raf);
    };
    wakeLenis = wake;
    window.addEventListener('wheel', wake, { passive: true });
    wake();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('wheel', wake);
      wakeLenis = () => {};
      lenis.destroy();
      instance = null;
    };
  }, []);
}
