import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { brideFormal, brideFull, groomFormal, groomFull } from '../ui/names';
import { useLanguage } from '../../i18n';
import { useIntro } from '../../intro';

const isDevanagari = (s) => /[ऀ-ॿ]/.test(s);
let introPlayed = false;

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.04 } },
};

const rise = {
  hidden: { opacity: 0.9, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] } },
};

/** Upright deep-crimson serif name with refined italic honorific (Dr., Engr.) for clear hierarchy. */
function CoupleName({ title, name }) {
  return (
    <span className="hero-couple-name inline-block max-w-full font-display font-bold leading-[1.04] tracking-[0.005em] text-[#78071D] min-[318px]:whitespace-nowrap [@media(min-width:640px)_and_(min-height:501px)]:tracking-[0.015em]">
      {title && (
        <span className="mr-[0.14em] text-[0.76em] font-semibold italic tracking-[0.02em] text-[#8F3D14] [@media(min-width:640px)_and_(min-height:501px)]:mr-[0.2em]">
          {title}
        </span>
      )}
      <span>{name}</span>
    </span>
  );
}

/** Graceful antique-gold calligraphic ampersand framed by a tiny diamond above and below. It stands beside all
 *  three rows, so its height never pushes the names away from "weds". */
function CentralAmpersand() {
  return (
    <span aria-hidden="true" className="col-start-2 row-span-3 row-start-1 flex flex-col self-center items-center justify-center px-[0.02em] [@media(min-width:640px)_and_(min-height:501px)]:px-[0.3em]">
      <span className="mb-[0.1em] h-[0.2em] w-[0.2em] rotate-45 bg-[#A67312]" />
      <span className="font-display text-[1.46em] font-semibold italic leading-none text-[#A67312] [text-shadow:0_1px_0_rgba(255,250,236,0.92)] [@media(min-width:640px)_and_(min-height:501px)]:text-[1.58em]">&amp;</span>
      <span className="mt-[0.1em] h-[0.2em] w-[0.2em] rotate-45 bg-[#A67312]" />
    </span>
  );
}

/** Symmetrical golden lotus outline divider, scaling cleanly for desktop and mobile. */
function LotusDivider() {
  return (
    <div aria-hidden="true" className="flex w-[min(78vw,315px)] items-center justify-center gap-3 [@media(min-width:640px)_and_(min-height:501px)]:w-[min(64vw,540px)] [@media(min-width:640px)_and_(min-height:501px)]:gap-4">
      <span className="h-[1.3px] flex-1 bg-gradient-to-r from-[#BD8B24]/25 via-[#BD8B24] to-[#BD8B24]" />
      <svg viewBox="0 0 46 28" className="h-[clamp(14px,2.0svh,22px)] w-auto shrink-0 text-[#BD8B24]" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M23 3 C18.5 9 18.5 18.5 23 23 C27.5 18.5 27.5 9 23 3 Z" />
        <path d="M23 23 C17.5 20.5 13 14.5 12 7.5 C16.5 9.5 19.5 14 21 19" />
        <path d="M23 23 C28.5 20.5 33 14.5 34 7.5 C29.5 9.5 26.5 14 25 19" />
        <path d="M23 23 C15 23 7 19.5 4 14.5 C9 14.5 13 16.5 16 19.5" />
        <path d="M23 23 C31 23 39 19.5 42 14.5 C37 14.5 33 16.5 30 19.5" />
        <path d="M16 25 Q23 23.5 30 25" strokeWidth="1.3" />
      </svg>
      <span className="h-[1.3px] flex-1 bg-gradient-to-l from-[#BD8B24]/25 via-[#BD8B24] to-[#BD8B24]" />
    </div>
  );
}

/**
 * Approved entrance typography:
 *  1. Clear calligraphic bronze mantra directly on warm ivory (with legible word spacing)
 *  2. Equal side-by-side 3-column shared-row couple grid + central golden ampersand
 *  3. Delicate golden lotus outline divider
 *  4. Two unified antique-bronze italic lines for Celebrations Begin & date/location
 */
export default function HeroTitle({ wedding, style }) {
  const { t, language } = useLanguage();
  const { opened } = useIntro();
  const { invocation, couples } = wedding;
  const [first, second] = couples;
  const rtl = language === 'ur' || language === 'sd';

  useEffect(() => {
    window.dispatchEvent(new Event('hero-title-layout'));
  }, [language, wedding]);

  useEffect(() => {
    if (!opened) {
      introPlayed = false;
      return undefined;
    }
    if (introPlayed) return undefined;
    const timer = setTimeout(() => { introPlayed = true; }, 650);
    return () => clearTimeout(timer);
  }, [opened]);

  const initialVariant = opened && introPlayed ? 'show' : 'hidden';

  return (
    <motion.div
      data-hero-title=""
      style={style}
      className="hero-type relative z-20 flex w-full max-w-full flex-col items-center px-1 text-center min-[380px]:px-2 sm:px-6"
    >
      <motion.div variants={container} initial={initialVariant} animate={opened ? 'show' : 'hidden'} className="flex w-full max-w-full flex-col items-center">
        {/* Calligraphic bronze mantra directly on warm ivory */}
        {invocation && (
          <motion.p
            variants={rise}
            dir="ltr"
            className={`max-w-[92vw] whitespace-nowrap leading-[1.1] text-[#66310A] [text-shadow:0_1px_0_rgba(255,250,238,0.85)] ${
              isDevanagari(invocation)
                ? 'font-deva text-[length:var(--hero-mantra)] font-semibold tracking-wide'
                : 'font-script tracking-[0.02em] [word-spacing:0.18em] text-[length:var(--hero-mantra)]'
            }`}
            lang={isDevanagari(invocation) ? 'sa' : undefined}
          >
            {invocation}
          </motion.p>
        )}

        {/* Both couples side-by-side in a tightly grouped 3-row CSS grid */}
        <motion.h1
          variants={rise}
          className="mt-[var(--hero-gap)] w-full max-w-[min(98vw,1080px)] [@media(min-width:900px)_and_(orientation:landscape)]:max-w-[min(88vw,1220px)]"
        >
          <span className="sr-only">
            {groomFormal(first)} {t('weds')} {brideFormal(first)}, {groomFormal(second)} {t('weds')} {brideFormal(second)}
          </span>
          <span
            aria-hidden="true"
            dir="ltr"
            className="grid w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-baseline gap-x-[clamp(0.12rem,1.1vw,2.4rem)] text-[length:var(--hero-name)]"
          >
            {/* Row 1: Both grooms share the exact same baseline */}
            <span className="col-start-1 row-start-1 justify-self-center px-0.5">
              <CoupleName title={first.groomTitle} name={groomFull(first)} />
            </span>
            <span className="col-start-3 row-start-1 justify-self-center px-0.5">
              <CoupleName title={second.groomTitle} name={groomFull(second)} />
            </span>

            {/* Row 2: Both "weds" labels sit closely between groom & bride */}
            <span
              dir={rtl ? 'rtl' : 'ltr'}
              lang={language}
              className={`col-start-1 row-start-2 my-[0.22em] self-center rtl:-my-[0.04em] justify-self-center text-[#6A2F0A] ${
                rtl
                  ? 'font-display text-[0.9em] font-semibold leading-normal'
                  : 'font-display text-[length:max(0.66em,0.82rem)] font-semibold italic tracking-[0.04em] leading-none'
              }`}
            >
              {t('weds')}
            </span>
            <CentralAmpersand />
            <span
              dir={rtl ? 'rtl' : 'ltr'}
              lang={language}
              className={`col-start-3 row-start-2 my-[0.22em] self-center rtl:-my-[0.04em] justify-self-center text-[#6A2F0A] ${
                rtl
                  ? 'font-display text-[0.9em] font-semibold leading-normal'
                  : 'font-display text-[length:max(0.66em,0.82rem)] font-semibold italic tracking-[0.04em] leading-none'
              }`}
            >
              {t('weds')}
            </span>

            {/* Row 3: Both brides share the exact same baseline */}
            <span className="col-start-1 row-start-3 justify-self-center px-0.5">
              <CoupleName title={first.brideTitle} name={brideFull(first)} />
            </span>
            <span className="col-start-3 row-start-3 justify-self-center px-0.5">
              <CoupleName title={second.brideTitle} name={brideFull(second)} />
            </span>
          </span>
        </motion.h1>

        {/* Golden lotus outline divider */}
        <motion.div variants={rise} className="mt-[clamp(2px,0.75svh,12px)] flex w-full justify-center">
          <LotusDivider />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
