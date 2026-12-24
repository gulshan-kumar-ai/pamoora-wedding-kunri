import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useMotionValue, useReducedMotion, useScroll } from 'framer-motion';
import { TRAVEL, clamp01, createCamera } from './heroCamera';

/**
 * The screen's size in px, read off the stage: `h` with a phone's address bar showing (100svh, the
 * element itself) and `l` once it has slid away (100vh, the sticky frame around it). Neither changes
 * while the guest scrolls. */
function useStageSize(ref) {
  const [size, setSize] = useState(() => ({
    w: typeof window === 'undefined' ? 390 : window.innerWidth,
    h: typeof window === 'undefined' ? 844 : window.innerHeight,
    l: typeof window === 'undefined' ? 844 : window.innerHeight,
  }));
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const l = Math.max(h, el.parentElement.clientHeight);
      if (w && h) setSize((was) => (was.w === w && was.h === h && was.l === l ? was : { w, h, l }));
    };
    measure();
    if (!('ResizeObserver' in window)) {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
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
  const { w, h, l } = useStageSize(stageRef);
  const camera = useMemo(() => createCamera(w, h, l), [w, h, l]);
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
