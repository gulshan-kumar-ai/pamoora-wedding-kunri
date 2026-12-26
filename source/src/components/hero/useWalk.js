import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useMotionValue, useReducedMotion, useScroll } from 'framer-motion';
import { TRAVEL, clamp01, createCamera } from './heroCamera';

/**
 * Sum layout offsetTop up to `root` — invariant under CSS transform (`upperY` / `titleY`) so scroll
 * animations never feed back into the stationary layout measurement.
 */
function layoutBottomRelativeTo(el, root) {
  if (!el || !root) return 0;
  let top = 0;
  let cur = el;
  while (cur && cur !== root) {
    top += cur.offsetTop || 0;
    cur = cur.offsetParent;
  }
  return cur === root ? top + el.offsetHeight : 0;
}

/**
 * The screen's size in px plus the stationary bottom of `[data-hero-title]` so the temple crown
 * is guaranteed a crisp minimum ivory clearance beneath the lotus divider on every screen & script.
 */
function useStageSize(ref) {
  const [size, setSize] = useState(() => ({
    w: typeof window === 'undefined' ? 390 : window.innerWidth,
    h: typeof window === 'undefined' ? 844 : window.innerHeight,
    l: typeof window === 'undefined' ? 844 : window.innerHeight,
    minCrownTop: 0,
  }));
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let raf = 0;
    let cancelled = false;
    let observedTitle = null;

    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const l = Math.max(h, el.parentElement.clientHeight);
      const heroStage = document.querySelector('[data-hero-stage]');
      const titleEl = document.querySelector('[data-hero-title]');
      if (titleEl && titleEl !== observedTitle && ro) {
        if (observedTitle) ro.unobserve(observedTitle);
        ro.observe(titleEl);
        observedTitle = titleEl;
      }
      let minCrownTop = 0;
      if (heroStage && titleEl) {
        const bottom = layoutBottomRelativeTo(titleEl, heroStage);
        if (bottom > 0) {
          const minGap = Math.max(20, Math.min(28, Math.round(h * 0.032)));
          minCrownTop = bottom + minGap;
        }
      }
      if (w && h) {
        setSize((was) =>
          was.w === w && was.h === h && was.l === l && Math.abs(was.minCrownTop - minCrownTop) < 1
            ? was
            : { w, h, l, minCrownTop },
        );
      }
    };

    const scheduleMeasure = () => {
      measure();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => !cancelled && measure());
    };

    const ro = 'ResizeObserver' in window ? new ResizeObserver(scheduleMeasure) : null;
    scheduleMeasure();
    document.fonts?.ready?.then(() => !cancelled && scheduleMeasure());
    window.addEventListener('hero-title-layout', scheduleMeasure);

    if (!ro) {
      window.addEventListener('resize', scheduleMeasure);
      return () => {
        cancelled = true;
        cancelAnimationFrame(raf);
        window.removeEventListener('hero-title-layout', scheduleMeasure);
        window.removeEventListener('resize', scheduleMeasure);
      };
    }

    ro.observe(el);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('hero-title-layout', scheduleMeasure);
      ro.disconnect();
    };
  }, [ref]);
  return size;
}

/**
 * The walk from the temple gate into the inner court. Both scenes (the temple in front, the court
 * behind it) read this one timeline, which is nothing but the page's scroll position.
 *
 * follow(fn) makes a function of (p, camera, scrollY) for useTransform; it reads the current camera,
 * so a rotated phone just carries on.
 */
export function useWalk(stageRef) {
  const { w, h, l, minCrownTop } = useStageSize(stageRef);
  const camera = useMemo(() => createCamera(w, h, l, minCrownTop), [w, h, l, minCrownTop]);
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const cameraRef = useRef(camera);
  cameraRef.current = camera;
  const resized = useMotionValue(0);
  useLayoutEffect(() => {
    resized.set(resized.get() + 1);
  }, [camera, resized]);
  const follow = (fn) => () => {
    resized.get();
    const y = scrollY.get();
    const cam = cameraRef.current;
    return fn(clamp01(y / (TRAVEL * cam.H)), cam, y);
  };
  return { camera, follow, reduceMotion };
}
