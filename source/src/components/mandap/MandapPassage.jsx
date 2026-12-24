import { useEffect, useRef } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import Ornament from '../ui/Ornament';
import { useAmbient } from '../../hooks/useAmbient';
import { useIsSmallScreen, useMediaQuery } from '../../hooks/useMediaQuery';
import { useLanguage } from '../../i18n';
import {
  ArchCrownCap,
  ArchPlinthCap,
  ArchSideRails,
  BrassPedestalDiya,
  CornerFloralCluster,
  GoldTemplePilaster,
  HallFloor,
  HallMarigolds,
  HangingLantern,
  MandalaMedallion,
  RoyalElephants,
  VelvetCurtains,
} from './RoyalHallDecor';

/**
 * Splits "THE TWINS · GROUVE & GULSHAN" (or localized equivalent) so Latin groom names
 * retain LTR integrity inside Urdu / Sindhi RTL layouts.
 */
function TwinsSignature({ text }) {
  if (!text) return null;
  const parts = text.split(' · ');
  if (parts.length < 2) {
    return (
      <span className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#7D521B] sm:text-[11.5px] sm:tracking-[0.2em]">
        {text}
      </span>
    );
  }
  const [label, ...rest] = parts;
  const names = rest.join(' · ');
  return (
    <span className="inline-flex flex-col items-center justify-center gap-x-2 gap-y-0 font-sans text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#7D521B] rtl:tracking-normal sm:flex-row sm:text-[11.5px] sm:tracking-[0.2em]">
      <span>{label}</span>
      <span aria-hidden="true" className="hidden text-[#B88628] sm:inline">·</span>
      <bdi dir="ltr" className="tracking-[0.14em] sm:tracking-[0.18em]">{names}</bdi>
    </span>
  );
}

/**
 * Fine royal bottom filigree swirl sitting below the twin brothers' names.
 */
function SignatureFlourish() {
  return (
    <svg viewBox="0 0 120 20" className="mt-1 h-3 w-20 text-[#B88628] opacity-75 sm:mt-1.5" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        <path d="M12 10 Q34 10 46 6 Q53 3 60 10 Q67 17 74 14 Q86 10 108 10" strokeWidth="1.2" />
        <path d="M44 10 Q52 16 60 10 Q68 4 76 10" strokeWidth="1" strokeOpacity="0.65" />
        <circle cx="60" cy="10" r="2.2" fill="currentColor" stroke="none" />
        <circle cx="38" cy="10" r="1.4" fill="currentColor" stroke="none" />
        <circle cx="82" cy="10" r="1.4" fill="currentColor" stroke="none" />
      </g>
    </svg>
  );
}

/**
 * Scene 3 — Royal Burgundy Wedding Hall ("Meet the Couples").
 *
 * Replaces the green floral passage with a richly layered burgundy velvet & antique-gold arch hall:
 *  - Desktop: Continuous reversible scroll-driven 3D choreography across ~156svh (enter + brisk settle),
 *    transitioning seamlessly out of the receding green garden courtyard into full royal glow.
 *  - Mobile: Compact recomposed non-pinned panel that breathes cleanly around wrapped text with zero
 *    horizontal overflow, lighter ambient motion, and crisp multilingual / RTL typography.
 */
export default function MandapPassage({ eyebrow, title, story, storyBy }) {
  const ref = useRef(null);
  const animate = useAmbient(ref);
  const reduce = useReducedMotion();
  const small = useIsSmallScreen();
  const unpinned = true;
  const isCoarse = useMediaQuery('(pointer: coarse)');
  const { rtl } = useLanguage();

  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ['start end', 'start 0.25'],
  });

  // Subtle interactive 3D tilt + golden surface light sheen on desktop hover
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const pointerRx = useSpring(useTransform(mouseY, [-0.5, 0.5], [1.8, -1.8]), { stiffness: 150, damping: 24 });
  const pointerRy = useSpring(useTransform(mouseX, [-0.5, 0.5], [-2.2, 2.2]), { stiffness: 150, damping: 24 });
  const sheenX = useSpring(useTransform(mouseX, [-0.5, 0.5], [22, 78]), { stiffness: 140, damping: 24 });
  const sheenY = useSpring(useTransform(mouseY, [-0.5, 0.5], [18, 70]), { stiffness: 140, damping: 24 });
  const sheenBg = useMotionTemplate`radial-gradient(circle at ${sheenX}% ${sheenY}%, rgba(255,244,200,0.16) 0%, rgba(255,244,200,0) 62%)`;

  useEffect(() => {
    if (reduce || small || isCoarse) {
      mouseX.set(0);
      mouseY.set(0);
    }
  }, [reduce, small, isCoarse, mouseX, mouseY]);

  const handlePointerMove = (e) => {
    if (reduce || small || isCoarse) return;
    const r = e.currentTarget.getBoundingClientRect();
    mouseX.set(Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5)));
    mouseY.set(Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5)));
  };
  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // Phase 2 — Royal hall decor enters & deepens from burgundy atmosphere
  const glowScale = useTransform(p, [0, 0.62], reduce || unpinned ? [1, 1] : [0.88, 1.04]);
  const glowOpacity = useTransform(p, [0.04, 0.55], reduce ? [1, 1] : [0.35, 1]);
  const mandalaOpacity = useTransform(p, [0.14, 0.62], reduce ? [0.22, 0.22] : [0, 0.24]);
  const mandalaScale = useTransform(p, [0.14, 0.62], reduce || unpinned ? [1, 1] : [0.9, 1]);
  const drapeY = useTransform(p, [0.06, 0.58], reduce || unpinned ? [0, 0] : [-18, 0]);
  const garlandY = useTransform(p, [0.05, 0.56], reduce || unpinned ? [0, 0] : [-28, 0]);
  const lanternY = useTransform(p, [0.16, 0.64], reduce || unpinned ? [0, 0] : [-22, 0]);
  const lanternOpacity = useTransform(p, [0.16, 0.56], reduce ? [1, 1] : [0, 1]);
  const diyaOpacity = useTransform(p, [0.22, 0.64], reduce ? [1, 1] : [0.18, 1]);
  const floralOpacity = useTransform(p, [0.32, 0.72], reduce ? [1, 1] : [0.15, 1]);
  const floralScale = useTransform(p, [0.32, 0.72], reduce || unpinned ? [1, 1] : [0.86, 1]);

  // Phase 2 → 3 — Central ivory arch panel rises smoothly in 3D space and mounts with shadow depth
  const panelY = useTransform(p, unpinned ? [0, 0.85] : [0.12, 0.72], reduce ? [0, 0] : unpinned ? [26, 0] : [76, 0]);
  const panelZ = useTransform(p, unpinned ? [0, 0.85] : [0.12, 0.72], reduce || unpinned ? [0, 0] : [-120, 0]);
  const panelScrollRx = useTransform(p, unpinned ? [0, 0.85] : [0.12, 0.72], reduce || unpinned ? [0, 0] : [9, 0]);
  const panelScale = useTransform(p, unpinned ? [0, 0.85] : [0.12, 0.72], reduce ? [1, 1] : unpinned ? [0.96, 1] : [0.91, 1]);
  const panelOpacity = useTransform(p, unpinned ? [0, 0.55] : [0.08, 0.48], reduce ? [1, 1] : [0.42, 1]);
  const panelShadow = useTransform(p, [0.18, 0.74], reduce ? [0.9, 0.9] : [0.28, 0.94]);

  const combinedRotateX = useTransform([panelScrollRx, pointerRx], ([srx, prx]) => srx + prx);

  // Text stays immediately legible without waiting on scroll opacity thresholds
  const step1Opacity = 1;
  const step1Y = 0;
  const step2Opacity = 1;
  const step2Y = 0;
  const step2Scale = 1;
  const step3Opacity = 1;
  const step3Y = 0;
  const step4Opacity = 1;
  const step4Y = 0;

  // Seam veil dissolves top boundary smoothly during Phase 2 arrival
  const topSeamOpacity = useTransform(p, [0.15, 0.7], reduce ? [0.35, 0.35] : [1, 0.35]);

  return (
    <section
      ref={ref}
      id="meet-the-couples"
      className="relative -mt-4 bg-[#200105]"
      aria-label={title}
    >
      <div
        className="relative flex w-full flex-col items-center justify-center overflow-hidden bg-[#200105] px-3 pb-5 pt-4 sm:px-6 sm:pb-8 sm:pt-6"
        style={{ perspective: '1400px' }}
      >
        {/* Top atmospheric blend over curtains & pilasters so Phase 2 enters with zero hard horizon seam */}
        <motion.div
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-24 bg-gradient-to-b from-[#200105] via-[#200105]/80 to-transparent"
          style={{ opacity: topSeamOpacity }}
          aria-hidden="true"
        />
        {/* 1 · Deep Burgundy Velvet Backdrop & Radiant Golden Atmosphere */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 74% 66% at 50% 44%, #6D101D 0%, #480711 46%, #2C0309 80%, #1C0105 100%)',
          }}
          aria-hidden="true"
        />
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: glowOpacity,
            scale: glowScale,
            background:
              'radial-gradient(circle at 50% 42%, rgba(232,163,61,0.20) 0%, rgba(180,68,38,0.10) 42%, rgba(28,1,5,0) 74%)',
          }}
          aria-hidden="true"
        />

        {/* Subtle golden ornamental mandalas glow behind the arch waist */}
        <motion.div
          style={{ opacity: mandalaOpacity, scale: mandalaScale }}
          className="pointer-events-none absolute left-[-14%] top-[24%] w-48 sm:left-[1%] sm:w-64 md:left-[3%] md:w-72"
          aria-hidden="true"
        >
          <MandalaMedallion className="h-auto w-full" />
        </motion.div>
        <motion.div
          style={{ opacity: mandalaOpacity, scale: mandalaScale }}
          className="pointer-events-none absolute right-[-14%] top-[24%] w-48 sm:right-[1%] sm:w-64 md:right-[3%] md:w-72"
          aria-hidden="true"
        >
          <MandalaMedallion className="h-auto w-full" />
        </motion.div>

        {/* Outer antique-gold temple pilasters on desktop/tablet */}
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-8 md:block lg:w-12" aria-hidden="true">
          <GoldTemplePilaster side="left" className="h-full w-full" />
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-8 md:block lg:w-12" aria-hidden="true">
          <GoldTemplePilaster side="right" className="h-full w-full" />
        </div>

        {/* 2 · Top Velvet Corner Drapes & Hanging Marigold Garlands */}
        <motion.div
          style={{ y: drapeY }}
          className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-between"
          aria-hidden="true"
        >
          <VelvetCurtains side="left" className="hidden h-auto w-[clamp(110px,18vw,250px)] sm:block" />
          <VelvetCurtains side="right" className="hidden h-auto w-[clamp(110px,18vw,250px)] sm:block" />
        </motion.div>

        <motion.div
          style={{ y: garlandY }}
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[clamp(76px,14vw,190px)]"
          aria-hidden="true"
        >
          <HallMarigolds animate={animate && !small} compact={small} />
        </motion.div>

        {/* Hanging glowing brass lanterns flanking the crown */}
        <motion.div
          style={{ y: lanternY, opacity: lanternOpacity }}
          className="pointer-events-none absolute left-[4%] top-[54px] z-10 hidden w-12 sm:block md:left-[12%] md:top-[58px] md:w-16 lg:left-[16%]"
          aria-hidden="true"
        >
          <HangingLantern className="h-auto w-full" animate={animate} delay="0s" />
        </motion.div>
        <motion.div
          style={{ y: lanternY, opacity: lanternOpacity }}
          className="pointer-events-none absolute right-[4%] top-[54px] z-10 hidden w-12 sm:block md:right-[12%] md:top-[58px] md:w-16 lg:right-[16%]"
          aria-hidden="true"
        >
          <HangingLantern className="h-auto w-full" animate={animate} delay="0.9s" />
        </motion.div>

        {/* Reflected marble floor band & brass pedestal diyas */}
        <HallFloor className="absolute inset-x-0 bottom-0 z-0 h-[15svh] min-h-[82px] md:h-[22svh]" />

        <motion.div
          style={{ opacity: diyaOpacity }}
          className="pointer-events-none absolute bottom-3 left-[1%] z-20 hidden w-20 sm:block md:bottom-[7svh] md:left-[3%] md:w-28 lg:left-[6%] lg:w-32"
          aria-hidden="true"
        >
          <BrassPedestalDiya className="h-auto w-full" animate={animate} seed={1} />
        </motion.div>
        <motion.div
          style={{ opacity: diyaOpacity }}
          className="pointer-events-none absolute bottom-3 right-[1%] z-20 hidden w-20 sm:block md:bottom-[7svh] md:right-[3%] md:w-28 lg:right-[6%] lg:w-32"
          aria-hidden="true"
        >
          <BrassPedestalDiya className="h-auto w-full" animate={animate} seed={4} />
        </motion.div>

        {/* 4 · Central Warm-Ivory Ornamental Arch Panel with 3D Scroll Elevation & Subtle Hover Depth */}
        <motion.div
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onPointerCancel={handlePointerLeave}
          style={{
            y: panelY,
            z: panelZ,
            rotateX: combinedRotateX,
            rotateY: reduce || small || isCoarse ? 0 : pointerRy,
            scale: panelScale,
            opacity: panelOpacity,
            transformStyle: 'preserve-3d',
            touchAction: 'pan-y',
            willChange: 'transform, opacity',
          }}
          className="relative z-10 w-full max-w-[min(92vw,600px)] sm:max-w-[min(90vw,640px)]"
        >
          {/* Dynamic depth drop shadow behind the monumental arch */}
          <motion.div
            style={{ opacity: panelShadow }}
            className="pointer-events-none absolute inset-x-0 bottom-[-20px] top-[10%] -z-10 rounded-[2.2rem] bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.68)_0%,rgba(0,0,0,0.28)_55%,rgba(0,0,0,0)_76%)]"
            aria-hidden="true"
          />

          {/* Scalloped Mughal Crown Cap */}
          <ArchCrownCap />

          {/* Lower Warm-Ivory Rectangular Parchment Chamber (seamless connection to Crown Cap) */}
          <div className="relative -mt-[1px] w-full">
            {/* Soft warm parchment field matching Crown Cap bottom edges cleanly */}
            <div
              className="relative mx-[1%] px-5 pb-5 pt-1 sm:px-10 sm:pb-7"
              style={{
                background:
                  'radial-gradient(ellipse 85% 75% at 50% 35%, #FFFDF7 0%, #F8EDD6 64%, #EBDCBA 100%)',
              }}
            >
              {/* Soft antique paper sheen following pointer */}
              {!reduce && !small && !isCoarse && (
                <motion.div
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                  style={{ background: sheenBg }}
                  aria-hidden="true"
                />
              )}

              {/* Content stack — extends cleanly up into the upper dome crescent without overflow clipping */}
              <div
                dir={rtl ? 'rtl' : 'ltr'}
                className="relative z-10 -mt-7 flex flex-col items-center text-center min-[420px]:-mt-9 sm:-mt-14 md:-mt-[4.8rem]"
              >
                {/* Phase 3 Step 1: Royal Elephants + Intro Eyebrow */}
                <motion.div
                  style={{ opacity: step1Opacity, y: step1Y }}
                  className="flex flex-col items-center"
                >
                  <RoyalElephants className="h-7 min-[420px]:h-9 sm:h-11 md:h-[52px]" />
                  <p className="mt-1.5 font-sans text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#8B5E22] rtl:tracking-normal sm:mt-2 sm:text-[11.5px] sm:tracking-[0.24em]">
                    {eyebrow}
                  </p>
                  <Ornament className="mt-1.5 h-2 w-28 sm:w-40" />
                </motion.div>

                {/* Phase 3 Step 2: Calligraphic Heading */}
                <motion.h2
                  style={{
                    opacity: step2Opacity,
                    y: step2Y,
                    scale: step2Scale,
                    ...(rtl ? {} : { fontFamily: '"Great Vibes", "Cormorant Garamond", "Playfair Display", Georgia, serif' }),
                  }}
                  className="mt-1.5 text-[clamp(1.85rem,6.2vw,3.4rem)] font-normal leading-[1.12] text-[#8C0F1C] rtl:font-display rtl:text-[clamp(1.75rem,5.4vw,2.9rem)] rtl:font-bold rtl:leading-[1.28] sm:mt-2"
                >
                  {title}
                </motion.h2>

                {/* Phase 3 Step 3: Quote Divider + Family Introduction Paragraph */}
                {story && (
                  <motion.blockquote
                    style={{ opacity: step3Opacity, y: step3Y }}
                    className="mt-1.5 w-full max-w-[min(30rem,100%)] px-1 sm:mt-2 sm:max-w-[32rem] sm:px-3"
                  >
                    <div className="mx-auto mb-1 flex w-32 items-center justify-center gap-2 sm:w-44" aria-hidden="true">
                      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#C9A24B]" />
                      <span className="font-display text-2xl leading-none text-[#B88628] sm:text-[1.65rem]">“</span>
                      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#C9A24B]" />
                    </div>
                    <p className="font-display text-[clamp(0.88rem,2.1vw,1.15rem)] italic leading-[1.48] text-[#3B2416] rtl:not-italic rtl:leading-[1.68] sm:leading-[1.52]">
                      {story}
                    </p>
                  </motion.blockquote>
                )}

                {/* Phase 3 Step 4: Twin Brothers Attribution */}
                {storyBy && (
                  <motion.footer
                    style={{ opacity: step4Opacity, y: step4Y }}
                    className="mt-2 flex flex-col items-center sm:mt-3"
                  >
                    <TwinsSignature text={storyBy} />
                    <SignatureFlourish />
                  </motion.footer>
                )}
              </div>
            </div>

            {/* Crisp vector jambs aligned 1:1 with the ArchCrownCap rails */}
            <ArchSideRails />

            {/* Lower-left & lower-right botanical rose & cream gardenia bouquets */}
            <motion.div
              style={{ opacity: floralOpacity, scale: floralScale }}
              className="pointer-events-none absolute -bottom-2 -left-2 z-20 w-16 min-[420px]:w-20 sm:-bottom-3 sm:-left-3 sm:w-28 md:w-32"
              aria-hidden="true"
            >
              <CornerFloralCluster side="left" className="h-auto w-full drop-shadow-[0_6px_12px_rgba(30,6,8,0.45)]" />
            </motion.div>
            <motion.div
              style={{ opacity: floralOpacity, scale: floralScale }}
              className="pointer-events-none absolute -bottom-2 -right-2 z-20 w-16 min-[420px]:w-20 sm:-bottom-3 sm:-right-3 sm:w-28 md:w-32"
              aria-hidden="true"
            >
              <CornerFloralCluster side="right" className="h-auto w-full drop-shadow-[0_6px_12px_rgba(30,6,8,0.45)]" />
            </motion.div>
          </div>

          {/* Stepped carved gold cornice plinth at base of arch */}
          <ArchPlinthCap />
        </motion.div>
      </div>

      {/* Soft architectural dissolve at section bottom edge into the ivory-deep CouplesSection */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-6 bg-gradient-to-b from-transparent to-[#F3E8D0]"
        aria-hidden="true"
      />
    </section>
  );
}
