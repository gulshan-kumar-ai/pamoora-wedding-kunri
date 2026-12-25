import { useEffect, useRef } from 'react';
import { subscribeBell } from './bellClock';

/**
 * Sacred golden hanging temple bell with realistic pendulum & secondary clapper physics.
 *
 * - Entire suspended unit (chain + collar + engraved dome + inner clapper) rotates from
 *   the stationary top attachment ring (`transform-origin: 50% 0%`).
 * - Inner clapper & red bead pendant swing independently on a secondary pivot tucked cleanly
 *   behind the lower bell rim cavity (`z-0` beneath the brass dome `z-[1]`).
 * - Subtle moving metallic specular glint (masked strictly to the brass surface) and subtle
 *   directional shadow move strictly via GPU `transform` and `opacity` — zero React re-renders.
 */
export default function TempleBell({ side = 'left', desktop = false, animate = true }) {
  const unitRef = useRef(null);
  const clapperRef = useRef(null);
  const sheenRef = useRef(null);
  const shadowRef = useRef(null);

  const bodySrc = desktop ? 'art/hero/bell-desktop-body.webp' : 'art/hero/bell-body.webp';
  const bodyW = 72;
  const bodyH = desktop ? 180 : 145;
  const totalH = desktop ? 207 : 172;
  const clapperTopPct = desktop ? ((132 + 35) / 207) * 100 : (132 / 172) * 100;
  const clapperHeightPct = (42 / totalH) * 100;
  const bodyHeightPct = (bodyH / totalH) * 100;
  const shadowTopPct = desktop ? 54 : 44;

  useEffect(() => {
    const unit = unitRef.current;
    const clap = clapperRef.current;
    const sheen = sheenRef.current;
    const shadow = shadowRef.current;

    const reset = () => {
      if (unit) unit.style.transform = 'rotate(0deg)';
      if (clap) clap.style.transform = 'rotate(0deg)';
      if (sheen) {
        sheen.style.transform = 'translate3d(0px, 0, 0)';
        sheen.style.opacity = '0';
      }
      if (shadow) {
        shadow.style.transform = 'translate3d(0px, 0px, 0)';
        shadow.style.opacity = '0.14';
      }
    };

    if (!animate) {
      reset();
      return undefined;
    }

    return subscribeBell(side, (theta, clapRel) => {
      if (unit) unit.style.transform = `rotate(${theta.toFixed(3)}deg)`;
      if (clap) clap.style.transform = `rotate(${clapRel.toFixed(3)}deg)`;
      if (sheen) {
        sheen.style.transform = `translate3d(${(theta * 1.45).toFixed(2)}%, 0, 0)`;
        sheen.style.opacity = (0.14 + 0.16 * Math.min(1, Math.abs(theta) / 6.5)).toFixed(3);
      }
      if (shadow) {
        shadow.style.transform = `translate3d(${(-theta * 0.55).toFixed(2)}px, ${(1 + Math.abs(theta) * 0.14).toFixed(2)}px, 0)`;
        shadow.style.opacity = (0.14 + 0.08 * Math.min(1, Math.abs(theta) / 7)).toFixed(3);
      }
    });
  }, [animate, side]);

  return (
    <div
      className="relative w-full select-none"
      style={{ aspectRatio: `${bodyW} / ${totalH}` }}
    >
      {/* Subtle warm ambient shadow responding opposite to swing tilt */}
      <div
        ref={shadowRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-[10%] h-[36%] w-[80%] rounded-full will-change-transform"
        style={{
          top: `${shadowTopPct}%`,
          background: 'radial-gradient(ellipse at 50% 48%, rgba(74,30,6,0.28) 0%, rgba(74,30,6,0.10) 56%, transparent 80%)',
          opacity: 0.14,
        }}
      />

      {/* Suspended pendulum rotating cleanly from stationary upper chain attachment eyelet */}
      <div
        ref={unitRef}
        data-bell-unit={side}
        className="relative h-full w-full will-change-transform"
        style={{ transformOrigin: '50% 0%' }}
      >
        {/* Inner clapper + crimson pearl pendant tucked inside dome mouth (renders behind front rim) */}
        <div
          ref={clapperRef}
          data-bell-clapper={side}
          className="pointer-events-none absolute z-0 will-change-transform"
          style={{
            left: '26.39%',
            width: '50%',
            top: `${clapperTopPct.toFixed(3)}%`,
            height: `${clapperHeightPct.toFixed(3)}%`,
            transformOrigin: '50% 9%',
          }}
        >
          <img
            src="art/hero/bell-clapper.webp"
            alt=""
            width={36}
            height={42}
            draggable="false"
            className="block h-full w-full select-none drop-shadow-[0_2px_3px_rgba(90,45,8,0.16)]"
          />
        </div>

        {/* Chain + engraved brass dome */}
        <div
          className="relative z-[1] w-full overflow-hidden"
          style={{ height: `${bodyHeightPct.toFixed(3)}%` }}
        >
          <img
            src={bodySrc}
            alt=""
            width={bodyW}
            height={bodyH}
            draggable="false"
            className="block h-full w-full select-none drop-shadow-[0_3px_5px_rgba(90,45,8,0.18)]"
          />

          {/* Subtle curved specular glint masked strictly to the gold surface */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              WebkitMaskImage: `url(${bodySrc})`,
              maskImage: `url(${bodySrc})`,
              WebkitMaskSize: '100% 100%',
              maskSize: '100% 100%',
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
            }}
          >
            <div
              ref={sheenRef}
              className="absolute inset-x-[-20%] bottom-[3%] top-[52%] will-change-transform"
              style={{
                background:
                  'linear-gradient(106deg, transparent 24%, rgba(255,248,214,0.44) 49%, rgba(255,232,162,0.18) 57%, transparent 78%)',
                mixBlendMode: 'soft-light',
                opacity: 0,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
