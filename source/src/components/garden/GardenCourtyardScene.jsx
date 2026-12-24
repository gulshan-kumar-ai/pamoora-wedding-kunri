import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import ArtLayer from '../layout/ArtLayer';
import GardenBackdrop from './art/GardenBackdrop';
import ArcadeArt from './art/ArcadeArt';
import BalustradeArt from './art/BalustradeArt';
import GardenForeground from './art/GardenForeground';
import Peacock from './art/Peacock';
import Toran from '../hero/art/Toran';
import PetalRain from '../ui/PetalRain';
import InvitationCard from '../invitation/InvitationCard';
import { artwork } from '../../config/artwork';
import { useAmbient } from '../../hooks/useAmbient';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useLanguage } from '../../i18n';
import { useReducedMotion } from 'framer-motion';

/*
 * Peacocks are HTML-positioned so they stay on screen on narrow phones, but
 * their perch (half their height) is pinned to the balustrade's top rail at
 * artboard y = 640, i.e. 260 art units up from the bottom.
 */
const peacockBox = {
  '--pw': 'min(calc(var(--u) * 300), 38vw)',
  width: 'var(--pw)',
  bottom: 'calc(var(--u) * 260 - var(--pw) * 0.5)',
};
/* ~600 art units out from centre on desktop; hugs the screen edge on phones. */
const PEACOCK_INSET = 'clamp(-36px, calc(50% - var(--u) * 600), 40%)';

/**
 * Scene 2 — Royal garden courtyard.
 *
 * A sticky backdrop (mehrab arcade, balustrade with peacocks, garden) sits
 * behind the scrolling invitation card. It arrives veiled in ivory so it
 * continues seamlessly from the hero's doorway light, then layers drift at
 * different rates as the card scrolls past.
 */
export default function GardenCourtyardScene({ wedding }) {
  const ref = useRef(null);
  const invRef = useRef(null);
  const { t } = useLanguage();
  const animate = useAmbient(ref);
  const reduceMotion = useReducedMotion();
  const strut = animate && !reduceMotion;
  const g = artwork.garden;

  // The garden slides in under the last portion of the temple walk-in and fades in smoothly
  const { scrollYProgress: reveal } = useScroll({ target: ref, offset: ['start end', 'start 0.35'] });
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const { scrollYProgress: leaveP } = useScroll({ target: invRef, offset: ['center center', 'end start'] });

  const stageOpacity = useTransform(reveal, [0, 1], [0, 1]);
  const arcadeY = useTransform(p, [0, 1], ['2%', '-2%']);
  const railY = useTransform(p, [0, 1], ['5%', '-5%']);
  const groundY = useTransform(p, [0, 1], ['8%', '-8%']);
  const toranY = useTransform(p, [0.15, 0.5], ['0%', '-110%']);
  const isNarrow = useMediaQuery('(max-width: 639px)');
  const dimMax = isNarrow ? 0.24 : 0.16;
  const dim = useTransform(p, [0.25, 0.45, 0.75, 0.9], [0, dimMax, dimMax, 0]);

  const cardRecedeScale = useTransform(leaveP, [0.15, 0.95], [1, reduceMotion ? 1 : isNarrow ? 0.97 : 0.94]);
  const cardRecedeRotateX = useTransform(leaveP, [0.15, 0.95], [0, reduceMotion ? 0 : isNarrow ? 1.5 : 4]);
  const cardRecedeY = useTransform(leaveP, [0.15, 0.95], [0, reduceMotion ? 0 : -14]);
  const cardRecedeOpacity = useTransform(leaveP, [0.2, 0.95], [1, reduceMotion ? 1 : 0.75]);
  const burgundyWash = useTransform(leaveP, [0.15, 0.85], [0, 0.92]);

  return (
    <section ref={ref} data-spills className="relative -mt-[34svh]" aria-label={t('formalInvitation')}>
      {/* Sticky backdrop */}
      <motion.div className="stage pointer-events-none sticky top-0 h-[100svh] w-full overflow-hidden bg-[#5D7C38]" style={{ opacity: stageOpacity }}>
        <ArtLayer image={g.backdrop}>
          <GardenBackdrop />
        </ArtLayer>
        <ArtLayer image={g.arcade} style={{ y: arcadeY }}>
          <ArcadeArt />
        </ArtLayer>
        <ArtLayer image={g.balustrade} style={{ y: railY }}>
          <BalustradeArt />
        </ArtLayer>
        <ArtLayer image={g.foreground} style={{ y: groundY }}>
          <GardenForeground animate={animate} />
        </ArtLayer>
        <motion.div className="pointer-events-none absolute inset-0" style={{ y: railY }} aria-hidden="true">
          {/* Strut (side to side) and hop are CSS animations on two wrappers, so both run on the GPU */}
          <div className={`absolute ${strut ? 'amb amb-strut' : ''}`} style={{ ...peacockBox, left: PEACOCK_INSET, '--walk': '5%', '--dur': '9s' }}>
            <div className={strut ? 'amb amb-hop' : undefined} style={{ '--hop1': '-3px', '--hop2': '-2px', '--dur': '9s' }}>
              {g.peacock ? <img src={g.peacock} alt="" className="h-auto w-full" /> : <Peacock className="h-auto w-full" animate={animate} />}
            </div>
          </div>
          <div className={`absolute ${strut ? 'amb amb-strut' : ''}`} style={{ ...peacockBox, right: PEACOCK_INSET, '--walk': '-5%', '--dur': '9.5s' }}>
            <div className={strut ? 'amb amb-hop' : undefined} style={{ '--hop1': '-2px', '--hop2': '-3px', '--dur': '9.5s' }}>
              {g.peacock ? (
                <img src={g.peacock} alt="" className="h-auto w-full -scale-x-100" />
              ) : (
                <Peacock className="h-auto w-full" animate={animate} flip />
              )}
            </div>
          </div>
        </motion.div>
        <ArtLayer
          image={artwork.toran}
          className="absolute inset-x-0 top-0 h-[clamp(84px,12.5vw,170px)]"
          imageClassName="h-full w-full object-cover object-top"
          style={{ y: toranY }}
        >
          <Toran className="h-full w-full" shadow="md:drop-shadow-[0_6px_10px_rgba(80,30,10,0.25)]" animate={animate} />
        </ArtLayer>

        {/* Marigold petals + gold sparkles drifting through the scene */}
        {animate && <PetalRain />}

        {/* Gentle dimming while the card is being read */}
        <motion.div className="absolute inset-0 bg-charcoal" style={{ opacity: dim }} aria-hidden="true" />

        {/* Phase 1 → Phase 2 smooth atmospheric cross-dissolve into royal burgundy hall */}
        <motion.div
          className="absolute inset-0"
          style={{
            opacity: burgundyWash,
            background: 'radial-gradient(ellipse at 50% 42%, #4B0812 0%, #32040B 56%, #200105 100%)',
          }}
          aria-hidden="true"
        />
      </motion.div>

      {/* Scrolling content over the backdrop */}
      <div className="relative z-10 -mt-[100svh] px-3 pb-12 pt-[40svh] sm:px-6 sm:pb-20 sm:pt-[44svh]">
        <div ref={invRef} id="invitation" style={{ perspective: '1200px' }}>
          <motion.div
            className="relative isolate"
            style={{
              scale: cardRecedeScale,
              rotateX: cardRecedeRotateX,
              y: cardRecedeY,
              opacity: cardRecedeOpacity,
              transformOrigin: '50% 35%',
            }}
          >
            {/* Warm lamplight behind the card, lifting it off the busy garden */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[3%] -z-10 h-[94%] w-[min(640px,calc(100vw-48px))] -translate-x-1/2 rounded-[48px] xl:w-[min(700px,calc(100vw-48px))]"
              style={{ background: 'rgba(255,242,214,0.9)', boxShadow: '0 0 110px 80px rgba(255,242,214,0.82)' }}
            />
            <InvitationCard wedding={wedding} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
