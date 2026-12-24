let lenisController = null;
let locked = false;

export function registerScrollController(ctrl) {
  lenisController = ctrl;
  if (ctrl && locked) ctrl.stop();
}

/** Freeze page scrolling (used while the opening doors are closed). */
export function lockScroll(lock) {
  locked = lock;
  document.documentElement.style.overflow = lock ? 'hidden' : '';
  document.body.style.overflow = lock ? 'hidden' : '';
  if (lenisController) {
    if (lock) lenisController.stop();
    else lenisController.start();
  }
}

export const isScrollLocked = () => locked;
