import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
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
  '--ew': 'min(calc(var(--u) * 380), 29vw)',
  width: 'var(--ew)',
  bottom: '-1%',
};
const ELEPHANT_INSET = 'clamp(-4vw, calc(50% - var(--u) * 720), 6%)';

/**
 * Closing scene — dusk lotus pond, smart milestone countdown,
 * "Light a Diya for Both Couples" signature blessing, and family gratitude.
 */
export default function FinaleScene({ wedding }) {
  const ref = useRef(null);
  const animate = useAmbient(ref);
  const small = useIsSmallScreen();
  const animateBig = animate && !small;
  const f = artwork.finale;
  const { finale, couples, footer, timeZone } = wedding;
  const { t } = useLanguage();

  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const skyY = useTransform(p, [0, 1], ['-5%', '0%']);
  const pondY = useTransform(p, [0, 1], ['4%', '0%']);
  const lotusY = useTransform(p, [0, 1], ['10%', '0%']);
  const leftX = useTransform(p, [0.2, 1], ['-25%', '0%']);
  const rightX = useTransform(p, [0.2, 1], ['25%', '0%']);

  const firstStarted = Date.now() >= new Date(finale.countdownTo).getTime();
  const todayKarachi = calendarDateInZone(new Date().toISOString(), timeZone);
  const allFinished = finale.milestones?.length ? todayKarachi > finale.milestones[finale.milestones.length - 1].date : false;

  const headingTitle = allFinished
    ? t('countdownThankYouTitle')
    : firstStarted
      ? t('countdownMilestoneTitle')
      : finale.title || t('countdownBeginIn');

  return (
    <section
      ref={ref}
      className="stage relative flex min-h-[max(100svh,640px)] w-full flex-col overflow-hidden bg-[#1A0810]"
      aria-labelledby="finale-heading"
    >
      <ArtLayer image={f.sky} style={{ y: skyY }}>
        <DuskSkyArt animate={animateBig} />
      </ArtLayer>
      <div className="absolute inset-x-0 bottom-0 top-[20%]">
        <ArtLayer image={f.pavilion} style={{ y: pondY }}>
          <PavilionPondArt animate={animateBig} />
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
          <LotusForegroundArt animate={animateBig} />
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

      <div className="relative z-10 flex flex-1 flex-col items-center justify-between gap-4 px-4 pb-[max(4.5rem,calc(29vw*0.42+1.25rem))] pt-[max(4.5rem,7svh)] sm:gap-6 sm:pt-[max(3.25rem,4.5svh)] lg:pb-10 short:pb-6">
        {/* Soft unified atmospheric backdrop behind center column (closest-side ensures zero visible box edge) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 bottom-0 mx-auto max-w-[56rem] bg-[radial-gradient(closest-side,rgba(20,5,12,0.54)_0%,rgba(20,5,12,0.24)_60%,transparent_100%)]"
        />

        {/* Top Area · Countdown */}
        <div className="relative flex w-full flex-col items-center text-center">
          <p className="font-sans text-[12px] font-semibold uppercase tracking-[0.26em] text-gold-light [text-shadow:0_1px_10px_rgba(16,4,10,0.85)] sm:text-[13px]">
            {finale.eyebrow}
          </p>
          <h2 id="finale-heading" className="mt-1.5 max-w-4xl font-display text-[clamp(1.65rem,3.6vw,2.45rem)] font-semibold leading-[1.1] text-ivory [text-shadow:0_2px_16px_rgba(16,4,10,0.75)]">
            {headingTitle}
          </h2>
          {!firstStarted && finale.subtitle && (
            <p className="mt-1.5 font-display text-[clamp(1rem,2vw,1.25rem)] font-medium text-gold-light [text-shadow:0_1px_10px_rgba(16,4,10,0.85)]">
              {finale.subtitle}
            </p>
          )}
          <div className="mt-3.5 w-full">
            <Countdown target={finale.countdownTo} couples={couples} milestones={finale.milestones} timeZone={timeZone} />
          </div>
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
          className="relative h-28 w-28 rounded-full shadow-[0_0_0_2px_#D9B45A,0_0_0_5px_rgba(60,16,24,0.85),0_0_0_6px_#A47B2C,0_10px_30px_rgba(10,2,8,0.6)] sm:h-32 sm:w-32"
        />

        {/* Bottom Area · Family Gratitude, Om, Hashtag & Share */}
        <div className="relative flex w-full max-w-[44rem] flex-col items-center text-center">
          <p className="font-display text-[clamp(1.25rem,3vw,1.5rem)] italic text-ivory/95 [text-shadow:0_1px_10px_rgba(16,4,10,0.85)]">
            {finale.regards}
          </p>
          <p className="mt-1.5 font-display text-[clamp(1.7rem,4.2vw,2.5rem)] font-semibold leading-tight text-gold-pale [text-shadow:0_2px_16px_rgba(16,4,10,0.88)] sm:whitespace-nowrap">
            {finale.family}
          </p>

          <span
            role="img"
            aria-label="Om"
            className="mt-2.5 select-none font-deva text-[1.9rem] leading-none text-gold-light [text-shadow:0_0_18px_rgba(232,163,61,0.5)]"
          >
            ॐ
          </span>

          {footer?.hashtag && (
            <p dir="ltr" className="mt-2 font-sans text-[13px] font-semibold tracking-[0.2em] text-gold-light/95 [text-shadow:0_1px_8px_rgba(16,4,10,0.85)]">
              {footer.hashtag}
            </p>
          )}

          <div className="mt-4">
            <ShareButton wedding={wedding} />
          </div>
        </div>
      </div>
    </section>
  );
}
