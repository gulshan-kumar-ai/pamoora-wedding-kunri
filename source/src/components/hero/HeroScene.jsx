import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useTransform } from 'framer-motion';
import DiyaFlames from './art/DiyaFlames';
import PetalShower from './art/PetalShower';
import TempleBell from './TempleBell';
import { triggerBellEntrance } from './bellClock';
import HeroTitle from './HeroTitle';
import ScrollIndicator from '../ui/ScrollIndicator';
import { scrollToY } from '../../hooks/useSmoothScroll';
import { useAmbient } from '../../hooks/useAmbient';
import { useIsSmallScreen, useMediaQuery } from '../../hooks/useMediaQuery';
import { useIntro } from '../../intro';
import { useLanguage } from '../../i18n';
import {
  ARCHES, AXIS, CORE, DOORWAY, FOOT, FRONT, LIGHT, PASS, SHRINE, WINGS, WINGS_QUERY, clamp01, pickSrc, ramp,
} from './heroCamera';
import { CARD_REST_AT } from '../invitation/cardBounds';
import { useWalk } from './useWalk';

const DOOR_Y = 420; // the world hangs from the doorway's centre

/** One piece of the courtyard picture, placed in art units inside the composited world container. */
function CourtyardPiece({ src, mobileSrc, small, x, y, width, height, unit, onPainted }) {
  const chosen = small && mobileSrc ? mobileSrc : src;
  return (
    <img
      ref={onPainted && ((img) => img?.complete && onPainted(chosen))}
      onLoad={onPainted && (() => onPainted(chosen))}
      onError={onPainted && (() => onPainted(chosen))}
      fetchpriority={onPainted ? 'high' : undefined}
      src={chosen}
      alt=""
      draggable="false"
      decoding="async"
      className="absolute max-w-none select-none"
      style={{ left: (x - AXIS) * unit, top: (y - DOOR_Y) * unit, width: width * unit, height: height * unit }}
    />
  );
}

/**
 * Scene 1 — the temple entrance: one courtyard, one camera (heroCamera.js).
 * The page's scroll walks the guest from the opening view along the carpet and through the lit
 * doorway. The doorway is a real opening in the picture: the inner court (GardenCourtyardScene)
 * waits behind it, pinned underneath this scene, and is seen through it as the porch passes by.
 */
export default function HeroScene({ wedding, onReady }) {
  const ref = useRef(null);
  const stageRef = useRef(null);
  const { t } = useLanguage();
  const { opened } = useIntro();
  const animate = useAmbient(ref);
  const small = useIsSmallScreen();
  const narrowPhone = useMediaQuery('(max-width: 479px)');
  const laptopWidth = useMediaQuery('(max-width: 1366px)');
  const isWideArchHero = useMediaQuery('(min-width: 640px) and (min-height: 501px) and (orientation: landscape)');
  const isShortLandscape = useMediaQuery('(max-height: 500px) and (orientation: landscape)');
  const animateBig = animate && !small;

  const { camera, follow: walk, reduceMotion } = useWalk(stageRef);
  const showWings = useMediaQuery(WINGS_QUERY);
  const follow = (fn) => walk((v, cam) => fn(reduceMotion ? 0 : v, cam));

  const [painted, setPainted] = useState(false);
  const arrived = useRef(new Set());
  const onPainted = useCallback(
    (src) => {
      arrived.current.add(src);
      if (arrived.current.size >= 3) {
        setPainted(true);
        onReady?.();
      }
    },
    [onReady],
  );

  // The courtyard: one scale, one height for the doorway
  const world = useTransform(follow((v, cam) => cam.world(v)));

  // Inside the doorway: the shrine fills with light, then the inner arches open on the court beyond
  const lightScale = useTransform(follow((v) => 0.12 + 0.88 * ramp(v, ...LIGHT)));
  const lightOpacity = useTransform(follow((v) => ramp(v, LIGHT[0], LIGHT[0] + 0.04)));
  const glowOpacity = useTransform(follow((v) => 0.75 * ramp(v, 0.56, 0.74) * (1 - ramp(v, 0.78, 0.9))));
  const archesScale = useTransform(follow((v) => 1 + 1.3 * ramp(v, PASS, 0.87) ** 1.2));
  const archesVisibility = useTransform(follow((v) => (v > 0.87 ? 'hidden' : 'visible')));
  // The painted sky and the shrine step aside unseen: the court lies under the same sky, in the same light
  const backVisibility = useTransform(follow((v) => (v >= PASS ? 'hidden' : 'visible')));

  const closeVisibility = useTransform(follow((v) => (v > 0.5 ? 'visible' : 'hidden')));
  // While the guest stands at the gate, the light in the shrine breathes
  const restingGlow = useTransform(follow((v) => 1 - ramp(v, 0.45, 0.62)));

  // Things nearer than the temple: the same point of the scene, passed sooner
  const nearScale = useTransform(follow((v, cam) => cam.nearer(v) ** 1.25));
  const nearVisibility = useTransform(follow((v, cam) => (cam.nearer(v) > 2.9 ? 'hidden' : 'visible')));

  // The arch, Ganesh Ji and the names rise ahead of the temple's crown, so they never meet it
  const frameRise = isWideArchHero ? 2.3 : 1.7;
  const upperY = useTransform(follow((v, cam) => -frameRise * cam.crownRise(v)));
  const titleY = useTransform(follow((v, cam) => -1.6 * cam.crownRise(v)));
  const titleOpacity = useTransform(follow((v) => 1 - clamp01((v - 0.2) / 0.22)));
  const upperVisibility = useTransform(follow((v) => (v > 0.55 ? 'hidden' : 'visible')));
  const cueOpacity = useTransform(walk((v) => 1 - clamp01(v / 0.1)));
  const cueVisibility = useTransform(walk((v) => (v > 0.1 ? 'hidden' : 'visible')));
  const petalOpacity = useTransform(follow((v) => 1 - ramp(v, 0.35, 0.65)));

  const [upperVisible, setUpperVisible] = useState(true);
  useEffect(() => {
    setUpperVisible(upperVisibility.get() !== 'hidden');
    return upperVisibility.on('change', (vis) => setUpperVisible(vis !== 'hidden'));
  }, [upperVisibility]);

  useEffect(() => {
    if (opened && !reduceMotion) triggerBellEntrance();
  }, [opened, reduceMotion]);

  const animateBells = animate && upperVisible;

  const sceneOpacity = useTransform(walk((v) => (reduceMotion ? 1 - ramp(v, 0.2, 0.5) : 1)));
  const sceneVisibility = useTransform(walk((v, cam) => (v >= (reduceMotion ? 0.5 : cam.through) ? 'hidden' : 'visible')));
  const [sceneVisible, setSceneVisible] = useState(true);
  useEffect(() => {
    setSceneVisible(sceneVisibility.get() !== 'hidden');
    return sceneVisibility.on('change', (vis) => setSceneVisible(vis !== 'hidden'));
  }, [sceneVisibility]);
  const animateHero = animate && sceneVisible;

  // Subtle pointer-driven depth parallax on fine-pointer desktops
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !animateBig || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    const layers = [...stage.querySelectorAll('[data-depth]')].map((el) => ({
      el,
      depth: Number(el.dataset.depth),
    }));
    let frame = 0;
    let mx = 0;
    let my = 0;
    const apply = () => {
      frame = 0;
      layers.forEach(({ el, depth }) => {
        el.style.transform = `translate3d(${(-mx * depth).toFixed(2)}px, ${(-my * depth * 0.55).toFixed(2)}px, 0)`;
      });
    };
    const move = (e) => {
      mx = (e.clientX / window.innerWidth) * 2 - 1;
      my = (e.clientY / window.innerHeight) * 2 - 1;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      cancelAnimationFrame(frame);
      layers.forEach(({ el }) => {
        el.style.transform = '';
      });
    };
  }, [animateBig, isWideArchHero]);

  // Through the doorway and smoothly unroll the invitation card into calm reading view
  const enter = () => scrollToY(Math.round(CARD_REST_AT * camera.H), 1.8);

  const { unit } = camera;
  const place = (x, y, width, height) => ({ left: (x - AXIS) * unit, top: (y - DOOR_Y) * unit, width: width * unit, height: height * unit });
  const fromPivot = `${camera.centreX}px ${camera.H * 0.62}px`;

  return (
    <section
      ref={ref}
      data-spills
      data-hero
      className="pointer-events-none relative z-10 h-[calc(100vh+75svh)]"
      aria-label={t('invitationAria')}
    >
      <motion.div
        className="stage sticky top-0 h-[100vh] w-full overflow-hidden"
        style={{ opacity: sceneOpacity, visibility: sceneVisibility }}
      >
        {/* 0 · Sky */}
        <motion.div aria-hidden="true" className="hero-ivory-bg absolute inset-0" style={{ visibility: backVisibility }} />

        {/* Composed for the screen with a phone's address bar showing; the picture runs on below it */}
        <div ref={stageRef} className="relative h-[100svh] w-full">

        {/* 1 · The courtyard: temple, stairs, carpet, gardens and diyas in one picture */}
        <motion.div
          data-hero-world=""
          className={`absolute left-0 top-0 z-10 h-0 w-0 transition-opacity duration-200 will-change-transform ${painted ? 'opacity-100' : 'opacity-0'}`}
          style={{ transform: world, transformOrigin: '0 0' }}
        >
          {/* Inside the doorway, from the back: the shrine, its light, the inner arches */}
          <motion.div style={{ visibility: backVisibility }}>
            <CourtyardPiece {...SHRINE} small={small} unit={unit} onPainted={onPainted} />
            <motion.div
              aria-hidden="true"
              className="absolute bg-[radial-gradient(ellipse_closest-side,#FFE6AE_70%,rgba(255,222,150,0.55)_84%,rgba(255,214,130,0)_100%)]"
              style={{ left: -93 * unit, top: -148 * unit, width: 186 * unit, height: 300 * unit, scale: lightScale, opacity: lightOpacity }}
            />
          </motion.div>
          <motion.div
            className="absolute left-0 top-0 h-0 w-0"
            style={{ scale: archesScale, visibility: archesVisibility, transformOrigin: `0 ${12 * unit}px` }}
          >
            <CourtyardPiece {...ARCHES} small={small} unit={unit} onPainted={onPainted} />
          </motion.div>
          <motion.div
            aria-hidden="true"
            className="absolute rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,232,150,0.8)_0%,rgba(255,206,100,0.34)_45%,transparent_70%)]"
            style={{ left: -95 * unit, top: -125 * unit, width: 190 * unit, height: 250 * unit, opacity: glowOpacity }}
          />

          {animateHero && (
            <motion.div className="absolute left-0 top-0" style={{ opacity: restingGlow }} aria-hidden="true">
              <div
                className="amb amb-doorway absolute rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,236,158,0.62)_0%,rgba(255,208,96,0.26)_46%,transparent_70%)]"
                style={place(AXIS - 80, 318, 160, 210)}
              />
            </motion.div>
          )}

          {showWings && WINGS.map((piece) => <CourtyardPiece key={piece.src} {...piece} small={small} unit={unit} />)}
          <CourtyardPiece {...FOOT} small={small} unit={unit} />
          <CourtyardPiece {...CORE} small={small} unit={unit} onPainted={onPainted} />
          <CourtyardPiece {...FRONT} small={small} unit={unit} />
          <motion.div style={{ visibility: closeVisibility }}>
            <CourtyardPiece {...DOORWAY} small={small} unit={unit} />
          </motion.div>
          <DiyaFlames place={place} animate={animateHero} />
        </motion.div>

        {/* 2 · Foreground Gem-Studded Floral Kalash Pots with Grounded Courtyard Contact Shadows */}
        <motion.div
          className="pointer-events-none absolute inset-0 z-20 will-change-transform"
          style={{ scale: nearScale, transformOrigin: fromPivot, visibility: nearVisibility }}
        >
          <div
            className={
              isWideArchHero
                ? 'absolute bottom-[clamp(6px,1.2svh,14px)] left-[clamp(1.2%,2.2vw,4.0%)] w-[clamp(104px,11.6vw,178px)]'
                : 'absolute bottom-[max(4px,1.1svh)] left-[max(-4px,calc(50%-min(49vw,520px)))] w-[clamp(72px,21vw,120px)] sm:left-[max(10px,3vw)] sm:w-[clamp(120px,17vw,170px)] short:w-[13vw]'
            }
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[-3%] left-1/2 h-[11%] w-[78%] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(56,22,4,0.5)_0%,rgba(56,22,4,0.22)_48%,transparent_76%)]"
            />
            <img
              src="art/hero/kalash-left.webp"
              alt=""
              width={284}
              height={440}
              draggable="false"
              className="relative h-auto w-full select-none sm:drop-shadow-[0_6px_12px_rgba(62,28,8,0.24)]"
            />
          </div>

          <div
            className={
              isWideArchHero
                ? 'absolute bottom-[clamp(6px,1.2svh,14px)] right-[clamp(1.2%,2.2vw,4.0%)] w-[clamp(104px,11.6vw,178px)]'
                : 'absolute bottom-[max(4px,1.1svh)] right-[max(-4px,calc(50%-min(49vw,520px)))] w-[clamp(72px,21vw,120px)] sm:right-[max(10px,3vw)] sm:w-[clamp(120px,17vw,170px)] short:w-[13vw]'
            }
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[-3%] left-1/2 h-[11%] w-[78%] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(56,22,4,0.5)_0%,rgba(56,22,4,0.22)_48%,transparent_76%)]"
            />
            <img
              src="art/hero/kalash-right.webp"
              alt=""
              width={284}
              height={438}
              draggable="false"
              className="relative h-auto w-full select-none sm:drop-shadow-[0_6px_12px_rgba(62,28,8,0.24)]"
            />
          </div>
        </motion.div>

        {/* 3 & 4 · Upper Sacred Frame + Florals + Hanging Bells + Ganesh Ji + Wedding Typography */}
        {isWideArchHero ? (
          <>
            <div className="hero-depth pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center" data-depth="7">
              <motion.div
                className="relative aspect-[1738/432] w-full max-w-[2600px]"
                style={{ y: upperY, visibility: upperVisibility }}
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
                  style={{
                    width: '165%',
                    height: '140%',
                    ...(animate ? { '--dur': '8s' } : {}),
                  }}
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

              <div className="mt-[clamp(0px,0.2svh,4px)] w-full">
                <HeroTitle wedding={wedding} style={{ opacity: titleOpacity, y: titleY, visibility: upperVisibility }} />
              </div>
            </div>
          </>
        ) : isShortLandscape ? (
          <>
            <div className="hero-depth pointer-events-none absolute inset-x-0 top-0 z-20" data-depth="7">
              <motion.div
                className="absolute left-0 top-0 w-[clamp(48px,8.5vw,68px)]"
                style={{ y: upperY, visibility: upperVisibility }}
              >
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
              <motion.div
                className="absolute right-0 top-0 w-[clamp(48px,8.5vw,68px)]"
                style={{ y: upperY, visibility: upperVisibility }}
              >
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
                className="relative mx-auto aspect-[1278/615] w-[min(28vw,130px)]"
                style={{ y: upperY, visibility: upperVisibility }}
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
              <div className="mt-0.5 w-full">
                <HeroTitle wedding={wedding} style={{ opacity: titleOpacity, y: titleY, visibility: upperVisibility }} />
              </div>
            </div>
          </>
        ) : (
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col items-center">
            {/* Unified Portrait Sacred Ornamental Frame: Florals + Full-Width Golden Arch + Bells + Ganesh Ji */}
            <motion.div
              className="relative w-full overflow-x-clip"
              style={{ y: upperY, visibility: upperVisibility }}
            >
              <div className="relative mx-auto w-full max-w-[1040px]">
                {/* Full-span golden arch anchored near top edge; ends tuck seamlessly behind outer corner florals */}
                <div className="relative left-1/2 aspect-[1278/615] w-[114%] max-w-none -translate-x-1/2 pt-0">
                  <img
                    src={narrowPhone ? 'art/hero/golden-arch-md.webp' : 'art/hero/golden-arch.webp'}
                    alt=""
                    width={1278}
                    height={615}
                    draggable="false"
                    className="block h-full w-full select-none drop-shadow-[0_3px_8px_rgba(120,65,12,0.14)]"
                  />
                  <div className="absolute -translate-x-1/2" style={{ left: '20.89%', top: '42.6%', width: '8.0%' }}>
                    <TempleBell side="left" animate={animateBells} />
                  </div>
                  <div className="absolute -translate-x-1/2" style={{ left: '79.11%', top: '42.6%', width: '8.0%' }}>
                    <TempleBell side="right" animate={animateBells} />
                  </div>
                </div>

                {/* Symmetrical floral corners seamlessly joining the arch shoulders inside same parent box */}
                <div className="hero-depth pointer-events-none absolute inset-0 z-20" data-depth="7">
                  <div className="absolute left-0 top-0 w-[29.5%]">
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
                  <div className="absolute right-0 top-0 w-[29.5%]">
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

                {/* Sacred glow + Ganesh Ji centered beneath the arch crown */}
                <div
                  aria-hidden="true"
                  className={`hero-ganesha-glow pointer-events-none absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2 rounded-full ${
                    animate ? 'amb amb-breathe' : ''
                  }`}
                  style={{
                    width: '56%',
                    height: '88%',
                    ...(animate ? { '--dur': '8s' } : {}),
                  }}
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
                  className="absolute left-1/2 top-[16.5%] z-10 w-[33%] -translate-x-1/2 select-none drop-shadow-[0_8px_16px_rgba(95,48,15,0.18)]"
                />
              </div>
            </motion.div>

            <div className="mt-[clamp(2px,0.8svh,10px)] w-full [@media(min-width:640px)_and_(min-height:620px)]:-mt-2">
              <HeroTitle wedding={wedding} style={{ opacity: titleOpacity, y: titleY, visibility: upperVisibility }} />
            </div>
          </div>
        )}

        {/* 5 · Subtle Floating Rose Petals (kept clear of the text center) */}
        {animateHero && (
          <motion.div className="pointer-events-none absolute inset-0 z-[15]" style={{ opacity: petalOpacity, scale: nearScale, transformOrigin: fromPivot, visibility: nearVisibility }}>
            <PetalShower count={small ? 3 : 4} narrow={small} />
          </motion.div>
        )}

        {/* 6 · Bottom Circular Scroll Cue */}
        <div className="pointer-events-auto">
          <ScrollIndicator compact style={{ opacity: cueOpacity, visibility: cueVisibility }} onClick={enter} />
        </div>
        </div>
      </motion.div>
    </section>
  );
}
