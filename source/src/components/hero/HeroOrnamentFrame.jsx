import { motion } from 'framer-motion';
import TempleBell from './TempleBell';
import { useLanguage } from '../../i18n';

/**
 * Shared ornamental coordinate systems matching the natural artwork pixel spaces:
 *  - Portrait arch (`golden-arch.webp`): 1278 × 615 (hooks at x = 20.89% / 79.11%, y = 42.6%)
 *  - Wide / Desktop arch (`arch-desktop.webp`): 1738 × 432 (hooks at x = 33.54% / 66.46%, y = 12.07%)
 */
const PORTRAIT_BOX = '1278 / 615';
const WIDE_BOX = '1738 / 432';

/**
 * Layer 2–4 unified responsive composition:
 *   Layer 2: Continuous golden arch + symmetrical left/right floral corners
 *   Layer 3: Independent animated hanging bells locked to exact arch attachment points
 *   Layer 4: Independent centered Ganesh Ji with lotus pedestal & sacred aura
 *
 * Uses one shared relative coordinate container so responsive scaling, scroll motion (`upperY`),
 * floral sway, and bell pendulum rotation remain independent and never drift apart.
 */
export default function HeroOrnamentFrame({
  mode, // 'wide' | 'short' | 'portrait'
  laptopWidth = false,
  animate = true,
  animateHero = true,
  animateBells = true,
  upperY,
  upperVisibility,
  children, // Optional HeroTitle rendered directly below the frame in the same stack
}) {
  const { t } = useLanguage();

  if (mode === 'wide') {
    return (
      <>
        {/* Layer 2 & 3 · Desktop / wide landscape continuous floral arch + anchored bells */}
        <div className="hero-depth pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center" data-depth="7">
          <motion.div
            data-ornament-frame="wide"
            className="relative w-full max-w-[2600px]"
            style={{ aspectRatio: WIDE_BOX, y: upperY, visibility: upperVisibility }}
          >
            <img
              src={laptopWidth ? 'art/hero/arch-desktop-md.webp' : 'art/hero/arch-desktop.webp'}
              alt=""
              width={1738}
              height={432}
              draggable="false"
              className="block h-full w-full select-none drop-shadow-[0_4px_12px_rgba(120,65,12,0.16)]"
            />
            <div className="absolute -translate-x-1/2" style={{ left: '33.54%', top: '12.07%', width: '2.35%' }}>
              <TempleBell side="left" desktop animate={animateBells} />
            </div>
            <div className="absolute -translate-x-1/2" style={{ left: '66.46%', top: '12.07%', width: '2.35%' }}>
              <TempleBell side="right" desktop animate={animateBells} />
            </div>
          </motion.div>
        </div>

        {/* Layer 4 & 5 · Ganesh Ji centered beneath the wide arch crown + HeroTitle */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col items-center">
          <motion.div
            className="relative mt-[clamp(6px,0.8svh,14px)] aspect-[508/610] w-[clamp(86px,min(9.5vw,17.8svh),255px)]"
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
          <div className="mt-[clamp(0px,0.2svh,4px)] w-full">{children}</div>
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
            <div className="absolute -translate-x-1/2" style={{ left: '20.89%', top: '42.6%', width: '8.45%' }}>
              <TempleBell side="left" animate={animateBells} />
            </div>
            <div className="absolute -translate-x-1/2" style={{ left: '79.11%', top: '42.6%', width: '8.45%' }}>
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

  // Portrait & upright tablet unified coordinate composition:
  // Single full-width relative coordinate box (`aspectRatio: 1278 / 615`) containing:
  //   - Layer 2: Continuous golden arch (105% tucked cleanly to frame edges so finials remain visible) + 29.5% floral corners
  //   - Layer 3: Hanging bells attached strictly inside the arch's normalized hook coordinates (20.89% / 79.11%, 42.6%)
  //   - Layer 4: Ganesh Ji + lotus centered at 50% beneath the arch crown
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col items-center">
      <motion.div
        data-ornament-frame="portrait"
        className="relative w-full overflow-x-clip pt-[max(5px,env(safe-area-inset-top))]"
        style={{ y: upperY, visibility: upperVisibility }}
      >
        <div className="relative w-full" style={{ aspectRatio: PORTRAIT_BOX }}>
          {/* Layer 2a · Continuous full-width golden arch with exact bell anchors inside same box */}
          <div
            className="relative left-1/2 top-0 w-[105%] max-w-none -translate-x-1/2"
            style={{ aspectRatio: PORTRAIT_BOX }}
          >
            <img
              src="art/hero/golden-arch.webp"
              alt=""
              width={1278}
              height={615}
              draggable="false"
              className="block h-full w-full select-none drop-shadow-[0_3px_8px_rgba(120,65,12,0.14)]"
            />
            {/* Layer 3 · Hanging golden bells locked to arch cusp eyelets */}
            <div className="absolute -translate-x-1/2" style={{ left: '20.89%', top: '42.6%', width: '8.2%' }}>
              <TempleBell side="left" animate={animateBells} />
            </div>
            <div className="absolute -translate-x-1/2" style={{ left: '79.11%', top: '42.6%', width: '8.2%' }}>
              <TempleBell side="right" animate={animateBells} />
            </div>
          </div>

          {/* Layer 2b · Symmetrical left & right floral corners naturally integrated with arch shoulders */}
          <div className="hero-depth pointer-events-none absolute inset-0 z-20" data-depth="7">
            <div className="absolute -top-[max(5px,env(safe-area-inset-top))] left-0 w-[29.5%]">
              <img
                src="art/hero/floral-corner-left.webp"
                alt=""
                width={435}
                height={398}
                draggable="false"
                className={`h-auto w-full select-none sm:drop-shadow-[0_6px_14px_rgba(92,42,12,0.18)] ${
                  animateHero ? 'amb amb-sway' : ''
                }`}
                style={animateHero ? { '--dur': '9s', '--amp': '0.55deg', transformOrigin: '0% 0%' } : undefined}
              />
            </div>
            <div className="absolute -top-[max(5px,env(safe-area-inset-top))] right-0 w-[29.5%]">
              <div className="-scale-x-100">
                <img
                  src="art/hero/floral-corner-left.webp"
                  alt=""
                  width={435}
                  height={398}
                  draggable="false"
                  className={`h-auto w-full select-none sm:drop-shadow-[0_6px_14px_rgba(92,42,12,0.18)] ${
                    animateHero ? 'amb amb-sway' : ''
                  }`}
                  style={animateHero ? { '--dur': '10.2s', '--amp': '0.55deg', '--delay': '1.2s', transformOrigin: '0% 0%' } : undefined}
                />
              </div>
            </div>
          </div>

          {/* Layer 4 · Sacred glow + Ganesh Ji with complete lotus pedestal centered beneath arch crown */}
          <div
            aria-hidden="true"
            className={`hero-ganesha-glow pointer-events-none absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2 rounded-full ${
              animate ? 'amb amb-breathe' : ''
            }`}
            style={{ width: '56%', height: '88%', ...(animate ? { '--dur': '8s' } : {}) }}
          />
          {animate && (
            <div aria-hidden="true" className="amb amb-halo hero-ganesha-light left-1/2 top-[52%] h-[82%] w-[44%]" />
          )}

          <img
            fetchpriority="high"
            src="art/hero/ganesha.webp"
            alt={t('ganesha')}
            width={508}
            height={610}
            draggable="false"
            className="absolute left-1/2 top-[15.5%] z-10 w-[33%] -translate-x-1/2 select-none drop-shadow-[0_8px_16px_rgba(95,48,15,0.18)]"
          />
        </div>
      </motion.div>

      {/* Layer 5 · Invocation & both couples */}
      <div className="mt-[clamp(2px,0.8svh,10px)] w-full [@media(min-width:640px)_and_(min-height:620px)]:-mt-2">
        {children}
      </div>
    </div>
  );
}
