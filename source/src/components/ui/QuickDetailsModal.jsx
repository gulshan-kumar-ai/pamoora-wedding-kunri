import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLanguage } from '../../i18n';
import { weddingDays, dayAndTown } from '../../config/weddingDays';
import AddToCalendar from '../events/AddToCalendar';
import { formatDay, formatTime } from '../events/calendar';
import { toCalendarEvent } from '../events/calendarEvent';
import { brideFormal, groomFormal } from './names';

const isRealNumber = (phone = '') => !/x/i.test(phone) && phone.replace(/\D/g, '').length >= 10;

const directionsFor = (venue) =>
  venue.mapUrl || (venue.mapQuery ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(venue.mapQuery)}` : null);

// The hall first, as in the Venue section: it is where most of the celebrations are
const VENUE_ORDER = ['hall', 'residence'];
const venueRank = (v) => (VENUE_ORDER.includes(v.id) ? VENUE_ORDER.indexOf(v.id) : VENUE_ORDER.length);

const GILT_FRAME =
  'border-[1.5px] border-transparent [background:linear-gradient(180deg,#FFFEFA,#FBF3E3)_padding-box,linear-gradient(140deg,#EED79A,#B8913A_38%,#F4E3AE_58%,#A8842F)_border-box] shadow-[0_14px_30px_-20px_rgba(110,40,15,0.5)]';
const PILL =
  'inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 py-2 font-sans text-[14.5px] font-semibold transition hover:brightness-110 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2';
const RED = 'bg-[linear-gradient(180deg,#B3253D,#8A1A2C)] text-white shadow-[0_8px_16px_-8px_rgba(138,26,44,0.8)]';
const GREEN = 'bg-[linear-gradient(180deg,#25935D,#1A6B43)] text-white shadow-[0_8px_16px_-8px_rgba(26,107,67,0.8)]';

const ICONS = {
  calendar: 'M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1M4 10h16M8 3.5V7M16 3.5V7',
  pin: 'M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11M12 12.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8',
  route: 'M21 3 3 10.5l7.5 3L13.5 21 21 3',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
  chat: 'M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1',
};

function Icon({ name, className = 'h-[18px] w-[18px]' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={ICONS[name]} />
    </svg>
  );
}

/** A line icon in a small gilt disc. */
function Medallion({ name }) {
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#FFFDF6,#F3E2BC)] text-crimson ring-1 ring-gold/70">
      <Icon name={name} className="h-5 w-5" />
    </span>
  );
}

/** A part's title between two gold rules. */
function PartTitle({ children }) {
  return (
    <h3 className="mb-3 flex items-center gap-3 text-center font-sans text-[13px] font-semibold uppercase tracking-[0.16em] text-saffron-dark">
      <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/80 rtl:bg-gradient-to-l" />
      {children}
      <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/80 rtl:bg-gradient-to-r" />
    </h3>
  );
}

/** The main event for all guests (`featured` in the config), first of all: what, when, where, and the two things to do. */
function MainEvent({ event, venue, wedding }) {
  const { t, language } = useLanguage();
  const { timeZone } = wedding;
  const dir = venue && directionsFor(venue);
  const calEvent = toCalendarEvent(event, venue, { t, language, timeZone, confirmed: !!wedding.timingsConfirmed });
  return (
    <section
      aria-labelledby="quick-main-event"
      className="rounded-[1.4rem] bg-[linear-gradient(135deg,#F6E6A6,#C9A24B_30%,#FBF0C4_52%,#B8913A_76%,#EED79A)] p-[3px] shadow-[0_18px_34px_-18px_rgba(110,40,15,0.6)]"
    >
      <div className="rounded-[1.25rem] bg-[radial-gradient(90%_130%_at_50%_0%,#FFFDF4_0%,#FBEFCB_60%,#F3DDA2_100%)] px-4 py-4 text-center sm:px-6 sm:py-5">
        <p className="inline-block rounded-full bg-[linear-gradient(180deg,#B3253D,#8A1A2C)] px-3.5 py-1 font-sans text-[13px] font-semibold text-white">{t('mainEvent')}</p>
        <h3 id="quick-main-event" className="nastaliq mt-1.5 font-display text-[2rem] font-bold leading-[1.1] text-crimson sm:text-[2.4rem]">
          {event.title}
        </h3>
        <p className="mt-1 font-sans text-[16.5px] font-semibold leading-snug text-charcoal">{formatDay(event.start, timeZone, language)}</p>
        <p className="font-sans text-[16.5px] font-semibold leading-snug text-charcoal">{formatTime(event.start, timeZone, language)}{t('localTime') && ` (${t('localTime')})`}</p>
        {venue && (
          <p className="mt-1.5 font-sans text-[15px] leading-snug text-charcoal">
            <span className="block font-display text-[1.3rem] font-semibold leading-tight text-crimson">{venue.name}</span>
            {t('placeKunri')}
          </p>
        )}
        <div className="mx-auto mt-3.5 flex max-w-md flex-wrap gap-2.5">
          {dir && (
            <a href={dir} target="_blank" rel="noopener noreferrer" aria-label={`${t('directions')}: ${venue.name}`} className={`${PILL} ${RED} flex-auto`}>
              <Icon name="route" />
              {t('directions')}
            </a>
          )}
          <AddToCalendar event={calEvent} calendarName={wedding.subtitle} className={`${PILL} flex-auto border border-crimson/60 bg-white/80 text-crimson`} />
        </div>
      </div>
    </section>
  );
}

/**
 * Compact, high-readability overlay/bottom-sheet with all essential wedding details
 * for elderly guests and quick-reference visitors.
 */
export default function QuickDetailsModal({ open, onClose, wedding, onGoRsvp, onOpenFull, onGate }) {
  const { t, language } = useLanguage();
  const days = weddingDays(wedding, language);
  const [c1, c2] = wedding.couples;
  const towns = [...new Set(wedding.venues.map((v) => v.town))];
  const pendingTowns = wedding.venues.filter((v) => !v.name).map((v) => v.town);
  const confirmedVenues = wedding.venues.filter((v) => v.name).sort((a, b) => venueRank(a) - venueRank(b));
  const coordinators = wedding.guide?.hospitality?.coordinators?.filter((c) => isRealNumber(c.phone)) ?? [];
  const mainEvent = wedding.events.find((e) => e.featured && e.start);
  const closeBtnRef = useRef(null);
  const prevFocusRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    prevFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const raf = requestAnimationFrame(() => closeBtnRef.current?.focus({ preventScroll: true }));
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKey);
      prevFocusRef.current?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-details-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[80] flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            initial={{ y: 28, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex max-h-[92svh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[1.75rem] border border-gold bg-ivory text-start text-charcoal shadow-[0_30px_80px_rgba(20,4,8,0.6)] sm:max-h-[90svh] sm:rounded-[1.75rem]"
          >
            {/* Header: stays in place while the details scroll */}
            <div className="relative shrink-0 border-b-2 border-gold bg-[radial-gradient(120%_160%_at_50%_0%,#8E1C30,#5E0F1E_60%,#430914)] px-4 py-3.5 sm:px-6 sm:py-5">
              <div className="pointer-events-none absolute inset-1.5 rounded-t-[1.4rem] border border-gold/35" aria-hidden="true" />
              <div className="relative flex items-center gap-3.5 sm:gap-5">
                <img src="art/logo/gp-seal.webp" alt="" className="h-14 w-14 shrink-0 object-contain sm:h-20 sm:w-20" />
                <div className="min-w-0 flex-1">
                  <h2 id="quick-details-title" className="font-display text-[1.5rem] font-semibold leading-tight text-[#F6E3A8] sm:text-[2.1rem]">
                    {t('quickDetailsTitle')}
                  </h2>
                  <p className="mt-1 font-sans text-[13.5px] leading-snug text-ivory/90 sm:text-[15.5px]">{t('quickDetailsSubtitle')}</p>
                </div>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={onClose}
                  aria-label={t('close')}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/70 bg-black/20 text-[#F6E3A8] transition hover:bg-black/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>
            </div>

            <div data-lenis-prevent className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-4 sm:px-7 sm:py-5">
              {mainEvent && <MainEvent event={mainEvent} venue={wedding.venues.find((v) => v.id === mainEvent.venueId)} wedding={wedding} />}

              {/* Couples & wedding dates */}
              <section>
                <PartTitle>{t('quickCouples')}</PartTitle>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {[c1, c2].map((c, i) => (
                    <li key={c.groom} className={`flex flex-col items-center rounded-2xl px-3 py-4 text-center ${GILT_FRAME}`}>
                      <p dir="ltr" className="font-display text-[1.4rem] font-semibold leading-tight text-royal-burgundy">
                        <span className="block">{groomFormal(c)}</span>
                        <span className="my-0.5 block text-[1.1rem] italic leading-none text-gold-dark">&amp;</span>
                        <span className="block">{brideFormal(c)}</span>
                      </p>
                      {dayAndTown(days[i]) && <p className="mt-3 rounded-full border border-gold/60 bg-gold-pale/60 px-4 py-1.5 font-sans text-[15px] font-semibold text-crimson">{dayAndTown(days[i])}</p>}
                    </li>
                  ))}
                </ul>
              </section>

              {/* Dates & cities */}
              <section className={`grid rounded-2xl px-4 sm:grid-cols-2 sm:px-0 ${GILT_FRAME}`}>
                {[
                  ['calendar', t('quickDates'), t('datesRangeFull'), wedding.startLine],
                  ['pin', t('quickCities'), towns.join(' · '), wedding.location],
                ].map(([icon, label, main, sub], i) => (
                  <div key={icon} className={`flex items-start gap-3.5 py-4 sm:px-5 ${i ? 'border-t border-gold/40 sm:border-s sm:border-t-0' : ''}`}>
                    <Medallion name={icon} />
                    <div className="min-w-0">
                      <h3 className="font-sans text-[13px] font-semibold text-saffron-dark">{label}</h3>
                      <p className="mt-0.5 font-sans text-[17px] font-semibold leading-snug text-charcoal">{main}</p>
                      <p className="mt-0.5 font-sans text-[14px] leading-snug text-charcoal-soft">{sub}</p>
                    </div>
                  </div>
                ))}
              </section>

              {/* Venues & directions */}
              <section>
                <PartTitle>{t('quickVenues')}</PartTitle>
                <div className={`overflow-hidden rounded-2xl ${GILT_FRAME}`}>
                  <ul className="divide-y divide-gold/35 px-4 sm:px-5">
                    {confirmedVenues.map((v) => {
                      const dir = directionsFor(v);
                      return (
                        <li key={v.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
                          <div className="flex min-w-0 flex-[1_1_15rem] items-center gap-3.5">
                            <Medallion name="pin" />
                            <div className="min-w-0">
                              <p className="font-display text-[1.35rem] font-semibold leading-tight text-crimson">{v.name}</p>
                              <p className="mt-0.5 font-sans text-[14.5px] leading-snug text-charcoal-soft">{v.address}</p>
                            </div>
                          </div>
                          {dir && (
                            <a href={dir} target="_blank" rel="noopener noreferrer" aria-label={`${t('directions')}: ${v.name}`} className={`${PILL} ${RED} grow sm:grow-0`}>
                              <Icon name="route" />
                              {t('directions')}
                            </a>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                  {pendingTowns.length > 0 && <p className="border-t border-gold/40 bg-gold-pale/40 px-4 py-3 text-center font-sans text-[14.5px] leading-snug text-charcoal-soft">
                    <span className="font-semibold text-charcoal">
                      {pendingTowns.join(' · ')}:
                    </span>{' '}
                    {t('awaitingConfirmation')}
                  </p>}
                </div>
              </section>

              {/* The father's number */}
              {coordinators.length > 0 && (
                <section>
                  <PartTitle>{t('quickContact')}</PartTitle>
                  <ul className="space-y-3">
                    {coordinators.map((c) => (
                      <li key={c.phone} className={`flex flex-wrap items-center gap-x-5 gap-y-3.5 rounded-2xl p-4 sm:px-5 ${GILT_FRAME}`}>
                        <div className="flex min-w-0 flex-[1_1_15rem] items-center gap-4">
                          {c.photo && (
                            <picture className="shrink-0">
                              <source srcSet={c.photo.webp} type="image/webp" />
                              <img src={c.photo.fallback} alt="" width="360" height="360" className="h-[4.5rem] w-[4.5rem] rounded-full object-cover ring-2 ring-gold/70 ring-offset-2 ring-offset-white" />
                            </picture>
                          )}
                          <div className="min-w-0">
                            <p className="font-display text-[1.4rem] font-semibold leading-tight text-crimson">{c.name}</p>
                            <p className="mt-1 whitespace-nowrap font-sans text-[16.5px] font-semibold tracking-[0.03em] text-charcoal">
                              <bdi dir="ltr">{c.phone}</bdi>
                            </p>
                          </div>
                        </div>
                        <div className="grid grow grid-cols-2 gap-2.5 sm:grow-0">
                          <a href={`tel:${c.phone.replace(/\s/g, '')}`} aria-label={`${t('call')} ${c.name}, ${c.phone}`} className={`${PILL} ${RED}`}>
                            <Icon name="phone" />
                            {t('call')}
                          </a>
                          <a href={`https://wa.me/${c.phone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className={`${PILL} ${GREEN}`}>
                            <Icon name="chat" />
                            {t('whatsapp')}
                          </a>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            {/* Footer: always in reach */}
            <div className="flex shrink-0 flex-wrap items-center justify-center gap-3 border-t border-gold/60 bg-[linear-gradient(180deg,#FFFCF5,#F6E9CF)] px-4 pb-[max(0.875rem,env(safe-area-inset-bottom))] pt-3.5 shadow-[0_-10px_24px_-16px_rgba(110,40,15,0.45)] sm:px-7">
              {onGate && onOpenFull && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenFull();
                  }}
                  className="inline-flex min-h-[50px] flex-1 items-center justify-center rounded-full border border-gold bg-ivory-deep px-5 py-2.5 font-sans text-[15px] font-semibold text-crimson transition hover:bg-gold-pale sm:max-w-xs"
                >
                  {t('quickOpenInvite')}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoRsvp();
                }}
                className="inline-flex min-h-[50px] flex-1 items-center justify-center rounded-full border border-gold bg-sindoor px-6 py-2.5 font-sans text-base font-semibold text-ivory shadow-[0_10px_22px_-8px_rgba(158,27,50,0.6)] transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 sm:max-w-xs"
              >
                {t('quickGoRsvp')}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
