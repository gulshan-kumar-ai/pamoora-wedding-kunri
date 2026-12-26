import { motion } from 'framer-motion';
import TempleBell from './TempleBell';
import { useLanguage } from '../../i18n';

/**
 * Shared ornamental coordinate systems matching the natural artwork pixel spaces:
 *  - Portrait frame (`hero-frame-portrait.webp`): 1278 × 615 (arch widened 1326px centered at -24px;
 *    hooks therefore sit precisely at x = 19.80% / 80.20%, y = 44.20%)
 *  - Wide / Desktop frame (`arch-desktop.webp`): 1738 × 432 (hooks at x = 33.54% / 66.46%, y = 12.07%)
 */
const PORTRAIT_BOX = '1278 / 615';
const TABLET_BOX = '1316 / 544';
const WIDE_BOX = '1738 / 432';

/**
 * Layer 2–4 unified responsive composition:
 *   Layer 2: Seamless pre-composed golden scalloped arch + dimensional floral frame
 *   Layer 3: Independent animated hanging bells anchored directly to the arch eyelets
 *   Layer 4: Independent centered Ganesh Ji with lotus pedestal, soft contact shadow & subtle aura
 */
export default function HeroOrnamentFrame({
  mode, // 'wide' | 'tablet' | 'short' | 'portrait'
  laptopWidth = false,
  animate = true,
  animateHero = true,
  animateBells = true,
  upperY,
  upperVisibility,
  children,
}) {
  const { t } = useLanguage();

  if (mode === 'wide') {
    return (
      <>
        {/* Layer 2 & 3 · Wide tablet / desktop continuous sculpted floral arch + anchored bells */}
        <div className="hero-depth pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center" data-depth="7">
          <motion.div
            data-ornament-frame="wide"
            className="relative w-full max-w-[2600px]"
            style={{ aspectRatio: WIDE_BOX, y: upperY, visibility: upperVisibility }}
          >
            <img
              fetchpriority="high"
              src={laptopWidth ? 'art/hero/arch-desktop-md.webp' : 'art/hero/arch-desktop.webp'}
              alt=""
              width={1738}
              height={432}
              draggable="false"
              className="block h-full w-full select-none drop-shadow-[0_4px_12px_rgba(120,65,12,0.16)]"
            />
            <div className="absolute -translate-x-1/2" style={{ left: '33.54%', top: '12.40%', width: '2.35%' }}>
              <TempleBell side="left" desktop animate={animateBells} />
            </div>
            <div className="absolute -translate-x-1/2" style={{ left: '66.46%', top: '12.40%', width: '2.35%' }}>
              <TempleBell side="right" desktop animate={animateBells} />
            </div>
          </motion.div>
        </div>

        {/* Layer 4 & 5 · Ganesh Ji prominent beneath wide arch crown + HeroTitle */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col items-center">
          <motion.div
            className="relative mt-[clamp(6px,0.8svh,14px)] aspect-[508/610] w-[clamp(112px,min(13.8vw,19.4svh),152px)] xl:w-[clamp(110px,min(9.5vw,18.2svh),255px)]"
            style={{ y: upperY, visibility: upperVisibility }}
          >
            <div
              aria-hidden="true"
              className={`hero-ganesha-glow pointer-events-none absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 rounded-full ${
                animate ? 'amb amb-breathe' : ''
              }`}
              style={{ width: '165%', height: '140%', ...(animate ? { '--dur': '8s' } : {}) }}
            />
            {animate && <div aria-hidden="true" className="amb amb-halo hero-ganesha-light left-1/2 top-[44%] h-[128%] w-[150%]" />}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[-2%] left-1/2 h-[8%] w-[78%] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(92,42,12,0.22)_0%,transparent_72%)]"
            />
            <img
              fetchpriority="high"
              src="art/hero/ganesha.webp"
              alt={t('ganesha')}
              width={508}
              height={610}
              draggable="false"
              className="relative h-full w-full select-none drop-shadow-[0_8px_16px_rgba(95,48,15,0.18)]"
            />
          </motion.div>
          <div className="mt-[clamp(2px,0.5svh,8px)] w-full">{children}</div>
        </div>
      </>
    );
  }

  if (mode === 'short') {
    return (
      <>
        <div className="hero-depth pointer-events-none absolute inset-x-0 top-0 z-20" data-depth="7">
          <motion.div className="absolute left-0 top-0 w-[clamp(48px,8.5vw,68px)]" style={{ y: upperY, visibility: upperVisibility }}>
            <img
              src="art/hero/floral-corner-left.webp"
              alt=""
              width={435}
              height={398}
              draggable="false"
              className={`h-auto w-full select-none ${animateHero ? 'amb amb-sway' : ''}`}
              style={animateHero ? { '--dur': '9s', '--amp': '0.55deg', transformOrigin: '0% 0%' } : undefined}
            />
          </motion.div>
          <motion.div className="absolute right-0 top-0 w-[clamp(48px,8.5vw,68px)]" style={{ y: upperY, visibility: upperVisibility }}>
            <div className="-scale-x-100">
              <img
                src="art/hero/floral-corner-left.webp"
                alt=""
                width={435}
                height={398}
                draggable="false"
                className={`h-auto w-full select-none ${animateHero ? 'amb amb-sway' : ''}`}
                style={animateHero ? { '--dur': '10.2s', '--amp': '0.55deg', '--delay': '1.2s', transformOrigin: '0% 0%' } : undefined}
              />
            </div>
          </motion.div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col items-center">
          <motion.div
            data-ornament-frame="short"
            className="relative mx-auto w-[min(28vw,130px)]"
            style={{ aspectRatio: PORTRAIT_BOX, y: upperY, visibility: upperVisibility }}
          >
            <img
              src="art/hero/golden-arch.webp"
              alt=""
              width={1278}
              height={615}
              draggable="false"
              className="block h-full w-full select-none drop-shadow-[0_3px_8px_rgba(120,65,12,0.14)]"
            />
            <div className="absolute -translate-x-1/2" style={{ left: '20.89%', top: '40.80%', width: '8.5%' }}>
              <TempleBell side="left" animate={animateBells} />
            </div>
            <div className="absolute -translate-x-1/2" style={{ left: '79.11%', top: '40.80%', width: '8.5%' }}>
              <TempleBell side="right" animate={animateBells} />
            </div>
            <img
              fetchpriority="high"
              src="art/hero/ganesha.webp"
              alt={t('ganesha')}
              width={508}
              height={610}
              draggable="false"
              className="absolute left-1/2 top-[16%] w-[35%] -translate-x-1/2 select-none drop-shadow-[0_8px_16px_rgba(95,48,15,0.18)]"
            />
          </motion.div>
          <div className="mt-0.5 w-full">{children}</div>
        </div>
      </>
    );
  }

  if (mode === 'tablet') {
    // Near-square & short-portrait / upright-tablet variant (0.72 <= aspect < 0.96, e.g. 589x704, 600x800, 640x704, 768x1024):
    // Reduces upper ornamental header by ~15% and Ganesh Ji by ~14% relative to unconstrained portrait,
    // keeps Layer 5 (invocation + couples + lotus) in flex flow directly beneath Ganesha (10–14px clear),
    // and preserves full-width connected floral corners & anchored eyelets at (20.54% / 79.46%, 48.08%).
    return (
      <>
        <div className="hero-depth pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center pt-[max(4px,env(safe-area-inset-top))]" data-depth="7">
          <motion.div
            data-ornament-frame="tablet"
            className="relative w-full"
            style={{ aspectRatio: TABLET_BOX, y: upperY, visibility: upperVisibility }}
          >
            <img
              fetchpriority="high"
              src="art/hero/hero-frame-tablet.webp"
              alt=""
              width={1316}
              height={544}
              draggable="false"
              className="block h-full w-full select-none drop-shadow-[0_3px_8px_rgba(120,65,12,0.14)]"
            />
            <div className="absolute -translate-x-1/2" style={{ left: '20.54%', top: '45.85%', width: '7.5%' }}>
              <TempleBell side="left" animate={animateBells} />
            </div>
            <div className="absolute -translate-x-1/2" style={{ left: '79.46%', top: '45.85%', width: '7.5%' }}>
              <TempleBell side="right" animate={animateBells} />
            </div>
          </motion.div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col items-center pt-[max(4px,env(safe-area-inset-top))]">
          <motion.div
            className="relative mt-[clamp(26px,6.45vw,52px)] aspect-[508/610] w-[clamp(112px,min(27.2vw,22.8svh),224px)]"
            style={{ y: upperY, visibility: upperVisibility }}
          >
            <div
              aria-hidden="true"
              className={`hero-ganesha-glow pointer-events-none absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 rounded-full ${
                animate ? 'amb amb-breathe' : ''
              }`}
              style={{ width: '165%', height: '140%', ...(animate ? { '--dur': '8s' } : {}) }}
            />
            {animate && <div aria-hidden="true" className="amb amb-halo hero-ganesha-light left-1/2 top-[44%] h-[128%] w-[150%]" />}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[-2%] left-1/2 h-[8%] w-[78%] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(92,42,12,0.22)_0%,transparent_72%)]"
            />
            <img
              fetchpriority="high"
              src="art/hero/ganesha.webp"
              alt={t('ganesha')}
              width={508}
              height={610}
              draggable="false"
              className="relative h-full w-full select-none drop-shadow-[0_8px_16px_rgba(95,48,15,0.18)]"
            />
          </motion.div>
          <div className="mt-[clamp(10px,1.7svh,15px)] w-full">{children}</div>
        </div>
      </>
    );
  }

  // Unified Portrait Frame:
  // Single seamless pre-composited `hero-frame-portrait.webp` (1278×615) in one relative coordinate box,
  // zero disconnected floral edges, exact normalized bell anchors, and centered independent Ganesh Ji.
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col items-center">
      <motion.div
        data-ornament-frame="portrait"
        className="relative w-full pt-[max(4px,env(safe-area-inset-top))]"
        style={{ y: upperY, visibility: upperVisibility }}
      >
        <div className="relative w-full" style={{ aspectRatio: PORTRAIT_BOX }}>
          {/* Layer 2 · Unified seamless golden arch & sculpted floral corners */}
          <img
            fetchpriority="high"
            src="art/hero/hero-frame-portrait.webp"
            alt=""
            width={1278}
            height={615}
            draggable="false"
            className="hero-depth block h-full w-full select-none drop-shadow-[0_3px_8px_rgba(120,65,12,0.14)]"
            data-depth="7"
          />

          {/* Layer 3 & 4 · Fixed mounting rings + animated vector bells locked strictly in frame coordinates */}
          <div className="absolute -translate-x-1/2" style={{ left: '19.80%', top: '42.35%', width: '8.4%' }}>
            <TempleBell side="left" animate={animateBells} />
          </div>
          <div className="absolute -translate-x-1/2" style={{ left: '80.20%', top: '42.35%', width: '8.4%' }}>
            <TempleBell side="right" animate={animateBells} />
          </div>

          {/* Layer 4 · Soft halo, delicate lotus contact shadow & sharp independent Ganesh Ji */}
          <div
            aria-hidden="true"
            className={`hero-ganesha-glow pointer-events-none absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2 rounded-full ${
              animate ? 'amb amb-breathe' : ''
            }`}
            style={{ width: '54%', height: '86%', ...(animate ? { '--dur': '8s' } : {}) }}
          />
          {animate && (
            <div aria-hidden="true" className="amb amb-halo hero-ganesha-light left-1/2 top-[52%] h-[80%] w-[42%]" />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[90%] h-[5.5%] w-[26%] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(92,42,12,0.22)_0%,transparent_74%)]"
          />

          <img
            fetchpriority="high"
            src="art/hero/ganesha.webp"
            alt={t('ganesha')}
            width={508}
            height={610}
            draggable="false"
            className="absolute left-1/2 top-[15.2%] z-10 w-[min(32%,23.5svh)] -translate-x-1/2 select-none drop-shadow-[0_8px_16px_rgba(95,48,15,0.18)]"
          />
        </div>
      </motion.div>

      {/* Layer 5 · Invocation & both couples */}
      <div className="mt-[clamp(1px,0.5svh,8px)] w-full">
        {children}
      </div>
    </div>
  );
}
