import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';
import PetalRain from '../ui/PetalRain';
import InvitationCard from '../invitation/InvitationCard';
import { useAmbient } from '../../hooks/useAmbient';
import { useIsSmallScreen, useMediaQuery } from '../../hooks/useMediaQuery';
import { useLanguage } from '../../i18n';
import DiyaFlames from '../hero/art/DiyaFlames';
import { AXIS, PASS, WINGS_QUERY, clamp01, ramp } from '../hero/heroCamera';
import { getCardViewportBounds, CARD_UNROLL_START, CARD_UNROLL_END, CARD_STICKY_VH } from '../invitation/cardBounds';
import { useWalk } from '../hero/useWalk';
import { COURT, COURT_WIDE, PEACOCK_URN, PEACOCK_URN_MD, PILLAR } from './court';

function useCardPlace(ref, stageW, stageH) {
  const [height, setHeight] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => setHeight(el.offsetHeight);
    measure();
    if (!('ResizeObserver' in window)) return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  const { topClear, bottomClear, avail } = getCardViewportBounds(stageW, stageH);
  const top = Math.max(topClear, Math.round((topClear + (stageH - bottomClear) - height) / 2));
  return { height, top, avail };
}

/** The golden arch and its flowers, carried by two pillars where the screen is wide enough for them. */
function CourtFrame({ landscape }) {
  if (landscape) {
    return (
      <>
        {['left-0', 'right-0 -scale-x-100'].map((side) => (
          <div key={side} className={`absolute bottom-0 top-[min(21vw,46svh)] w-[clamp(64px,8vw,150px)] ${side}`}>
            <div className="absolute bottom-[-2%] left-[-10%] h-[5%] w-[125%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(56,22,4,0.5)_0%,rgba(56,22,4,0.2)_50%,transparent_76%)]" />
            <img
              src={PILLAR}
              alt=""
              draggable="false"
              className="absolute left-[-34%] top-0 h-full w-full max-w-none select-none object-fill"
            />
          </div>
        ))}
        <img
          src="art/hero/arch-desktop.webp"
          alt=""
          draggable="false"
          className="absolute left-1/2 top-[60px] aspect-[1738/432] h-auto w-full max-w-none -translate-x-1/2 select-none"
          style={{
            maskImage: 'linear-gradient(to bottom, transparent 0px, black 12px, black 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, transparent 0px, black 12px, black 100%)',
          }}
        />
      </>
    );
  }
  const corner = 'absolute top-0 h-auto w-[clamp(64px,19.5vw,98px)] [@media(min-width:640px)_and_(min-height:620px)]:w-[clamp(112px,17vw,156px)] [@media(min-width:640px)_and_(min-height:501px)_and_(max-height:619px)]:w-[clamp(72px,11vw,96px)] short:!w-[clamp(46px,8vw,64px)] select-none';
  return (
    <>
      <img src="art/hero/floral-corner-left.webp" alt="" draggable="false" className={`${corner} left-0`} />
      <img src="art/hero/floral-corner-left.webp" alt="" draggable="false" className={`${corner} right-0 -scale-x-100`} />
    </>
  );
}

/**
 * Scene 2 — the temple's inner court, where the invitation hangs.
 *
 * It starts at the very top of the page, pinned underneath the temple scene, and is seen first
 * through the temple's doorway. Both scenes follow one timeline (heroCamera.js): the court grows
 * out of the doorway, the rolled invitation comes forward and unrolls, all with the guest's own
 * scrolling. When the walk ends the card is let go (plain `position: sticky`) and the page scrolls on.
 */
export default function GardenCourtyardScene({ wedding }) {
  const ref = useRef(null);
  const stageRef = useRef(null);
  const cardRef = useRef(null);
  const { t } = useLanguage();
  const animate = useAmbient(ref);
  const { camera, follow, reduceMotion } = useWalk(stageRef);
  const { W, H, L } = camera;
  const isNarrow = useMediaQuery('(max-width: 639px)');
  const small = useIsSmallScreen();
  const card = useCardPlace(cardRef, W, H);
  const place = useRef(card);
  place.current = card;
  const wide = useMediaQuery(WINGS_QUERY);
  const landscape = useMediaQuery('(min-width: 900px) and (min-height: 501px) and (orientation: landscape)');

  // With motion reduced the court simply stands there while the temple fades
  const still = reduceMotion;

  // The court, seen through the doorway
  const windowBox = useTransform(follow((v, cam) => (still ? 'none' : cam.courtWindow(v)[0])));
  const courtBox = useTransform(follow((v, cam) => (still ? 'none' : cam.courtWindow(v)[1])));
  const courtVisibility = useTransform(follow((v) => (!still && v < PASS ? 'hidden' : 'visible')));
  const courtActiveFlag = useTransform(follow((v, cam, y) => (still || v >= PASS - 0.03) && y <= cam.H * (CARD_STICKY_VH + 0.55)));
  const [courtActive, setCourtActive] = useState(false);
  useEffect(() => {
    setCourtActive(courtActiveFlag.get());
    return courtActiveFlag.on('change', setCourtActive);
  }, [courtActiveFlag]);
  const animateCourt = animate && courtActive;
  const veil = useTransform(follow((v) => (still ? 0 : 1 - ramp(v, PASS, 0.815))));

  // The invitation: small coiled preview in the doorway, unrolling top-to-down in full view,
  // plus a gentle vertical read pan whenever the readable scroll height exceeds short phone screens.
  const cardWidth = Math.min(W - 24, 680);
  const cardScale = useTransform(follow((v, cam) => (still ? 1 : cam.cardScale(v, cardWidth))));
  const cardY = useTransform(follow((v, cam, y) => {
    if (still) return 0;
    const { top, height, avail } = place.current;
    const drop = cam.cardDrop(v, cardWidth, top);
    const overflow = Math.max(0, height - avail + 12);
    if (!overflow) return drop;
    const readPan = overflow * ramp(y / Math.max(1, cam.H), CARD_UNROLL_END + 0.04, CARD_STICKY_VH - 0.14);
    return drop - readPan;
  }));
  const cardOpacity = useTransform(follow((v) => (still ? ramp(v, 0.5, 0.8) : ramp(v, PASS + 0.01, 0.8))));
  const unrolled = useTransform(follow((_v, cam, y) => {
    if (still) return 1;
    const start = cam.H * CARD_UNROLL_START;
    const end = cam.H * CARD_UNROLL_END;
    const prog = clamp01((y - start) / Math.max(1, end - start));
    // Smooth top-to-down unroll curve so guests clearly watch the crimson scroll open downward
    return prog * prog * (3 - 2 * prog);
  }));
  const eased = useSpring(unrolled, { stiffness: 115, damping: 24, mass: 0.9, restDelta: 0.0005 });
  const open = useTransform(eased, (v) => (v > 0.996 ? 1 : v)); // flat and sharp the moment it is open

  const cardLayer = useTransform(open, (v) => (v >= 1 ? 'auto' : 'transform')); // painted once until it is open

  // Leaving: begins only once the extended sticky showcase hold releases and the card scrolls up
  const leaving = (v, cam, y) => {
    const { height, top } = place.current;
    const holdEnd = cam.H * CARD_STICKY_VH;
    return clamp01((y - holdEnd) / Math.max(1, top + height * 0.85));
  };
  const dimMax = isNarrow ? 0.26 : 0.18;
  const dim = useTransform(follow((v, cam, y) => dimMax * (still ? 1 : ramp(v, 0.84, 1)) * (1 - ramp(leaving(v, cam, y), 0.5, 0.9))));
  const burgundyWash = useTransform(follow((v, cam, y) => 0.92 * clamp01((leaving(v, cam, y) - 0.15) / 0.7)));
  const recede = (from, to) => (v, cam, y) => from + (to - from) * clamp01((leaving(v, cam, y) - 0.15) / 0.8);
  const recedeScale = useTransform(follow(recede(1, still ? 1 : isNarrow ? 0.97 : 0.94)));
  const recedeRotateX = useTransform(follow(recede(0, still ? 0 : isNarrow ? 1.5 : 4)));
  const recedeY = useTransform(follow(recede(0, still ? 0 : -14)));
  const recedeOpacity = useTransform(follow(recede(1, still ? 1 : 0.75)));

  // Room under the card: at least enough that the next scene waits below the screen until the walk is over
  const below = Math.max(isNarrow ? 48 : 80, L - card.top - card.height + 18);

  // Art units → px: the court's floor always reaches the foot of the screen
  const court = wide ? COURT_WIDE : COURT;
  const k = Math.max(H / 900, W / (court.width - 12));
  const at = (x, y, width, height) => ({
    left: W / 2 + (x - AXIS) * k,
    top: H + (y - 1018) * k,
    width: width * k,
    height: height * k,
  });
  // Peacocks on the flower urns: at the court's corners, or beside the carpet on a phone
  const bird = wide ? { x: 300, y: 340, size: 1 } : { x: 614, y: 473, size: 0.55 };
  const birds = [
    at(bird.x, bird.y, 260 * bird.size, 310 * bird.size),
    at(AXIS * 2 - bird.x - 260 * bird.size, bird.y, 260 * bird.size, 310 * bird.size),
  ];

  return (
    <section ref={ref} data-spills className="relative isolate z-0 -mt-[calc(100vh+75svh)]" aria-label={t('formalInvitation')}>
      {/* The court, pinned */}
      <div className="stage hero-ivory-bg pointer-events-none sticky top-0 h-[100vh] w-full overflow-hidden">
        <div ref={stageRef} className="absolute inset-x-0 top-0 h-[100svh]" />
        <motion.div
          className="absolute inset-0 overflow-hidden will-change-transform"
          style={{ transform: windowBox, transformOrigin: '0 0', visibility: courtVisibility }}
          aria-hidden="true"
        >
          <motion.div className="absolute inset-0 will-change-transform" style={{ transform: courtBox, transformOrigin: '0 0' }}>
            <img
              src={small && court.mobileSrc ? court.mobileSrc : court.src}
              alt=""
              draggable="false"
              className="absolute max-w-none select-none"
              style={at(court.x, court.y, court.width, court.height)}
            />
            <DiyaFlames place={at} animate={animateCourt} />
            {birds.map((box, i) => (
              <div key={box.left} className="absolute" style={box}>
                {!wide && (
                  <div className="absolute bottom-[-4%] left-[45%] h-[9%] w-[48%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(56,22,4,0.5)_0%,rgba(56,22,4,0.2)_50%,transparent_76%)]" style={i ? { left: '7%' } : undefined} />
                )}
                <img src={small ? PEACOCK_URN_MD : PEACOCK_URN} alt="" draggable="false" className={`relative h-full w-full select-none ${i ? '-scale-x-100' : ''}`} />
              </div>
            ))}
            <CourtFrame landscape={landscape} />
            {/* The doorway's golden light, clearing as the guest steps through */}
            <motion.div className="absolute inset-0 bg-[#FFE6AE]" style={{ opacity: veil }} />
          </motion.div>
        </motion.div>

        {/* Marigold petals drifting through the court */}
        {animateCourt && (
          <motion.div className="absolute inset-0" style={{ visibility: courtVisibility, opacity: cardOpacity }}>
            <PetalRain />
          </motion.div>
        )}

        {/* Warm shade around the card while it is being read */}
        <motion.div className="absolute inset-0 bg-[#3A1606]" style={{ opacity: dim }} aria-hidden="true" />

        {/* Phase 1 → Phase 2 smooth atmospheric cross-dissolve into royal burgundy hall */}
        <motion.div
          className="absolute inset-0"
          style={{
            opacity: burgundyWash,
            background: 'radial-gradient(ellipse at 50% 42%, #4B0812 0%, #32040B 56%, #200105 100%)',
          }}
          aria-hidden="true"
        />
      </div>

      {/* The invitation hangs still for the length of the walk, then scrolls with the page */}
      <div className="relative z-10 -mt-[100vh] px-3 sm:px-6" style={{ paddingTop: card.top, paddingBottom: below }}>
        <div>
          <div ref={cardRef} id="invitation" className="sticky" style={{ top: card.top, perspective: '1200px' }}>
            <motion.div style={{ scale: cardScale, y: cardY, opacity: cardOpacity, transformOrigin: '50% 0', willChange: cardLayer }}>
              <motion.div
                className="relative isolate"
                style={{ scale: recedeScale, rotateX: recedeRotateX, y: recedeY, opacity: recedeOpacity, transformOrigin: '50% 35%' }}
              >
                <InvitationCard wedding={wedding} open={open} />
              </motion.div>
            </motion.div>
          </div>
          <div aria-hidden="true" style={{ height: `${Math.round(CARD_STICKY_VH * 100)}svh` }} />
        </div>
      </div>
    </section>
  );
}
