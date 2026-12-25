import { useEffect } from 'react';
import Lenis from 'lenis';
import { CARD_REST_AT, CARD_STICKY_VH } from '../components/invitation/cardBounds';
import { isScrollLocked, lockScroll as setScrollLock, registerScrollController } from './scrollLock';

let instance = null;
// Starts Lenis's frame loop again (it rests while nothing scrolls)
let wakeLenis = () => {};

export const lockScroll = setScrollLock;

/** Scroll to a y-position (px) using Lenis when active, native scroll otherwise. */
export function scrollToY(y, duration = 1.0) {
  wakeLenis();
  if (instance) instance.scrollTo(y, { duration });
  else window.scrollTo({ top: y, behavior: 'smooth' });
}

/** Jump to a y-position (px) with no animation, even while scrolling is locked. */
export function jumpToY(y) {
  wakeLenis();
  if (instance) instance.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo({ top: y, behavior: 'instant' });
}

/** Page offset of a section by id, or null if it isn't on the page. */
export function sectionY(id) {
  const el = document.getElementById(id);
  if (!el) return null;
  // The invitation hangs still while the guest walks up to it: its place on the page is where it is
  // fully open and about to be let go, i.e. where its track ends
  if (id === 'invitation') {
    const track = el.parentElement.getBoundingClientRect();
    const top = parseFloat(getComputedStyle(el).top) || 0;
    const endY = track.bottom + window.scrollY - el.offsetHeight - top;
    // Land right inside the calm reading rest zone (after full top-to-down unroll, with full hold ahead)
    return Math.max(0, Math.round(endY - window.innerHeight * (CARD_STICKY_VH - CARD_REST_AT)));
  }
  return Math.max(0, el.getBoundingClientRect().top + window.scrollY);
}

export function scrollToSection(id, { immediate = false } = {}) {
  const y = sectionY(id);
  if (y == null) return;
  if (immediate) jumpToY(y);
  else scrollToY(y, 0.9);
}

/**
 * Opens the page at a section (a link ending in #events): waits for it to be there, then keeps the page on it
 * while pictures and lettering above it settle. Lets go at once if the guest touches the page.
 */
export function landOnSection(id) {
  let touched = false;
  let foundAt = 0;
  const started = performance.now();
  const release = () => {
    touched = true;
  };
  const inputs = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
  inputs.forEach((type) => window.addEventListener(type, release, { passive: true }));
  const step = (now) => {
    const y = sectionY(id);
    if (y != null && !foundAt) foundAt = now;
    if (touched || now - (foundAt || started) > (foundAt ? 2500 : 15000)) {
      inputs.forEach((type) => window.removeEventListener(type, release));
      return;
    }
    if (y != null && Math.abs(window.scrollY - y) > 1) jumpToY(y);
    requestAnimationFrame(step);
  };
  step(started);
}

/** Freeze page scrolling (used while the opening doors are closed). */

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
    registerScrollController(lenis);
    if (isScrollLocked()) lenis.stop();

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
      registerScrollController(null);
      lenis.destroy();
      instance = null;
    };
  }, []);
}
