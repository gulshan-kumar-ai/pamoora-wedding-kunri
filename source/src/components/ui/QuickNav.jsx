import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLanguage } from '../../i18n';
import { scrollToSection } from '../../hooks/useSmoothScroll';
import { RSVP_EVENT, RSVP_OPEN, hasReplied } from '../../guest';
import { CARD_STICKY_VH } from '../invitation/cardBounds';
import { useHideOnScroll } from '../../hooks/useHideOnScroll';
import { useMediaQuery } from '../../hooks/useMediaQuery';

const ITEMS = [
  ['invitation', 'navInvite'],
  ['events', 'navEvents'],
  ['venues', 'navVenue'],
];

/** True once this guest has sent an RSVP (on this device). */
function useReplied() {
  const [replied, setReplied] = useState(hasReplied);
  useEffect(() => {
    const update = () => setReplied(hasReplied());
    window.addEventListener(RSVP_EVENT, update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener(RSVP_EVENT, update);
      window.removeEventListener('storage', update);
    };
  }, []);
  return replied;
}

/** Which section is under the reading line, whether we are past the hero, and whether the dock should step away. */
function useScrollState() {
  const [state, setState] = useState({ past: false, active: null, end: false });
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const line = window.innerHeight * 0.45;
      // The dock appears once the walk through the temple has ended at the open invitation
      const walk = document.querySelector('[data-hero]');
      const past = !!walk && walk.getBoundingClientRect().bottom <= walk.firstElementChild.offsetHeight + 24;
      let active = null;
      for (const id of ['invitation', 'events', 'venues', 'rsvp']) {
        const el = document.getElementById(id);
        const range = el?.closest('section') ?? el;
        if (!range) continue;
        const r = range.getBoundingClientRect();
        if (r.top <= line && r.bottom > line) active = id;
      }
      // The last screen (elephants framing the blessing / countdown) is left whole: the dock steps away there
      const root = document.documentElement;
      const finale = document.getElementById('finale-heading')?.closest('section');
      const finaleReached = !!finale && finale.getBoundingClientRect().top < window.innerHeight * 0.9;
      // So does it over the open reply form, whose Send buttons it would cover
      const form = document.getElementById('rsvp-form-panel')?.getBoundingClientRect();
      const replying = !!form?.height && form.top < window.innerHeight * 0.55 && form.bottom > window.innerHeight * 0.75;
      const end = replying || finaleReached || root.scrollHeight - (window.scrollY + window.innerHeight) < window.innerHeight * 0.25;
      setState((s) => (s.past === past && s.active === active && s.end === end ? s : { past, active, end }));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
  return state;
}

/** Hide the dock while the guest is typing, so it never sits on top of the phone keyboard. */
function useTyping() {
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const isField = (el) => el?.matches?.('input:not([type=checkbox]):not([type=radio]), textarea, select');
    const onIn = (e) => isField(e.target) && setTyping(true);
    const onOut = (e) => isField(e.target) && setTyping(false);
    document.addEventListener('focusin', onIn);
    document.addEventListener('focusout', onOut);
    return () => {
      document.removeEventListener('focusin', onIn);
      document.removeEventListener('focusout', onOut);
    };
  }, []);
  return typing;
}

/**
 * Floating dock (Invite · Events · Venue · RSVP) that appears once the guest is
 * past the opening walk-in. RSVP stays a bright pill until they reply. Share,
 * language and music live in the top bar.
 */
export default function QuickNav() {
  const { t } = useLanguage();
  const { past, active, end } = useScrollState();
  const replied = useReplied();
  const typing = useTyping();
  // On mobile / tablets / short landscape phones, tuck the dock smoothly while scrolling down past
  // the Invitation showcase and reveal it again as soon as the guest scrolls up.
  const compact = useMediaQuery('(max-width: 1023px), (orientation: landscape) and (max-height: 500px)');
  const navRef = useRef(null);
  const tucked = useHideOnScroll(navRef, compact, () => Math.max(window.innerHeight * CARD_STICKY_VH, 640));
  const show = past && !end && !typing && !tucked;

  const item = (selected) =>
    `relative min-h-[44px] rounded-full px-2.5 py-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.04em] transition-colors min-[360px]:px-3 min-[360px]:text-[11.5px] min-[360px]:tracking-[0.06em] sm:px-4 sm:text-[12.5px] sm:tracking-[0.1em] focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron ${
      selected ? 'bg-gold-pale text-crimson' : 'text-charcoal hover:text-crimson'
    }`;

  return (
    <>
      <AnimatePresence>
        {show && (
          <motion.nav
            ref={navRef}
            key="dock"
            aria-label={t('navLabel')}
            initial={{ y: 90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 90, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="pointer-events-none fixed inset-x-0 bottom-[max(0.45rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-2"
          >
            <div className="pointer-events-auto flex max-w-full items-center gap-0.5 rounded-full border border-gold/65 bg-ivory/[0.97] p-1 shadow-[0_6px_18px_rgba(44,34,30,0.16)] md:bg-ivory/95 md:backdrop-blur-md sm:gap-1">
              {ITEMS.map(([id, key]) => (
                <button key={id} type="button" className={item(active === id)} aria-current={active === id ? 'location' : undefined} onClick={() => scrollToSection(id)}>
                  {t(key)}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  window.dispatchEvent(new Event(RSVP_OPEN)); // the form opens as the page scrolls to it
                  // The opening form is measured on the next frame, and measuring puts the page back where it
                  // was, which would stop a scroll already under way: so the scroll starts a frame later
                  requestAnimationFrame(() => requestAnimationFrame(() => scrollToSection('rsvp')));
                }}
                aria-current={active === 'rsvp' ? 'location' : undefined}
                className={
                  replied
                    ? `${item(active === 'rsvp')} inline-flex items-center gap-1`
                    : 'min-h-[44px] rounded-full border border-gold bg-sindoor px-3.5 py-1.5 font-sans text-[11.5px] font-semibold uppercase tracking-[0.06em] text-ivory shadow-[0_4px_12px_rgba(158,27,50,0.26)] transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory sm:px-5 sm:text-[12.5px]'
                }
              >
                {replied && (
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 text-[#1F7A4D]" aria-hidden="true">
                    <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
                {t('navRsvp')}
                {replied && <span className="sr-only"> ({t('navReplied')})</span>}
              </button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
