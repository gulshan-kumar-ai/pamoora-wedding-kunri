import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import ArtLayer from '../layout/ArtLayer';
import SkyArt from './art/SkyArt';
import DistantArt from './art/DistantArt';
import TempleArt from './art/TempleArt';
import CourtyardArt from './art/CourtyardArt';
import FloralUrn from './art/FloralUrn';
import Toran from './art/Toran';
import Diya from './art/Diya';
import PetalShower from './art/PetalShower';
import HazeLayer from './layers/HazeLayer';
import HeroTitle from './HeroTitle';
import ScrollIndicator from '../ui/ScrollIndicator';
import { artwork } from '../../config/artwork';
import { scrollToY } from '../../hooks/useSmoothScroll';
import { useAmbient } from '../../hooks/useAmbient';
import { useIsSmallScreen } from '../../hooks/useMediaQuery';
import { useLanguage } from '../../i18n';

/*
 * The camera dollies towards the temple doorway as you scroll.
 * Zoom origin = bottom-centre of the front steps (artboard x 720, y 700),
 * i.e. 200 art units up from the bottom edge. `--u` is set by `.stage`.
 */
const DOOR_ORIGIN = '50% calc(100% - var(--u) * 200)';
/* Doorway centre once the temple has zoomed in, for the light-burst overlay. */
const DOOR_GLOW_AT = '50% calc(100% - var(--u) * 460)';

/**
 * Scene 1 — A royal palace entrance at golden hour.
 *
 * Section is 260svh tall; its inner stage is sticky for the first 160svh so the
 * scroll drives a layered parallax "walk-in", ending in a burst of doorway
 * light that hands off to the next (ivory) scene.
 *
 * Depth rates, back → front:
 *   sky 1.12× · horizon 1.5× · temple 3.2× · courtyard 3.6× · urns/toran exit the frame
 */
export default function HeroScene({ wedding }) {
  const ref = useRef(null);
  const { t } = useLanguage();
  const animate = useAmbient(ref);
  const small = useIsSmallScreen();
  // Loops inside the full-screen SVG layers force those layers to be redrawn every
  // frame while they are also being zoomed. On phones, keep them still and let the
  // small pieces (urn diyas, toran, petals) carry the ambient motion.
  const animateBig = animate && !small;

  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  // Typography & cues (immediately visible at scrollY = 0; fades gently as you walk in)
  const titleOpacity = useTransform(p, [0, 0.14, 0.52], [1, 1, 0]);
  const titleY = useTransform(p, [0, 0.55], [0, -90]);
  const titleScale = useTransform(p, [0, 0.55], [1, 0.96]);
  const cueOpacity = useTransform(p, [0, 0.18], [1, 0]);

  // Depth layers — restrained movement
  const skyY = useTransform(p, [0, 1], ['0%', '6%']);
  const skyScale = useTransform(p, [0, 1], [1, 1.08]);
  const distantScale = useTransform(p, [0, 1], [1, 1.28]);
  const templeScale = useTransform(p, [0, 1], [1, 2.1]);
  const veilOpacity = useTransform(p, [0, 0.45], [1, 0]);
  const hazeScale = useTransform(p, [0, 1], [1, 1.65]);
  const hazeOpacity = useTransform(p, [0.55, 0.9], [1, 0.35]);
  const floorScale = useTransform(p, [0, 1], [1, 2.25]);

  // Foreground framing pieces slide gently out of shot
  const urnLeftX = useTransform(p, [0, 0.85], ['0%', '-65%']);
  const urnRightX = useTransform(p, [0, 0.85], ['0%', '65%']);
  const urnY = useTransform(p, [0, 0.85], ['0%', '20%']);
  const urnScale = useTransform(p, [0, 0.85], [1, 1.4]);
  const toranY = useTransform(p, [0, 0.5], ['0%', '-110%']);
  const petalOpacity = useTransform(p, [0, 0.65], [1, 0]);

  // Doorway light → ivory hand-off to the next scene
  const glowOpacity = useTransform(p, small ? [0.45, 0.82] : [0.45, 0.85], [0, 0.95]);
  const whiteout = useTransform(p, small ? [0.65, 0.95] : [0.72, 0.98], [0, 0.72]);

  // On a short phone screen (or with large text) the names and dates can reach down to the
  // "Scroll to Enter" cue. Measure the layout boxes (not the animated ones): where the words
  // don't fit, a small gold arrow takes their place; where even that doesn't, no cue.
  const stageRef = useRef(null);
  const [cueMode, setCueMode] = useState('full');
  useEffect(() => {
    const stage = stageRef.current;
    const title = stage?.querySelector('[data-hero-title]');
    const cue = stage?.querySelector('[data-hero-cue-anchor]');
    if (!title || !cue || !('ResizeObserver' in window)) return undefined;
    const check = () => {
      const bottom = title.offsetTop + title.offsetHeight;
      if (bottom + 12 <= cue.offsetTop) setCueMode('compact');
      else setCueMode('none');
    };
    const ro = new ResizeObserver(check);
    ro.observe(stage);
    ro.observe(title);
    document.fonts?.ready.then(check);
    return () => ro.disconnect();
  }, []);

  // Under a mouse, each layer drifts a few pixels against the pointer by its depth (data-depth),
  // the near ones more than the far: a gentle parallax while the page is at rest. The transforms are
  // set on each layer directly (a CSS variable on the stage would restyle every shape inside it), and
  // .hero-depth eases them. Full-scene layers are drawn 2% larger (data-zoom) so no edge ever shows.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !animateBig || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    const layers = [...stage.querySelectorAll('[data-depth]')].map((el) => ({
      el,
      depth: Number(el.dataset.depth),
      zoom: el.dataset.zoom ? ` scale(${el.dataset.zoom})` : '',
    }));
    let frame = 0;
    let mx = 0;
    let my = 0;
    const apply = () => {
      frame = 0;
      layers.forEach(({ el, depth, zoom }) => {
        el.style.transform = `translate3d(${(-mx * depth).toFixed(2)}px, ${(-my * depth * 0.6).toFixed(2)}px, 0)${zoom}`;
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
  }, [animateBig]);

  const enter = () => {
    const el = ref.current;
    if (el) scrollToY(el.offsetTop + el.offsetHeight - window.innerHeight, 1.1);
  };

  const urnRightImage = artwork.urnRight ?? artwork.urnLeft;

  // Compact, purposeful temple walk-in: 112svh on phones, 145svh on desktop
  return (
    <section ref={ref} className="relative h-[112svh] bg-[#D9A577] sm:h-[145svh]" aria-label={t('invitationAria')}>
      <div ref={stageRef} className="stage sticky top-0 h-[100svh] w-full overflow-hidden bg-ivory">
        {/* 1 · Sky */}
        <div className="hero-depth pointer-events-none absolute inset-0" data-depth="3" data-zoom="1.02">
          <ArtLayer image={artwork.sky} style={{ y: skyY, scale: skyScale, transformOrigin: '50% 100%' }}>
            <SkyArt animate={animateBig} />
          </ArtLayer>
        </div>

        {/* 2 · Distant horizon */}
        <div className="hero-depth pointer-events-none absolute inset-0" data-depth="5" data-zoom="1.02">
          <ArtLayer image={artwork.distant} style={{ scale: distantScale, transformOrigin: DOOR_ORIGIN }}>
            <DistantArt />
          </ArtLayer>
        </div>

        {/* 3 · Palace */}
        <div className="hero-depth pointer-events-none absolute inset-0" data-depth="8" data-zoom="1.02">
          <ArtLayer image={artwork.temple} style={{ scale: templeScale, transformOrigin: DOOR_ORIGIN }}>
            <TempleArt animate={animateBig} />
          </ArtLayer>
        </div>

        {/* Evening light passing slowly over the stone (computers only) */}
        {animateBig && (
          <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden" style={{ opacity: veilOpacity }}>
            <div className="hero-sheen amb amb-sheen absolute inset-y-0 left-[-30%] w-[160%]" style={{ '--dur': '26s' }} />
          </motion.div>
        )}

        {/* 4 · Mist and golden light at the palace's foot */}
        <div className="hero-depth pointer-events-none absolute inset-0" data-depth="8" data-zoom="1.02">
          <HazeLayer
            veilStyle={{ opacity: veilOpacity }}
            style={{ scale: hazeScale, opacity: hazeOpacity, transformOrigin: DOOR_ORIGIN }}
          />
        </div>

        {/* 5 · Courtyard floor, carpet, diya rows */}
        <div className="hero-depth pointer-events-none absolute inset-0" data-depth="11" data-zoom="1.02">
          <ArtLayer image={artwork.courtyard} style={{ scale: floorScale, transformOrigin: DOOR_ORIGIN }}>
            <CourtyardArt animate={animateBig} />
          </ArtLayer>
        </div>

        {/* 6 · Foreground urns with brass diyas */}
        <div className="hero-depth pointer-events-none absolute inset-0" data-depth="18">
          <ArtLayer
            image={artwork.urnLeft}
            className="absolute bottom-[-2svh] left-[-6vw] w-[clamp(120px,22vw,340px)] sm:left-[1vw] short:w-[17vw]"
            imageClassName="h-auto w-full"
            style={{ x: urnLeftX, y: urnY, scale: urnScale, transformOrigin: '0% 100%' }}
          >
            <FloralUrn className="h-auto w-full" shadow="md:drop-shadow-[0_18px_30px_rgba(80,30,10,0.35)]" seed={3} animate={animate} />
            <Diya className="absolute bottom-[2%] right-[-38%] hidden w-[44%] md:block" animate={animateBig} seed={4} />
          </ArtLayer>
          <ArtLayer
            image={urnRightImage}
            className="absolute bottom-[-2svh] right-[-6vw] w-[clamp(120px,22vw,340px)] sm:right-[1vw] short:w-[17vw]"
            imageClassName={`h-auto w-full ${artwork.urnRight ? '' : '-scale-x-100'}`}
            style={{ x: urnRightX, y: urnY, scale: urnScale, transformOrigin: '100% 100%' }}
          >
            <FloralUrn className="h-auto w-full -scale-x-100" shadow="md:drop-shadow-[0_18px_30px_rgba(80,30,10,0.35)]" seed={8} animate={animate} />
            <Diya className="absolute bottom-[2%] left-[-38%] hidden w-[44%] md:block" animate={animateBig} seed={9} />
          </ArtLayer>
        </div>

        {/* 7 · Toran garland framing the top edge (a little wider than the screen, for the drift) */}
        <div className="hero-depth pointer-events-none absolute inset-x-[-12px] top-0 z-10" data-depth="6">
          <ArtLayer
            image={artwork.toran}
            className="absolute inset-x-0 top-0 h-[clamp(84px,11vw,152px)] short:h-[68px]"
            imageClassName="h-full w-full object-cover object-top"
            style={{ y: toranY }}
          >
            <Toran className="h-full w-full" shadow="md:drop-shadow-[0_6px_10px_rgba(80,30,10,0.3)]" animate={animate} />
          </ArtLayer>
        </div>

        {animate && (
          <motion.div className="absolute inset-0 z-10" style={{ opacity: petalOpacity }}>
            <PetalShower count={small ? 4 : 6} />
          </motion.div>
        )}

        {/* Typography overlay */}
        <HeroTitle wedding={wedding} animate={animate} style={{ opacity: titleOpacity, y: titleY, scale: titleScale }} />

        {/* Subtle downward chevron only when space permits (no "Scroll to Enter" entrance prompt) */}
        <div data-hero-cue-anchor="" className="pointer-events-none absolute inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] h-12" />
        {cueMode !== 'none' && <ScrollIndicator compact style={{ opacity: cueOpacity }} onClick={enter} />}

        {/* Light pouring from the doorway, then fade to ivory */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-40"
          style={{
            opacity: glowOpacity,
            background: `radial-gradient(circle at ${DOOR_GLOW_AT}, rgba(255,246,218,0.95) 0%, rgba(255,226,160,0.55) 18%, rgba(253,248,240,0) 55%)`,
          }}
        />
        <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 z-40 bg-ivory" style={{ opacity: whiteout }} />
      </div>
    </section>
  );
}
