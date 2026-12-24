import { motion } from 'framer-motion';
import { brideFormal, brideFull, groomFormal, groomFull } from '../ui/names';
import { useLanguage } from '../../i18n';
import { useIntro } from '../../intro';

const isDevanagari = (s) => /[ऀ-ॿ]/.test(s);

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.04 } },
};

const rise = {
  hidden: { opacity: 0.9, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] } },
};

/** Upright burgundy serif name with italic honorific (Dr., Engr.) from the same family. */
function CoupleName({ title, name }) {
  return (
    <span className="inline-block max-w-full font-display font-bold leading-[1.0] tracking-[-0.015em] text-[#800D23] min-[318px]:whitespace-nowrap [@media(min-width:640px)_and_(min-height:501px)]:tracking-[0.005em]">
      {title && (
        <span className="mr-[0.13em] font-semibold italic tracking-normal text-[#800D23] [@media(min-width:640px)_and_(min-height:501px)]:mr-[0.2em]">
          {title}
        </span>
      )}
      <span>{name}</span>
    </span>
  );
}

/** Graceful antique-gold calligraphic ampersand framed by a tiny diamond above and below. */
function CentralAmpersand() {
  return (
    <span aria-hidden="true" className="col-start-2 row-start-2 flex flex-col items-center justify-center px-[0.04em] [@media(min-width:640px)_and_(min-height:501px)]:px-[0.35em]">
      <span className="mb-[0.1em] h-[0.2em] w-[0.2em] rotate-45 bg-[#BD8B24]" />
      <span className="font-display text-[1.42em] font-medium italic leading-none text-[#BD8B24] [@media(min-width:640px)_and_(min-height:501px)]:text-[1.55em]">&amp;</span>
      <span className="mt-[0.1em] h-[0.2em] w-[0.2em] rotate-45 bg-[#BD8B24]" />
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

  return (
    <motion.div
      data-hero-title=""
      style={style}
      className="relative z-20 flex w-full max-w-full flex-col items-center px-1 text-center min-[380px]:px-2 sm:px-6"
    >
      <motion.div variants={container} initial="hidden" animate={opened ? 'show' : 'hidden'} className="flex w-full max-w-full flex-col items-center">
        {/* Calligraphic bronze mantra directly on warm ivory */}
        {invocation && (
          <motion.p
            variants={rise}
            dir="ltr"
            className={`max-w-[92vw] whitespace-nowrap leading-[1.1] text-[#783E10] ${
              isDevanagari(invocation)
                ? 'font-deva text-[clamp(1.05rem,4vw,1.4rem)] font-semibold tracking-wide'
                : 'font-script tracking-[0.02em] [word-spacing:0.18em] text-[clamp(1.08rem,min(4.3vw,2.4svh),1.35rem)] [@media(min-width:900px)_and_(orientation:landscape)]:text-[clamp(1.42rem,min(1.8vw,2.55svh),1.92rem)]'
            }`}
            lang={isDevanagari(invocation) ? 'sa' : undefined}
          >
            {invocation}
          </motion.p>
        )}

        {/* Both couples side-by-side in a tightly grouped 3-row CSS grid */}
        <motion.h1
          variants={rise}
          className="mt-[clamp(1px,0.35svh,5px)] w-full max-w-[min(98vw,1060px)] [@media(min-width:900px)_and_(orientation:landscape)]:max-w-[min(82vw,1020px)]"
        >
          <span className="sr-only">
            {groomFormal(first)} {t('weds')} {brideFormal(first)}, {groomFormal(second)} {t('weds')} {brideFormal(second)}
          </span>
          <span
            aria-hidden="true"
            dir="ltr"
            className="grid w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-baseline gap-x-[clamp(0.1rem,0.9vw,2.2rem)] text-[clamp(0.82rem,min(3.98vw,2.45svh),1.28rem)] [@media(min-width:640px)_and_(min-height:501px)]:text-[clamp(1.38rem,min(3.3vw,2.75svh),1.95rem)] [@media(min-width:900px)_and_(min-height:501px)_and_(orientation:landscape)]:text-[clamp(2.15rem,min(2.75vw,4.35svh),3.0rem)] short:text-[clamp(0.78rem,3.6svh,1.08rem)]"
          >
            {/* Row 1: Both grooms share the exact same baseline */}
            <span className="col-start-1 row-start-1 justify-self-center px-0.5">
              <CoupleName title={first.groomTitle} name={groomFull(first)} />
            </span>
            <span className="col-start-3 row-start-1 justify-self-center px-0.5">
              <CoupleName title={second.groomTitle} name={groomFull(second)} />
            </span>

            {/* Row 2: Both "weds" labels hug closely between groom & bride */}
            <span
              dir={rtl ? 'rtl' : 'ltr'}
              lang={language}
              className={`col-start-1 row-start-2 -my-[0.06em] self-center justify-self-center text-[#783E10] ${
                rtl
                  ? 'font-display text-[0.9em] font-medium leading-normal'
                  : 'font-display text-[0.66em] font-medium italic leading-none'
              }`}
            >
              {t('weds')}
            </span>
            <CentralAmpersand />
            <span
              dir={rtl ? 'rtl' : 'ltr'}
              lang={language}
              className={`col-start-3 row-start-2 -my-[0.06em] self-center justify-self-center text-[#783E10] ${
                rtl
                  ? 'font-display text-[0.9em] font-medium leading-normal'
                  : 'font-display text-[0.66em] font-medium italic leading-none'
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
        <motion.div variants={rise} className="mt-[clamp(1px,0.35svh,5px)] flex w-full justify-center short:mt-0.5">
          <LotusDivider />
        </motion.div>

        {/* Celebrations begin + date & location: legible dark antique-bronze italic serif */}
        <motion.div
          variants={rise}
          className="mt-[clamp(1px,0.22svh,3px)] flex w-full max-w-[92vw] flex-col items-center text-center text-[#6F380E] short:mt-0.5"
        >
          <p
            lang={language}
            className={`font-display font-semibold ${
              rtl
                ? 'text-[clamp(0.86rem,min(3.4vw,1.95svh),1.12rem)] leading-[1.48] [@media(min-width:640px)_and_(min-height:501px)]:text-[clamp(1.1rem,min(1.55vw,2.1svh),1.32rem)]'
                : 'text-[clamp(0.75rem,min(3.3vw,1.72svh),0.94rem)] uppercase italic leading-[1.16] tracking-[0.09em] [@media(min-width:640px)_and_(min-height:501px)]:tracking-[0.13em] [@media(min-width:900px)_and_(min-height:501px)_and_(orientation:landscape)]:text-[clamp(1.08rem,min(1.36vw,2.08svh),1.42rem)] [@media(min-width:900px)_and_(min-height:501px)_and_(orientation:landscape)]:tracking-[0.15em]'
            }`}
          >
            <span className="block">{t('heroBeginHeading')}</span>
            <span className="block">{t('heroBeginDetail')}</span>
          </p>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
