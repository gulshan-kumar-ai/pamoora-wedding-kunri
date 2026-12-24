import { useEffect } from 'react';

/**
 * Marks <html> with `is-scrolling` during scroll and `tab-hidden` while the tab is backgrounded,
 * pausing decorative CSS/SVG animations cleanly so hidden tabs and scroll frames cost minimal CPU.
 */
export function useScrollingFlag() {
  useEffect(() => {
    const root = document.documentElement;
    let timer = 0;
    const onScroll = () => {
      if (!timer) root.classList.add('is-scrolling');
      else clearTimeout(timer);
      timer = setTimeout(() => {
        timer = 0;
        root.classList.remove('is-scrolling');
      }, 180);
    };
    const onVis = () => {
      root.classList.toggle('tab-hidden', document.hidden);
    };
    onVis();
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVis);
      clearTimeout(timer);
      root.classList.remove('is-scrolling', 'tab-hidden');
    };
  }, []);
}
