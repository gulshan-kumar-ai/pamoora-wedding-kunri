/**
 * Shared 1440 × 900 SVG artboard for full-scene layers.
 * `xMidYMax slice` = cover the viewport, anchored bottom-centre, so every
 * layer using it lines up with every other one at any screen size.
 *
 * `over`: moving parts drawn as pictures of their own over the board (BoardPiece), placed against
 * the board's box.
 */
export const ART_W = 1440;
export const ART_H = 900;

export default function ArtBoard({ children, className = '', overflowVisible = false, over = null }) {
  // Always in its box, so the board is not drawn afresh when its moving parts come and go
  return (
    <div className="pointer-events-none absolute inset-0" style={{ containerType: 'size' }}>
      <svg
        viewBox={`0 0 ${ART_W} ${ART_H}`}
        preserveAspectRatio="xMidYMax slice"
        className={`absolute inset-0 h-full w-full ${className}`}
        xmlns="http://www.w3.org/2000/svg"
        overflow={overflowVisible ? 'visible' : undefined}
      >
        {children}
      </svg>
      {over}
    </div>
  );
}
