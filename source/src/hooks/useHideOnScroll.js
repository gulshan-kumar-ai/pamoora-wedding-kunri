import { useEffect, useState } from 'react';

/**
 * True while the guest is scrolling down past the invitation showcase (so reading Meet the Couples,
 * the Twins portrait, and below isn't overlapped), false again as soon as they scroll back up.
 * Never hides a control that currently holds focus.
 */
export function useHideOnScroll(ref, enabled = true, minY = 160) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    if (!enabled) {
      setHidden(false);
      return undefined;
    }
    let last = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const delta = y - last;
      if (Math.abs(delta) < 6) return;
      last = y;
      const inUse = ref.current?.contains(document.activeElement) && document.activeElement !== document.body;
      const floor = typeof minY === 'function' ? minY() : minY;
      if (y <= floor) setHidden(false);
      else setHidden(delta > 0 && !inUse);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, [ref, enabled]);
  return hidden;
}
