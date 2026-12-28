import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import ArtLayer from '../layout/ArtLayer';
import DuskSkyArt from './art/DuskSkyArt';
import PavilionPondArt from './art/PavilionPondArt';
import LotusForegroundArt from './art/LotusForegroundArt';
import Elephant from './art/Elephant';
import Countdown from './Countdown';
import DiyaBlessing from './DiyaBlessing';
import ShareButton from '../ui/ShareButton';
import { useAmbient } from '../../hooks/useAmbient';
import { useIsSmallScreen } from '../../hooks/useMediaQuery';
import { useLanguage } from '../../i18n';
import { calendarDateInZone } from '../events/calendar';
import { artwork } from '../../config/artwork';

const elephantBox = {
  // the last bound keeps the trunks clear of the Share button on narrow phones
  '--ew': 'min(calc(var(--u) * 380), 29vw, calc(54vw - 100px))',
  width: 'var(--ew)',
  bottom: '-1%',
};
const ELEPHANT_INSET = 'clamp(-4vw, calc(50% - var(--u) * 720), 6%)';

/** 'before' the first celebration, 'during' them, 'today' on a wedding day, 'after' the last (Pakistan's dates). */
function phaseNow({ countdownTo, milestones = [] }, timeZone) {
  if (Date.now() < new Date(countdownTo).getTime()) return 'before';
  const today = calendarDateInZone(new Date().toISOString(), timeZone);
  if (milestones.some((m) => m.date === today)) return 'today';
  return milestones.some((m) => m.date > today) ? 'during' : 'after';
}

/** The phase, kept up to date while the page is open, so the words change with the clock. */
function usePhase(finale, timeZone) {
  const [phase, setPhase] = useState(() => phaseNow(finale, timeZone));
  useEffect(() => {
    const tick = () => setPhase(phaseNow(finale, timeZone));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [finale, timeZone]);
  return phase;
}

/**
 * Closing scene — dusk lotus pond, smart milestone countdown,
 * "Light a Diya for Both Couples" signature blessing, and family gratitude.
 */
export default function FinaleScene({ wedding }) {
  const ref = useRef(null);
  const animate = useAmbient(ref);
  const small = useIsSmallScreen();
  const f = artwork.finale;
  const { finale, couples, footer, timeZone } = wedding;
  const { t } = useLanguage();

  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const skyY = useTransform(p, [0, 1], ['-5%', '0%']);
  const pondY = useTransform(p, [0, 1], ['4%', '0%']);
  const lotusY = useTransform(p, [0, 1], ['10%', '0%']);
  const leftX = useTransform(p, [0.2, 1], ['-25%', '0%']);
  const rightX = useTransform(p, [0.2, 1], ['25%', '0%']);

  const phase = usePhase(finale, timeZone);
  const headingTitle = {
    before: finale.title || t('countdownBeginIn'),
    during: t('countdownMilestoneTitle'),
    today: t('countdownToday'),
    after: t('countdownThankYouTitle'),
  }[phase];
  const eyebrow = { before: finale.eyebrow, during: t('countdownBegun'), today: t('countdownBegun'), after: '' }[phase];

  return (
    <section
      id="finale"
      ref={ref}
      className="stage relative flex min-h-[100svh] sm:min-h-[max(100svh,640px)] scroll-mt-16 w-full flex-col overflow-hidden bg-[#1A0810]"
      aria-labelledby="finale-heading"
    >
      <ArtLayer image={f.sky} style={{ y: skyY }}>
        <DuskSkyArt animate={animate} small={small} />
      </ArtLayer>
      <div className="absolute inset-x-0 bottom-0 top-[20%]">
        <ArtLayer image={f.pavilion} style={{ y: pondY }}>
          <PavilionPondArt animate={animate} small={small} />
          {animate && small && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 top-[73%] overflow-hidden">
              <div
                className="amb amb-sweep absolute inset-y-0 left-0 w-[55%] bg-[linear-gradient(100deg,rgba(255,217,160,0)_0%,rgba(255,217,160,0.18)_50%,rgba(255,217,160,0)_100%)]"
                style={{ '--dur': '11s', '--delay': '1s' }}
              />
            </div>
          )}
        </ArtLayer>
        <ArtLayer image={f.foreground} style={{ y: lotusY }}>
          <LotusForegroundArt animate={animate} />
        </ArtLayer>
      </div>

      <motion.div className="pointer-events-none absolute" style={{ ...elephantBox, left: ELEPHANT_INSET, x: leftX }} aria-hidden="true">
        {f.elephant ? <img src={f.elephant} alt="" className="h-auto w-full" /> : <Elephant className="h-auto w-full" animate={animate} />}
      </motion.div>
      <motion.div className="pointer-events-none absolute" style={{ ...elephantBox, right: ELEPHANT_INSET, x: rightX }} aria-hidden="true">
        {f.elephant ? (
          <img src={f.elephant} alt="" className="h-auto w-full -scale-x-100" />
        ) : (
          <Elephant className="h-auto w-full" animate={animate} flip />
        )}
      </motion.div>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-between gap-1.5 px-3.5 pb-4 pt-[max(3rem,4.2svh)] sm:gap-5 sm:px-4 sm:pb-[max(3.5rem,calc(29vw*0.42+0.5rem))] sm:pt-[max(3.5rem,5svh)] lg:pb-10 short:pb-6">
        {/* Soft unified atmospheric backdrop behind center column (closest-side ensures zero visible box edge) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 bottom-0 mx-auto max-w-[56rem] bg-[radial-gradient(closest-side,rgba(20,5,12,0.54)_0%,rgba(20,5,12,0.24)_60%,transparent_100%)]"
        />

        {/* Top Area · Countdown */}
        <div className="relative flex w-full flex-col items-center text-center">
          {eyebrow && (
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-pale [text-shadow:0_1px_10px_rgba(16,4,10,0.85)] rtl:text-[13px] rtl:tracking-normal sm:text-[13px] sm:tracking-[0.2em]">
              {eyebrow}
            </p>
          )}
          <h2 id="finale-heading" className="mt-0.5 max-w-4xl font-display text-[clamp(1.38rem,5vw,2.45rem)] font-semibold leading-[1.08] text-ivory [text-shadow:0_2px_16px_rgba(16,4,10,0.75)] sm:mt-1.5">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={phase} className="block" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
                {headingTitle}
              </motion.span>
            </AnimatePresence>
          </h2>
          <div className="mt-1.5 w-full sm:mt-3">
            <Countdown phase={phase} target={finale.countdownTo} couples={couples} milestones={finale.milestones} timeZone={timeZone} />
          </div>
          {phase === 'before' && finale.subtitle && (
            <p className="mt-1 font-display text-[clamp(0.95rem,3.6vw,1.3rem)] font-semibold text-gold-pale [text-shadow:0_1px_10px_rgba(16,4,10,0.85)] sm:mt-2.5">
              {finale.subtitle}
            </p>
          )}
        </div>

        {/* Middle Area · Signature Interactive Diya Blessing */}
        <div className="relative w-full">
          <DiyaBlessing couples={couples} />
        </div>

        {/* The GP crest, as a gold-ringed medallion over the family's sign-off */}
        <img
          src="art/logo/gp-seal.webp"
          alt=""
          width={320}
          height={320}
          loading="lazy"
          decoding="async"
          draggable="false"
          className="relative h-14 w-14 rounded-full shadow-[0_0_0_1.5px_#D9B45A,0_0_0_4px_rgba(60,16,24,0.85),0_0_0_5px_#A47B2C,0_8px_22px_rgba(10,2,8,0.6)] sm:h-32 sm:w-32 sm:shadow-[0_0_0_2px_#D9B45A,0_0_0_5px_rgba(60,16,24,0.85),0_0_0_6px_#A47B2C,0_10px_30px_rgba(10,2,8,0.6)]"
        />

        {/* Bottom Area · Family Gratitude, Om, Hashtag & Share */}
        <div className="relative isolate flex w-full max-w-[44rem] flex-col items-center text-center">
          {/* Dusk behind the sign-off: the strings of lights and the lamps on the water stay clear of the words */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[-1.25rem] -z-10 h-[calc(100%-0.25rem)] w-[min(100vw,42rem)] -translate-x-1/2 bg-[radial-gradient(ellipse_closest-side,rgba(24,7,20,0.94)_0%,rgba(24,7,20,0.9)_55%,rgba(24,7,20,0.5)_80%,rgba(24,7,20,0)_100%)] sm:top-[-1.75rem] sm:h-[calc(100%-0.5rem)]"
          />
          <p className="font-display text-[clamp(1rem,3.6vw,1.55rem)] font-medium italic text-ivory [text-shadow:0_1px_10px_rgba(16,4,10,0.85)]">
            {finale.regards}
          </p>
          <p className="mt-0.5 font-display text-[clamp(1.3rem,5vw,2.5rem)] font-semibold leading-tight text-gold-pale [text-shadow:0_2px_16px_rgba(16,4,10,0.88)] sm:mt-1.5 sm:whitespace-nowrap">
            {finale.family}
          </p>

          <span
            role="img"
            aria-label="Om"
            className="mt-1 select-none font-deva text-[1.35rem] leading-none text-gold-light [text-shadow:0_0_18px_rgba(232,163,61,0.5)] sm:mt-2.5 sm:text-[1.9rem]"
          >
            ॐ
          </span>

          {footer?.hashtag && (
            <p dir="ltr" className="mt-1 font-sans text-[12px] font-semibold tracking-[0.14em] text-gold-pale [text-shadow:0_1px_8px_rgba(16,4,10,0.85)] sm:mt-2 sm:text-[14px] sm:tracking-[0.16em]">
              {footer.hashtag}
            </p>
          )}

          <div className="mt-1.5 sm:mt-3.5">
            <ShareButton wedding={wedding} />
          </div>
        </div>
      </div>
    </section>
  );
}
