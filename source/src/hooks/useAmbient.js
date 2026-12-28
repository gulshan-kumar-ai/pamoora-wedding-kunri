import { startTransition, useEffect, useState } from 'react';
import { useIntro } from '../intro';

/**
 * Whether a scene's ambient loops (flickering diyas, swaying garlands, petals…)
 * should run: only once the opening doors are open (the scenes behind them can't be
 * seen), and while the scene is on or near the screen. They play with the phone's "Reduce Motion" on
 * too: they are small, stay in their places, and are what makes the card alive, while many Android
 * phones turn that setting on by themselves to save battery. The large movements (the walk through
 * the doorway, the swinging doors, the parallax) do follow the setting. Infinite Framer Motion loops keep running
 * once started, so scenes remount their art with `key={String(animate)}` to stop them.
 *
 * The switch happens a quarter of a screen before the scene comes into view (and after
 * it has left), and React rebuilds the art in small steps between frames, so a scroll
 * never stalls while a large scene is swapped.
 */
export function useAmbient(ref) {
  const { opened } = useIntro();
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) {
      setInView(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      // The last entry is the latest: a busy phone can report several changes at once
      (entries) => {
        const { isIntersecting } = entries[entries.length - 1];
        startTransition(() => setInView(isIntersecting));
      },
      { rootMargin: '25% 0px 25% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);

  return inView && opened;
}
