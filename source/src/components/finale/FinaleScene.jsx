import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import ArtLayer from '../layout/ArtLayer';
import DuskSkyArt from './art/DuskSkyArt';
import PavilionPondArt from './art/PavilionPondArt';
import LotusForegroundArt from './art/LotusForegroundArt';
import Elephant from './art/Elephant';
import Countdown from './Countdown';
import DiyaBlessing from './DiyaBlessing';
import Ornament from '../ui/Ornament';
import ShareButton from '../ui/ShareButton';
import { OmMedallion, Swastika } from '../ui/SacredEmblem';
import { useAmbient } from '../../hooks/useAmbient';
import { useIsSmallScreen } from '../../hooks/useMediaQuery';
import { useLanguage } from '../../i18n';
import { useIntro } from '../../intro';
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
  const { guest } = useIntro();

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

      <div className="relative z-10 flex flex-1 flex-col items-center justify-between gap-4 px-4 pb-[calc(29vw*0.81+0.75rem)] pt-[max(3rem,5svh)] lg:pb-[max(1.5rem,3svh)] short:pb-5">
        {/* Countdown / Milestone */}
        <div className="flex w-full flex-col items-center text-center">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.28em] text-saffron-light sm:text-[13px]">{finale.eyebrow}</p>
          <h2 id="finale-heading" className="mt-1.5 max-w-5xl font-display text-[clamp(1.75rem,4vw,2.75rem)] font-semibold leading-[1.08] text-ivory">
            {headingTitle}
          </h2>
          {!firstStarted && finale.subtitle && (
            <p className="mt-1 font-display text-[clamp(1rem,2vw,1.25rem)] italic text-gold-light">{finale.subtitle}</p>
          )}
          <div className="mt-3 w-full">
            <Countdown target={finale.countdownTo} couples={couples} milestones={finale.milestones} timeZone={timeZone} />
          </div>
        </div>

        {/* Signature Interactive Diya Blessing */}
        <DiyaBlessing couples={couples} guest={guest} />

        {/* Closing gratitude + couple names + single Share Invitation action */}
        <div className="flex w-full justify-center">
          <div className="flex w-full max-w-[26rem] flex-col items-center rounded-[1.5rem] border border-gold/40 bg-[rgba(42,15,20,0.94)] px-5 py-4 text-center shadow-[0_18px_50px_rgba(0,0,0,0.45)] sm:px-8 md:bg-[rgba(42,15,20,0.78)] md:backdrop-blur-sm">
            <Ornament className="h-2 w-32" />
            <p className="mt-1.5 font-display text-base italic text-ivory/90">{finale.regards}</p>
            <p className="mt-0.5 text-balance font-display text-[clamp(1.25rem,3vw,1.75rem)] font-semibold leading-tight text-gold-light">{finale.family}</p>

            <div className="mt-2 h-px w-24 bg-gold/30" />

            <div className="mt-2 flex items-center gap-3">
              <Swastika className="h-3 w-3 text-gold/70" />
              <OmMedallion className="h-7 w-7" />
              <Swastika className="h-3 w-3 text-gold/70" />
            </div>
            <div dir="ltr" className="mt-1.5 flex flex-col items-center gap-0.5 font-display text-[clamp(1.05rem,2.2vw,1.3rem)] font-semibold leading-snug text-gold-light">
              <p className="whitespace-nowrap">
                {couples[0].groom} &amp; {couples[0].bride}
              </p>
              <p className="whitespace-nowrap">
                {couples[1].groom} &amp; {couples[1].bride}
              </p>
            </div>
            {footer?.hashtag && (
              <p dir="ltr" className="mt-1.5 font-sans text-xs font-semibold tracking-[0.18em] text-saffron-light">
                {footer.hashtag}
              </p>
            )}
            <div className="mt-2.5">
              <ShareButton wedding={wedding} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
