import { ART_H, ART_W } from './ArtBoard';

/**
 * Something that moves for ever inside a picture (a flickering flame, a twinkling light, a swaying
 * strand) makes the browser redraw the whole picture on every frame, and with it work out again how
 * the page is layered: on a phone that alone kept the page from scrolling smoothly. Drawn as a small
 * picture of its own instead, the browser turns, moves or fades it on the GPU without redrawing
 * anything.
 *
 * Placing such a picture exactly where the artboard would have drawn it needs container query units,
 * which every current browser has; without them (Safari before 16) the piece stays in its picture,
 * still. CAN_LIFT says which.
 */
export const CAN_LIFT = typeof CSS !== 'undefined' && !!CSS.supports?.('width', '1cqw');

/**
 * The part `box` = [x, y, w, h] of a 1440 × 900 artboard (ArtBoard: xMidYMax slice), as a picture of
 * its own over the board, in the same place and size. It must be drawn inside ArtBoard's `over`, which
 * makes the board's box the container it is measured against. Gradients and symbols can come from the
 * board's own <defs>.
 *
 * `className` and `style` are for its animation (an .amb class, and its --dur, --delay…);
 * `origin` = [x, y] is the point it turns or grows about, in board units.
 */
export function BoardPiece({ box, origin, className = '', style, children }) {
  const [x, y, w, h] = box;
  return (
    <svg
      viewBox={`${x} ${y} ${w} ${h}`}
      className={`board-piece ${className}`}
      style={{
        '--bx': x - ART_W / 2,
        '--by': ART_H - y,
        '--bw': w,
        '--bh': h,
        ...(origin && { transformOrigin: `${(((origin[0] - x) / w) * 100).toFixed(2)}% ${(((origin[1] - y) / h) * 100).toFixed(2)}%` }),
        ...style,
      }}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}
